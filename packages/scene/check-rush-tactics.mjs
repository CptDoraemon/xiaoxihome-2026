import assert from 'node:assert/strict'
import {maps} from './src/global/maps.js'
import {rushTactics} from './src/global/rush-tactics.js'

for(const entry of maps.filter(p=>p.mode==='Rush')){
  const {create,step}=await entry.load()
  let seed=1234,smoke=0,frag=0
  const m=create({random:()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296})
  m.me.human=false
  const {rushStats:stats,onShot}=m.field
  m.field.onShot=(a,slot)=>{
    onShot?.(a,slot)
    if(slot===3){if(a.role===3)smoke++;else frag++}
  }
  const run=seconds=>{for(let n=0;n<60*seconds;n++)step(m,1/60)}
  // Inspect choices before pathfinding or contact can move the squad.
  const plan=rushTactics(m),stage=m.flags[0]
  plan.prepare(stage)
  const defenders=m.units.filter(a=>a.team)
  const posts=defenders.map(a=>plan.plan(a,stage,null,{}).goal)
  assert(new Set(posts.map(p=>[p.x,p.y].join())).size>=8,entry.id+' dispersed posts')
  run(m.rush.until+1)
  const [q]=m.flags[0].targets
  Object.assign(q,{armedAt:m.t,detonate:m.t+25})
  run(.3)
  assert.equal(stats.counters,2,entry.id+' assigns a disarmer and a backup immediately')
  run(55)
  console.log(entry.id,{...stats,smoke,frag})
  assert(stats.holds>0&&stats.bounds>0)
  assert(smoke>0&&frag>0)
}
