import assert from 'node:assert/strict'
import {create,step} from './src/global/starfall.js'
import {dist} from './src/global/config.js'
import {kill,redeploy} from './src/global/rules.js'

const at=(a,s)=>s.pads.some(q=>a.x===q.x&&a.y===q.y)
for(const id of ['W','E']){
  const m=create({team:0,base:{id}})
  const a=m.me,guards=m.units.filter(b=>b.team)
  const range=()=>Math.min(...guards.filter(b=>b.hp).map(b=>dist(a,b)))
  assert(at(a,m.flags[0].sites[0].find(s=>s.id===id)))
  assert(range()>50)
  const attackers=m.units.filter(b=>!b.team)
  for(const unit of attackers)assert(attackers.every(b=>b===unit||dist(unit,b)>=1),'overlapping first wave')
  console.log(id,'opening enemy separation',range().toFixed(1),'m')
  for(const b of m.units){b.think=Infinity;b.input={}}
  for(const p of m.flags.slice(0,-1)){
    const next=m.flags[p.i+1],sites=next.sites[0]
    const chosen=sites.find(s=>s.id===id),other=sites.find(s=>s!==chosen)
    // Leave two sentries at the previous defensive deployment line.
    for(const [i,s] of p.sites[1].slice(0,2).entries())
      Object.assign(guards[i],{x:s.x,y:s.y,z:0})
    for(const q of p.targets)Object.assign(q,{armedAt:m.t,detonate:m.t})
    step(m,1/60)
    assert.equal(m.rush.index,next.i)
    function spawn(){
      kill(m,a)
      m.t=a.dead
      assert(redeploy(m,chosen,a.role,false))
      assert(range()>=12,next.id+' too close to a defender')
    }
    spawn()
    assert(!sites.some(s=>at(a,s)),next.id+' needs rear fallback')
    for(const g of guards)Object.assign(g,{x:next.x,y:next.y})
    Object.assign(guards[0],{x:chosen.x,y:chosen.y})
    spawn()
    assert(at(a,other),next.id+' should switch flank')
    Object.assign(guards[0],{x:next.x,y:next.y})
    spawn()
    assert(at(a,chosen),next.id+' should honour safe site')
  }
}
console.log('Both flanks and three live advances passed with defenders remaining on the previous line')
