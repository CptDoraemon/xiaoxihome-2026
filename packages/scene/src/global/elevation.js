import {airport,bridges,carrier,slips,clamp,coast,points,rangeEdge,rangeSite,practiceDeck} from './config.js'

export const deckHeight=14
export const gangways=slips.map(x=>carrier.x+x+6)
const step=4,x0=-744,y0=-548,nx=351,ny=313
const heights=new Float32Array(nx*ny)
function smooth(lo,hi,v){
  const k=clamp((v-lo)/(hi-lo),0,1)
  return k*k*(3-2*k)
}
function relief(x,y){
  const d=coast({x,y})
  if(d>=78)return 0
  const ridge=Math.sin(x*.031+y*.017)+Math.sin(y*.047-x*.016)
  const swell=Math.sin(x*.013-y*.024)+Math.cos(.024*x+.009*y)
  const shoulder=smooth(7,39,d)*(1-smooth(43,72,d))
  let h=6.8+2.05*swell+1.18*ridge+shoulder*(8+3.37*ridge)
  // Level the settlement cores and join them to the coastal road gradually.
  for(const p of points){
    const r2=(x-p.x)**2+(y-p.y)**2
    if(r2>85*85)continue
    const target=[8,10,4,8,6,3.5][p.i]
    h=target+(h-target)*smooth(43,85,Math.sqrt(r2))
  }
  // The old C platform is now the quay. Keep D's road and runway level.
  const yard=Math.max(Math.abs(x-100)-137,Math.abs(y+331)-51)
  h=4+(h-4)*smooth(0,28,yard)
  const n=airport.side(x,y),s=airport.along(x,y)
  const apron=Math.max(-n-54,n-64,-s-69,s-270)
  h=8+(h-8)*smooth(0,29,apron)
  let z=h*(1-smooth(54+10*(1-smooth(0,15,apron)),78,d))
  for(const b of bridges){
    const offset=Math.abs(b.side(x,y)),end=Math.abs(b.along(x,y))-b.half
    if(offset>39||end>45)continue
    // A flat abutment above a falling beach. Never bake a dam across the strait.
    const weight=(1-smooth(14,39,offset))*(1-smooth(9,45,end))
    const bank=b.z*smooth(-10,-4,end)
    z+=(bank-z)*weight
  }
  return z
}
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)heights[j*nx+i]=relief(x0+i*step,y0+j*step)

// Heights on the 4 m grid are shared by the mesh, movement and ray tests.
// Grounded actors use z above the local floor. Projectiles use sea-level z.
// Optional landscapes install a pure sampler for their own coordinate band.
let stationFloor
export function registerStationFloor(sample){stationFloor=sample}
export function terrainHeight(x,y){
  if(x< -5000&&stationFloor)return stationFloor(x,y)
  if(x>5000)return rangeEdge(x,y)<=0?rangeSite.height:practiceDeck(x,y)?deckHeight:0
  if(Math.abs(x-carrier.x)<carrier.halfLength&&Math.abs(y-carrier.y)<carrier.halfWidth)return deckHeight
  const run=carrier.y-y-carrier.halfWidth
  if(run>=0&&run<7.5&&x>carrier.x-100&&x<carrier.x+100){
    for(const px of gangways)if(Math.abs(x-px)<1.8)return deckHeight*(1-run/7.5)
  }
  if(onSlip(x,y))return 4*(slip.y+slip.l/2-y)/slip.l
  const u=(x-x0)/step,v=(y-y0)/step
  if(u<0||v<0||u>=nx-1||v>=ny-1)return 0
  const i=u|0,j=v|0,k=i+j*nx,fx=u-i,fy=v-j
  const a=heights[k],b=heights[k+1],c=heights[k+nx],d=heights[k+nx+1]
  return fx+fy<=1?a+(b-a)*fx+(c-a)*fy:d+(c-d)*(1-fx)+(b-d)*(1-fy)
}
export function crossingAt(x,y,pad=0){
  for(const b of bridges){
    if(Math.abs(x-b.x)>74+pad||Math.abs(y-b.y)>74+pad)continue
    if(Math.abs(b.along(x,y))<=b.half+pad&&Math.abs(b.side(x,y))<=b.width/2+pad)return b
  }
}
export const pier=[{x:100,y:-256.5,w:16,l:53},{x:100,y:-224,w:80,l:12}]
export const slip={x:126,y:-210,w:8,l:16}
export function onSlip(x,y,pad=0){
  return Math.abs(x-slip.x)<=slip.w/2+pad&&Math.abs(y-slip.y)<=slip.l/2+pad
}
export function quayAt(x,y,pad=0){
  return Math.abs(x-100)<41+pad&&y> -284-pad&&y< -217+pad&&
    pier.some(p=>Math.abs(x-p.x)<=p.w/2+pad&&Math.abs(y-p.y)<=p.l/2+pad)
}
export function ground(x,y){
  return crossingAt(x,y)?.z??(quayAt(x,y)?4:terrainHeight(x,y))
}
// Boats, occupants and swimmers follow the sea under a span.
export const surface=o=>o.type==='boat'||o.v?.type==='boat'||o.swim&&!o.v?
  terrainHeight(o.x,o.y):ground(o.x,o.y)
export const altitude=o=>surface(o)+(o.z||0)
export function groundPitch(x,y,yaw,span){
  const dx=Math.sin(yaw)*span*.5,dy=Math.cos(yaw)*span*.5
  return Math.atan2(ground(x+dx,y+dy)-ground(x-dx,y-dy),span)
}
export function landGeometry(T){
  const ids=new Int32Array(heights.length).fill(-1),pos=[],faces=[],occlusion=[]
  // Bake a coarse horizon at the existing terrain vertices. Valleys and
  // the feet of slopes receive less skylight than the open ridge.
  const directions=[1,-1,nx,-nx,nx+1,nx-1,1-nx,-nx-1]
  function vertex(k){
    if(ids[k]===-1){
      ids[k]=pos.length/3
      pos.push(x0+(k%nx)*step,heights[k]-.035,-y0-Math.floor(k/nx)*step)
      let horizon=0
      for(const offset of directions){
        const close=(heights[k+offset]??0)-heights[k]
        const far=(heights[k+offset*3]??0)-heights[k]
        horizon+=clamp(Math.max(close,far/3)/step,0,1)
      }
      occlusion.push(Math.min(.21,horizon*.071))
    }
    return ids[k]
  }
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    const k=j*nx+i
    if(!(heights[k]||heights[k+1]||heights[k+nx]||heights[k+nx+1]))continue
    const a=vertex(k),b=vertex(k+1),c=vertex(k+nx),d=vertex(k+nx+1)
    faces.push(a,b,c,b,d,c)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('occlusion',new T.Float32BufferAttribute(occlusion,1))
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(faces);g.computeVertexNormals()
  return g
}
