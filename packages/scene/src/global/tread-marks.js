// Bounded history of ground contacts. Two continuous strips follow the belts
// independently in a turn. Only the overwritten portion is uploaded.
export function treadMarks(T,scene,surface){
  const capacity=2048,geometry=new T.BufferGeometry()
  const vertices=new T.InterleavedBuffer(new Float32Array(capacity*4*6),6)
  vertices.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',new T.InterleavedBufferAttribute(vertices,3,0))
  geometry.setAttribute('stamp',new T.InterleavedBufferAttribute(vertices,3,3))
  const indices=[]
  for(let i=0;i<capacity*4;i+=4)indices.push(i,i+1,i+2,i+2,i+1,i+3)
  geometry.setIndex(indices)
  geometry.setDrawRange(0,0)
  const clock={value:0}
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    uniforms:{clock},
    vertexShader:`
      attribute vec3 stamp;
      varying vec2 uvTrack;
      varying float alpha;
      uniform float clock;
      void main(){
        uvTrack=stamp.xy;
        vec4 eye=modelViewMatrix*vec4(position,1.);
        alpha=(1.-smoothstep(54.,115.,-eye.z))*(1.-smoothstep(7.,12.,clock-stamp.z));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec2 uvTrack;
      varying float alpha;
      void main(){
        float edge=abs(uvTrack.x);
        float phase=uvTrack.y*3.4+.19*edge;
        float bars=smoothstep(.12,.24,abs(fract(phase)-.5));
        float toe=1.-smoothstep(.72,1.,edge);
        float pad=mix(.5,bars,1.-smoothstep(.16,.52,fwidth(phase)));
        gl_FragColor=vec4(.092,.059,.049,alpha*toe*(.17+.29*pad));
        #include <colorspace_fragment>
      }`
  })
  material.forceSinglePass=true
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  scene.add(mesh)
  let previous=new WeakMap(),head=0,count=0,last=-1,round
  function update(camera,frustum,m){
    if(round!==m||m.t<last){
      previous=new WeakMap();count=head=0;round=m
    }
    last=clock.value=m.t
    const start=head
    for(const v of m.vehicles){
      if(v.type!=='tank')continue
      if(!v.hp||v.z>.01||Math.abs(v.x-camera.position.x)>125||Math.abs(v.y+camera.position.z)>125){
        previous.delete(v);continue
      }
      const s=Math.sin(v.yaw),c=Math.cos(v.yaw)
      const a=previous.get(v)
      const distance=a?Math.hypot(v.x-a.x,v.y-a.y):Infinity
      if(a&&distance<.69&&Math.abs(v.yaw-a.yaw)<.11)continue
      const b={x:v.x,y:v.y,yaw:v.yaw,s,c,travel:v.travel}
      previous.set(v,b)
      if(distance>4)continue
      for(const side of [-1,1]){
        let cursor=head*24
        for(const point of [a,b])for(const edge of [-1,1]){
          const offset=side*1.51+edge*.46
          const x=point.x+point.c*offset,y=point.y-point.s*offset
          const data=vertices.array
          data[cursor++]=x;data[cursor++]=surface(x,y)+.023;data[cursor++]=-y
          data[cursor++]=edge;data[cursor++]=point.travel-side*1.51*point.yaw;data[cursor++]=m.t
        }
        head=(head+1)%capacity;count=Math.min(capacity,count+1)
      }
    }
    geometry.setDrawRange(0,count*6)
    if(start===head)return
    vertices.clearUpdateRanges()
    if(head<start)vertices.addUpdateRange(start*24,(capacity-start)*24)
    const first=head<start?0:start
    if(head>first)vertices.addUpdateRange(first*24,(head-first)*24)
    vertices.needsUpdate=true
  }
  return {update,dispose(){scene.remove(mesh);geometry.dispose();material.dispose()}}
}
