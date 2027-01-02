import {roofs,glazed,descentEnd} from './first-light-island.js'
import {bandWidth,registerLandscape} from './landscapes.js'
import {clamp} from './config.js'
import {boxField} from './box-field.js'
import {stairFlight} from './storeys.js'
import {gridNavigation} from './navigation.js'
import {rush} from './rush.js'
import {assaultLadders} from './assault-ladders.js'
import {airAssault} from './air-assault.js'
import {terrain,backdrop} from './first-light-art.js'
import {recoveryLadders,recoveryHint} from './recovery-ladders.js'
import {destruction} from './destruction.js'
import {blast} from './combat.js'
import {shipAcoustics} from './first-light-systems.js'
import {platformLift} from './platform-lift.js'
import {rushStatus} from './rush-hud.js'
export {step} from './rush.js'

const X=4*bandWidth
const ramp=(y,start,length)=>clamp((y-start)/length,0,1)
const water=(x,y)=>Math.abs(x-X)>37&&y<-62
const apron=(x,y)=>x>=X+4&&x<X+13&&y>=-62&&y< -12
const floor=(x,y)=>water(x,y)?0:apron(x,y)?16:16+10*ramp(y,-50,10)-17*ramp(y,-12,descentEnd+12)-6*ramp(y,77,16)
const release=registerLandscape(X,{floor,dry:(x,y)=>!water(x,y),coast:(x,y)=>water(x,y)?100:0})
if(import.meta.hot)import.meta.hot.dispose(release)
const point=(x,y)=>({x:X+x,y})
const landing=[-24,0,24].flatMap((x,i)=>[-134,-155].map((y,j)=>({
  ...point(x,y),id:'0'+(2*i+j+1),name:['Port','Centre','Starboard'][i]
})))
const limits=y=>y<-62?37:y<22?11:y<77?26:21
const axis=y=>y<-62||y>=22?0:24-14*ramp(y,descentEnd,22-descentEnd)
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
    box('jet',side*18,48,7,13,3.2)
    box('turbine',side*13,119,6,26,5.1)
    box('console',side*6,125,4,2,1.45)
    for(const mid of [-46,85])for(let i=-7;i<=7;i++){
      const y=mid+i
      box('partition',axis(y)+side*(y<0?3.6:7),y,.7,1.01,3.7,floor(X,y)-.6)
    }
    for(const y of [-37,-16])box('column',24+side*8,y,1,2,5)
    for(const y of [33,47,61,73])box('column',side*25.6,y,.6,3,6)
    for(let i=-62;i<149;i+=2){
      const y=i+1
      const x=axis(y)+side*limits(y)
      if(glazed(side,y)){
        box('wall',x,y,.5,2.02,11,16)
        Object.assign(box('glass',x,y,.18,2,2.9,27),{breakable:true,raised:true})
      }else if(y<descentEnd){
        const top=roofs.find(([lo,hi])=>y>=lo&&y<hi)?.[2]??17.1
        const bottom=Math.min(16,floor(X,y)-1.5)
        box('wall',x,y,.5,2.02,top-bottom,bottom)
      }else box('wall',x,y,.5,2.02,9,floor(X,y)-1.5)
    }
    for(const [y,c,w,r] of [[-62,24,11,37],[22,10,11,26],[77,0,21,26]]){
      const edge=y===-62&&side<0?-5:w+side*c
      box('wall',side*(edge+r)/2,y,r-edge,.5,y===-62?1.46:6)
    }
  }
  box('rail',5,-37,.35,50,1.05,16)
  box('rail',9,-13,8,.45,1.05,16)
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
  const ceilings=[[12,36,-42,-10,31,43],[-26,26,22,77,15.47,16],[-21,21,93,149,9.47,10]]
  for(const [i,[lo,hi,z]] of roofs.entries()){
    ceilings.push([13,35,lo,hi,z,z+.5])
    const prev=i?roofs[i-1][2]:20.8
    if(prev!==z)ceilings.push([13,35,lo-.18,lo+.18,Math.min(prev,z),Math.max(prev,z)])
  }
  const field=boxField({...view,floor,boxes,levels:true,ceilings,minCeiling:9,area:(x,y)=>apron(X+x,y)||Math.abs(x-axis(y))<limits(y)-.5&&y>=-163&&y<=148})
  field.panels=boxes.filter(b=>b.breakable||b.kind==='platform')
  field.nav=gridNavigation({...view,clear:field.clear,floor,maxRise:1.01,cacheSize:64})
  function site(p,team,name,id){
    const pads=[]
    for(let row=0;row<5;row++)for(let i=-5;i<=5;i++){
      const q={x:p.x+i*1.6,y:p.y+(team?row:-row)*1.5}
      if(field.clear(q.x,q.y,.65))pads.push(q)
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
    ['Deck',-92,28,20,-163,-63,-134,-70,'Forward stores'],
    ['Bridge',-27,18,18,-163,-11,-66,-17,'Radio room'],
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
    const lanes=[-1,0,1].map(side=>point(axis(mid)+side*(i===1?7:16),mid))
    // On the hangar push the reinforcement line follows the dogleg
    // below the bridge. Survivors still walk there from the upper level.
    const center=i===1?24:axis(from)
    const attack=i?lanes.map((q,j)=>site(point(center+(j-1)*(i===3?16:7),from),0,['Port','Centre','Starboard'][j],String(j+1))):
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
      c.fillText(field.lift.moving?'LIFT IN MOTION':(field.useKey??'E')+'   /   CYCLE AIRCRAFT LIFT',w/2,h-68);c.restore()
    }
  },markers:{distance:145,height:3,unit:45,medic:22},
    levelArrow:(a,b)=>floor(b.x,b.y)-floor(a.x,a.y)>3?'↑':floor(a.x,a.y)-floor(b.x,b.y)>3?'↓':'',
    constrain(a,p){
      if(a.v)return
      a.y=clamp(a.y,p.min,p.max)
      if(a.climbing)return
      if(apron(a.x,a.y)){
        a.x=clamp(a.x,X+5.6,X+12.3)
        a.y=Math.min(a.y,-13.75)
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
  field.terrain=terrain(X,boxes,floor,limits,ladders,axis,landing)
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
    const lead=!m.t?'Pick a helicopter. ':index===1?'Stairs or assault ladders. ':''
    return lead+pair+' · Hold '+key+' for '+arm+'s to arm. Guard each charge for '+fuse+'s.'
  }
  field.recover=recoveryLadders(m,ladders)
  field.holdFire=a=>!!(a.overboard||a.climbing||a.erecting)
  const seats=landing.flatMap((p,i)=>Array(i===2||i===3?6:5).fill(p.id))
  const pick=seats.indexOf(options.base?.id)
  if(pick>0)[seats[0],seats[pick]]=[seats[pick],seats[0]]
  for(const a of m.units)if(!a.team)a.transport=seats[a.i]
  Object.assign(field,airAssault(m,{landing,approachCamera,
    formation(v,i,approach,leave){
      const wing=Math.floor(i/2)-1
      v.x=v.pad.x+wing*(approach*21+leave*52)
      v.y-=approach*(18+Math.abs(wing)*28)
      v.z+=16-floor(v.x,v.y)
      v.roll=wing*.12*Math.sin(approach*Math.PI)
    },enabled:()=>!m.rush.secured,
    guns:[{...point(-31,-113),label:'L'},{...point(31,-113),label:'R'}],escorts:[point(-45,-120),point(45,-120)],escortHeight:54,follow:true,
    orbit:{x:X,y:-16,rx:105,ry:214,period:46,reserve:22,phases:[-1.32,.13]}}))
  field.lift=platformLift(m,field.panels.find(o=>o.kind==='platform'),{rise:3.98})
  const routes=[-35,-27,-21].map(y=>({
    x:X+10.3,y,z:16,exit:{x:X+14.55,y,z:26},
    pane:field.panels.find(o=>o.kind==='glass'&&o.x===X+13&&o.y===y)
  }))
  field.assault=assaultLadders(m,routes,1)
  const air=field.afterStep
  field.afterStep=(m,dt,staging,input)=>{
    air(m,dt,staging)
    field.assault.update(dt,staging,input)
    if(m.rush.index>=2)field.lift.update(dt,input?.use)
  }
  const damage=destruction(m,field,{targets:field.panels,types:{
    glass:{hits:1,blocks:false,material:'glass'},lamp:{hits:1,blocks:false,material:'metal'},
    valve:{hits:2,blocks:false,material:'metal'},fuel:{hits:3,material:'metal'}
  },onBreak(o,explosive,source){
    if(o.kind==='fuel'&&source)blast(m,{x:o.x,y:o.y,z:o.z+.7,a:source,kind:'gl'})
    else m.fx?.tool?.(o,m.t,o.kind==='glass'?'glass':'snap',false)
  }})
  Object.assign(field,damage)
  shipAcoustics(m,X)
  field.insert()
  return m
}
