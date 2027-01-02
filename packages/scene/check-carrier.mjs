import assert from 'node:assert/strict'
import {create} from './src/global/lemon-bay.js'
import {X} from './src/global/lemon-data.js'
import {floor} from './src/global/lemon-layout.js'
import {boxField} from './src/global/box-field.js'
import {act,effects,weapon,reticlePoint} from './src/global/combat.js'
import {feedback} from './src/global/feedback.js'
import {seatPosition} from './src/global/ballistics.js'
import {board,drive,mountState} from './src/global/vehicles.js'
import {angle} from './src/global/config.js'
import {covers,mountOf,trainMount} from './src/global/mounts.js'
import {think} from './src/global/bots.js'
import {carrierModel} from './src/global/ifv.js'

const dt=1/60
function setup(seat=0,wall=false){
  const m=create({ride:'0-'+seat,random:()=>.5})
  const a=m.me,v=a.v
  m.t=12;m.traces=[];m.fx=feedback()
  Object.assign(v,{x:X,y:0,yaw:0})
  for(const b of v.seats)Object.assign(b,{x:X,y:0,yaw:mountOf(b)?.yaw??0,pitch:0})
  const boxes=wall?[{x:X+1,y:6,z:10,w:.32,d:5,h:4,kind:'stone'}]:[]
  Object.assign(m.field,boxField({x:X,boxes,floor}))
  const target=(index,x,y)=>Object.assign(m.units[index],{x:X+x,y,z:0,inv:0})
  return {m,a,v,target,fire:()=>{act(m,a,{fire:true},dt);m.t+=dt;effects(m,dt)}}
}
{
  const {m,a,v,target,fire}=setup()
  const direct=target(32,0,6),near=target(33,.82,6),far=target(34,2.3,6)
  const safe=target(35,3.12,6),friendly=target(1,-1,6)
  a.pitch=Math.atan2(-1.43,6)
  fire()
  assert.equal(direct.hp,70,'direct damage is applied once')
  assert(near.hp<far.hp&&far.hp<100&&near.hp>=76)
  assert(safe.hp===100&&friendly.hp===100&&v.hp===100)
  assert(m.fx.events.some(e=>e.kind==='blast'&&e.compact&&e.r===3))
  assert.equal(m.traces.length,1)
  const yaw=a.yaw
  drive(m,v,{f:1,r:1},dt)
  assert(v.yaw!==yaw&&v.speed>0&&a.yaw===yaw)
  assert(board(a,v,1));assert.equal(mountState(a).heat,0)
  assert(board(a,v,0));assert(mountState(a).heat>0)
}
{
  const {a,target,fire}=setup(0,true)
  target(32,0,6)
  const protectedUnit=target(33,1.6,6)
  a.pitch=Math.atan2(-1.43,6)
  fire()
  assert.equal(protectedUnit.hp,100,'no blast through courtyard walls')
}
{
  const {a,m,target,fire}=setup()
  a.pitch=-.25
  const impact=reticlePoint(m,a)
  const exposed=target(32,.83,impact.y)
  fire()
  assert(exposed.hp<100&&m.fx.events.some(e=>e.compact),'ground burst')
}
for(const seat of [1,2]){
  const {m,a,v,target,fire}=setup(seat)
  const s=seat===1?-1:1,origin=seatPosition(a)
  assert.equal(weapon(a),'Window LMG')
  assert.equal(origin.x,X+s*1.51)
  const direct=target(32,s*8,origin.y),nearby=target(33,s*8,origin.y+1.4)
  assert(covers(a,direct,mountOf(a)))
  assert(!covers(a,{x:X-s*8,y:0},mountOf(a)))
  a.pitch=-.09
  fire()
  assert.equal(direct.hp,77)
  assert.equal(nearby.hp,100)
  assert(!m.fx.events.some(e=>e.compact))
  assert.equal(mountState(v.seats[3-seat]).heat,0)
  a.yaw=-s*Math.PI/2;a.pitch=1
  trainMount(a)
  assert(Math.abs(angle(a.yaw-s*Math.PI/2))<=1.121&&a.pitch<=.43)
}
{
  const {m,a,v,target}=setup()
  a.human=false
  const enemy=target(32,0,9)
  a.target=enemy;a.react=0
  v.dropped=false
  const input=think(m,a)
  assert(input.fire&&a.target===enemy)
  const counts={}
  const p=new Proxy({joint:(...args)=>args.at(-1)()},{get:(o,k)=>o[k]??((...args)=>{
    assert(args.every(Number.isFinite),String(k))
    counts[k]=(counts[k]||0)+1
  })})
  carrierModel(p,v,1,2,true,0,0,null,m.t,false)
  assert(counts.box>300&&counts.tube>80)
}
console.log('Carrier · independent steering, sight origins, both window arcs, AI, moving tracks, direct, ground, falloff, friendly and wall protection passed')
