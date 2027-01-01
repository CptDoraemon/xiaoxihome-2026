// Shared sampled ground with baked contact shade and a single repeating
// detail texture. Edges close vertically down to sea level.
export function coastalGround(T,scene,{day,sea},{view,land,floor,boxes,tint,texture,overlay}){
  const {x,y,halfWidth:w,halfLength:h}=view,nx=2*w+1,ny=2*h+1,n=nx*ny
  const shade=new Float32Array(n).fill(1)
  for(const b of boxes){
    const u=b.x-x+w,v=b.y-y+h
    for(let j=Math.max(0,Math.floor(v-b.d/2-2));j<=Math.min(2*h,v+b.d/2+2);j++)
      for(let i=Math.max(0,Math.floor(u-b.w/2-2));i<=Math.min(2*w,u+b.w/2+2);i++){
        const distance=Math.max(0,Math.abs(i-u)-b.w/2,Math.abs(j-v)-b.d/2)
        const k=i+j*nx
        shade[k]=Math.min(shade[k],.53+.22*distance)
      }
  }
  const pos=[],rgb=[],uv=[],faces=[],c=new T.Color(),inside=new Uint8Array(n)
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const u=i-w,v=j-h,z=floor(x+u,y+v),k=i+j*nx
    inside[k]=Number(land(u,v))
    pos.push(u,z,-v)
    uv.push(u/6,(v+z*.35)/6)
    c.set(tint(u,v,z)).multiplyScalar(shade[k])
    rgb.push(c.r,c.g,c.b)
  }
  function edge(a,b){
    const i=pos.length/3
    for(const k of [a,b]){
      pos.push(pos[k*3],-1,pos[k*3+2])
      rgb.push(.044,.044,.08);uv.push(k%nx*.13,-1)
    }
    faces.push(a,i,b,b,i,i+1)
  }
  for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    const k=i+j*nx
    if(!inside[k])continue
    faces.push(k,k+1,k+nx,k+1,k+nx+1,k+nx)
    if(!inside[k-1])edge(k+nx,k)
    if(!inside[k+1])edge(k+1,k+nx+1)
    if(!inside[k-nx])edge(k,k+1)
    if(!inside[k+nx])edge(k+nx+1,k+nx)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(faces);g.computeVertexNormals()
  const map=texture?.(T)??null
  const mat=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide})
  const markings=overlay?.(T)
  if(day||markings)mat.onBeforeCompile=shader=>{
    day?.receive(shader,sea)
    if(!markings)return
    shader.uniforms.groundScale={value:new T.Vector2(1/(2*w),-1/(2*h))}
    shader.uniforms.groundPaint={value:markings}
    const varying='varying vec2 paintUV;\n'
    shader.vertexShader=varying+'uniform vec2 groundScale;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n paintUV=position.xz*groundScale+.5;')
    shader.fragmentShader=varying+'uniform sampler2D groundPaint;\n'+shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.rgb*=texture2D(groundPaint,paintUV).rgb;')
  }
  const mesh=new T.Mesh(g,mat)
  mesh.position.set(x,0,-y)
  scene.add(mesh)
  return ()=>{scene.remove(mesh);map?.dispose();markings?.dispose();mat.dispose();g.dispose()}
}
