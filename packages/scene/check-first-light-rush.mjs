import assert from 'node:assert/strict'
import {create,step} from './src/global/first-light.js'
import {shipState} from './src/global/first-light-systems.js'
import {feedback} from './src/global/feedback.js'
import {playerInput} from './src/global/controls.js'
import {deckDrill} from './first-light-tour.js'

// Fixtures place actors at the devices. Every charge is installed, disarmed
// or destroyed by normal held input and fixed steps, never a timer shortcut.
const m=create({random:()=>.42}),{field,flags,rush,me}=m
m.fx=feedback();m.traces=[]
const play=deckDrill(m)
function alarms(t){
  return field.ambience(play(t)).filter(p=>p.kind==='klaxon'&&p.id)
}
const offline=()=>field.battery.sites.every(v=>v.offline&&v.ready===Infinity)
assert.deepEqual(alarms(3).map(p=>p.id),['A1','A2'])
assert.deepEqual(alarms(7.5).map(p=>p.id),['A2'])
assert.deepEqual(alarms(11).map(p=>p.id),['A1','A2'])
assert(alarms(27)[1].pitch>1.3)
assert.deepEqual(alarms(28).map(p=>p.id),['A1'])
assert.equal(rush.progress,.5)
assert(!offline()&&shipState(m).deck<0)
assert(field.brief(0).includes('A1')&&!field.brief(0).includes('A2'))
assert.equal(alarms(36).length,0)
assert(offline()&&shipState(m).deck===0)
assert.equal(m.tickets[0],225)
for(const a of m.units)if(a!==me)Object.assign(a,{hp:0,dead:Infinity})
const run=(n,use=false)=>{
  const keys=new Set(use?['KeyE']:[])
  for(let i=0;i<n;i++)step(m,1/60,playerInput(me,keys,{}))
}
for(let i=1;i<4;i++){
  const p=flags[i]
  assert.equal(field.objectives[0],p)
  assert.equal(m.rush.until,m.t)
  assert(field.brief(1).includes(p.targets[1].id))
  const before=m.tickets[0]
  for(const [j,q] of p.targets.entries()){
    assert.equal(q.z,field.floor(q.x,q.y))
    for(const group of p.sites.flat()){
      assert(group.pads.every(pad=>field.nav.reachable(pad,q)))
    }
    Object.assign(me,{x:q.x,y:q.y-1.6,z:0,vz:0})
    assert.equal(field.rushTarget(me),q)
    run(180,true)
    assert.equal(q.detonate,m.t+25)
    run(1499)
    assert(!q.destroyed&&p.owner===1)
    run(1)
    assert(q.destroyed)
    if(!j){
      assert.equal(rush.index,i)
      assert.equal(p.owner,1)
      assert.equal(m.tickets[0],before)
      assert.equal(m.winner,undefined)
      if(i===1)assert.equal(shipState(m).power(p.x,p.y),.68)
      if(i===2)assert(!shipState(m).spray)
    }
  }
  assert.equal(p.owner,0)
  assert.equal(rush.secured,i+1)
  assert.equal(m.tickets[0],257)
  if(i===1)assert.equal(shipState(m).power(p.x,p.y),.22)
  if(i===2)assert(shipState(m).spray)
}
assert.equal(m.winner,0)
assert(offline())
console.log('First Light · eight live charges, disarm/rearm, independent alarms, SAM shutdown, power, deluge and victory passed')
