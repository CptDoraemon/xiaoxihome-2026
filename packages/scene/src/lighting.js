const solarNorth=.18;
export const duskYaw=Math.atan2(1,solarNorth);
const presets={Night:0,Day:10/24,Dusk:.745,Auto:.35};

// The renderer samples the visible sun for the cached shadow map.
export function lighting(T,scene,sun,sky,water,advance=solarClock(T)){
  const smooth=T.MathUtils.smoothstep;
  const colors=new Map();
  function color(n){
    if(!colors.has(n))colors.set(n,new T.Color(n));
    return colors.get(n);
  }
  const uniforms={
    horizon:{value:scene.fog.color},zenith:{value:new T.Color()},
    bufferHeight:water.bufferHeight,solar:water.solar,sunDisk:water.sunDisk,dark:{value:0}
  };
  const dome=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;
      }`,
    fragmentShader:`
      uniform vec3 horizon,zenith,solar,sunDisk;
      uniform float dark;
      varying vec3 ray;
      void main(){
        vec3 v=normalize(ray);
        float y=smoothstep(-.03,.62,v.y);
        vec3 c=mix(horizon,zenith,sqrt(y));
        float s=dot(v,solar);
        vec2 cell=v.xz/max(.08,v.y)*95.;
        float seed=fract(sin(dot(floor(cell),vec2(41.7,33.8)))*2531.);
        float star=step(.987,seed)*(1.-smoothstep(.02,.19,length(fract(cell)-.5)));
        c+=dark*y*star;
        c+=vec3(1.,.56,.22)*(pow(max(s,0.),18.)*.6+(1.-smoothstep(.94,1.02,distance(gl_FragCoord.xy,sunDisk.xy)/sunDisk.z)));
        c+=vec3(.59,.75,1.)*dark*(.18*pow(max(-s,0.),52.)+smoothstep(.999,.9993,-s));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  dome.userData.horizon=true;
  dome.frustumCulled=false;
  scene.add(dome);

  // One additive batch, depth tested against architecture.
  const points=new T.BufferGeometry();
  points.setAttribute('position',new T.Float32BufferAttribute(scene.userData.lanterns,3));
  const lamps=new T.Points(points,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float bufferHeight;
      varying float fade;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        fade=1.-smoothstep(260.,345.,length(p.xyz));
        p.z+=.16;
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(1.12*projectionMatrix[1][1]/max(1.,-p.z),.003,.16)*bufferHeight;
      }`,
    fragmentShader:`
      uniform float dark;
      varying float fade;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float glow=pow(max(0.,1.-r),3.);
        gl_FragColor=vec4(1.,.44,.075,glow*fade*(.44+dark*1.32));
      }`
  }));
  lamps.userData.horizon=true;
  scene.add(lamps);
  return (time,dt,reduced)=>{
    const {phase,transitioning}=advance(time,dt,reduced);
    const angle=phase*Math.PI*2,alt=-Math.cos(angle);
    const day=smooth(alt,0,.65),night=1-smooth(alt,-.38,.035);
    const tint=(out,n,d,m)=>out.copy(color(d)).lerp(color(m),day).lerp(color(n),night);
    tint(scene.fog.color,0x102953,0xffb493,0xbeedff);
    tint(uniforms.zenith.value,0x060b28,0x525eac,0x2885eb);
    uniforms.solar.value.set(Math.sin(angle),alt,-solarNorth*Math.abs(Math.sin(angle))).normalize();
    uniforms.dark.value=night+.26*(1-day);
    tint(sun.color,0xb1ceff,0xffc387,0xffedcb);
    tint(sky.color,0x709aff,0xfff5ff,0xe1f5ff);
    tint(sky.groundColor,0xcb809b,0xe8b0ab,0xffd3b2);
    sun.intensity=3.1+.17*day-2.34*night;
    sky.intensity=1.73-.16*day-.93*night;
    water.sunlight.value=.82+.18*day-.66*night;
    return transitioning;
  };
}

// One clock survives a region change. Each scene owns its lights and uniforms.
export function solarClock(T){
  const smooth=T.MathUtils.smoothstep;
  let phase=0,mode,start,end,elapsed;
  return (time,dt,reduced)=>{
    if(mode!==time){
      start=phase;
      end=presets[time];
      if(end<phase)end++;
      elapsed=mode?0:3;
      mode=time;
    }
    if(reduced)elapsed=3;
    if(elapsed<3){
      elapsed+=dt;
      phase=(start+(end-start)*smooth(elapsed,0,3))%1;
    }else phase=time==='Auto'?(phase+dt/120)%1:presets[time];
    return {phase,transitioning:elapsed<3};
  };
}

export function shadowQuality(sun,level){
  sun.castShadow=level>0;
  sun.shadow.normalBias=.03;
  sun.shadow.bias=-.0004;
  sun.shadow.mapSize.setScalar(1024*Math.max(1,level));
  sun.shadow.map?.dispose();
  sun.shadow.map=null;
}

export function trackSun(T,sun){
  Object.assign(sun.shadow.camera,{left:-85,right:85,top:85,bottom:-85,near:1,far:260});
  sun.shadow.camera.updateProjectionMatrix();
  const previous=new T.Vector3();
  let last=-1;
  return (direction,clock,transitioning,remote,center=false)=>{
    const anchor=center||Math.hypot(remote.x,remote.z)<83?0:1;
    const x=anchor*Math.round(remote.x/55)*55,z=anchor*Math.round(remote.z/55)*55;
    if(sun.target.position.x!==x||sun.target.position.z!==z){
      sun.target.position.set(x,0,z);
      previous.set(0,0,0);
      last=-1;
    }
    if(clock-last<(transitioning?.1:.5)||previous.distanceToSquared(direction)<=1e-7)return false;
    last=clock;
    previous.copy(direction);
    sun.position.copy(direction).multiplyScalar(direction.y<-.1?-1:1);
    sun.position.y=Math.max(.36,sun.position.y);
    sun.position.normalize().multiplyScalar(122).add(sun.target.position);
    return true;
  };
}
