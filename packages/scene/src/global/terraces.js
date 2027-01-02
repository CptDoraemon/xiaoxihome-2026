// Single-level extensions of a height field. A flight is specified in local
// metres along its axis. Convex landings can overlap at the same elevation.
export function terraces(specs){
  const regions=[]
  function polygon(points,stage,z){
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
    const edges=points.map(([x,y],i)=>{
      const [u,v]=points[(i+1)%points.length],dx=u-x,dy=v-y
      return {x,y,dx,dy,len:dx*dx+dy*dy}
    })
    regions.push({points,stage,z,edges,l:Math.min(...xs),r:Math.max(...xs),s:Math.min(...ys),n:Math.max(...ys)})
  }
  for(const t of specs){
    const {stage,top,base,length,width}=t
    for(const pad of t.pads)polygon(pad,stage,()=>top)
    if(!length)continue
    const {origin:[ox,oy],axis:[dx,dy]}=t
    const at=(u,v)=>[ox+dx*u-dy*v,oy+dy*u+dx*v]
    const h=width/2
    polygon([at(0,-h),at(length,-h),at(length,h),at(0,h)],stage,
      (x,y)=>base+(top-base)*((x-ox)*dx+(y-oy)*dy)/length)
  }
  function find(x,y,stage){
    outer:for(const p of regions){
      if(stage!=null&&p.stage!==stage||x<p.l||x>p.r||y<p.s||y>p.n)continue
      for(const e of p.edges)if((x-e.x)*e.dy>(y-e.y)*e.dx+1e-8)continue outer
      return p
    }
  }
  function nearest(x,y,stage,limit){
    let result
    for(const p of regions)if(p.stage===stage)for(const e of p.edges){
      const u=Math.max(0,Math.min(1,((x-e.x)*e.dx+(y-e.y)*e.dy)/e.len))
      const a=e.x+u*e.dx,b=e.y+u*e.dy,d=(x-a)**2+(y-b)**2
      if(d<limit){result=[a,b];limit=d}
    }
    return result
  }
  return {find,nearest,regions}
}
