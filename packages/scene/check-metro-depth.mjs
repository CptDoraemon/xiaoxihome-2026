import assert from 'node:assert/strict'
import {start} from './src/global/metro.js'
import {spec} from './src/global/metro-data.js'
import {floor,treadAt,treadCount} from './src/global/metro-layout.js'
import {depthAudit} from './depth-audit.mjs'

const m=start(),q=m.metro,terrain=q.terrain
function scan(damaged){
  const audit=depthAudit(q.x),{box}=audit
  for(const o of q.boxes)if(o.breakable)o.gone=damaged
  const p={box,streak:box,shade(){},tube(){},oval(){},glow(){}}
  terrain.build(p)
  terrain.draw(p,m,{position:{z:0}},{visible:()=>true})
  return audit.count
}
for(const [l,r,a,b] of spec.ramps){
  const x=q.x+(l+r)/2,step=(b-a)/treadCount
  for(let i=0;i<treadCount;i++){
    const y=a+i*step
    const top=treadAt(x,y+.5*step)
    assert(top>floor(x,y)&&top<floor(x,y)+.02)
    assert.equal(treadAt(x,y+.99*step),top)
    assert(q.surface({x,y:y+.1*step,z:floor(x,y+.1*step)}).z>top)
  }
}
console.log('Metro depth · intact and damaged faces',scan(false),scan(true),'and all stair treads passed')
