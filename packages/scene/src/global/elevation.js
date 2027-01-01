import {carrier,slips,clamp,coast,points,rangeEdge,rangeSite,practiceDeck} from './config.js'

export const deckHeight=14
export const gangways=slips.map(x=>carrier.x+x+6)
const step=4,x0=-744,y0=-524,nx=337,ny=307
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
  const apron=Math.max(Math.abs(x-100)-168,Math.abs(y+353)-34)
  h=4+(h-4)*smooth(0,44,apron)
  const beach=smooth(0,35,apron)
  return h*(1-smooth(71-24*beach,78,d))
}
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)heights[j*nx+i]=relief(x0+i*step,y0+j*step)

// Heights on the 4 m grid are shared by the mesh, movement and ray tests.
// Grounded actors use z above the local floor. Projectiles use sea-level z.
// Optional landscapes install a pure sampler for their own coordinate band.
let stationFloor
export function registerStationFloor(sample){stationFloor=sample}
export function ground(x,y){
  if(x< -5000&&stationFloor)return stationFloor(x,y)
  if(x>5000)return rangeEdge(x,y)<=0?rangeSite.height:practiceDeck(x,y)?deckHeight:0
  if(Math.abs(x-carrier.x)<carrier.halfLength&&Math.abs(y-carrier.y)<carrier.halfWidth)return deckHeight
  const run=carrier.y-y-carrier.halfWidth
  if(run>=0&&run<7.5&&x>carrier.x-100&&x<carrier.x+100){
    for(const px of gangways)if(Math.abs(x-px)<1.8)return deckHeight*(1-run/7.5)
  }
  const u=(x-x0)/step,v=(y-y0)/step
  if(u<0||v<0||u>=nx-1||v>=ny-1)return 0
  const i=u|0,j=v|0,k=i+j*nx,fx=u-i,fy=v-j
  const a=heights[k],b=heights[k+1],c=heights[k+nx],d=heights[k+nx+1]
  return fx+fy<=1?a+(b-a)*fx+(c-a)*fy:d+(c-d)*(1-fx)+(b-d)*(1-fy)
}
export const surface=o=>ground(o.x,o.y)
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
