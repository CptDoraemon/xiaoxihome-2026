import {freightYard,skylights} from './scenery.js';
import {floor} from './yard.js';
import {weapons,respawnSeconds,pistol,scoped,throwable} from './match.js';

const {sin,cos,PI}=Math;
const navy=0x173350,dark=0x222735,gunmetal=0x43485a;

const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function handPose(a,reduced){
  if(reduced)return {drop:0,reach:0,rack:0,lower:0,tilt:0};
  const t=a.reload?1-a.reload/weapons[a.gun].reload:0;
  const reach=ease(t/.17)-ease((t-.68)/.24);
  const drop=ease((t-.14)/.24)-ease((t-.46)/.22);
  const rack=ease((t-.7)/.14)-ease((t-.84)/.1);
  const land=1-a.landing/.24;
  const lower=.003*a.settle+.013*(ease(land/.28)-ease((land-.28)/.72));
  return {drop,reach,rack,lower,tilt:ease(t/.26)-ease((t-.72)/.28)};
}

function collapse(a){
  if(!a.dead)return 0;
  const t=Math.min(1,(respawnSeconds-a.dead)/.58);
  return t*t*(3-2*t);
}

// One dynamic batch shared by all impacts, including shotgun pellets.
function droplets(T,scene,debris=false){
  const pool=Array.from({length:80},()=>({life:0}));
  const mesh=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:debris?0xffffff:0xb11318}),pool.length);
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
      if(debris)mesh.setColorAt(n,new T.Color(p.kind==='crate'?0xd39558:['wall','hall'].includes(p.kind)?0xd58969:p.kind?0xffdf87:0xbab3a7));
      const r=(debris?.025:.055)*Math.min(1,p.life*6);
      mesh.setMatrixAt(n++,matrix.makeScale(r,r*1.45,r).setPosition(p.x,p.y,p.z));
    }
    mesh.visible=n>0;mesh.count=n;
    if(n&&debris)mesh.instanceColor.needsUpdate=true;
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
  const {group,box,cyl,rod,rock,part}=k,g=group(),ak=id===2,small=pistol(id);
  const mag=group(0,0,0,g),bolt=group(0,0,0,g),support=group(0,0,0,g);
  g.userData={mag,bolt,support};
  const wood=ak||id===5?0x91482b:gunmetal;
  const hand=(x,y,z,s)=>{
    const parent=s<0?support:g;
    rod(navy,[s*.208,-.223,.163],[x,y,z],.068,parent);
    rock(0xd59364,x,y,z,.064,.064,.087,parent);
    rock(dark,x,y+.024,z-.041,.071,.075,.08,parent);
    for(let i=0;i<3;i++)box(gunmetal,x+s*.038,y+.063,z-.087+i*.033,.059,.061,.027,parent);
  };
  hand(.01,-.073,.025,1);
  if(id===6){
    box(dark,0,.034,0,.044,.226,.056,g).rotation.x=-.549;
    box(gunmetal,0,.122,-.048,.09,.027,.092,g);
    box(0xa1b5be,0,.224,-.122,.019,.251,.072,g).rotation.x=-.55;
  }else if(throwable(id)){
    rock(id===11?0x5e7883:id===12?0xcfc7ae:0x526238,0,.024,-.039,.072,.107,.077,g);
    box(gunmetal,0,.122,-.032,.065,.049,.071,g);
    part('ring',0xbbbec5,.045,.143,-.038,.028,.028,.039,g).rotation.y=PI/2;
  }else{
    const l=small?.209:id===1?.374:scoped(id)?.854:.636;
    g.userData.tip=l*1.06+.036;
    if(!small)hand(-.038,-.056,-l*.52,-1);
    box(dark,0,-.019,-.071,.089,.106,.26,g);
    box(gunmetal,0,.035,-.093,.092,.066,.286,g);
    box(dark,0,.008,-l*.58,.048,.049,l*.94,g);
    box(dark,0,.013,-l*1.06,.067,.066,.071,g);
    const accent=id===8?0xc4bdad:id===10?0x707b4e:0x626c78;
    box(accent,0,.053,-.097,.095,.041,.238,bolt);
    box(0xe2ac52,.048,.045,-.135,.006,.024,.058,bolt);
    for(let i=0;i<5;i++)box(dark,0,.056,-.009-i*.011,.098,.032,.004,bolt);
    if(id===9){
      cyl(dark,0,.019,-.334,.034,.196,.034,g).rotation.x=PI/2;
      g.userData.tip=.432;
    }
    if(small){
      box(dark,0,-.109,0,.062,.156,.082,mag);
    }else{
      box(wood,0,-.014,.17,.086,.102,.108,g);
      box(dark,0,-.014,.222,.09,.111,.016,g);
      for(const z of [-.16,-.08,.012])rock(0x9098a1,.047,-.005,z,.006,.007,.007,g);
      box(wood,0,.003,-l*.562,.095,.113,l*.413,g);
      for(let i=0;i<9;i++)box(ak?0x713921:dark,0,.009,-l*(.415+i*.039),.1,.119,.012,g);
      box(ak?dark:gunmetal,0,-.109,-.129,.067,.192,.091,mag).rotation.x=ak?.32:.09;
      box(dark,0,-.008,.107,.097,.09,.153,g);
    }
    if(scoped(id)){
      for(const z of [-.08,-.29])box(dark,0,.083,z,.065,.097,.046,g);
      cyl(dark,0,.146,-.16,.055,.403,.075,g).rotation.x=PI/2;
      cyl(gunmetal,0,.204,-.16,.021,.043,.021,g);
      for(const z of [-.31,.025])cyl(gunmetal,0,.146,z,.075,.025,.075,g).rotation.x=PI/2;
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
  const fragile=freightYard(T,scene,k),lightShafts=skylights(T,scene);
  const units=Array.from({length:10},(_,i)=>runner(k,i<5?0:1));
  const models=weapons.slice(0,13).map(w=>firstPerson(v,w.id));
  const muzzle=v.group();
  v.rock('!#ffd172',0,0,0,.053,.073,.126,muzzle);
  const brass=v.group();
  v.cyl(0xd8a34a,0,0,0,.009,.041,.009,brass);
  let eject=0;
  const vapor=new T.Mesh(new T.IcosahedronGeometry(.04,1),new T.MeshBasicMaterial({
    color:0xc8d4d9,transparent:true,opacity:.22,depthWrite:false
  }));
  hands.add(vapor);
  const grenade=k.group(),burst=k.group();
  k.rock(0x395438,0,0,0,.139,.142,.14,grenade);
  k.rock('!#ffad3d',0,0,0,1.42,1.6,1.36,burst);
  const traces=Array.from({length:16},()=>{
    const g=k.group();k.box('!#ffcf78',0,0,0,.015,.015,1,g);g.visible=false;return g;
  });
  let index=0;
  k.finish();v.finish();
  const blood=droplets(T,scene);
  const chips=droplets(T,scene,true);
  const fog=k.group(),clouds=[fog];
  const mist=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0x96a3aa,transparent:true,depthWrite:false,side:T.DoubleSide}));
  for(let i=0;i<9;i++){
    const puff=mist.clone();
    puff.position.set(1.6*cos(2.4*i),i%3*.63,1.6*sin(2.4*i));
    puff.scale.setScalar(2.1);
    fog.add(puff);
  }
  // The static shadow atlas is drawn once. Moving objects don't leave ghosts.
  for(const {g} of units)g.traverse(o=>o.castShadow=false);
  for(const g of [...traces,grenade,burst])g.traverse(o=>o.castShadow=false);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.needsUpdate=true;
  function effect(type,b){
    if(type==='spawn')eject=0;
    if(type==='shot'&&!b.id&&b.gun!==6)eject=.26;
    if(type==='break'&&!reduced.matches)chips.splash(b);
    if(type==='impact'&&!reduced.matches)chips.splash(b);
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
    const a=m.view||m.me;
    lightShafts(dt,reduced.matches);
    for(const [p,g] of fragile)g.visible=!m.broken?.has(p);
    const smoke=m.smoke||[];
    while(clouds.length<smoke.length){
      const group=fog.clone(),material=mist.material.clone();
      for(const puff of group.children)puff.material=material;
      scene.add(group);clouds.push(group);
    }
    for(const [i,g] of clouds.entries()){
      const cloud=smoke[i];
      g.visible=!!cloud;
      if(cloud){
        g.position.set(cloud.x,cloud.y,cloud.z);
        g.children[0].material.opacity=.78*Math.min(1,cloud.life);
      }
    }
    chips.draw(dt);
    eject=Math.max(0,eject-dt);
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
      g.visible=b!==a;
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
    if(m.me.dead||a.zoom)return;
    const g=models[a.gun],w=weapons[a.gun];
    models.forEach(o=>o.visible=o===g);
    const motion=reduced.matches?0:1;
    const {drop,reach,rack,lower,tilt:swing}=handPose(a,!motion);
    const knife=motion*(a.gun===6?sin(PI*a.cool/w.interval):0);
    const {mag,bolt,support,tip}=g.userData;
    mag.position.set(-.065*drop,-.29*drop,.084*drop);
    mag.rotation.z=-.48*drop;
    support.position.set(.026*reach-.065*drop,-.063*reach-.26*drop,(.52*(tip||0)-.14)*reach+.084*drop);
    support.rotation.z=-.48*drop;
    bolt.position.z=motion*(.044*Math.min(1,a.kick*23)+.097*rack);
    const draw=motion*ease(a.draw/.21);
    const x=.224*Math.min(1,aspect);
    g.position.set(x-.112*knife,-.224-.044*Math.max(0,1-aspect)-lower-.15*draw-.059*swing,-.412+a.kick*.49-.12*knife);
    g.rotation.set(.04+a.kick-.18*swing-.32*draw,.154+.36*knife,-swing*.49,'YXZ');
    brass.visible=!!motion&&eject>0;
    const t=.26-eject;
    brass.position.set(x+.063+t*1.16,-.17+1.84*t-7.5*t*t,-.51+t*.36);
    brass.rotation.set(t*24,.5,t*36);
    muzzle.visible=!!a.flash&&!!motion&&!!tip&&a.gun!==9;
    vapor.visible=!!motion&&!!tip&&eject>0&&a.gun!==9;
    if(vapor.visible){
      vapor.position.set(0,.012+t*.48,-tip-t*.21).applyQuaternion(g.quaternion).add(g.position);
      vapor.scale.setScalar(.49+t*3);
      vapor.material.opacity=.26*eject;
    }
    if(muzzle.visible)muzzle.position.set(0,.01,-tip).applyQuaternion(g.quaternion).add(g.position);
    renderer.autoClear=false;
    try{renderer.clearDepth();renderer.render(hands,lens)}finally{renderer.autoClear=true}
  }
  // Render a side elevation once per model using the existing context.
  const icons=new Map();
  function preview(id){
    if(icons.has(id))return icons.get(id);
    const model=models[id],{mag,bolt,support,tip}=model.userData;
    models.forEach(o=>o.visible=o===model);
    brass.visible=muzzle.visible=vapor.visible=false;
    model.position.set(0,0,0);model.rotation.set(0,0,0);
    mag.position.set(0,0,0);mag.rotation.z=0;bolt.position.z=0;support.position.set(0,0,0);support.rotation.z=0;
    const width=Math.max(.77,(tip||0)+.32),center=.1-(tip||.22)*.5;
    const camera=new T.OrthographicCamera(-width/2,width/2,width/3,-width/3,.01,4);
    camera.position.set(2,.09,center);camera.lookAt(0,-.025,center);
    const canvas=document.createElement('canvas');
    canvas.width=144;canvas.height=96;
    const old=renderer.getViewport(new T.Vector4());
    const ratio=renderer.getPixelRatio();
    try{
      renderer.setViewport(0,0,144/ratio,96/ratio);
      hands.background=new T.Color(0x638298);
      renderer.render(hands,camera);
      canvas.getContext('2d').drawImage(renderer.domElement,0,renderer.domElement.height-96,144,96,0,0,144,96);
      icons.set(id,canvas);
    }finally{
      hands.background=null;
      renderer.setViewport(old);
    }
    return canvas;
  }
  return {effect,draw,preview,dispose(){release(hands);release(scene);renderer.renderLists.dispose();renderer.shadowMap.enabled=false}};
}
