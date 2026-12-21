import {freightYard} from './scenery.js';
import {floor} from './yard.js';
import {weapons,respawnSeconds} from './match.js';

const {sin,cos,PI}=Math;
const navy=0x173350,dark=0x222735,gunmetal=0x43485a;

function collapse(a){
  if(!a.dead)return 0;
  const t=Math.min(1,(respawnSeconds-a.dead)/.58);
  return t*t*(3-2*t);
}

// One dynamic batch shared by all impacts, including shotgun pellets.
function droplets(T,scene){
  const pool=Array.from({length:80},()=>({life:0}));
  const mesh=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xb11318}),pool.length);
  const matrix=new T.Matrix4();
  mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  let cursor=0;
  function splash(p){
    for(let i=0;i<10;i++){
      const angle=i*2.4+cursor*.13,speed=1.1+(i%4)*.55;
      Object.assign(pool[cursor++%pool.length],p,{life:.32,vx:sin(angle)*speed,vz:cos(angle)*speed,vy:2.5-i*.43});
    }
  }
  function draw(dt){
    let n=0;
    for(const p of pool){
      if(p.life<=0||(p.life-=dt)<=0)continue;
      p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt-6*dt*dt;p.vy-=12*dt;
      const r=.055*Math.min(1,p.life*6);
      mesh.setMatrixAt(n++,matrix.makeScale(r,r*1.45,r).setPosition(p.x,p.y,p.z));
    }
    mesh.visible=n>0;mesh.count=n;
    if(n)mesh.instanceMatrix.needsUpdate=true;
  }
  return {splash,draw};
}

function runner(k,team){
  const {group,box,cyl,rock}=k,g=group(),color=team?0xb7362b:0x196ace;
  const legs=[];
  box(color,0,.981,0,.579,.668,.348,g);
  box(navy,0,1.061,0,.61,.38,.374,g);
  box(0xab7438,0,1.08,.231,.41,.491,.184,g);
  box(0xd1a469,0,1.112,.328,.312,.231,.035,g);
  rock(0xe7a378,0,1.536,0,.306,.338,.279,g);
  cyl(color,0,1.767,0,.215,.283,.35,g);
  box(dark,0,1.561,-.219,.472,.129,.091,g);
  for(const s of [-1,1]){
    const leg=group(s*.151,.748,0,g);
    box(navy,0,-.333,0,.246,.665,.277,leg);
    box(dark,0,-.661,-.041,.252,.175,.359,leg);
    legs.push(leg);
    box(color,s*.326,1.159,-.16,.196,.22,.542,g).rotation.x=-.2;
    box(dark,s*.303,1.144,-.492,.159,.182,.179,g);
  }
  box(dark,.192,1.243,-.584,.136,.145,.814,g);
  box(gunmetal,.19,1.212,-1.04,.052,.053,.382,g);
  const mark=group(0,2.246,0,g);
  for(const s of [-1,1])box('!#77f7ff',s*.123,0,0,.329,.079,.088,mark).rotation.z=s*.58;
  const flash=group(.19,1.206,-1.284,g);
  rock('!#ffca4a',0,0,0,.146,.139,.257,flash);
  return {g,legs,mark,flash};
}

function firstPerson(k,id){
  const {group,box,cyl,rod,rock,part}=k,g=group(),ak=id===2,small=id===0;
  const wood=ak||id===5?0x91482b:gunmetal;
  const hand=(x,y,z,s)=>{
    rod(navy,[s*.208,-.223,.163],[x,y,z],.068,g);
    rock(0xd59364,x,y,z,.064,.064,.087,g);
    rock(dark,x,y+.024,z-.041,.071,.075,.08,g);
    for(let i=0;i<3;i++)box(gunmetal,x+s*.038,y+.063,z-.087+i*.033,.059,.061,.027,g);
  };
  hand(.01,-.073,.025,1);
  if(id===6){
    box(dark,0,.034,0,.044,.226,.056,g).rotation.x=-.549;
    box(gunmetal,0,.122,-.048,.09,.027,.092,g);
    box(0xa1b5be,0,.224,-.122,.019,.251,.072,g).rotation.x=-.55;
  }else if(id===7){
    rock(0x526238,0,.024,-.039,.072,.107,.077,g);
    box(gunmetal,0,.122,-.032,.065,.049,.071,g);
    part('ring',0xbbbec5,.045,.143,-.038,.028,.028,.039,g).rotation.y=PI/2;
  }else{
    const l=small?.209:id===1?.374:id===4?.854:.636;
    if(!small)hand(-.038,-.056,-l*.52,-1);
    box(dark,0,-.019,-.071,.089,.106,.26,g);
    box(gunmetal,0,.035,-.093,.092,.066,.286,g);
    box(dark,0,.008,-l*.58,.048,.049,l*.94,g);
    box(dark,0,.013,-l*1.06,.067,.066,.071,g);
    if(!small){
      box(wood,0,.003,-l*.562,.095,.113,l*.413,g);
      for(let i=0;i<9;i++)box(ak?0x713921:dark,0,.009,-l*(.415+i*.039),.1,.119,.012,g);
      box(ak?dark:gunmetal,0,-.109,-.129,.067,.192,.091,g).rotation.x=ak?.32:.09;
      box(dark,0,-.008,.107,.097,.09,.153,g);
    }
    if(id===4){
      for(const z of [-.08,-.29])box(dark,0,.083,z,.065,.097,.046,g);
      cyl(dark,0,.146,-.16,.055,.403,.075,g).rotation.x=PI/2;
      cyl(0x246377,0,.146,.047,.049,.017,.049,g).rotation.x=PI/2;
    }else{
      for(const z of [-.023,-.169])box(dark,0,.079,z,.06,id===3?.107:.038,.036,g);
      if(id===3)box(gunmetal,0,.138,-.101,.061,.023,.192,g);
      box(dark,0,.071,-l*.842,.019,.112,.029,g);
    }
  }
  return g;
}
function release(scene){
  const assets=new Set();
  scene.traverse(o=>{
    if(o.isInstancedMesh)assets.add(o);
    if(o.geometry)assets.add(o.geometry);
    if(o.material){assets.add(o.material);if(o.material.map)assets.add(o.material.map)}
    if(o.shadow)assets.add(o.shadow);
  });
  for(const a of assets)a.dispose();
  scene.clear();
}
export function arena({T,studio,renderer,reduced}){
  const scene=new T.Scene(),hands=new T.Scene();
  const camera=new T.PerspectiveCamera(66,1,.05,245),lens=new T.PerspectiveCamera(62,1,.014,3);
  scene.background=new T.Color(0x96d9ff);scene.fog=new T.Fog(0xb1d9f4,49,135);
  const k=studio(T,scene),v=studio(T,hands);
  const sun=new T.DirectionalLight(0xffe0ae,2.31);
  sun.position.set(-28,42,-24);sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-59,right:59,top:52,bottom:-52,near:.1,far:137});
  sun.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches?1024:2048);
  sun.shadow.bias=-.00032;sun.shadow.normalBias=.038;
  scene.add(sun,new T.HemisphereLight(0xfff6ea,0xd2b6aa,1.91));
  const key=new T.DirectionalLight(0xffe3c7,2.2);
  key.position.set(-1,2,-2);
  hands.add(key,new T.HemisphereLight(0xffffee,0xc4d8fc,1.78));
  freightYard(T,scene,k);
  const units=Array.from({length:10},(_,i)=>runner(k,i<5?0:1));
  const models=weapons.map(w=>firstPerson(v,w.id));
  const muzzle=v.group();
  v.rock('!#ffd172',0,0,0,.053,.073,.126,muzzle);
  const grenade=k.group(),burst=k.group();
  k.rock(0x395438,0,0,0,.139,.142,.14,grenade);
  k.rock('!#ffad3d',0,0,0,1.42,1.6,1.36,burst);
  const traces=Array.from({length:16},()=>{
    const g=k.group();k.box('!#ffcf78',0,0,0,.015,.015,1,g);g.visible=false;return g;
  });
  let index=0;
  k.finish();v.finish();
  const blood=droplets(T,scene);
  // The static shadow atlas is drawn once. Moving objects don't leave ghosts.
  for(const {g} of units)g.traverse(o=>o.castShadow=false);
  for(const g of [...traces,grenade,burst])g.traverse(o=>o.castShadow=false);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.needsUpdate=true;
  function effect(type,b){
    if(type==='blood'&&!reduced.matches)blood.splash(b);
    if(type==='trail'){
      const g=traces[index++%traces.length],s=Math.min(4,b.d*.38);
      g.position.set(b.x+b.dx*b.d*.68,b.y+b.dy*b.d*.68,b.z+b.dz*b.d*.68);
      g.lookAt(b.x,b.y,b.z);
      g.scale.z=s;g.userData.life=.069;
    }
    if(type==='boom'){burst.position.set(b.x,b.y,b.z);burst.userData.life=.227}
  }
  function draw(m,dt){
    const {me:a}=m;
    const aspect=renderer.domElement.width/renderer.domElement.height;
    camera.aspect=lens.aspect=aspect;
    camera.fov=a.zoom?26:Math.min(89,66/Math.min(1,aspect));
    const down=a.id===0?collapse(a):0;
    const eye=a.id===undefined?.51:a.crouch?1.06:1.61;
    const ground=down?floor(a.x,a.z,a.y):a.y;
    camera.position.set(a.x,a.y+eye+(ground+.32-a.y-eye)*down,a.z);
    camera.rotation.set((a.pitch+a.kick)*(1-down)+.11*down,a.yaw,reduced.matches?0:-.54*down,'YXZ');
    blood.draw(dt);
    camera.updateProjectionMatrix();lens.updateProjectionMatrix();
    for(const b of m.players){
      const {g,legs,mark,flash}=units[(b.id+(a.team?5:0))%10];
      g.visible=b.id!==0;
      if(!g.visible)continue;
      const fall=collapse(b),bend=sin(PI*fall);
      const y=fall?floor(b.x,b.z,b.y):b.y;
      g.position.set(b.x,b.y+(y+.33-b.y)*fall,b.z);
      g.rotation.set(PI*.5*fall,b.yaw+b.turn*Math.min(1,fall*2),0,'YXZ');
      mark.visible=!b.dead&&b.team===a.team;
      mark.rotation.y=a.yaw-b.yaw;flash.visible=!b.dead&&!!b.flash&&!reduced.matches;
      const stride=b.moving?sin(b.age*12)*.62*(1-fall):0;
      legs[0].rotation.x=stride+.95*bend+.18*fall;
      legs[1].rotation.x=-stride+.67*bend;
    }
    for(const g of [...traces,burst]){
      g.userData.life=(g.userData.life||0)-dt;
      g.visible=g.userData.life>0&&!reduced.matches;
    }
    grenade.visible=!!m.bombs.length;
    if(grenade.visible)grenade.position.copy(m.bombs[0]);
    renderer.setRenderTarget(null);
    renderer.info.reset();renderer.render(scene,camera);
    if(a.dead||a.zoom)return;
    const g=models[a.gun],w=weapons[a.gun];
    models.forEach(o=>o.visible=o===g);
    const motion=reduced.matches?0:1;
    const swing=motion*(a.reload?sin(PI*a.reload/w.reload):0);
    const knife=motion*(a.gun===6?sin(PI*a.cool/w.interval):0);
    const bob=motion*(a.moving?.012*sin(a.age*13):0);
    const x=.224*Math.min(1,aspect);
    g.position.set(x-.112*knife,-.224+bob-.059*swing,-.412+a.kick*.49-.12*knife);
    g.rotation.set(.04+a.kick-.29*swing,.154+.36*knife,-swing*.74,'YXZ');
    muzzle.visible=!!a.flash&&!!motion;
    if(muzzle.visible)muzzle.position.set(0,.01,-[.268,.464,.762,.762,1,.762][a.gun]).applyQuaternion(g.quaternion).add(g.position);
    renderer.autoClear=false;
    try{renderer.clearDepth();renderer.render(hands,lens)}finally{renderer.autoClear=true}
  }
  return {effect,draw,dispose(){release(hands);release(scene);renderer.renderLists.dispose();renderer.shadowMap.enabled=false}};
}
