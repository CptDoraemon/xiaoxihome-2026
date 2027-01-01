import assert from 'node:assert/strict'

// Compare like-facing, differently coloured axis-aligned box faces. Shared
// edges are fine. A positive overlap gives both paints the same depth.
export function depthAudit(originX=0){
  const buckets=new Map()
  let count=0
  function box(x,y,z,w,d,h,color,yaw=0,pitch=0,roll=0){
    if(yaw||pitch||roll)return
    const pos=[x-originX,y,z],size=[w,d,h]
    for(let i=0;i<3;i++)for(const side of [-1,1]){
      const depth=pos[i]+side*size[i]/2
      const key=side*(i+1)+'/'+Math.round(depth*10000)
      const list=buckets.get(key)??[]
      for(const b of list){
        if(b.color===color)continue
        const intersects=j=>Math.abs(pos[j]-b.pos[j])<(size[j]+b.size[j])/2-.0001
        if(intersects((i+1)%3)&&intersects((i+2)%3))
          assert.fail('Coplanar faces at '+pos+' and '+b.pos+' on axis '+i)
      }
      list.push({pos,size,color})
      buckets.set(key,list)
      count++
    }
  }
  return {box,get count(){return count}}
}
