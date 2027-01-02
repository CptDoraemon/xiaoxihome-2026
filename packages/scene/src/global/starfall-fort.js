import {earthworks} from './starfall-land.js'

// Plan coordinates share one horizontal unit. Heights, actors, weapons and
// interaction radii remain in metres.
export const planScale=.72
export const onPlan=([x,y])=>[x*planScale,y*planScale]
// Counterclockwise from the east jamb of the southern curtain. Each salient
// has two faces and two short flanks. The gap in the ring is the playable gate.
const east=[[32,131],[48,115],[86,77],[82,131],[80,159],
  [78,181],[102,205],[148,251],[89,258],[48,263],
  [32,290],[18,314],[0,345]]
export const trace=[...east,...east.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
export const salients=[2,7,12,17,22]
export const outworks=[[[104,139],[146,160],[104,184]],[[59,278],[101,275],[69,317]]]
  .flatMap(poly=>[poly,poly.map(([x,y])=>[-x,y]).reverse()])
export const ravelin=[[0,47],[14,68],[-14,68]]
export const coast=[[-78,-96],[-71,-38],[-84,9],[-71,39],[-94,46],[-111,62],[-133,85],
  [-148,121],[-169,135],[-165,174],[-193,224],[-192,268],[-128,301],[-91,343],
  [-42,356],[-4,385],[54,367],[100,384],[198,358],[243,368],[276,351],[322,363],[407,345],[439,284],[448,-100]]
export function widthAt(y){
  if(y<36)return 36+Math.max(0,18-Math.abs(y+18)*.45)
  if(y<155)return 36
  return Math.min(60,36+(y-155)*.62,36+(276-y)*.85)
}
// Offset by intersecting adjoining shifted lines. Retain sharp tips even on
// the mitred stone trim and on the narrow covered way outside the ditch.
export function offset(path,d){
  const normals=path.map(([x,y],i)=>{
    const [u,v]=path[(i+1)%path.length],l=Math.hypot(u-x,v-y)
    return [(v-y)/l,(x-u)/l]
  })
  return path.map(([x,y],i)=>{
    const a=normals.at(i-1),b=normals[i],f=d/(1+a[0]*b[0]+a[1]*b[1])
    return [x+f*(a[0]+b[0]),y+f*(a[1]+b[1])]
  })
}

export const crest=16.35
// Timber approaches stay on the masonry. Only the suspended centre span falls.
export const crossings=outworks.map((poly,i)=>{
  const side=i%2?-1:1,north=i>=2
  const [start,end,y,mid]=north?[25,73,290,54]:[74,118,161,95]
  const rect=(a,b)=>[[a,y-3],[b,y-3],[b,y+3],[a,y+3]]
    .map(([x,v])=>[x*side,v])
  const approach=(a,b)=>side===1?rect(a,b):rect(a,b).reverse()
  return {id:['E','W','NE','NW'][i],side,start,end,y,mid,
    platform:offset(poly,-1.2),aprons:[approach(start,mid-6),approach(mid+6,end)]}
})
export const bridgeMouth=(x,y)=>crossings.some(b=>Math.abs(y-b.y)<4.8&&Math.abs(x*b.side-b.start)<14)
// The inner edge of the casemates encloses the parade yard. Leave
// ramp slots clear so ground and roof circulation can cross in plan.
const court=[[28,155],[34,155],[42,155],[50,155],[50,169],
  [50,182],[56,204],[56,222],[44,247],[32,264],
  [20,268],[6,268],[0,268]]
export const inner=[...court,...court.slice(0,-1).reverse().map(([x,y])=>[-x,y])]
const lip=offset(trace,-1.5),inside=offset(trace,-8.5)
export const circuit=offset(trace,-5)
export const strips=trace.map((_,i)=>{
  const j=(i+1)%trace.length
  return [lip[i],lip[j],inside[j],inside[i]]
})
// Split convex deck faces at stairwells. Physics and rendering share the cut.
function split(poly,axis,limit){
  const below=[],above=[]
  for(const [i,a] of poly.entries()){
    const b=poly[(i+1)%poly.length]
    const da=a[axis]-limit,db=b[axis]-limit
    if(da<=0)below.push(a)
    if(da>=0)above.push(a)
    if(da*db<0){
      const p=a.map((x,j)=>x+(b[j]-x)*da/(da-db))
      below.push(p);above.push(p)
    }
  }
  return [below,above]
}
function exclude(poly,rect){
  const pieces=[]
  for(const [i,limit] of rect.entries()){
    const sides=split(poly,i>>1,limit)
    const keep=sides[i%2]
    if(keep.length>=3)pieces.push(keep)
    poly=sides[1-i%2]
    if(poly.length<3)break
  }
  return pieces
}
export const fascia=inner.flatMap(([x,y],i)=>{
  const [u,v]=inner[(i+1)%inner.length]
  if(y===268&&v===268&&Math.abs(x+u)<13)return []
  return [[x,y===204&&v===222?214:y,u,v===204&&y===222?214:v]]
})
const slots=[[-6,6,258,289],[54,82,204,214],[-82,-54,204,214]]
export const roofs=trace.flatMap((_,i)=>{
  const j=(i+1)%trace.length
  return [[inside[i],inside[j],inner[j]],[inside[i],inner[j],inner[i]]]
}).filter(([a,b,c])=>(b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0]))
  .flatMap(face=>slots.reduce((faces,slot)=>faces.flatMap(f=>exclude(f,slot)),[face]))
export const merlons=trace.flatMap(([x,y],i)=>{
  const [u,v]=trace[(i+1)%trace.length]
  const yaw=Math.atan2(y-v,u-x),n=Math.ceil(Math.hypot(x-u,y-v)/5.4)
  return Array.from({length:n},(_,j)=>{
    const t=(j+.5)/n
    return {x:x+(u-x)*t,y:y+(v-y)*t,yaw,lamp:j%6===2}
  }).filter(p=>!bridgeMouth(p.x,p.y))
})
// South = Gatehouse, other three = Belfry. Coordinates in local metres.
export const bastions=salients.map(i=>{
  const s=Math.sign(trace[i][0]),south=i===2||i===22
  const at=(x,y)=>[s*x,y]
  const base=!s?[[28,286.9],[0,339],[-28,286.9]]:south?offset(trace.slice(i-2,i+3),-3):
    [[82,198],[141,248],[82,255]].map(([x,y])=>at(x,y))
  const pads=[!south&&s<0?base.reverse():base]
  // Leave the full parapet walk clear on both faces of the tip.
  const gun=offset(trace,-13)[i]
  const common={i,pads,gun,top:crest,width:10,stage:south?2:3,axis:[s,s?0:1]}
  if(!s)return {...common,name:'North',origin:[0,257],length:30,base:4,post:[8,289],spawn:[0,312]}
  const [l,r,lo,hi]=south?[50,65,131,167]:[82,94,204,214]
  const link=[at(l,lo),at(r,lo),at(r,hi),at(l,hi)]
  pads.push(s>0?link:link.reverse())
  if(south){
    // Join the square ramp landing to the flared curtain. A grid cell could
    // otherwise step over a sub-metre slit that continuous movement cannot.
    const shoulder=[at(64,140),at(70,140),at(77,167),at(64,167)]
    pads.push(s>0?shoulder:shoulder.reverse())
  }
  return {...common,name:(south?'South ':'')+(s>0?'East':'West'),
    origin:south?at(34,162):at(56,209),length:south?16:26,base:south?10:4,
    post:south?at(51,153):at(84,206),
    spawn:south?at(64,116):at(96,226)}
})

// The three-dimensional section and tactical chart share the same outlines.
// Bake the masonry, sloping turf, banks and dry ditch into one static mesh.
export function fortMesh(T){
  const vertices=[],colors=[],tint=new T.Color()
  function tri(a,b,c,color){
    tint.set(color)
    for(const [x,y,z] of [a,b,c]){
      vertices.push(x,z,-y)
      colors.push(tint.r,tint.g,tint.b)
    }
  }
  function fill(path,z,color){
    const indices=T.ShapeUtils.triangulateShape(path.map(([x,y])=>new T.Vector2(x,y)),[])
    for(const face of indices)tri(...face.map(i=>[...path[i],z]),color)
  }
  function bands(path,profile,closed=true){
    let prev
    for(const [d,z,color] of profile){
      const line=offset(path,d).map(p=>[...p,z])
      if(!closed&&d>0){
        // Keep the banks outside the mine mouth and both assault lanes.
        line[1][0]=Math.max(32,line[1][0])
        line.at(-2)[0]=Math.min(-32,line.at(-2)[0])
        line[0]=[32,131-d,z]
        line[line.length-1]=[-32,131-d,z]
      }
      // Taper the coping flush at bridge mouths. Use identical cuts on each course.
      if(path===trace)for(let i=path.length-2;i>=0;i--){
        const [x,y]=path[i],dy=path[i+1][1]-y
        const bridge=crossings.find(b=>x*b.side>0&&Math.abs(Math.abs(x)-b.start)<20
          &&(b.y-y)/dy>0&&(b.y-y)/dy<1)
        if(!bridge)continue
        const [u,v]=line[i],[a,b]=line[i+1]
        const cuts=[-5,-4.3,4.3,5].map(delta=>{
          const t=(bridge.y+Math.sign(dy)*delta-y)/dy
          return [u+t*(a-u),v+t*(b-v),Math.abs(delta)<5?Math.min(z,crest):z]
        })
        line.splice(i+1,0,...cuts)
      }
      if(prev)for(let i=0;i<line.length-(closed?0:1);i++){
        const j=(i+1)%line.length
        tri(prev[i],prev[j],line[j],color)
        tri(prev[i],line[j],line[i],color)
      }
      prev=line
    }
  }
  // Cut staggered flagstones against the actual roof faces. Adjacent
  // triangles use the same grid and tint, including along the stair slots.
  function tiles(path){
    const stone=[0xb5ad99,0xc3bba8,0xbcb39f,0xb8af9a,0xbbaf98,0xb9b09e]
    function rows(poly,axis,step,shift,emit){
      const start=Math.floor((Math.min(...poly.map(p=>p[axis]))-shift)/step)
      for(let i=start;poly.length>2;i++){
        const [part,rest]=split(poly,axis,(i+1)*step+shift)
        if(part.length>2)emit(part,i)
        poly=rest
      }
    }
    rows(path,1,2.5,0,(row,j)=>rows(row,0,4.8,(j%2)*2.4,(block,i)=>{
      const color=stone[Math.abs(i*73+j*29+i*j*13)%stone.length]
      const face=block.map(([x,y])=>[x,y,crest-.018])
      for(let k=2;k<face.length;k++)tri(face[0],face[k-1],face[k],color)
    }))
  }
  // Only the riser and tread of each step face the player. Build the two
  // continuous sloping parapets once per stair flight instead of burying
  // a column of solid boxes beneath every step.
  for(const {origin:[x,y],axis:[dx,dy],width,length,base,top} of bastions){
    const point=(u,v,h)=>[x+dx*u-dy*v,y+dy*u+dx*v,h]
    const height=u=>base+(top-base)*u/length
    const half=width/2
    function face(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
    for(let i=0;i<length*2;i++){
      const a=i*.5,b=a+.5,h=height(a+.25)
      const low=i?height(a-.25):base
      face(point(a,-half,h),point(b,-half,h),point(b,half,h),point(a,half,h),
        i%4?0xbba98c:0xc4b89e)
      face(point(a,-half,low),point(a,-half,h-.045),point(a,half,h-.045),point(a,half,low),i%4?0x948271:0xb9a589)
      face(point(a,-half,h-.045),point(a,-half,h),point(a,half,h),point(a,half,h-.045),0xe2d1b5)
      if(i%12<6)for(const side of [-1,1]){
        const l=side*.43,r=side*.69
        face(point(a,l,h+.018),point(b,l,h+.018),point(b,r,h+.018),point(a,r,h+.018),0xeabe72)
      }
    }
    for(const s of [-1,1]){
      const inside=s*(half-.27),outside=s*(half+.27)
      for(const [l,h,end] of [[inside,base-.14,top-.14],[outside,3,3]]){
        face(point(0,l,h),point(length,l,end),point(length,l,top+.85),point(0,l,base+.85),0x93836e)
      }
      for(const [u,z] of [[0,base],[length,top]])
        face(point(u,inside,3),point(u,outside,3),point(u,outside,z+1),point(u,inside,z+1),0x958573)
      face(point(0,inside,base+1),point(length,inside,top+1),point(length,outside,top+1),point(0,outside,base+1),0xdac9ac)
      for(const u of [inside,outside])face(point(0,u,base+.85),point(length,u,top+.85),
        point(length,u,top+1),point(0,u,base+1),0xe2d1b5)
    }
    face(point(0,-half,3),point(0,half,3),point(0,half,base),point(0,-half,base),0x9a8b78)
    face(point(length,-half,3),point(length,half,3),point(length,half,top),point(length,-half,top),0x9a8b78)
  }
  earthworks(tri,widthAt)
  // Keep the below-grade mine clear of the peninsula and parade ground.
  fill([...coast,[29,-98],[29,156],[21,156],[21,-98]],3.5,0x769053)
  bands(coast,[[0,3.5],[-.9,3.32,0x979456],[-1.3,2.93,0xb69973],
    [-3,1.26,0x736d64],[-5,.61,0xb4a281],[-6,.27,0xe1c69a],[-8,-.02,0x998775],[-11,-1,0x5e7565]])
  fill([...trace,[21,131],[21,156],[29,156],[29,131]],3.64,0xb59a71)
  bands(trace,[[21,3.56],[18,5.4,0x789451],[16,5.4,0xd5bd8a],[14,3.8,0x887458],
    [12.5,3.81,0x657b71],[11.8,3.81,0x648576],[10.9,3.81,0x56776f],[5.2,3.81,0x436763],
    [4,3.81,0x375855],[3,3.81,0x344c46],[2.73,4.4,0x59533d],[2.3,5,0x74744b],
    [2,6,0x786957],[1.88,6.5,0xc6b799],[1.6,7.7,0x8c866b],[1.36,8.79,0x9b937e],[.55,12.5,0x948f83],[.52,12.75,0xbdb299],
    [.47,13,0x7c786c],[0,15,0xa49b89],[-.1,15.6,0xffdfaf],
    [-.25,16.6,0xc3976f],[-1,16.6,0xffe1b0],[-1,crest,0x766c40],
    [-9,crest,0xcfc4b0],[-10,crest,0xdfc494],[-10,crest-.48,0xad906d]],false)
  // Flat limestone roofs replace the open space behind the old narrow rampart.
  for(const path of roofs){
    tiles(path)
    fill(path,crest-.48,0x756e61)
  }
  // The ashlar kerb repeats the five-point outline inside the sentry walk.
  bands(trace,[[-8,crest+.055],[-8.55,crest+.055,0xf2e3c3],[-9.4,crest+.06,0x786e5f],
    [-10.65,crest+.065,0xd6c8a9],[-11,crest+.06,0x8b8069]])
  // Close the gate above both arches without filling either opening.
  const gate=strips.at(-1)
  fill(gate,crest,0xc5a887)
  bands(gate,[[0,crest-.5],[0,crest,0xdcb990]])
  // Staggered limestone courses, narrow drainage channels and dressed kerbs.
  // Interpolate both mitres of each segment to keep the corners watertight.
  const paving=[0xb3ab97,0xada692,0xc4bdac,0xbdb6a4,0xb3a995,0xb9b19f]
  const courses=[-2.2,-2.55,-2.67,-4.22,-5.78,-7.33,-7.45,-7.8].map(d=>offset(trace,d))
  for(let i=0;i<trace.length;i++){
    const j=(i+1)%trace.length
    const count=Math.ceil(Math.hypot(circuit[i][0]-circuit[j][0],circuit[i][1]-circuit[j][1])/2.6)
    for(let r=0;r<courses.length-1;r++){
      const pos=(row,t)=>{
        const [x,y]=courses[row][i],[u,v]=courses[row][j]
        return [x+t*(u-x),y+t*(v-y),crest+.035]
      }
      const shift=r%2?.5:0
      for(let k=0;k<count+shift;k++){
        const a=Math.max(0,(k-shift)/count),b=Math.min(1,(k+1-shift)/count)
        const color=r===0||r===6?0xe7cca4:r===1||r===5?0x725e49:paving[(k*17+r*7+i)%6]
        const p=pos(r,a),q=pos(r,b),s=pos(r+1,b),t=pos(r+1,a)
        tri(p,q,s,color);tri(p,s,t,color)
      }
    }
  }
  for(const {top,pads} of bastions){
    const base=pads[0]
    // Recessed earth battery between the limestone platform and gun.
    fill(base,top-.035,0xbab3a4)
    bands(base,[[0,3.6],[0,top,0xb69b76]])
    bands(base,[[-5,top+.045],[-5.65,top+.045,0xe4d7b8],
      [-6,top+.052,0x6d6553],[-7,top+.053,0xbdb59e]])
    fill(offset(base,-7),top+.05,0x888e51)
    for(const pad of pads.slice(1)){
      fill(pad,top+.006,0xb6ad98)
      bands(pad,[[0,3.6],[0,top,0xa78c6b]])
    }
  }
  for(const poly of outworks){
    const profile=[[2.5,3.6],[2,5.3,0x645d50],[1.93,5.7,0x8a816f]]
    for(let j=0;j<12;j++){
      const d=1.93*(11-j)/12,z=5.7+(crest-6.4)*(j+1)/12
      profile.push([d,z-.05,j%3?0xa49b89:0xaaa18d],[d,z,0x716b5f])
    }
    bands(poly,[...profile,[0,crest-.52,0x645a4d],[0,crest,0xffdfb2],[-1,crest,0xead5a5],[-2,crest,0x859542]])
    fill(offset(poly,-2),crest,0x758949)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  return new T.Mesh(geometry,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
}
