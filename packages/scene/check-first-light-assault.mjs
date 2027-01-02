import assert from 'node:assert/strict'
import {create,step} from './src/global/first-light.js'
import {previewSector} from './first-light-tour.js'
import {feedback} from './src/global/feedback.js'
import {altitude} from './src/global/elevation.js'
import {recorder} from './src/global/replay.js'
import {shipState,wreckHeat} from './src/global/first-light-systems.js'

const dt=1/60
function hangar(){
  const m=create({random:()=>.43})
  previewSector(m,2)
  m.t=m.rush.until=60
  m.fx=feedback();m.traces=[];m.field.insert()
  for(const a of m.units)Object.assign(a,{hp:0,dead:Infinity})
  return m
}
function stand(a,x,y,z=0){
  Object.assign(a,{x,y,z,vz:0,hp:100,dead:0,think:0})
}
for(const team of [0,1]){
  const m=hangar(),f=m.field,X=f.view.x
  const squad=(team?[34,35]:[2,3,4]).map(i=>m.units[i])
  for(const [j,a] of squad.entries())stand(a,X+(team?12:8)+j*.4,team?38+j:-41-j)
  const ride=new Set(),exited=new Set()
  for(let n=0;n<35*60;n++){
    const prev=squad.map(a=>[a.x,a.y,altitude(a)])
    step(m,dt)
    for(const [i,a] of squad.entries()){
      const [x,y,z]=prev[i]
      assert(Math.hypot(x-a.x,y-a.y)<.24&&Math.abs(z-altitude(a))<.2,'no warp at a landing')
      if(f.lift.deck.inside(a)&&altitude(a)>9.5&&altitude(a)<15.5){
        assert(Math.abs(altitude(a)-f.deckPad.top)<.1)
        ride.add(a)
      }
      if(ride.has(a)&&(team?a.y<15&&altitude(a)>15.9:a.y>31&&altitude(a)<9.1))exited.add(a)
    }
  }
  assert.equal(f.liftPatrol.routes[team].trips,squad.length)
  assert.equal(exited.size,squad.length)
}
{
  // A single platform has requests from opposite landings. Ignore
  // casualties here so competition for the controls is deterministic.
  const m=hangar(),{view,liftPatrol}=m.field
  for(const [j,i] of [34,35,2,3,4].entries()){
    const a=m.units[i]
    stand(a,view.x+(a.team?12+j:8)+j*.25,a.team?38+j:-41-j)
    Object.defineProperty(a,'inv',{get:()=>Infinity,set(){}})
  }
  for(let i=0;i<23*60;i++)step(m,dt)
  assert.deepEqual(liftPatrol.routes.map(r=>r.trips),[3,2])
}
{
  const m=hangar(),{lift,deckPad:pad}=m.field
  const bot=m.units[4]
  stand(bot,pad.x,pad.y,7);stand(m.me,pad.x+1,pad.y,7)
  assert(!lift.deck.request(bot,false))
  lift.update(dt,true)
  assert(pad.motion<0)
  assert(!lift.deck.request(bot,true))
  lift.update(dt,false);lift.update(dt,true)
  assert(pad.motion>0)
  for(let i=0;i<8;i++)lift.update(dt,false)
  assert.equal(pad.top,16)
  m.me.hp=0
  assert(!lift.deck.request(bot,false),'human command has priority')
  m.t+=2
  assert(lift.deck.request(bot,false))
}
console.log('Three down, two up, continuous boarding and manual priority passed')
{
  const m=hangar(),f=m.field
  stand(m.me,f.view.x,31)
  const history=recorder(m)
  history.record()
  const equipment=f.panels.filter(o=>['jet','tractor','hoist'].includes(o.kind))
  assert.equal(equipment.length,6)
  for(const o of equipment){
    const a={x:o.l-.12,y:o.y},b={x:o.r+.12,y:o.y},z=o.z+1.24
    const face={}
    assert(!f.clear(o.x,o.y,.5))
    assert(f.clip(a,b,z,z,0,face)<1&&face.o===o)
    f.nav.next(a,b)
    f.hit(o,false,o,a,m.me)
    assert(!o.gone)
    if(o.kind==='tractor')f.blast({x:o.x,y:o.y,z,kind:'at',a:m.me},1.9)
    else f.hit(o,true,o,a,m.me)
    assert(o.gone&&o.brokenAt===m.t,o.kind)
    assert(f.clear(o.x,o.y,.5))
    assert.equal(f.clip(a,b,z,z),1)
    assert(f.nav.reachable(o,b))
  }
  m.t+=.2;m.me.hp=0;history.record()
  for(const gone of [false,true,false]){
    const snap=history.sample(gone?history.duration():0).match
    for(const o of equipment)assert.equal(!!snap.field.panels[f.panels.indexOf(o)].gone,gone)
  }
  assert(equipment.every(o=>o.gone))
  assert(f.boxes.filter(o=>o.y<0&&['jet','tractor'].includes(o.kind)).every(o=>!o.breakable))
}
{
  const m=hangar(),f=m.field,X=f.view.x
  const wall=f.boxes.find(o=>o.kind==='wall'&&o.x===X+13&&o.y===-25)
  const point={x:wall.l,y:wall.y,z:18}
  m.fx.trace({point,impact:true,time:m.t,duration:.1,player:true},null,{o:wall},f.surface)
  assert.equal(m.fx.marks.local[0].nx,-1)
  m.t+=45
  let dots=0
  stand(m.me,point.x-2,point.y)
  f.markings({oval:()=>dots++},m)
  assert.equal(dots,2)
  const sam=f.battery.sites[0]
  Object.assign(sam,{hp:0,destroyedAt:m.t-39})
  assert(wreckHeat(sam,m.t)>0&&wreckHeat(sam,m.t)<.35)
  assert(f.ambience(point,m).some(s=>s.kind==='fire'&&s.x===sam.x))
  sam.hp=100
  assert.equal(wreckHeat(sam,m.t),0)
  previewSector(m,3)
  const engine={x:X-6,y:114,z:5}
  const turbine=()=>f.ambience(engine,m).find(o=>o.kind==='turbine')
  const normal=turbine()
  m.flags[3].targets[0].destroyed=true
  const state=shipState(m)
  assert(state.power(X-6,114)<state.power(X+6,114))
  assert(turbine().pitch<normal.pitch&&turbine().gain<normal.gain)
}
console.log('Six destructible bays, collision, sight, navigation, rewind, steel scars, SAM fire and local power passed')
