import assert from 'node:assert/strict'
import {shipState} from './src/global/first-light-systems.js'
import {tourClock} from './first-light-tour.js'
import {create,step} from './src/global/first-light.js'
import {recorder} from './src/global/replay.js'
import {altitude} from './src/global/elevation.js'
import {feedback} from './src/global/feedback.js'
import {act,effects} from './src/global/combat.js'
import {walk} from './src/global/terrain.js'
const m=create({random:()=>.5}),{field:f,me:a}=m
m.fx=feedback();m.traces=[]
const dt=1/60,X=f.view.x
for(let n=1;n<=6;n++){
  const g=create({base:{id:'0'+n}}),s=g.field,{exit,touchdown}=s.insertion
  assert.equal(g.me.transport,'0'+n)
  assert(s.insertion.follow)
  assert.equal(exit,n%2?5:8)
  let last
  for(let frame=0;frame<900;frame++){
    g.t=frame/60
    s.insert()
    const c=s.openingCamera(false)
    assert([c.x,c.y,c.z,c.yaw,c.pitch,c.roll,c.fov].every(Number.isFinite))
    if(last)assert(Math.hypot(c.x-last.x,c.y-last.y,c.z-last.z)<.75,'camera jump at '+frame)
    if(g.t>exit+.1&&g.t<touchdown-.4)assert(g.me.rappel&&g.me.z>0&&!c.subject)
    last=c
  }
  assert.equal(last.subject,g.me)
  assert(Math.abs(last.z-17.58)<.01&&Math.abs(last.x-g.me.x)<.01&&Math.abs(last.y-g.me.y)<.01)
  assert(!g.me.rappel&&g.me.z===0)
  assert.equal(s.openingCamera(true).fov,65)
}
assert(!create({team:1}).field.insertion.follow)
{
  const g=create(),s=g.field
  // With both SAMs disabled the pilots can complete a full orbit.
  g.fx=feedback();g.traces=[]
  for(const b of s.battery.sites){b.hp=0;b.ready=Infinity}
  for(const b of g.units)b.hp=0
  const start=s.escorts.map(v=>[v.x,v.y])
  for(let i=0;i<=460;i++){
    g.t=16+i/10
    s.afterStep(g,.1,false)
    for(const [j,v] of s.escorts.entries()){
      const ellipse=((v.x-X)/105)**2+((v.y+16)/214)**2
      assert(Math.abs(ellipse-1)<1e-9&&altitude(v)>=50&&altitude(v)<=58)
      if(!i)start[j]=[v.x,v.y]
      if(i===460)assert(Math.hypot(v.x-start[j][0],v.y-start[j][1])<1e-6)
    }
  }
  const target=g.units[32],friendly=g.units[0]
  Object.assign(target,g.flags[0].posts[0],{hp:100,inv:0,fired:g.t,z:0})
  Object.assign(friendly,{x:target.x+2,y:target.y,hp:100,z:0})
  g.t=63;s.afterStep(g,dt,false)
  assert(!g.bullets?.length&&!g.shots.length)
  friendly.hp=0
  g.t=64;s.afterStep(g,dt,false)
  assert(g.bullets.some(q=>q.name==='Autocannon'&&q.a.v.type==='gunship'))
  assert(g.shots.some(p=>p.kind==='Rockets'&&p.suppress))
  let rounds=g.bullets.length
  for(let i=0;i<90;i++){
    g.t+=dt
    effects(g,dt)
    const n=g.bullets.length
    s.afterStep(g,dt,false)
    rounds+=g.bullets.length-n
  }
  assert(rounds>=5&&target.suppressed>64,'No effective cover fire')
}
console.log('Six continuous insertion views, altitude, orbit, anti-air and friendly clearance passed')
const pad=f.panels.find(b=>b.kind==='platform')
const history=recorder(m)
f.openingKey('KeyC')
let last=f.lifts.map(altitude)
for(let i=0;i<900;i++){
  step(m,dt)
  const heights=f.lifts.map(altitude)
  assert(heights.every((z,j)=>Math.abs(z-last[j])<.09))
  last=heights
  if(i===395)assert.equal(f.openingCamera(false).subject,a)
}
assert(f.lifts.every(v=>Math.abs(v.x-v.pad.x)<1e-6))
assert(f.panels.every(p=>!p.gone))
for(const b of m.units)if(b!==a)Object.assign(b,{hp:0,dead:Infinity})
Object.assign(m.rush,{index:2,secured:2,until:m.t})
for(const p of m.flags.slice(0,2))p.owner=0
Object.assign(a,{x:pad.x,y:pad.y,z:0,vz:0,yaw:Math.PI/2})
history.record()
for(let i=0;i<165;i++)step(m,dt,{use:true})
assert.equal(pad.top,13)
assert(Math.abs(altitude(a)-13)<.001)
for(let i=0;i<62;i++)step(m,dt,{f:1})
assert(a.x>X+21.2&&Math.abs(altitude(a)-13)<.01)
for(let i=0;i<62;i++)step(m,dt,{f:-1})
assert(f.lift.available(a))
for(let i=0;i<160;i++)step(m,dt,{use:i===0})
assert(Math.abs(pad.top-9.02)<.001)
assert(Math.abs(altitude(a)-9.02)<.01)
const window=f.panels.find(b=>b.kind==='glass'&&b.x>X+30&&b.y===-25)
Object.assign(a,{x:X+30,y:-25,z:0,yaw:Math.PI/2,pitch:0})
history.record()
const face={}
assert(f.clip(a,{x:X+38,y:a.y},27.6,27.6,0,face)<1&&face.o===window)
act(m,a,{fire:true},dt)
m.t+=dt;effects(m,dt)
assert(window.gone)
assert.equal(f.clip(a,{x:X+38,y:a.y},27.6,27.6),1)
for(const [kind,hits] of [['valve',2],['lamp',1],['fuel',3]]){
  const o=f.panels.find(p=>p.kind===kind)
  for(let i=0;i<hits;i++){
    assert(!o.gone)
    f.hit(o,false,o,a,a)
  }
  assert(o.gone&&o.brokenAt===m.t)
}
assert(m.items.some(o=>o.kind==='flash'))
m.t+=.2;a.hp=0;history.record()
const index=f.panels.indexOf(window)
assert(!history.sample(0).match.field.panels[index].gone)
assert(history.sample(history.duration()).match.field.panels[index].gone)
assert(window.gone)
for(const x of [17,24,31]){
  const actor={x:X+x,y:-61,z:0,vz:0,yaw:0}
  for(let i=0;i<255;i++)walk(actor,{f:1},dt,f)
  assert(actor.y>-40&&Math.abs(altitude(actor)-26)<.01)
  for(const y of [-51,-48,-44,-41,-10,-6,-2,2]){
    const p={x:X+x,y},feet=f.floor(p.x,y),roof=f.headroom(p.x,y,feet)
    assert(roof>feet+3&&roof<32,'covered flight with headroom')
    assert(f.clip(p,p,feet+1.6,47)<1&&f.clip(p,p,47,feet+1.6)<1,'solid overhead')
  }
  Object.assign(actor,{y:-13,z:0})
  for(let i=0;i<226;i++)walk(actor,{f:1},dt,f)
  assert(actor.y>5&&Math.abs(altitude(actor)-9)<.01)
}
assert(f.nav.reachable(m.flags[0],m.flags[1])&&f.nav.reachable(m.flags[1],m.flags[2]))
assert.equal(f.panels.filter(o=>o.kind==='glass').length,21)
assert(f.clip({x:X+31,y:-33},{x:X+39,y:-33},28,28)<1,'solid number panel')
const tour=tourClock()
const exterior=tour(0),ship=exterior.m,field=ship.field
const state=()=>shipState(ship)
const gain=(cam,kind)=>field.ambience(cam,ship).find(s=>s.kind===kind)?.gain??0
assert.equal(field.roomMix(exterior.cam).tail,0)
assert(gain(exterior.cam,'surf')>0)
const bridge=tour(4).cam
assert(gain(bridge,'klaxon')>0)
assert.equal(gain(bridge,'wind'),0)
assert(field.enginePath(bridge,{}).gain<field.enginePath(exterior.cam,{}).gain)
tour(6.7)
assert(gain(bridge,'wind')>0)
const bay=tour(8).cam
assert(field.roomMix(bay).tail>field.roomMix(bridge).tail)
assert.equal(state().power(X+7,40),.07)
tour(10.2)
assert(gain(bay,'fire')&&gain(bay,'spray'))
tour(11.1)
assert.equal(state().power(X-7,40),.09)
assert.equal(state().power(X+7,40),.76)
assert.equal(gain(bay,'klaxon'),0)
const engine=tour(13).cam
assert(gain(engine,'turbine')>gain(bridge,'turbine'))
tour(15.4)
assert(gain(engine,'steam')>0)
assert.equal(gain(bay,'fire'),0)
for(const t of [18,18.9,21,24]){
  const {cam}=tour(t)
  assert(Object.values(cam).every(Number.isFinite))
}
assert.equal(state().power(X+7,40),0)
assert.equal(gain(engine,'turbine'),0)
ship.winner=1
assert(gain(exterior.cam,'lift')>0)
assert.equal(state().power(X-7,40),.22)
ship.t=37
assert(!state().spray&&!gain(engine,'steam'))
console.log('Sector clocks, port circuit, leak, deluge, steam and finale audio passed')
console.log('Formation altitude, rope POV, three stair lanes, lift ride and transfer, four damage types and replay passed')
