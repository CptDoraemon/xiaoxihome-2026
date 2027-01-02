import assert from 'node:assert/strict'
import {create,step} from './src/global/starfall.js'
import {walk} from './src/global/terrain.js'
import {altitude} from './src/global/elevation.js'
import {advanceOnFoot} from './src/global/navigation.js'
import {planScale as k,circuit,crest,bastions} from './src/global/starfall-fort.js'

const m=create({random:()=>.45}),f=m.field,X=f.view.x
const path=circuit.map(([x,y])=>({...f.point(x,y),wall:true}))
const height=q=>crest-f.floor(q.x,q.y)
const dt=1/60
for(const human of [true,false])for(const dir of [1,-1]){
  const a={...path[0],z:height(path[0]),vz:0,human,hp:100,team:0,stamina:1}
  const p=m.flags[dir===1?2:3]
  f.objectives=[p]
  let ticks=0,input={}
  for(let i=1;i<=path.length;i++){
    const idx=(path.length+dir*i)%path.length,goal=path[idx]
    const distance=()=>Math.hypot(a.x-goal.x,a.y-goal.y)
    assert(f.wallNav.reachable(a,goal))
    for(let j=0;j<1100&&distance()>1.55;j++){
      if(human){
        a.yaw=Math.atan2(goal.x-a.x,goal.y-a.y)
        input={f:1,run:true}
      }else if(!j||j%9===0){
        input={}
        advanceOnFoot(m,a,input,goal,.75)
      }
      const oldX=a.x,oldY=a.y
      walk(a,input,dt,f)
      f.constrain(a,p)
      ticks++
      const tag=[human,dir,idx,a.x-X,a.y,altitude(a)].join(' ')
      assert(Math.hypot(oldX-a.x,oldY-a.y)<.4,'warp '+tag)
      assert(Math.abs(altitude(a)-crest)<.02,'height '+tag)
    }
    assert(distance()<=1.55,'stuck '+[human,dir,idx,a.x-X,a.y,goal.x-X,goal.y])
  }
  console.log(human?'Player':'Bot',dir,'25 wall legs in',(ticks/60).toFixed(2),'s')
}
// Exercise the map's actual patrol policy as well as individual route legs.
for(const [team,i,stage,site] of [[1,8,2,0],[0,15,3,2]]){
  const p=m.flags[stage], [x,y]=bastions[site].spawn
  f.objectives=[p]
  const a={...f.point(x,y),z:0,vz:0,hp:100,team,i,stamina:1}
  const seen=new Set()
  let input
  for(let tick=0;tick<12000&&seen.size<path.length;tick++){
    if(tick%9===0){
      const goal=f.approach(a,p,0)
      assert(goal?.wall)
      if(Math.hypot(a.x-goal.x,a.y-goal.y)<3.8)seen.add(goal)
      input={}
      advanceOnFoot(m,a,input,goal,.75)
    }
    walk(a,input,dt,f)
    f.constrain(a,p)
    assert(Math.abs(altitude(a)-crest)<.02)
  }
  assert.equal(seen.size,path.length,'patrol '+team+' near '+[a.x-X,a.y])
}
for(const b of bastions){
  const spawn=f.point(...b.spawn)
  assert(f.wallNav.reachable(spawn,path[b.i]))
}
for(const x of [X-12*k,X+12*k,X+25*k]){
  const q={x,y:136*k},low=f.floor(x,q.y)
  assert.equal(f.support(x,q.y,low),low)
  assert.equal(f.support(x,q.y,crest),crest)
  assert(f.clip(q,q,low+1,crest+1)<1)
}
m.rush.index=m.rush.secured=2
const p=m.flags[2]
f.objectives=[p]
for(const a of m.units){a.hp=0;a.dead=1e6}
const a=m.me
Object.assign(a,{x:X,y:136*k,z:crest-f.floor(X,136*k),vz:0,dead:0,hp:100})
Object.assign(m.units[2],p.posts[0],{hp:100,dead:0,human:true})
for(const q of m.flags[m.rush.index].targets)Object.assign(q,{armedAt:m.t,detonate:m.t})
step(m,dt)
assert.equal(m.rush.index,3)
for(let i=0;i<899;i++)step(m,dt)
assert(Math.abs(a.x-X)<.01&&a.y===136*k&&altitude(a)===crest)
console.log('Rampart access, three lower passages and C to D retention passed')
