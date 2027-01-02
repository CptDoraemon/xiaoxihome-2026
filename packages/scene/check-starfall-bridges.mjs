import assert from 'node:assert/strict'
import {create} from './src/global/starfall.js'
import {crest} from './src/global/starfall-fort.js'
import {walk} from './src/global/terrain.js'
import {altitude} from './src/global/elevation.js'
import {advanceOnFoot} from './src/global/navigation.js'
import {blast} from './src/global/combat.js'
import {recorder} from './src/global/replay.js'

const m=create(),f=m.field,X=f.view.x
assert.equal(f.spans.length,4)
const dt=1/60
const actor=(q,team,human,i)=>({...q,z:crest-f.floor(q.x,q.y),vz:0,team,human,i,hp:100,stamina:1})
const distance=(a,q)=>Math.hypot(a.x-q.x,a.y-q.y)
for(const b of f.spans){
  const p=m.flags[b.index<2?2:3]
  f.objectives=[p]
  m.rush.index=p.i
  for(const human of [true,false])for(const team of [0,1]){
    const a=actor(b.home,team,human,16+b.index%2)
    for(const goal of [b.post,b.home]){
      let input
      for(let n=0;n<720&&distance(a,goal)>1.9;n++){
        if(human){
          a.yaw=Math.atan2(goal.x-a.x,goal.y-a.y)
          input={f:1,run:true}
        }else if(n%8===0){
          input={}
          advanceOnFoot(m,a,input,f.approach(a,p,0),.75)
        }
        const prev={...a}
        walk(a,input,dt,f)
        f.constrain(a,p)
        assert(distance(a,prev)<.32&&Math.abs(altitude(a)-crest)<.01,b.id+' warped')
      }
      assert(distance(a,goal)<=1.9,b.id+' stuck '+[team,human,a.x-X,a.y])
    }
  }
  // Start the attack at the normal lower deployment, including the ramp and wall turn.
  const pad=p.sites[0][b.side>0?1:0].pads[0]
  const runner={...pad,z:0,vz:0,hp:100,team:0,i:16+b.index%2,stamina:1}
  let order
  for(let n=0;n<4400&&distance(runner,b.post)>2;n++){
    if(n%8===0){
      order={}
      advanceOnFoot(m,runner,order,f.approach(runner,p,0),.75)
    }
    walk(runner,order,dt,f)
    f.constrain(runner,p)
  }
  assert(distance(runner,b.post)<=2,'approach '+[b.id,runner.x-X,runner.y,altitude(runner)])
  const connected=()=>f.wallNav.reachable(b.home,b.post)
  assert(connected())
  const arc=()=>f.clip(b,b,crest+1,crest-1)
  assert(arc()<1)
  const shot={kind:'frag',x:b.x,y:b.y,z:crest+.1,a:m.units[3]}
  const history=recorder(m)
  history.record()
  blast(m,{...shot})
  assert.equal(b.hits,1)
  assert(connected())
  const occupant=m.units[35]
  Object.assign(occupant,actor(b,1,false,3),{dead:0,inv:0})
  m.t+=.2
  blast(m,{...shot})
  assert(occupant.dead)
  assert(!connected()&&b.gone&&arc()===1)
  assert(f.support(b.x,b.y,crest)<crest-4)
  assert(f.spans.every(q=>q===b||f.wallNav.reachable(q.post,q.home)))
  for(const q of [b.home,b.post]){
    const a=actor(q,0,true,0)
    a.yaw=Math.sign(b.x-q.x)*Math.PI/2
    for(let n=0;n<210;n++){walk(a,{f:1,run:true},dt,f);f.constrain(a,p)}
    assert(Math.abs(a.x-b.x)>=b.w/2-.01&&Math.abs(altitude(a)-crest)<.01)
  }
  const isolated=actor(b.post,1,false,16)
  assert.equal(f.approach(isolated,p,0),b.post)
  m.me.hp=0;history.record()
  const broken=time=>history.sample(time).match.field.panels.find(q=>q.id===b.id).gone
  assert(!broken(0)&&broken(.2))
  m.me.hp=100
  m.t+=24;f.afterStep(m,dt,true)
  assert(!connected())
  m.t+=1;f.afterStep(m,dt,true)
  assert(connected()&&!b.gone&&arc()<1&&b.hits===0)
  console.log(b.id,'both teams and directions, collapse, isolation, replay and repair passed')
}
