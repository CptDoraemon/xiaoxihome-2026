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
    // The rim wobbles; around it, tongues of cold fire stream outward
    // and climb, longest over the top of the ring.
    vec2 around=vec2(cos(a),sin(a))*2.2;
    float wobble=(fbm(around+vec2(time*1.3,-time*.9))-.5)*.16;
    float ring=edge*(1.+wobble),beyond=r-ring;
    vec2 drift=around*2.+vec2(0.,-time*3.2)+q*3.;
    float tongues=fbm(drift)*fbm(drift*1.9+vec2(4.,time*1.7));
    float lift=.55+.45*max(0.,q.y/max(r,.001));
    float flame=smoothstep(.0,.35,tongues*2.6*lift-beyond*2.3)*smoothstep(-.03,.03,beyond);
    float flicker=.85+.15*sin(time*31.+a*7.)*sin(time*17.-a*3.);
    float core=exp(-pow(beyond/.03,2.))*flicker,band=exp(-pow(beyond/.085,2.));
    float halo=exp(-max(beyond,0.)*3.8)*step(0.,beyond);
    vec3 glow=vec3(1.)*core*1.6+vec3(.45,.55,1.)*band*1.3+vec3(.3,.2,1.)*halo*.85
      +mix(vec3(.35,.45,1.),vec3(.85,.9,1.),flame*flame)*flame*1.9;
    // Inside: a dark hole, lit faintly from the rim and the entry pulse.
    float inside=1.-smoothstep(-.02,.0,beyond);
    vec3 hole=vec3(.004,.005,.03)+vec3(.12,.16,.9)*exp(beyond/.1)*.55
      +vec3(.3,.4,1.)*exp(-r*r/(ring*ring)*5.)*.35*pulse;
    // Premultiplied: the hole hides what is behind it; the fire only adds.
    // Fade the fire out before the plane's edges so its outline never shows.
    glow*=smoothstep(1.,.78,max(abs(q.x),abs(q.y)));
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

  function draw(amount,seconds,burst){
    open.value=amount;
    pulse.value=burst;
    time.value=seconds;
    gate.scale.x=.25+.75*smooth(0,.7,amount);
    gate.visible=glow.visible=motes.visible=amount>.001;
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
