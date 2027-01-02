// Contract smoke test for any registered Rush map. No graphics or optional map imports.
import assert from 'node:assert/strict'
import {maps} from './src/global/maps.js'
import {available} from './src/global/rules.js'
import {overlay,projection} from './src/global/tactical-map.js'

export function checkRushMap({create,step}){
  for(const team of [0,1]){
    let seed=1234
    const random=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
    const m=create({team,role:0,level:1,random})
    const {field,rush}=m
    assert.equal(m.units.length,64)
    assert.equal(m.me.team,team)
    assert.equal(rush.index,0)
    assert.equal(field.objectives[0],m.flags[0])
    assert(available(m,team).length)
    for(const p of m.flags){
      assert.deepEqual(p.targets.map(q=>q.id),[p.id+'1',p.id+'2'])
      const labels=[]
      const map=projection(m,320,400,false)
      overlay({fillRect(){}},m,team,null,map,{paired:true,sites:p.targets,
        text(c,id,x){labels.push({id,x})}})
      assert.deepEqual(labels.map(v=>v.id),p.targets.map(q=>q.id))
      assert(Math.abs(labels[0].x-labels[1].x)>=28,'overlapping target labels')
      for(const q of p.targets){
        assert.equal(q.armedAt,null)
        assert.equal(q.destroyed,false)
        assert(field.clear(q.x,q.y,.75),p.name+' blocked target '+q.id)
        assert(field.nav.reachable(p.posts[0],q),p.name+' unreachable target '+q.id)
      }
      for(const q of p.posts){
        assert(Number.isFinite(q.x+q.y)&&Math.abs(q.x-p.x)<=p.w/2&&Math.abs(q.y-p.y)<=p.d/2,p.id+' post outside objective')
      }
      for(const side of [0,1]){
        const ids=new Set()
        for(const s of p.sites[side]){
          assert(s.id&&!ids.has(s.id)&&s.hq&&s.team===side,s.name+' invalid site')
          ids.add(s.id)
          for(const pad of s.pads){
            assert(Number.isFinite(pad.x+pad.y),s.name+' invalid pad')
            if(field.clear)assert(field.clear(pad.x,pad.y,.42),s.name+' blocked pad')
            if(field.nav?.reachable)assert(field.nav.reachable(pad,p.posts[0]),s.name+' unreachable')
          }
        }
      }
    }
    const end=rush.until+2
    while(m.t<end){
      const before=m.t
      step(m,1/60,{})
      assert(m.t>before&&Number.isFinite(rush.time+rush.progress))
    }
    for(const a of m.units)assert(Number.isFinite(a.x+a.y+a.z))
    assert.equal(m.winner,undefined)
  }
}

if(process.argv[2]){
  const entry=maps.find(p=>p.id===process.argv[2])
  assert.equal(entry?.mode,'Rush','Pass the registered Rush map ID')
  checkRushMap(await entry.load())
  console.log(entry.name+' · Both factions, stage data, deployment, routes and first two combat seconds passed')
}
