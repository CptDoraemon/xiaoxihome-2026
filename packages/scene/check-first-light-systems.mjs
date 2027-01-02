import assert from 'node:assert/strict'
import {waveform} from './src/global/soundscape.js'
import {wash} from './src/global/battle-art.js'
import {shipState} from './src/global/first-light-systems.js'
import {tourClock} from './first-light-tour.js'
import {create,step} from './src/global/first-light.js'
import {recorder} from './src/global/replay.js'
import {altitude} from './src/global/elevation.js'
import {feedback} from './src/global/feedback.js'
import {act,effects} from './src/global/combat.js'
import {walk} from './src/global/terrain.js'
import {upRoute,downRoute,indicator} from './src/global/first-light-trunk.js'
const m=create({random:()=>.5}),{field:f,me:a}=m
m.fx=feedback();m.traces=[]
const dt=1/60,X=f.view.x
for(const name of ['swipe','glass','liftUp','liftDown','flares'])assert(f.prepareSounds.includes(name))
for(let n=1;n<=6;n++){
  let draws=0
  const g=create({base:{id:'0'+n},random:()=>{draws++;return n/7}}),s=g.field,{exit,touchdown}=s.insertion
  const initialDraws=draws,lead=s.lifts[n-1],start={x:lead.x,y:lead.y}
  assert.equal(g.me.transport,'0'+n)
  assert(s.insertion.follow)
  assert.equal(exit,n%2?5:8)
  let last,door,body,bank=0,flare=0,heading=0
  for(let frame=0;frame<900;frame++){
    g.t=frame/60
    s.insert()
    const c=s.openingCamera(false,84)
    s.insertion.mode=1
    const close=s.openingCamera(false,84)
    s.insertion.mode=0
    const pos={x:g.me.x,y:g.me.y,z:altitude(g.me)}
    if(last){
      assert(Math.hypot(close.x-door.x,close.y-door.y,close.z-door.z)<.75)
      assert(Math.hypot(pos.x-body.x,pos.y-body.y,pos.z-body.z)<.55)
      assert(Math.abs(c.yaw-last.yaw)<.05)
    }
    door=close;body=pos
    if(g.t<=exit*.35){
      assert.equal(lead.x,start.x)
      assert(lead.y>=start.y&&Math.abs(lead.yaw)<.001)
    }
    bank=Math.max(bank,Math.abs(lead.roll))
    flare=Math.max(flare,lead.pitch)
    heading=Math.max(heading,Math.abs(lead.yaw))
    if(g.t===exit){
      assert(lead.y-start.y>76&&Math.abs(lead.yaw)<.01)
      assert(Math.hypot(lead.x-lead.pad.x,lead.y-lead.pad.y)<1.3)
    }
    if(g.t>=touchdown)assert(Math.hypot(lead.x-lead.pad.x,lead.y-lead.pad.y)<.001)
    if(frame%3===0){
      checkSpacing(s.lifts)
      for(const b of g.units){
        if(b===g.me||b.transport!==g.me.transport)continue
        const z=altitude(b)
        assert(Math.hypot(c.x-b.x,c.y-b.y,Math.max(0,z-c.z,c.z-z-1.83))>.7,'camera inside another rider')
      }
    }
    assert([c.x,c.y,c.z,c.yaw,c.pitch,c.roll,c.fov].every(Number.isFinite))
    if(last)assert(Math.hypot(c.x-last.x,c.y-last.y,c.z-last.z)<.75,'camera jump at '+frame)
    if(g.t>exit+.1&&g.t<touchdown-.4)assert(g.me.rappel&&g.me.z>0&&!c.subject)
    last=c
  }
  assert(bank>.25&&flare>.12&&heading>.48)
  assert.equal(last.fov,84)
  assert.equal(door.fov,84)
  assert.equal(last.subject,g.me)
  assert(Math.abs(last.z-17.58)<.01&&Math.abs(last.x-g.me.x)<.01&&Math.abs(last.y-g.me.y)<.01)
  assert(!g.me.rappel&&g.me.z===0)
  assert.equal(s.openingCamera(true).fov,65)
  for(let frame=900;frame<=1560;frame+=3){
    g.t=frame/60
    s.insert()
    checkSpacing(s.lifts)
  }
  assert(s.lifts.every(v=>!v.hp))
  assert.equal(draws,initialDraws)
}
function checkSpacing(lifts){
  for(const [i,v] of lifts.entries())for(let j=0;j<i;j++){
    const b=lifts[j]
    assert(Math.hypot(v.x-b.x,v.y-b.y)>18,'transport separation')
  }
}
const flight=seed=>{
  const g=create({random:()=>seed})
  g.t=3.8;g.field.insert()
  return g.field.lifts.map(v=>[v.x,v.y,v.z,v.pitch,v.roll,v.yaw])
}
assert.deepEqual(flight(.1),flight(.1))
assert.notDeepEqual(flight(.1),flight(.2))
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
function traverse(actor,x,y){
  let n=0
  while(Math.hypot(X+x-actor.x,y-actor.y)>.084){
    assert(++n<650,'blocked at '+[actor.x-X,actor.y,altitude(actor)]+' heading to '+[x,y])
    actor.yaw=Math.atan2(X+x-actor.x,y-actor.y)
    const h=altitude(actor)
    walk(actor,{f:1},dt,f)
    f.constrain(actor,m.flags[2])
    assert(Math.abs(h-altitude(actor))<.13,'unexpected height change')
  }
}
for(const side of [1,-1]){
  const lane=x=>side>0?x:48-x
  const actor={x:X+lane(21),y:-61,z:0,vz:0,yaw:0}
  f.syncHatches([{owner:1},{owner:1}])
  for(let i=0;i<80;i++)walk(actor,{f:1},dt,f)
  assert(actor.y< -56)
  f.syncHatches(m.flags)
  for(const [x,y] of upRoute)traverse(actor,lane(x),y)
  assert(Math.abs(altitude(actor)-26)<.01)
  for(const [x,y] of [[16,-51],[16,-49],[21,-44],[21,-41]]){
    const p={x:X+lane(x),y},feet=f.floor(p.x,y),roof=f.headroom(p.x,y,feet)
    assert(roof>feet+2.38&&roof<32,'covered flight with headroom')
    assert(f.clip(p,p,feet+1.6,47)<1&&f.clip(p,p,47,feet+1.6)<1,'solid overhead')
  }
  for(const [x,y] of downRoute)traverse(actor,x>=16?lane(x):x,y)
  assert(Math.abs(altitude(actor)-9)<.01)
}
for(const team of [0,1]){
  const lift=f.deckPad
  const ride=height=>{
    assert(f.lift.available(a)&&f.lift.prompt(a).action)
    m.fx.sounds.length=0
    step(m,dt,{use:true})
    assert.equal(indicator(m.flags,lift),height===9?'down':'up')
    assert(f.ambience(a,m).some(s=>s.kind==='hydraulic'&&s.y===26&&s.gain>0))
    for(let i=1;i<210;i++)step(m,dt,{})
    assert.equal(lift.top,height)
    assert.equal(indicator(m.flags,lift),height===9?'lower':'upper')
    const cues=m.fx.sounds.filter(e=>e.kind==='liftDown'||e.kind==='liftUp')
    assert.equal(cues.length,1)
    assert.equal(cues[0].kind,height===9?'liftDown':'liftUp')
    assert.equal(cues[0].z,height+1.1)
    assert.equal(cues[0].time,lift.arrivedAt)
  }
  Object.assign(a,{team,hp:100,dead:0,x:X+11,y:-21,z:0,vz:0})
  m.rush.index=1
  assert(!f.lift.available({...a,x:lift.x,y:lift.y,z:7}))
  m.rush.index=2
  traverse(a,11,26);traverse(a,17,26)
  assert.equal(altitude(a),16)
  ride(9)
  assert.equal(altitude(a),9)
  traverse(a,17,32);traverse(a,11,32);traverse(a,11,26)
  traverse(a,17,26);ride(16)
  assert.equal(altitude(a),16)
  traverse(a,11,26);traverse(a,11,20)
  assert.equal(altitude(a),16)
  Object.assign(a,{x:X+11,y:26,z:0})
  ride(9)
  assert.equal(altitude(a),9)
  Object.assign(a,{z:7})
  ride(16)
  assert.equal(altitude(a),16)
}
assert(f.nav.reachable(m.flags[0],m.flags[1])&&f.nav.reachable(m.flags[1],m.flags[2]))
assert.equal(f.panels.filter(o=>o.kind==='glass').length,21)
assert(f.clip({x:X+31,y:-33},{x:X+39,y:-33},28,28)<1,'solid number panel')
{
  const g=create(),s=g.field,p=s.deckPad,b=g.units[1]
  assert.equal(indicator(g.flags,p),'off')
  g.flags[1].owner=0;g.rush.index=2;g.fx=feedback()
  Object.assign(g.me,{x:p.x,y:p.y,z:7,hp:100,vz:0})
  Object.assign(b,{x:p.x,y:p.y,z:0,hp:100,vz:0})
  for(let i=0;i<240;i++){g.t+=dt;s.lift.update(dt,i===0)}
  assert.equal(indicator(g.flags,p),'blocked')
  assert(!s.lift.moving&&!g.fx.sounds.length&&p.z>=10.8)
  const recording=recorder(g)
  recording.record()
  b.y=38
  for(let i=0;i<140;i++){g.t+=dt;s.lift.update(dt,false)}
  assert.equal(p.top,9)
  assert.equal(g.fx.sounds.filter(e=>e.kind==='liftDown').length,1)
  g.me.hp=0
  recording.record()
  const replayState=time=>{
    const snapshot=recording.sample(time).match
    return indicator(snapshot.flags,shipState(snapshot).deckPad)
  }
  assert.equal(replayState(recording.duration()),'lower')
  assert.equal(replayState(0),'blocked')
  assert.equal(replayState(recording.duration()),'lower')
  const high=waveform('liftUp'),low=waveform('liftDown')
  assert(high.every(Number.isFinite)&&low.every(Number.isFinite))
  const energy=a=>a.slice(Math.round(a.length*.24),Math.round(a.length*.3)).reduce((n,x)=>n+x*x,0)
  assert(energy(low)>energy(high)*3)
}
{
  const g=create(),s=g.field,{edge}=s.terrain.rotorDeck
  const v=s.lifts[0],surfaces=new Set()
  let spray=0,dry=0,cross=0
  for(let n=0;n<=90;n++){
    g.t=n/10;s.insert();surfaces.clear()
    wash({puff(x,y,z,w,alpha,h){
      assert(w>0&&h>0&&alpha>0&&alpha<1)
      if(edge(x,y)<0){assert(z<4);spray++;surfaces.add('sea')}
      else{assert(z>16&&z<18);dry++;surfaces.add('deck')}
    },ripple(x,y,z){assert(edge(x,y)<0&&z<.5)}},v,g.t,false,s.terrain.rotorDeck)
    if(surfaces.size===2)cross++
  }
  assert(spray&&dry&&cross)
}
{
  const g=create(),s=g.field,mid=g.flags[1].x
  g.t=28;g.flags[0].owner=0
  const window=s.panels.find(o=>o.kind==='glass'&&o.x<mid)
  s.hit(window,false,window,g.me,g.me)
  const level=dx=>shipState(g).power(mid+dx,-30)
  assert(level(-6)<.2&&level(6)===.68)
  g.t+=1;assert(level(-6)>.3&&level(-6)<.56)
  g.t+=3;assert.equal(level(-6),.68)
  g.flags[1].targets[1].destroyed=true
  assert(level(6)===.22&&level(-6)===.68&&level(0)===.68)
  g.t=27;assert.equal(level(-6),.68)
}
console.log('Landing chimes, lift interlock, rotor spray transition and independent bridge circuits passed')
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
console.log('Formation altitude, rope POV, mirrored stairwells, deck and gallery lift transfers, four damage types and replay passed')
