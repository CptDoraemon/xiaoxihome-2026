// A single phase drives the departure, the flash at the cut, and the
// reversed arrival. No timers continue while paused or after cancellation.
export function portal(T,scene){
  const root=new T.Group();
  root.name='Travel portal';
  root.visible=false;
  scene.add(root);
  const phase={value:0};
  const light={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  const veil=new T.Mesh(new T.CylinderGeometry(.695,.695,1,48,1,true),
    new T.ShaderMaterial({
      ...light,side:T.DoubleSide,uniforms:{phase},
      vertexShader:`
        varying vec2 st;
        void main(){
          st=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 st;
        uniform float phase;
        void main(){
          float a=st.x*6.283185,y=st.y;
          float shafts=pow(.5+.5*cos(17.*a+phase*4.),12.);
          float thread=pow(.5+.5*cos(3.*a-18.*y+phase*9.),32.);
          float band=1.-smoothstep(.0,.019,abs(y-phase*.53));
          float glow=(.09+.25*shafts+.45*thread+.58*band+.47*exp(-y*9.));
          vec3 tint=mix(vec3(.36,.91,1.),vec3(1.,.69,.23),smoothstep(.07,.63,y));
          gl_FragColor=vec4(tint,glow*phase*(1.-smoothstep(.4,1.,y)));
          #include <colorspace_fragment>
        }`
    }));
  root.add(veil);
  const rings=[];
  for(let i=0;i<3;i++){
    const ring=new T.Mesh(new T.TorusGeometry(1,.019,6,64),
      new T.MeshBasicMaterial({...light,color:i===1?0xffc25c:0x76f8ff}));
    ring.rotation.x=Math.PI/2;
    root.add(ring);
    rings.push(ring);
  }
  const motes=new T.InstancedMesh(new T.OctahedronGeometry(),
    new T.MeshBasicMaterial({...light}),54);
  motes.boundingSphere=new T.Sphere(new T.Vector3(0,2,0),4);
  motes.instanceMatrix.setUsage(T.DynamicDrawUsage);
  for(let i=0;i<motes.count;i++)motes.setColorAt(i,new T.Color([0xffd47a,0xaefaff,0xffffff][i%3]));
  root.add(motes);
  const m=new T.Matrix4();
  return {root,update(p,amount){
    root.position.copy(p);
    root.visible=true;
    phase.value=amount;
    veil.scale.y=2+amount*4;
    veil.position.y=veil.scale.y/2;
    for(let i=0;i<rings.length;i++){
      const u=Math.max(0,(amount-i*.13)/(1-i*.13));
      const ring=rings[i];
      ring.scale.setScalar(i===0?.42+.69*u:.77-.37*u);
      ring.position.y=i===0?.079:.09+u*u*2.46;
      ring.material.opacity=Math.sin(Math.PI*u);
    }
    for(let i=0;i<motes.count;i++){
      const f=(i*.618034+amount*.83)%1,a=i*2.4+amount*3.3;
      const r=(.62+.24*Math.sin(i*73))*(1-f*.48),size=.039*Math.sin(Math.PI*f);
      m.makeScale(size,size*(1+amount*3),size);
      m.setPosition(Math.sin(a)*r,.05+f*(1.41+amount*3.8),Math.cos(a)*r);
      motes.setMatrixAt(i,m);
    }
    motes.material.opacity=Math.min(1,amount*3);
    motes.instanceMatrix.needsUpdate=true;
  }};
}
