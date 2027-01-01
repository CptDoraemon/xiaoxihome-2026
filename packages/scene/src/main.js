import {loadingArt} from './loading-art.js';
import {walker} from './contact.js';
import {footMotion,gaits} from './locomotion.js';
import {walkEntry,walkSpawn} from './walk-entry.js';
import {portal,travelSeconds} from './portal.js';
import {viewRange} from './view-range.js';
import {spatialResolve} from './resolve.js';
import {iceReflection} from './ice-reflection.js';
import {woods,aquariumSite,islandView,fallsRegion,inValley,field} from './regions.js';
import {chaseDistance,walkCamera,lakePitch,orbitFloor} from './camera.js';
import { battery, carScale, driveStep, insideCar, parkedArrival, vehicleExit } from './driving.js';
import { ferryConflict, flightBeacon } from './ferry.js';
import { studio,lake } from './studio.js';
import { explorer } from './explorer.js';
import { airliner } from './airliner.js';
import { neighbours } from './neighbours.js';
import { quality } from './quality.js';
import { towerCirculation, towerTravel } from './cn-tower.js';
import { circulation } from './circulation.js';
import { yorkLandings } from './york.js';
import { landings } from './city-hall.js';
import { lighting,solarClock,trackSun,shadowQuality } from './lighting.js';
import { world, places } from './world.js';
import { controls } from './ui.js';

const assetBase=document.currentScript?.src||new URL('/scene/',document.baseURI).href;
let active,failedLoader;
export function init(target,options={}){
  if(active) return active;
  const host=typeof target==='string'?document.getElementById(target):target;
  if(!options||typeof options!=='object')options={};
  if(!(host instanceof HTMLElement)) return Promise.reject(new Error('Missing scene container'));
  failedLoader?.remove();
  failedLoader=null;
  const abort=new AbortController();
  const root=document.createElement('div');
  root.className='isles';
  root.style.cssText='position:absolute;inset:0;overflow:hidden';
  if(options?.font===false)root.style.fontFamily='inherit';
  else if(typeof options?.font==='string'&&options.font)root.style.fontFamily=options.font;
  host.append(root);
  const loader=document.createElement('div');
  loader.className='scene-loader';
  loader.style.cssText='position:absolute;inset:0;z-index:3;display:grid;justify-items:center;align-content:end;gap:9px;padding-bottom:6vh;color:white;font:600 14px "DM Sans",sans-serif;text-shadow:0 1px 5px #142342;pointer-events:none';
  const orientation=host.clientWidth>host.clientHeight?'wide':'tall';
  const directWuhan=options.initialRegion==='wuhan'&&!!options.loadWuhan;
  const picture=(directWuhan&&options.wuhanArt?.(orientation==='tall'))||options.loader?.[orientation];
  if(typeof picture==='string'&&picture){
    const fallback=new URL('loader-'+orientation+'.webp',assetBase).href;
    let primary;
    try{primary=new URL(picture,document.baseURI).href}catch{primary=fallback}
    const backgrounds=[...new Set([primary,fallback])].map(src=>'center / cover url('+JSON.stringify(src)+')');
    loader.style.background=['linear-gradient(transparent 70%,#10163888)',...backgrounds,'linear-gradient(#37356e,#152839)'].join(',');
  }
  const status=document.createElement('span'),bar=document.createElement('progress');
  status.setAttribute('role','status');
  bar.setAttribute('aria-label',directWuhan?'Loading Wuhan':'Loading Toronto');
  bar.style.cssText='width:min(256px,60%);height:7px;accent-color:#ffd383';
  loader.append(status,bar);
  root.append(loader);
  function stage(label,value){
    status.textContent=label;
    bar.value=value;
  }
  stage('Loading the 3D engine…',.1);
  const slow=setTimeout(()=>stage('Still loading the 3D engine. If nothing appears, reload the page.',.1),12000);
  active=import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js')
    .then(async T=>{
      clearTimeout(slow);
      stage('Building the city…',.35);
      await new Promise(requestAnimationFrame);
      const handle=await start(T,root,options,stage,abort,directWuhan);
      stage('Ready',1);
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)loader.remove();
      else loader.animate([{opacity:1},{opacity:0}],{duration:650,fill:'forwards'}).onfinish=()=>loader.remove();
      return handle;
    }).catch(error=>{
      clearTimeout(slow);
      abort.abort();
      bar.hidden=true;
      loader.className='scene-error';
      loader.style.background='linear-gradient(transparent 65%,#101638cc)';
      status.setAttribute('role','alert');
      status.textContent=/WebGL context/i.test(error.message)
        ?'This browser cannot show 3D graphics (WebGL is off).'
        :'The 3D scene could not load here. Try reloading the page.';
      failedLoader=loader;
      host.append(loader);
      root.remove();
      active=null;
      throw error;
    });
  return active;
}

// Poll once per frame so mobile drivers can finish queued work while the
// loader remains responsive. Bound the wait if a driver stalls.
async function waitForDraws(gl){
  const fence=gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(!fence)return new Promise(requestAnimationFrame);
  const until=performance.now()+2000;
  try{
    gl.flush();
    do{
      await new Promise(requestAnimationFrame);
    }while(performance.now()<until&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED);
  }finally{gl.deleteSync(fence)}
}

async function start(T,root,options,stage,abort,directWuhan){
  const {sin,cos,hypot,PI}=Math;
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal:abort.signal});
  const canvas=document.createElement('canvas');
  const attributes={antialias:false,powerPreference:'high-performance',alpha:false};
  const context=canvas.getContext('webgl2',attributes)||canvas.getContext('webgl',attributes);
  if(!context)throw Error('WebGL context unavailable');
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.055,380);
  const sun=new T.DirectionalLight(0xffd19b,2.2),sky=new T.HemisphereLight(0xfff4f1,0xffcabb,1.5);
  sun.position.set(-42,65,32);
  const updateSun=trackSun(T,sun);
  scene.add(sky,sun,sun.target);
  scene.background=new T.Color();
  scene.fog=new T.Fog(0xffcba2,120,310);
  const map=world(T,scene,!!options.loadWuhan),player=map.player.body,p=player.position;
  const life=neighbours(T,scene),absent=new T.Vector3(Infinity,Infinity,Infinity);
  const {park,game,aquarium,tram,airport,ferry,helicopter}=map;
  let aircraft=map.plane;
  const onTour=()=>aircraft===helicopter.v;
  const stops={'Hot dog stand':[-26,21.5,0],'Ice cream truck':[20.43,-3.56,-.27],'Fountain bench':[-20.8,-7.37,Math.PI/2],'Island bench':[2.18,53,-Math.PI/2],...map.falls.destinations,'Cave station':fallsRegion.point(-143.32,-25.5,PI),...park.destinations,...aquarium.destinations,...tram.destinations,...airport.destinations,...ferry.destinations,...map.forest.destinations};
  let spectator=null,ferrySeat=null,lookout=null;
  const inPark=(x,z)=>hypot(x-park.home[0],z-15)<6.9;
  const enclosed=(x,z)=>map.forest.indoors(x,z)||inPark(x,z)||aquarium.indoors(x,z)||airport.indoors(x,z);
  const city=circulation(map.city,p),tower=towerCirculation(map.tower,p);
  // Isolate the closed cabin while it passes through the podium floor.
  // The world stays live and the passenger follows its actual elevation.
  map.city.cabin.traverse(o=>o.layers.set(1));
  sky.layers.enable(1);
  sun.layers.enable(1);
  const fill=new T.PointLight(0xffda9c,0,10,1.5);
  fill.layers.enable(1);
  scene.add(fill);
  stage('Preparing textures…',.58);
  await new Promise(requestAnimationFrame);
  const renderer=new T.WebGLRenderer({...attributes,canvas,context});
  // Keep shadow, scene and resolve counters together until the next frame.
  renderer.info.autoReset=false;

  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','Toronto islands. Drag to orbit, G to walk, E to interact.');
  // The standalone loader can be transparent. Never show preparation views.
  canvas.style.visibility='hidden';
  root.append(canvas);
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const reflection=iceReflection(T,scene,map.ice,player,sky,sun);
  const target=new T.WebGLRenderTarget(1,1);
  const resolve=spatialResolve(T,target);
  const advanceSun=solarClock(T);
  const atmosphere=lighting(T,scene,sun,sky,map.water,advanceSun);
  let mode='orbit',yaw=0,pitch=.57,distance=97,spin=false,cockpit=false;
  let clock=0,waterClock=0,last=0,frame,paused=false,disposed=false,height=0,velocity=0;
  const walking=footMotion();
  const pedestrian=walker(p,(x,z)=>{
    const h=surface(x,z);
    return h!==null&&inPark(x,z)&&Math.abs(h-p.y+height)>=.56?null:h;
  });
  let action=null,riding=null,hover=false,clicked=false,full=false;
  let frames=0,elapsed=0,res,shadow,adaptive,triangles=0;
  let speed=0,steering=0;
  const hero=root.closest(".hero");
  const focus=new T.Vector3(),keys=new Set(),pointers=new Map();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const walkingLens=walkCamera(map,city,tower);
  let free=false,transfer=null,followTram=false,driverClose=false;
  const transferEffect=portal(T,scene);
  let controller;
  let wuhan=null,journey=null,pc=null;
  const art=loadingArt(options.loadWuhan&&options.wuhanArt,abort.signal);
  function warmArt(){
    if(!starting&&!paused&&!wuhan&&!journey)art.idle(camera.aspect<1);
  }
  const ui=controls(root,options,on,{
    forest:map.forest,airport,falls:map.falls,clear,
    pause:()=>{
      if(!controller)return;
      const toggle=hero?.querySelector('[data-scene-pause]');
      if(toggle)toggle.click();
      else if(paused)controller.resume();
      else controller.pause();
    },
    stops,leave:()=>onTour()?changeMode('walk'):leaveGame(),mode:selectMode,view,switchCity,travel:beginTravel,interact,configure,jump,
    free:()=>{
      if(transfer||journey||wuhan)return;
      if(free) view('Overview');
      else{if(mode!=='walk')changeMode('walk');travel('City Hall');free=true}
      ui.setPanel(false);
    },
    jumpPad:down=>{
      if(!down){keys.delete('TouchBrake');keys.delete('TouchJump');return}
      if(riding?.drive)keys.add('TouchBrake');
      else jump('TouchJump');
    },
    reverse:down=>down&&riding?.drive?keys.add('TouchReverse'):keys.delete('TouchReverse'),
    move:down=>down?keys.add('KeyW'):keys.delete('KeyW'),
    cockpit:toggleCockpit,
    full:async ()=>{
      if(full){leaveFull();return}
      try{await root.requestFullscreen()}catch{
        root.style.position='fixed';
        root.classList.add('full');
        reportFull(true);
      }
    }
  });
  function reportFull(v){
    if(full!==v){full=v;ui.setFullscreen(v);if(typeof options.onFullscreenChange==='function'){
        try{options.onFullscreenChange(v)}catch(error){setTimeout(()=>{throw error})}
      }}
  }
  on(document,'fullscreenchange',()=>reportFull(document.fullscreenElement===root));
  function leaveFull(){
    if(document.fullscreenElement===root) document.exitFullscreen().catch(()=>{});
    root.classList.remove('full');
    root.style.position='absolute';
    reportFull(false);
  }
  function resize(){
    const w=root.clientWidth||1,h=root.clientHeight||1;
    const changed=camera.aspect!==w/h;
    const rotated=(camera.aspect<1)!==(w/h<1);
    camera.aspect=w/h;
    if(rotated)warmArt();
    if(changed&&mode==='orbit'&&ui.views.value==='Hiking Island'&&!orbitMove)islandFrame();
    camera.updateProjectionMatrix();
    const still=paused&&reduced.matches&&ui.settings.res==='Auto';
    const native=Math.min(devicePixelRatio,2),ratio=native*[.25,.5,1][still?2:res];
    const output=ui.settings.fsr==='On'?native:ratio;
    renderer.setSize(Math.floor(w*output),Math.floor(h*output),false);
    target.setSize(Math.max(1,Math.floor(w*ratio)),Math.max(1,Math.floor(h*ratio)));
    map.water.bufferHeight.value=target.height;
    resolve.resize(canvas.width,canvas.height);
    renderer.shadowMap.needsUpdate=true;
    if(paused&&!disposed&&!lost&&!pc) draw();
  }
  function configure(reset=true){
    const {shadows,res:resolution,aa,stats}=ui.settings;
    if(reset)adaptive=quality(resolution,shadows);
    const previous=shadow;
    [res,shadow]=adaptive.current;
    ui.stats.hidden=stats==='Off';
    if(previous!==shadow){
      renderer.shadowMap.enabled=shadow>0;
      shadowQuality(sun,shadow);
    }
    const samples=aa==='On'?Math.min(4,renderer.capabilities.maxSamples):0;
    if(target.samples!==samples){target.samples=samples;target.dispose()}
    resize();
  }
  function centreFlightView(){
    yaw=0;
    pitch=cockpit?(onTour()?0:.09):.29;
  }
  function toggleCockpit(){
    if(wuhan?.travel.locked){wuhan.travel.switchView();return}
    if(mode!=='fly')return;
    cockpit=!cockpit;
    ui.cockpit(cockpit);
    centreFlightView();
  }
  const charge=battery(map.chargers);
  let chargeView=0;
  const parkingBay=map.car.position.clone();
  const onRails=()=>riding?.v===map.car&&tram.blocksTrack(map.car.position.x,map.car.position.z);
  function leaveVehicle(){
    chargeView=0;
    if(riding?.boat){
      const {v,berth,heading}=riding;
      v.position.y=berth.y;
      v.rotation.set(0,v.rotation.y,0);
      player.rotation.set(0,player.rotation.y,0);
      if(ferryConflict(v.position.x,v.position.z,v.rotation.y)){
        v.position.copy(berth);
        v.rotation.y=heading;
      }
    }else if(onRails()){
      map.car.position.copy(parkingBay);
      map.car.rotation.set(0,PI,0);
    }
    riding=null;
  }
  let orbitMove=null,portraitSetback=0,cabinFrame=false;
  let arrival=null;
  // Only a deliberate Walk selection flies in. Streetcar boarding and
  // developer flight also use walk physics, but have their own cameras.
  function selectMode(next,focusCanvas=true,force=false){
    if(journey)return;
    if(wuhan){
      if(mode==='walk'&&!force)view('Overview');
      else{
        enterWuhan();
        if(arrival)arrival.shot=wuhan.orbitEntry(camera,focus);
      }
      return;
    }
    const enter=next==='walk'&&mode!=='fly'&&(mode!=='walk'||force);
    const shot=enter&&!reduced.matches?walkEntry(T,camera,focus,scene.fog,clock):null;
    changeMode(next,focusCanvas,force);
    if(enter)life.gather();
    arrival=shot;
  }
  function changeMode(next,focusCanvas=true,force=false){
    arrival=null;
    finishTravel();
    cabinFrame=false;
    orbitMove=null;
    portraitSetback=0;
    leaveGame();
    park.reset();
    tram.clear();
    speed=steering=height=velocity=0;
    clearMovement();
    map.player.reset();
    city.clear();
    tower.clear();
    walkingLens.reset();
    free=driverClose=false;
    const landing=mode!=='fly'?'City Hall':onTour()?'Helipad':
      aircraft===map.plane?'Airstrip return':'Departure lounge';
    mode=!force&&mode===next?'orbit':next;
    followTram=spin=cockpit=false;
    aircraft.userData.exterior.visible=true;
    if(aircraft.userData.cockpit)aircraft.userData.cockpit.visible=false;
    if(onTour())helicopter.reset();
    aircraft=map.plane;
    leaveVehicle();
    endLookout();
    ferrySeat=action=null;
    yaw=0;pitch=mode==='orbit'?.62:.28;
    distance=mode==='orbit'?119:mode==='walk'?5:8;
    ui.cockpit(false);
    focus.set(0,2,0);
    ui.hint.textContent='';
    ui.update(mode);
    if(mode==='walk')travel(landing);
    if(focusCanvas)canvas.focus({preventScroll:true});
  }
  function islandFrame(){
    const frame=islandView(camera.aspect);
    yaw=frame.yaw;pitch=frame.pitch;distance=frame.distance;
    focus.set(...frame.focus);
    portraitSetback=frame.portraitSetback;
  }
  function view(name,instant=false){
    if(journey)return;
    if(wuhan){
      arrival=null;
      if(transfer){wuhan.flightPose(0,0);finishTravel()}
      clearMovement();
      mode='orbit';
      ui.update(mode);
      ui.hint.textContent='';
      ui.views.value=name;
      const [x,z]=wuhan.places[name]||[0,0];
      const overview=name==='Overview';
      focus.set(x,overview?0:wuhan.elevation(x,z)+2,z);
      yaw=0;pitch=overview?PI/2:.94;distance=overview?wuhan.overview:name===wuhan.bridge?67:32;
      if(name===wuhan.bridge)pitch=.38;
      if(name.startsWith('W05A ')){
        const {x,z,floor,rise,yaw:angle}=wuhan.suite;
        focus.set(x,(floor+rise+wuhan.elevation(x,z))/2,z);
        yaw=angle-PI+.56;pitch=.24;distance=34;
      }
      if(name==='铁门关'){focus.set(-63.41,1.8,50);yaw=2.85;pitch=.31;distance=20}
      if(name==='汉阳转盘'){focus.set(-91,1.6,59.92);yaw=-.6;pitch=.97;distance=29}
      if(name==='唐人网吧'){pitch=.16;distance=10;focus.z+=.85}
      if(name==='磨山瀑布'){focus.set(122.6,-1.55,38.2);yaw=1.07;pitch=.43;distance=21}
      if(name==='磨山索道'){focus.set(103,8.9,20);yaw=1.13;pitch=.38;distance=44}
      if(name==='晴川桥'){yaw=1.21;pitch=.45;distance=28}
      if(name===wuhan.airportLink){yaw=-.72;pitch=1.21;distance=26}
      return;
    }
    const from=!instant&&mode==='orbit'&&!reduced.matches&&!followTram&&name!=='TTC loop'
      ?{point:focus.clone(),yaw,pitch,distance,portraitSetback}:null;
    changeMode('orbit',!instant);
    ui.views.value=name;
    cabinFrame=name==='Cabin';
    spin=name==='Spin';
    followTram=name==='TTC loop';
    if(followTram){yaw=1.81;pitch=.39;distance=14.4}
    if(places[name]){
      const [x,z]=places[name];
      focus.set(x,4,z-3);
      distance=32;
      if(name==='City Hall'){yaw=.32;pitch=.54;focus.set(-16,3.45,17.8);distance=38}
      if(name==='Rogers Centre'){yaw=PI+.21;pitch=.75;focus.set(16,1.38,15);distance=33}
      if(name==='Centre Island'){yaw=.07;pitch=.65;focus.set(0,1.4,55);distance=37}
      if(name==='Cabin'){yaw=PI/2-.12;pitch=.21;focus.set(9+woods.dx,2.03,-63+woods.dz);distance=22}
      if(name==='Airport'){yaw=.08;pitch=.79;focus.set(-54+field.dx,1.12,-42+field.dz);distance=32}
      if(name==='Aquarium'){yaw=-.33; pitch=.47;focus.set(places.Aquarium[0],2.31,15+aquariumSite.dz);distance=20}
      if(name==='Equinox'){yaw=-.43;pitch=.84;focus.set(0,2,0);distance=26}
      if(name==='GO Station'){yaw=.75;pitch=.57;focus.set(-50,.25,14);distance=32}
      if(name==='Niagara'){yaw=PI;pitch=.19;focus.set(-216+fallsRegion.dx,8,fallsRegion.dz+23);distance=81}
      if(name==='York University'){yaw=.26;pitch=.58;focus.set(-16,3.2,-17);distance=33}
      if(name==='CN Tower'){yaw=.32;pitch=.14;focus.set(16,20,-16);distance=64}
    }
    portraitSetback=(name==='Airport'||name==='Centre Island') ? .15 : 0;
    if(name==='CN Tower')portraitSetback=-.37;
    if(name==='Lake skyline'){
      focus.set(0,19,0);
      yaw=2.02;pitch=-.25;distance=82;portraitSetback=-.34;
    }
    if(name==='Hiking Island')islandFrame();
    if(from){
      const arc=Math.min(110,from.point.distanceTo(focus)*.65);
      const turn=Math.atan2(sin(yaw-from.yaw),cos(yaw-from.yaw));
      orbitMove={from,arc,turn,start:clock,to:focus.clone(),pitch,distance,portraitSetback};
    }
  }
  function animateView(){
    if(!orbitMove)return;
    const {from,to,arc,start,turn,pitch:tilt,distance:range}=orbitMove;
    const blend=reduced.matches?1:T.MathUtils.smoothstep(clock-start,0,1.4);
    focus.lerpVectors(from.point,to,blend);
    focus.y+=arc*sin(PI*blend);
    portraitSetback=from.portraitSetback+(orbitMove.portraitSetback-from.portraitSetback)*blend;
    distance=from.distance+(range-from.distance)*blend;
    yaw=from.yaw+turn*blend;
    pitch=from.pitch+(tilt-from.pitch)*blend;
    if(blend===1)orbitMove=null;
  }
  // Only the visitor's Travel choice runs the effect. Internal mode changes
  // and the reduced-motion path place the visitor immediately.
  function beginTravel(name){
    if(mode!=='walk'||ui.dest.disabled||journey||transfer||city.moving||tower.moving||tram.aboard)return;
    if(wuhan){
      if(reduced.matches||wuhan.travel.locked){enterWuhan(name);return}
      arrival=null;
      clear();
      transfer={name,elapsed:0,arrived:false};
      ui.dest.disabled=true;
      root.classList.add('travelling');
      canvas.focus({preventScroll:true});
      return;
    }
    if(name==='Wuhan'&&options.loadWuhan){depart('shortcut');return}
    arrival=null;
    if(reduced.matches){travel(name);return}
    transfer={name,start:clock,arrived:false};
    clearMovement();
    action=null;
    ui.dest.disabled=true;
    ui.interact.hidden=true;
    ui.hint.textContent='Travelling to '+name;
    root.classList.add('travelling');
    canvas.focus({preventScroll:true});
  }
  function finishTravel(){
    if(!transfer)return;
    transfer=null;
    clearMovement();
    map.player.shift();
    ui.dest.disabled=false;
    root.classList.remove('travelling');
    root.style.removeProperty('--light');
    root.style.removeProperty('--wave');
    transferEffect.root.visible=false;
  }
  function advanceTravel(){
    if(!transfer)return;
    const progress=reduced.matches?1:clamp((clock-transfer.start)/travelSeconds,0,1);
    if(!transfer.arrived&&progress>=.5){
      transfer.arrived=true;
      transfer.step=null;
      travel(transfer.name);
    }
    if(progress>=1){finishTravel();return}
    // A brief flash covers the camera cut between the two gateways.
    const flash=Math.exp(-(((progress-.5)/.035)**2));
    root.style.setProperty('--light',String(.85*flash));
    root.style.setProperty('--wave',(1-flash)*68+'%');
    transfer.stride=0;
    if(!riding&&!ferrySeat&&!spectator&&!game.active&&!lookout){
      const {x,z,turn,visible}=transferEffect.update(p,player.rotation.y,progress);
      // Feed the walk's distance to the gait so the feet keep pace.
      if(transfer.step)transfer.stride=Math.hypot(x-transfer.step[0],z-transfer.step[1]);
      transfer.step=[x,z];
      map.player.shift(x,z,turn,visible);
    }
  }
  function travel(name){
    leaveGame();
    park.reset();
    tram.clear();
    speed=steering=height=velocity=0;
    clearMovement();
    map.player.reset();
    city.clear();
    tower.clear();
    walkingLens.reset();
    free=driverClose=false;
    ui.reverse.hidden=true;
    ui.dest.disabled=false;
    ui.hint.setAttribute('aria-live','polite');
    const [x,z]=stops[name]||places[name]||[0,0];
    leaveVehicle();
    endLookout();
    ferrySeat=action=null;
    height=velocity=0;
    p.set(x,map.falls.destinations[name]?.[3]??map.ground(x,z)??0,z);
    if(!landings[name]&&!towerTravel.includes(name)&&!yorkLandings[name])parkedArrival(map,p);
    const cityYaw=landings[name]?city.teleport(name):null;
    const towerYaw=towerTravel.includes(name)?tower.teleport(name):null;
    const yorkStop=yorkLandings[name];
    if(yorkStop)p.set(...yorkStop.slice(0,3));
    const inYork=!!yorkStop&&map.york.indoors(p.x,p.z);
    yaw=stops[name]?.[2]??cityYaw??towerYaw??yorkStop?.[3]??(name==='Niagara'?PI/2:0);
    pitch=name==='Vari Hall lobby'?-.22:city.active||tower.active||inYork?.085:.24;
    if(stops[name])pitch=inPark(x,z)?.22:name==='Koi garden'?.35:-.045;
    if(ferry.hint(p)||name==='Island airstrip')pitch=.1;
    if(name==='Hiking Island'){yaw=PI/2;pitch=.04}
    if(name==='Cabin'){yaw=-PI/2;pitch=-.04}
    if(name==='Pine ridge')pitch=.14;
    if(name==='Deer meadow')pitch=.16;
    if(name==='Forest trail')pitch=.17;
    if(name==='Mist walk')pitch=.08;
    if(name==='Falls overlook')pitch=.27;
    if(name==='Suspension bridge'){yaw=-1.59;pitch=.13}
    if(name==='Mountain lookout')pitch=.21;
    if(name==='Campfire')pitch=.056;
    if(name==='Hot dog stand')pitch=.09;
    if(name==='CN Tower')pitch=-.12;
    if(name==='York University')pitch=-.105;
    if(name==='East roof'||name==='West roof')pitch=.24;
    if(name==='York west rooftop'||name==='York east rooftop'){yaw=PI;pitch=.24}
    if(name==='SkyPod')pitch=.68;
    if(name==='Centre Pod')pitch=.48;
    if(name==='CN Tower patio'){yaw=2.95;pitch=.29}
    if(name==='Council terrace')pitch=.26;
    if(name==='City Hall'){yaw=walkSpawn.yaw;pitch=walkSpawn.pitch}
    if(name==='GO Station'){yaw=PI;pitch=.05}
    if(name==='Niagara'){yaw=2.46;pitch=.21}
    if(name==='Helipad')pitch=.16;
    if(name==='Airstrip return')pitch=.26;
    if(name==='Lumi summit')pitch=.34;
    if(name==='Lulu lookout')pitch=.06;
    if(name==='Airport'){
      pitch=.09;
      if(airport.beacon)pitch=.16;
    }
    if(name.startsWith('TTC · ')||name==='Departure lounge')pitch=.1;
    player.rotation.y=yaw+PI;
    distance=name==='Airport'&&airport.beacon?2.6:name==='Deer meadow'?3:5;
    canvas.focus({preventScroll:true});
  }
  function canJump(){
    if(wuhan)return !wuhan.travel.locked&&!wuhan.travel.mounted&&mode==='walk'&&!journey&&!transfer;
    return mode==='walk'&&!transfer&&!free&&!riding&&!city.active&&!tower.active&&
      !inValley(p.x,p.z)&&!enclosed(p.x,p.z)&&!map.york.indoors(p.x,p.z);
  }
  function jump(source){
    arrival=null;
    if(transfer||paused||lost)return;
    if(game.active||spectator||tram.aboard||ferrySeat||lookout){interact();return}
    if(wuhan?.travel.locked){wuhan.travel.switchView();return}
    if(!canJump())return;
    if(source)keys.add(source);
    if(!height)velocity=5.15;
  }
  function endLookout(){
    ui.dest.disabled=false;
    if(!lookout)return;
    [yaw,pitch]=lookout.previous;
    lookout=action=null;
    root.classList.remove('scope');
    ui.pad('Jump');
    ui.action('Interact');
  }
  function useLookout(spot){
    lookout={...spot,previous:[yaw,pitch]};
    yaw=spot.yaw;pitch=spot.pitch;
    clearMovement();
    root.classList.toggle('scope',!!spot.fov&&!spot.panorama);
    ui.dest.disabled=!!(spot.fov||spot.rest);
    canvas.focus({preventScroll:true});
  }
  function interact(){
    walking.stop();
    arrival=null;
    if(paused||lost||transfer||journey)return;
    if(wuhan){
      if(mode==='walk'&&!height){
        if(wuhan.travel.action()){
          clearMovement();
          const metro=wuhan.travel.subway,inside=metro.active;
          const facing=wuhan.travel.interact(reduced.matches);
          if(!reduced.matches&&inside!==metro.active){
            if(metro.active)metro.descend();
            canvas.animate([{opacity:0,transform:'translateY('+(inside?9:-9)+'px)'},{opacity:1,transform:'translateY(0)'}],{duration:405,easing:'ease-out'});
          }
          if(Number.isFinite(facing)){yaw=facing;pitch=.09}
        }else if(wuhan.atGate())depart();
        else if(wuhan.pavilion.action()){
          clearMovement();
          const vista=wuhan.pavilion.interact();
          yaw=vista.yaw;
          pitch=vista.pitch;
        }
        else if(wuhan.ridge.action()){
          clearMovement();
          wuhan.ridge.interact();
          yaw=1.326;
          pitch=.17;
        }
        else if(wuhan.boardwalk.action()){
          clearMovement();
          wuhan.boardwalk.interact();
          yaw=.19;
          pitch=.081;
        }
        else if(wuhan.trailhead.action())wuhan.trailhead.interact();
        else if(wuhan.suite.action()){
          clearMovement();
          yaw=wuhan.suite.interact(reduced.matches);
          pitch=.16;
          height=velocity=0;
        }
        else if(wuhan.flatVisit.action()){
          const facing=wuhan.flatVisit.interact(reduced.matches);
          if(facing!==undefined){
            clearMovement();
            yaw=facing;
            pitch=.16;
            height=velocity=0;
          }
        }
        else if(wuhan.court.action()){
          clearMovement();
          wuhan.court.interact();
        }
        else if(wuhan.school.action())wuhan.school.toggle();
        else if(wuhan.hall.cinema.action()){
          clearMovement();
          const facing=wuhan.hall.cinema.interact();
          if(facing!==undefined){yaw=facing;pitch=.16}
        }
        else if(wuhan.hall.records.action())wuhan.hall.records.interact();
        else if(wuhan.market.action()){
          const login=wuhan.market.action()==='上机';
          wuhan.market.interact();
          if(login)useComputer();
        }
        else if(wuhan.snacks.action())wuhan.snacks.interact();
        else if(wuhan.quay.action())wuhan.quay.interact();
        else if(wuhan.hankou.action())wuhan.hankou.interact();
        else if(wuhan.store.action())wuhan.store.interact();
        else if(wuhan.diner.action())wuhan.diner.interact();
        else if(wuhan.rice.action())wuhan.rice.interact();
        else if(wuhan.meal.action())wuhan.meal.interact();
        else if(wuhan.tower.action()){
          yaw=wuhan.tower.visit(camera.aspect);
          pitch=wuhan.tower.active?wuhan.tower.pitch:.16;
          distance=5;
        }
      }
      return;
    }
    if(mode==='fly'&&!onTour()){changeMode('walk');return}
    if(mode!=='walk')return;
    // A boarding prompt can disappear as soon as the vehicle moves.
    // Keep the next keyboard command in the scene when its button hides.
    canvas.focus({preventScroll:true});
    if(lookout){endLookout();return}
    if(ferrySeat){
      ferrySeat.stand();
      ferrySeat=action=null;
      return;
    }
    if(tram.aboard){
      const exit=tram.exit(p);
      if(exit!==null){
        ui.dest.disabled=false;
        yaw=exit;pitch=.12;
        height=velocity=0;
        clearMovement();
        action=null;
      }
      return;
    }
    if(game.active){if(game.done)leaveGame();else game.swing();return}
    if(spectator){leaveGame();return}
    if(free||city.moving||tower.moving)return;
    if(riding?.drive){
      const stop=vehicleExit(map,riding,speed);
      if(!stop)return;
      if(stop.returnToMarina){
        riding.v.position.copy(riding.berth);
        riding.v.rotation.y=riding.heading;
        travel('Marina');
        return;
      }
      p.set(...stop.point);
      leaveVehicle();
    }else if(riding?.go){
      if(!riding.go.ready)return;
      const exit=map.actions.find(a=>a.go===riding.go&&a.available(...a.points[0]));
      p.set(...exit.landing);
      riding=null;
      yaw=PI;pitch=.08;
    }else if(riding){
      const stop=riding.points.find(([x,z])=>hypot(x-p.x,z-p.z)<2);
      if(!stop)return;
      p.set(...(riding.returnTo||[stop[0],0,stop[1]]));
      riding=null;
      pitch=.24;
      yaw=0;
    }else if(action?.run) action.run();
    else if(action){
      riding=action;
      speed=steering=height=velocity=0;
      if(action.drive){
        yaw=action.v.rotation.y+PI;
        pitch=action.boat?.24:.33;
      }
      else{yaw=0;pitch=action.go?.115:.07}
    }
  }
  map.actions.push({points:[stops.Helipad.slice(0,2)],label:'Board Falls tour',
    available:()=>Math.abs(p.y-stops.Helipad[3])<.25&&!height,
    run(){
      changeMode('fly');
      aircraft=helicopter.v;
      distance=11;
      ui.leave.hidden=false;
      toggleCockpit();
    }});
  map.actions.push({points:[[map.tour.beacon.position.x,map.tour.beacon.position.z]],
    available:(x,z)=>hypot(x-map.tour.beacon.position.x,z-map.tour.beacon.position.z)<1.28,
    label:'Join city tour',run:()=>changeMode('fly')});
  if(airport.beacon)map.actions.push({points:[airport.gate],label:'Interact',
    available:(x,z)=>!height&&airport.indoors(x,z)&&hypot(x-airport.gate[0],z-airport.gate[1])<.98,run:depart});
  else map.actions.push({points:[airport.gate],label:'Board departing jet',available:(x,z)=>airport.boarding&&airport.indoors(x,z),run(){
    changeMode('fly');
    aircraft=airport.plane;
    distance=13;
  }});
  function leaveGame(){
    if(spectator){
      p.copy(spectator);
      spectator=null;
      yaw=0;pitch=.21;
    }
    if(game.active){
      game.reset();
      pitch=.23;yaw=0;
    }
    ui.leave.hidden=ui.timing.hidden=true;
    ui.action('Interact');
    action=null;
  }
  function ballparkAction(){
    const {x,z}=p;
    if(!inPark(x,z))return null;
    if(Math.abs(x-park.home[0])<.96&&z>19.65)
      return {label:park.openingTarget?'Close roof':'Open roof',run:()=>park.toggle(reduced.matches)};
    if(!park.field(x,z))return null;
    if(hypot(x-park.home[0],z-park.home[1])<1.04)
      return {label:'Bat · 5 pitches',run(){
        park.open(reduced.matches);
        game.start();
        ui.timing.hidden=ui.leave.hidden=false;
        canvas.focus({preventScroll:true});
      }};
    return {label:'Watch from stands',run(){
      spectator=p.clone();
      const [a,b,face]=park.seat;
      p.set(a,map.ground(a,b),b);
      yaw=face;pitch=.27;
      park.open(reduced.matches);
    }};
  }
  function district({x,z}){
    if(inValley(x,z))return 'Niagara Falls';
    if(x<-410)return 'Cave station';
    if(hypot(x-places.Airport[0],z-places.Airport[1])<20)return airport.beacon?'Pearson International Airport':'Airport';
    if(x<-52&&z>0)return 'Lake tunnel';
    if(x<-39&&z>0)return 'Mimico';
    if(hypot(x-woods.dx,z-woods.dz+60)<20)return 'Hiking Island';
    if(z>=39)return ferry.hint(p)?.startsWith('On the ferry')?'Ferry':'Centre Island';
    if(Math.max(Math.abs(x),Math.abs(z))>30)return 'Waterfront';
    if(Math.abs(x)<7&&Math.abs(z)<8)return 'Equinox';
    if(x<0)return z<0?'York University':'City Hall';
    return z<0?'CN Tower':x<15?'Aquarium':'Rogers Centre';
  }
  function surface(x,z){
    if(city.active)return city.surface(x,z);
    const towerFloor=tower.walkSurface(x,z);
    if(towerFloor!==undefined)return towerFloor;
    if(p.y<1.5&&p.y>-.5&&map.rink.blocks(p,x,z))return null;
    if(insideCar(map.car,x,z)&&!insideCar(map.car,p.x,p.z))return null;
    if(map.traffic.occupied(x,z,.24)&&!map.traffic.occupied(p.x,p.z,.24))return null;
    if(inValley(x,z))return map.falls.surface(x,z,p.y-height);
    if(map.tour.occupied(x,z)&&!map.tour.occupied(p.x,p.z))return null;
    if(airport.occupied(x,z)&&!airport.occupied(p.x,p.z))return null;
    if(tram.occupied(x,z)&&!tram.occupied(p.x,p.z))return null;
    if(game.occupied(x,z)&&!game.occupied(p.x,p.z))return null;
    const campus=map.york.surface(x,z,p.y-height);
    return campus===undefined?map.ground(x,z):campus;
  }
  function walk(dt){
    if(lookout){
      if(['KeyW','KeyA','KeyS','KeyD'].some(k=>keys.has(k))||(!lookout.fov&&(keys.has('ArrowUp')||keys.has('ArrowDown'))))endLookout();
      else{
        const spot=lookout;
        const limit=spot.fov&&!spot.panorama?.44:1.4;
        if(spot.rest){yaw=spot.yaw;pitch=spot.pitch}
        else{
          yaw=clamp(yaw+(Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight')))*dt*(spot.fov?.35:1.4),spot.yaw-limit,spot.yaw+limit);
          pitch=clamp(pitch+(Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp')))*dt*.35,-.53,.53);
        }
        focus.set(...spot.eye);
        if(spot.rest&&!reduced.matches)focus.y+=.008*sin(clock*1.7);
        ui.interact.hidden=false;
        ui.pad('Stand');ui.action(spot.fov?'Step back':'Stand');
        const message=spot.fov?'Drag to aim · Scroll or pinch to zoom':'E · Stand';
        if(ui.hint.textContent!==message)ui.hint.textContent=message;
        return;
      }
    }
    if(ferrySeat){
      if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].some(k=>keys.has(k)))interact();
      else{
        yaw+=(Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight')))*2*dt;
        ferrySeat.sit();
        focus.copy(p);focus.y+=.56;
        ui.interact.hidden=false;
        ui.pad('Stand');ui.action('Stand');
        const label='E · Stand · '+ferry.hint(p);
        if(ui.hint.textContent!==label)ui.hint.textContent=label;
        return;
      }
    }
    if(tram.aboard){
      ui.dest.disabled=true;
      yaw+=(Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight')))*2*dt;
      if(tram.ready&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].some(k=>keys.has(k))){
        interact();
      }else{
        tram.eye(p);
        focus.copy(p);
        player.visible=false;
        ui.interact.hidden=!tram.ready;
        ui.action('Exit streetcar');
        ui.pad('Exit');
        if(ui.hint.textContent!==tram.label)ui.hint.textContent=tram.label;
        return;
      }
    }
    if(spectator&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].some(k=>keys.has(k)))leaveGame();
    if(game.active||spectator){
      ui.interact.hidden=false;
      ui.action(spectator?'Stand':game.done?'Finish':'Swing');
      ui.pad('Swing');
      const label=spectator?'E · Return to field':game.label;
      if(ui.hint.textContent!==label)ui.hint.textContent=label;
      ui.marker.style.left=game.progress*100+'%';
      ui.timing.hidden=!game.active||game.done;
      if(spectator){
        focus.copy(p);focus.y+=.72;
      }else{
        focus.set(park.home[0],.98,18.72);
        yaw=0;pitch=.19;
      }
      return;
    }
    const startX=p.x,startZ=p.z;
    const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
    if(!riding?.drive)yaw+=axis('ArrowLeft','ArrowRight')*2*dt;
    let dx=axis('KeyD','KeyA'),dz=axis('KeyS','KeyW')+axis('ArrowDown','ArrowUp');
    if(riding?.drive&&keys.has('TouchReverse'))dz=1;
    const platform=tram.wait(p);
    if(free){
      const amount=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?42:14)/Math.max(1,hypot(dx,dz));
      p.x+=amount*(dx*cos(yaw)+dz*cos(pitch)*sin(yaw));
      p.z+=amount*(dz*cos(pitch)*cos(yaw)-dx*sin(yaw));
      p.y+=amount*(dz*sin(pitch)+Number(keys.has('Space')));
      player.visible=false;
      focus.copy(p);
      ui.hint.textContent='Free flight · Esc to exit';
      return;
    }else if(city.moving||tower.moving){
      [yaw,pitch]=(city.moving?city:tower).advance(dt,reduced.matches);
      height=velocity=0;
    }else if(riding?.drive){
      const {v,boat}=riding;
      const previous=v.rotation.y,oldX=v.position.x,oldZ=v.position.z;
      const brake=keys.has('Space')||keys.has('TouchBrake');
      speed=driveStep(map,riding,speed,dt,{
        throttle:-dz,steer:-dx+axis('ArrowLeft','ArrowRight')+steering,
        brake,limit:boat||charge.range>0?Infinity:1
      });
      if(!boat){
        const travel=hypot(v.position.x-oldX,v.position.z-oldZ);
        charge.update(v.position,travel,dt);
        map.updateCar(speed<0?-travel:travel,brake,charge.station,reduced.matches?0:clock);
        chargeView=reduced.matches?Number(!!charge.station):
          T.MathUtils.clamp(chargeView+(charge.station?1:-1)*dt*2.5,0,1);
      }
      yaw+=v.rotation.y-previous;
      player.visible=!!boat;
      if(boat){
        const motion=reduced.matches?0:clamp(Math.abs(speed)/7,0,1);
        const bank=-.14*motion*clamp((v.rotation.y-previous)/Math.max(.001,2*dt),-1,1);
        v.rotation.order='YXZ';
        v.rotation.z+=(bank-v.rotation.z)*(1-Math.exp(-6*dt));
        v.position.y=riding.berth.y+.022*motion*sin(clock*3.7);
        p.set(0,riding.seatHeight,0).applyQuaternion(v.quaternion).add(v.position);
        player.quaternion.copy(v.quaternion);
      }else{
        p.copy(v.position);
        p.y+=.74*carScale;
        player.rotation.y=v.rotation.y;
      }
    }else if(riding?.go){
      riding.go.seat(p);
      player.rotation.y=riding.v.rotation.y+riding.go.front*PI/2;
    }else if(riding){
      p.copy(riding.v.position);
      p.y+=.46;
    }else{
      const stride=gaits.Run.speed/Math.max(1,hypot(dx,dz));
      const [x,z]=walking.step(dt,(dx*cos(yaw)+dz*sin(yaw))*stride,(dz*cos(yaw)-dx*sin(yaw))*stride);
      pedestrian.move(x,z,height);
      if(!city.active)tower.syncLobby();
      // Check once per grounded frame, independent of OS key repeat.
      if(!height&&(keys.has('JumpSpace')||keys.has('TouchJump'))&&canJump())velocity=5.15;
      p.y-=height;
      height=Math.max(0,height+(velocity-=16*dt)*dt);
      if(!height)velocity=0;
      p.y+=height;
      if(hypot(p.x-startX,p.z-startZ)>.0001){
        const turn=Math.atan2(p.x-startX,p.z-startZ)-player.rotation.y;
        player.rotation.y+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-dt*18));
      }
    }
    const travelDistance=city.active||tower.active||riding?0:hypot(p.x-startX,p.z-startZ)+(transfer?.stride||0);
    if(tower.climb)player.rotation.y=yaw+PI;
    map.player.pose(travelDistance,!!riding,height,reduced.matches,tower.climb,dt,life.flinch(clock));
    const near=({points})=>points.some(([x,z])=>hypot(p.x-x,p.z-z)<2);
    const board=!riding&&platform&&tram.board(p);
    if(board){
      action={label:board.label,run(){
        board.run();
        if(!tram.aboard)return;
        clearMovement();
        height=velocity=yaw=0;pitch=.12;
        canvas.focus({preventScroll:true});
      }};
    }else if(!riding&&(city.active||tower.active))action=city.active?city.prompt():tower.prompt();
    else action=(!riding&&(city.prompt()||tower.prompt()||ballparkAction()))||map.actions.find(a=>a.drive?a.v.position.distanceTo(p)<3:near(a)&&(!a.available||a.available(p.x,p.z))&&(a.run||a.go||a.v.position.distanceTo(p)<3));
    if(!riding&&!action&&!height){
      let nearest=Infinity;
      for(const spot of map.overlooks){
        const [x,y,z]=spot.eye,gap=hypot(p.x-x,p.z-z),rank=gap-(spot.fov?.38:0);
        if(gap>=(spot.rest?2:1.22)||rank>=nearest||Math.abs(p.y+1.1-y)>.45)continue;
        if(spot.rest&&!map.forest.indoors(p.x,p.z))continue;
        nearest=rank;
        action={label:spot.label,run:()=>useLookout(spot)};
      }
    }
    const seat=!riding&&!action&&ferry.seat(p);
    if(seat)action={label:'Sit on ferry',run(){
      ferrySeat=seat;
      clearMovement();
      yaw=seat.yaw;pitch=.06;
      map.player.pose(0,true);
    }};
    const exit=riding?.drive&&vehicleExit(map,riding,speed);
    const available=riding?.drive?!!exit:riding?.go?riding.go.ready:riding?near(riding):!!action;
    ui.interact.hidden=!available;
    ui.reverse.hidden=!riding?.drive;
    ui.pad(riding?.drive?'Brake':'Jump');
    if(available)ui.action(exit&&onRails()?'Exit and send car to York':exit?.returnToMarina?'Return to marina':
      riding?(riding.boat?'Disembark':riding.drive?'Exit car':'Exit train'):action.label);
    const guide=inValley(p.x,p.z)?map.falls.guide(p):!airport.beacon&&airport.indoors(p.x,p.z)?(airport.boarding?'Departures · Board at Gate 1':'Gate 1 · Awaiting next departure'):aquarium.indoors(p.x,p.z)
      ?p.z-aquariumSite.dz>17.4?'Pass either side of the tank to reach the tunnel':p.z-aquariumSite.dz<14.6?'Glass tunnel · Koi garden at the north exit':''
      :inPark(p.x,p.z)?'Follow the aisle to home plate':'';
    const movingVehicle=riding?.drive&&!available;
    const carHud=riding?.v===map.car||action?.v===map.car;
    const live=(movingVehicle||charge.charging&&carHud)?'off':'polite';
    if(ui.hint.getAttribute('aria-live')!==live)ui.hint.setAttribute('aria-live',live);
    let hint=exit&&onRails()?'E · Exit and send car to York':exit?.returnToMarina?'E · Return to marina':movingVehicle
      ?[riding.label,speed<0?'R':'',Math.round(Math.abs(speed)*3.6)+' km/h'].filter(Boolean).join(' · ')
      :riding?(available?'E · Exit':riding.go?.label||riding.label):action?.run===depart?'':action?'E · '+action.label:city.label||tower.label||platform||ferry.hint(p)||guide||map.york.label(p.x,p.y,p.z);
    if(carHud){
      const status=charge.charging?'Charging':charge.station?'Fully charged':!charge.range?'Low power':
        charge.range<57?'Low battery':'';
      const dial=riding?.drive?(speed<0?'R ':'')+Math.round(Math.abs(speed)*10)+' km/h':'';
      hint=[onRails()&&exit?'Exit sends car to York':dial,status,charge.percent+'%',charge.range.toFixed(1)+' km'].filter(Boolean).join(' · ');
    }
    ui.dest.disabled=city.moving||tower.moving;
    if(!transfer&&ui.hint.textContent!==hint)ui.hint.textContent=hint;
    if(carHud){
      const level=charge.percent+'%';
      if(ui.hint.style.getPropertyValue('--battery')!==level)ui.hint.style.setProperty('--battery',level);
      const state=charge.station?'connected':charge.percent<10?'low':'drive';
      if(ui.hint.dataset.power!==state)ui.hint.dataset.power=state;
    }else if(ui.hint.dataset.power)delete ui.hint.dataset.power;
    focus.copy(p);focus.y+=riding?.boat ? .82 : riding?.drive ? .55*carScale : riding ? 1.3 : 1.05;
  }
  const compactView=matchMedia('(pointer: coarse) and (max-width: 1024px)');
  const solarPoint=new T.Vector3();
  function draw(){
    const subway=wuhan?.travel.subway;
    const activeScene=journey?.film?.scene||(subway?.active?subway.scene:wuhan?.scene)||scene;
    const region=journey?.destination||wuhan;
    const river=region&&activeScene===region.scene;
    if(activeScene===subway?.scene){
      // Share the city MSAA and scaling passes without drawing surface reflections.
      renderer.info.reset();
      return present(activeScene);
    }
    if(!river&&activeScene!==scene){
      renderer.setRenderTarget(null);
      renderer.info.reset();
      renderer.render(activeScene,camera);
      triangles=renderer.info.render.triangles;
      return renderer.info.render.calls;
    }
    // Both the dome and lake use the same disk in render-target pixels.
    camera.updateMatrixWorld();
    const water=river?region.water:map.water;
    water.bufferHeight.value=target.height;
    solarPoint.copy(water.solar.value).transformDirection(camera.matrixWorldInverse);
    const disk=water.sunDisk.value;
    if(solarPoint.z<-.001){
      solarPoint.applyMatrix4(camera.projectionMatrix);
      disk.set((solarPoint.x+1)*target.width/2,(solarPoint.y+1)*target.height/2,Math.min(target.width,target.height)*.052);
    }else disk.set(-10000,-10000,1);
    renderer.info.reset();
    if(river){
      region.detail(camera,compactView.matches||canvas.clientWidth<680);
      if(region.syncShadows(shadow,camera.position))renderer.shadowMap.needsUpdate=true;
    }else{
      cull(camera.position);
      reflection.render(renderer,camera,target.width,target.height);
      map.west.glassPass.capture(renderer,camera,target.width,target.height);
    }
    return present(activeScene);
  }
  function present(activeScene){
    const composite=target.samples||target.width!==canvas.width||target.height!==canvas.height;
    renderer.setRenderTarget(composite?target:null);
    renderer.render(activeScene,camera);
    if(composite)resolve.draw(renderer);
    triangles=renderer.info.render.triangles;
    return renderer.info.render.calls;
  }
  let shadowRoof=park.opening;
  function tick(now,warming=false){
    // A queued RAF timestamp can precede the synchronous warm-up render.
    // Never send a negative time to the alternating aircraft schedule.
    const delta=last?Math.max(0,now-last)/1000:0,dt=Math.min(.05,delta);
    last=Math.max(last,now);
    if(pc){
      pc.tick(delta);
      if(!paused&&!disposed)frame=requestAnimationFrame(tick);
      return;
    }
    if(journey||wuhan){
      if(journey)advanceFlight(Math.min(delta,.25));
      else updateWuhan(dt,delta);
      if(journey||wuhan){
        const calls=draw();
        if(!journey){
          const blocked=arrival||transfer||wuhan.travel.locked||wuhan.hall.cinema.active||wuhan.court.aiming;
          ui.frame(camera,wuhan.body.position,false,!!blocked);
        }
        finishFrame(delta,calls);
        return;
      }
    }
    clock+=dt;
    const transitioning=atmosphere(ui.settings.time,dt,reduced.matches);
    const remote=mode==='walk'?p:focus;
    if(updateSun(map.water.solar.value,clock,transitioning,remote,mode==='fly'&&!onTour())&&shadow)
      renderer.shadowMap.needsUpdate=true;
    ferry.update(clock,mode==='walk'&&!riding&&!free?p:null,riding?.boat?riding.v:null);
    map.traffic.advance(dt,mode==='walk'&&!riding&&!free?p:absent,map.car);
    waterClock+=dt*(reduced.matches ? .4 : 1);
    map.update(clock,mode==='walk'?p:absent,waterClock);
    // Reuse the real lift for skyline views. Entering Walk resets it to the lobby.
    if(mode==='orbit')map.tower.cabin.position.y=10+8*cos((reduced.matches?0:clock)*.35);
    // Keep the static shadow cache, refreshing it in steps during roof travel.
    if(shadow&&shadowRoof!==park.opening&&(Math.abs(shadowRoof-park.opening)>.055||park.opening===park.openingTarget)){
      shadowRoof=park.opening;
      renderer.shadowMap.needsUpdate=true;
    }
    if(onTour()&&helicopter.advance(dt,reduced.matches))changeMode('walk');
    player.visible=mode==='walk';
    transferEffect.root.visible=false;
    advanceTravel();
    if(riding?.v!==map.car){
      charge.update(map.car.position,0,dt);
      map.updateCar(0,false,charge.station,reduced.matches?0:clock);
    }
    if(mode==='walk'){
      if(transfer)clearMovement();
      if(arrival&&keys.size)arrival=null;
      walk(dt);
      if(transfer){
        ui.dest.disabled=true;
        ui.interact.hidden=true;
        action=null;
      }
    }
    animateView();
    if(spin&&!orbitMove)yaw+=dt*.09;
    if(mode==='fly'&&!aircraft.visible)view('Airport');
    map.tour.beacon.visible=mode==='walk'&&!riding&&!free&&!tram.aboard;
    if(airport.beacon)airport.beacon.visible=map.tour.beacon.visible;
    if(mode==='fly'&&!onTour()){
      ui.interact.hidden=false;
      ui.action('Exit plane');
    }
    if(mode!=='orbit'){
      const location=mode==='fly'?(onTour()?'Niagara Falls tour':aircraft===map.plane?'Centre Island tour':'Outbound jet'):
        tram.aboard?'Streetcar':riding?.go?'GO train':riding?.boat?'Speedboat':riding?.drive?'Tesla Model 3':
        free?'Free flight':city.label||tower.label||district(p);
      if(ui.where.textContent!==location)ui.where.textContent=location;
    }
    let angle=yaw,d=distance,walkFov;
    const inYork=mode==='walk'&&!riding&&!free&&map.york.indoors(p.x,p.z);
    const southeast=mode==='walk'&&!riding&&!free&&enclosed(p.x,p.z);
    const hut=southeast&&map.forest.indoors(p.x,p.z);
    const lounge=southeast&&airport.indoors(p.x,p.z);
    const tank=southeast&&aquarium.indoors(p.x,p.z);
    const west=mode==='walk'&&!riding?.boat&&(inValley(p.x,p.z)||map.west.near(p.x,p.z))&&!free;
    const channel=riding?.boat&&Math.abs(p.x)<11&&Math.abs(p.z)<12;
    const crossing=riding?.boat&&Math.abs(Math.abs(p.x)-35)<8&&Math.abs(p.z)<4;
    let viewPitch=crossing?clamp(pitch,-.17,.14):pitch;
    if(followTram){
      focus.copy(tram.v.position);focus.y+=1.29;
      angle+=tram.v.rotation.y;
    }
    const walking=mode==='walk'&&!riding&&!free&&!lookout&&!tram.aboard&&
      !game.active&&!spectator&&!ferrySeat&&!tower.climb;
    if(!walking)walkingLens.reset();
    if(lookout){
      player.visible=false;
      if(lookout.fov){
        focus.x-=sin(yaw)*.53;
        focus.z-=cos(yaw)*.53;
      }
      d=.015;
    }else if(tram.aboard){
      d=.015;
    }else if(walking){
      const pose=walkingLens.update(p,focus,yaw,pitch,d,dt,reduced.matches);
      d=pose.distance;
      viewPitch=pose.pitch;
      walkFov=pose.fov;
    }else if(chargeView>0&&riding?.v===map.car){
      // Look past the post at the rear quarter while the plug is attached.
      const t=T.MathUtils.smoothstep(chargeView,0,1);
      angle-=1.08*t;
      viewPitch=T.MathUtils.lerp(viewPitch,.39,t);
      focus.y-=.5*carScale*t;
      d=T.MathUtils.lerp(west?.075:d,4.35,t);
    }else if(west&&riding?.drive){
      player.visible=false;
      d=.075;
      focus.y=p.y+1.44;
    }else if(channel){
      player.visible=false;
      focus.y=p.y+.64;
      d=.07;
    }else if(riding&&!riding.drive){
      player.visible=false;
      const direction=sin(clock*.14)>0?1:-1;
      angle+=riding.v.rotation.y+direction*PI/2;
      focus.y-=.21;
      d=.1;
    }else if(tower.climb?.remaining>2){
      // Side view while clear of the deck. Rejoin the eye camera before
      // the ceiling cuts across the climber or the lens enters the slab.
      angle=PI/2-.23*cos(yaw);
      focus.y=p.y+.6;
      d=1.82;
    }else if(tower.climb||spectator||game.active||ferrySeat||free){
      player.visible=false;
      d=.085;
      if(free||tower.climb)focus.y+=.085;
    }else if(mode==='walk'&&riding?.drive){
      if(crossing)d=Math.min(4.7,d);
      const requested=d;
      const probe=a=>chaseDistance(map,focus,yaw,a,requested,enclosed,riding.boat);
      const clear=probe(viewPitch);
      d=clear;
      if(!riding.boat&&clear<3.4&&viewPitch<.67){
        const raised=probe(.67);
        if(raised>clear+.45){viewPitch=.67;d=raised}
      }
      driverClose=d<(driverClose?1.7:1.16);
      if(driverClose){
        player.visible=false;
        focus.y+=.06;
        d=.08;
      }
    }
    const flightDeck=aircraft.userData;
    const pilot=mode==='fly'&&cockpit;
    if(flightDeck.cockpit){
      flightDeck.exterior.visible=!pilot;
      flightDeck.cockpit.visible=pilot;
    }
    if(mode==='fly'){
      focus.copy(aircraft.position);
      focus.y+=1.05;
      const behind=aircraft.rotation.y+PI;
      angle+=behind;
      if(aircraft===map.plane&&!pilot){
        // Swing outside the turn for a panorama, retaining drag offsets.
        const inward=Math.atan2(focus.x,focus.z)-behind;
        const blend=T.MathUtils.smoothstep(aircraft.position.y,3,15);
        angle+=Math.atan2(sin(inward),cos(inward))*.87*blend;
        d+=blend*3.5;
        focus.y+=blend*1.24;
      }
      if(cockpit)d=.1;
      else if(onTour()){
        angle+=helicopter.look;
        viewPitch=clamp(pitch+helicopter.pitch*.66-.12*helicopter.lift,.12,1.32);
        d=Math.min(23,Math.max(11,9.4/camera.aspect));
      }else d=Math.max(d,(aircraft===map.plane?8.75:13.3)/camera.aspect);
    }
    const framing=mode==='orbit'?Math.min(2.25,Math.max(1,.86/camera.aspect)):1;
    scene.fog.near=103*framing;
    scene.fog.far=337*framing;
    if(mode==='orbit'){
      d*=framing;
      const narrow=1-T.MathUtils.smoothstep(camera.aspect,.5,.86);
      d*=1+portraitSetback*narrow;
    }
    const portrait=mode==='orbit'&&camera.aspect<.86&&distance>85;
    // A longer lens keeps the tower upright and the near and far islands similar in size.
    const wide=mode==='orbit'?T.MathUtils.smoothstep(distance,50,119):0;
    const inLift=map.city.cabin.visible;
    camera.layers.set(inLift?1:0);
    const inCouncil=city.level==='Terrace'&&hypot(p.x+16,p.z-10.75)<3.6;
    const yorkFill=inYork&&p.y<7.9;
    const towerFill=tower.active&&tower.label!=='CN Tower patio';
    fill.color.setHex(tank&&p.z-aquariumSite.dz<14.5?0x60dfff:0xffda9c);
    fill.intensity=west?3.4:hut?4.1:lounge?2.42:tram.aboard?1.22:tank?(p.z-aquariumSite.dz<14.5?.6:2.6):southeast?1.15:inLift?2.2:city.level==='Lobby'?4.6:inCouncil?3.6:towerFill?2.8:yorkFill?2.15:0;
    if(west)fill.position.set(p.x,p.y+1.64,p.z);
    else if(hut)fill.position.set(7+woods.dx,2.51,-63+woods.dz);
    else if(tram.aboard)fill.position.set(p.x,p.y+.56,p.z);
    else if(inLift)fill.position.set(p.x,p.y+1.94,p.z-.32);
    else if(southeast||yorkFill||towerFill)fill.position.set(p.x,p.y+2.31,p.z+.38);
    else fill.position.set(-16,inCouncil?5.56:2.44,inCouncil?10.78:10.15);
    camera.fov=walkFov??(pilot||ferrySeat||tram.aboard||channel?79:game.active?65:spectator?73:west?82:47-20*wide);
    if(onTour()){
      const narrow=1-T.MathUtils.smoothstep(camera.aspect,.4,1);
      camera.fov=pilot?82+(10+28*helicopter.panorama)*narrow:62;
    }
    if(mode==='fly'&&!pilot&&aircraft===map.plane){
      camera.fov+=14*T.MathUtils.smoothstep(aircraft.position.y,3,15);
    }
    if(riding?.drive&&d>1)camera.fov=Math.max(62,2*Math.atan(.46/camera.aspect)*180/PI);
    if(lookout?.panorama)camera.fov=2*Math.atan(Math.tan(lookout.fov*PI/360)/Math.max(.54,camera.aspect))*180/PI;
    else if(lookout?.fov)camera.fov=2*Math.atan(Math.tan(lookout.fov*PI/360)/Math.min(1,camera.aspect))*180/PI;
    if(tower.climb)camera.fov=player.visible?60:85;
    // Portrait framing backs the orbit camera away. Keep it inside the
    // distance fade and complete the framing with the field of view.
    d*=1+1.01*wide;
    if(mode==='orbit'&&d>270){
      camera.fov=360/PI*Math.atan(Math.tan(camera.fov*PI/360)*d/270);
      d=270;
    }
    if(mode==='orbit'&&focus.x< -130&&camera.aspect<.86){
      camera.fov+=T.MathUtils.smoothstep(-focus.x,130,350)*Math.min(21,(.86-camera.aspect)*55);
    }
    // Compute the lower orbit limit after portrait framing and zoom.
    if(mode==='orbit'&&!followTram){
      viewPitch=Math.max(viewPitch,lakePitch(focus.y,d));
      if(!orbitMove)pitch=viewPitch;
    }
    camera.far=2600;
    camera.near=lookout?.near??(mode==='orbit'?clamp(d*.011,.3,3):d>1?.16:.055);
    // Keep the near plane above water even when zoomed all the way out.
    if(mode==='orbit')camera.near=Math.min(camera.near,Math.max(.12,focus.y+d*sin(viewPitch)+.68));
    camera.updateProjectionMatrix();
    scene.fog.near+=d*.62*wide;
    scene.fog.far+=d*.62*wide;
    const intro=hero&&!hero.classList.contains('is-exploring');
    const cabin=cabinFrame?(1-wide):0;
    camera.projectionMatrix.elements[8]=intro?-(.69*cabin+wide)*clamp((camera.aspect-.96)*.82,0,.32):0;
    camera.projectionMatrix.elements[9]=portrait?.29:intro&&camera.aspect<.86?.36*cabin:-wide*.067;
    // Cover the entire skyline even when the actual display is narrow.
    if(warming)camera.projectionMatrix.elements[0]=camera.projectionMatrix.elements[5]/2.4;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.position.set(sin(angle)*cos(viewPitch),sin(viewPitch),cos(angle)*cos(viewPitch)).multiplyScalar(d).add(focus);
    if(mode==='orbit'&&camera.position.y<12&&!followTram){
      const {x,z}=camera.position;
      camera.position.y=Math.max(camera.position.y,orbitFloor(map,x,z));
    }
    if(mode==='orbit'&&hypot(camera.position.x-fallsRegion.dx+216,camera.position.z-fallsRegion.dz)<285){
      const ground=map.falls.height(camera.position.x,camera.position.z);
      camera.position.y=Math.max(camera.position.y,ground+4+camera.near);
    }
    if(onTour()&&!pilot){
      // A dragged chase view can swing into a guardian on narrow screens.
      const {x,z}=camera.position;
      const ground=Math.max(map.falls.height(x,z,true),helicopter.chaseFloor(x,z));
      camera.position.y=Math.max(camera.position.y,ground+3);
    }
    camera.lookAt(focus);
    if(tram.aboard){
      camera.position.copy(p);
      camera.rotation.set(-pitch,yaw+tram.facing,0,'YXZ');
      camera.quaternion.premultiply(tram.v.quaternion);
    }
    if(riding?.go){
      riding.go.eye(camera.position);
      camera.rotation.set(-pitch,yaw-riding.go.front*PI/2,0,'YXZ');
      camera.quaternion.premultiply(riding.v.quaternion);
    }
    if(pilot){
      camera.position.set(...flightDeck.eye).applyQuaternion(aircraft.quaternion).add(aircraft.position);
      const look=onTour()?clamp(yaw+helicopter.look,-2.37,2.37):yaw;
      const down=onTour()?clamp(pitch+helicopter.pitch,-.86,1.3):pitch;
      camera.rotation.set(-down,look+PI,0,'YXZ');
      camera.quaternion.premultiply(aircraft.quaternion);
    }
    // Blend only the rendered camera. Leave walk physics and the final
    // collision-tested chase pose in charge of the destination.
    if(arrival&&(reduced.matches||!arrival(clock)))arrival=null;
    transferEffect.root.visible=transferEffect.root.visible&&player.visible;
    const behindPlayer=mode==='walk'&&(player.visible||riding?.drive&&d>1);
    const valleyDistance=hypot(camera.position.x-fallsRegion.dx+216,camera.position.z-fallsRegion.dz);
    map.falls.root.visible=valleyDistance<422;
    if(map.falls.root.visible)map.falls.update(valleyDistance,camera.aspect<.86||res===0,lookout?.label==='View the falls');
    if(map.detail(camera.position,camera.projectionMatrix.elements[5])&&shadow)renderer.shadowMap.needsUpdate=true;
    map.sightline(camera.position,focus,followTram?3.5:behindPlayer?.36:0);
    aquarium.updateView(camera.position);
    map.york.updateView(camera.position);
    map.forest.animals.visible=hypot(camera.position.x-woods.dx,camera.position.y,camera.position.z-woods.dz+60)<85;
    map.forest.pit.visible=map.forest.animals.visible;
    // Wait until the descending camera can see the birds at full size.
    const onFoot=mode==='walk'&&!riding&&!free&&!transfer&&!tram.aboard&&!lookout&&(!arrival||camera.position.distanceToSquared(p)<64);
    life.refresh(camera.position,clock,onFoot?p:absent);
    const calls=draw();
    if(warming)return;
    ui.frame(camera,p,tram.aboard,!!(arrival||game.active||spectator||lookout||transfer||riding?.drive||free));
    finishFrame(delta,calls);
  }
  function finishFrame(delta,calls){
    if(delta>0){elapsed+=delta;frames++}
    if(elapsed>=.5){
      const fps=frames/elapsed;
      const {textures,geometries}=renderer.info.memory;
      ui.stats.title=target.width+'×'+target.height+' → '+canvas.width+'×'+canvas.height+
        ' · MSAA '+target.samples+' · '+textures+' textures · '+geometries+' geometries';
      ui.stats.textContent=Math.round(fps)+' fps  '+(1000/fps).toFixed(1)+' ms · '+calls+' draws · '+
        Math.round(triangles/1000)+'k tris · '+['low','med','high'][res]+' res'+
        (res<2&&ui.settings.fsr==='On'?' ↑':'')+' · shadows '+['off','low','med','high'][shadow];
      frames=elapsed=0;
    }
    if(adaptive.sample(delta))configure(false);
    if(!paused)frame=requestAnimationFrame(tick);
  }

  // The page owns the async chunk. City transitions keep one renderer and one RAF.
  function enterWuhan(name){
    clear();
    mode='walk';
    ui.update(mode);
    ui.pad('Jump');
    height=velocity=0;
    yaw=name?wuhan.spawn(name):wuhan.arrive();
    pitch=name ? .16 : .212;
    arrival=name||reduced.matches?null:{elapsed:0};
    distance=5;
    canvas.focus({preventScroll:true});
  }
  function cityApi(){
    return {T,studio,explorer,airliner,flightBeacon,lake,lighting,advanceSun,trackSun,shadowQuality};
  }
  function useComputer(){
    clear();
    const seat=wuhan.body.position.clone(),heading=wuhan.body.rotation.y;
    const session=pc=wuhan.market.computer(root,{
      T,renderer,studio,reduced,
      antialias:ui.settings.aa==='On',
      suspend(){
        wuhan.dispose();
        wuhan=null;
        // Drop Toronto GPU buffers as well. Three reuploads these from the
        // retained CPU geometry on the next Toronto draw.
        scene.traverse(o=>{
          if(o.isInstancedMesh)o.dispose();
          o.geometry?.dispose();
        });
        for(const texture of textures)texture.dispose();
        renderer.renderLists.dispose();
        target.dispose();
        renderer.shadowMap.enabled=false;
      },
      async leave(){
        if(!wuhan){
          const module=await options.loadWuhan();
          if(session!==pc)return;
          const restored=module.createWuhan(cityApi());
          try{
            restored.spawn('唐人网吧');
            restored.body.position.copy(seat);
            restored.body.rotation.y=heading;
            restored.update(0,true,ui.settings.time,reduced.matches);
            await module.prepareCity(restored,renderer,()=>session===pc&&!lost,waitForDraws,T);
          }catch(error){restored.dispose();throw error}
          if(session!==pc){restored.dispose();return}
          wuhan=restored;
          ui.region(wuhan);
        }
        wuhan.market.reset();
        session.dispose();
        pc=null;
        renderer.shadowMap.enabled=shadow>0;
        renderer.shadowMap.needsUpdate=true;
        clear();resize();last=0;canvas.focus({preventScroll:true});
      }
    });
  }
  function restoreToronto(){
    wuhan.dispose();
    wuhan=null;
    ui.region(null);
    canvas.setAttribute('aria-label','Toronto islands. Drag to orbit, G to walk, E to interact.');
    changeMode('walk',true,true);
    warmArt();
    renderer.shadowMap.needsUpdate=true;
  }
  function cancelFlight(){
    if(!journey)return;
    clearTimeout(journey.timeout);
    journey.film?.dispose();
    journey.destination?.dispose();
    journey.overlay.remove();
    journey=null;
    root.classList.remove('in-flight');
    clear();
    if(!disposed&&!root.inert)canvas.focus({preventScroll:true});
  }
  function switchCity(name,{walkInWuhan=false}={}){
    if(journey||transfer||paused||lost||disposed)return;
    // The Mini Game shortcut always ends on foot at the café, including
    // when the visitor is already looking around Wuhan in Orbit.
    if(walkInWuhan&&wuhan)return enterWuhan(name);
    const orbit=!walkInWuhan&&mode==='orbit';
    if(!wuhan)return depart('shortcut',{name,orbit});
    restoreToronto();
    if(orbit)view(name,true);
    else travel(name);
  }
  async function depart(source,selection){
    if(journey||paused||disposed)return;
    const direct=source==='shortcut';
    clear();
    arrival=null;
    const overlay=document.createElement('div');
    overlay.className='flight-overlay';
    const caption=document.createElement('span'),skip=document.createElement('button');
    caption.setAttribute('role','status');
    caption.textContent=wuhan?'WUH → YYZ':'YYZ → WUH';
    skip.type='button';
    skip.textContent='Cancel';
    overlay.append(caption,skip);
    root.append(overlay);
    root.classList.add('in-flight');
    const pearson={scene,runway:airport.runway,hide:[player,...airport.jets,airport.shade,airport.beacon],
      frame(camera,aim){
        map.detail(camera.position,camera.projectionMatrix.elements[5]);
        map.sightline(camera.position,aim,.3);
      }};
    const tianhe=city=>({scene:city.scene,runway:city.runway,hide:[city.body,city.beacon],
      frame:(camera,aim)=>city.frame(camera,aim,false)});
    const trip=journey={overlay,caption,selection,elapsed:0,from:wuhan?tianhe(wuhan):pearson,to:wuhan?pearson:null};
    const api=cityApi();
    function fail(){
      if(journey!==trip)return;
      cancelFlight();
      ui.notify(direct?'Wuhan unavailable · Select Wuhan to retry':'Flight unavailable · Interact to retry',4000);
    }
    // Toronto stays resident. Direct entry shares the shortcut and skips the flight.
    trip.load=async()=>{
      if(trip.loading||trip.to)return;
      trip.loading=true;
      trip.timeout=setTimeout(fail,20000);
      try{
        if(!starting&&options.wuhanArt){
          const image=art.get(camera.aspect<1);
          if(direct)overlay.style.backgroundImage='url("'+image.src+'")';
          trip.artPending=true;
          image.decode().then(()=>{
            if(journey===trip)trip.art=image.src;
          },()=>{}).finally(()=>{trip.artPending=false});
        }
        const module=await options.loadWuhan();
        if(journey!==trip||disposed)return;
        const city=trip.destination=module.createWuhan(api);
        city.update(0,false,ui.settings.time,reduced.matches);
        const current=()=>journey===trip&&!disposed&&!lost;
        await module.prepareCity(city,renderer,current,waitForDraws,T);
        if(!current())return;
        trip.to=tianhe(city);
        clearTimeout(trip.timeout);
        if(direct||trip.skipping)finishFlight();
      }catch(error){console.warn('Wuhan arrival',error);fail()}
    };
    skip.onclick=()=>{
      if(!trip.film||trip.skipping)return cancelFlight();
      if(trip.to)return finishFlight();
      trip.skipping=true;
      skip.textContent='Cancel';
      caption.textContent='Loading Wuhan…';
      overlay.classList.remove('playing');
      if(trip.art)overlay.style.backgroundImage='url("'+trip.art+'")';
      trip.load();
    };
    if(direct){
      caption.textContent='Loading Wuhan…';
      return trip.load();
    }
    trip.timeout=setTimeout(fail,20000);
    try{
      const module=await options.loadFlight();
      if(journey!==trip||disposed)return;
      trip.film=module.createFlight(api,!!wuhan);
      clearTimeout(trip.timeout);
      overlay.style.backgroundImage='';
      overlay.classList.add('playing');
      skip.textContent='Skip';
      last=0;
    }catch(error){console.warn('Airport transfer',error);fail()}
  }
  function finishFlight(){
    const {destination:next,selection}=journey;
    journey.destination=null;
    cancelFlight();
    if(wuhan)restoreToronto();
    else{
      wuhan=next;
      ui.region(wuhan);
      canvas.setAttribute('aria-label','Wuhan. Drag to look, T to travel, E to interact.');
      if(selection?.orbit)view(selection.name,true);
      else enterWuhan(selection?.name);
      updateWuhan(0);
    }
  }
  function advanceFlight(dt){
    const trip=journey;
    if(!trip.film||trip.skipping)return;
    trip.elapsed+=dt;
    const duration=reduced.matches?.72:2.25;
    if(!wuhan&&trip.elapsed>=duration*2){
      trip.load();
      // Keep the plane in view until the artwork is decoded. A missing image
      // must never block a ready destination.
      if(trip.elapsed>=duration*2.85&&!trip.revealed&&!trip.art&&(!trip.to||trip.artPending)){
        trip.wait=(trip.wait||0)+dt;
        if(!trip.to||trip.wait<1)trip.elapsed=duration*2.85;
      }
      if(trip.elapsed>=duration*3&&!trip.revealed){
        if(trip.art){
          trip.displayed=(trip.displayed||0)+dt;
          if(trip.displayed<1.6||!trip.to){
            trip.overlay.classList.remove('playing');
            trip.overlay.style.backgroundImage='url("'+trip.art+'")';
            trip.caption.textContent=trip.to?'武汉 · Wuhan':'Loading Wuhan…';
            trip.elapsed=duration*3;
            return;
          }
        }
        trip.revealed=true;
        trip.overlay.style.backgroundImage='';
        trip.overlay.classList.add('playing');
        trip.elapsed=duration*3;
      }
    }
    const phase=trip.elapsed/duration;
    if(phase>=4){
      finishFlight();

      return;
    }
    const shot=Math.floor(phase),t=phase-shot;
    const blink=reduced.matches?0:1-T.MathUtils.smoothstep(Math.min(t,1-t),0,.105);
    trip.overlay.style.setProperty('--blink',blink);
    const label=(wuhan?'WUH → YYZ':'YYZ → WUH')+'   /   '+['Boarding','Takeoff','Cruise','Landing'][shot];
    if(trip.caption.textContent!==label)trip.caption.textContent=label;
    trip.film.show(camera,shot,reduced.matches?.55:t,reduced.matches?0:dt,shot===2?null:shot===3?trip.to:trip.from);
  }
  function updateWuhan(dt,delta=dt){
    if(transfer){
      transfer.elapsed+=Math.min(delta,.08);
      const t=reduced.matches?1:Math.min(1,transfer.elapsed/1.84);
      if(t>=.5&&!transfer.arrived){
        transfer.arrived=true;
        enterWuhan(transfer.name);
      }
      if(t===1){wuhan.flightPose(0,0);finishTravel()}
    }
    const walk=mode==='walk',pos=wuhan.body.position;
    if(walk){
      const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b));
      yaw+=axis('ArrowLeft','ArrowRight')*2*dt;
      const dx=axis('KeyD','KeyA'),dz=axis('KeyS','KeyW')+axis('ArrowDown','ArrowUp');
      const stride=gaits.Run.speed/Math.max(1,hypot(dx,dz));
      const [x,z]=walking.step(dt,(dx*cos(yaw)+dz*sin(yaw))*stride,(dz*cos(yaw)-dx*sin(yaw))*stride);
      height=Math.max(0,height+(velocity-=16*dt)*dt);
      if(wuhan.travel.locked||wuhan.travel.mounted||wuhan.suite.active||wuhan.tower.active||wuhan.hall.cinema.active)height=0;
      if(!height)velocity=0;
      wuhan.move(x,z,height,dt,reduced.matches);
      // Only movement needs the short physics step. Keep service at real speed.
      wuhan.meal.update(delta,reduced.matches);
      wuhan.court.step(delta,reduced.matches);
      const ready=!height&&(wuhan.travel.locked?wuhan.travel.action():wuhan.travel.action()||wuhan.court.action()||(wuhan.atGate()?'Interact':wuhan.tower.action()||wuhan.meal.action()||wuhan.hall.cinema.action()||wuhan.hall.records.action()||wuhan.market.action()||wuhan.snacks.action()||wuhan.quay.action()||wuhan.hankou.action()||wuhan.store.action()||wuhan.diner.action()||wuhan.rice.action()||wuhan.school.action()||wuhan.pavilion.action()||wuhan.ridge.action()||wuhan.boardwalk.action()||wuhan.trailhead.action()||wuhan.suite.action()||wuhan.flatVisit.action()));
      ui.interact.hidden=!ready;
      if(ready)ui.action(ready);
      const hint=wuhan.travel.hint()||wuhan.trailhead.hint()||wuhan.court.hint()||wuhan.hall.cinema.hint()||(ready?'':wuhan.guide());
      if(ui.hint.textContent!==hint)ui.hint.textContent=hint;
      const location=ui.display(wuhan.location);
      if(ui.where.textContent!==location)ui.where.textContent=location;
      focus.copy(pos);focus.y+=.96;
    }
    ui.timing.hidden=!walk||!wuhan.court.aiming;
    if(!ui.timing.hidden)ui.marker.style.left=wuhan.court.progress()*100+'%';
    wuhan.update(dt,walk,ui.settings.time,reduced.matches,delta);
    const tilt=clamp(pitch,walk?-.08:.16,PI/2-.0001);
    const radius=distance*(walk?1:Math.max(1,1.25/camera.aspect));
    camera.fov=walk?63:50;
    const inStore=walk&&wuhan.grocery.floors.follows(pos);
    camera.near=inStore?wuhan.grocery.floors.near(camera):walk?.055:Math.max(.1,radius*.035);
    camera.far=radius+1800;
    camera.layers.set(0);
    camera.updateProjectionMatrix();
    camera.position.set(sin(yaw)*cos(tilt),sin(tilt),cos(yaw)*cos(tilt)).multiplyScalar(radius).add(focus);
    camera.lookAt(focus);
    // Keep the chase arm above ground and aim higher with the lens alone.
    if(walk&&pitch<tilt)camera.rotateX(tilt-pitch);
    wuhan.frame(camera,focus,walk,dt);
    // Give distant signs and window mouldings more depth precision. Keep
    // the near plane close in lifts, trains and first-person interiors.
    if(walk&&!inStore&&wuhan.body.visible&&!arrival&&!transfer&&camera.position.distanceToSquared(focus)>2.25){
      camera.near=.17;
      camera.updateProjectionMatrix();
    }
    if(transfer){
      ui.interact.hidden=true;
      ui.hint.textContent='';
      const t=transfer.elapsed/1.84;
      const {smoothstep}=T.MathUtils;
      const phase=Math.min(t,1-t);
      const air=Math.max(0,(phase-.14)/.36);
      const brace=smoothstep(phase,0,.105)*(1-smoothstep(phase,.105,.18));
      const lift=18*air*air;
      const flash=smoothstep(phase,.413,.49);
      root.style.setProperty('--light',String(flash));
      root.style.setProperty('--wave',(1-flash)*79+'%');
      wuhan.flightPose(lift,brace);
      camera.position.y+=lift-.22*brace;
      camera.rotateX((t<.5?1:-1)*air*.34);
      camera.fov+=air*16;
      camera.updateProjectionMatrix();
    }
    if(arrival){
      if(!walk||reduced.matches||keys.size||pointers.size){arrival=null;return}
      const t=arrival.elapsed;
      arrival.elapsed+=Math.min(delta,.1);
      if(!(arrival.shot??wuhan.opening)(camera,t))arrival=null;
    }
  }
  function clearMovement(){ui.releasePads();keys.clear();walking.stop();pedestrian.reset()}
  function clear(){clearMovement();pointers.clear();hover=clicked=false;steering=0}
  on(root,'focusout',e=>{if(!hover&&!root.contains(e.relatedTarget))clear()});
  on(window,'blur',clear);
  on(document,'visibilitychange',()=>{if(document.hidden){wuhan?.hall.records.reset();wuhan?.hankou.reset()}});
  on(window,'keydown',e=>{
    if(pc)return;
    if(journey){
      if(e.code==='Escape')cancelFlight();
      return;
    }
    if(root.inert||paused||lost||e.ctrlKey||e.metaKey||e.altKey||e.target.isContentEditable||
      ['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
    if(options.keyboard!=='global'&&!hover&&!root.contains(document.activeElement))return;
    if(root.querySelector('.panel:not([hidden])'))return;
    if(transfer&&!['Escape','KeyG'].includes(e.code)){
      if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
      return;
    }
    if(e.code==='Space'&&e.target.tagName==='BUTTON'&&!riding?.drive)return;
    if((riding?.drive||free)&&e.code==='Space'){keys.add('Space');e.preventDefault();return}
    const shortcuts={
      KeyG:()=>selectMode('walk'),KeyE:interact,
      KeyT:()=>{if(mode==='walk'||mode==='orbit')ui.openPlaces()},
      KeyC:toggleCockpit,Space:()=>jump('JumpSpace'),
      Escape:()=>{if(!ui.panel.hidden)ui.setPanel(false,true);else if(game.active||spectator)leaveGame();else if(mode==='fly')changeMode('walk');else if(mode!=='orbit')view('Overview');else leaveFull()}
    };
    if(!transfer&&/^(Key[WASD]|ArrowUp|ArrowDown)$/.test(e.code)){
      if(lookout&&(!lookout.fov||!e.code.startsWith('Arrow')))endLookout();
      else if(ferrySeat||spectator||tram.aboard&&tram.ready)interact();
    }
    if(shortcuts[e.code]){
      e.preventDefault();
      if(!e.repeat)shortcuts[e.code]();
    }else if(mode==='walk'&&(/^(Key[WASD]|Arrow)/.test(e.code)||free&&e.code.startsWith('Shift'))){
      e.preventDefault();keys.add(e.code);
    }
  });
  on(window,'keyup',e=>{
    keys.delete(e.code);
    if(e.code==='Space')keys.delete('JumpSpace');
  });
  on(canvas,'pointerenter',()=>hover=true);
  on(canvas,'pointerleave',e=>{
    hover=clicked=false;
    if(e.pointerType!=='touch'&&!root.contains(document.activeElement))clear();
  });
  let tapStart=null,lastTap=null;
  on(canvas,'pointerup',e=>{
    if(wuhan||journey)return;
    if(mode==='fly'&&e.pointerType==='touch'&&tapStart&&hypot(tapStart.clientX-e.clientX,tapStart.clientY-e.clientY)<8){
      if(lastTap&&e.timeStamp-lastTap.timeStamp<350&&hypot(lastTap.clientX-e.clientX,lastTap.clientY-e.clientY)<32){
        centreFlightView();lastTap=null;
      }else lastTap=e;
    }
    if(arrival||transfer||lost||paused||!tapStart||tapStart.pointerId!==e.pointerId||city.moving||tower.moving||game.active||spectator||mode!=='walk'||riding||free||tram.aboard||lookout||ferrySeat||
      hypot(tapStart.clientX-e.clientX,tapStart.clientY-e.clientY)>8)return;
    const bounds=canvas.getBoundingClientRect();
    for(const spot of map.overlooks){
      if(!spot.fov)continue;
      const eye=new T.Vector3(...spot.eye);
      if(eye.distanceTo(p)>7)continue;
      eye.project(camera);
      const dx=(eye.x+1)*bounds.width/2+bounds.left-e.clientX;
      const dy=(1-eye.y)*bounds.height/2+bounds.top-e.clientY;
      if(Math.abs(eye.z)<1&&hypot(dx,dy)<32){useLookout(spot);break}
    }
  });
  on(canvas,'pointerdown',e=>{
    if(paused||lost)return;
    tapStart=pointers.size?null:e;
    clicked=true;
    canvas.focus({preventScroll:true});
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,e);
  });
  for(const name of ['pointercancel','lostpointercapture'])on(canvas,name,e=>{
    if(tapStart?.pointerId===e.pointerId)tapStart=null;
    if(pointers.delete(e.pointerId))steering=0;
  });
  on(canvas,'dblclick',()=>{if(mode==='fly'){centreFlightView()}});
  // Keep the same point on the target plane under a wheel or pinch.
  const anchorRay=new T.Raycaster(),zoomPoint=new T.Vector3(),zoomPlane=new T.Plane();
  function zoom(scale,x,y){
    arrival=null;
    if(mode==='fly'||lookout?.rest||riding?.go||tram.aboard)return;
    if(lookout?.fov){lookout.fov=clamp(lookout.fov*scale,5,lookout.panorama?108:70);return}
    if(mode==='orbit'&&!followTram){spin=false;orbitMove=null;ui.views.value='Custom'}
    const next=clamp(distance*scale,mode==='walk'?2:5,mode==='walk'?14:wuhan?wuhan.overview*1.2:145);
    if(mode==='orbit'&&!followTram&&!wuhan&&x!==undefined){
      // Keep the waterline while pinching or scrolling along the lake.
      if(camera.position.y<=-.439&&next>focus.y+.5)pitch=-1.22;
      const rect=canvas.getBoundingClientRect();
      anchorRay.setFromCamera({x:2*(x-rect.left)/rect.width-1,y:1-2*(y-rect.top)/rect.height},camera);
      zoomPlane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(zoomPoint),focus);
      if(anchorRay.ray.intersectPlane(zoomPlane,zoomPoint)){
        // The overview lens changes with range. Account for both camera
        // setback and vertical FOV when computing the new plane extent.
        const extent=r=>{
          const wide=T.MathUtils.smoothstep(r,50,119);
          return r*(1+1.01*wide)*Math.tan((47-20*wide)*PI/360);
        };
        focus.lerp(zoomPoint,1-extent(next)/extent(distance));
        focus.y=clamp(focus.y,1,44);
      }
    }
    distance=next;
  }
  on(canvas,'pointermove',e=>{
    const prev=pointers.get(e.pointerId);
    if(!prev)return;
    arrival=null;
    const other=[...pointers.values()].find(v=>v.pointerId!==e.pointerId);
    if(other){
      const gap=v=>Math.max(1,hypot(v.clientX-other.clientX,v.clientY-other.clientY));
      zoom(gap(prev)/gap(e),(e.clientX+other.clientX)/2,(e.clientY+other.clientY)/2);
    }else{
      if(mode==='orbit'&&!followTram){spin=false;orbitMove=null;ui.views.value='Custom'}
      if(riding?.drive&&e.pointerType==='touch')steering=clamp(steering-(e.clientX-prev.clientX)/70,-1,1);
      yaw-=(e.clientX-prev.clientX)*(lookout?.fov ? .0015 : .006);
      if(cockpit)yaw=clamp(yaw,-PI*5/6,PI*5/6);
      pitch=clamp(pitch+(e.clientY-prev.clientY)*(lookout?.fov ? .0015 : .005),mode==='orbit'&&followTram?.06:-1.22,1.48);
    }
    pointers.set(e.pointerId,e);
  });
  on(canvas,'wheel',e=>{
    if(paused||lost||mode==='fly'||(options.wheel==='after-click'&&!clicked))return;
    if(options.wheel==='modifier'&&!e.ctrlKey&&!e.metaKey){ui.notify('Hold Ctrl or ⌘ while scrolling to zoom');return}
    e.preventDefault();
    zoom(Math.exp(e.deltaY*.001),e.clientX,e.clientY);
  },{passive:false});
  let lost=false,starting=true;
  if(hero){
    const syncIntro=()=>{
      root.inert=!hero.classList.contains('is-exploring');
      if(root.inert)root.setAttribute('aria-hidden','true');
      else root.removeAttribute('aria-hidden');
      if(!root.inert||starting)return;
      if(pc){pc.dispose();pc=null;ui.region(null);renderer.shadowMap.enabled=shadow>0}
      cancelFlight();
      if(wuhan)restoreToronto();
      clear();
      if(full)leaveFull();
      view('Hiking Island',true);
      // Redraw the intro once even when the user paused during play.
      if(paused&&!lost){last=0;tick(performance.now())}
    };
    on(hero,'citymodechange',syncIntro);
    syncIntro();
  }
  on(canvas,'webglcontextlost',()=>{
    lost=true;
    cancelAnimationFrame(frame);
    clear();
  });
  on(canvas,'webglcontextrestored',()=>{
    lost=false;
    last=0;
    renderer.info.autoReset=false;
    renderer.shadowMap.autoUpdate=false;
    configure(false);
    if(!starting&&!paused&&!disposed)frame=requestAnimationFrame(tick);
  });
  const observer=new ResizeObserver(resize);
  observer.observe(root);
  abort.signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  const cull=viewRange(T,scene);
  const textures=new Set();
  scene.traverse(obj=>{
    if(obj.material?.map)textures.add(obj.material.map);
    if(obj.material?.emissiveMap)textures.add(obj.material.emissiveMap);
  });
  configure();
  if(!directWuhan){
    for(const texture of textures)renderer.initTexture(texture);
    stage('Preparing shaders…',.8);
    await new Promise(requestAnimationFrame);
    let deadline;
    try{
      await Promise.race([renderer.compileAsync(scene,camera),
        new Promise(resolve=>{deadline=setTimeout(resolve,15000)})]);
    }finally{clearTimeout(deadline)}
    // compileAsync prepares materials, but buffers, vertex layouts and target-
    // specific programs are created on first use. Exercise the real passes
    // at simulation time zero, without starting another animation loop.
    stage('Preparing Niagara and downtown…',.87);
    await new Promise(requestAnimationFrame);
    view('Niagara',true);
    tick(0,true);
    view('City Hall',true);
    ui.views.value='Hiking Island';
    tick(0,true); // Plaza reflection and shadow passes.
    stage('Preparing the skyline…',.94);
    await new Promise(requestAnimationFrame);
    islandFrame();
    yaw=Math.atan2(focus.x,focus.z);
    tick(0,true); // Same distance and detail levels as the first orbit.
    stage('Almost there…',.98);
    await waitForDraws(context);
    view('Hiking Island',true);
  }else{
    stage('Loading Wuhan…',.99);
    await depart('shortcut');
  }
  starting=false;
  tick(performance.now());
  canvas.style.visibility='';
  warmArt();
  return controller={
    startExploring:!!wuhan,
    get paused(){return paused},
    pause(){
      if(paused||disposed)return;
      wuhan?.hankou.reset();
      wuhan?.hall.records.reset();
      pc?.pause();
      paused=true;ui.setPaused(true);art.cancel();
      clear();
      cancelAnimationFrame(frame);
      if(reduced.matches&&ui.settings.res==='Auto')resize();
    },
    resume(){
      if(!paused||disposed)return;
      paused=false;ui.setPaused(false);last=0;
      if(lost)return;
      resize();
      warmArt();
      frame=requestAnimationFrame(tick);
    },
    dispose(){
      if(disposed)return;
      disposed=true;
      pc?.dispose();pc=null;
      cancelFlight();
      if(wuhan){ui.region(null);wuhan.dispose()}
      cancelAnimationFrame(frame);
      leaveFull();abort.abort();
      walkingLens.dispose();
      const resources=new Set();
      scene.traverse(obj=>{
        if(obj.isInstancedMesh)resources.add(obj);
        if(obj.geometry)resources.add(obj.geometry);
        if(obj.material){resources.add(obj.material);if(obj.material.map)resources.add(obj.material.map);if(obj.material.emissiveMap)resources.add(obj.material.emissiveMap)}
      });
      for(const item of resources)item.dispose();
      map.west.glassPass.dispose();
      resolve.dispose();
      reflection.dispose();
      sun.shadow.dispose();target.dispose();renderer.dispose();renderer.forceContextLoss();
      root.remove();active=null;
    }
  };
}
