// Only the isolated cruise scene needs the flight sky.
function flightSky(T,scene){
  const horizon=new T.Mesh(new T.SphereGeometry(145,32,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:{haze:{value:scene.background},zenith:{value:new T.Color(0x6681d7)}},
    vertexShader:`varying float elevation;
      void main(){
        elevation=normalize(position).y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying float elevation;
      uniform vec3 haze,zenith;
      void main(){
        gl_FragColor=vec4(mix(haze,zenith,smoothstep(-.04,.55,elevation)),1.);
        #include <colorspace_fragment>
      }`
  }));
  horizon.renderOrder=-5;
  scene.add(horizon);
  return horizon;
}

export function stage(T,studio,city=false){
  const scene=new T.Scene();
  const sun=new T.DirectionalLight(0xffdcab,2.45);
  sun.position.set(-15,24,16);
  const sky=new T.HemisphereLight(0xfff1e5,0xccacbd,1.68);
  scene.add(sun,sky);
  scene.background=new T.Color(0xffccb2);
  scene.fog=new T.Fog(0xffd3bd,36,118);
  const kit={T,scene,...studio(T,scene),animate:[],sun,sky};
  if(!city)kit.horizon=flightSky(T,scene);
  kit.dispose=()=>{
    const assets=new Set();
    scene.traverse(o=>{
      if(o.isInstancedMesh)assets.add(o);
      if(o.geometry)assets.add(o.geometry);
      if(o.material){
        assets.add(o.material);
        if(o.material.map)assets.add(o.material.map);
      }
    });
    sun.shadow.dispose();
    for(const a of assets)a.dispose();
    scene.clear();
  };
  return kit;
}

// Four separate camera setups. Local +Z is the airliner's nose.
export function createFlight({T,studio,airliner,explorer},returning){
  const kit=stage(T,studio);
  const {scene,box,rock,group,rod,sign,animate,dispose}=kit;
  const plane=airliner(kit,0x17808c),traveller=explorer(kit);
  const stairs=group(),clouds=group();
  const ivory=0xfff3d6,ink=0x23425a;
  // Only these actors travel between scenes. Never dispose an airport with the shot.
  const rig=group();
  rig.add(plane,traveller.body,stairs);
  const shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({
    color:0x19152b,transparent:true,opacity:.32,depthWrite:false
  }));
  shadow.rotation.x=-Math.PI/2;
  shadow.scale.set(1.12,3.78,1);
  rig.add(shadow);
  for(let j=0;j<8;j++){
    const h=.139*(j+1);
    box(ivory,2.69-j*.26,h/2,2.1,.265,h,.83,stairs);
    box(0xf4a431,2.8-j*.26,h,2.1,.04,.03,.84,stairs);
  }
  for(const s of [-1,1]){
    const z=2.1+.4*s;
    rod(ink,[2.8,.69,z],[.78,1.78,z],.029,stairs);
    for(const x of [2.76,1.73,.8])box(ink,x,(2.8-x)*.53+.39,z,.042,.64,.042,stairs);
  }
  sign(returning?'YYZ':'WUH',1.68,.48,2.54,.91,stairs);
  for(let i=0;i<90;i++){
    const x=Math.sin(i*71)*34,z=Math.cos(i*1.68)*52,y=6+Math.sin(i)*3;
    for(let j=-1;j<=1;j++)rock(0xfff8eb,x+j*2,y-Math.abs(j),z,3,1.75,2.7,clouds);
  }
  kit.finish();
  // A moving plane must not leave a silhouette in either city's shadow cache.
  rig.traverse(o=>o.castShadow=false);
  scene.background.setHex(0xa6dbff);
  kit.horizon.material.uniforms.zenith.value.setHex(0x3778ca);
  scene.fog.color.copy(scene.background);
  let clock=0,active=null;
  const subject=new T.Vector3();
  const hidden=new Map();
  function attach(port){
    if(active===port)return;
    for(const [node,visible] of hidden)node.visible=visible;
    hidden.clear();
    active=port;
    if(port){
      for(const node of port.hide){
        hidden.set(node,node.visible);
        node.visible=false;
      }
      port.scene.add(rig);
      rig.position.fromArray(port.runway.origin);
    }else{
      scene.add(rig);
      rig.position.set(0,0,0);
    }
  }
  function show(camera,shot,t,dt,port){
    attach(port);
    clock+=dt;
    for(const fn of animate)fn(clock);
    const board=shot===0,cruise=shot===2;
    stairs.visible=traveller.body.visible=board;
    rig.rotation.y=cruise?0:board?port.runway.boardingYaw:port.runway.yaw;
    rig.updateMatrixWorld();
    plane.rotation.set(0,0,0);
    let z=0,y=0,eye,aim;
    if(board){
      const x=3.37-2.51*t;
      traveller.body.position.set(x,Math.max(.035,(2.95-x)*.53+.03),2.1);
      traveller.body.rotation.y=-Math.PI/2;
      traveller.pose(dt*1.13);
      eye=[7.6-t,2.2+t*.6,5.2];aim=[1,1.48,1.24];
    }else if(shot===1){
      z=-6+10*t+12*t*t;
      y=11*Math.max(0,t-.43)**2;
      plane.rotation.x=-.18*T.MathUtils.smoothstep(t,.32,.65);
      eye=[9,3.5+1.4*t,z+5-10*t];aim=[0,y+1.4,z];
    }else if(cruise){
      y=14;z=34*t-17;
      plane.rotation.z=.16*Math.sin(t*Math.PI);
      eye=[-9,18-t*3,z-7+t*4];aim=[0,y+1,z];
    }else{
      z=-20+37*t-12*t*t;
      y=8*Math.max(0,.61-t)**2;
      plane.rotation.x=-.08*(1-T.MathUtils.smoothstep(t,.54,.76));
      eye=[9,2.9-t,z+7-4*t];aim=[0,y+1.25,z];
    }
    shadow.visible=y<2;
    shadow.position.set(0,.03,z);
    shadow.material.opacity=.32*Math.max(0,1-y/2);
    plane.userData.gear.visible=y<2.5;
    plane.position.set(0,y,z);
    camera.layers.set(0);
    camera.fov=2*Math.atan(.42/Math.min(1,camera.aspect*1.4))*180/Math.PI;
    camera.near=.04;camera.far=2600;
    camera.updateProjectionMatrix();
    camera.position.set(...eye).applyMatrix4(rig.matrixWorld);
    subject.set(...aim).applyMatrix4(rig.matrixWorld);
    camera.position.lerp(subject,1-Math.max(1,.7/camera.aspect));
    camera.lookAt(subject);
    port?.frame(camera,subject);
  }
  return {get scene(){return active?.scene||scene},show,dispose(){attach(null);dispose()}};
}
