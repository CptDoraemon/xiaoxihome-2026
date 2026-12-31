import {drawMap} from './minimap.js';
import {moshanBay,bayFloor,waterfallView} from './moshan-bay.js';
import {tiemenguan} from './qingchuan.js';
import {officeWindows} from './office-windows.js';
import {batchFrontages,distanceDetail} from './distance-detail.js';
export {prepareCity} from './distance-detail.js';
import {mobility} from './mobility.js';
import {moshanPavilion} from './moshan-pavilion.js';
import {westRidge} from './west-ridge.js';
import {lakeBoardwalk} from './lake-boardwalk.js';
import {eastLakeStop} from './east-lake-stop.js';
import {cruise as sightseeingBoat} from './cruise.js';
import {terracePigeons} from './terrace-pigeons.js';
import {lakeGarden} from './lake-garden.js';
import {southPark} from './south-park.js';
import {financialEast} from './financial-east.js';
import {xibeihu} from './xibeihu.js';
import {financialWest} from './financial-west.js';
import {wuguang} from './wuguang.js';
import {zhongshan} from './zhongshan.js';
import {supermarket} from './supermarket.js';
import {docks,surface as elevation} from './streets.js';
import {duskYaw} from '../lighting.js';
import {sea,halfRoad} from './ring.js';
import {stage} from './flight.js';
import {crossings,parcels} from './layout.js';
import {land,ground,fillLakes} from './ground.js';
import {lightBridge} from './bridge-light.js';
import {residence} from './residence.js';
import {walker} from '../contact.js';
import {secondary} from './secondary.js';
import {primary} from './primary.js';
import {minzhong} from './minzhong.js';
import {signFont} from './shop-sign.js';
import {pangxiejia} from './pangxiejia.js';
import {yuemachang} from './yuemachang.js';
import {wuchangStreet} from './wuchang-street.js';
import {zhonghua} from './zhonghua.js';
import {customs} from './customs.js';
import {riverfront} from './riverfront.js';
import {oldHankou} from './old-hankou.js';
import {jianghanRoad} from './jianghan-road.js';
import {liuduqiao} from './liuduqiao.js';
import {computerMarket} from './computer-market.js';
import {friedRice} from './fried-rice.js';
import {breakfast} from './breakfast.js';
import {gallery} from './yellow-crane.js';
import {buildStudy} from './massing.js';

const {abs,hypot,PI,sin,cos}=Math;
const bridge=crossings[0].name,airport='天河机场';
const overview=194,walkFogNear=74,walkFogFar=235;

export function createWuhan({T,studio,explorer,flightBeacon,lake,lighting,advanceSun,trackSun,shadowQuality,redraw}){
  const kit=stage(T,(three,scene)=>studio(three,scene,signFont),true);
  const {scene,animate}=kit;
  const shore=ground(T,kit);
  const water=lake(T,scene,{height:sea,shore});
  fillLakes(T,scene);
  moshanBay(kit);
  const {gate,runway,terminal,flat,walls,links,bridgeFrame,lightTower}=buildStudy(T,kit);
  const avatar=explorer(kit),{body}=avatar;
  const scenic=tiemenguan(kit,body);
  const pulse={value:0};
  const flatVisit=residence(kit,body,flightBeacon,pulse);
  const hall=minzhong(kit,walls,redraw,body);
  const lakes=xibeihu(kit,walls,water.sunlight);
  lakeGarden(kit,walls);
  const south=southPark(kit,walls);
  const windows=officeWindows(T,scene);
  const offices=financialEast(kit,walls);
  const finance=financialWest(kit,walls,windows);
  const plaza=wuguang(kit,walls,windows);
  const lightWindows=windows.finish();
  const park=zhongshan(kit,walls,avatar);
  const grocery=supermarket(kit,walls);
  const junction=pangxiejia(kit,body),suite=junction.suite;
  const square=yuemachang(kit,walls);
  const snacks=wuchangStreet(kit,body);
  const pavilion=moshanPavilion(kit,body);
  const ridge=westRidge(kit,walls,body);
  const boardwalk=lakeBoardwalk(kit,body,walls);
  const trailhead=eastLakeStop(kit,walls,body);
  const cruiseLights=sightseeingBoat(kit);
  const landing=zhonghua(kit,walls);
  const quay=customs(kit,walls,body);
  const bund=riverfront(kit,walls),eastBund=riverfront(kit,walls,true);
  const hankou=oldHankou(kit,walls,body);
  const promenade=jianghanRoad(kit,walls,body),{diner,store}=promenade;
  const alley=liuduqiao(kit,walls);
  const market=computerMarket(kit,walls,body);
  const rice=friedRice(kit,walls,body);
  const middle=secondary(kit,walls,avatar);
  const school=primary(kit,walls,body),meal=breakfast(kit,walls,body);
  const travel=mobility(kit,avatar,walls,park.fun.wheel);
  scene.add(body,kit.sun.target);
  const beacon=flightBeacon(kit,gate[0],.1,gate[1],'Tianhe',pulse);
  kit.finish();
  batchFrontages(kit);
  suite.init();
  const pigeons=terracePigeons(T,scene,suite,bund);
  hall.lights();
  flatVisit.lights();
  market.lights();
  alley.lights();
  hankou.lights();
  const updateBridgeLights=lightBridge(T,scene,water);
  for(const moving of [body,flat,beacon,...flatVisit.beacons])moving.traverse(o=>o.castShadow=false);
  const detail=distanceDetail(kit);
  const p=body.position,tower=gallery(body);
  const atmosphere=lighting(T,scene,kit.sun,kit.sky,water,advanceSun);
  const updateSun=trackSun(T,kit.sun);
  let quality,elapsed=0,transitioning=false,location=bridge;
  function syncShadows(level,position){
    const changed=quality!==level;
    if(changed){
      quality=level;
      shadowQuality(kit.sun,level);
    }
    return (updateSun(water.solar.value,elapsed,transitioning,position)||changed)&&level>0;
  }

  const places={};
  for(const {name,x,z,width,yaw,length} of crossings){
    const right=width/2-.72;
    places[name]=[x-length/2*sin(yaw)+right*cos(yaw),z-length/2*cos(yaw)-right*sin(yaw),yaw];
  }
  places[airport]=[...terminal.world(0,-5.4),runway.yaw+PI];
  places['汉阳转盘']=[-98.77,59.92,-PI/2];
  for(const {id,name,entry} of parcels){
    const [x,z,heading]=entry,dock=docks.find(d=>d.id===id);
    const facing=id==='W11'?pavilion.heading:id==='W08'?0:id==='W09' ? .259 : heading;
    places[id+' '+name]=[x,z,dock?Math.atan2(x-dock.bank[0],z-dock.bank[1]):facing];
  }
  places['W05A 公寓']=[...suite.world(-5,-1.51),suite.yaw-PI/2];
  places['唐人网吧']=market.seat;
  places['磨山索道']=[...travel.lift.lower,Math.PI-.31];
  places['磨山瀑布']=waterfallView;
  places['铁门关']=[-65.91,45.7,PI];
  places['南岸嘴']=[-53.6,41.8,-PI/3];
  places['龟山电视塔']=[-78.4,49.6,PI/2];
  const stops=Object.entries(places);

  // Mirror both approaches and both sidewalks into one gallery plan.
  function bridgeGallery(x,z){
    const b=crossings[0],dx=x-b.x,dz=z-b.z,c=cos(b.yaw),s=sin(b.yaw);
    const u=abs(dx*c-dz*s);
    if(u<=2.95||u>=5.81)return;
    const d=-dx*s-dz*c,q=abs(Math.min(d,b.length-d)-1.38);
    if(q>1.47)return;
    if(u>5.08||q>(u<3.72 ? .47 : .835))return null;
    return 2.12+.299*Math.min(1,(u-2.95)/.46);
  }
  function deckAt(x,z){
    return links.some(b=>{
      const dx=x-b.x,dz=z-b.z;
      const along=-dx*sin(b.yaw)-dz*cos(b.yaw);
      return along>=0&&along<=b.length&&abs(dx*cos(b.yaw)-dz*sin(b.yaw))<b.width/2-.45;
    });
  }
  // Chase-camera rays sample every 12 cm. Limit each sample to local
  // footprints, retaining the exact contact test used by the walker.
  const cells=new Map(),cell=(i,j)=>i*2048+j;
  for(const wall of walls){
    const [x,z,w,d]=wall;
    for(let i=Math.floor((x-w-.28)/4);i<=Math.floor((x+w+.28)/4);i++)
      for(let j=Math.floor((z-d-.28)/4);j<=Math.floor((z+d+.28)/4);j++){
        const key=cell(i,j);
        if(!cells.has(key))cells.set(key,[]);
        cells.get(key).push(wall);
      }
  }
  function blocked(x,z,y){
    const nearby=cells.get(cell(Math.floor(x/4),Math.floor(z/4)));
    return !!nearby&&nearby.some(([u,v,w,d,h,cone])=>y<h+.25&&(
      cone?hypot(x-u,z-v)<w*(1-Math.max(0,y)/h)+.28:abs(x-u)<w+.28&&abs(z-v)<d+.28
    ));
  }
  function clear(x,z,streetLevel=true){
    if(!streetLevel&&suite.active)return suite.clear(x,z);
    if(!scenic.clear(x,z,streetLevel))return false;
    const bay=bayFloor(x,z);
    if(bay!==undefined)return bay!==null;
    const terrace=pavilion.surface(x,z);
    if(terrace!==undefined)return terrace!==null;
    const ledge=ridge.surface(x,z);
    if(ledge!==undefined)return ledge!==null;
    const entry=bridgeGallery(x,z);
    if(entry!==undefined)return entry!==null;
    if(!grocery.floors.clear(x,z,!streetLevel))return false;
    if(!streetLevel&&grocery.floors.upper)return true;
    return boardwalk.clear(x,z)&&terminal.clear(x,z)&&lakes.clear(x,z)&&plaza.clear(x,z,!streetLevel)&&park.clear(x,z)&&junction.clear(x,z)&&square.clear(x,z)&&snacks.clear(x,z)&&hankou.clear(x,z)&&promenade.clear(x,z,streetLevel)&&hall.clear(x,z,streetLevel)&&middle.clear(x,z,streetLevel)&&flatVisit.clear(x,z,streetLevel)&&!blocked(x,z,0)&&(land(x,z)||boardwalk.includes(x,z)||deckAt(x,z)||bund.includes(x,z)||eastBund.includes(x,z)||landing.includes(x,z));
  }
  // Use the same swept contact and side preference as Toronto. Probes
  // must not commit stair or apartment footing until a step is accepted.
  const pedestrian=walker(p,(x,z)=>clear(x,z,false)?p.y:null);
  function spawn(name){
    travel.reset();
    pedestrian.reset();
    suite.reset();
    trailhead.reset();
    pavilion.reset();
    ridge.reset();
    boardwalk.reset();
    grocery.floors.reset();
    plaza.reset();
    snacks.reset();
    quay.reset();
    promenade.reset();
    hankou.reset();
    if(!Object.hasOwn(places,name))name=bridge;
    location=name;
    const [x,z,yaw]=places[name];
    meal.reset();
    market.reset();
    rice.reset();diner.reset();store.reset();
    school.reset();
    hall.records.reset();
    hall.cinema.reset();
    hall.reset();
    middle.reset();
    middle.court.reset();
    flatVisit.spawn();
    tower.reset();
    avatar.reset();
    p.set(x,(bayFloor(x,z)??elevation(x,z))+.12,z);
    body.rotation.y=yaw+PI;
    return yaw;
  }
  function flightPose(lift,brace){
    avatar.pose(0);
    if(!lift&&!brace)return;
    const rise=Math.min(1,lift*3);
    const rig=avatar.legs[0].hip.parent;
    rig.position.y=lift-.19*brace;
    for(const {hip,knee,ankle,s} of avatar.legs){
      hip.rotation.x=-.81*brace-(s>0?.67:.04)*rise;
      knee.rotation.x=1.62*brace+(s>0?1.12:.23)*rise;
      ankle.rotation.x=-.81*brace+.45*rise;
    }
    for(const {arm,elbow,s} of avatar.arms){
      arm.rotation.x=.65*brace+(s>0?-2.97:.36)*rise;
      elbow.rotation.x=-.75*brace-.15*rise;
    }
  }
  function arrive(){
    spawn('W05A 公寓');
    suite.arrive();
    pigeons.reset();
    body.rotation.y=PI+duskYaw;
    return duskYaw;
  }
  // Travel down the final bearing. The wide shot takes in the foot of
  // the building before the focus rises to eye height on the terrace.
  const descentArc=new T.CubicBezierCurve(
    new T.Vector2(36,72),new T.Vector2(36,18),new T.Vector2(30,11.4),new T.Vector2(0,0)
  );
  const bendLength=descentArc.getLength(),sample=new T.Vector2();
  // Perspective magnifies nearby motion. Spend equal time on equal
  // ratios of distance, with a short finite approach at eye level.
  const duration=3.6,brake=.24,cruise=duration-brake/2,eyeRange=3.5;
  const zoom=distance=>Math.log1p(distance/eyeRange);
  const startHeight=120,fullZoom=zoom(bendLength+startHeight-72);
  const wideTime=()=>cruise*(1-zoom(descentArc.getPoint(.4).length())/fullZoom);
  function opening(camera,t){
    if(t>=duration)return false;
    pigeons.sync(t);
    const {lerp,smoothstep}=T.MathUtils;
    const yaw=duskYaw;
    const remaining=duration-t;
    const fraction=(remaining<brake?remaining**2/(2*brake):remaining-brake/2)/cruise;
    // A vertical tangent at the top flows into a long shallow final approach.
    const pathLeft=eyeRange*Math.expm1(fullZoom*fraction);
    if(pathLeft>bendLength)sample.set(36,72+pathLeft-bendLength);
    else descentArc.getPointAt(1-pathLeft/bendLength,sample);
    const {x:arm,y:lift}=sample;
    body.visible=arm>.7;
    camera.position.set(p.x+sin(yaw)*arm,p.y+1.34+lift,p.z+cos(yaw)*arm);
    // Tilt through the whole shot without changing the lens at the bend.
    const towards=Math.atan2(lift+9.8*smoothstep(arm,0,33),arm);
    const overhead=lerp(.31,.255,smoothstep(lift,72,startHeight));
    const pitch=lerp(.144,towards,smoothstep(arm,0,16))+overhead*smoothstep(lift,26,72);
    camera.rotation.set(-pitch,yaw,0,'YXZ');
    camera.fov=63;
    camera.near=.055+lift*.003;
    camera.far=1805+lift;
    camera.updateProjectionMatrix();
    scene.fog.near=walkFogNear+lift;
    scene.fog.far=walkFogFar+lift*2;
    return true;
  }
  // Only Orbit -> Walk adds this approach. Sample the rendered orbit before
  // Walk replaces its focus, then join the normal descent at its vertical speed.
  function orbitEntry(camera,focus){
    const {smoothstep,lerp}=T.MathUtils;
    const start=camera.position.clone(),anchor=focus.clone();
    const range=start.distanceTo(anchor),lens=camera.fov,near=camera.near;
    const offset=start.sub(anchor);
    const tilt={x:-Math.atan2(offset.y,Math.hypot(offset.x,offset.z)),y:Math.atan2(offset.x,offset.z)};
    const heading=duskYaw,turn=Math.atan2(sin(heading-tilt.y),cos(heading-tilt.y));
    const top=Math.max(overview*1.4,range*1.28,236/camera.aspect);
    const rise=.86+.36*Math.log(top/range);
    const endpoint=camera.clone();
    opening(endpoint,0);
    const drop=top-endpoint.position.y;
    const speed=(eyeRange+bendLength+startHeight-72)*fullZoom/cruise;
    const fall=Math.min(1.7,Math.log(top/endpoint.position.y)*1.3);
    const total=rise+fall;
    const fogNear=range+310,fogFar=fogNear+600;
    return (shot,t)=>{
      if(t>=total)return opening(shot,t-total);
      pigeons.sync(0);
      const up=smoothstep(t,0,rise),down=smoothstep(t,rise,total);
      const sweep=smoothstep(t,rise*.65,total);
      const angle=tilt.y+turn*smoothstep(t,0,total);
      const pitch=lerp(tilt.x,-PI/2,up);
      if(t<rise){
        const radius=range*Math.pow(top/range,up);
        shot.position.set(sin(angle)*cos(pitch),-sin(pitch),cos(angle)*cos(pitch))
          .multiplyScalar(radius).addScaledVector(anchor,1-up);
      }else{
        const u=(t-rise)/fall;
        shot.position.set(0,top-drop*down+speed*fall*u*u*(1-u),0);
      }
      shot.position.x+=endpoint.position.x*sweep;
      shot.position.z+=endpoint.position.z*sweep;
      shot.rotation.set(lerp(pitch,endpoint.rotation.x,down),angle,0,'YXZ');
      shot.fov=lerp(lens,endpoint.fov,down);
      shot.near=lerp(near,endpoint.near,sweep);
      shot.far=1800+shot.position.y+range*(1-up);
      shot.updateProjectionMatrix();
      const lift=shot.position.y-p.y-1.34;
      scene.fog.near=lerp(fogNear,walkFogNear+lift,sweep);
      scene.fog.far=lerp(fogFar,walkFogFar+lift*2,sweep);
      return true;
    };
  }
  function riverGrade(x,z,level){
    return park.grade(x,z,landing.grade(x,z,eastBund.grade(x,z,bund.grade(x,z,level))));
  }
  function move(dx,dz,h,dt,reduced){
    if(travel.subway.active)return travel.subway.move(dx,dz);
    if(travel.locked)return;
    if(travel.mounted){dx*=1.82;dz*=1.82}
    if(middle.court.active()){
      if(hypot(dx,dz)<.0001&&!h)return;
      middle.court.reset();
    }
    if(suite.active){
      if(suite.moving)return;
      const {x,z}=p;
      pedestrian.move(dx,dz,0);
      const dist=hypot(p.x-x,p.z-z);
      suite.step(dist);
      if(dist>.0001)body.rotation.y=Math.atan2(p.x-x,p.z-z);
      avatar.pose(dist,false,0,reduced,null,dt);
      return;
    }
    if(hall.cinema.active)return;
    if(hypot(dx,dz)>.0001||h){pavilion.reset();ridge.reset();boardwalk.reset();quay.close();snacks.reset()}
    if(hankou.rest.seated&&(hypot(dx,dz)>.0001||h))hankou.rest.reset();
    if(hall.records.active||market.active||meal.active||rice.active||diner.active||store.active||school.browsing||flatVisit.viewing){
      if(hypot(dx,dz)<.0001&&!h)return;
      hall.records.reset();
      market.reset();
      if(meal.active)meal.reset();
      rice.reset();diner.reset();store.reset();
      school.reset();
      flatVisit.reset();
    }
    if(tower.active){tower.move(dz);return}
    const x=p.x,z=p.z;
    const span=crossings[0],c=cos(span.yaw),s=sin(span.yaw);
    const d=-(x-span.x)*s-(z-span.z)*c;
    if(d>2.7&&d<span.length-2.7&&(p.y>.5||d>21)){
      // Slide along the curb rail rather than letting the player walk
      // through it. The sidewalk remains accessible from both approaches.
      const side=(x-span.x)*c-(z-span.z)*s;
      const next=side+dx*c-dz*s,sign=Math.sign(side);
      const limit=abs(side)>halfRoad?Math.max(halfRoad+.24,sign*next):Math.min(halfRoad-.24,sign*next);
      const correction=sign*limit-next;
      if(sign){dx+=correction*c;dz-=correction*s}
    }
    pedestrian.move(dx+(h?0:plaza.carry(x,z,dt)),dz,0);
    const ground=bayFloor(p.x,p.z)??scenic.footing(p.x,p.z)??pavilion.surface(p.x,p.z)??ridge.surface(p.x,p.z)??grocery.floors.floor(p.x,p.z,junction.grade(p.x,p.z,riverGrade(p.x,p.z,elevation(p.x,p.z))));
    const groundY=hall.floor(p.x,p.z,market.floor(p.x,p.z,promenade.floor(p.x,p.z,ground)));
    const grade=plaza.floor(p.x,p.z,middle.floor(p.x,p.z,rice.floor(p.x,p.z,groundY)));
    p.y=(bridgeGallery(p.x,p.z)??flatVisit.floor(p.x,p.z,school.floor(p.x,p.z,grade))+.12)+h;
    const dist=hypot(p.x-x,p.z-z);
    if(dist>.0001)body.rotation.y=Math.atan2(p.x-x,p.z-z);
    avatar.pose(dist,false,h,reduced,null,dt);
    travel.pose(dist,reduced);
    if(!dist)return;
    let best=Infinity;
    for(const [name,[a,b]] of stops){
      const d=hypot(p.x-a,p.z-b);
      if(d<best){best=d;location=name}
    }
  }
  const pointOnRay=new T.Vector3();
  function frame(camera,focus,walk,dt=1/60){
    if(walk&&travel.subway.active){travel.frame(camera);return}
    if(walk&&travel.locked)travel.frame(camera);
    else if(walk&&suite.active)suite.frame(camera);
    else if(walk&&hall.cinema.active){hall.cinema.frame(camera,reduceSigns);body.visible=false}
    else if(walk&&hall.records.active){hall.records.frame(camera);body.visible=false}
    else if(walk&&meal.active)meal.frame(camera);
    else if(walk&&tower.active)tower.frame(camera,focus);
    else if(walk&&grocery.floors.follows(p))body.visible=grocery.floors.follow(camera,focus,dt)>.7;
    else if(walk&&bridgeGallery(p.x,p.z)){
      camera.position.copy(p);
      camera.position.y+=1.27;
      camera.rotateX(.068);
      body.visible=false;
    }
    else if(walk&&!scenic.frame(camera)&&!pavilion.frame(camera)&&!ridge.frame(camera)&&!boardwalk.frame(camera)&&!trailhead.frame(camera)&&!snacks.frame(camera)&&!quay.frame(camera)&&!hankou.rest.frame(camera)&&!store.frame(camera)&&!diner.frame(camera)&&!promenade.frame(camera,body)&&!hall.frame(camera,focus)&&!market.frame(camera,focus)&&!rice.frame(camera,focus)&&!flatVisit.frame(camera,focus)&&!school.frame(camera,focus)&&!middle.frame(camera,focus)){
      const n=Math.ceil(camera.position.distanceTo(focus)/.12);
      const onSteps=p.y<0&&(bund.includes(p.x,p.z)||eastBund.includes(p.x,p.z)||landing.includes(p.x,p.z));
      for(let i=1;i<=n;i++){
        const v=pointOnRay.lerpVectors(focus,camera.position,i/n);
        const surface=onSteps&&!land(v.x,v.z)?sea:scenic.footing(v.x,v.z)??elevation(v.x,v.z);
        if((v.y<5&&bridgeGallery(v.x,v.z)===null)||!terminal.clear(v.x,v.z,v.y)||finance.overhead(v)||plaza.overhead(v)||grocery.overhead(v)||!junction.clear(v.x,v.z)||v.y<grocery.grade(v.x,v.z,junction.grade(v.x,v.z,riverGrade(v.x,v.z,surface)))+.26||!flatVisit.clear(v.x,v.z,true)||!square.clear(v.x,v.z,v.y)||!snacks.clear(v.x,v.z)||!hankou.clear(v.x,v.z,v.y)||(!grocery.floors.upper&&blocked(v.x,v.z,v.y))){
          camera.position.lerp(focus,1-(i-1)/n);
          break;
        }
      }
      body.visible=camera.position.distanceTo(focus)>.7;
    }
    lakes.detail(camera.position,pulse.value);
    plaza.detail(camera.position);
    grocery.detail(camera.position);
    snacks.detail(camera.position,pulse.value,reduceSigns);
    eastBund.detail(camera.position,pulse.value);
    bund.detail(camera.position,pulse.value);
    hankou.detail(camera.position,pulse.value);
    promenade.detail(camera.position,pulse.value);
    hall.detail(camera.position);
    rice.detail(camera.position,pulse.value);
    market.detail(camera.position);
    alley.detail(camera.position,pulse.value,reduceSigns);
    meal.lights(reduceSigns?0:pulse.value);
    bridgeFrame(camera.position,focus,walk);
    if(!walk){
      scene.fog.near=camera.position.distanceTo(focus)+310;
      scene.fog.far=scene.fog.near+600;
    }
  }
  let previewTime=false;
  function traffic(seconds){
    previewTime=true;
    travel.traffic(seconds);
    for(const fn of animate)fn(seconds);
  }
  let reduceSigns=false;
  function update(dt,walk,time,reduced,elapsedSeconds=dt){
    reduceSigns=reduced;
    if(walk&&travel.subway.active){
      travel.subway.update(elapsedSeconds,reduced,water.solar.value);
      return;
    }
    body.visible=beacon.visible=walk;
    for(const light of flatVisit.beacons)light.visible=walk;
    flatVisit.slide(dt,reduced);
    if(walk)trailhead.update(elapsedSeconds);else trailhead.reset();
    suite.update(Math.min(.25,elapsedSeconds),reduced||!walk);
    pigeons.update(reduced?0:Math.min(.1,elapsedSeconds),p);
    if(walk)store.update(elapsedSeconds,reduced);
    if(!walk&&hankou.active)hankou.reset();
    if(!walk&&meal.active)meal.reset();
    if(!walk&&!redraw&&hall.records.active)hall.records.reset();
    hall.records.update(pulse.value);
    if(!walk&&!redraw)hall.cinema.reset();
    else if(walk)hall.cinema.update(Math.min(.25,elapsedSeconds),reduced);
    if(!walk){market.reset();middle.court.reset();rice.reset();diner.reset();store.reset();school.reset();flatVisit.reset()}
    if(previewTime){travel.resetTraffic(pulse.value);previewTime=false}
    pulse.value+=reduced?0:dt;
    for(const fn of animate)fn(pulse.value);
    if(!walk&&travel.locked)travel.reset();
    travel.update(elapsedSeconds,reduced,walk);
    if(!reduced){park.animate(pulse.value);plaza.animate(pulse.value)}
    elapsed+=dt;
    water.clock.value+=dt*(reduced?.4:1);
    transitioning=atmosphere(time,dt,reduced);
    if(!walk){quay.close();snacks.reset()}
    else snacks.update(dt,reduced);
    quay.clock(water.solar.value);
    finance.clock(water.solar.value);
    junction.light(water.sunlight.value);
    offices.light(water.sunlight.value);
    lightWindows(water.sunlight.value);
    updateBridgeLights();
    flatVisit.light(water.sunlight.value);
    market.light(water.sunlight.value);
    hall.light(water.sunlight.value);
    cruiseLights(water.sunlight.value);
    alley.light(water.sunlight.value);
    hankou.update(water.sunlight.value);
    lightTower(water.sunlight.value);
    scene.background.copy(scene.fog.color);
    scene.fog.near=walk?walkFogNear:490;
    scene.fog.far=walk?walkFogFar:1450;
  }
  function dispose(){
    hankou.dispose();
    hall.records.dispose();
    shore.dispose();
    scene.add(travel.subway.scene);
    kit.dispose();
  }
  return {drawMap,detail,wideTime,scene,water,syncShadows,elevation,overview,body,beacon,runway,places,bridge,airportLink:crossings[3].name,spawn,arrive,opening,orbitEntry,flightPose,update,move,frame,dispose,clear,traffic,
    get location(){return travel.lift.active?'磨山索道':travel.subway.active?travel.subway.hint().split(' · ')[0]:location},
    travel,pavilion,ridge,boardwalk,trailhead,suite,south,terminal,offices,lakes,finance,plaza,park,grocery,junction,square,snacks,landing,quay,tower,meal,rice,diner,store,market,hall,hankou,bund,eastBund,promenade,alley,school,flatVisit,court:middle.court,
    atGate:()=>hypot(p.x-gate[0],p.z-gate[1])<1.22,
    guide:()=>''};
}
