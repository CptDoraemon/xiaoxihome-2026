import {trunkLayout,platform} from './first-light-trunk.js'
import {roofs,glazed} from './first-light-island.js'
import {bandWidth,registerLandscape} from './landscapes.js'
import {clamp} from './config.js'
import {boxField} from './box-field.js'
import {stairFlight} from './storeys.js'
import {gridNavigation} from './navigation.js'
import {rush} from './rush.js'
import {assaultLadders} from './assault-ladders.js'
import {transportFlight} from './insertion-flight.js'
import {airAssault} from './air-assault.js'
import {terrain,backdrop} from './first-light-art.js'
import {recoveryLadders,recoveryHint} from './recovery-ladders.js'
import {destruction} from './destruction.js'
import {boxNormal} from './surfaces.js'
import {materialEffects} from './material-effects.js'
import {blast} from './combat.js'
import {shipAcoustics} from './first-light-systems.js'
import {liftPatrol} from './lift-patrol.js'
import {platformLift} from './platform-lift.js'
import {rushStatus} from './rush-hud.js'
export {step} from './rush.js'

const X=4*bandWidth
const ramp=(y,start,length)=>clamp((y-start)/length,0,1)
const water=(x,y)=>Math.abs(x-X)>37&&y<-62
const apron=(x,y)=>x>=X+4&&x<X+13&&y>=-62&&y< -12
const floor=(x,y)=>{
  if(water(x,y))return 0
  if(y>=22)return 9-6*ramp(y,77,16)
  if(y>=-12||apron(x,y)){
    if(x>=X+9&&x<X+13)return 16
    return 16-7*ramp(y,-16,7)
  }
  return 16+5*ramp(y,-53,5)+5*ramp(y,-45,5)
}
const release=registerLandscape(X,{floor,dry:(x,y)=>!water(x,y),coast:(x,y)=>water(x,y)?100:0})
if(import.meta.hot)import.meta.hot.dispose(release)
const point=(x,y)=>({x:X+x,y})
const landing=[-24,0,24].flatMap((x,i)=>[-134,-155].map((y,j)=>({
  ...point(x,y),id:'0'+(2*i+j+1),name:['Port','Centre','Starboard'][i]
})))
const lanes=landing.map((p,i)=>({
  side:p.x<X?-1:1,distance:(i%2?96:80)+Math.abs(p.x-X)*.21,height:10+i%2*2,
  // The two inside aircraft leave behind the starboard column.
  release:(p.x===X?.46:0)+i%2*.32
}))
const limits=y=>y<-62?37:y< -12?11:y< -8?2:y<22?5:y<77?26:21
const axis=y=>y<-62||y>=22?0:y< -12?24:y< -8?7:4
const ladders=[-1,1].flatMap(s=>[-155,-135,-116,-97,-78,-66].map(y=>({
  ...point(37.7*s,y),height:16,exit:point(35.4*s,y)
})))
function layout(){
  const boxes=[]
  function box(kind,x,y,w,d,h,z=floor(X,y)){
    const o={...point(x,y),kind,w,d,h,z}
    boxes.push(o)
    return o
  }
  for(const side of [-1,1]){
    box('sam',31*side,-113,4,4,1)
    box('jet',side*20,-103,6,11,3)
    box('jet',side*23,-80,6,12,3)
    box('tractor',side*8,-108,4,3,1.7)
    box('console',24+side*5,-31,3,2,1.3)
    box('console',24+side*6,-21,3,2,1.4)
    Object.assign(box('jet',side*18,48,7,13,3.2),{breakable:true})
    Object.assign(box('tractor',side*17,side<0?58:37,4,3,1.7),{breakable:true})
    box('turbine',side*13,119,6,26,5.1)
    box('console',side*6,125,4,2,1.45)
    for(let i=-7;i<=7;i++){
      const y=85+i
      box('partition',side*7,y,.7,1.01,3.7,floor(X,y)-.6)
    }
    for(const y of [-37,-16])box('column',24+side*8,y,1,2,5)
    for(const y of [33,47,61,73])box('column',side*25.6,y,.6,3,6)
    for(let i=-62;i<149;i+=2){
      const y=i+1
      if(y>=-12&&y<22||side<0&&y< -53)continue
      const x=axis(y)+side*limits(y)
      if(glazed(side,y)){
        box('wall',x,y,.5,2.02,11,16)
        Object.assign(box('glass',x,y,.18,2,2.9,27),{breakable:true,raised:true})
      }else if(y< -40){
        const top=roofs.find(([lo,hi])=>y>=lo&&y<hi)?.[2]??17.1
        const bottom=Math.min(16,floor(X,y)-1.5)
        box('wall',x,y,.5,2.02,top-bottom,bottom)
      }else box('wall',x,y,.5,2.02,9,floor(X,y)-1.5)
    }
    for(const [y,c,w,r] of [[-62,24,11,37],[77,0,21,26]]){
      const edge=y===-62&&side<0?-5:w+side*c
      box('wall',side*(edge+r)/2,y,r-edge,.5,y===-62?1.46:6)
    }
  }
  for(const [x,y] of [[-7.5,35],[7,63]])Object.assign(box('hoist',x,y,2.45,1.62,4.9),{breakable:true})
  box('rail',5,-39,.35,46,1.05,16)
  box('rail',13,5,.22,34,1.18,16)
  for(const y of [-126,-118,-99,-84,-72]){
    for(const x of [-24,0,24])box('shield',x+(y%4?3:-3),y,9,1,1.85)
  }
  for(const [x,y] of [[0,-90],[-13,-93],[13,-92],[24,-26],[-4,34],[9,38],[-9,43],[3,48],[-4,56],[10,60],[-11,66],[1,71],[-5,99],[5,106],[-6,113],[7,116],[0,132]])
    box('crate',x,y,4,3,1.6)
  box('console',0,120,6,2,1.35)
  Object.assign(box('platform',17,59,8.4,6,.26,8.76),{deck:true,raised:true})
  for(const [x,y] of [[-13,39],[13,69],[-7,106],[7,132]])Object.assign(box('fuel',x,y,1,1,1.38),{breakable:true})
  for(const s of [-1,1]){
    for(const y of [101,116,135])Object.assign(box('valve',s*9.65,y,.8,.8,1,4.35),{breakable:true,raised:true})
    for(const y of [-30,-20,40,55,70,100,120,140])
      Object.assign(box('lamp',axis(y)+s*6,y,3.6,.5,.24,floor(X,y)+(y<0?4.52:6.22)),{breakable:true,raised:true})
  }
  // Two walkable maintenance galleries with approaches at both ends.
  for(const [x,y,z,length] of [[23,32,9,40],[18.5,96,3,44]]){
    for(const dir of [1,-1]){
      boxes.push(...stairFlight({x:X+x,y:dir>0?y:y+length,width:3.6,steps:20,
        dx:0,dy:dir*10,start:z,end:z+(y===32?4:5),landing:(length-20)/2,id:'gallery'+y}))
    }
  }
  const view={x:X,y:0,halfWidth:42,halfLength:170,scale:(w,h,z=1)=>Math.min(w/110,(h-38)/340)*z,miniScale:w=>w/106}
  const ceilings=[[12,36,-42,-10,31,43],[-26,13,22,30,15.47,16],[21,26,22,30,15.47,16],[-26,26,30,77,15.47,16],[-21,21,93,149,9.47,10]]
  for(const [i,[lo,hi,z]] of roofs.entries()){
    if(lo>=-12&&z>16)box('bulkhead',24,(lo+hi)/2,22.4,hi-lo,z-16,16)
    ceilings.push([13,35,lo,hi,z,z+.5])
    const prev=i?roofs[i-1][2]:20.8
    if(prev!==z)ceilings.push([13,35,lo-.18,lo+.18,Math.min(prev,z),Math.max(prev,z)])
  }
  trunkLayout(box,ceilings)
  const hatchDoors=[21,27].map(x=>Object.assign(box('hatch',x,-56,2.1,.36,2.38,16),{raised:true}))
  const returnGate=Object.assign(box('hatch',9,-16,8,.28,2.54,16),{raised:true})
  const deckPad=Object.assign(box('platform',platform.x,platform.y,platform.w,platform.d,.26,8.74),{deck:'flight',raised:true})
  const field=boxField({...view,floor,boxes,levels:true,ceilings,minCeiling:9,area:(x,y)=>y>=-12&&y<22&&x>9&&x<13||y>=-62&&y< -53&&x>5&&x<34.5||apron(X+x,y)||Math.abs(x-axis(y))<limits(y)-.5&&y>=-163&&y<=148})
  field.deckPad=deckPad
  field.syncHatches=flags=>{
    for(const door of hatchDoors)door.gone=flags[0].owner===0
    returnGate.gone=flags[1].owner===0
  }
  field.panels=boxes.filter(b=>b.breakable||b.kind==='platform')
  field.nav=gridNavigation({...view,clear:field.clear,floor,maxRise:1.01,cacheSize:64})
  function site(p,team,name,id){
    const pads=[]
    for(let row=0;row<5;row++)for(let i=-5;i<=5;i++){
      const q={x:p.x+i*1.6,y:p.y+(team?row:-row)*1.5}
      if(field.clear(q.x,q.y,.65)&&Math.abs(floor(q.x,q.y)-floor(p.x,p.y))<1)pads.push(q)
    }
    return {...p,id,name,hq:true,team,pads}
  }
  // Charge pads sit on the approach side of deck stores and bridge desks.
  // Keep the blast markers and the operator clear of walls and lift controls.
  const pairs=[
    [[-12,-96.5],[12,-95.5]],
    [[18.5,-34],[29.5,-34]],
    [[-8,39.5],[4,44.5]],
    [[-6,119],[6,120]]
  ]
  const stages=[
    ['Deck',-92,28,20,-163,-56.7,-134,-70,'Forward stores'],
    ['Bridge',-27,18,18,-163,-12.7,-66,-19,'Radio room'],
    ['Lower hangar',47,26,18,-163,76,11,67,'Workshop'],
    ['Engine room',119,20,14,-163,148,73,138,'Switch room']
  ].map(([name,y,w,d,min,max,from,to,defense],i)=>{
    const posts=[]
    for(const dx of [-.4,-.2,0,.2,.4])for(const dy of [-.4,-.2,0,.2,.4]){
      const q=point(axis(y)+dx*w,y+dy*d)
      if(field.clear(q.x,q.y,1))posts.push(q)
    }
    // The hangar opens on the starboard side. Leave enough room to turn
    // across the threshold before handing port squads to their device.
    const mid=[-114,-42,36,89][i]
    const lanes=(i===1?[21,27]:[-16,0,16]).map(x=>point(i===1?x:x+axis(mid),mid))
    // On the hangar push the reinforcement line follows the dogleg
    // below the bridge. Survivors still walk there from the upper level.
    const center=i===1?24:axis(from)
    const attack=i?[-1,0,1].map((side,j)=>site(point(center+side*[0,7,2.5,16][i],from),0,['Port','Centre','Starboard'][j],String(j+1))):
      landing.map(p=>site(p,0,p.name,p.id))
    const targets=pairs[i].map(([x,y])=>({...point(x,y),z:floor(X+x,y)}))
    const reserves=i>=2?{reinforcements:147,reserveCap:257}:{}
    return {...reserves,...point(axis(y),y),id:'ABCD'[i],name,w,d,min,max,floor:floor(X,y),via:lanes,posts,targets,
      sites:[attack,[site(point(axis(to),to),1,defense,'HQ')]]}
  })
  Object.assign(field,{view,floor,axis,limits,ladders,backdrop,status(c,m,w,h){rushStatus(c,m,w,h);recoveryHint(c,m,w,h)
    field.assault?.hint(c,w,h)
    if(m.rush.index>=2&&field.lift?.available(m.me)){
      c.save();c.fillStyle='#0a2133ed';c.fillRect(w/2-116,h-88,232,30)
      c.textAlign='center';c.font='bold 13px Arial';c.fillStyle='#ffdc80'
      const prompt=field.lift.prompt(m.me)
      c.fillText(prompt.action?(field.useKey??'E')+'   /   '+prompt.text:prompt.text,w/2,h-68);c.restore()
    }
  },markers:{distance:145,height:3,unit:45,medic:22},
    levelArrow:(a,b)=>floor(b.x,b.y)-floor(a.x,a.y)>3?'↑':floor(a.x,a.y)-floor(b.x,b.y)>3?'↓':'',
    constrain(a,p){
      if(a.v)return
      a.y=clamp(a.y,p.min,p.max)
      if(a.climbing)return
      if(a.y>=22&&a.y<30&&a.x>=X+9&&a.x<=X+13&&a.z>6.5&&deckPad.top<15.7)
        a.x=Math.min(a.x,X+12.52)
      if(a.y>=-62&&a.y< -53&&a.x>=X+4){
        a.x=clamp(a.x,X+5.6,X+34.4)
        return
      }
      if(a.y>=-16.7&&a.y<22&&a.x<X+13&&p.i<2)a.y=-16.7
      if(a.y>=-12&&a.y<22&&a.x>=X+9){
        a.x=clamp(a.x,X+9.55,X+12.44)
        return
      }
      if(apron(a.x,a.y)){
        a.x=clamp(a.x,X+5.6,X+12.3)
        if(a.y>=-16)a.x=a.x<X+9?Math.min(a.x,X+8.44):Math.max(a.x,X+9.56)
        return
      }
      // A jump over the low flight-deck barrier must not snap into the island.
      if(a.y>=-62&&a.y<-61&&Math.abs(a.x-X-24)>11)a.y=-62.01
      if(a.human&&a.y<-62){
        const side=Math.sign(a.x-X)
        if(a.overboard||water(a.x,a.y)){
          a.x=X+side*clamp(Math.abs(a.x-X),37.35,44)
          field.recover(a)
        }
        return
      }
      const width=limits(a.y)-.5
      const center=X+axis(a.y)
      a.x=clamp(a.x,center-width,center+width)
    }})
  // Build the shared reverse floods during load, before the first combat frame.
  for(const p of stages)for(const q of [...p.posts,...p.via,...p.targets])field.nav.reachable(p,q)
  field.terrain=terrain(X,boxes,floor,limits,ladders,axis,landing,stages,field.panels)
  return {field,stages}
}
// Bank in from the starboard quarter. Match the normal rope camera before touchdown.
function approachCamera(view,t,{yaw,pitch}){
  const u=clamp(t/8,0,1),k=1-u*u*(3-2*u)
  const mix=(a,b)=>a+(b-a)*k
  return {...view,x:mix(view.x,X+235),y:mix(view.y,-183),z:mix(view.z,143),
    yaw:mix(view.yaw,yaw-.994),pitch:mix(view.pitch,pitch-.425),fov:mix(view.fov,39)}
}
export function create(options={}){
  const {field,stages}=layout()
  field.footstep=(m,a)=>{
    if(a.swim||a.v)return
    const z=floor(a.x,a.y)+a.z,delta=z-floor(m.me.x,m.me.y)-m.me.z
    const kind=floor(a.x,a.y+.25)!==floor(a.x,a.y-.25)?'stair':'grate'
    m.fx.tool?.({x:a.x,y:a.y,z},m.t,kind+(delta>1.5?'Up':delta< -1.5?'Down':''),a.human)
  }
  const m=rush(options,field,stages,{
    intro:15,briefing:1.2,tickets:180,bonus:115,cap:225,waves:[10,12]
  })
  field.brief=team=>{
    const {index,arm,disarm,fuse}=m.rush,key=field.useKey??'E'
    const pair=m.flags[index].targets.filter(q=>!q.destroyed).map(q=>q.id).join(' / ')
    if(team)return pair+' · Hold '+key+' for '+disarm+'s to disarm. '+(index?'Keep one device intact.':'SAM stations are optional.')
    const lead=!m.t?'Pick a helicopter. ':index===1?'Stairs or assault ladders. ':index===2?'Back down to the deck. Stairs or lift. ':''
    return lead+pair+' · Hold '+key+' for '+arm+'s to arm. Guard each charge for '+fuse+'s.'
  }
  field.recover=recoveryLadders(m,ladders)
  field.holdFire=a=>!!(a.overboard||a.climbing||a.erecting)
  const seats=landing.flatMap((p,i)=>Array(i===2||i===3?6:5).fill(p.id))
  const pick=seats.indexOf(options.base?.id)
  if(pick>0)[seats[0],seats[pick]]=[seats[pick],seats[0]]
  for(const a of m.units)if(!a.team)a.transport=seats[a.i]
  Object.assign(field,airAssault(m,{landing,approachCamera,
    flight:transportFlight(lanes,(options.random??Math.random)()),departureTime:11,
    enabled:()=>!m.rush.secured,
    guns:[{...point(-31,-113),label:'L'},{...point(31,-113),label:'R'}],escorts:[point(-45,-120),point(45,-120)],escortHeight:54,follow:true,
    orbit:{x:X,y:-16,rx:105,ry:214,period:46,reserve:22,phases:[-1.32,.13]}}))
  const onArrival=(o,high)=>{
    m.fx?.tool?.({x:o.x,y:o.y,z:o.top+1.1},m.t,high?'liftUp':'liftDown',false)
  }
  const gallery=platformLift(m,field.panels.find(o=>o.kind==='platform'),{rise:3.98,onArrival})
  const pad=field.deckPad
  const deckLift=platformLift(m,pad,{rise:7,speed:2.2,parkedHigh:true,onArrival,call(a,z){
    if(Math.abs(a.y-pad.y)>3.85||a.x<pad.l-2.4||a.x>=pad.l)return
    if(Math.abs(z-16)<.24)return true
    if(Math.abs(z-9)<.24)return false
  }})
  field.lift={
    prompt:a=>(deckLift.available(a)?deckLift:gallery).prompt(a),
    deck:deckLift,gallery,
    available:a=>m.rush.index>=2&&(deckLift.available(a)||gallery.available(a)),
    update(dt,use){deckLift.update(dt,use);gallery.update(dt,use)},
    get moving(){return deckLift.moving||gallery.moving}
  }
  const routes=[-35,-27,-21].map(y=>({
    x:X+10.3,y,z:16,exit:{x:X+14.55,y,z:26},
    pane:field.panels.find(o=>o.kind==='glass'&&o.x===X+13&&o.y===y)
  }))
  field.assault=assaultLadders(m,routes,1)
  // Infantry already on the flight deck may bypass the companionway.
  // Defenders sortie up the other way and come back behind the main push.
  const upperExit=[[11,26],[11,-20],[7,-20],[7,-8],[7,24],[6,30]].map(([x,y])=>point(x,y))
  const lowerExit=[point(17,32),point(13,35)]
  const active=()=>m.rush.index===2&&m.winner==null
  field.liftPatrol=liftPatrol(m,deckLift,[
    {active,fromHigh:true,size:3,interval:16,watch:0,upperExit,lowerExit,
      eligible:a=>!a.team&&a.x>X+5&&a.x<X+13&&a.y>=-55&&a.y< -18&&a.z<.15,
      approach:[point(11,-19),point(11,25.5)],
      spots:[point(16,25),point(18,27),point(15,28)]},
    {active,fromHigh:false,size:2,interval:26,watch:Math.PI,upperExit,lowerExit,
      eligible:a=>a.team&&a.y>30&&a.y<68&&a.x>X+2&&a.z<.15&&!a.rescuing&&
        !m.flags[2].targets.some(q=>q.armedAt!=null),
      approach:[{...point(11,31.5),nav:true,near:1.35},point(11.7,27.7)],
      spots:[point(16,27),point(18,25)]}
  ])
  const air=field.afterStep
  field.afterStep=(m,dt,staging,input)=>{
    air(m,dt,staging)
    field.assault.update(dt,staging,input)
    if(m.rush.index>=2){
      field.lift.update(dt,input?.use)
      field.liftPatrol.update()
    }
  }
  // The aircraft and tractors on the flight deck remain permanent cover.
  const equipment=hits=>({hits,heavyHits:hits,material:'metal',volume:true,shielded:true})
  const damage=destruction(m,field,{targets:field.panels,types:{
    jet:equipment(24),tractor:equipment(12),hoist:equipment(8),
    glass:{hits:1,blocks:false,material:'glass'},lamp:{hits:1,blocks:false,material:'metal'},
    valve:{hits:2,blocks:false,material:'metal'},fuel:{hits:3,material:'metal'}
  },onBreak(o,explosive,source){
    if(o.kind==='lamp'&&o.y<0)m.fx?.tool?.(o,m.t,'breaker',false)
    if(o.kind==='fuel'&&source)blast(m,{x:o.x,y:o.y,z:o.z+.7,a:source,kind:'gl'})
    else m.fx?.tool?.(o,m.t,o.kind==='glass'?'glass':'snap',false)
  }})
  const {markings}=materialEffects({floor})
  Object.assign(field,damage,{markings})
  field.surface=(p,o)=>{
    if(!o)return
    const type=o.kind==='glass'?'glass':'metal'
    if(o.kind!=='wall'&&o.kind!=='bulkhead')return {...p,type,nx:0,ny:0,nz:1}
    const {nx,ny,nz}=boxNormal(p,o)
    // Painted cladding extends 3–5 cm beyond the structural box.
    const d=o.kind==='wall'&&o.d>2?.056:.012
    return {...p,x:p.x+nx*d,y:p.y+ny*d,z:p.z+nz*d,nx,ny,nz,type,mark:true,markLife:Infinity}
  }
  shipAcoustics(m,X)
  const captured=field.captured
  field.captured=p=>{field.syncHatches(m.flags);captured(p)}
  field.insert()
  return m
}
