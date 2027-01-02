import assert from 'node:assert/strict'
import {maps} from './src/global/maps.js'
import {kill} from './src/global/rules.js'
import {recorder} from './src/global/replay.js'

for(const entry of maps.filter(p=>p.mode==='Rush')){
  const {create,step}=await entry.load()
  const m=create(),dt=1/60
  m.t=m.rush.until
  m.field.insert?.(m)
  for(const a of m.units)Object.assign(a,{hp:0,dead:Infinity,think:Infinity,input:{}})
  function place(a,q){
    Object.assign(a,{x:q.x,y:q.y,z:q.z-m.field.floor(q.x,q.y),vz:0,hp:100,down:0,dead:0,
      v:null,human:true,drop:null,input:{},inv:Infinity,think:Infinity})
    m.me=a;m.team=a.team
  }
  function run(n,use=false){
    for(let i=0;i<n;i++)step(m,dt,{use})
  }
  const atk=m.units[0],def=m.units[32]
  const [a,b]=m.flags[0].targets
  const history=recorder(m)
  place(atk,a)
  history.record()
  run(120,true)
  assert(a.elapsed>1.9&&a.armedAt===null)
  run(1)
  assert.equal(a.elapsed,0)
  atk.z=4
  assert(!m.field.rushTarget(atk))
  place(atk,a)
  run(180,true)
  assert.equal(a.detonate,m.t+25)
  history.record()
  place(def,a)
  run(239,true)
  assert(a.armedAt!=null)
  run(1,true)
  assert.equal(a.armedAt,null)
  assert.equal(m.rush.progress,0)
  kill(m,def)
  history.record()
  assert.equal(history.sample(0).match.flags[0].targets[0].armedAt,null)
  assert(history.sample(5.02).match.flags[0].targets[0].armedAt!=null)
  place(atk,b)
  run(180,true)
  assert(b.armedAt!=null)
  run(1499)
  assert(!b.destroyed)
  run(1)
  assert(b.destroyed&&!a.destroyed)
  assert.equal(m.rush.index,0)
  assert.equal(m.rush.progress,.5)
  assert.equal(m.flags[0].owner,1)
  place(atk,a)
  run(180,true)
  run(1500)
  assert.equal(m.rush.index,1)
  assert.equal(m.flags[0].owner,0)
  assert.equal(m.rush.progress,0)
  const next=m.flags[1].targets
  assert(next.every(q=>!q.destroyed&&q.armedAt===null))
  assert(!m.field.rushTarget(atk))
  m.t=m.rush.until
  place(atk,next[0])
  const partner=m.units[4]
  place(partner,next[1])
  atk.input={use:true}
  run(180,true)
  assert(next.every(q=>q.armedAt!=null))
  m.tickets[0]=1
  kill(m,partner)
  assert.equal(m.winner,1)
  assert(!next.some(q=>q.destroyed))
  // Complete all four sectors with actual hold inputs. Only skip
  // the idle part of each fuse after both interactions have succeeded.
  const round=create()
  round.t=round.rush.until
  round.field.insert?.(round)
  for(const a of round.units)if(a!==round.me)Object.assign(a,{hp:0,dead:Infinity})
  for(const p of round.flags){
    round.t=round.rush.until
    for(const q of p.targets){
      Object.assign(round.me,{x:q.x,y:q.y,z:q.z-round.field.floor(q.x,q.y),vz:0,inv:Infinity})
      for(let i=0;i<180;i++)step(round,dt,{use:true})
      assert(q.armedAt!=null,p.name+' '+q.id+' must be armable')
    }
    round.t=p.targets[1].detonate-dt
    step(round,dt)
    assert(p.targets.every(q=>q.destroyed))
    assert.equal(round.rush.secured,p.i+1)
  }
  assert.equal(round.winner,0)
  console.log(entry.name,'arm, interrupt, disarm, replay, A2 first, independent fuses, transition and last ticket passed')
}
