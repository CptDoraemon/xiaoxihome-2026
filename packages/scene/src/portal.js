// Travel gateway. A swirling oval opens beside the visitor, who turns and
// walks into it; at the destination a second gateway opens on the other
// side, the visitor steps out of it and turns back, and it closes.
//
// update(origin, yaw, progress) takes the visitor's body position and
// heading and the whole transfer, 0 to 1 with the cut at 0.5. It returns
// the rig offset in body space as {x, z, turn, visible}: the body itself
// never moves, so physics, collision and the camera are unaffected.
// Everything follows from progress, so nothing runs on while paused.
const {sin,cos,exp,min,max,hypot,atan2,PI}=Math;
const clamp=t=>min(1,max(0,t));
const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)};
// Overshoots slightly as the gateway snaps open.
const pop=(a,b,t)=>{const u=clamp((t-a)/(b-a)),v=u-1;return 1+2.2*v*v*v+1.2*v*v};
const turnTo=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*t;
export const travelSeconds=2.4;
// Gateway centres in body space: ahead and to one side, so the default
// chase camera behind the visitor sees both the gateway and the walk.
const leave=[.82,1.05],enter=[-.82,1.05];
// Two looks share the gateway's timing and motes. EDGE is the opening's
// radius in the plane's normalised coordinates; the plane extends past it
// for the rim's glow and flames.
const ring=`
  varying vec2 st;
  uniform float time,open,pulse;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
  }
  float fbm(vec2 p){
    float sum=0.,amp=.5;
    for(int i=0;i<4;i++){sum+=amp*noise(p);p=p*2.03+7.1;amp*=.5;}
    return sum;
  }
  void main(){
    vec2 q=(st-.5)*2.;
    float r=length(q),a=atan(q.y,q.x),edge=EDGE*open;
    if(open<.001)discard;
    // The rim breathes gently; around it, soft tongues of cold fire drift
    // outward and climb, longest over the top of the ring.
    vec2 around=vec2(cos(a),sin(a))*1.4;
    float wobble=(fbm(around+vec2(time*.7,-time*.5))-.5)*.06;
    float ring=edge*(1.+wobble),beyond=r-ring;
    vec2 drift=around*1.6+vec2(0.,-time*2.4)+q*2.;
    float tongues=fbm(drift)*fbm(drift*1.5+vec2(4.,time*1.2));
    float lift=.55+.45*max(0.,q.y/max(r,.001));
    float flame=smoothstep(-.15,.7,tongues*2.4*lift-beyond*3.2)*smoothstep(-.06,.08,beyond);
    float flicker=.95+.05*sin(time*9.+a*3.);
    float core=exp(-pow(beyond/.05,2.))*flicker,band=exp(-pow(beyond/.13,2.));
    float halo=exp(-max(beyond,0.)*4.6)*smoothstep(-.08,.06,beyond);
    vec3 glow=vec3(.85,.9,1.)*core*.85+vec3(.4,.5,1.)*band*.8+vec3(.3,.2,1.)*halo*.55
      +mix(vec3(.3,.4,1.),vec3(.7,.8,1.),flame)*flame*1.1;
    // Inside: a dark hole, lit faintly from the rim and the entry pulse.
    float inside=1.-smoothstep(-.05,.01,beyond);
    vec3 hole=vec3(.004,.005,.03)+vec3(.12,.16,.9)*exp(beyond/.1)*.55
      +vec3(.3,.4,1.)*exp(-r*r/(ring*ring)*5.)*.35*pulse;
    // Premultiplied: the hole hides what is behind it; the fire only adds.
    // Fade the fire out before the plane's edges so its outline never shows.
    // A round fade, so no trace of the rectangular plane is left.
    glow*=smoothstep(1.,.72,r);
    gl_FragColor=vec4(mix(glow,hole+glow*.6,inside),.97*inside);
    #include <colorspace_fragment>
  }`;
const styles={
  ring:{fragment:ring,width:1.6,height:2.8,edge:.62,glow:[.28,.32,1],premultiplied:true},
  swirl:{fragment:`
      varying vec2 st;
      uniform float time,open,pulse;
      void main(){
        vec2 q=(st-.5)*2.;
        float r=length(q),edge=EDGE*open;
        if(open<.001||r>edge+.16)discard;
        float d=r/max(edge,.001),a=atan(q.y,q.x),depth=log(max(d,.03));
        // Log-spiral coordinates: bands wind inward and the whole surface
        // turns, with a finer counter-current and a wobble along each arm.
        float wind=a+2.4*depth-time*1.7+.25*sin(depth*5.+time*2.);
        float arms=smoothstep(.25,.95,.5+.5*sin(4.*wind));
        float fine=.5+.5*sin(13.*(a-3.2*depth+time*2.6));
        float flow=arms*(.55+.45*fine);
        vec3 deep=vec3(.004,.008,.05),tide=vec3(.02,.09,.38),crest=vec3(.18,.42,1.);
        vec3 c=mix(deep,tide,smoothstep(0.,.85,d)*(.25+.75*flow));
        c+=crest*pow(flow,3.)*.7*smoothstep(.1,.9,d);
        c+=vec3(.25,.5,1.)*exp(-d*d*12.)*(.35+.9*pulse);
        float rim=exp(-pow((r-edge)/.03,2.)),halo=exp(-pow((r-edge)/.1,2.));
        c+=vec3(.55,.78,1.)*rim*1.3+vec3(.1,.3,1.)*halo*.7;
        float inside=1.-smoothstep(edge-.025,edge,r);
        gl_FragColor=vec4(c,max(.95*inside,clamp(rim+.55*halo,0.,1.)));
        #include <colorspace_fragment>
      }`,width:1,height:1.82,edge:.86,glow:[.12,.3,1]}
};
// A spinning circle of sparks, flung off the rim as streaks that arc
// down; the inside is a warm haze that hides the visitor walking through.
styles.sling={width:2.6,height:2.6,edge:.81,glow:[1,.45,.1],premultiplied:true,circle:true,sparks:true,fragment:`
  varying vec2 st;
  uniform float time,open,pulse;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
  }
  void main(){
    vec2 q=(st-.5)*2.;
    float r=length(q),a=atan(q.y,q.x),edge=EDGE*open;
    if(open<.001)discard;
    float beyond=r-edge,spin=a+time*7.;
    // The rim is a dense band of embers racing around the circle.
    float grain=noise(vec2(spin*16.,beyond*60.-time*4.));
    float hot=exp(-pow(beyond/.022,2.))*(.55+.9*noise(vec2(spin*34.,time*11.)));
    float embers=pow(grain,3.)*exp(-pow(beyond/.065,2.));
    vec3 fire=vec3(1.,.93,.7)*hot*1.7+vec3(1.,.52,.1)*embers*2.4
      +vec3(1.,.38,.06)*exp(-abs(beyond)*13.)*.55;
    fire*=smoothstep(1.,.85,max(abs(q.x),abs(q.y)));
    // Inside: warm smoke drifting with the spin, faint embers.
    float inside=1.-smoothstep(-.015,0.,beyond);
    float smoke=noise(q*3.+vec2(time*.4,-time*.3))*noise(q*7.-time*.2);
    vec3 haze=vec3(.05,.025,.012)+vec3(.55,.22,.05)*(exp(beyond/.12)*.5+smoke*.35)
      +vec3(1.,.5,.12)*pow(noise(q*22.+vec2(0.,time*1.5)),10.)*.8+vec3(1.,.6,.2)*.3*pulse;
    gl_FragColor=vec4(mix(fire,haze+fire,inside),.9*inside);
    #include <colorspace_fragment>
  }`};
const look=styles.ring;
const {width,height}=look;

export function portal(T,scene){
  const root=new T.Group();
  root.name='Travel gateway';
  root.visible=false;
  scene.add(root);
  const time={value:0},open={value:0},pulse={value:0};
  const light={transparent:true,depthWrite:false};
  // The swirl is drawn with normal blending and nearly opaque, so the
  // visitor disappears as they pass behind its plane.
  const gate=new T.Mesh(new T.PlaneGeometry(width,height),new T.ShaderMaterial({
    ...light,side:T.DoubleSide,uniforms:{time,open,pulse},
    ...look.premultiplied&&{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor},
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:look.fragment.replaceAll('EDGE',look.edge.toFixed(3))
  }));
  // Rest the bottom of the opening just above the ground.
  gate.position.y=look.edge*height/2+.08;
  gate.renderOrder=2;
  root.add(gate);

  const glow=new T.Mesh(new T.PlaneGeometry(2.4,1.6),new T.ShaderMaterial({
    ...light,blending:T.AdditiveBlending,uniforms:{open,pulse},
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform float open,pulse;
      void main(){
        vec2 q=(st-.5)*2.;
        float g=exp(-dot(q,q)*3.5)*open*(.5+.5*pulse);
        gl_FragColor=vec4(vec3(${look.glow.join(',')}),g);
        #include <colorspace_fragment>
      }`
  }));
  glow.rotation.x=-PI/2;
  glow.position.y=.035;
  root.add(glow);

  // Motes circle the rim; every third one is drawn into the swirl.
  const motes=new T.InstancedMesh(new T.OctahedronGeometry(),
    new T.MeshBasicMaterial({...light,blending:T.AdditiveBlending}),42);
  motes.frustumCulled=false;
  motes.instanceMatrix.setUsage(T.DynamicDrawUsage);
  for(let i=0;i<motes.count;i++)motes.setColorAt(i,new T.Color([0x6f9dff,0x2f5bff,0xbfd4ff][i%3]));
  root.add(motes);
  const m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),s=new T.Vector3();

  // Sparks for the sling style: born on the spinning rim, thrown along it,
  // slowed by drag and pulled down. Each is a quad stretched along its
  // velocity in view space, so it reads as a streak.
  const sparkState={time,radius:{value:0},centre:{value:gate.position.y}};
  let sparks=null;
  if(look.sparks){
    const count=900,seeds=[];
    for(let i=0;i<count;i++)seeds.push(Math.random(),Math.random(),Math.random(),i/count);
    const geometry=new T.BufferGeometry().copy(new T.PlaneGeometry(1,1));
    geometry.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seeds),4));
    sparks=new T.InstancedMesh(geometry,new T.ShaderMaterial({
      // Double-sided: the streak's axes are mirrored relative to the quad.
      ...light,blending:T.AdditiveBlending,uniforms:sparkState,side:T.DoubleSide,
      vertexShader:`
        attribute vec4 seed;
        uniform float time,radius,centre;
        varying float heat;
        varying vec2 st;
        void main(){
          float life=.55+.35*seed.y,u=fract(time/life+seed.w*7.31);
          float tau=u*life,born=time-tau;
          float a=seed.x*6.2832+born*7.;
          vec3 rim=vec3(cos(a),sin(a),0.),along=vec3(-sin(a),cos(a),0.);
          float speed=1.8+3.2*seed.z*seed.z;
          vec3 v0=along*speed+rim*(.2+.9*seed.y)+vec3(0.,0.,(seed.z-.5)*1.2);
          // Drag eases the throw; gravity takes over.
          float drag=(1.-exp(-2.2*tau))/2.2;
          vec3 p=vec3(0.,centre,0.)+rim*radius+v0*drag+vec3(0.,-3.2*tau*tau,0.);
          vec3 v=v0*exp(-2.2*tau)+vec3(0.,-6.4*tau,0.);
          vec4 view=modelViewMatrix*vec4(p,1.);
          vec2 dir=(modelViewMatrix*vec4(v,0.)).xy;
          dir=length(dir)>1e-4?normalize(dir):vec2(0.,1.);
          vec2 side=vec2(-dir.y,dir.x);
          float alive=step(.01,radius),len=(.07+.1*length(v))*alive,width=.026*alive;
          view.xy+=dir*position.y*len+side*position.x*width;
          heat=1.-u;
          st=position.xy+.5;
          gl_Position=projectionMatrix*view;
        }`,
      fragmentShader:`
        varying float heat;
        varying vec2 st;
        void main(){
          float body=(1.-abs(st.x-.5)*2.)*smoothstep(0.,.5,st.y);
          vec3 c=mix(vec3(.9,.18,.02),mix(vec3(1.,.55,.12),vec3(1.,.95,.75),heat*heat),heat);
          gl_FragColor=vec4(c*1.6,body*pow(heat,1.3));
          #include <colorspace_fragment>
        }`
    }),count);
    sparks.frustumCulled=false;
    sparks.visible=false;
    root.add(sparks);
  }

  function draw(amount,seconds,burst){
    open.value=amount;
    pulse.value=burst;
    time.value=seconds;
    gate.scale.x=look.circle?1:.25+.75*smooth(0,.7,amount);
    gate.visible=glow.visible=amount>.001;
    motes.visible=gate.visible&&!look.sparks;
    if(sparks){
      sparks.visible=gate.visible;
      sparkState.radius.value=look.edge*height/2*amount;
    }
    for(let i=0;i<motes.count;i++){
      const inward=i%3===0,h=(i*.618034)%1;
      const f=(seconds*(.6+.5*h)+h)%1;
      const a=i*2.39996+seconds*(1.3+h)*(i%2?1:-1);
      const r=(inward?1.08-f:1.02+.08*sin(seconds*5+i))*look.edge*amount*(1+.35*burst);
      v.set(cos(a)*r*width/2*gate.scale.x,gate.position.y+sin(a)*r*height/2,(h-.5)*.12);
      const size=.026*amount*(inward?sin(PI*f):1)*(1+burst);
      s.set(size,size,size);
      m.compose(v,q,s);
      motes.setMatrixAt(i,m);
    }
    motes.instanceMatrix.needsUpdate=true;
  }

  function update(origin,yaw,progress){
    const t=clamp(progress),out=t<.5;
    const [px,pz]=out?leave:enter,span=hypot(px,pz);
    const c=cos(yaw),sn=sin(yaw);
    root.visible=true;
    root.position.set(origin.x+px*c+pz*sn,origin.y,origin.z-px*sn+pz*c);
    root.rotation.y=yaw+atan2(-px,-pz);
    // The walk runs from the visitor to just behind the gateway's plane,
    // or back out of it, always along the same line.
    const through=(span+.32)/span,facing=atan2(px,pz);
    let reach,turn;
    if(out){
      reach=smooth(.12,.42,t);
      turn=turnTo(0,facing,smooth(.05,.15,t));
      draw(pop(0,.14,t)*(1-smooth(.44,.49,t)),t*travelSeconds,exp(-(((t-.4)/.035)**2)));
    }else{
      reach=1-smooth(.56,.84,t);
      turn=turnTo(facing+PI,0,smooth(.84,.97,t));
      draw(pop(.5,.56,t)*(1-smooth(.87,.97,t)),t*travelSeconds,exp(-(((t-.56)/.03)**2))+exp(-(((t-.93)/.03)**2)));
    }
    const depth=reach*through*span;
    return {x:px*through*reach,z:pz*through*reach,turn,visible:depth<span+.2};
  }
  return {root,update};
}
