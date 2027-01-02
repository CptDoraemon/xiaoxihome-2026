import {boxField} from './box-field.js'
import {clamp} from './config.js'

// Replace just the ray volume of a damaged structure. Navigation, walking
// and vehicle contacts still use the outer footprint until collapse.
// The renderer and the ray test consume exactly the same wall fragments.
export function breach(o,point,origin,time,{roof,thickness,minHits}){
  if(!point||o.hits<minHits||o.gone)return
  const top=o.top-roof
  if(point.z>top+.21)return
  let {x,y,z}=point
  if(origin){
    // A round that entered through an existing gap can strike the back
    // wall. Enlarge its entry instead of converting it into two holes.
    const dx=x-origin.x,dy=y-origin.y
    const t=Math.max(0,dx?((dx>0?o.l:o.r)-origin.x)/dx:0,dy?((dy>0?o.s:o.n)-origin.y)/dy:0)
    if(t>0&&t<1){
      x=origin.x+t*dx;y=origin.y+t*dy;z=origin.z+t*(z-origin.z)
    }
  }
  const axis=Math.abs(x-o.x)-o.w/2>Math.abs(y-o.y)-o.d/2
  const face=Number(axis)*2+Number(axis?x>o.x:y>o.y)
  const width=axis?o.d:o.w
  const u=clamp(axis?y-o.y:x-o.x,-width/2+.68,width/2-.68)
  const h=clamp(z,o.z+.73,top-.77)
  // Immutable replacement keeps previous replay frames independent.
  const cuts=o.skin?.cuts.slice()??[]
  const near=cuts.some(c=>c.face===face&&Math.hypot(c.u-u,c.h-h)<c.r)
  const r=Math.min(1.28,.64+.137*(o.hits-minHits)+(near?.13:0))
  cuts.push({face,u,h,r,time})
  const boxes=[],edges=[]
  function add(i,lo,hi,bottom,cap,kind){
    if(hi-lo<.001||cap-bottom<.001)return
    const v=(i%2?1:-1)*((i>=2?o.w:o.d)-thickness)/2
    const mid=(lo+hi)/2
    boxes.push({face:i,x:o.x+(i>=2?v:mid),y:o.y+(i>=2?mid:v),z:bottom,
      w:i>=2?thickness:hi-lo,d:i>=2?hi-lo:thickness,h:cap-bottom,kind})
  }
  for(let i=0;i<4;i++){
    const holes=cuts.filter(c=>c.face===i),end=(i>=2?o.d:o.w)*.5
    if(!holes.length){add(i,-end,end,o.z,top,'wall');continue}
    // Align the masonry courses to a fixed datum. Merge all openings on
    // each course so a later hit can never fill an earlier firing lane.
    const row=.145
    const base=Math.max(o.z+.16,o.z+row*Math.floor((Math.min(...holes.map(c=>c.h-c.r))-o.z)/row))
    const head=Math.min(top-.18,o.z+row*Math.ceil((Math.max(...holes.map(c=>c.h+c.r))-o.z)/row))
    add(i,-end,end,o.z,base,'sill')
    add(i,-end,end,head,top,'head')
    for(let j=Math.floor((base-o.z)/row+1e-6);o.z+j*row<head-.001;j++){
      const z0=Math.max(base,o.z+j*row),z1=Math.min(head,o.z+(j+1)*row),z=(z0+z1)*.5
      const gaps=[]
      for(const {u,h,r} of holes){
        if(Math.abs(z-h)>=r)continue
        const span=Math.sqrt(r*r-(z-h)**2)
        const a=Math.max(-end+.28,u-span*(.946+.114*Math.sin(i+j*7.37)))
        const b=Math.min(end-.28,u+span*(.967+.116*Math.cos(i-j*8.37)))
        gaps.push([a,b])
      }
      gaps.sort((a,b)=>a[0]-b[0])
      let lo=-end
      function solid(hi){
        add(i,lo,hi,z0,z1,'wall')
        if(lo>-end)edges.push({face:i,at:lo,side:1,z,h:z1-z0,j})
        if(hi<end)edges.push({face:i,at:hi,side:-1,z,h:z1-z0,j})
      }
      for(const [a,b] of gaps){
        if(a>lo+.001)solid(a)
        lo=Math.max(lo,b)
      }
      solid(end)
    }
  }
  boxes.push({x:o.x,y:o.y,w:o.w,d:o.d,z:top,h:roof,kind:'roof'})
  const {clip}=boxField({x:o.x,boxes,levels:true,halfWidth:170,halfLength:200})
  o.skin={cuts,boxes,edges,clip}
}
