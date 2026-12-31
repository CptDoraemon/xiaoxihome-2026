import {rangeSite as site,dist,bearing,kit,classes} from './config.js'
import {spawn} from './rules.js'
import {addVehicle,resetVehicle,drive,board} from './vehicles.js'
import {walk,blocked} from './terrain.js'
import {descend} from './flight.js'
import {act,effects} from './combat.js'
import {seatPosition,eye} from './ballistics.js'
import {altitude} from './elevation.js'
import {build,draw,rangeHud,rangeMap,field} from './training-art.js'
import {slide,clip} from './training-cover.js'

const X=site.x,H=site.height
export const stations=[
  ['foot','Firing line','Infantry · 25–300 m',-100,-245],
  ['tank','Tank','Main gun & coax',55,-245],
  ['jeep','Jeep','Drive · F2 for HMG',92,-254],
  ['aa','Air defense','1 SAM · 2 CIWS',18,-237],
  ['jet','Fighter','Runway 36',224,-342],
  ['gunship','Attack helicopter','Rockets · F2 for TOW',131,-289],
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
      <select aria-label="Equipment side"><option>Red equipment</option><option>Blue equipment</option></select>
      <select aria-label="Training class">${classes.map(c=>'<option>'+c+'</option>').join('')}</select>
      <select aria-label="Engineer launcher"><option>Anti-tank</option><option>Anti-air</option></select>
    </div>
    <p id="inventory"></p>
    <button class="primary" id="applyStation">Deploy</button>
    <p>Deploy to reset the range and refill ammunition. Press B to return here at any time.</p>
  </div>`
  const [team,role,aa]=root.querySelectorAll('select')
  team.selectedIndex=selection.team;role.selectedIndex=selection.role;aa.selectedIndex=Number(selection.aa)
  let station=selection.station
  const current=()=>({station,team:team.selectedIndex,role:role.selectedIndex,aa:!!aa.selectedIndex})
  function refresh(){
    const s=current()
    aa.hidden=s.role!==1
    root.querySelector('#inventory').textContent=kit(s.team,s.role,s.aa).map((w,i)=>w?(i+1)+' '+w.name:'').filter(Boolean).join('    ·    ')
    for(const b of root.querySelectorAll('[data-pad]')){
      const active=b.dataset.pad===station
      b.classList.toggle('active',active)
      b.setAttribute('aria-pressed',String(active))
      b.onclick=()=>{station=b.dataset.pad;refresh()}
    }
  }
  team.onchange=role.onchange=aa.onchange=refresh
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
function sight(m,a,yaw,pitch,range){
  const pos=seatPosition(a),z=eye(a)
  const end={x:pos.x+Math.sin(yaw)*range,y:pos.y+Math.cos(yaw)*range,z:z+Math.tan(pitch)*range}
  const sniper=!a.v&&!a.slot&&a.role===3
  const hit=this.intersection({x:pos.x,y:pos.y,z},end,1,sniper?4.9*(range/650)**2:0)
  if(!hit||blocked(pos,hit,m.items,z,hit.z,this))return
  return {b:hit.b,d:dist(pos,hit),z:hit.z-H,offset:hit.offset}
}
function hit(m,b,offset){
  const bull=b.plate&&offset<b.r*.27
  b.lit=m.t+.23
  this.hits++
  if(bull)this.bulls++
  m.me.confirm=m.t+.16
  this.last={end:m.t+1.2,label:bull?'BULLSEYE':b.plate?'PLATE HIT':'VEHICLE HIT',
    distance:Math.round(Math.hypot(dist(m.me,b),eye(m.me)-(b.height??altitude(b)+1)))}
}
function explosion(m,p,r){
  if(p.b?.plate)return this.hit(m,p.b,p.offset)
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
export function start(selection=defaultKit()){
  const {team,role,aa,station}=selection
  const a={human:true,team,role,aa,i:0,name:'You',score:0,kills:0,deaths:0}
  const range={shots:0,hits:0,bulls:0,selection,draw,hud:rangeHud,map:rangeMap,slide,clip,
    gates:[-124,-16,92,200,308].map((y,i)=>({x:X+224,y,z:H+41+i*4,passed:false})),
    sight,hit,intersection,explosion,plates:layouts.map(([dx,d,r,moving])=>({
      x:X-100+dx,home:X-100+dx,y:-245+Math.sqrt(d*d-dx*dx),r,moving,d,plate:true,height:H+Math.max(1.58,r+.39),lit:0
    }))}
  const m={range,team,role,aa,me:a,units:[a],t:0,random:Math.random,flags:[],traces:[],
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
    v.targetDrone=true;place(v)
    if(v.air&&(station==='aa'||station==='foot'&&role===1&&aa)){
      if(!a.v)a.slot=2
      a.yaw=bearing(a,v);a.pitch=Math.atan2(altitude(v)+1.55-eye(a),dist(a,v))
    }
  }
  return m
}
export function step(m,dt,input){
  m.t+=dt
  const a=m.me,r=m.range
  a.input=input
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
      if(!v.hp){
        v.refresh??=m.t+5
        if(m.t>=v.refresh){resetVehicle(v);place(v);v.refresh=null}
      }else if(v.air)v.x=v.pad.x+19*Math.sin(m.t*.26)
    }else{
      const previous=v.y
      drive(m,v,v.seats[0]?.input,dt)
      if(v.air&&v.seats[0]===a)for(const gate of r.gates){
        if(gate.passed||(previous<gate.y)===(v.y<gate.y))continue
        if(Math.hypot(v.x-gate.x,altitude(v)+1.6-gate.z)<24){
          gate.passed=true;r.gateTime=m.t
        }
      }
    }
  }
  effects(m,dt)
  // Leave enough room for a full fighter turn on either end of the runway.
  if(!a.hp||Math.abs(a.x-X)>1850||Math.abs(a.y)>2100)r.reset=true
}
export const terrain={build,site,field,bank:'78.+max(abs(p.x-'+X+'.)-'+site.w+'.,abs(p.y)-'+site.l+'.)'}
