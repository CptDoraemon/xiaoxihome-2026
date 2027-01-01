import assert from 'node:assert/strict'
import {start} from './src/global/metro.js'
import {spec} from './src/global/metro-data.js'
import {floor,treadAt,treadCount} from './src/global/metro-layout.js'
import {depthAudit} from './depth-audit.mjs'

const m=start(),q=m.metro,terrain=q.terrain
// Check the actual draw boxes as well as the physics. Scenery can seal
// a doorway visually even when every bot, body and ray test succeeds.
const entry=[-73,-69.5,-67,-66]
for(const y of entry){
  const a={x:q.x+24,y},b={x:q.x+30,y},z=floor(a.x,y)+1.62
  for(let x=a.x;x<=b.x;x+=.25)assert(q.clear(x,y,.42))
  assert.equal(q.clip(a,b,z,z),1)
  assert.equal(q.clip(b,a,z,z),1)
}
function scan(damaged){
  const audit=depthAudit(q.x)
  function box(x,y,z,w,d,h,color,yaw,pitch,roll){
    audit.box(x,y,z,w,d,h,color,yaw,pitch,roll)
    if(x+w/2<=q.x+24||x-w/2>=q.x+30||yaw||pitch||roll)return
    for(const lane of entry)if(Math.abs(y-lane)<d/2){
      const base=floor(q.x+25,lane)
      assert(z+h/2<=base+.1||z-h/2>=base+2.1,
        'A east service entrance blocked by scenery at '+[x-q.x,y,z]+' on lane '+lane)
    }
  }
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
