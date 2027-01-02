// A single contact patch per hull, tessellated against the same surface as
// the running gear. Unlike stacked flat discs this follows both slope axes.
export function groundContacts(T,scene,sample,limit){
  const geometry=new T.BufferGeometry(),nx=8,ny=12,n=(nx+1)*(ny+1)
  const position=new T.BufferAttribute(new Float32Array(n*limit*3),3).setUsage(T.DynamicDrawUsage)
  const alpha=new T.BufferAttribute(new Float32Array(n*limit),1)
  const index=[]
  for(let k=0;k<limit;k++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const id=k*n+j*(nx+1)+i
    const x=Math.abs(i-4),y=Math.abs(j-6)
    const side=[.51,.56,.76,.35,0][x],end=[1,1,1,.98,.86,.29,0][y]
    alpha.setX(id,side*end)
    if(i<nx&&j<ny)index.push(id,id+1,id+nx+1,id+1,id+nx+2,id+nx+1)
  }
  geometry.setAttribute('position',position)
  geometry.setAttribute('density',alpha)
  geometry.setIndex(index);geometry.setDrawRange(0,0)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    vertexShader:`
      attribute float density;
      varying float weight;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        weight=density*(1.-smoothstep(93.,160.,-eye.z));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying float weight;
      void main(){
        gl_FragColor=vec4(.013,.015,.029,weight);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.name='hull-contact';mesh.renderOrder=1;mesh.frustumCulled=false
  scene.add(mesh)
  function update(camera,frustum,m){
    let count=0
    for(const v of m.vehicles){
      if(!v.hp||v.type!=='tank'||v.deckFall||Math.abs(camera.position.x-v.x)>165||Math.abs(camera.position.z+v.y)>165)continue
      const c=Math.cos(v.yaw),s=Math.sin(v.yaw),height=sample(v)
      for(let j=-6;j<=6;j++)for(let i=-4;i<=4;i++){
        const x=v.x+c*i*.73+s*j*.79,y=v.y-s*i*.73+c*j*.79
        position.setXYZ(count++,x,height(x,y)+.028,-y)
      }
      if(count>=limit*n)break
    }
    geometry.setDrawRange(0,count/n*nx*ny*6)
    if(count){
      position.clearUpdateRanges();position.addUpdateRange(0,count*3)
      position.needsUpdate=true
    }
  }
  return {update,dispose(){scene.remove(mesh);geometry.dispose();material.dispose()}}
}
