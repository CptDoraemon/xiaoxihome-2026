import {rangeSite as site} from './training-data.js'
import {deck,dist,bearing,kit,classes} from './config.js'
import {spawn} from './rules.js'
import {factions} from './factions.js'
import {addVehicle,resetVehicle,drive,board} from './vehicles.js'
import {walk} from './terrain.js'
import {descend} from './flight.js'
import {act,effects} from './combat.js'
import {eye} from './ballistics.js'
import {altitude} from './elevation.js'
import {build,draw,rangeHud,rangeMap,field,markings} from './training-art.js'
import {slide,clip} from './training-cover.js'
import {flightCourse,crossGate} from './flight-course.js'
import {missions,startSortie,beforeFlight,logShots,afterFlight} from './sorties.js'
import {briefing,debrief} from './flight-review.js'
export {briefing,debrief}

const X=site.x,H=site.height
export const stations=[
  ['foot','Firing line','Infantry · 25–300 m',-100,-245],
  ['tank','Tank','Main gun & coax',55,-245],
  ['jeep','Jeep','Drive · F2 for HMG',92,-254],
  ['aa','Air defense','1 SAM · 2 CIWS',18,-237],
  ['jet','Fighter','2 courses · 4 drills',224,-342],
  ['gunship','Attack helicopter','R reload · F2 for TOW',131,-289],
  ['lift','Transport helicopter','Flight · Door guns',131,-341],
  ['boat','Patrol boat','Drive · F2 for GPMG',-348,-267]
]
const layouts=[
  [0,25,.92],[-18,50,1.03],[23,75,1.18,true],[-23,100,1.37],
  [26,200,2.03],[-33,300,2.74]
]
const targets=[['jeep',55,-165],['tank',24,-85],['tank',95,53],['gunship',-11,31],['boat',-348,-121]]
export const defaultKit=()=>({station:'foot',team:0,role:0,aa:false})
export function setup(root,selection,deploy,cancel,maps){
  root.innerHTML=`<header><h2>TRAINING RANGE</h2><div class="row"><button id="practiceMaps">Maps</button><button id="practiceCancel">Resume</button></div></header>
  <div class="stationBody"><h3>01　STARTING POSITION</h3>
    <div id="pads">${stations.map(([id,name,detail])=>`<button data-pad="${id}"><b>${name}</b><span>${detail}</span></button>`).join('')}</div>
    <h3>02　LOADOUT</h3>
    <div class="row" id="loadout">
      <select aria-label="Equipment side">${factions.map(name=>'<option>'+name+' equipment</option>').join('')}</select>
      <select aria-label="Training class">${classes.map(c=>'<option>'+c+'</option>').join('')}</select>
      <select aria-label="Engineer launcher"><option>Anti-tank</option><option>Anti-air</option></select>
    </div>
    <p id="inventory"></p>
    <section id="flightCourse" hidden>
      <h3>03　FLIGHT COURSE</h3>
      <select aria-label="Flight course"><option value="straight">Runway 36 · 5 gates</option><option value="circuit">Island Circuit · 9 gates</option>
        ${Object.entries(missions).map(([id,[title]])=>`<option value="${id}">${title}</option>`).join('')}
      </select>
      <p id="routeHelp"></p>
    </section>
    <button class="primary" id="applyStation">Deploy</button>
    <p>Deploy to reset the range and refill ammunition. Press B to return here at any time.</p>
  </div>`
  const [team,role,aa,course]=root.querySelectorAll('select')
  course.value=selection.course||'straight'
  team.selectedIndex=selection.team;role.selectedIndex=selection.role;aa.selectedIndex=Number(selection.aa)
  let station=selection.station
  const current=()=>({station,team:team.selectedIndex,role:role.selectedIndex,aa:!!aa.selectedIndex,course:course.value})
  function refresh(){
    const s=current()
    aa.hidden=s.role!==1
    root.querySelector('#flightCourse').hidden=station!=='jet'
    root.querySelector('#routeHelp').textContent=missions[s.course]?.[1]||(s.course==='circuit'?
      'Pass the gold gates in order. Turn left around the island. Timing starts at the first gate. T to retry.':
      'Fly straight ahead to practise takeoff. The five rings can be cleared in either direction.')
    root.querySelector('#inventory').textContent=kit(s.team,s.role,s.aa).map((w,i)=>w?(i+1)+' '+w.name:'').filter(Boolean).join('    ·    ')
    for(const b of root.querySelectorAll('[data-pad]')){
      const active=b.dataset.pad===station
      b.classList.toggle('active',active)
      b.setAttribute('aria-pressed',String(active))
      b.onclick=()=>{station=b.dataset.pad;refresh()}
    }
  }
  team.onchange=role.onchange=aa.onchange=course.onchange=refresh
  root.querySelector('#applyStation').onclick=()=>deploy(current())
  root.querySelector('#practiceMaps').onclick=maps
  root.querySelector('#practiceCancel').onclick=cancel
  refresh()
}
function intersection(from,to,limit=1,drop=0){
  if(from.y===to.y)return null
  let hit=null
  for(const b of this.plates){
    const t=(b.y-from.y)/(to.y-from.y)
    if(t<=0||t>limit)continue
    const x=from.x+(to.x-from.x)*t,z=from.z+(to.z-from.z)*t-drop*t*t
    const offset=Math.hypot(x-b.x,z-b.height)
    if(offset>b.r)continue
    hit={x,y:b.y,z,b,offset};limit=t
  }
  return hit
}
function hit(m,b,offset,point){
  const bull=b.plate&&offset<b.r*.27
  b.lit=m.t+.23
  this.hits++
  if(bull)this.bulls++
  m.me.confirm=m.t+.16
  this.last={end:m.t+1.2,label:bull?'BULLSEYE':b.plate?'PLATE HIT':'VEHICLE HIT',
    distance:Math.round(Math.hypot(dist(m.me,b),eye(m.me)-(b.height??altitude(b)+1)))}
  if(b.plate&&point){
    b.strike={x:point.x-b.x,z:point.z-b.height}
    this.last.vertical=b.strike.z
    // Keep impacts in plate coordinates so a sliding target carries its
    // group with it. Splash damage has no contact point on the plate.
    const group=b.group
    group.push(b.strike)
    if(group.length>10)group.shift()
    let spread=0,radius=0
    for(let i=0;i<group.length;i++){
      const p=group[i]
      radius=Math.max(radius,Math.hypot(p.x,p.z))
      for(let j=0;j<i;j++)spread=Math.max(spread,Math.hypot(p.x-group[j].x,p.z-group[j].z))
    }
    const ring=[2,5,10,20,50,100].find(cm=>cm*3>=radius*100)??100
    this.group={plate:b,distance:this.last.distance,spread,ring,end:m.t+6}
  }
}
function explosion(m,p,r){
  if(p.b?.plate)return this.hit(m,p.b,p.offset,p)
  if(p.vehicle?.targetDrone)return this.hit(m,p.vehicle)
  const near=[...this.plates,...m.vehicles.filter(v=>v.targetDrone&&v.hp)]
  let closest
  for(const b of near){
    const d=Math.hypot(dist(p,b),p.z-(b.height??altitude(b)+1))
    if(d<r){r=d;closest=b}
  }
  if(closest)this.hit(m,closest,Infinity)
}
function place(v){
  v.yaw=0
  if(v.targetDrone){
    v.yaw=Math.PI/2
    if(v.air)v.z=52
  }
}
export function start(selection=defaultKit(),record={}){
  const {team,role,aa,station}=selection
  const a={human:true,team,role,aa,i:0,name:'You',score:0,kills:0,deaths:0}
  const range={shots:0,hits:0,bulls:0,selection,stations,terrain,hud:rangeHud,slide,clip,
    plan:(c,m,team,base,w,h,mini)=>rangeMap(c,m,w,h,mini),
    record,...flightCourse(station==='jet'&&selection.course==='circuit',record),
    airService:(m,v)=>deck(v),
    onShot(a,slot){if(slot!==6)this.shots++},
    onHit(m,{b,offset},point){
      if(b.plate){this.hit(m,b,offset,point);return true}
      if(b.targetDrone)this.hit(m,b)
    },
    airTargets(m,check){
      for(const v of m.vehicles)if(v.hp&&v.air&&v.targetDrone)check(v,10,10)
    },
    hit,intersection,explosion,plates:layouts.map(([dx,d,r,moving])=>({
      x:X-100+dx,home:X-100+dx,y:-245+Math.sqrt(d*d-dx*dx),r,moving,d,plate:true,staticTarget:true,height:H+Math.max(1.58,r+.39),lit:0,group:[]
    }))}
  const m={range,field:range,team,role,aa,me:a,units:[a],t:0,random:Math.random,flags:[],traces:[],
    vehicles:[],shots:[],items:[],events:[],takeoffs:[0,0],tickets:[0,0]}
  const base={x:X,y:0,owner:team},enemy={...base,owner:1-team}
  spawn(m,a,base)
  Object.assign(a,{x:X-100,y:-245,yaw:0,inv:0})
  for(const [type,,,x,y] of stations.slice(1)){
    const v=addVehicle(m,base,type,x,y)
    place(v)
    if(station===type)board(a,v,0)
  }
  for(const [type,x,y] of targets){
    const v=addVehicle(m,enemy,type,x,y)
    v.targetDrone=v.uncrewed=true;v.wreckLife=5;place(v)
    if(v.air&&(station==='aa'||station==='foot'&&role===1&&aa)){
      if(!a.v)a.slot=2
      a.yaw=bearing(a,v);a.pitch=Math.atan2(altitude(v)+1.55-eye(a),dist(a,v))
    }
  }
  if(station==='jet'){
    startSortie(m,selection.course)
    if(range.sortie){
      m.vehicles=m.vehicles.filter(v=>!v.targetDrone||!v.air||v===range.sortie.enemy)
      m.vehicles.forEach((v,id)=>v.id=id)
    }
  }
  return m
}
export function step(m,dt,input){
  if(m.range.sortie?.result)return
  m.t+=dt
  const a=m.me,r=m.range
  // Use smaller increments for the final degrees of approach trim.
  if(r.sortie?.id==='carrier')input={...input,pitch:(input.pitch||0)*.12,r:(input.r||0)*.22,roll:(input.roll||0)*.24}
  if(r.sortie?.id==='strike'&&a.mount===2&&a.v?.ammo.Bomb<2)input={...input,fire:false}
  a.input=input
  if(r.sortie)beforeFlight(m)
  for(const b of r.plates)if(b.moving)b.x=b.home+4.3*Math.sin(m.t*1.08)
  if(a.hp){
    if(a.drop)descend(a,input,dt)
    else{
      if(!a.v)walk(a,input,dt,r)
      act(m,a,input,dt)
    }
  }
  for(const v of m.vehicles){
    if(v.targetDrone){
      if(v===r.sortie?.enemy)continue
      if(!v.hp){
        v.refresh??=m.t+5
        if(m.t>=v.refresh){resetVehicle(v);place(v);v.refresh=null}
      }else if(v.air){
        v.x=v.pad.x+19*Math.sin(m.t*.26)
        v.vector={x:4.94*Math.cos(m.t*.26),y:0,z:0}
      }
    }else{
      const previous=v.air&&v.seats[0]===a?{x:v.x,y:v.y,z:altitude(v)+1.6}:null
      drive(m,v,v.seats[0]?.input,dt)
      if(previous&&v.seats[0]===a&&(!r.circuit||v.type==='jet')){
        crossGate(r,previous,{x:v.x,y:v.y,z:altitude(v)+1.6},m.t,dt)
      }
    }
  }
  if(r.sortie)logShots(m)
  effects(m,dt)
  if(r.sortie)return afterFlight(m)
  // Leave enough room for a full fighter turn on either end of the runway.
  if(!a.hp||Math.abs(a.x-X)>1850||Math.abs(a.y)>2100)r.reset=true
}
// The practice UI owns its settings, scoring and exercise progression.
export const practiceMode={
  defaultKit,setup,
  start:(kit,previous)=>start(kit,previous?.range?.record),
  briefing:(m,root,label,play,back)=>briefing(root,m.range.sortie,label,play,back),
  debrief:(m,root,label,reduced,again,back)=>debrief(root,m.range.sortie,label,reduced,again,back),
  hasBriefing:m=>!!m.range.sortie,
  state:m=>m.range.reset?'reset':m.range.sortie?.result?'review':null
}

export const terrain={build,draw,site,field,markings,bank:'78.+max(abs(p.x-'+X+'.)-'+site.w+'.,abs(p.y)-'+site.l+'.)'}
