// A bounded, render-only contact layer. Sample the same triangles as the
// track marks instead of flattening a circular decal across sloping ground.
export function blastScars(T,scene,surface,accept){
  const limit=72,steps=24,bands=6,stride=1+bands*steps
  const geometry=new T.BufferGeometry(),index=[]
  const data=new T.InterleavedBuffer(new Float32Array(limit*stride*8),8)
  data.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0))
  geometry.setAttribute('ash',new T.InterleavedBufferAttribute(data,4,3))
  geometry.setAttribute('birth',new T.InterleavedBufferAttribute(data,1,7))
  for(let n=0;n<limit;n++){
    const base=n*stride
    for(let j=0;j<steps;j++){
      const next=(j+1)%steps
      index.push(base,base+j+1,base+next+1)
      for(let band=1;band<bands;band++){
        const row=base+1+(band-1)*steps
        const a=row+j,b=row+next
        index.push(a,a+steps,b,b,a+steps,b+steps)
      }
    }
  }
  geometry.setIndex(index);geometry.setDrawRange(0,0)
  const clock={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{clock},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    vertexShader:`
      attribute vec4 ash;
      attribute float birth;
      uniform float clock;
      varying vec4 tone;
      void main(){
        vec4 eye=modelViewMatrix*vec4(position,1.);
        tone=ash;
        tone.a*=(1.-smoothstep(54.,75.,clock-birth))*(1.-smoothstep(180.,320.,-eye.z));
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      varying vec4 tone;
      void main(){
        gl_FragColor=tone;
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false;mesh.name='blast-scars';scene.add(mesh)
  let round,seen,head=0,count=0,last=-1
  const radii=[.29,.49,.58,.67,.79,1],raised=[0,.012,.063,.091,.026,0]
  const opacity=[.9,.88,.91,.91,.56,0],soil=[.028,.043,.086,.19,.107,.045]
  function stamp(e){
    let i=head*stride*8
    const r=Math.min(4.9,e.r*.37),seed=e.x*.7+e.y+e.time
    function point(x,y,h,c,a){
      const p=data.array
      p[i++]=x;p[i++]=surface(x,y)+.026+h;p[i++]=-y
      p[i++]=c;p[i++]=c*.704;p[i++]=c*.525;p[i++]=a;p[i++]=e.time
    }
    point(e.x,e.y,0,.012,.96)
    for(let j=0;j<steps;j++){
      const angle=j*2*Math.PI/steps,dx=Math.cos(angle),dy=Math.sin(angle)
      const irregular=1+.094*Math.sin(seed+7*angle)+.073*Math.cos(seed+11*angle)
      const lit=.61+.29*(dx*.81+dy*.46)+.12*Math.sin(j*7+seed)
      for(let b=0;b<bands;b++){
        i=(head*stride+1+b*steps+j)*8
        const d=r*radii[b]*irregular
        point(e.x+dx*d,e.y+dy*d,raised[b]*r*irregular,soil[b]*(b<3?1.1-lit*.73:lit),opacity[b])
      }
    }
    head=(head+1)%limit;count=Math.min(count+1,limit)
  }
  function update(m){
    if(round!==m||last>m.t){
      round=m;seen=new WeakSet();head=count=0
      geometry.setDrawRange(0,0)
    }
    clock.value=last=m.t
    let changed=false
    for(const e of m.fx?.events??[]){
      if(e.kind!=='blast'||e.sea||e.compact||e.secondary||e.r<4||seen.has(e)||e.time>m.t)continue
      seen.add(e)
      if(!accept(e))continue
      stamp(e);changed=true
    }
    if(changed){
      geometry.setDrawRange(0,count*steps*(bands*2-1)*3)
      data.needsUpdate=true
    }
  }
  return {update,dispose(){scene.remove(mesh);geometry.dispose();material.dispose()}}
}
