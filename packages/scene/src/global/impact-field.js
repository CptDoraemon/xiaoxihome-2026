// Short-lived ejecta and persistent earthworks use the same timestamped hit.
// Replacing a bounded array only on impact makes each replay snapshot stable.
const capacity=48,empty=[]
export function impactField(field,resolve){
  field.scars=[]
  return (p,r,t)=>{
    const hit=resolve(p,r)
    if(!hit)return
    const next=field.scars.slice(1-capacity)
    next.push({...hit,x:p.x,y:p.y,z:p.z,r,time:t})
    field.scars=next
  }
}

const soil=[0x443428,0x624833,0x967046,0x705137]
const stone=[0x393635,0x585049,0x938471,0x655947]
const wood=[0x372922,0x6b4330,0xad7346,0x865738]
const paint={soil,stone,wood}
const seed=(a,i)=>.5+.5*Math.sin(a*46.73+i*73.29)

// A single fixed buffer. Paint a broken rim, burnt centre and radial spray
// only when the hit list changes. Anchors are supplied by the map.
export function impactMesh(T,scene,{material,uv:[l,b,r,t]}){
  const geometry=new T.BufferGeometry(),rays=17
  const size=capacity*rays*5*9
  const position=new T.BufferAttribute(new Float32Array(size),3).setUsage(T.DynamicDrawUsage)
  const uv=new T.BufferAttribute(new Float32Array(size/3*2),2).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',position);geometry.setAttribute('uv',uv)
  const normals=new Float32Array(size)
  for(let i=1;i<size;i+=3)normals[i]=1
  geometry.setAttribute('normal',new T.BufferAttribute(normals,3))
  const mesh=new T.Mesh(geometry,material)
  mesh.name='blast marks';mesh.visible=false;mesh.frustumCulled=false
  scene.add(mesh)
  let last,n
  function tri(a,b0,c){
    for(const p of [a,b0,c]){
      position.setXYZ(n,p[0],p[2],-p[1])
      uv.setXY(n++,(l+r+(r-l)*p[3])*.5,(t+b+(t-b)*p[4])*.5)
    }
  }
  function stamp(hit,k){
    const {x,y,surface,radius,kind}=hit
    const z=surface+.047+(k%8)*.0017
    const origin=[x,y,z,0,0]
    let prev,first
    for(let j=0;j<=rays;j++){
      const a=-j*2*Math.PI/rays+hit.time,noise=seed(x+y,j)
      const dx=Math.sin(a),dy=Math.cos(a)
      const point=(d,h=0)=>[x+radius*d*dx,y+radius*d*dy,z+h,d*dx,d*dy]
      const now=j===rays?first:[point(.24+noise*.09),point(.43+noise*.11,
        kind==='soil'?radius*(.014+.028*noise):.008),point(1)]
      if(!j)first=now
      else{
        tri(origin,prev[0],now[0])
        for(let i=0;i<2;i++){
          tri(prev[i],prev[i+1],now[i])
          tri(now[i],prev[i+1],now[i+1])
        }
      }
      prev=now
    }
  }
  function update(m){
    const scars=m.field?.scars??empty
    if(last===scars)return
    const append=last?.length&&scars.length===last.length+1&&scars[last.length-1]===last[last.length-1]
    const start=append?last.length:0
    if(!append)n=0
    const first=n
    last=scars
    for(let i=start;i<scars.length;i++)if(scars[i].radius>0)stamp(scars[i],i)
    geometry.setDrawRange(0,n);mesh.visible=!!n
    if(n>first)for(const a of [position,uv]){
      a.clearUpdateRanges();a.addUpdateRange(first*a.itemSize,(n-first)*a.itemSize);a.needsUpdate=true
    }
  }
  return {update,dispose(){scene.remove(mesh);geometry.dispose()}}
}

// Fragments follow a ballistic arc in world metres. The shared explosion
// supplies the flash, pressure ring, dust cloud and distant smoke.
export function ejecta(parts,m,viewer,visible,reduced){
  if(reduced)return
  const scars=m.field?.scars??empty
  let budget=58
  for(let i=scars.length-1;i>=0&&budget>0;i--){
    const e=scars[i],age=m.t-e.time
    if(age>1.56)break
    if(age<0||visible&&!visible(e,12))continue
    const near=!viewer||Math.hypot(viewer.x-e.x,viewer.z+e.y)<39
    const palette=paint[e.kind],splinter=e.kind==='wood'
    const count=Math.min(budget,near?22:8)
    budget-=count
    for(let j=0;j<count;j++){
      const a=e.time+2.4*j,h=seed(e.y,j),d=age*(1.8+seed(e.x,j)*4.2)
      const z=e.z+age*(2.1+h*5.3-5.4*age)
      if(z<e.surface)continue
      const x=e.x+d*Math.cos(a),y=e.y+d*Math.sin(a),w=.07+.15*h
      parts.box(x,y,z,w,splinter?w*3.8:w*1.26,w*.65,palette[j%4],a,age*9,a+age*5)
      if(j%3===0&&age<.68)parts.puff(x,y,z,.42+age,.67-age*.94,.8+age*1.44,palette[2])
    }
  }
}
