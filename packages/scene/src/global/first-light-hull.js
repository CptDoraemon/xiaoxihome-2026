import {islandPlating} from './first-light-island.js'

// Ship coordinates: X across, Y toward the bow, Z above the sea. Each station
// describes port edge, starboard edge, hangar half-beam and waterline half-beam.
// The last 104 m retain both ladder rails and all six existing drop zones.
export const stations=[
  [-166,-37,37,23,13],[-156,-37,37,25,16],[-132,-37,37,26,19],
  [-86,-37,37,27,20],[-63,-37,37,27,20],[-47,-40,42,27,20],
  [-18,-46,42,27,20],[12,-51,41,29,20],[59,-57,38,29,19],
  [74,-54,35,28,20],[90,-30,31,26,22],[123,-28,28,25,22],
  [151,-26,26,24,22],[166,-24,24,11,2.4],[171,-19,19,7,.6]
]
export function shell(T){
  const position=[],color=[],tint=new T.Color()
  function face(a,b,c,d,paint){
    tint.set(paint)
    for(const [x,y,z] of [a,b,c,c,d,a]){
      position.push(x,z,-y)
      color.push(tint.r,tint.g,tint.b)
    }
  }
  function cross([y,l,r,h,w],s){
    const edge=s<0?l:r
    // Underwater boot stripe, flared bow, overhanging galleries and deck lip.
    const rake=12*Math.max(0,(y-90)/81)**2
    return [[s*w,y-rake,0],[s*w,y-rake,.48],[s*(w+.5),y-rake,1.35],[s*h*.94,y-rake*.4,8.7],
      [s*h,y,12.2],[s*h,y,13.4],[edge*.96,y,14.3],[edge,y,15.4],[edge,y,16]]
  }
  const bands=[0x7c3530,0x172631,0x495968,0x697c88,0x273948,0x303f50,0x718594,0x303b49]
  for(let i=0;i<stations.length;i++){
    const a=stations[i],b=stations[i+1]
    const left=cross(a,-1),right=cross(a,1)
    if(!i||!b)for(let j=0;j<bands.length;j++)
      face(left[j],right[j],right[j+1],left[j+1],bands[j])
    if(!b)break
    for(const side of [-1,1]){
      const u=cross(a,side),v=cross(b,side)
      for(let j=0;j<bands.length;j++)face(u[j],v[j],v[j+1],u[j+1],bands[j])
      // Narrow wash at the waterline. The procedural sea is a sky pass and
      // has no depth buffer surface to mask a submerged hull.
      const count=Math.ceil((b[0]-a[0])/2)
      const offset=(k,width)=>{
        const f=k/count,y=u[0][1]*(1-f)+v[0][1]*f
        const noise=1+.32*Math.cos(y*1.23)+.23*Math.sin(y*7)
        return [u[0][0]*(1-f)+v[0][0]*f+side*width*noise,y,.035]
      }
      for(let k=0;k<count;k++){
        face(offset(k,0),offset(k+1,0),offset(k+1,1.6),offset(k,1.6),0x227480)
        if((k+2*i)%5!==0)face(offset(k,.34),offset(k+1,.32),offset(k+1,1.13),offset(k,.86),0x9ed7ce)
      }
    }
    // True openings for the side companionway and the aircraft elevator.
    const cuts=[a[0],...[-16,-11,22,30].filter(y=>a[0]<y&&y<b[0]),b[0]]
    for(let k=1;k<cuts.length;k++){
      const lo=cuts[k-1],hi=cuts[k]
      const edge=(y,j)=>[a[j]+(b[j]-a[j])*(y-a[0])/(b[0]-a[0]),y,16]
      const lift=lo>=22&&hi<=30
      const lip=(y,s)=>[lift?17+s*4:7+s*2,y,16]
      if(lift||lo>=-16&&hi<=-11){
        face(edge(lo,1),lip(lo,-1),lip(hi,-1),edge(hi,1),0x485360)
        face(lip(lo,1),edge(lo,2),edge(hi,2),lip(hi,1),0x485360)
      }else face(edge(lo,1),edge(lo,2),edge(hi,2),edge(hi,1),0x485360)
    }
  }
  islandPlating(face)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(position,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  mesh.name='Flight deck and flared hull'
  mesh.layers.enable(1)
  return mesh
}

const pale=0x9fadb2,steel=0x657887,shadow=0x202f40,amber=0xffbc42,white=0xe3e2cd
const half=Math.PI/2
export function galleries(g,X){
  const box=(x,...args)=>g.box(X+x,...args)
  for(let i=1;i<stations.length;i++){
    const row=stations[i-1],next=stations[i],dy=next[0]-row[0]
    for(const side of [-1,1]){
      const j=side<0?1:2,dx=next[j]-row[j],turn=Math.atan2(dx,dy)
      const at=(t,offset,z,w,d,h,c)=>box(row[j]+dx*t+offset*side,row[0]+dy*t,z,w,d,h,c,turn)
      const len=Math.hypot(dx,dy)
      at(.5,-.56,16.025,.19,len,.035,white)
      at(.5,-.14,15.63,.36,len,.36,steel)
      if(row[0]>=-63){
        at(.5,.87,14.65,2.1,len,.27,steel)
        at(.5,1.83,15.48,.075,len,.08,pale)
        at(.5,1.83,15.03,.075,len,.08,pale)
      }
      const n=Math.ceil(len/4)
      for(let k=0;k<n;k++){
        const t=(k+.5)/n,y=row[0]+dy*t
        const beam=row[3]+(next[3]-row[3])*t
        const edge=Math.abs(row[j]+dx*t)
        if(row[0]>=-63)at(t,1.83,15,.08,.08,1,pale)
        at(t,-.3,16.12,.31,.36,.18,side<0?0xfa6445:0x6deec7)
        if(i===stations.length-1)continue
        box(side*beam,y,11.62,.74,2.6,1.18,shadow)
        box(side*(beam+.41),y,11.58,.12,2.25,.14,0xb3bdbe)
        const run=edge-beam-1
        if(run>1)box(side*(beam+run/2),y,12.57,Math.hypot(run,3.8),.46,.58,steel,0,0,side*Math.atan2(3.8,run))
      }
    }
  }
  // Recessed stern service gallery, centre approach lights and deck-edge elevators.
  box(0,-166.26,10.3,38,.65,4.7,shadow)
  for(let i=-4;i<=4;i++){
    box(i*4.1,-166.72,10.4,.52,1.3,4.85,steel)
    box(i*4.1,-166.71,8,4.12,1.75,.21,pale)
    box(i*4.1,-167.55,8.9,4.1,.08,.08,amber)
    box(i*4.1,-166.66,11.9,2,.14,.17,0xffdd88)
  }
  for(let i=-6;i<=6;i++)box(8+i*.78,-166.2,15.75,.47,.53,.43,i===0?0x78ffbc:0xff8235)
  for(const [side,y,edge] of [[1,-54,39],[1,24,40],[-1,-10,47]]){
    const x=side*(edge-3)
    box(x,y,15.38,17,21,1.3,steel)
    box(x,y,16.07,16.7,20.8,.1,0x52606a)
    for(const s of [-1,1]){
      box(x+s*8,y,16.15,.19,20,.04,amber)
      box(x,y+s*10,16.15,16,.19,.04,amber)
      box(x+s*3,y,11.5,1.6,18,6.2,shadow)
      box(x+side*6,y+s*8,12.3,2.2,2,6.1,pale)
    }
  }
  // Bow bridle and paired hawse pipes just below the forward overhang.
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const y=128+i*6
      box(s*(21-i*1.08),y,11.7,2.3,2.9,1.85,shadow,-s*.16)
      box(s*(22-i*1.08),y,11.55,.34,2.4,.22,pale,-s*.16)
    }
    box(s*12,170,14.3,5,4,1.6,steel)
    g.tube(X+s*5,170.15,11.7,2.6,2.6,2.5,shadow,0,half)
    box(s*5,171.32,10.7,.65,.56,3,shadow)
    for(const d of [-1,1])box(s*5+d*.68,171.32,9.6,1.9,.6,.5,shadow,0,0,d*.53)
  }
}
