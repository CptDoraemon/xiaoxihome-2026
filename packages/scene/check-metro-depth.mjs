import assert from 'node:assert/strict'
import {start} from './src/global/metro.js'
import {spec} from './src/global/metro-data.js'
import {floor,treadAt,treadCount} from './src/global/metro-layout.js'

// Compare like-facing, differently coloured axis-aligned box faces. Shared
// edges are fine. A positive overlap gives both paints the same depth.
const m=start(),q=m.metro,terrain=q.terrain
function scan(damaged){
  const buckets=new Map()
  let count=0
  function box(x,y,z,w,d,h,color,yaw=0,pitch=0,roll=0){
    if(yaw||pitch||roll)return
    const pos=[x-q.x,y,z],size=[w,d,h]
    for(let i=0;i<3;i++)for(const side of [-1,1]){
      const depth=pos[i]+side*size[i]/2
      const key=side*(i+1)+'/'+Math.round(depth*10000)
      const list=buckets.get(key)??[]
      for(const b of list){
        if(b.color===color)continue
        const intersects=j=>Math.abs(pos[j]-b.pos[j])<(size[j]+b.size[j])/2-.0001
        if(intersects((i+1)%3)&&intersects((i+2)%3))
          assert.fail('Coplanar Metro faces at '+pos+' and '+b.pos+' on axis '+i)
      }
      list.push({pos,size,color})
      buckets.set(key,list)
      count++
    }
  }
  for(const o of q.boxes)if(o.breakable)o.gone=damaged
  const p={box,streak:box,shade(){},tube(){},oval(){},glow(){}}
  terrain.build(p)
  terrain.draw(p,m,{position:{z:0}},{visible:()=>true})
  return count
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
