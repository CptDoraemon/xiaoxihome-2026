import {mixSeconds} from './src/wuhan/hot-dry-noodles.js';
import {squareStop} from './src/wuhan/arterial.js';
import {upper,islets,top as lakeLevel} from './src/highlands.js';
import {tourSeconds} from './src/helicopter.js';
import {walker} from './src/contact.js';
import {gaits,footMotion} from './src/locomotion.js';
import {cabinPuppy} from './src/puppy.js';
import {viewRange} from './src/view-range.js';
import {spatialResolve} from './src/resolve.js';
import {guards,guardianRise,trails,pad} from './src/valley-trails.js';
import {walks} from './src/promenades.js';
import {bridgeWalk} from './bridge-walk.mjs';
import {walkEntry,walkSpawn} from './src/walk-entry.js';
import {chaseDistance,walkCamera,indoorWalk,lakePitch,orbitFloor} from './src/camera.js';
import {woods,islandView,fallsRegion,tunnelEnd,field} from './src/regions.js';
// Use a local copy of the pinned Three.js module for offline checks.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {world,places} from './src/world.js';
import {lighting,solarClock,shadowQuality,trackSun} from './src/lighting.js';
import {studio,lake} from './src/studio.js';
import {explorer} from './src/explorer.js';
import {flightBeacon} from './src/ferry.js';
import {craneWalk} from './src/wuhan/yuemachang.js';
import {gardenWalk,streets,docks,metro,shelters} from './src/wuhan/streets.js';
import {land} from './src/wuhan/ground.js';
import {busPose,circuit,station,vehicle,roadDistance,halfRoad,elevation,sea,summits} from './src/wuhan/ring.js';
import './wuhan-plan.mjs';
import {checkCrossing} from './wuhan-crossing.mjs';
import {checkWuhanTraffic} from './wuhan-traffic.mjs';
import {createWuhan} from './src/wuhan/index.js';
import {streetTune} from './src/wuhan/old-hankou.js';
import {islands,crossings,parcels,point as sheetPoint} from './src/wuhan/layout.js';
const T=await import(pathToFileURL(process.argv[2]));
// The first camera sample must reproduce the old view, and the last one
// must hand control back to the ordinary chase lens without a jump.
for(const aspect of [390/844,16/9]){
  const camera=new T.PerspectiveCamera(47,aspect,.45,2600);
  const fog=new T.Fog(0xffffff,103,337);
  const focus=new T.Vector3(43,2.6,-102);
  camera.position.set(81,11,-92);
  camera.lookAt(focus);
  camera.projectionMatrix.elements[9]=.36;
  const eye=camera.position.clone(),rotation=camera.quaternion.clone();
  const entry=walkEntry(T,camera,focus,fog,0);
  const [x,z]=places['City Hall'];
  const follow=new T.Vector3(x,1.05,z);
  const {yaw,pitch}=walkSpawn;
  const end=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(5).add(follow);
  for(let i=0;i<=270;i++){
    focus.copy(follow);
    camera.position.copy(end);
    camera.lookAt(focus);
    camera.fov=52;camera.near=.16;camera.updateProjectionMatrix();
    fog.near=103;fog.far=337;
    const moving=entry(i/100);
    assert.equal(moving,i<270);
    assert.ok(camera.position.y>1&&camera.projectionMatrix.elements.every(Number.isFinite));
    if(i===0){
      assert.ok(camera.position.distanceTo(eye)<1e-6&&camera.quaternion.angleTo(rotation)<1e-6);
      assert.equal(camera.projectionMatrix.elements[9],.36);
    }
    if(i===125){
      camera.updateMatrixWorld();
      for(const x of [-35,35])for(const z of [-35,35]){
        const p=new T.Vector3(x,0,z).project(camera);
        assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1,'Satellite view must fit the city');
      }
    }
    if(i>=269)assert.ok(camera.position.distanceTo(end)<.01&&Math.abs(camera.fov-52)<.01);
  }
}
console.log('Walk arrival framing and camera continuity passed');
// Exercise the two rendering paths without requiring a GL context.
{
  const stage=new T.Scene(),moving=new T.Mesh(new T.BoxGeometry()),sky=new T.Mesh();
  sky.userData.horizon=true;
  moving.layers.enable(2);
  moving.material.onBeforeCompile=shader=>{shader.previousHook=true;};
  stage.add(moving,sky);
  const cull=viewRange(T,stage),eye=new T.Vector3();
  moving.position.x=sky.position.x=400;
  cull(eye);
  assert.equal(moving.layers.mask,0);
  assert.equal(moving.visible,true);
  assert.equal(sky.layers.mask,1);
  moving.position.x=380;
  cull(eye);
  assert.equal(moving.layers.mask,5);
  const shader={vertexShader:'void main(void){}',fragmentShader:'void main(){}'};
  moving.material.onBeforeCompile(shader);
  assert.ok(shader.previousHook);
  assert.match(shader.vertexShader,/void lakeVertex/);
  assert.match(shader.fragmentShader,/discard/);

  const target=new T.WebGLRenderTarget(320,180),resolve=spatialResolve(T,target);
  const draws=[],renderer={
    setRenderTarget(t){this.size=t?[t.width,t.height]:null;},
    render(){draws.push(this.size);}
  };
  resolve.resize(1280,720);
  resolve.draw(renderer);
  assert.deepEqual(draws,[[1280,720],null]);
  draws.length=0;
  resolve.resize(320,180);
  resolve.draw(renderer);
  assert.deepEqual(draws,[null]);
  resolve.dispose();
  target.dispose();
}
globalThis.document={createElement:()=>({getContext:()=>({save(){},restore(){},rotate(){},translate(){},createRadialGradient:()=>({addColorStop(){}}),scale(){},fillRect(){},fillText(){},clearRect(){},arc(){},
  getImageData(x,y,w,h){return {data:new Uint8ClampedArray(w*h*4)}},beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},closePath(){},bezierCurveTo(){},stroke(){},fill(){}})})};
const scene=new T.Scene(),map=world(T,scene);
{
  const advanceSun=solarClock(T),reference=new T.Scene();
  reference.fog=new T.Fog(0,120,310);
  reference.userData.lanterns=[];
  const sun=new T.DirectionalLight(),sky=new T.HemisphereLight(),water=lake(T,reference);
  const light=lighting(T,reference,sun,sky,water,advanceSun);
  const city=createWuhan({T,studio,explorer,flightBeacon,lake,lighting,advanceSun,trackSun,shadowQuality});
  const {wuhanGroups,locationLabel,locationIcon,lanParty}=await import('./src/location-list.js');
  const apartments=Object.keys(city.places).filter(key=>locationLabel(key)==='公寓');
  assert.equal(apartments.length,2);
  assert.ok(apartments.every(key=>locationIcon(key)==='house'));
  assert.notDeepEqual(city.places[apartments[0]],city.places[apartments[1]]);
  assert.deepEqual(wuhanGroups.flatMap(([,names])=>names).sort(),Object.keys(city.places).sort());
  assert.equal(islands.length,4);
  assert.equal(new Set(parcels.map(p=>p.id)).size,31);
  assert.ok(!('labels' in city),'No planning overlay in Wuhan');
  const rims=islands.flatMap(i=>i.rim);
  const extents=[0,1].map(i=>Math.max(...rims.map(p=>p[i]))-Math.min(...rims.map(p=>p[i])));
  assert.ok(Math.abs(extents[0]-222.61)<.01&&Math.abs(extents[1]-164.948)<.01);
  console.log('Current land bounds',extents.map(x=>x.toFixed(1)));
  // Flood-fill a quarter-unit grid from the bridge to catch isolated entrances.
  const visited=new Uint8Array(1024*1024),queue=[];
  const step=.25;
  const cell=(x,z)=>(Math.round(z/step)+512)*1024+Math.round(x/step)+512;
  const start=cell(...city.places[city.bridge]);
  visited[start]=2;queue.push(start);
  for(let n=0;n<queue.length;n++){
    for(const offset of [1,-1,1024,-1024]){
      const k=queue[n]+offset;
      if(visited[k])continue;
      visited[k]=1;
      if(!city.clear((k%1024-512)*step,((k>>10)-512)*step))continue;
      visited[k]=2;
      queue.push(k);
    }
  }
  for(const [name,pos] of Object.entries(city.places)){
    assert.ok(city.clear(...pos),name+' blocked');
    assert.equal(visited[cell(...pos)],2,name+' disconnected');
  }
  for(const {holes} of islands)for(const loop of holes){
    const center=[0,1].map(i=>loop.reduce((sum,p)=>sum+p[i],0)/loop.length);
    assert.ok(!city.clear(...center),'Inland water must not be walkable');
  }
  city.spawn('W01 黄鹤楼');
  const visitor=city.body.position,door=visitor.clone();
  assert.equal(city.tower.action(),'登黄鹤楼');
  for(const aspect of [390/844,1,16/9,1203/418]){
    const camera=new T.PerspectiveCamera(63,aspect,.055,1800);
    const yaw=city.tower.visit(aspect);
    camera.rotation.set(-city.tower.pitch,yaw,0,'YXZ');
    city.tower.frame(camera,visitor.clone().setY(visitor.y+.96));
    camera.updateMatrixWorld();
    const [x,z]=summits[0];
    const ring=new T.Vector3(x,elevation(x,z)+13,z).project(camera);
    assert.ok(Math.abs((ring.x+1)/2-1/3)<.005&&Math.abs(ring.y)<1,'TV tower framing');
    city.tower.visit(aspect);
  }
  city.tower.visit(16/9);
  assert.equal(city.tower.action(),'下楼');
  assert.ok(Math.abs(visitor.y-city.elevation(...summits[1])-.12-3*2.25)<.01);
  const eye=visitor.clone().setY(visitor.y+1.08);
  city.scene.updateMatrixWorld(true);
  {
    const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
    function verifyPaving(name,prefix,count){
      const ground=city.scene.getObjectByName(name);
      const {position,uv}=ground.geometry.attributes;
      assert.equal(uv.count,position.count);
      assert.ok(uv.array.every(v=>v>=0&&v<=1),name+' covers the whole bank');
      const sample=(x,z)=>{
        ray.ray.origin.set(x,30,z);
        return ray.intersectObject(ground,false);
      };
      const lots=parcels.filter(p=>p.id.startsWith(prefix));
      assert.equal(lots.length,count);
      for(const {id,entry:[x,z]} of lots){
        const hits=sample(x,z);
        assert.ok(hits.length&&hits.every(hit=>Math.abs(hit.point.y-elevation(x,z))<.115),id+' paved approach');
      }
      return sample;
    }
    const sample=verifyPaving('汉口街坊铺装','H',19);
    for(const {x,z} of metro.slice(0,2))assert.equal(sample(x,z).length,0,'Open metro stairs');
    for(const hole of islands[0].holes){
      const mid=i=>hole.reduce((s,p)=>s+p[i],0)/hole.length;
      assert.equal(sample(mid(0),mid(1)).length,0,'Open Xibeihu basin');
    }
    console.log('Hankou paving, 19 approaches, twin lakes and station cutouts passed');
    const eastSample=verifyPaving('武昌街坊铺装','W',12);
    for(const [x,z] of [[metro[2].x,metro[2].z],[71,35],[106,36],[120,38]]){
      assert.equal(eastSample(x,z).length,0,'Open subway, East Lake and Moshan spillway');
    }
    console.log('Wuchang paving, 12 approaches, metro, lake and spillway cutouts passed');
  }
  const landmark=city.scene.getObjectByName('黄鹤楼');
  for(const t of [0,.5,1]){
    const {x,z,length,yaw}=crossings[0];
    const dir=new T.Vector3(x-t*length*Math.sin(yaw),1,z-t*length*Math.cos(yaw)).sub(eye);
    const sight=new T.Raycaster(eye,dir.normalize(),0,6);
    assert.equal(sight.intersectObject(landmark,true).length,0,'West gallery bridge sightline');
  }
  const perch=visitor.clone();
  for(const sign of [1,-1]){
    city.move(3,sign*4,0,1/60,false);
    assert.ok(visitor.distanceTo(perch)<.63);
  }
  city.tower.visit(16/9);
  assert.ok(visitor.distanceTo(door)<.001);
  city.tower.visit(16/9);
  city.spawn(city.bridge);
  assert.ok(!city.tower.active&&!city.tower.action());
  console.log('C01 gallery entry, bridge sightlines, rail limits and return passed');
  function timedRun(name,x,z,yaw,length){
    const motion=footMotion(),dt=1/60;
    city.body.position.set(x,.12+city.elevation(x,z),z);
    const dx=-Math.sin(yaw),dz=-Math.cos(yaw);
    let frames=0;
    while(Math.hypot(city.body.position.x-x,city.body.position.z-z)<length){
      assert.ok(++frames<(length/gaits.Run.speed+1)*60,name+' obstructed');
      const [u,v]=motion.step(dt,dx*gaits.Run.speed,dz*gaits.Run.speed);
      city.move(u,v,0,dt,false);
    }
    assert.ok(Math.hypot(city.body.position.x-x-dx*length,city.body.position.z-z-dz*length)<.1);
    console.log(name,length.toFixed(1),'units',(frames*dt).toFixed(2),'s');
  }
  for(const {name,x,z,width,yaw,length} of crossings){
    for(const side of [1,-1]){
      const offset=side*(width/2-.72);
      const a=x+offset*Math.cos(yaw),b=z-offset*Math.sin(yaw);
      timedRun(name,a,b,yaw,length);
      timedRun(name+' return',a-length*Math.sin(yaw),b-length*Math.cos(yaw),yaw+Math.PI,length);
    }
  }
  {
    const {x,z,yaw,length}=crossings[0],c=Math.cos(yaw),s=Math.sin(yaw);
    const p=city.body.position;
    for(const k of [-1,1])for(const d of [1.38,length-1.38]){
      const X=x-d*s,Z=z-d*c;
      p.set(X+2.68*k*c,2.12,Z-2.68*k*s);
      const step=n=>city.move(n*k*c,-n*k*s,0,1/60,false);
      for(let i=0;i<34;i++)step(.05);
      assert.ok(Math.abs(p.y-2.419)<.001&&Math.hypot(p.x-X,p.z-Z)>4.36,'gallery threshold');
      for(let i=0;i<22;i++)step(.05);
      assert.ok(Math.hypot(p.x-X,p.z-Z)<5.09,'gallery sill');
      for(let i=0;i<48;i++)step(-.05);
      assert.ok(Math.hypot(p.x-X,p.z-Z)<2.77,'gallery exit');
    }
    city.spawn(city.bridge);
    console.log('Four bridge galleries passed');
  }
  // Use the same axle pose as the red double-decker. Check the full
  // swept footprint at the tight turns and both continuous sidewalks.
  const deck=city.places[city.bridge];
  assert.ok(Math.abs(elevation(...deck)+.12-sea-9)<.01);
  for(const [i,p] of summits.entries())assert.ok(Math.abs(elevation(...p)+.12-sea-(14-i))<.01);
  const previous=new Map();
  let swept=0;
  for(let s=0;s<circuit;s+=.1){
    const {x,z,yaw,pitch}=busPose(s);
    assert.ok(Math.abs(pitch)<.4,'Excessive bus pitch at '+s);
    for(const o of [-vehicle.width/2-.05,vehicle.width/2+.05]){
      for(const l of [-vehicle.length/2,0,vehicle.length/2]){
        const u=x+o*Math.cos(yaw)-l*Math.sin(yaw),v=z-o*Math.sin(yaw)-l*Math.cos(yaw);
        assert.ok(city.clear(u,v),'Bus conflict at '+s);
        swept=Math.max(swept,roadDistance(u,v));
      }
    }
    for(const side of [-2.68,2.68]){
      const p=station(s,side),y=elevation(p.x,p.z);
      assert.ok(city.clear(p.x,p.z),'Sidewalk obstruction at '+s);
      assert.ok(!previous.has(side)||Math.abs(previous.get(side)-y)<.16,'Step at '+s);
      previous.set(side,y);
    }
  }
  assert.ok(swept<halfRoad);
  // Bring each instance into the upper and lower decks' common local box.
  // A clear road surface alone does not guarantee headroom on a tight turn.
  const han=city.scene.getObjectByName('江汉一桥');
  const hanLength=crossings[1].length;
  for(const t of [.25,.5,.75]){
    const origin=new T.Vector3(0,sea+.1-han.position.y,-hanLength*t).applyMatrix4(han.matrixWorld);
    const probe=new T.Raycaster(origin,new T.Vector3(0,1,0),0,10);
    const hits=probe.intersectObject(han,true);
    // At midspan this vertical ray starts inside the solid pier.
    if(t!==.5)assert.ok(hits.length&&hits[0].distance>7.3,'Jianghan underside at '+t);
    const across=new T.Vector3(1,0,0).transformDirection(han.matrixWorld);
    origin.addScaledVector(across,-5).setY(sea+1);
    const blocked=new T.Raycaster(origin,across,0,10).intersectObject(han,true).length>0;
    assert.equal(blocked,t===.5,'Only the central pier should interrupt the channel');
  }
  const details=[],instance=new T.Matrix4(),relative=new T.Matrix4(),bounds=new T.Box3();
  for(const name of ['江汉一桥','汉阳转盘','龟山山林','龟山电视塔']){
    city.scene.getObjectByName(name).traverse(part=>{
      if(!part.isMesh)return;
      if(!part.geometry.boundingBox)part.geometry.computeBoundingBox();
      for(let i=0;i<(part.isInstancedMesh?part.count:1);i++){
        if(part.isInstancedMesh)part.getMatrixAt(i,instance);
        else instance.identity();
        details.push([part.geometry.boundingBox,part.matrixWorld.clone().multiply(instance),name,
          part.name==='Guishan slopes'||name==='汉阳转盘'?part.geometry:null]);
      }
    });
  }
  const busSpace=new T.Box3(new T.Vector3(-.69,0,-2.28),new T.Vector3(.69,2.76,2.28));
  const inverse=new T.Matrix4();
  for(let s=-31;s<11;s+=.1){
    const {x,y,z,pitch,yaw}=busPose(s);
    inverse.makeRotationFromEuler(new T.Euler(pitch,yaw,0,'YXZ')).setPosition(x,y+.13,z).invert();
    for(const [box,matrix,name,geometry] of details){
      bounds.copy(box).applyMatrix4(relative.multiplyMatrices(inverse,matrix));
      if(!busSpace.intersectsBox(bounds))continue;
      // The continuous shoreline wraps the road, so its overall box contains the bus.
      assert.ok(geometry,name+' clips route 64 at '+s+' '+matrix.elements.slice(12,15));
      const tri=new T.Triangle();
      const {index,attributes:{position}}=geometry;
      const vertex=(v,i)=>v.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(relative);
      for(let i=0;i<(index??position).count;i+=3){
        vertex(tri.a,i);vertex(tri.b,i+1);vertex(tri.c,i+2);
        assert.ok(!busSpace.intersectsTriangle(tri),name+' clips route 64 at '+s+' '+matrix.elements.slice(12,15));
      }
    }
  }
  console.log('C03 two bridge openings and double-decker clearance through Hanyang passed');
  checkCrossing(T,city);
  assert.deepEqual(station(circuit),station(0));
  console.log('64 loop',circuit.toFixed(2),'max swept offset',swept.toFixed(3),'both sidewalks passed');
  // A flood fill over open land can miss an unconnected door. Follow the
  // actual paths from the ring, including each signed public entrance.
  const network=new Map(),connected=new Set(),keyOf=([x,z])=>x+','+z;
  for(const {points,width,kind} of streets){
    for(const [i,p] of points.entries()){
      const k=keyOf(p);
      if(!network.has(k))network.set(k,new Set());
      if(roadDistance(...p)<3.4)connected.add(k);
      if(!i)continue;
      const a=points[i-1],from=keyOf(a);
      network.get(from).add(k);network.get(k).add(from);
      const dx=p[0]-a[0],dz=p[1]-a[1],d=Math.hypot(dx,dz);
      assert.ok(d>0);
      for(const offset of [0,-.46,.46,.1-width/2,width/2-.1]){
        const n=Math.ceil(d/.075);
        for(let j=0;j<=n;j++){
          const x=a[0]+dx*j/n+dz*offset/d,z=a[1]+dz*j/n-dx*offset/d;
          assert.ok(city.clear(x,z),kind+' blocked at '+x+','+z);
        }
      }
    }
  }
  for(const k of connected)for(const adjacent of network.get(k))connected.add(adjacent);
  for(const {id,entry,outline} of parcels){
    assert.ok(connected.has(keyOf(entry)),id+' has no street link');
    assert.ok(outline.every(p=>land(...p)),id+' extends into water');
  }
  assert.deepEqual(metro.map(s=>s.name),['武胜路','江汉路','螃蟹岬']);
  for(const {x,z,levels} of metro){
    assert.equal(levels.length,3);
    assert.ok(!city.clear(x,z)&&city.clear(x,z+1.5));
    assert.ok(levels.every((l,i)=>l.y+l.height/2<(i?levels[i-1].y-levels[i-1].height/2:sea)));
  }
  for(const {name,at:[x,z]} of shelters)assert.ok(city.clear(x,z+1.12),name);
  for(const {id,x,z,yaw,width,length,end,bank,access} of docks){
    const east=id==='H19'?1:-1;
    assert.ok(connected.has(keyOf(bank))&&land(...bank));
    assert.ok((end[0]-x)*east>0,id+' quay direction');
    for(let d=0;d<length;d+=.1){
      const c=Math.cos(yaw),s=Math.sin(yaw),u=x-d*s,v=z-d*c;
      assert.ok(land(u-2*c,v+2*s)&&!land(u-(width/2-.1)*c,v+(width/2-.1)*s),id+' shore alignment');
    }
    const heading=city.spawn(Object.keys(city.places).find(k=>k.startsWith(id+' ')));
    const pos=city.body.position;
    function advance(angle,run){
      const n=Math.ceil(run/.05);
      for(let i=0;i<n;i++)city.move(-run/n*Math.sin(angle),-run/n*Math.cos(angle),0,1/60,false);
    }
    advance(heading,Math.hypot(pos.x-access.x,pos.z-access.z));
    advance(access.yaw,access.length);
    assert.ok(Math.hypot(pos.x-x,pos.z-z)<.01,id+' quay entrance');
    advance(yaw,length-.55);
    assert.ok(Math.hypot(pos.x-end[0],pos.z-end[1])<.65&&pos.y<-1,id+' ramp alignment');
  }
  const [north,south]=docks.map(d=>d.end);
  const channelLength=Math.hypot(north[0]-south[0],north[1]-south[1]);
  assert.ok(channelLength>30);
  console.log('Wharf separation',channelLength.toFixed(2));
  assert.ok(Math.abs(crossings[3].length-28.78)<.02);
  const {origin:[rx,,rz],yaw:runwayYaw}=city.runway;
  for(const [edge,start,finish] of [[2.6,-18,18],[-2.6,-18,18],[-5,-2,12]]){
    for(let d=start;d<=finish;d+=.1){
      const x=rx+edge*Math.cos(runwayYaw)+d*Math.sin(runwayYaw);
      const z=rz-edge*Math.sin(runwayYaw)+d*Math.cos(runwayYaw);
      assert.ok(land(x,z)&&city.clear(x,z),'Tianhe runway or taxiway obstructed at '+d);
    }
  }
  for(let i=-54;i<=56;i++){
    assert.ok(city.clear(...city.terminal.world(0,i/10)),'Tianhe aisle '+i);
  }
  assert.ok(!city.clear(...city.terminal.world(3.91,0)));
  assert.ok(!city.clear(...city.terminal.world(2.28,11.6)));
  {
    const heading=city.spawn('天河机场');
    assert.ok(!city.atGate());
    for(let i=0;i<72;i++)city.move(-.08*Math.sin(heading),-.08*Math.cos(heading),0,1/60,false);
    assert.ok(city.atGate(),'Airport spawn faces the indoor beacon');
    city.spawn('机场联络桥');
    const p=city.body.position;
    const approach=streets.find(({points:[[x,z]]})=>x===crossings[3].x&&z===crossings[3].z);
    for(const [x,z] of [...approach.points,city.terminal.world(0,2),city.terminal.world(0,0)]){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.05);
      for(let i=n;i>0;i--)city.move((x-p.x)/i,(z-p.z)/i,0,1/60,false);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.01,'Bridge to terminal');
    }
    assert.ok(city.atGate());
  }
  const {trails}=await import('./src/wuhan/qingchuan.js');
  city.spawn('铁门关');
  const {avenue}=await import('./src/wuhan/south-road.js');
  const {roadLevel}=await import('./src/wuhan/hanyang-ground.js');
  // Both rims of the skew bridge must meet the flat deck, including sidewalks.
  const link=crossings[4];
  const avenueMesh=city.scene.getObjectByName('晴川大道');
  avenueMesh.updateWorldMatrix(true,false);
  for(const d of [0,link.length])for(const side of [-3,-2.52,-1.8,-1,.4,1.8,2.52,3]){
    const x=link.x-d*Math.sin(link.yaw)+side*Math.cos(link.yaw);
    const z=link.z-d*Math.cos(link.yaw)-side*Math.sin(link.yaw);
    assert.ok(Math.abs(city.elevation(x,z)+.86)<.002,'Bridge grade '+[d,side]);
    const step=d?-.01:.01;
    const origin=new T.Vector3(x+step*Math.sin(link.yaw),0,z+step*Math.cos(link.yaw));
    const hit=new T.Raycaster(origin,new T.Vector3(0,-1,0)).intersectObject(avenueMesh)[0];
    const offset=Math.abs(side)>2.12?.113:.1235;
    assert.ok(hit&&Math.abs(hit.point.y+.86-offset)<.005,'Bridge seam '+[d,side,hit?.point.y]);
  }
  for(const side of [-2.54,-1,1,2.54]){
    const way=avenue.map(({x,z,a})=>[x-side*Math.sin(a),z+side*Math.cos(a)]);
    const p=city.body.position;
    p.set(way[0][0],-.74,way[0][1]);
    for(const points of [way,way.slice().reverse()])for(const [x,z] of points){
      const old=p.y,n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.08)||1;
      for(let k=n;k>0;k--)city.move((x-p.x)/k,(z-p.z)/k,0,.02,true);
      assert.ok(Math.hypot(p.x-x,p.z-z)<.001,'South road blocked '+[x,z,p.x,p.z]);
      assert.ok(Math.abs(p.y-old)<.22,'Shore step '+[x,z,old,p.y]);
      if(z>57&&z<63&&x> -67&&x< -60)assert.ok(Math.abs(p.y-roadLevel(x,z)-.12)<.01);
    }
  }
  {
    const p=city.body.position;
    p.set(-74,city.elevation(-74,50)+.12,50);
    for(let i=0;i<130;i++)city.move(.08,0,0,.02,true);
    assert.ok(p.y>2.75&&p.x> -64,'Gate stair '+p.toArray());
    for(let i=0;i<130;i++)city.move(-.08,0,0,.02,true);
    assert.ok(p.y<1.5&&p.x< -73.9,'Gate return '+p.toArray());
  }
  {
    const {shoreTraffic}=await import('./src/wuhan/south-road.js');
    const taxi=new T.Group(),offsite=new T.Vector3();
    const runCab=shoreTraffic({T},taxi,offsite);
    const visited=new Set();
    for(let i=0;i<1500;i++){
      const before=taxi.position.clone();
      runCab(.05);
      const {x,y,z}=taxi.position;
      if(i)assert.ok(before.distanceTo(taxi.position)<.25,'Cab discontinuity');
      if(z>58&&z<62&&x>-66&&x<-60){
        assert.ok(y<-4.2,'Cab above underpass');
        visited.add(x<-63.41?'south':'north');
      }
      if(x<-86&&z<65){
        assert.ok(Math.hypot(x+92,z-59.92)>4.45,'Cab on island');
        visited.add('circle');
      }
    }
    assert.equal(visited.size,3);
  }
  console.log('Tiemenguan stairs and two floors of the Hanyang crossing passed');
  for(const route of trails)for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[a,b]=route[i];
    for(let j=0;j<=40;j++){
      const u=x+(a-x)*j/40,v=z+(b-z)*j/40;
      assert.ok(city.clear(u,v),'Qingchuan path '+[u,v]);
    }
  }
  city.spawn(city.bridge);
  console.log('C28 terminal, tower and runway clearance');
  // The boat boards alongside the pontoon. Check the fairway between
  // hull centers, starting and ending off the water-facing edges.
  const [startBerth,endBerth]=docks.map(({end,yaw,id})=>{
    // Allow the Hankou departure to turn clear of the diagonal pontoon.
    const clearance=id==='H19'?6:4.5;
    return [end[0]+clearance*Math.cos(yaw),end[1]-clearance*Math.sin(yaw)];
  });
  const sailing=Math.hypot(startBerth[0]-endBerth[0],startBerth[1]-endBerth[1]);
  for(let i=0;i<=50;i++){
    const p=startBerth.map((v,j)=>v+(endBerth[j]-v)*i/50);
    assert.ok(!city.clear(...p),'The ferry channel must stay open');
    for(const offset of [-3,3]){
      const x=p[0]+offset*(startBerth[1]-endBerth[1])/sailing;
      const z=p[1]+offset*(endBerth[0]-startBerth[0])/sailing;
      assert.ok(!city.clear(x,z),'Insufficient space along ferry route');
    }
  }
  console.log('A2.2 street entries, trail widths, transit space and ferry landings passed');
  const entry=id=>parcels.find(p=>p.id===id).entry;
  // Walk real controller steps along the drawn network. Each itinerary
  // starts with one spawn and makes every subsequent stop on foot.
  function walkRoute(...ids){
    const pos=city.body.position;
    const place=parcels.find(p=>p.id===ids[0]);
    city.spawn(place.id+' '+place.name);
    let distance=0;
    for(const id of ids.slice(1)){
      const from=keyOf([pos.x,pos.z]),goal=keyOf(entry(id)),via=new Map([[from,null]]);
      for(const k of via.keys()){
        if(k===goal)break;
        for(const next of network.get(k))if(!via.has(next))via.set(next,k);
      }
      assert.ok(via.has(goal),'Missing walk to '+id);
      const steps=[];
      for(let k=goal;k!==from;k=via.get(k))steps.unshift(k.split(',').map(Number));
      for(const [x,z] of steps){
        const dx=x-pos.x,dz=z-pos.z,d=Math.hypot(dx,dz),n=Math.ceil(d*60/gaits.Run.speed);
        distance+=d;
        for(let i=n;i>0;i--)city.move((x-pos.x)/i,(z-pos.z)/i,0,1/60,false);
        assert.ok(Math.hypot(pos.x-x,pos.z-z)<1e-6,'Obstructed route to '+id);
      }
    }
    console.log(ids.join(' → '),distance.toFixed(1),'units');
  }
  walkRoute('H16','H12','H08','H09','H06','H10');
  walkRoute('H14','H15','H11','H19');
  walkRoute('W04','W03','W08','W10','W11','W12','W09','W08');
  {
    const {trailhead,body:{position:p}}=city;
    city.spawn('W08 东湖驿站');
    const go=(x,z)=>{
      for(let i=Math.ceil(Math.hypot(x-p.x,z-p.z)/.05);i>0;i--)city.move((x-p.x)/i,(z-p.z)/i,0,1/60,false);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.01,'W08 access '+[x,z]);
    };
    go(44.54,50.62);
    assert.equal(trailhead.action(),'喝水');
    trailhead.interact();
    assert.equal(trailhead.action(),'饮水中');
    trailhead.update(2);
    for(const [x,name] of [[45.73,'环湖平缓线'],[47.07,'磨山登山线']]){
      go(x,50.64);
      assert.equal(trailhead.action(),'选'+name);
      trailhead.interact();
      assert.ok(trailhead.hint().includes(name));
      assert.equal(trailhead.action(),'取消路线');
      trailhead.interact();
      assert.equal(trailhead.hint(),'');
      trailhead.interact();
    }
    go(46,52.1);go(42,52.88);
    assert.ok(!city.clear(42,54.09));
    city.spawn('W08 东湖驿站');
    assert.equal(trailhead.hint(),'');
    console.log('C32 drinking fountain, fork choices, parking and reset passed');
  }
  {
    const {boardwalk,body:{position:p}}=city;
    const loop=streets.find(s=>s.kind==='lake').points;
    const go=([x,z])=>{
      for(let i=Math.ceil(Math.hypot(x-p.x,z-p.z)/.05);i>0;i--)city.move((x-p.x)/i,(z-p.z)/i,0,1/60,false);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.01,'W09 blocked toward '+[x,z]+' at '+[p.x,p.z]);
    };
    city.spawn('W09 东湖栈道');
    const route=[...boardwalk.path,...loop.slice(8,13),...boardwalk.north];
    for(const pt of [...route,...route.slice().reverse()])go(pt);
    for(const pt of boardwalk.path.slice(0,6))go(pt);
    for(const x of [72.48,75.52]){
      go([x,42.2]);go([x,41.48]);
      assert.equal(boardwalk.action(),'坐下看湖');
      boardwalk.interact();
      assert.equal(boardwalk.action(),'起身');
      const camera=new T.PerspectiveCamera();
      assert.ok(boardwalk.frame(camera)&&camera.position.x===x);
      go([x,42.2]);
      assert.ok(!boardwalk.frame(camera));
      assert.ok(!city.clear(x,40.58)&&!city.clear(x,38.8));
    }
    console.log('C33 W09 boardwalk, seats, north metro path and return passed');
  }
  {
    const {ridge,body:{position:p}}=city;
    const go=([x,z,y])=>{
      for(let n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.042);n>0;n--){
        const h=p.y;
        city.move((x-p.x)/n,(z-p.z)/n,0,1/60,false);
        assert.ok(Math.abs(p.y-h)<.13,'W10 discontinuity '+[p.x,p.z,h,p.y]);
      }
      assert.ok(Math.hypot(p.x-x,p.z-z)<.005&&Math.abs(p.y-y-.12)<.035,'W10 landing '+[x,z,y,p.x,p.z,p.y]);
    };
    city.spawn('W10 磨山西岭');
    const ascent=[...ridge.trail.slice(0,3),...ridge.turns,[47,72,11.12]];
    const west=city.scene.getObjectByName('磨山西岭');
    const down=new T.Vector3(0,-1,0);
    for(let i=1;i<ascent.length;i++){
      const [x,z]=ascent[i-1],[u,v]=ascent[i];
      for(let j=0;j<=24;j++){
        const a=x+(u-x)*j/24,b=z+(v-z)*j/24,h=ridge.surface(a,b)??elevation(a,b);
        const ray=new T.Raycaster(new T.Vector3(a,h+2.12,b),down,0,1.81);
        assert.equal(ray.intersectObject(west,true).length,0,'Clear W10 steps at '+[a,b]);
      }
    }
    ascent.forEach(go);
    assert.equal(ridge.action(),'远眺长江大桥');
    ridge.interact();
    const cam=new T.PerspectiveCamera(63,16/9);
    assert.ok(ridge.frame(cam)&&cam.fov===23);
    const b=crossings[0];
    for(const f of [.05,.25,.5,.75,.94]){
      const dir=new T.Vector3(b.x-f*b.length*Math.sin(b.yaw),2.65,b.z-f*b.length*Math.cos(b.yaw)).sub(cam.position);
      const ray=new T.Raycaster(cam.position,dir.clone().normalize(),.1,dir.length()-2);
      assert.ok(!ray.intersectObject(city.scene,true).some(hit=>hit.object.visible&&hit.object.material?.visible),'W10 sightline '+f);
    }
    ascent.reverse().forEach(go);
    assert.equal(ridge.action(),undefined);
    ridge.trail.forEach(go);
    console.log('C34 west ridge, overlook climb and bridge sightlines passed');
  }
  {
    const {pavilion,body:{position:p}}=city;
    const heading=city.spawn('W11 磨山观景亭');
    const start=p.clone();
    const n=100,step=Math.hypot(p.x-pavilion.x,p.z-pavilion.z)/n;
    function approach(sign){
      for(let i=0;i<n;i++){
        const h=p.y;
        city.move(-sign*Math.sin(heading)*step,-sign*Math.cos(heading)*step,0,1/60,false);
        assert.ok(Math.abs(h-p.y)<.05,'W11 entrance grade');
      }
    }
    approach(1);
    assert.ok(Math.hypot(p.x-pavilion.x,p.z-pavilion.z)<.01,'Enter W11');
    assert.equal(pavilion.action(),'望金融区');
    const cam=new T.PerspectiveCamera(63,16/9,.055,1800);
    for(const targets of [[[-29.76,27,-58.64],[43.28,29,-63.45],[53.25,24,-63.52]],[[20.71,11,61.47],[20.71,15,61.47]]]){
      const {yaw,pitch}=pavilion.interact();
      cam.rotation.set(-pitch,yaw,0,'YXZ');
      assert.ok(pavilion.frame(cam));
      cam.updateMatrixWorld();
      for(const target of targets){
        const aim=new T.Vector3(...target);
        const dir=aim.clone().sub(cam.position);
        const ray=new T.Raycaster(cam.position,dir.clone().normalize(),.05,dir.length()-5);
        const hit=ray.intersectObject(city.scene,true).find(h=>h.object.visible&&h.object.material?.visible);
        assert.ok(!hit,'W11 obstruction toward '+target+' at '+hit?.point.toArray());
        for(const aspect of [16/9,9/16]){
          cam.aspect=aspect;
          pavilion.frame(cam);
          const q=aim.clone().project(cam);
          assert.ok(Math.max(Math.abs(q.x),Math.abs(q.y))<1,'W11 framing '+[target,q.x,q.y]);
        }
      }
    }
    assert.equal(pavilion.action(),'退出观景');
    approach(-1);
    assert.ok(p.distanceTo(start)<.01,'Return to summit junction');
    assert.equal(pavilion.action(),'');
    assert.ok(!city.clear(pavilion.x+2.1,pavilion.z),'Pavilion railing');
    console.log('C35 summit entrance, two skyline views and return passed');
  }
  {
    const {hikes}=await import('./src/wuhan/ring.js');
    const path=hikes[4],p=city.body.position;
    city.spawn('W12 东岭森林');
    for(const [x,z] of [...hikes[1].slice(1,3),...path,...path.slice().reverse(),...hikes[1].slice(0,2).reverse()]){
      const n=Math.ceil(Math.hypot(p.x-x,p.z-z)/.08);
      for(let k=n;k;k--)city.move((x-p.x)/k,(z-p.z)/k,0,.016,false);
      assert.ok(Math.hypot(p.x-x,p.z-z)<.01,'East forest path');
    }
    console.log('C36 east forest descent and return passed');
    const {crossingsOnLake}=await import('./src/wuhan/streets.js');
    const {bayFloor}=await import('./src/wuhan/moshan-bay.js');
    for(const [[a,b],[u,v],height] of crossingsOnLake){
      p.set(a,height+.12,b);
      for(let i=1;i<=160;i++){
        const t=i<=80?i/80:(160-i)/80;
        city.move(a+(u-a)*t-p.x,b+(v-b)*t-p.z,0,.02,true);
        assert.ok(Math.abs(p.y-height-.12)<.04,'Footbridge step '+[i,p.y]);
      }
      assert.ok(Math.hypot(p.x-a,p.z-b)<.01);
    }
    // Turn through the open side of the bridge, including an off-centre
    // line that used to cross both the post and the overlapping planks.
    const [[x,z],[,north],level,width]=crossingsOnLake[2];
    city.spawn('磨山瀑布');
    const end=p.x,mid=z-width/2;
    const rail=new T.Raycaster(new T.Vector3(),new T.Vector3(1,0,0),0,end-x);
    const gorge=city.scene.getObjectByName('磨山湖湾');
    const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
    down.ray.origin.set(x+width/2-.08,level+2,z-1.1);
    const deck=down.intersectObject(gorge,true)[0];
    assert.ok(Math.abs(deck.point.y-level-.12)<.002,'Pier stays below the turning deck');
    for(const offset of [-.55,0,.55]){
      for(const h of [.48,.737,1.02]){
        rail.ray.origin.set(x,level+h,mid+offset);
        assert.equal(rail.intersectObject(gorge,true).length,0,'Open waterfall lookout junction');
      }
      for(const [u,v] of [[x,mid+offset],[x,north],[x,mid+offset],[end,mid+offset]]){
        for(let n=Math.ceil(Math.hypot(p.x-u,p.z-v)/.068);n;n--){
          city.move((u-p.x)/n,(v-p.z)/n,0,.016,false);
          assert.ok(Math.abs(p.y-level-.12)<.005,'Level lookout turn');
        }
        assert.ok(Math.hypot(p.x-u,p.z-v)<.01,'Waterfall lookout round trip');
      }
    }
    for(const [u,v] of [[x+width,mid-width/2],[x+width,z],[x-width/2,mid],[x+width/2,mid-width]]){
      assert.ok(!city.clear(u,v),'Closed lookout railing');
    }
    const {baySection}=await import('./src/wuhan/layout.js');
    const banks=city.scene.getObjectByName('磨山溪谷岩岸');
    const ground=city.scene.getObjectByName('武昌街坊铺装');
    for(let u=92.05;u<121;u+=.31){
      const [a,b]=baySection(u);
      function surfaceAt(z,mesh=banks){
        down.ray.origin.set(u,18,z);
        return down.intersectObject(mesh,false)[0]?.point.y;
      }
      assert.equal(surfaceAt((a+b)/2),undefined,'Open water between rock shelves');
      for(const [edge,side] of [[a,1],[b,-1]]){
        const inner=surfaceAt(edge+.0002*side),outer=surfaceAt(edge+.16*side);
        assert.ok(outer<inner,'Shore slopes towards the water at '+[u,edge]);
        assert.ok(Math.abs(inner-surfaceAt(edge-.0002*side,ground))<.005,'Rock to terrain seam at '+[u,edge]);
      }
    }
    console.log('Moshan lookout turn, rail clearance and sloped banks passed');
    for(const at of [[1208,774],[1258,783],[1311,797],[1364,798]]){
      const [x,z]=sheetPoint(at);
      assert.ok(!land(x,z)&&!city.clear(x,z)&&bayFloor(x,z)===undefined);
    }
    assert.ok(city.scene.getObjectByName('磨山瀑布'));
  }
  {
    const {world,length}=await import('./src/wuhan/lift-route.js');
    const t=city.travel,p=city.body.position;
    city.spawn('磨山索道');
    t.update(.5,false);
    t.interact();
    assert.equal(t.action(),'取消候车');
    t.interact();
    assert.ok(!t.locked);
    for(const action of ['乘索道上山','乘索道下山']){
      assert.equal(t.action(),action);
      t.interact();
      let frames=0;
      for(let i=0;i<1930&&t.locked;i++){
        t.update(1/30,false);
        if(!t.lift.riding)continue;
        assert.ok(p.y-city.elevation(p.x,p.z)>.42,'Chair clearance');
        frames++;
      }
      assert.ok(!t.locked&&Math.abs(frames-1650)<2);
    }
    t.interact(true);
    assert.equal(t.action(),'乘索道下山');
    for(const [x,z] of [world(-2.12,length+.6),world(1.1,length+.64),world(.8,length+2.46),[94.96,48.076]]){
      const dx=(x-p.x)/70,dz=(z-p.z)/70;
      for(let i=0;i<70;i++)city.move(dx,dz,0,.02,true);
      assert.ok(Math.hypot(p.x-x,p.z-z)<.01);
    }
    assert.ok(Math.abs(p.y-17.12)<.02);
    city.spawn('磨山索道');
    t.interact();
    t.update(12,false);
    city.spawn('磨山瀑布');
    assert.ok(!t.locked);
    console.log('Moshan chairlift, return, summit steps and transfer passed');
  }
  {
    const {travel:t,body:{position:p}}=city;
    for(const [x,z] of t.racks){
      p.set(x,city.elevation(x,z)+.12,z+1);
      assert.equal(t.action(),'骑山地车');
      t.interact();
      city.move(.01,.01,0,.016,false);
      assert.ok(t.mounted);
      t.interact();
      assert.ok(!t.mounted);
    }
    console.log('D1 bike racks passed');
  }
  {
    const t=city.travel,p=city.body.position;
    const {ports}=await import('./src/wuhan/river-ferry.js');
    for(const [i,d] of ports.entries()){
      if(!i)p.set(d.u,sea+.79,d.v);
      assert.match(t.action(),/登船/);
      t.interact();
      t.update(4);
      assert.ok(t.locked);
      t.interact();
      assert.match(t.action(),/上层/);
      t.update(15);
      assert.match(t.action(),/下船/);
      t.interact();
      assert.ok(!t.locked&&city.clear(p.x,p.z));
      assert.ok(Math.hypot(p.x-ports[1-i].u,p.z-ports[1-i].v)<.01);
    }
    console.log('D2 ferry both ways passed');
  }
  {
    const t=city.travel,p=city.body.position;
    p.set(-23.8,.12,-7.52);
    assert.match(t.action(),/1 路/);
    t.interact();
    for(const view of ['前窗','车外','车厢过道']){
      const camera=new T.PerspectiveCamera();
      t.update(.01);
      t.frame(camera);
      assert.ok(t.hint().includes(view)&&Number.isFinite(camera.position.x));
      t.switchView();
    }
    t.interact();
    for(let i=0;i<200&&t.locked;i++)t.update(.1);
    assert.ok(!t.locked&&city.clear(p.x,p.z)&&p.x===-78.4);
    t.interact();
    for(let i=0;i<500&&t.locked;i++)t.update(.1);
    assert.ok(!t.locked&&city.clear(p.x,p.z)&&p.x===25.75);
    console.log('D3 trolleybus transfer passed');
  }
  {
    const t=city.travel,p=city.body.position;
    p.set(63,0,23);
    assert.match(t.action(),/64/);
    t.interact();
    const cam=new T.PerspectiveCamera();
    for(const view of ['二楼前排','车外','一楼过道','二楼过道']){
      cam.rotation.set(0,0,0);
      t.update(.1);
      t.frame(cam);
      assert.ok(t.hint().includes(view)&&Number.isFinite(cam.position.x));
      t.switchView();
    }
    for(let i=0;i<1100&&t.locked;i++)t.update(.1);
    assert.ok(!t.locked&&city.clear(p.x,p.z)&&p.x===63);
    t.interact();t.interact();
    for(let i=0;i<700&&t.locked;i++)t.update(.1);
    assert.ok(!t.locked&&city.clear(p.x,p.z)&&p.x===-77.2);
    function horizontalFaces(name){
      const faces=[],matrix=new T.Matrix4();
      const root=city.scene.getObjectByName(name);
      for(const part of root.children){
        if(!part.isInstancedMesh||part.geometry.type!=='BoxGeometry')continue;
        for(let i=0;i<part.count;i++){
          part.getMatrixAt(i,matrix);
          const e=matrix.elements;
          if(Math.abs(e[0])>1&&Math.abs(e[10])>1)faces.push(e[13]+e[5]/2);
        }
      }
      return faces;
    }
    assert.equal(horizontalFaces('黄鹤楼').filter(y=>Math.abs(y)<.001).length,1);
    assert.equal(horizontalFaces('Route 64').filter(y=>Math.abs(y-vehicle.height)<.001).length,1);
    console.log('D4 three bridge lap and requested stop passed');
  }
  {
    const t=city.travel,p=city.body.position;
    assert.equal(t.subway.scene.children.length,0,'Underground assets wait for station entry');
    const exits=[[-2.57,0],[0,2.12],[-2.18,1.23]];
    for(const [i,j] of [[0,1],[1,2],[2,1],[1,0]]){
      const {x,z}=metro[i],dir=Math.sign(j-i);
      p.set(x+exits[i][0],city.elevation(x,z)+.12,z+exits[i][1]);
      assert.match(t.action(),/进入/);
      t.interact();
      if(i===0)assert.equal(t.subway.scene.children.filter(g=>g.userData.access).length,1,'Only the first hall is built on entry');
      function go(u,v){
        const a=metro[i];
        city.move(a.x+u-p.x,a.z+v-p.z,0,.016,false);
        assert.ok(Math.hypot(p.x-x-u,p.z-z-v)<.01,'miss '+[i,u,v,p.x-x,p.z-z,p.y]);
      }
      go(6.8,4.1);go(6.8,-3.76);
      assert.equal(p.y,-13);
      go(-3.57,-3.76);go(-3.57,4.2);go(-6.8,4.2);go(-6.8,-2.21);
      assert.equal(p.y,-17);
      go(-6.8,-1.8);go(2.68*dir,-1.8);
      function waitFor(test){
        for(let n=0;n<400&&!test();n++)t.update(.1);
        assert.ok(test(),'Metro schedule '+t.hint());
      }
      waitFor(()=>t.subway.direction===dir&&t.subway.phase==='boarding');
      assert.match(t.action(),/^上车/);
      t.interact();
      assert.ok(t.subway.riding);
      waitFor(()=>t.subway.phase==='run');
      const other=t.subway.scene.getObjectByName('Opposing metro');
      const river=t.subway.scene.getObjectByName('Yangtze tunnel');
      assert.equal(river.visible,i+j===3,'River lighting only on the cross-river section');
      t.update(3.7);
      assert.ok(other.visible&&other.parent.visible);
      const before=other.getWorldPosition(new T.Vector3());
      t.update(.5);
      const after=other.getWorldPosition(new T.Vector3());
      assert.ok(Math.abs((after.x-before.x)*dir+4.75)<.001,'Oncoming train moves continuously across tunnel origin change');
      assert.ok(Math.abs(after.z-p.z)>3,'Trains use separate tracks');
      waitFor(()=>t.subway.station===j&&t.subway.phase==='boarding');
      assert.ok(t.subway.riding);
      assert.match(t.action(),/^下车/);
      t.interact();
      assert.ok(!t.subway.riding);
      const walk=(u,v)=>city.move(metro[j].x+u-p.x,metro[j].z+v-p.z,0,.016,false);
      walk(-6.8,-2);walk(-6.8,-2.31);walk(-6.8,4.35);
      assert.equal(p.y,-13);
      walk(-3.57,4.35);walk(-3.57,-3.75);walk(6.8,-3.75);walk(6.8,4.1);walk(0,4.1);
      assert.equal(t.action(),'出站');
      t.interact();
      assert.ok(!t.locked&&city.clear(p.x,p.z));
    }
    // Board on foot, change coaches, stay on through Jianghan Road and get off on foot.
    const sub=t.subway,go=(u,v)=>sub.move(metro[sub.station].x+u-p.x,metro[sub.station].z+v-p.z);
    p.set(metro[0].x-2.57,city.elevation(metro[0].x,metro[0].z),metro[0].z);
    t.interact();go(-4.48,4.64);assert.equal(t.action(),'电梯到 B3');
    t.interact();t.update(2);
    assert.equal(p.y,-17);
    go(-4.85,0);go(-2.68,-2);t.update(2.3);
    assert.equal(sub.phase,'boarding');
    const cars=sub.scene.getObjectByName('三站线');
    const maps=[];
    cars.traverse(o=>{if(o.name.endsWith('-side map'))maps.push(o.material.map)});
    assert.equal(maps.length,8);
    assert.equal(new Set(maps).size,2,'Each coach shares one map texture per side');
    const checkLights=()=>{
      assert.equal(cars.getObjectByName('Eastbound lamps').visible,sub.direction>0);
      assert.equal(cars.getObjectByName('Westbound lamps').visible,sub.direction<0);
    };
    checkLights();
    for(const side of ['East','West']){
      const cab=cars.getObjectByName(side+' cab');
      cab.updateWorldMatrix(true,true);
      const eye=cab.localToWorld(new T.Vector3(0,1.48,-.72));
      const forward=new T.Vector3(0,0,1).transformDirection(cab.matrixWorld);
      const hit=new T.Raycaster(eye,forward,0,3).intersectObject(cab,true)[0];
      assert.ok(hit?.object.material.transparent,side+' cab has a clear view through the partition');
    }
    go(-2.68,-4.39);assert.ok(sub.riding);
    go(10.96,-4.39);assert.equal(t.action(),'坐下');t.interact();
    assert.equal(t.action(),'起身');
    const commuter=(door,id)=>cars.getObjectByName('Commuter '+door+'-'+id);
    for(const to of [1,2]){
      for(let n=0;n<250&&!(sub.station===to&&sub.phase==='boarding');n++)t.update(.1);
      assert.equal(sub.station,to);
      for(let step=0;step<74;step++){
        for(const door of [1,2]){
          const seated=commuter(door,to),queue=commuter(door,(to+1)%3);
          if(!step)assert.ok(seated.position.z<-.9&&queue.position.z>2,`Arrival ${to} door ${door} seat ${seated.position.z} queue ${queue.position.z}`);
          for(const actor of [seated,queue]){
            const {x,z}=actor.position;
            if(z>1&&z<1.96)assert.ok(Math.abs(x-(door===1?2.68:8.28))<.5,'Cross through an open door');
          }
          if(queue.position.z<2)assert.ok(seated.position.z>2,'Let riders off before boarding');
          if(step===73)assert.ok(queue.position.z<-.9,'New rider settles before doors close');
        }
        const version=maps[0].version;
        t.update(.1);
        if(step===0)assert.equal(maps[0].version,version,'No map uploads between clock ticks');
        if(step===10)assert.ok(maps.every(map=>map.version===maps[0].version));
      }
      assert.ok(sub.riding);
      assert.ok(Math.abs(p.x-metro[to].x-10.96)<.01);
    }
    t.interact();go(13.64,-4.39);go(13.64,-1.8);assert.ok(!sub.riding);
    t.reset();
    const resources=()=>{let n=0;sub.scene.traverse(o=>n+=Number(!!o.geometry));return n};
    const baseline=resources();
    for(const reduced of [false,true]){
      const {x,z}=metro[2];
      p.set(x-2.18,city.elevation(x,z),z+1.23);
      t.interact();go(-5.35,4.64);t.interact();t.update(2,reduced);
      go(-3.57,4.1);go(-3.57,-3.61);go(5.35,-3.61);go(5.35,4.1);
      const machine=sub.scene.getObjectByName('东湖冷饮');
      for(const [u,drink] of [[7.235,'冰红茶'],[6.68,'橙子汽水'],[6.125,'酸梅汤']]){
        go(u,4.1);t.update(.1,reduced);
        assert.equal(t.action(),'选购'+drink);
        t.interact();t.update(.5,reduced);
        if(!reduced)assert.match(t.hint(),/出货/);
        go(6.68,4.1);t.update(.6,reduced);
        assert.equal(t.action(),'喝'+drink);
        const eye=new T.PerspectiveCamera(63,.5,.055,500);
        sub.frame(eye);
        if(reduced)assert.equal(eye.rotation.x,0);
        else assert.ok(eye.rotation.x<0,'Look down at the pickup tray');
        const can=machine.getObjectByName(drink);
        assert.ok(can.visible);
        t.interact();t.update(.2,reduced);
        assert.equal(t.action(),'');
        t.update(2,reduced);assert.ok(!can.visible);
      }
      t.interact();t.update(.6,reduced);
      go(5.35,4.1);t.update(.1,reduced);
      assert.equal(machine.getObjectByName('酸梅汤').visible,false);
      assert.equal(t.action(),'');
      t.reset();assert.equal(resources(),baseline);
    }
    for(const reduced of [false,true]){
      const {x,z}=metro[0];
      p.set(x-2.57,city.elevation(x,z),z);
      t.interact();go(-5.35,4.64);t.interact();t.update(2,reduced);
      go(-3.57,4.1);go(-3.57,-3.61);go(5.35,-3.61);go(5.35,4.1);go(6.73,4.1);
      assert.equal(t.action(),'翻开江城小报');
      const sheet=sub.scene.getObjectByName('江城小报');
      for(let page=1;page<=3;page++){
        t.interact();t.update(.05,reduced);
        if(page>1&&!reduced)assert.equal(t.action(),'');
        t.update(.4,reduced);
        assert.equal(t.action(),page===3?'放下报纸':'翻页');
        assert.ok(sheet.visible&&t.hint().includes('第 '+page+' 版'));
        const camera=new T.PerspectiveCamera(63,reduced?.45:1.8,.055,500);
        sub.frame(camera);camera.updateMatrixWorld();sheet.updateWorldMatrix(true,false);
        const edge=sheet.localToWorld(new T.Vector3(.5,.625,0)).project(camera);
        assert.ok(edge.x<.95&&edge.y<.8&&edge.x>.2&&edge.y>.5);
      }
      t.interact();assert.ok(!sheet.visible);
      t.interact();go(5.35,4.1);t.update(.1,reduced);
      assert.ok(!sheet.visible);
      go(6.73,4.1);t.interact();t.reset();
      assert.ok(!sheet.visible);
      assert.equal(resources(),baseline);
    }
    for(const reduced of [false,true]){
      const {x,z}=metro[1];
      p.set(x,city.elevation(x,z),z+2.12);
      t.interact();
      go(-3.68,4.1);go(-3.68,-3.76);go(-5.82,-3.76);
      assert.equal(t.action(),'购票 · 武胜路');
      t.interact();t.update(.25,reduced);assert.match(t.hint(),/出票/);
      go(-3.68,-3.76);go(-3.68,4.1);go(6.8,4.1);
      t.interact();t.update(3.2,reduced);assert.equal(p.y,-13);
      go(5.35,-3.61);go(5.35,4.1);go(6.75,4.1);
      assert.equal(t.action(),'来杯拿铁');
      t.interact();t.update(1,reduced);
      const cup=sub.scene.getObjectByName('江城拿铁');
      assert.ok(cup.visible);
      if(!reduced)assert.match(t.hint(),/制作中/);
      t.update(1.7,reduced);
      assert.equal(t.action(),'喝拿铁');
      t.interact();t.update(.3,reduced);
      assert.equal(t.action(),'');
      t.update(2,reduced);
      assert.ok(!cup.visible);
      t.interact();t.update(.3,reduced);
      go(5.35,4.1);t.update(.1,reduced);
      assert.ok(!cup.visible,'Walking away resets the coffee bar');
      go(5.35,-3.61);go(-3.57,-3.61);go(-3.57,4.1);go(-6.84,4.1);
      t.interact();t.update(3.2,reduced);assert.equal(p.y,-17);
      go(-2.68,-1.8);t.update(1,reduced);
      assert.equal(sub.direction,-1);checkLights();
      assert.equal(sub.phase,'boarding');
      go(-2.68,-2.99);assert.ok(sub.riding);
      t.update(7.7,reduced);assert.ok(p.z<z-3.4,'Clear closing doors');
      t.update(.79,reduced);
      assert.equal(sub.phase,'run');
      t.update(reduced?.95:3.8,reduced);
      assert.equal(sub.scene.getObjectByName('Opposing metro').visible,!reduced);
      t.reset();
      assert.equal(resources(),baseline,'Repeated entries reuse station meshes');
      for(const m of metro){
        const g=sub.scene.getObjectByName(m.name+'站');
        assert.ok(!g.visible&&g.position.x===m.x&&g.position.z===m.z);
      }
    }
    for(const [i,{x,z}] of metro.entries()){
      p.set(x+exits[i][0],city.elevation(x,z),z+exits[i][1]);
      t.interact();sub.descend();
      assert.ok(p.y===-9&&p.z-z<=5.42);
      sub.move(0,4);
      assert.ok(p.y===-9&&p.z-z<=5.42,'Interrupting entry stays inside B1');
      sub.descend();t.update(1.8);assert.equal(p.y,-9);
      const ride=(v,y)=>{
        for(let f=0;f<180;f++)t.update(1/60);
        assert.equal(p.y,y,'Motor reaches floor after releasing movement');
        assert.ok(Math.abs(p.z-z-v)<.1,'Escalator landing');
      };
      go(6.8,4.1);go(6.8,2.81);ride(-3,-13);
      go(6.8,-3.8);go(-3.57,-3.8);go(-3.57,4.2);go(-6.8,4.2);go(-6.8,2.8);ride(-1.14,-17);
      go(-6.8,-1.91);go(-6.8,-.97);ride(3,-13);
      go(-6.8,4.2);go(-3.57,4.2);go(-3.57,-3.73);go(6.8,-3.73);go(6.8,-2.81);ride(3,-9);
      go(6.8,4.1);go(0,4.1);
      for(const u of [-.94,0,.94]){
        go(u,4.1);
        sub.move(0,6);
        assert.ok(p.y===-9&&p.z-z>5.3&&p.z-z<=5.42,'Exit stair blocked');
        assert.equal(t.action(),'出站');
      }
      assert.equal(t.action(),'出站');
      t.interact();assert.ok(!sub.active);
    }
    console.log('D5 all station pairs on foot and by train passed');
  }
  {
    const t=city.travel,p=city.body.position;
    city.spawn('H16 武胜路');
    function ride(x,z){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.093);
      for(let i=n;i>0;i--){
        const scale=t.mounted?1.82:1;
        city.move((x-p.x)/i/scale,(z-p.z)/i/scale,0,1/60,false);
      }
      assert.ok(Math.hypot(p.x-x,p.z-z)<.01,'D1 cycling '+[x,z,p.x,p.z]);
    }
    ride(-73.5,16.2);
    assert.equal(t.action(),'骑山地车');
    t.interact();
    for(const point of [[-74.76,16.2],[-74.76,-8.96],[-50.54,-8.96],[-50.54,-27.16],[-7.3,-27.16]])ride(...point);
    t.interact();
    assert.equal(t.action(),'骑山地车');
    console.log('D6 full bike commute passed');
  }
  {
    const p=city.body.position,boat=city.scene.getObjectByName('武汉轮渡');
    const {ports}=await import('./src/wuhan/river-ferry.js');
    p.set(ports[0].u,sea+.79,ports[0].v);
    city.travel.interact();
    for(let i=0;i<=140;i++){
      boat.updateMatrixWorld();
      for(const x of [-1.66,1.66])for(const z of [-4.45,0,4.45]){
        const v=boat.localToWorld(new T.Vector3(x,0,z));
        assert.ok(!city.clear(v.x,v.z)&&!land(v.x,v.z),'Ferry hull at '+i);
      }
      city.travel.update(.1);
    }
    city.travel.interact();
    console.log('D6 moving ferry hull clearance passed');
  }
  {
    const {route}=await import('./src/wuhan/ring.js');
    const p=city.body.position,taxi=city.scene.getObjectByName('爱丽舍');
    const start=35+(circuit-52)/7;
    const x=-83.44,z=-8.96,dist=q=>Math.hypot(q.x-x,q.z-z);
    const s=route.reduce((a,b)=>dist(a)<dist(b)?a:b).s;
    p.set(x,0,z);
    for(let j=-60;j<45;j++)city.traffic((s-start)/4.1+j/30);
    assert.ok(dist(taxi.position)>3&&dist(taxi.position)<4,'Stopped short of crossing');
    p.set(0,0,0);
    for(let j=45;j<135;j++)city.traffic((s-start)/4.1+j/30);
    assert.ok(dist(taxi.position)>9,'Resumed after crossing cleared');
    console.log('D6 junction yielding passed');
  }
  walkRoute('W04','W05');
  walkRoute('W09','W11','W12','W07');
  {
    const {trail}=city.south,p=city.body.position;
    assert.ok(Math.hypot(...trail.at(-1).map((v,i)=>v-sheetPoint([1140,659])[i]))<1e-6);
    for(const [i,[x,z]] of trail.entries()){
      const [a,b]=trail[Math.max(0,i-1)],[u,v]=trail[Math.min(i+1,trail.length-1)];
      const len=Math.hypot(u-a,v-b);
      for(const d of [-.75,0,.75])assert.ok(city.clear(x+d*(v-b)/len,z-d*(u-a)/len),'W07 clearance '+[i,x,z,d]);
    }
    const start=station(215,2.68);
    p.set(start.x,city.elevation(start.x,start.z)+.12,start.z);
    for(const [x,z] of [...trail,...trail.slice().reverse()]){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.05);
      for(let i=n;i>0;i--)city.move((x-p.x)/i,(z-p.z)/i,0,1/60,false);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.002,'C30 ramp to lake');
    }
    const garden=await import('./src/wuhan/layout.js');
    for(const route of ['1301,547 1325,521 1334,492 1331,460 1323,441 1306,426 1293,428','1334,490 1326,491 1319,493','1331,461 1342,462 1352,468']){
      const path=new T.CatmullRomCurve3(garden.line(route).map(([x,z])=>new T.Vector3(x,0,z)));
      for(const {x,z} of path.getSpacedPoints(160))assert.ok(city.clear(x,z),'Garden walk '+[x,z]);
    }
    console.log('C30 W07 garden, cycle path to East Lake and back passed');
  }
  {
    const p=city.body.position;
    city.spawn('W06 桥头公园');
    city.junction.light(.3);assert.ok(city.junction.night[0].visible);
    city.junction.light(1);assert.ok(!city.junction.night[0].visible);
    const north=station(195,2.68);
    const path=[[north.x,north.z],...gardenWalk];
    for(const [x,z] of [...path.slice(0,3).reverse(),...path,...path.slice().reverse()]){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.05);
      for(let i=n;i>0;i--)city.move((x-p.x)/i,(z-p.z)/i,0,1/60,false);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.002,'C31 garden path '+[x,z]);
    }
    const suite=city.suite;
    const go=(u,v)=>{
      const [a,b]=suite.world(u,v);
      const n=Math.ceil(Math.hypot(a-p.x,b-p.z)/.052);
      for(let i=n;i>0;i--)city.move((a-p.x)/i,(b-p.z)/i,0,1/60,false);
      assert.ok(Math.hypot(a-p.x,b-p.z)<.005,'W05 blocked '+[u,v,p.x-suite.x,p.z-suite.z]);
    };
    const heading=city.arrive();
    const [cx,cz]=suite.world(-3.54,-2.36);
    assert.ok(Math.hypot(cx-p.x,cz-p.z)<.33,'Walk starts inside the corner');
    assert.ok(suite.active&&suite.clear(p.x,p.z));
    assert.equal(p.y,suite.floor+suite.rise);
    for(const aspect of [16/9,9/16]){
      for(const [range,tilt,yaw] of [[180*Math.max(1,1.25/aspect),Math.PI/2-.0001,0],[32,.94,-2.8]]){
        const lens=new T.PerspectiveCamera(50,aspect,range*.035,range+1800);
        const center=new T.Vector3(0,0,0);
        lens.position.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(range);
        lens.lookAt(center);
        const start=lens.clone(),entry=city.orbitEntry(lens,center);
        entry(lens,0);
        assert.ok(start.position.distanceTo(lens.position)<.001&&start.quaternion.angleTo(lens.quaternion)<.001);
        let peak=0,done=false;
        for(let frame=1;frame<600;frame++){
          const before=lens.position.clone(),rotation=lens.quaternion.clone();
          if(!entry(lens,frame/60)){done=true;break}
          if(lens.position.y>peak)peak=lens.position.y;
          assert.ok(before.distanceTo(lens.position)<.07*Math.max(12,before.y),'continuous satellite approach');
          assert.ok(rotation.angleTo(lens.quaternion)<.09,'smooth camera heading');
        }
        assert.ok(done&&peak>range*1.2&&peak>240);
        assert.ok(lens.position.distanceTo(p.clone().setY(p.y+1.34))<.005);
      }
      const shot=new T.PerspectiveCamera(63,aspect);
      let last=Infinity,altitude=Infinity,speed,previousRange;
      const previousEye=shot.position.clone(),wide=city.wideTime(aspect);
      for(let frame=0;frame<216;frame++){
        assert.ok(city.opening(shot,frame/60));
        assert.ok(shot.rotation.x> -Math.PI/2,'no overhead heading flip');
        const dx=shot.position.x-p.x,dz=shot.position.z-p.z;
        assert.ok(Math.abs(dx*Math.cos(heading)-dz*Math.sin(heading))<1e-6);
        const step=previousEye.distanceTo(shot.position);
        const range=Math.hypot(dx,dz,shot.position.y-p.y-1.34);
        // Bound apparent travel relative to the distance to the rooftop.
        const rate=frame?step/(previousRange+3.5):0;
        if(range>2&&range<5)assert.ok(shot.position.y>p.y+1.85,'above shoulder approach');
        if(frame===1)speed=rate;
        if(frame>1&&frame<202)assert.ok(Math.abs(rate/speed-1)<.2,'consistent visual pace '+rate/speed);
        if(frame>202)assert.ok(rate<speed*1.05,'soft landing');
        previousRange=range;
        previousEye.copy(shot.position);
        const arm=Math.hypot(dx,dz),lift=shot.position.y-p.y-1.34;
        if(frame===0)assert.ok(Math.abs(arm-36)<1e-6&&Math.abs(lift-120)<1e-6);
        if(frame===1)assert.ok((36-arm)/(120-lift)<.01,'vertical tangent');
        if(lift<35&&lift>26)assert.ok(arm>30&&arm<35.9,'early bend');
        if(arm<14)assert.ok(lift/arm>.37&&lift/arm<.48,'shallow final approach');
        if(lift>=72)assert.ok(Math.abs(arm-36)<1e-6,'vertical descent');
        else assert.ok(arm<last,'continuous straight push');
        assert.ok(shot.position.y<=altitude,'monotonic descent');
        altitude=shot.position.y;
        last=Math.hypot(dx,dz);
        if(frame===Math.round(wide*60)){
          shot.updateMatrixWorld();
          for(const u of [-3.61,3.1])for(const v of [-2.36,2.92]){
            const [x,z]=suite.world(u,v);
            for(const y of [p.y-8*suite.rise,p.y+1.6]){
              const q=new T.Vector3(x,y,z).project(shot);
              assert.ok(Math.max(Math.abs(q.x),Math.abs(q.y))<1,'tower framing');
            }
          }
        }
      }
    }
    city.update(0,true,'Dusk',true);
    for(const aspect of [390/844,9/16,3/4,16/9]){
      const lens=new T.PerspectiveCamera(63,aspect);
      city.opening(lens,3.599);
      lens.updateMatrixWorld();
      for(const [u,v] of [[-3.54,-2.36],[-3.54,1.476],[3.102,-2.36]]){
        const [x,z]=suite.world(u,v);
        const rail=new T.Vector3(x,p.y+.965,z).applyMatrix4(lens.matrixWorldInverse);
        assert.ok(rail.y<rail.z*Math.tan(lens.fov*Math.PI/360),'Rooftop rail below frame');
      }
      const sun=city.water.solar.value.clone().transformDirection(lens.matrixWorldInverse);
      assert.ok(sun.z<0&&Math.abs(sun.applyMatrix4(lens.projectionMatrix).x)<.0001,'Centered sunset');
    }
    city.arrive();
    const flock=city.scene.getObjectByName('Terrace pigeons');
    const bird=i=>new T.Vector3().setFromMatrixPosition(new T.Matrix4().fromArray(flock.instanceMatrix.array,i*12*16));
    const perch=bird(0);
    assert.equal(flock.count,60);
    const advance=n=>{for(let i=0;i<n;i++)city.update(.05,true,'Day',false)};
    advance(58);
    assert.ok(bird(0).distanceTo(perch)>1&&bird(4).y===perch.y,'staggered launch');
    advance(150);
    const resting=bird(0);
    for(let i=0;i<5;i++){
      const q=bird(i);
      assert.ok(city.bund.includes(q.x,q.z)&&Math.abs(q.y-city.bund.grade(q.x,q.z,0)-.25)<.024,'Hankou landing');
    }
    advance(40);
    assert.ok(resting.distanceTo(bird(0))>.1,'walk after landing');
    city.arrive();
    assert.ok(bird(0).equals(perch),'perch on replay');
    console.log('W05 pigeon takeoff, landing, roaming and replay passed');
    const roofPos=p.clone();
    for(const lift of [0,2,13,1,0])city.flightPose(lift,0);
    assert.equal(roofPos.distanceTo(p),0);
    go(-1.67,-1.26);
    go(1.14,-1.26);
    city.spawn('W05A 公寓');
    go(-4.72,-1.51);
    assert.equal(suite.action(),'上八楼');
    const exitYaw=suite.interact(false);
    assert.ok(Math.abs(exitYaw-suite.yaw)<.8);
    assert.ok(suite.moving);
    for(let i=0;i<170;i++)suite.update(1/60,false);
    assert.ok(suite.active&&!suite.moving);
    const glazing=city.scene.getObjectsByProperty('name','W05 glazing');
    assert.equal(glazing.length,2);
    city.scene.updateMatrixWorld(true);
    const sight=(v,dir,y)=>{
      const [x,z]=suite.world(.24,v);
      const ray=new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dir*Math.sin(suite.yaw),0,dir*Math.cos(suite.yaw)),0,1.5);
      return ray.intersectObjects(glazing,false);
    };
    for(let i=0;i<8;i++){
      const y=suite.floor-i*suite.rise+1.34;
      // A downward ray just inside the railing must only hit the deck.
      for(const u of [.23,1.51,2.66]){
        const [x,z]=suite.world(u,2.872);
        const ray=new T.Raycaster(new T.Vector3(x,y-1.24,z),new T.Vector3(0,-1,0),0,.12);
        const hits=ray.intersectObject(city.scene,true);
        assert.equal(hits.length,1,'Balcony surface count at '+[i,u]);
      }
      assert.ok(sight(-3,1,y).length);
      assert.equal(sight(-1.51,-1,y).length,0);
    }
    const walk=[[-1.41,-1.51],[0,-1.51],[0,2.43],[2.6,2.43],[2.6,-1.75],[1.14,-1.75],[1.14,.86]];
    for(const args of walk)go(...args);
    assert.ok(Math.abs(p.y-suite.floor-suite.rise)<.001);
    assert.ok(!suite.clear(...suite.world(0,2)));
    for(const [u,v] of [[1.14,-1.26],[-1.67,-1.26],[-1.67,-2.02],[-1.67,-1.26],[1.14,-1.26],[1.14,.86]])go(u,v);
    go(-.89,.37);
    assert.equal(suite.action(),'坐下看湖');
    suite.interact(false);
    assert.equal(suite.action(),'起身');
    go(1.14,.86);
    assert.equal(suite.action(),'');
    for(const args of walk.reverse())go(...args);
    assert.equal(suite.action(),'下一楼');
    suite.interact(true);
    assert.ok(!suite.active);
    suite.interact(true);
    assert.ok(suite.active);
    city.spawn(city.bridge);
    assert.ok(!suite.active);
    console.log('C31.3 W05 lift, balcony, stairs, roof, return and reset passed');
    console.log('C31 W06 street to lake walk in both directions and window lighting passed');
  }
  walkRoute('H01','H02','H03');
  {
    const p=city.body.position;
    const windows=city.scene.getObjectByName('Hankou office windows');
    assert.ok(windows.count>450&&windows.count<1300);
    for(const time of ['Day','Dusk','Night','Day']){
      city.update(0,true,time,true);
      assert.equal(windows.visible,time!=='Day');
    }
    city.offices.light(.3);assert.ok(city.offices.night.visible);
    city.offices.light(1);assert.ok(!city.offices.night.visible);
    const walkTo=(a,b)=>{
      const n=Math.ceil(Math.hypot(a-p.x,b-p.z)/.06);
      for(let i=n;i>0;i--)city.move((a-p.x)/i,(b-p.z)/i,0,1/60,false);
      assert.ok(Math.hypot(p.x-a,p.z-b)<.002,'East plaza '+[a,b,p.x,p.z]);
    };
    const bridge=crossings[2];
    const approach=[bridge.x-2.68*Math.cos(bridge.yaw),bridge.z+2.68*Math.sin(bridge.yaw)];
    const path=[[39.48,-53.21],[28.32,-54.18],[39.48,-53.21],[52.93,-53.21],[54.59,-48.24],approach];
    for(const [x,z] of [...path,...path.reverse()])walkTo(x,z);
    assert.ok(!city.clear(43.39,-55.225));
    const span=city.scene.getObjectByName('Second Yangtze span');
    span.updateWorldMatrix(true,true);
    const stays=span.getObjectByName('Second Bridge stays');
    assert.equal(stays.children[0].count,80);
    for(const side of [-2.68,2.68,-.98,.98]){
      const eye=new T.Vector3(side,Math.abs(side)>2?1.75:2.25,0).applyMatrix4(span.matrixWorld);
      const forward=new T.Vector3(0,0,-1).transformDirection(span.matrixWorld);
      const ray=new T.Raycaster(eye,forward,0,bridge.length);
      assert.equal(ray.intersectObject(span,true).length,0,'Second Bridge sightline '+side);
    }
    for(const d of [bridge.length,0])walkTo(approach[0]-d*Math.sin(bridge.yaw),approach[1]-d*Math.cos(bridge.yaw));
    console.log('C29 cable fans, upper deck and both sidewalks passed');
    console.log('C27 financial plaza to lake and Second Bridge sidewalk passed');
  }
  {
    const {lakes,body}=city,p=body.position;
    city.spawn('H02 西北湖公园');
    for(const path of [lakes.west,lakes.east,[...lakes.west].reverse(),[...lakes.east].reverse()]){
      for(const [a,b] of path){
        const n=Math.ceil(Math.hypot(p.x-a,p.z-b)/.069);
        for(let j=n;j>0;j--)city.move((a-p.x)/j,(b-p.z)/j,0,1/60,false);
        assert.ok(Math.hypot(p.x-a,p.z-b)<.001,'Lake walk '+[a,b,p.x,p.z]);
      }
    }
    lakes.detail(new T.Vector3(p.x,2,p.z),3);
    assert.ok(lakes.spray.mesh.visible&&lakes.spray.time.value===3);
    lakes.detail(new T.Vector3(0,90,0),4);
    assert.ok(!lakes.spray.mesh.visible&&lakes.spray.time.value===3);
    console.log('C26 twin shore circuits in both directions and jet culling passed');
  }
  {
    const [x,,z]=city.finance.site(0,0),p=city.body.position;
    city.spawn('机场联络桥');
    const approach=streets.find(r=>r.points.at(-1)[0]===x&&r.points.at(-1)[1]===z&&r.points.length===4);
    assert.ok(approach);
    for(const [a,b] of approach.points){
      const n=Math.ceil(Math.hypot(a-p.x,b-p.z)/.05);
      for(let i=n;i>0;i--)city.move((a-p.x)/i,(b-p.z)/i,0,1/60,false);
      assert.ok(Math.hypot(p.x-a,p.z-b)<.01,'Airport bridge to bank');
    }
    function stroll(dx,dz,n){
      const a=p.x+dx*n,b=p.z+dz*n;
      for(let i=0;i<n;i++)city.move(dx,dz,0,1/60,false);
      assert.ok(Math.hypot(p.x-a,p.z-b)<.01,'Financial west '+[p.x-x,p.z-z,a-x,b-z]);
    }
    stroll(0,-.05,131);
    assert.ok(!city.clear(x,z-7.8));
    stroll(0,.05,69);
    stroll(-.05,0,180);
    stroll(.05,0,360);
    stroll(.05,0,50);
    stroll(0,.05,62);
    assert.ok(city.clear(x+8.741,z-1.09));
    console.log('C25 bank lobby, continuous colonnade and bus stop passed');
  }
  walkRoute('H04','H05');
  {
    const {site}=city.plaza,p=city.body.position;
    for(const name of ['武士守护神','开心人头马']){
      const full=city.scene.getObjectByName(name),lite=city.scene.getObjectByName(name+' LOD');
      assert.ok(lite.geometry.index.count<full.geometry.index.count*.6);
      city.plaza.detail(new T.Vector3(0,60,0));
      assert.ok(lite.visible&&!full.visible);
      city.plaza.detail(new T.Vector3(...site(4,0,1.6)));
      assert.ok(!lite.visible&&full.visible);
      for(const m of [full,lite]){
        m.geometry.computeBoundingBox();
        const {min,max}=m.geometry.boundingBox;
        assert.ok(min.y>.21&&min.y<.26&&max.y>3.9&&max.y<4.3);
      }
    }
    const office=new T.Box3().setFromObject(city.scene.getObjectByName('Wuhan Plaza tower'));
    assert.ok(office.max.y>46&&office.min.y>6.9);
    const [x,y,z]=site(0,0);
    for(const s of [-1,1])assert.ok(!city.clear(x+2.292,z+2.06*s));
    assert.ok(city.clear(x+2.292,z));
    for(const fps of [20,60,120]){
      city.spawn('H04 武汉广场购物中心');
      const walk=(a,b)=>{
        const n=Math.ceil(Math.hypot(a,b)*20);
        for(let i=0;i<n;i++)city.move(a/n,b/n,0,1/fps,false);
      };
      const wait=()=>{for(let j=0;j<fps*6;j++)city.move(0,0,0,1/fps,false)};
      walk(0,z-p.z-.616);walk(-8,0);
      wait();
      assert.ok(Math.abs(p.y-y-3.68)<.01,'Up escalator '+[p.x-x,p.z-z,p.y]);
      walk(-10.2-(p.x-x),0);walk(0,-1.134);walk(8.8,0);walk(0,1.75);
      assert.ok(Math.hypot(p.x-x+1.4,p.z-z)<.01,'Park window '+[p.x-x,p.z-z]);
      walk(0,1.75);walk(-8.8,0);walk(0,-1.134);walk(1.21,0);
      wait();
      assert.ok(Math.abs(p.y-y)<.01);
      walk(7.8,0);
      assert.ok(p.x>x+4.51,'East entrance');
    }
    console.log('C24 statues, paired escalators and park window at 20/60/120 Hz passed');
  }
  {
    const {park,body}=city,{site,fun}=park;
    const p=body.position;
    p.set(...site(-7,0));
    function step(dx,dz,n){
      const a=p.x+n*dx,b=p.z+n*dz;
      for(let j=0;j<n;j++)city.move(dx,dz,0,1/60,false);
      assert.ok(Math.hypot(p.x-a,p.z-b)<.01,'Park walk '+[p.x,p.z,a,b]);
    }
    step(.05,0,140);
    assert.ok(Math.abs(p.y-.98)<.01);
    const [x,,z]=site(0,0);
    assert.ok(!city.clear(x,z+2)&&!city.clear(x+fun.turn.position.x,z+fun.turn.position.z));
    assert.ok(fun.turn.position.z< -3&&city.clear(x+9.16,z+2.83));
    step(.05,0,98);
    step(0,.05,222);
    step(0,-.05,222);
    step(-.05,0,238);
    park.animate(3);
    city.travel.update(3,false);
    assert.ok(fun.rotor.rotation.z>0&&fun.cars.every(c=>Math.abs(c.rotation.z+fun.rotor.rotation.z)<.001));
    const angle=fun.turn.rotation.y;
    city.update(.1,true,'Day',true);
    assert.equal(fun.turn.rotation.y,angle);
    step(.05,0,453);
    const ride=city.travel;
    assert.ok(!Object.keys(city.places).some(name=>name.includes('摩天轮')));
    for(const rate of [20,60,120]){
      assert.equal(ride.action(),'乘坐摩天轮');
      ride.interact(false);
      assert.ok(ride.locked);
      let peak=0;
      const camera=new T.PerspectiveCamera();
      for(let i=0;i<36*rate&&ride.locked;i++){
        ride.update(1/rate,false);
        if(p.y>peak)peak=p.y;
        if(p.y>9&&body.visible){
          ride.frame(camera);
          assert.ok(!body.visible&&Math.abs(camera.position.y-p.y-.66)<.001);
          ride.switchView();ride.frame(camera);
          assert.ok(body.visible&&camera.position.distanceTo(p)>5);
          ride.switchView();ride.frame(camera);
        }
      }
      assert.ok(peak>9.7&&!ride.locked&&city.clear(p.x,p.z)&&p.y<.2);
    }
    ride.interact(false);
    ride.update(5,false);
    assert.ok(ride.locked);
    ride.interact(false);
    assert.ok(!ride.locked&&body.visible&&city.clear(p.x,p.z));
    ride.interact(true);
    assert.ok(p.y>9.7);
    ride.interact(true);
    assert.ok(!ride.locked&&city.clear(p.x,p.z));
    console.log('C23 park entrances, upright cabins, wheel ride, cameras and return passed');
  }
  walkRoute('H11','H07','H20');
  walkRoute('H16','H17','H14');
  {
    const {site}=city.grocery;
    const [x,y,z]=site(0,0);
    for(const side of [-1,1]){
      assert.ok(!city.clear(x-2,z+side*1.94)&&!city.clear(x+2.52,z+side*1.62));
      assert.ok(city.clear(x+side*4.15,z-3.3));
      city.body.position.set(x-7*side,y,z);
      for(let j=0;j<280;j++){
        city.move(side*.05,0,0,1/60,false);
        if(Math.abs(city.body.position.x-x)<4.9)assert.ok(Math.abs(city.body.position.y-y)<.01);
      }
      assert.ok(Math.abs(city.body.position.x-x-7*side)<.01);
    }
    const p=city.body.position;
    p.set(x-4.1,y,z-4.23);
    function stride(dx,dz,n){
      const a=p.x+n*dx,b=p.z+n*dz;
      for(let j=0;j<n;j++)city.move(dx,dz,0,1/60,false);
      assert.ok(Math.hypot(p.x-a,p.z-b)<.01,'Supermarket walk '+[p.x-x,p.z-z,a-x,b-z]);
    }
    // Follow the real stepped feet in both directions, plus a flat aisle
    // parallel to the beds. Check the lens, not just the collision bounds.
    const chase=new T.PerspectiveCamera(63,16/9,.055,1800);
    function track(dx,dz,count){
      const previous=chase.position.clone();
      for(let i=0;i<count;i++){
        city.move(dx,dz,0,1/60,false);
        const aim=p.clone();aim.y+=.96;
        chase.position.copy(aim).add(new T.Vector3(-dx*100,.8,-dz*100));
        chase.lookAt(aim);
        city.frame(chase,aim,true,1/60);
        if(i){
          assert.ok(Math.abs(chase.position.y-previous.y)<.065,'Carrefour camera height '+[i,dx,dz]);
          assert.ok(chase.position.distanceTo(previous)<.16,'Carrefour camera distance '+[i,dx,dz]);
        }
        previous.copy(chase.position);
      }
    }
    track(.05,0,164);
    assert.ok(Math.abs(p.y-y-3.95)<.01);
    for(const side of [-1,1]){
      assert.ok(city.grocery.overhead(new T.Vector3(x+side*4.92,p.y+1,z)));
      assert.ok(city.grocery.overhead(new T.Vector3(x,p.y+1,z+side*5.3)));
    }
    // Skim all four walls with a long chase arm. No corner of the visible
    // near plane may cross the interior finish, even when looking sideways.
    const landing=p.clone();
    for(const aspect of [390/844,16/9,32/9]){
      const lens=new T.PerspectiveCamera(63,aspect,.055,1800);
      lens.near=city.grocery.floors.near(lens);
      lens.updateProjectionMatrix();
      for(const [u,v,dx,dz] of [[4.49,-2.7,.29,4],[-4.49,-2.8,-.29,4],[.3,4.86,4,.29],[3.98,-4.86,-4,-.29]]){
        p.set(x+u,landing.y,z+v);
        const target=p.clone();target.y+=.96;
        lens.position.copy(target).add(new T.Vector3(dx,.5,dz));
        lens.lookAt(target);
        city.frame(lens,target,true);
        lens.updateMatrixWorld();
        for(const a of [-1,1])for(const b of [-1,1]){
          const q=new T.Vector3(a,b,-1).unproject(lens);
          assert.ok(Math.abs(q.x-x)<4.78&&Math.abs(q.z-z)<5.16,'Carrefour near plane inside wall');
        }
      }
    }
    p.copy(landing);
    stride(0,.05,114);track(-.05,0,140);
    track(.05,0,140);stride(0,-.05,114);
    track(-.05,0,164);
    assert.ok(Math.abs(p.y-y)<.01);
    // The stair cutout must not punch through the north facade. Check from
    // the stair side so an exterior trim strip cannot mask a missing wall.
    city.scene.updateMatrixWorld(true);
    for(const u of [-3.21,-1.07,.46,3.21]){
      const probe=new T.Raycaster(new T.Vector3(x+u,y+3.827,z-5.1),new T.Vector3(0,0,-1),0,.15);
      assert.ok(probe.intersectObject(city.scene,true).length,'Carrefour stairwell perimeter');
    }
    for(const side of [-1,1])for(const corner of [-1,1]){
      const probe=new T.Raycaster(new T.Vector3(x+side*5.21,y+3.49,z+corner*5.13),new T.Vector3(-side,0,0),0,.29);
      assert.equal(probe.intersectObject(city.scene,true).length,1,'Carrefour corner return');
    }
    // One visible end face at the back of each shelf, from either side.
    for(const [u,v,w,levels] of [[0,4.84,8.86,4],[.61,2.39,.94,3],[.61,-2.39,.94,3]]){
      for(const side of [-1,1])for(let j=0;j<levels;j++){
        const origin=new T.Vector3(x+u+side*(w/2+.06),y+.18+j*.476,z+v+Math.sign(v)*.282);
        const hits=new T.Raycaster(origin,new T.Vector3(-side,0,0),0,.092).intersectObject(city.scene,true);
        assert.equal(hits.length,1,'Carrefour shelf end '+[u,v,side,j]);
      }
    }
    for(const side of [-1,1])for(const v of [-1.37,1.37])for(const d of [5.3,6.5]){
      const a=x+side*d;
      const base=city.grocery.grade(a,z,city.elevation(a,z))+.12;
      const probe=new T.Raycaster(new T.Vector3(a+.003,base+.4,z+v-.12),new T.Vector3(0,0,1),0,.2);
      assert.equal(probe.intersectObject(city.scene,true).length,1,'Carrefour handrail post '+[side,v,d]);
    }
    const panes=city.scene.getObjectsByProperty('name','Carrefour south glass');
    assert.equal(panes.length,2);
    for(const glass of panes){
      const origin=glass.localToWorld(new T.Vector3(.51,0,.57));
      glass.parent.updateWorldMatrix(true,true);
      const hits=new T.Raycaster(origin,new T.Vector3(0,0,-1),0,1).intersectObject(glass.parent,true);
      assert.ok(hits.length===1&&hits[0].object===glass,'Carrefour clear window opening');
    }
    console.log('C21 supermarket, both doorways, produce and checkout passed');
  }
  const [x,z]=entry('H16');
  assert.equal(x,entry('H12')[0]);
  assert.equal(x,entry('H08')[0]);
  // Cross the landing from the west-facing exit, reach the boarding queue
  // and bike rack, then walk north without cutting through either fixture.
  {
    const {x:mx,z:mz}=metro[0],exit=[mx-2.23,mz],path=[x,mz];
    const [bx,bz]=shelters[0].at;
    const visits=[exit,path,[bx,bz+1.04],path,[x,mz+2.58],[mx-2.1,mz+2.58],path,entry('H12')];
    for(const [i,[u,v]] of visits.entries()){
      if(!i)continue;
      const [a,b]=visits[i-1];
      for(let j=0;j<=100;j++)assert.ok(city.clear(a+(u-a)*j/100,b+(v-b)*j/100),'H16 connection '+i);
    }
    const canopies=city.scene.getObjectsByProperty('name','早点街红棚');
    assert.equal(canopies.length,2);
    const eye=new T.Vector3(exit[0],city.elevation(...exit)+1.28,exit[1]);
    for(const stall of canopies){
      const dir=stall.position.clone().add(new T.Vector3(0,1.86,.66)).sub(eye);
      const ray=new T.Raycaster(eye,dir.clone().normalize(),0,dir.length()-.3);
      for(const name of ['武胜路地铁口','武胜路公交站','武胜路站前']){
        assert.equal(ray.intersectObject(city.scene.getObjectByName(name),true).length,0,'Awning obscured by '+name);
      }
    }
    console.log('C04 station, shelter, rack and breakfast sightlines passed');
  }
  {
    const meal=city.meal;
    city.spawn('H12 早点街');
    assert.equal(meal.action(),'来碗热干面');
    meal.interact();
    meal.update(.9,false);
    assert.equal(meal.action(),'');
    meal.update(1,false);
    assert.equal(meal.action(),'自己拌面');
    meal.update(15,false);
    assert.equal(meal.action(),'自己拌面','Mix only on a second interaction');
    meal.interact();
    const bowl=city.scene.getObjectByName('红纸碗');
    const sticks=bowl.getObjectByName('拌面筷尖'),picked=bowl.getObjectByName('挑起的面条');
    const bed=bowl.getObjectByName('碗里面条');
    const mealCamera=new T.PerspectiveCamera(63,1,.055,500);
    for(let pass=0;pass<3;pass++){
      const before=bed.material.color.g;
      meal.update(mixSeconds*.48/3,false);
      assert.ok(sticks.position.y>.4&&picked.visible,'Lift the noodles on each pass');
      picked.geometry.computeBoundingBox();
      const {min,max}=picked.geometry.boundingBox;
      assert.ok(max.y>sticks.position.y&&min.y<.222,'Strands drape from chopsticks to bowl');
      city.scene.updateMatrixWorld(true);
      for(const aspect of [.46,16/9]){
        mealCamera.aspect=aspect;
        mealCamera.updateProjectionMatrix();
        meal.frame(mealCamera);
        mealCamera.updateMatrixWorld(true);
        const tip=sticks.getWorldPosition(new T.Vector3()).project(mealCamera);
        assert.ok(Math.abs(tip.x)<.9&&Math.abs(tip.y)<.9,'Keep lifts in the close-up');
      }
      assert.equal(bed.rotation.y,0);
      assert.equal(bowl.rotation.y,0);
      meal.update(mixSeconds*.52/3,false);
      assert.ok(!picked.visible&&sticks.position.y<.26,'Release before the next lift');
      assert.ok(bed.material.color.g<before,'Each fold spreads more sesame paste');
    }
    meal.update(.01,false);
    assert.equal(meal.action(),'坐下吃面');
    meal.interact();
    assert.equal(meal.action(),'起身');
    meal.update(.6,false);
    assert.ok(bowl.position.y<.96&&picked.visible);
    const seats=city.scene.getObjectsByProperty('name','早点街小塑料凳');
    assert.equal(seats.length,8);
    const tables=city.scene.getObjectsByProperty('name','早点街折叠桌');
    const counters=city.scene.getObjectsByProperty('name','早点街摊台');
    assert.equal(tables.length,4);
    assert.equal(counters.length,6);
    city.scene.updateMatrixWorld(true);
    for(const table of tables){
      const bounds=new T.Box3().setFromObject(table);
      for(const item of [...counters,...seats]){
        assert.ok(!bounds.intersectsBox(new T.Box3().setFromObject(item)),'Breakfast table overlap');
      }
    }
    meal.interact();
    assert.ok(!meal.active);
    assert.equal(bowl.position.y,.96);
    meal.interact();
    meal.update(0,true);
    assert.equal(meal.action(),'自己拌面');
    meal.interact();
    meal.update(0,true);
    assert.equal(meal.action(),'坐下吃面');
    assert.ok(!picked.visible);
    city.move(.08,0,0,.016,false);
    assert.ok(!meal.active);
    const [a]=entry('H12');
    const snacks=city.scene.getObjectsByProperty('name','早点街红棚').find(o=>o.position.x>a);
    city.body.position.x=snacks.position.x;
    assert.equal(meal.action(),'烧卖和豆皮');
    meal.interact();
    city.spawn('H16 武胜路');
    assert.ok(!meal.active);
    for(const {position} of seats){
      const outer=Math.abs(a-position.x)>4;
      const x=position.x+(outer?0:.68*Math.sign(a-position.x)),z=position.z+(outer?.68:0);
      assert.ok(city.clear(x,z));
      city.body.position.set(x,position.y,z);
      assert.equal(meal.action(),'坐下吃面');
      meal.interact();
      meal.update(0,true);
      assert.equal(meal.action(),'起身');
      city.move(.02,0,0,.016,false);
      assert.ok(!meal.active);
    }
    for(let i=-40;i<=40;i++)for(const d of [1.25,1.65,2.05]){
      assert.ok(city.clear(a+i*.1,snacks.position.z-d),'Rear stall passage');
    }
    console.log('C05 ordering, manual mixing, reduced motion, exit and passage passed');
  }
  {
    city.spawn('H08 小学');
    const pos=city.body.position,gateX=pos.x,gateZ=pos.z-1.82;
    assert.equal(city.school.action(),'看看文具');
    city.school.toggle();
    const camera=new T.PerspectiveCamera();
    city.frame(camera,pos.clone(),true);
    assert.ok(!city.body.visible);
    function walkSchool(dx,dz){
      const x=gateX+dx,z=gateZ+dz;
      const count=Math.ceil(Math.hypot(x-pos.x,z-pos.z)/.07);
      for(let i=count;i>0;i--)city.move((x-pos.x)/i,(z-pos.z)/i,0,1/60,false);
      assert.ok(Math.hypot(pos.x-x,pos.z-z)<.001,'School route '+[dx,dz]);
    }
    walkSchool(0,-3.49);
    assert.ok(!city.school.browsing);
    walkSchool(5.6,-3.49);
    walkSchool(5.6,-6.28);
    city.frame(camera,pos.clone(),true);
    assert.ok(!city.body.visible&&Math.abs(camera.position.y-pos.y-1.15)<.01);
    walkSchool(5.6,-10);
    assert.ok(!city.clear(gateX+5.6,gateZ-11.04));
    walkSchool(5.6,-3.49);
    walkSchool(22.14,-3.49);
    walkSchool(12.49,-3.49);
    walkSchool(12.49,-12.92);
    city.spawn('H08 小学');
    city.school.toggle();
    city.spawn(city.bridge);
    assert.ok(!city.school.browsing);
    console.log('C06 stationery, south gate, classroom aisle, east and north exits passed');
  }
  {
    city.spawn('H13 公寓');
    const pos=city.body.position,{x,z}=pos,camera=new T.PerspectiveCamera();
    function visit(dx,dz){
      const count=Math.ceil(Math.hypot(x+dx-pos.x,z+dz-pos.z)/.06);
      for(let i=count;i>0;i--)city.move((x+dx-pos.x)/i,(z+dz-pos.z)/i,0,1/60,false);
      assert.ok(Math.hypot(pos.x-x-dx,pos.z-z-dz)<.001,'Residence route '+[dx,dz]);
    }
    const {street,apartmentY,roof,storey}=city.flatVisit.layout;
    const step=(t,u)=>visit(street-x+t,u);
    const checkLevel=y=>assert.ok(Math.abs(pos.y-y-.24)<.01,'Landing '+[pos.y,y]);
    function climb(up){
      const first=up ? .85 : 2.55,second=3.4-first;
      step(first,0);
      step(first,-4);
      step(second,-4);
      step(second,0);
    }
    step(.85,0);
    assert.equal(roof,5*storey);
    assert.equal(apartmentY,3*storey);
    assert.deepEqual(city.flatVisit.beacons.map(b=>b.name),['1F','4F']);
    for(let i=0;i<5;i++){
      checkLevel(storey*i);
      for(const u of (i?[.29,-2.2]:[-2.2])){
        const eye=new T.Vector3(street+.42,pos.y+1.27,z+u);
        const through=new T.Raycaster(eye,new T.Vector3(-1,0,0),0,.65);
        const panes=city.scene.getObjectByName('楼道窗');
        const hits=through.intersectObject(panes.parent,true);
        assert.ok(hits.length&&hits.every(hit=>hit.object===panes),'Stairwell glazing '+[i,u]);
      }
      if(i===3){
        step(6.4,0);
        city.frame(camera,pos.clone(),true);
        assert.ok(!city.body.visible&&Math.abs(camera.position.y-pos.y-1.19)<.01);
        step(6.4,-1.55);
        assert.ok(!city.flatVisit.clear(street+6.6,z-3.72),'Dining table');
        assert.ok(!city.flatVisit.clear(street+4.55,z+3.13),'Bed');
        assert.ok(!city.flatVisit.clear(street+4.55,z-2.16),'Screen');
        step(5.98,0);
        step(5.98,2.21);
        step(6.4,2.21);
        step(7.49,2.21);
        assert.equal(city.flatVisit.action(),'看看电脑');
        city.flatVisit.interact(false);
        city.frame(camera,pos.clone(),true);
        assert.ok(city.flatVisit.viewing&&camera.position.y>apartmentY);
        step(7.49,.12);
        assert.ok(!city.flatVisit.viewing);
        step(8.45,.12);
        const dining=city.scene.getObjectByName('住宅');
        for(const dx of [-3.75,-2.69,-1.63]){
          const probe=new T.Raycaster(new T.Vector3(street+8,apartmentY+1.4,z+dx+.15),new T.Vector3(1,0,0),0,1.6);
          const hits=probe.intersectObject(dining,true);
          assert.ok(hits.length&&hits.every(h=>h.object.material.transparent||h.object.name==='外窗反光'),'Dining window');
        }
        const windowRay=new T.Raycaster(new T.Vector3(pos.x,apartmentY+1.5,pos.z),new T.Vector3(1,0,0),0,2);
        assert.equal(windowRay.intersectObject(city.scene.getObjectByName('住宅'),true).length,0,'Clear window');
        assert.equal(city.flatVisit.action(),'关阳台门');
        city.flatVisit.interact(false);
        city.flatVisit.slide(1,false);
        const hits=()=>windowRay.intersectObject(city.scene.getObjectByName('住宅'),true).length;
        city.scene.updateMatrixWorld(true);
        assert.ok(hits()>0);
        assert.ok(!city.flatVisit.clear(street+9,z+.12),'Closed balcony door');
        assert.equal(city.flatVisit.action(),'开阳台门');
        city.flatVisit.interact(true);
        city.scene.updateMatrixWorld(true);
        assert.equal(hits(),0);
        step(9.1,.12);
        assert.equal(city.flatVisit.action(),'');
        step(10.2,.12);
        checkLevel(apartmentY);
        city.flatVisit.interact(true);
        assert.ok(!city.flatVisit.clear(street+9.1,z+.12));
        step(10.2,3.76);
        assert.ok(!city.flatVisit.clear(street+10.61,z+3.76),'Balcony guard');
        step(10.2,.12);
        city.flatVisit.interact(true);
        step(8.45,.12);
        step(4,0);
      }else{
        assert.ok(!city.flatVisit.clear(street+3.25,z),'Closed floor '+(i+1));
      }
      climb(true);
    }
    checkLevel(roof);
    step(6,0);
    step(6,3);
    step(1,3);
    step(6,3);
    assert.equal(city.flatVisit.action(),'');
    assert.ok(!city.flatVisit.clear(street+6,z+4.7));
    step(6,0);
    for(let i=4;i>=0;i--){
      climb(false);
      checkLevel(storey*i);
    }
    visit(0,0);
    step(.85,0);
    climb(true);
    city.spawn('H13 公寓');
    step(.85,0);
    checkLevel(0);
    for(const [label,yaw,level] of [['直达四楼',-Math.PI/2,apartmentY],['返回一楼',Math.PI/2,0]]){
      step(1.89,0);
      assert.equal(city.flatVisit.action(),label);
      assert.equal(city.flatVisit.interact(false),yaw);
      city.move(0,0,0,1/60,false);
      checkLevel(level);
      assert.equal(city.flatVisit.action(),'');
      if(level){step(6,0);checkLevel(apartmentY)}
    }
    visit(0,0);
    city.spawn(city.bridge);
    console.log('C07 stairs, closed floors, fourth floor, desk, roof, descent and travel passed');
  }
  {
    city.spawn('H06 中学');
    const pos=city.body.position,x=pos.x,z=pos.z-1.4;
    function visit(dx,dz){
      const count=Math.ceil(Math.hypot(x+dx-pos.x,z+dz-pos.z)/.065);
      for(let i=count;i>0;i--)city.move((x+dx-pos.x)/i,(z+dz-pos.z)/i,0,1/60,false);
      assert.ok(Math.hypot(pos.x-x-dx,pos.z-z-dz)<.001,'Middle school route '+[dx,dz,pos.x-x,pos.z-z,pos.y]);
    }
    visit(0,-3.51);
    visit(-5,-3.51);
    assert.ok(!city.clear(x-5,z-2.14));
    visit(0,-3.51);
    const wing=(u,v)=>visit(u-6.6,v);
    wing(.52,-3.51);
    wing(.52,-5.32);
    const ring=a=>wing(2.11*Math.cos(a),-7.55-2.11*Math.sin(a));
    for(const direction of [1,1,-1,-1]){
      const up=direction>0;
      const base=pos.y;
      wing(2.11,-5.94);
      if(!up)wing(.52,-5.44);
      for(let i=0;i<=60;i++)ring((up?i:60-i)*Math.PI/40);
      assert.ok(Math.abs(pos.y-base-direction*3.28)<.01);
      if(up)wing(.52,-5.44);
      wing(2.11,-5.94);
      wing(6.32,-5.94);
      wing(6.32,-8.27);
      wing(11.52,-8.27);
      assert.ok(Math.abs(pos.y-base-direction*3.28)<.01);
      wing(6.32,-8.27);
      wing(6.32,-5.94);
    }
    wing(2.11,-5.94);
    wing(.52,-5.32);
    wing(.52,-3.51);
    wing(.45,-5.44);
    wing(-1.2,-5.44);
    assert.ok(pos.y<.25);
    wing(0,-5.44);
    for(const hz of [30,60,120]){
      wing(.52,-3.51);
      wing(.52,-5.32);
      wing(2.11,-5.94);
      // Coarse quarter turns only. Run into the outer rail between turns
      // so the shared contact solver must slide along the curved surface.
      for(let lap=0;lap<2;lap++){
        for(let j=0;j<3;j++){
          const a=j*Math.PI/2;
          const target=(lap+(j+1)/3)*3.28+.205;
          for(let i=0;i<hz*3&&pos.y<target-.04;i++)
            city.move(-Math.sin(a)*4.8/hz,-Math.cos(a)*4.8/hz,0,1/hz,false);
          assert.ok(pos.y>=target-.04,'Rail slide '+[hz,lap,j,pos.x-x,pos.z-z,pos.y]);
        }
        if(!lap){
          wing(.52,-5.44);
          wing(2.11,-5.94);
        }
      }
      city.spawn('H06 中学');
      visit(0,-3.51);
    }
    visit(-.28,-3.51);
    visit(-.28,-8.27);
    visit(4.92,-8.27);
    const eye=pos.clone();eye.y=1.56;
    const camera=new T.PerspectiveCamera();
    city.frame(camera,eye,true);
    assert.ok(!city.body.visible&&Math.abs(camera.position.y-pos.y-1.29)<.01);
    assert.ok(!city.clear(x+5.5,z-8.27));
    const campus=city.scene.getObjectByName('中学');
    const toCourt=new T.Vector3(x+9.62,.22,z-6.28).sub(eye);
    const sight=new T.Raycaster(eye,toCourt.clone().normalize(),0,toCourt.length());
    assert.equal(sight.intersectObject(campus,true).length,0,'Classroom view of court');
    visit(-.28,-8.27);
    visit(-.28,-3.51);
    visit(8.36,-3.51);
    visit(8.36,-6.28);
    visit(9.62,-6.28);
    const game=city.court;
    assert.equal(game.action(),'加入篮球赛');
    game.interact();
    for(let i=0;i<5;i++){
      game.step(.65,false);
      assert.ok(game.aiming);
      game.step(i===2?.12:.55,false);
      game.interact();
      game.step(.86,false);
      game.step(.84,false);
    }
    assert.equal(game.hint(),'五球挑战 · 命中 4 / 5');
    game.interact();
    assert.ok(!game.active());
    game.interact();
    visit(9.62,-6.28);
    assert.ok(!game.active());
    visit(8.36,-6.28);
    visit(8.36,-3.51);
    visit(0,-3.39);
    visit(0,1.4);
    console.log('C08 three floors, round trip, court sightline, five shots, scoring and exit passed');
  }
  {
    const camera=new T.PerspectiveCamera(63,16/9,.055,100);
    city.spawn('H10 粒粒香与水塔');
    // Check exposed faces only. The opposite side of each trim piece
    // should be set back from its cap when viewed along the street.
    const shop=city.scene.getObjectByName('粒粒香炒饭');
    shop.parent.updateWorldMatrix(true,true);
    for(const side of [-1,1]){
      const ray=(x,y,z,reach,group=shop)=>{
        const origin=shop.localToWorld(new T.Vector3(x,y,z));
        return new T.Raycaster(origin,new T.Vector3(-side,0,0),0,reach).intersectObject(group,true);
      };
      assert.equal(ray(side*3.5,3.25,0,.12,shop.parent).length,1,'Fried rice sign projects past upper wall');
      assert.equal(ray(side*3.5,1.37,.02,.16).length,1,'Fried rice exterior corner');
      assert.equal(ray(-8.44+side*3.15,2.07,-.556,.13,shop.parent).length,1,'Green awning end cap');
    }
    const pos=city.body.position,x=pos.x,z=pos.z+2.1;
    function visit(dx,dz){
      const count=Math.ceil(Math.hypot(x+dx-pos.x,z+dz-pos.z)/.06);
      for(let i=count;i>0;i--)city.move((x+dx-pos.x)/i,(z+dz-pos.z)/i,0,1/60,false);
      assert.ok(Math.hypot(pos.x-x-dx,pos.z-z-dz)<.001,'Rice shop route '+[dx,dz]);
    }
    visit(0,3.91);
    visit(2.55,3.91);
    visit(0,4.15);
    assert.ok(!city.clear(x+2.55,z+5.125));
    const pan=city.scene.getObjectByName('炒锅'),fan=city.scene.getObjectByName('摇头壁扇');
    const rotor=fan.getObjectByName('扇叶');
    const pose=()=>[pan.position.y,fan.rotation.y,rotor.rotation.z];
    const initial=pose();
    const nearby=new T.Vector3(x,1.4,z+2);
    const far=new T.Vector3(x+20,1.4,z+2);
    const grains=pan.getObjectByName('翻炒');
    assert.ok(!grains.visible);
    city.rice.detail(nearby,.4);
    const moving=pose();
    assert.ok(moving.every((n,i)=>Math.abs(n-initial[i])>.001));
    assert.ok(grains.visible&&grains.position.y>.28);
    city.rice.detail(far,.4);
    assert.ok(!grains.visible);
    city.rice.detail(far,1.1);
    assert.deepEqual(pose(),initial);
    assert.equal(city.rice.action(),'坐下');
    assert.ok(!city.clear(x-1.35,z+4.15));
    city.rice.interact();
    city.frame(camera,pos.clone(),true);
    assert.equal(city.rice.action(),'看看炒饭');
    assert.ok(grains.visible);
    const gate=new T.Vector3(x+2.01,1.55,z-5.68).sub(camera.position);
    const sight=new T.Raycaster(camera.position,gate.clone().normalize(),0,gate.length()-.1);
    assert.equal(sight.intersectObject(city.scene.getObjectByName('粒粒香与水塔'),true).length,0,'Dining table to school gate');
    city.rice.interact();
    city.frame(camera,pos.clone(),true);
    assert.equal(city.rice.action(),'起身');
    assert.ok(!city.body.visible&&camera.position.distanceTo(new T.Vector3(x-1.35,1,z+4.15))<1.2);
    city.rice.interact();
    assert.ok(!city.rice.active);
    city.rice.interact();
    visit(0,-1.14);
    assert.ok(!city.rice.active);
    visit(-13.98,-1.14);
    visit(4.51,-1.14);
    visit(4.51,6.16);
    visit(13.23,6.16);
    assert.ok(!city.clear(x+10.5,z+8.68));
    visit(15.53,6.16);
    console.log('C09 dine-in, school view, fried rice, west crossing and east water tower lane passed');
  }
  {
    assert.equal(lanParty.label,'Lan Party');
    assert.equal(lanParty.place,'唐人网吧');
    city.spawn(lanParty.place);
    assert.ok(city.clear(city.body.position.x,city.body.position.z));
    assert.equal(city.market.action(),'上机');
    city.spawn('H09 电脑城与网吧');
    const {market,body}=city,p=body.position,x=p.x,z=p.z;
    const camera=new T.PerspectiveCamera(63,16/9,.055,100);
    function visit(u,v){
      const n=Math.ceil(Math.hypot(x+u-p.x,z+v-p.z)/.063);
      for(let i=n;i>0;i--)city.move((x+u-p.x)/i,(z+v-p.z)/i,0,1/60,false);
      assert.ok(Math.hypot(p.x-x-u,p.z-z-v)<.001,'H09 route '+[u,v,p.x-x,p.z-z]);
    }
    const panels=[];
    city.scene.getObjectByName('电脑城与网吧').traverse(o=>{
      if(o.name==='H09 marquee')panels.push(o);
    });
    assert.equal(panels.length,3);
    for(const panel of panels){
      const center=panel.getWorldPosition(new T.Vector3());
      const normal=panel.getWorldDirection(new T.Vector3());
      const ray=new T.Raycaster(center.clone().addScaledVector(normal,40),normal.negate(),0,40.2);
      const hits=ray.intersectObject(panel.parent,true);
      assert.ok(hits.length&&hits.every(hit=>hit.object===panel),'Only the printed sign face should face the street');
    }
    visit(0,-5.39);
    visit(-2.83,-5.39);
    assert.ok(!city.clear(x-4.1,z-5.39));
    assert.equal(market.action(),'看装机');
    for(const text of ['翻碟箱','离开柜台']){
      market.interact();
      city.frame(camera,p.clone(),true);
      assert.equal(market.action(),text);
      assert.ok(!body.visible);
    }
    market.interact();
    visit(0,-7.7);
    visit(-2.8,-11.34);
    visit(-2.8,-14.39);
    visit(-2.8,-11.34);
    visit(0,-7.7);
    visit(0,0);
    visit(5.19,0);
    visit(5.19,-2.35);
    visit(5.97,-2.55);
    assert.equal(market.action(),'上机');
    market.interact();
    city.frame(camera,p.clone(),true);
    assert.equal(market.action(),'起身');
    const cafe=city.scene.getObjectByName('网吧');
    const hall=city.scene.getObjectByName('电脑城');
    assert.ok(cafe.visible&&!hall.visible);
    market.detail(new T.Vector3(x,60,z));
    assert.ok(!cafe.visible&&!hall.visible);
    market.detail(camera.position);
    assert.ok(cafe.visible);
    assert.ok(!body.visible);
    visit(5.19,-2.35);
    assert.ok(!market.active);
    visit(5.19,-11.95);
    visit(5.19,0);
    assert.ok(!city.clear(x+1.78,z-4));
    console.log('C10 north-south aisle, parts, discs, independent cafe, LCD seat and return passed');
  }
  {
    city.spawn('H14 六渡桥与小巷');
    const p=city.body.position,x=p.x,z=p.z;
    function follow(u,v){
      const steps=Math.ceil(Math.hypot(x+u-p.x,z+v-p.z)/.065);
      for(let j=steps;j>0;j--)city.move((x+u-p.x)/j,(z+v-p.z)/j,0,1/60,false);
      assert.ok(Math.hypot(x+u-p.x,z+v-p.z)<.001,'H14 route '+[u,v,p.x-x,p.z-z]);
    }
    const alley=city.scene.getObjectByName('六渡桥与小巷');
    const paving=alley.getObjectByName('六渡桥石板路');
    assert.ok(paving.material.map.generateMipmaps);
    assert.equal(paving.geometry.attributes.uv.count,paving.geometry.attributes.position.count);
    assert.ok(city.scene.getObjectByName('汉口街边绿化'));
    const banks=city.scene.getObjectByName('Wuhan stone banks');
    assert.ok(banks.material.map.generateMipmaps);
    assert.equal(city.scene.getObjectByName('Zhonghua stone bank').material.map,banks.material.map);
    const {paintHankou}=await import('./src/wuhan/hankou-streets.js');
    const groups=new Map();
    paintHankou(([x,z],[u,v],width)=>{
      if(width!==.196)return;
      const cx=(x+u)/2,cz=(z+v)/2;
      const vertical=x===u;
      const street=streets.find(r=>r.kind==='street'&&Math.abs(vertical?r.points[0][0]-cx:r.points[0][1]-cz)<1.2&&
        (vertical?r.points[0][0]===r.points.at(-1)[0]:r.points[0][1]===r.points.at(-1)[1]));
      const key=streets.indexOf(street)+'/'+(vertical?cz:cx).toFixed(3);
      const row=groups.get(key)??[];
      row.push(vertical?cx:cz);
      groups.set(key,row);
      assert.ok(streets.some(r=>r.kind==='street'&&r.points.some(([a,b],i)=>{
        if(!i)return false;
        const [c,d]=r.points[i-1];
        return vertical?a===c&&Math.abs(cx-a)<1.2&&cz>=d&&cz<=b:
          b===d&&Math.abs(cz-b)<1.2&&cx>=c&&cx<=a;
      })), 'Zebra stripe misaligned '+[cx,cz]);
    });
    assert.equal(groups.size,18);
    const [gx,gz]=sheetPoint([455,497]);
    for(let i=-3;i<=3;i++){
      const z=gz+i*.35,y=city.elevation(gx,z);
      const ray=new T.Raycaster(new T.Vector3(gx,y+.41,z),new T.Vector3(0,-1,0),0,.47);
      const hit=ray.intersectObject(city.scene,true)[0];
      assert.ok(Math.abs(hit.point.y-y-.132)<.01,'Covered crossing '+i+' '+(hit.point.y-y));
    }
    for(const bars of groups.values())assert.equal(bars.length,7);
    assert.ok(alley.getObjectByName('六渡桥灯架'));
    const eye=new T.Vector3(x-.02,city.elevation(x,z+3.85)+1.51,z+3.85);
    const toSign=new T.Vector3(x+5.576,3.246,z-4.095).sub(eye);
    city.alley.detail(eye,0);
    for(const name of ['竹床下的小狗','南巷橘猫','支巷灰猫','夜市口的小狗'])assert.ok(alley.getObjectByName(name));
    const cat=alley.getObjectByName('支巷灰猫');
    const start=cat.position.z;
    city.alley.detail(new T.Vector3(x-8,1,z+21),1);
    assert.notEqual(cat.position.z,start);
    city.alley.detail(eye,0);
    alley.updateMatrixWorld(true);
    const sight=new T.Raycaster(eye,toSign.clone().normalize(),0,toSign.length());
    assert.ok(!sight.intersectObject(alley,true).length,'H14 north arch to café sign');
    follow(0,7.42);
    assert.ok(alley.getObjectByName('干烧小黄鱼'));
    follow(-8.137,7.42);
    follow(-8.137,10.98);
    follow(-7.915,10.98);
    follow(-8.137,10.98);
    follow(-8.137,7.42);
    follow(-10.11,7.42);
    follow(0,7.42);
    follow(4.62,8.54);
    follow(11.9,7.42);
    follow(13.12,7.31);
    follow(13.12,2.52);
    follow(10.64,2.52);
    assert.ok(!city.clear(x+10.64,z+1.4));
    follow(13.12,2.52);
    follow(13.12,7.31);
    follow(15.68,6.86);
    follow(13.16,7.28);
    const night=alley.getObjectByName('六渡桥夜市');
    city.alley.light(.16);
    assert.ok(night.visible);
    for(const name of ['改衣锁边','百货批发','皮鞋护理','寄 卖']){
      const sign=alley.getObjectByName(name).children[0];
      const center=sign.getWorldPosition(new T.Vector3());
      const from=new T.Vector3(center.x,city.elevation(center.x,z+16.8)+1.6,z+16.8);
      const dir=center.sub(from);
      const ray=new T.Raycaster(from,dir.clone().normalize(),0,dir.length()-.015);
      assert.equal(ray.intersectObject(night,true).length,0,'Night canopy hides '+name);
    }
    for(const shop of ['时尚眼镜','帽子专卖','手机维修','旧书摊'])
      assert.equal(night.getObjectsByProperty('name',shop).length,1,shop);
    assert.ok(!city.clear(x-6.02,z+14.76));
    follow(12.6,16.8);
    follow(-12.32,16.8);
    follow(-8.4,16.8);
    follow(-8.4,24.36);
    follow(-3.22,23.8);
    follow(3.36,23.8);
    assert.ok(alley.getObjectByName('南巷烧烤炒粉'));
    assert.ok(!city.clear(x-1.94,z+26.12));
    follow(-1.94,23.8);
    follow(-1.94,24.84);
    follow(-1.94,23.8);
    follow(3.36,23.8);
    follow(2.48,25.57);
    follow(1.69,27.12);
    follow(-3.14,27.12);
    follow(1.69,27.12);
    follow(2.48,25.57);
    follow(3.36,23.8);
    follow(3.36,16.8);
    city.alley.light(1);
    assert.ok(!night.visible);
    console.log('C11 café sightline, west lane, food stalls, trolley stop and east exit passed');
  }
  {
    city.spawn('H15 民众乐园');
    const p=city.body.position,x=p.x,z=p.z;
    const hall=city.scene.getObjectByName('民众乐园');
    hall.updateMatrixWorld(true);
    for(const [name,side] of [['魔戒海报',-1],['哈利波特海报',1]]){
      const print=hall.getObjectByName(name);
      const center=print.getWorldPosition(new T.Vector3());
      assert.equal(Math.sign(center.z-z),side);
      const eye=new T.Vector3(x-2,p.y+1.5,z);
      const hit=new T.Raycaster(eye,center.sub(eye).normalize()).intersectObject(hall,true);
      assert.equal(hit[0]?.object.name,name);
    }
    for(const dx of [.06,-.06]){
      for(let n=0;n<96;n++)city.move(dx,0,0,1/60,false);
      assert.ok(Math.abs(p.x-x-(dx>0?5.76:0))<.01);
    }
    const origin=x+.98;
    assert.equal(hall.getObjectsByProperty('name','拱顶端窗').length,2);
    const roofParts=['民众乐园屋面','中庭玻璃穹顶'].map(name=>hall.getObjectByName(name));
    for(let d=2;d<11.2;d+=.21)for(let u=-1.42;u<3.36;u+=.22){
      const ray=new T.Raycaster(new T.Vector3(origin+d,p.y+8,z+u),new T.Vector3(0,1,0));
      assert.ok(ray.intersectObjects(roofParts,false).length,'H15 roof gap '+[d,u]);
    }
    function go(d,u){
      const steps=Math.ceil(Math.hypot(origin+d-p.x,z+u-p.z)/.064);
      for(let n=steps;n>0;n--)city.move((origin+d-p.x)/n,(z+u-p.z)/n,0,1/60,false);
      assert.ok(Math.hypot(origin+d-p.x,z+u-p.z)<.001,'H15 blocked '+[d,u,p.x-origin,p.z-z,p.y]);
    }
    go(2.71,0);
    const floor=p.y;
    go(2.71,3.47);
    go(8.61,3.47);
    assert.ok(Math.abs(p.y-floor-2.88)<.01);
    const {records}=city.hall;
    go(9.25,2.48);
    assert.equal(records.action(),'翻看二手碟');
    records.interact();assert.equal(records.action(),'放回唱片');
    go(9.25,0);assert.equal(records.action(),'戴耳机试听');
    records.interact();assert.ok(records.active);
    go(9.25,2.19);assert.ok(!records.active);
    go(8.61,2.19);
    function circuit(){
      go(8.61,2.19);go(9.7,2.19);go(9.7,-1.51);
      go(2.71,-1.51);go(2.71,2.19);go(8.61,2.19);
    }
    circuit();
    go(8.61,4.77);go(2.71,4.77);
    assert.ok(Math.abs(p.y-floor-5.02)<.01);
    go(2.71,2.19);go(8.61,2.19);circuit();
    assert.ok(hall.getObjectByName('大头贴拍贴机'));
    go(9.46,3.24);go(9.89,3.24);
    assert.ok(!city.hall.clear(origin+10.34,z+3.24,false));
    go(9.89,.28);
    assert.ok(!city.hall.clear(origin+10.61,z+.28,false));
    go(8.61,2.19);
    go(2.71,2.19);go(2.71,3.47);go(8.61,3.47);
    assert.ok(Math.abs(p.y-floor-7.16)<.01);
    circuit();
    const cinema=city.hall.cinema,cam=new T.PerspectiveCamera(63,16/9,.05,100);
    const screen=city.scene.getObjectByName('环艺四厅');
    go(9.38,3.24);
    assert.ok(!cinema.action()&&cinema.hint().includes('取票'));
    for(const [u,time] of [[-.18,'18:30'],[.91,'20:30']]){
      go(9.38,u);
      assert.ok(cinema.action().includes(time));
      cinema.interact();assert.equal(cinema.action(),'收好电影票');
      cinema.frame(cam,false);
      cinema.interact();go(9.38,2.08);assert.ok(cinema.hint().includes('四厅'));
      go(9.38,3.24);cinema.interact();assert.ok(screen.visible);
      cinema.update(17);cinema.frame(cam,false);
      assert.ok(cam.position.y< -30);
      assert.equal(cam.far,26);
      cam.aspect=.48;
      cinema.frame(cam,true);
      cam.updateMatrixWorld();
      for(const x of [-4.8,4.8]){
        const corner=new T.Vector3(x,screen.position.y+6.07,0).project(cam);
        assert.ok(Math.abs(corner.x)<1&&Math.abs(corner.y)<1,'portrait screen fit');
      }
      cam.aspect=16/9;
      if(u<0)cinema.interact();else cinema.update(15);
      assert.ok(!screen.visible&&!cinema.active);
    }
    go(8.61,2.19);
    go(8.61,3.47);go(2.71,3.47);go(2.71,4.77);
    go(8.61,4.77);go(8.61,3.47);go(2.71,3.47);go(2.71,0);
    assert.ok(Math.abs(p.y-floor)<.01);
    go(-.98,0);
    for(let d=0;d<=12.1;d+=.08){
      const edge=Math.min(5.68,5.68-.47*(d-7.95));
      for(const offset of [.86,1.17])assert.ok(city.clear(origin+d,z+edge+offset),'H15 river walk '+d);
    }
    go(2.71,0);go(2.71,3.47);go(8.61,3.47);
    go(8.61,1.35);
    city.move(-.85,0,0,1/60,false);
    assert.ok(p.x>origin+8.1&&Math.abs(p.y-floor-2.88)<.01,'Gallery rail');
    city.spawn('H15 民众乐园');
    go(2.71,0);
    assert.ok(Math.abs(p.y-floor)<.01,'Reset H15 to street level');
    go(-.98,0);
    go(2.71,0);go(2.71,3.47);go(8.61,3.47);go(8.61,4.77);go(2.71,4.77);
    go(2.71,3.47);go(8.61,3.47);go(8.61,-1.43);go(9.47,-1.43);
    assert.equal(cinema.action(),'直达一楼');
    const liftX=p.x;
    function ride(up){
      cinema.interact();
      assert.ok(cinema.active&&!cinema.action());
      const car=hall.getObjectByName('民众乐园轿厢');
      const before=p.y;
      cinema.update(2.8);
      cinema.frame(cam,false);
      assert.ok(car.visible&&cam.layers.mask===2);
      assert.ok(Math.abs(p.y-before-(up?3.58:-3.58))<.001);
      cinema.update(2.8);
      assert.ok(!car.visible&&!cinema.active);
    }
    ride(false);assert.ok(Math.abs(p.y-floor)<.01);
    assert.ok(Math.abs(p.x-liftX)<.2);
    assert.equal(cinema.action(),'直达四楼影院');
    ride(true);
    go(9.41,.33);
    assert.ok(Math.abs(p.y-floor-7.16)<.01);
    assert.ok(cinema.action().includes('取票'));
    go(9.46,-1.46);
    cinema.interact();cinema.update(.01,true);
    assert.ok(!cinema.active);
    go(8.64,-1.42);go(8.64,0);
    go(8.64,4.68);go(2.71,4.68);
    assert.ok(Math.abs(p.y-floor)<.01);
    go(2.71,0);go(-.98,0);
    console.log('C12 posters, four floors, both screenings, early exit, lift and stairs passed');
  }
  {
    city.spawn('H11 江汉路步行街');
    const p=city.body.position;
    const [x,z]=sheetPoint([830,367]);
    const go=(u,v)=>{
      const dx=x+u-p.x,dz=z+v-p.z,n=Math.ceil(Math.hypot(dx,dz)/.065);
      for(let j=0;j<n;j++)city.move(dx/n,dz/n,0,1/60,false);
      assert.ok(Math.hypot(p.x-x-u,p.z-z-v)<.002,'H11 obstruction at '+[u,v,p.x-x,p.z-z]);
    };
    go(0,6.58);go(0,0);
    assert.ok(Math.abs(p.y-3.19)<.03);
    city.move(1.45,0,0,1/60,false);
    assert.ok(p.x<x+.625);
    go(0,0);go(0,-13);go(0,0);go(0,6.58);
    go(1.43,6.58);go(1.43,0);go(0,0);
    assert.ok(p.y<1);
    go(-6,0);go(6,0);go(-1.43,0);go(-1.43,-6.65);
    for(const s of [-1,1])for(const a of [-1,1]){
      assert.ok(!city.clear(x+s*2.03,z+a*1.785));
      for(const u of [1.43,2.66,3.33,4.52])assert.ok(city.clear(x+s*u,z+a*1.785));
    }
    for(const [u,v] of [[-2.208,-5.243],[2.29,2.472],[2.281,-5.659],[2.339,5.155]]){
      assert.ok(city.clear(x+u,z+v),'H11 stair approach blocked');
    }
    console.log('C13 footbridge, rails, road, bollards and bypasses passed');
    go(0,-6.65);go(0,-12.14);go(2.91,-12.14);
    const {diner}=city;
    assert.equal(diner.action(),'');
    go(3.94,-12.14);
    for(const action of ['坐下','看看套餐','看看小警车','起身']){
      assert.equal(diner.action(),action);
      diner.interact();
    }
    assert.ok(!diner.active);
    diner.interact();go(5,-12.14);
    assert.ok(!diner.active);
    go(0,-12.14);
    assert.equal(diner.action(),'');
    console.log('C13.2 entrance, seat, meal, police car and exit passed');
    const {store}=city;
    go(0,-7.865);go(2.94,-7.865);
    assert.equal(store.action(),'');
    go(3.94,-7.865);
    assert.equal(store.action(),'翻开航天画册');
    store.interact();
    assert.equal(store.action(),'翻页');
    store.interact();store.update(.2,false);
    assert.equal(store.action(),'');
    store.update(.4,false);
    assert.equal(store.action(),'翻页');
    store.interact();store.update(.01,true);
    assert.equal(store.action(),'放下书');
    store.interact();
    assert.ok(!store.active);
    store.interact();go(5.75,-7.865);
    assert.ok(!store.active);
    go(0,-7.865);
    assert.equal(store.action(),'');
    console.log('C13.3 Xinhua entrance, page turns, reduced motion, aisle and exit passed');
  }
  {
    const pcm=streetTune();
    let peak=0;
    for(const v of pcm)peak=Math.max(peak,Math.abs(v));
    assert.ok(peak>.08&&peak<1);
    const {hankou}=city;
    const [x,z]=sheetPoint([960,320]),pos=city.body.position;
    city.spawn('H07 老汉口');
    function walkTo(u,v){
      const dx=x+u-pos.x,dz=z+v-pos.z,n=Math.ceil(Math.hypot(dx,dz)/.061);
      for(let i=0;i<n;i++)city.move(dx/n,dz/n,0,1/60,false);
      assert.ok(Math.hypot(pos.x-x-u,pos.z-z-v)<.005,'H07 path blocked at '+[u,v,pos.x-x,pos.z-z]);
    }
    for(const [u,v] of [[1,6],[3,3],[5.76,2.61]])assert.ok(!city.clear(x+u,z+v),'Bagong footprint');
    for(const [u,v] of [[-.86,5],[4,5.66],[6.99,2.61]])assert.ok(city.clear(x+u,z+v),'Bagong perimeter');
    walkTo(-3.84,9.89);
    assert.equal(hankou.action(),'坐下歇会儿');
    hankou.interact();assert.equal(hankou.action(),'起身');
    hankou.interact();assert.ok(!hankou.active);
    hankou.interact();walkTo(-3.84,9.12);assert.ok(!hankou.active);
    walkTo(-1.82,6.44);walkTo(0,0);walkTo(1.346,.031);
    hankou.update(1);assert.equal(hankou.action(),'');
    hankou.update(.16);assert.equal(hankou.action(),'听曲');
    walkTo(6.02,.14);walkTo(8.4,1.4);walkTo(9.66,1.93);
    assert.equal(hankou.action(),'');
    walkTo(1.12,9.52);walkTo(-9.52,19.04);
    console.log('C14 bank, music trigger, original PCM and riverside exit passed');
  }
  {
    const {site,length}=city.bund,p=city.body.position;
    function stepTo(x,z){
      const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.056);
      for(let j=n;j>0;j--)city.move((x-p.x)/j,(z-p.z)/j,0,1/60,false);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.002,'H20 blocked at '+[x,z,p.x,p.z]);
    }
    function onBund(s,d){
      const target=site(s,d);
      stepTo(target.x,target.z);
      assert.ok(Math.abs(p.y-target.y)<.012,'H20 grade '+[s,d,p.y,target.y]);
    }
    for(const d of [-.716,6.622]){
      city.spawn('H20 汉口江滩');
      stepTo(...sheetPoint([968,388]));
      stepTo(...sheetPoint([1049,316]));
      onBund(1,-.716);onBund(1,d);
      for(let s=1;s<length-1;s+=.11)onBund(s,d);
      onBund(length-1,-.716);onBund(length,-.716);
      stepTo(...entry('H19').slice(0,2));
    }
    for(const s of [1,12,24,36,48]){
      const outer=site(s,7.865);
      assert.ok(!city.clear(outer.x,outer.z),'H20 water edge');
    }
    console.log('C15 upper and lower promenades, stair grade and H19 approach passed');
  }
  {
    const {quay}=city;
    city.spawn('H19 江汉关与码头');
    assert.ok(!city.clear(7.76,-7.95)&&!city.clear(-1.14,-5.98));
    assert.equal(quay.action(),'');
    for(let j=0;j<40;j++)city.move(-.044,.018,0,1/60,false);
    assert.equal(quay.action(),'买船票');
    quay.interact();
    assert.equal(quay.action(),'收好船票');
    city.move(.04,0,0,1/60,false);
    assert.equal(quay.action(),'查看船票');
    quay.interact();
    quay.interact();
    assert.equal(quay.action(),'查看船票');
    city.spawn('H19 江汉关与码头');
    assert.equal(quay.action(),'');
    console.log('C16 customs walls, ticket purchase, storage and reinspection passed');
  }
  {
    const {site,edge,dock,post}=city.landing,p=city.body.position;
    assert.ok(roadDistance(post.position.x,post.position.z)>halfRoad+.35,'W04 directions clear the roadway');
    function step(x,z){
      for(let j=Math.ceil(Math.hypot(x-p.x,z-p.z)/.04);j>0;j--)city.move((x-p.x)/j,(z-p.z)/j,0,1/60,false);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.001,'W04 blocked at '+[x,z,p.x,p.z]);
    }
    city.spawn('W04 中华路码头');
    for(const a of [4.69,6.72,8.94]){
      for(const d of [-1.77,-.064,2,4,edge-.71,3,-.064,-1.77]){
        const q=site(a,d);
        step(q.x,q.z);
        assert.ok(Math.abs(p.y-q.y-.12)<.012,'W04 stair grade');
      }
      const q=site(a,edge-.04);
      assert.ok(!city.clear(q.x,q.z));
    }
    step(...entry('W04'));
    step(...dock.bank);
    step(...sheetPoint([647,807]));
    step(...sheetPoint([658,827]));
    step(...entry('W02'));
    step(...sheetPoint([658,827]));
    step(...sheetPoint([647,807]));
    step(...dock.bank);
    step(dock.x,dock.z);
    step(dock.end[0]+.65*Math.sin(dock.yaw),dock.end[1]+.65*Math.cos(dock.yaw));
    assert.ok(p.y<sea+1);
    console.log('C17 stair edges, low terrace and return to pontoon passed');
  }
  {
    const {snacks,body}=city,p=body.position;
    function visit(u,v){
      const [x,,z]=snacks.site(u,v);
      for(let n=Math.ceil(Math.hypot(p.x-x,p.z-z)/.055);n>0;n--)city.move((x-p.x)/n,(z-p.z)/n,0,1/60,false);
      assert.ok(Math.hypot(p.x-x,p.z-z)<.002,'W03 obstructed at '+[u,v,p.x,p.z]);
    }
    city.spawn('W03 老街与小吃');
    visit(1.24,-.51);
    assert.equal(snacks.action(),'揭开蒸笼');
    snacks.interact();
    snacks.update(.1,false);
    assert.equal(snacks.action(),'盖上蒸笼');
    snacks.interact();
    snacks.interact();
    snacks.update(0,true);
    visit(.14,-.53);
    assert.equal(snacks.action(),'');
    visit(.04,-3.03);
    visit(5.23,-3.03);
    visit(5.23,2.04);
    visit(.04,2.04);
    visit(5.23,2.04);
    visit(5.23,5.5);
    visit(3.57,8.43);
    visit(2.47,9.04);
    p.set(...snacks.site(-5.56,4.22));
    assert.ok(city.clear(p.x,p.z));
    const soupCam=new T.PerspectiveCamera(63,9/16,.035,1000);
    for(const reduced of [false,true]){
      assert.equal(snacks.action(),'揭开铫子');
      snacks.interact();
      assert.ok(snacks.frame(soupCam));
      snacks.update(reduced?0:1.7,reduced);
      assert.equal(snacks.action(),'喝排骨藕汤');
      snacks.interact();
      snacks.update(reduced?0:2.1,reduced);
      assert.ok(!snacks.frame(soupCam));
    }
    snacks.interact();
    visit(-5.56,4.12);
    assert.ok(!snacks.frame(soupCam));
    console.log('C18 steamer, movement exit and both old street shortcuts passed');
  }
  {
    const {square,body}=city,p=body.position;
    const stop=busPose(squareStop);
    for(const [name,lag] of [['Route 64',0],['Route 1',12]]){
      const bus=city.scene.getObjectByName(name);
      for(const dt of [-3,-1,0,1,3]){
        city.traffic((squareStop-35)/4.1+lag+dt);
        assert.equal(Math.hypot(bus.position.x-stop.x,bus.position.z-stop.z)<.001,Math.abs(dt)<=1,name+' stopping');
      }
    }
    function step(x,z){
      for(let j=Math.ceil(Math.hypot(x-p.x,z-p.z)/.05);j>0;j--)city.move((x-p.x)/j,(z-p.z)/j,0,1/60,false);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.002,'W02 blocked '+[x,z,p.x,p.z]);
    }
    city.spawn('W02 阅马场');
    for(const [u,v] of [[-.61,4.03],[2.31,4.91],[2.31,3.81],[-3.87,3.81],[-.61,3.81]]){
      const [x,,z]=square.site(u,v);
      step(x,z);
    }
    for(const target of craneWalk)step(...target);
    assert.equal(city.tower.action(),'登黄鹤楼');
    for(const target of craneWalk.slice().reverse())step(...target);
    console.log('C19 trolley and bus transfer, hill walk and tower return passed');
  }
  {
    const {length,site}=city.eastBund,p=city.body.position;
    city.spawn('W04 中华路码头');
    function step(x,z){
      for(let j=Math.ceil(Math.hypot(x-p.x,z-p.z)/.06);j>0;j--)city.move((x-p.x)/j,(z-p.z)/j,0,1/60,false);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.002,'East bank blocked at '+[x,z,p.x,p.z]);
    }
    function reach(s,d){
      const q=site(s,d);
      step(q.x,q.z);
      assert.ok(Math.abs(p.y-q.y)<.013,'Wuchang stair grade at '+[s,d]);
    }
    step(...sheetPoint([714,756]));
    reach(.8,-2.06);
    reach(.8,-.6);
    for(let s=1;s<length-1;s+=.21)reach(s,-.6);
    reach(length-1,6.39);
    for(let s=length-1;s>1;s-=.21)reach(s,6.39);
    reach(.8,-.6);
    for(let s=1;s<length;s+=1){
      const a=site(s,7.86);
      assert.ok(!city.clear(a.x,a.z),'East bank railing');
    }
    console.log('A4.7 Wuchang return walk passed',length);
  }
  {
    const {junction,body}=city,p=body.position;
    function step(u,v){
      const [x,,z]=junction.site(u,v);
      for(let i=Math.ceil(Math.hypot(x-p.x,z-p.z)/.045);i>0;i--)city.move((x-p.x)/i,(z-p.z)/i,0,1/60,false);
      assert.ok(Math.hypot(x-p.x,z-p.z)<.002,'W05 blocked at '+[u,v,p.x,p.z]);
    }
    city.spawn('W05 螃蟹岬');
    step(-6.28,.16);
    step(-2.53,.02);
    step(-.33,0);
    assert.ok(p.y<-.92);
    step(-2.53,0);
    step(-2.53,3.9);
    step(-2.53,5.44);
    assert.ok(Math.abs(p.y-.12)<.01);
    console.log('C20 shelter, station stairs and lake path passed');
  }
  timedRun('H16 to H08 via H12',x,z,0,z-entry('H08')[1]);
  const key=city.scene.children.find(o=>o.isDirectionalLight);
  const fill=city.scene.children.find(o=>o.isHemisphereLight);
  assert.notEqual(city.water.solar,water.solar);
  function compare(){
    assert.ok(city.scene.fog.color.equals(reference.fog.color));
    assert.ok(key.color.equals(sun.color)&&fill.color.equals(sky.color)&&fill.groundColor.equals(sky.groundColor));
    assert.equal(key.intensity,sun.intensity);
    assert.equal(fill.intensity,sky.intensity);
    assert.ok(city.water.solar.value.equals(water.solar.value));
    assert.equal(city.water.sunlight.value,water.sunlight.value);
  }
  const pools=city.scene.getObjectByName('Bridge lamp pools');
  assert.equal(pools.count,12);
  assert.equal(pools.material.uniforms.power,city.water.bridgePower);
  assert.ok(!water.bridgePower,'Wuhan bridge lighting must stay regional');
  const river=city.scene.children.find(o=>o.material?.uniforms===city.water);
  assert.ok(river.material.fragmentShader.includes('c+=riverLights(point,clock);'));
  assert.ok(!river.material.fragmentShader.includes('\\nvec3'));
  for(const time of ['Day','Dusk','Night','Auto']){
    light(time,3,false);
    city.update(0,true,time,false);
    compare();
    const power=city.water.bridgePower.value;
    assert.equal(pools.visible,power>0);
    if(time==='Day')assert.equal(power,0);
    if(time==='Dusk')assert.ok(power>0&&power<1);
    if(time==='Night')assert.equal(power,1);
  }
  const initial=water.solar.value.clone();
  city.update(30,true,'Auto',false);
  assert.ok(initial.distanceTo(city.water.solar.value)>1);
  light('Auto',0,false);
  compare();
  // Cross the entire bridge continuously at walking pace while the
  // shared clock advances. Keep the chase lens clear of lamps and towers.
  const span=crossings[0],camera=new T.PerspectiveCamera();
  const dx=-Math.sin(span.yaw),dz=-Math.cos(span.yaw),p=city.body.position;
  const count=Math.ceil(span.length/gaits.Walk.speed*30);
  for(const side of [-2.68,2.68]){
    const x=span.x-dz*side,z=span.z+dx*side;
    p.set(x,city.elevation(x,z)+.12,z);
    for(let i=1;i<=count;i++){
      const s=span.length*i/count;
      city.move(dx*span.length/count,dz*span.length/count,0,1/30,false);
      city.update(1/30,true,'Auto',false);
      assert.ok(Math.hypot(p.x-x-s*dx,p.z-z-s*dz)<.001);
      camera.position.set(p.x-dx*4,p.y+1.8,p.z-dz*4);
      city.frame(camera,new T.Vector3(p.x,p.y+1,p.z),true);
      assert.ok(city.body.visible&&camera.position.distanceTo(p)>3,'Walk camera blocked at '+s);
    }
  }
  console.log('B3 deck and river lighting, Auto walk both sidewalks',count/30,'seconds each');
  city.syncShadows(1,city.body.position);
  assert.ok(key.castShadow);
  city.syncShadows(0,city.body.position);
  assert.ok(!key.castShadow);
  {
    const camera=new T.PerspectiveCamera(63,320/680,.055,500);
    const drawCount=(x,y,z,low)=>{
      camera.position.set(x,y,z);
      city.detail(camera,low);
      let count=0;
      city.scene.traverseVisible(m=>{
        if(m.isInstancedMesh&&camera.layers.test(m.layers))count+=m.count;
      });
      return count;
    };
    const tv=city.scene.getObjectByName('龟山电视塔');
    assert.ok(tv.getObjectByName('Guishan antenna').isLine);
    const arch=city.scene.getObjectByName('晴川桥');
    const hangers=arch.getObjectByName('Qingchuan hangers');
    assert.equal(hangers.geometry.attributes.position.count,44);
    const ribs=arch.children.filter(m=>m.geometry?.type==='CylinderGeometry');
    assert.equal(ribs.reduce((n,m)=>n+m.count,0),166);
    for(const mobile of [false,true]){
      drawCount(115,18,33,mobile);
      for(const name of ['Bridge cyclist','山地车','武胜路自行车停放区']){
        city.scene.getObjectByName(name).traverse(m=>{
          if(m.isInstancedMesh)assert.equal(m.count,m.instanceMatrix.count,'Complete bicycle at distance');
        });
      }
      tv.traverse(m=>{
        if(m.isInstancedMesh)assert.ok(m.count===m.instanceMatrix.count&&camera.layers.test(m.layers),'Distant mast retained');
      });
      assert.ok(ribs.every(m=>m.count===m.instanceMatrix.count&&camera.layers.test(m.layers)));
    }
    const interiors=[];
    city.scene.traverse(o=>{if(o.userData.furnishings)interiors.push(o)});
    assert.ok(interiors.length>=7);
    for(const group of interiors){
      const center=new T.Box3().setFromObject(group).getCenter(new T.Vector3());
      drawCount(...center.toArray(),true);
      assert.ok(group.visible,'Room visible on approach');
      drawCount(115,18,33,true);
      assert.ok(!group.visible,'Distant furniture hidden');
    }
    const facades=city.scene.getObjectByName('民众乐园').children.filter(m=>m.isInstancedMesh&&m.geometry.type==='BoxGeometry');
    const windows=facades.find(m=>m.material.isMeshBasicMaterial&&m.count>0&&m.instanceMatrix.count>50);
    assert.ok(windows,'Lit frontage batch survives the mountain view');
    const farCount=windows.count;
    drawCount(240,160,240,true);
    assert.equal(windows.count,farCount,'No extra skyline cutoff at maximum distance');
    const near=drawCount(12,2,-20,false);
    assert.ok(drawCount(12,2,-20,true)<near,'Mobile drops minor instances');
    assert.ok(drawCount(115,18,33,true)<near);
    assert.equal(drawCount(12,2,-20,false),near,'Restored original detail after return');
    console.log('D6 mobile detail and restoration passed');
  }
  checkWuhanTraffic(T,city);
  city.dispose();
  assert.equal(city.scene.children.length,0);
  console.log('Wuhan lighting, shared Auto phase, independent uniforms and shadow quality passed');
}
for(const [name,coords] of Object.entries(places)){
  assert.ok(Number.isFinite(map.ground(...coords)),name);
}
assert.equal(map.city.cabin.visible,false,'Overview must render the world at startup');
for(let i=0;i<=150;i++){
  map.update(i,{x:0,z:0});
  assert.ok(Number.isFinite(map.plane.position.length()));
}
scene.updateMatrixWorld();
// Follow each route in both directions. Raycast the rendered wood so an
// island underneath a missing section cannot mask a gap in the bridge.
const deck=scene.getObjectByName('Equinox deck'),glass=scene.getObjectByName('Equinox glass');
const ray=new T.Raycaster();
const cables=scene.getObjectByName('Equinox stays').children[0];
assert.equal(cables.count,22);
const segments=Array.from({length:cables.count},(_,i)=>{
  const m=new T.Matrix4();
  cables.getMatrixAt(i,m);
  return new T.Line3(...[-.5,.5].map(y=>new T.Vector3(0,y,0).applyMatrix4(m)));
});
const centre=t=>[12*t-6+4.18*Math.sin(t*2*Math.PI),7-14*t+3.575*Math.sin(t*2*Math.PI)];
function walkDeck(route,label,steps=160){
  const lens=walkCamera(map,{},{});
  for(const direction of [1,-1]){
    lens.reset();
    let last;
    for(let i=0;i<=steps;i++){
      const [x,z]=route(direction===1?i/steps:1-i/steps);
      const h=map.ground(x,z);
      const where=label+' at '+[x,z];
      assert.ok(Number.isFinite(h),where+' blocked');
      ray.set(new T.Vector3(x,3,z),new T.Vector3(0,-1,0));
      const hit=ray.intersectObject(deck)[0];
      assert.ok(hit&&Math.abs(hit.point.y-h)<.003,where+' deck mismatch');
      const here=new T.Vector3(x,h+.42,z);
      for(const y of [.15,.55,.95,1.35]){
        const body=new T.Vector3(x,h+y,z);
        for(const [j,line] of segments.entries()){
          const near=line.closestPointToPoint(body,true,new T.Vector3());
          assert.ok(near.distanceTo(body)>.44,where+' intersects stay '+j);
        }
      }
      if(last){
        const yaw=Math.atan2(last.x-x,last.z-z);
        const pose=lens.update(new T.Vector3(x,h,z),new T.Vector3(x,h+1.05,z),yaw,.24,5,1/60,false);
        if(h>=1.34)assert.ok(pose.distance>=3.9,where+' camera pulled in to '+pose.distance);
        assert.ok(Math.abs(here.y-last.y)<.12,where+' steep step');
        ray.set(last,here.clone().sub(last).normalize());
        const rail=ray.intersectObject(glass)[0];
        assert.ok(!rail||rail.distance>last.distanceTo(here),where+' crosses glass');
      }
      last=here;
    }
  }
  lens.dispose();
}
// Join each pair of approaches continuously, including the two bends
// where a branch meets the spine. Sample every leg in both directions.
const approaches=[
  ['City Hall',.001,0],['Rogers Centre',.315,1],
  ['York',.685,-1],['CN Tower',.999,0]
];
for(const [i,[from,a,k]] of approaches.entries()){
  for(const [to,b,l] of approaches.slice(i+1)){
    const legs=[];
    if(k)legs.push(t=>centre(a).map(v=>v+(7*k-v)*(1-t)*.999));
    legs.push(t=>centre(a+(b-a)*t));
    if(l)legs.push(t=>centre(b).map(v=>v+(7*l-v)*t*.999));
    walkDeck(t=>{
      const n=Math.min(legs.length-1,Math.floor(t*legs.length));
      return legs[n](t*legs.length-n);
    },from+' ↔ '+to,legs.length*200);
  }
}
{
  const lens=walkCamera(map,{},{});
  for(const x of [-.48,0,.48]){
    const p=new T.Vector3(x,map.ground(x,0),0);
    assert.ok(Number.isFinite(p.y));
    for(const distance of [2,5])for(let i=0;i<16;i++){
      const pose=lens.update(p,p.clone().setY(p.y+1.05),i*Math.PI/8,.24,distance,1/60,true);
      assert.equal(pose.distance,distance,'Equinox rail-side rotation');
      assert.equal(pose.pitch,.36);
    }
  }
  lens.dispose();
}
console.log('All six Equinox pairs, ramps and glass passed in both directions');
{
  let x=0,z=0;
  const pairs=new Set();
  for(const step of bridgeWalk()){
    if(!step.key){
      assert.ok(Math.hypot(x-step.x,z-step.z)<.001,'Foot arrival '+step.name);
      if(step.previous)pairs.add(step.previous+' to '+step.name);
      continue;
    }
    const d=step.dt*gaits.Run.speed;
    x+=step.key==='KeyA'?-d:step.key==='KeyD'?d:0;
    z+=step.key==='KeyW'?-d:step.key==='KeyS'?d:0;
    assert.ok(Number.isFinite(map.ground(x,z)),'Blocked bridge input at '+[x,z]);
  }
  assert.equal(pairs.size,12);
}
let triangles=0;
scene.traverseVisible(m=>{
  if(!m.isInstancedMesh)return;
  assert.ok(m.instanceMatrix.array.every(Number.isFinite));
  triangles+=m.count*(m.geometry.index?.count||m.geometry.attributes.position.count)/3;
});
console.log(triangles,'instanced triangles');

// Catch large overlapping faces of different colours before they flicker.
// This covers axis-aligned instanced boxes across the map, excluding buried bases.
// Curved surfaces and thin trims still need the browser walk-through.
{
  const planes=new Map(),matrix=new T.Matrix4(),tint=new T.Color();
  scene.traverseVisible(mesh=>{
    if(!mesh.isInstancedMesh||mesh.geometry.type!=='BoxGeometry')return;
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix);
      matrix.premultiply(mesh.matrixWorld);
      if([1,2,4,6,8,9].some(j=>Math.abs(matrix.elements[j])>1e-5))continue;
      const box=mesh.geometry.boundingBox.clone().applyMatrix4(matrix);
      if(box.max.y< -10)continue;
      mesh.getColorAt(i,tint);
      const color=tint.getHex();
      for(const [axis,u,v] of ['xyz','yzx','zxy']){
        if((box.max[u]-box.min[u])*(box.max[v]-box.min[v])<.075)continue;
        for(const side of ['min','max']){
          const height=box[side][axis];
          if(axis==='y'&&side==='min'&&height<.001)continue;
          const key=axis+side+height.toFixed(4);
          if(!planes.has(key))planes.set(key,[]);
          const faces=planes.get(key);
          for(const other of faces){
            if(color===other.color)continue;
            const span=k=>Math.max(0,Math.min(other.box.max[k],box.max[k])-Math.max(other.box.min[k],box.min[k]));
            assert.ok(span(u)*span(v)<=.075,'Coplanar faces '+key+' near '+box.min.toArray());
          }
          faces.push({box,color});
        }
      }
    }
  });
  console.log('City and outer region box face overlap check passed');
}
const reached=new Set(['0,0']),queue=[[0,0]];
for(const [x,z] of queue){
  for(const [u,v] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
    const key=u+','+v;
    if(reached.has(key)||u < -540||u>168||v < -495||v>160)continue;
    const h=map.ground(u/4,v/4);
    if(h==null||Math.abs(h-map.ground(x/4,z/4))>.55)continue;
    reached.add(key);
    queue.push([u,v]);
  }
  if(queue.length>400000)throw Error('Unexpected ground extent');
}
for(const dest of ['City Hall','CN Tower','Rogers Centre','York University','GO Station']){
  assert.ok(reached.has(places[dest].map(v=>4*v).join(',')),dest+' disconnected');
}
assert.equal(map.ground(21.45,-5.86),null,'Truck body');
assert.ok(reached.has('86,-14'),'Truck queue accessible from Equinox');
assert.equal(map.ground(25.75,-11.1),null,'Planted bed');
const benches=map.overlooks.filter(spot=>!spot.fov&&!spot.rest);
assert.equal(benches.length,19);
for(const {eye:[x,y,z],yaw,label} of benches){
  const front=map.ground(x-.82*Math.sin(yaw),z-.82*Math.cos(yaw));
  assert.equal(map.ground(x,z),null,label+' solid seat');
  assert.ok(front!==null&&Math.abs(front+1.1-y)<.45,label+' seated eye and approach');
}
{
  for(const distance of [5,32,118,270])for(const height of [1,4,19,44]){
    const y=height+distance*Math.sin(lakePitch(height,distance));
    assert.ok(y>=-.440001);
    if(distance>height+.44)assert.ok(Math.abs(y+.44)<1e-6);
  }
  assert.equal(orbitFloor(map,96,-46),-.44);
  assert.ok(orbitFloor(map,8.5,16)>6);
  const room=(x,y,z,city={},tower={})=>indoorWalk(map,city,tower,{x,y,z});
  assert.ok(room(-23.35,2.65,-20.83)&&!room(-23.35,7.95,-20.83),'York roof');
  const hall={active:true,level:'Terrace'};
  assert.ok(room(-16,3.4,10.75,hall)&&!room(-12.32,3.4,9.9,hall),'Council doors');
  assert.ok(!room(14.18,24.84,-15.08,{},{active:true,label:'CN Tower patio'}));
  assert.ok(room(fallsRegion.dx+guards.lumi[0],6+guardianRise,fallsRegion.dz+guards.lumi[1])&&!room(fallsRegion.dx+guards.lumi[0],17.32+guardianRise,fallsRegion.dz+guards.lumi[1]+.78),'Lumi stairs');
  assert.ok(room(-80,-7.5,14.5)&&!room(-75,-5.5,14.5),'Tunnel mouth');
  const lens=walkCamera(map,{},{});
  const p=new T.Vector3(),focus=new T.Vector3();
  const step=(dt,reduced=false)=>lens.update(p,focus.copy(p).setY(p.y+1.05),Math.PI/2,.19,5,dt,reduced);
  for(const fps of [15,60,120]){
    lens.reset();
    p.set(-77,map.west.section(-77).y,14.5);
    assert.equal(step(1/fps).fov,52);
    p.x=-80;
    let last=52;
    for(let i=0;i<fps*.5;i++){
      const {fov,distance}=step(1/fps);
      assert.ok(fov>=last&&fov<=78&&distance>0&&distance<=5);
      last=fov;
    }
    assert.equal(last,78);
    assert.equal(map.player.body.visible,false);
    p.x=-76;
    for(let i=0;i<fps;i++)step(1/fps);
    assert.equal(step(1/fps).fov,52);
    assert.ok(map.player.body.visible);
    p.x=-80;
    assert.equal(step(1/fps,true).fov,78);
  }
  for(const [name,[x,z,yaw,y]] of Object.entries(map.falls.destinations)){
    p.set(x,y,z);
    const h=map.falls.height(x,z,true);
    assert.ok(Number.isFinite(h)&&h<y+1,name+' terrain '+h);
    lens.reset();
    const pose=lens.update(p,focus.copy(p).setY(y+1.05),yaw,.23,5,.05,false);
    assert.equal(pose.fov,52,name);
    assert.ok(pose.distance>1.05,name+' camera '+pose.distance);
  }
  lens.dispose();
  console.log('Waterline, indoor boundaries, tunnel blending and valley chase passed');
}
console.log('World, truck, 19 benches, interiors, transit and walking checks passed');

const city={x:-14,z:15.25};
assert.ok(reached.has([city.x*4,city.z*4].join(',')),'City Hall lobby entrance disconnected');
assert.equal(map.ground(-19,17.05),null,'Sign must block walking');
{
  const {x,z,yaw,pitch}=walkSpawn;
  assert.equal(map.ground(x,z),0,'Spawn on dry paving');
  assert.equal(chaseDistance(map,new T.Vector3(x,1.05,z),yaw,pitch,5,()=>false),5,'Unblocked first view');
  for(let d=0;d<3.2;d+=.04)assert.notEqual(map.ground(x-d*Math.sin(yaw),z-d*Math.cos(yaw)),null,'Clear path to rink');
}
{
  const {iceReflection}=await import('./src/ice-reflection.js');
  const sky=new T.HemisphereLight(),sun=new T.DirectionalLight();
  const mirror=iceReflection(T,scene,map.ice,map.player.body,sky,sun);
  const camera=new T.PerspectiveCamera(47,16/9,.16,2600);
  const counts=scene.children.filter(o=>o.isInstancedMesh).map(o=>[o,o.count]);
  const planes=[],renderer={
    clippingPlanes:planes,shadowMap:{needsUpdate:true},
    getClearAlpha:()=>0,getClearColor(){},setClearColor(){},
    setRenderTarget(target){assert.equal(target.width,640);assert.equal(target.height,360)},
    render(world,eye){
      assert.ok(!eye.layers.test(map.ice.layers),'Avoid reflection feedback');
      assert.ok(eye.layers.test(scene.getObjectByName('City Hall skaters').layers));
      assert.ok(Math.abs(eye.position.y+camera.position.y-.13)<.0001);
      assert.ok(!renderer.shadowMap.needsUpdate);
      assert.ok(counts.some(([mesh,n])=>mesh.count<n));
      frames++;
    }
  };
  let frames=0;
  for(const [x,y,z] of [[-16,2,24],[-16,21,44],[woods.dx,8,woods.dz-60]]){
    camera.position.set(x,y,z);
    camera.lookAt(-16,0,21);
    mirror.render(renderer,camera,1280,720);
    assert.ok(renderer.shadowMap.needsUpdate&&renderer.clippingPlanes===planes);
    for(const [mesh,n] of counts)assert.equal(mesh.count,n);
  }
  assert.equal(frames,2);
  assert.equal(map.ice.material.uniforms.reflectionAmount.value,0);
  mirror.dispose();
}
const skaters=scene.getObjectByName('City Hall skaters');
const matrix=new T.Matrix4();
for(const [x,z] of [places['City Hall'],[-13,21.75],[-16,23.93],[-10.36,21]]){
  for(let i=0;i<=900;i++){
    map.update(i/10,{x,z});
    for(let actor=0;actor<5;actor++){
      skaters.getMatrixAt(actor*skaters.count/5,matrix);
      const torso=new T.Vector3().setFromMatrixPosition(matrix);
      const away=new T.Vector3(torso.x-.64,0,torso.z);
      assert.ok(map.rink.blocks(away,torso.x-.48,torso.z));
      assert.ok(!map.rink.blocks(torso,torso.x-.35,torso.z));
      assert.ok(Math.hypot(torso.x-x,torso.z-z)>.53,'Skater blocked stationary visitor');
      assert.ok(Math.abs(torso.x+16)<7&&Math.abs(torso.z-21.75)<3.5,'Skater left ice');
    }
  }
}
console.log('City Hall entrance, rink and skater checks passed');

import {circulation} from './src/circulation.js';
import {landings} from './src/city-hall.js';
const visitor=new T.Vector3(),route=circulation(map.city,visitor);
for(const name of Object.keys(landings)){
  route.teleport(name);
  assert.equal(route.surface(visitor.x,visitor.z),visitor.y,name);
}
function ride(label,reduced=false){
  const action=route.prompt();
  assert.ok(action?.label.includes(label),label+' unavailable at '+visitor.toArray());
  action.run();
  let frames=0;
  while(route.moving){
    assert.ok(route.advance(1/60,reduced).every(Number.isFinite));
    assert.ok(++frames<400);
  }
  assert.equal(frames===1,reduced);
  const ground=route.active?route.surface(visitor.x,visitor.z):map.ground(visitor.x,visitor.z);
  assert.equal(ground,visitor.y,label+' landing at '+visitor.toArray());
}
function walkTo(x,z){
  const tag=route.level+' from '+visitor.toArray()+' to '+[x,z];
  const start=[Math.round(visitor.x*10),Math.round(visitor.z*10)];
  const queue=[start],seen=new Set();
  for(const [a,b] of queue){
    if(Math.hypot(a/10-x,b/10-z)<.08){
      const y=route.surface(x,z);
      assert.notEqual(y,null,tag);
      visitor.set(x,y,z);
      return;
    }
    for(const [i,j] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){
      const key=i+','+j;
      if(seen.has(key))continue;
      seen.add(key);
      if(route.surface(i/10,j/10)!==null)queue.push([i,j]);
    }
  }
  assert.fail(tag);
}
route.clear();
assert.equal(map.city.cabin.visible,false,'Initial orbit must not activate the lift camera');
visitor.set(-14,0,15.25);
ride('Enter');
walkTo(-19.5,6.8);
ride('terrace');
for(let i=0;i<=40;i++){
  const t=i/40;
  for(const offset of [-.75,0,.75]){
    assert.equal(route.surface(-12.32+offset,7.8+2.95*t),3.4,'Escalator landing clearance');
    assert.equal(route.surface(-10.95-4.05*t,10.75+offset),3.4,'Wide east chamber entrance');
  }
}
assert.equal(route.surface(-16,13.46),null,'Former front entrance is glazed');
walkTo(-16,10.75);
walkTo(-12.6,6.8);
ride('lobby');
for(const side of [-1,1]){
  const x=-16+7*side;
  walkTo(x,12);
  ride(side<0?'West':'East');
  for(const a of [-1.2,.36])walkTo(-16+side*7*Math.cos(a),11+7*Math.sin(a));
  walkTo(x,12);
  ride('lobby');
}
walkTo(-14,13.8);
ride('Exit',true);
console.log('Lobby, terrace, chamber and both roof round trips passed');

import {yorkLandings} from './src/york.js';
function yorkStep(x,z,y){
  const result=map.york.surface(x,z,y);
  return result===undefined?map.ground(x,z):result;
}
function yorkRoute(start,points,label){
  let [x,y,z]=start;
  for(const [targetX,targetZ,targetY] of points){
    const distance=Math.hypot(targetX-x,targetZ-z);
    const count=Math.max(1,Math.ceil(distance/.06));
    for(let i=1;i<=count;i++){
      const u=x+(targetX-x)*i/count,v=z+(targetZ-z)*i/count;
      y=yorkStep(u,v,y);
      assert.notEqual(y,null,label+' blocked at '+[u,v]);
    }
    assert.ok(Math.abs(y-targetY)<.01,label+' wrong height at '+[targetX,targetZ,y]);
    [x,z]=[targetX,targetZ];
  }
  return [x,y,z];
}
for(const [name,[x,y,z]] of Object.entries(yorkLandings)){
  assert.equal(yorkStep(x,z,y),y,name+' must land on its intended floor');
}
yorkRoute([-16,0,-12.45],[[-16,-23.1,0]],'York plaza through the rotunda to rear garden');
assert.equal(yorkStep(-14.7,-14.72,0),null,'Rotunda facade must block walking beside the door');
assert.equal(yorkStep(-16,-18,5.3),null,'Upper atrium edge must prevent a fall');
assert.equal(yorkStep(-16,-18,7.95),null,'Central rotunda roof must be inaccessible');
assert.equal(yorkStep(-20.04,-18,7.95),null,'Glass connector roof must be inaccessible');

for(const side of [-1,1]){
  const x=u=>-16+side*u,z=v=>-18+v;
  const path=[[x(4.05),z(2.91),0],[x(4.05),z(-2.91),2.65],
    [x(7.05),z(-2.91),2.65],[x(5.4),z(-2.91),2.65],
    [x(5.4),z(2.91),5.3],[x(0),z(2.91),5.3],
    [x(7.05),z(2.91),5.3],[x(4.05),z(2.91),5.3],
    [x(4.05),z(-2.91),7.95],[x(7.35),z(-2.91),7.95]];
  const start=[x(.9),0,z(2.91)];
  const end=yorkRoute(start,path,'York stairs and wing '+side);
  yorkRoute(end,[...path.slice(0,-1).reverse(),[start[0],start[2],start[1]]],'York return '+side);
  yorkRoute(start,[[x(7.05),z(2.91),0]],'York ground-floor classroom '+side);
  assert.equal(yorkStep(x(6.11),z(2.89),7.95),null,'Roof bay must block access to the link cap');
}
// Check rendered masonry and glazing separately from the floor sampler.
{
  const campus=scene.getObjectByName('York University campus');
  // Include the island and both door thresholds. Testing boxes alone misses
  // a coincident extruded island top and the tiled lobby plane.
  const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.09);
  for(const u of [-8.17,-5.57,-3.94,-1.92,-.27,.39,1.91,4.09,5.35,8.37]){
    for(const v of [-3.26,-2.89,2.79,3.22,...(Math.abs(u)<2?[-.74,.16,.93]:[])]){
      down.ray.origin.set(-16+u,.05,-18+v);
      const hits=down.intersectObject(scene,true).filter(h=>Math.abs(h.point.y)<.015);
      assert.deepEqual(hits.map(h=>h.object.name),['Vari Hall ground floor'],'York floor overlap at '+[u,v]);
    }
  }
  const ray=new T.Raycaster();
  // Probe each circular gallery from both sides, including the four
  // transitions to the stairs and the old wall-cap overlap.
  for(const y of [2.65,5.3])for(const r of [2.25,2.9,3.45]){
    for(let i=0;i<48;i++){
      const a=(i+.21)*Math.PI/24,x=r*Math.sin(a),z=r*Math.cos(a);
      if(Math.abs(x)>3.34)continue;
      for(const direction of [-1,1]){
        down.ray.direction.y=direction;
        down.ray.origin.set(x-16,direction<0?y+.015:y-.215,z-18);
        down.far=.03;
        const faces=down.intersectObject(campus,true);
        assert.deepEqual(faces.map(h=>h.object.name),['Vari Hall gallery slab'],'Gallery join '+[y,r,i,direction]);
      }
    }
  }
  for(const side of [-1,1]){
    const x=u=>-16+side*u;
    yorkRoute([-16,0,-15.75],[[x(2.18),-16.04,0],[x(2.28),-17.75,0]],'Clear lobby turn');
    assert.equal(yorkStep(x(2.83),-18,0),null,'Side seating has a solid seat');
    for(const end of [-1,1]){
      const z=v=>-18+end*v;
      for(const level of [0,2.65,5.3]){
        ray.far=5.83;
        ray.ray.direction.set(side,0,0);
        for(const v of [2.72,2.91,3.04]){
          ray.ray.origin.set(x(.92),level+1.14,z(v));
          assert.equal(ray.intersectObject(campus,true).length,0,'Clear wing passage '+[side,end,level,v]);
        }
        ray.far=1.42;
        ray.ray.direction.set(0,0,-end);
        for(const u of [1.32,1.63,1.82,2.145,2.25,2.44,2.85,4.58,6.92,9.31]){
          for(const h of [.21,1.35,2.25,2.52]){
            ray.ray.origin.set(x(u),level+h,z(4.1));
            assert.ok(ray.intersectObject(campus,true).length,'York facade gap '+[side,end,level,u,h]);
          }
        }
      }
      ray.far=3.4;
      ray.ray.direction.set(0,-1,0);
      for(const u of [1.58,2.34,3.08,3.23,3.34,3.72,4.95]){
        for(const v of [1.95,2.23,2.63,3.33]){
          ray.ray.origin.set(x(u),11,z(v));
          assert.ok(ray.intersectObject(campus,true).length,'York roof gap '+[side,end,u,v]);
        }
      }
    }
  }
  assert.equal(map.ground(-16,-10.9),null,'Fountain blocks feet');
  assert.ok(!map.obstructed(-16,-10.9,1.16),'Camera clears fountain rim');
}
const car=map.actions.find(a=>a.drive&&!a.boat);
assert.ok(car&&Math.hypot(car.v.position.x-places['Car park'][0],car.v.position.z-places['Car park'][1])<3,
  'Parking arrival must be within driving interaction range');
console.log('York entrance, garden, six classrooms, gallery, stair and roof round trips passed');
assert.equal(map.road(car.v.position.x,car.v.position.z,0,0),0,'Parked car has clearance');
assert.equal(map.road(car.v.position.x,car.v.position.z+1.45,0,0),0,'Car can leave its bay');
assert.equal(map.road(car.v.position.x,-22.7,0,0),null,'Car nose cannot pass through the rear facade');
assert.equal(map.road(-27.85,-28.35,0,0),null,'Car cannot overhang the waterfront');
assert.equal(car.v.rotation.y,Math.PI);
for(let i=0;i<220;i++){
  const f=i/219;
  const x=car.v.position.x,z=car.v.position.z-8.38*f;
  assert.equal(map.road(x,z,Math.PI,0),0,'Straight out of bay '+z);
}

import {towerCirculation,towerTravel} from './src/cn-tower.js';
const towerVisitor=new T.Vector3();
const towerRoute=towerCirculation(map.tower,towerVisitor);
const avatar=map.player.body;
const bars=[];
map.tower.cabin.parent.traverse(m=>{
  if(!m.isInstancedMesh||m.geometry.type!=='BoxGeometry')return;
  const matrix=new T.Matrix4();
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);
    const box=m.geometry.boundingBox.clone().applyMatrix4(matrix.premultiply(m.matrixWorld));
    const size=box.getSize(new T.Vector3());
    if(Math.abs(size.x-.54)<.001&&Math.abs(size.y-.037)<.001)bars.push(box);
  }
});
function checkClimber(yaw){
  avatar.position.copy(towerVisitor);
  avatar.rotation.y=yaw+Math.PI;
  map.player.pose(0,false,0,false,towerRoute.climb);
  avatar.updateMatrixWorld(true);
  const planted=map.player.legs.some(({ankle})=>{
    const toe=ankle.localToWorld(new T.Vector3(0,-.168,.15/.68));
    return bars.some(box=>Math.abs(box.max.y-toe.y)<.0001&&box.distanceToPoint(toe)<.0001);
  });
  assert.ok(planted,'Boot on rendered rung');
  assert.ok(map.player.arms.some(({elbow})=>{
    const palm=elbow.localToWorld(new T.Vector3(0,-.267,0));
    return bars.some(box=>box.containsPoint(palm));
  }),'Hand on rendered rung');
  const bounds=explorerBounds();
  if(towerVisitor.z>-16)assert.ok(bounds.max.y<31.55+1.58,'Climber clears SkyPod lights');
  const z=towerVisitor.z<-16?-17.21:-14.96;
  assert.ok(bounds.min.x>15.54&&bounds.max.x<16.46&&bounds.min.z>z-.43&&bounds.max.z<z+.43,'Clothed hatch clearance');
}
for(const name of towerTravel){
  assert.ok(Number.isFinite(towerRoute.teleport(name)));
  assert.equal(towerRoute.surface(towerVisitor.x,towerVisitor.z),towerVisitor.y,name);
  assert.equal(map.tower.cabin.position.y,name==='CN Tower lobby'?0:22.15);
}
towerRoute.clear();
function towerRide(label,reduced=false){
  const action=towerRoute.prompt();
  assert.ok(action?.label.includes(label),label+' unavailable at '+towerVisitor.toArray());
  action.run();
  assert.equal(towerRoute.moving,true);
  let frames=0;
  while(towerRoute.moving){
    const pose=towerRoute.advance(1/60,reduced);
    assert.ok(pose.every(Number.isFinite));
    if(towerRoute.climb)checkClimber(pose[0]);
    assert.ok(towerVisitor.toArray().every(Number.isFinite));
    assert.ok(++frames<420);
  }
  assert.equal(frames===1,reduced);
  assert.equal(towerRoute.active?towerRoute.surface(towerVisitor.x,towerVisitor.z):
    map.ground(towerVisitor.x,towerVisitor.z),towerVisitor.y,label+' landing');
}
function towerWalk(x,z){
  const y=towerVisitor.y;
  const grid=new Set(),queue=[[Math.round(towerVisitor.x*10),Math.round(towerVisitor.z*10)]];
  for(const [a,b] of queue){
    if(Math.hypot(a/10-x,b/10-z)<.075){
      assert.equal(towerRoute.surface(x,z),y);
      towerVisitor.set(x,y,z);
      return;
    }
    for(const [u,v] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){
      const key=u+','+v;
      if(!grid.has(key)&&towerRoute.surface(u/10,v/10)===y){
        queue.push([u,v]);
        grid.add(key);
      }
    }
  }
  assert.fail('Tower walkway missing from '+towerVisitor.toArray()+' to '+[x,z]);
}
towerVisitor.set(16,0,-10.45);
const towerWalker=walker(towerVisitor,(x,z)=>{
  const y=towerRoute.walkSurface(x,z);
  return y===undefined?map.ground(x,z):y;
});
function walkDoor(dz){
  assert.equal(towerRoute.prompt(),null);
  towerWalker.move(0,dz,0);
  towerRoute.syncLobby();
  assert.equal(towerRoute.moving,false);
}
for(const offset of [-.78,0,.78]){
  towerVisitor.set(16+offset,0,-10.45);
  walkDoor(-1.55);
  assert.equal(towerRoute.label,'CN Tower lobby');
  assert.ok(Math.abs(towerVisitor.z+12)<.001);
  walkDoor(1.55);
  assert.equal(towerRoute.active,false);
}
towerVisitor.set(16,0,-10.45);
walkDoor(-1.55);
assert.equal(towerRoute.walkSurface(17.22,-11.36),null,'Door post');
assert.equal(towerRoute.walkSurface(16,-20.8),null,'Rear glass');
assert.equal(towerRoute.surface(18.62,-17.68),null,'Planter beside ticket desk');
assert.equal(towerRoute.surface(16,-16),0,'Open lobby centre');
map.tower.root.updateMatrixWorld(true);
assert.equal(new T.Raycaster(new T.Vector3(16,.4,-16),new T.Vector3(0,1,0),0,2.25)
  .intersectObject(map.tower.root,true).length,0,'Lobby headroom');
// The expanded lobby has a continuous route behind the ticket desk.
for(let i=0;i<48;i++){
  const a=i*Math.PI/24;
  assert.equal(towerRoute.surface(16+4*Math.sin(a),-16+4*Math.cos(a)),0);
}
towerWalk(16,-13.63);
towerRide('Glass lift to Centre Pod');
assert.equal(map.tower.cabin.position.y,towerVisitor.y,'Cabin follows passenger to the pod');
towerWalk(16,-17.85);
towerRide('Climb to patio');
assert.equal(towerRoute.surface(16,-17.13),null,'Patio hatch must prevent falls');
assert.equal(towerRoute.surface(16,-13),null,'Patio railing must stop the visitor');
towerWalk(16,-14.47);
towerRide('Climb to SkyPod');
assert.equal(towerRoute.surface(16,-15.13),null,'SkyPod hatch must prevent falls');
towerWalk(15.15,-15.15);
towerWalk(16.8,-15.09);
towerRide('Descend to patio');
towerRide('Climb to SkyPod',true);
towerRide('Descend to patio',true);
towerWalk(16,-17.85);
towerRide('Descend to Centre Pod');
towerWalk(16,-13.64);
towerRide('Glass lift to lobby');
towerWalk(16,-11.94);
walkDoor(1.56);
assert.equal(towerRoute.active,false);
towerRoute.teleport('CN Tower patio');
towerRoute.prompt()?.run();
towerRoute.clear();
assert.equal(towerRoute.active,false);
assert.equal(towerRoute.moving,false);
assert.equal(map.tower.cabin.position.y,0);
console.log('CN Tower entrance, glass lift, both ladders, deck edges and return routes passed');

// Cast both ways to catch even single-sided floor caps across a hatch.
// Allow at least 20 cm above the 1.36 m explorer in the low SkyPod.
for(const [lo,hi,z,clearance] of [[22.15,24.84,-1.20,1.93],[24.84,31.55,1.06,1.58]]){
  for(const x of [-.31,0,.31])for(const dz of [-.29,0,.29])for(const dir of [1,-1]){
    const r=new T.Raycaster(new T.Vector3(16+x,dir===1?lo+.05:hi+clearance,-16+z+dz),
      new T.Vector3(0,dir,0),0,hi+clearance-.05-lo);
    assert.equal(r.intersectObject(map.tower.cabin.parent,true).length,0,'Ladder clearance');
  }
}

// The car is parked downstairs. Check the shaft through both slab openings.
for(const x of [-.39,0,.39])for(const dz of [-.35,0,.35])for(const dir of [-1,1]){
  const ray=new T.Raycaster(new T.Vector3(16+x,dir===1?2.3:24,-14.63+dz),
    new T.Vector3(0,dir,0),0,21.7);
  assert.equal(ray.intersectObject(map.tower.root,true).length,0,'Glass lift clearance');
}

// Shoot through the old ceiling overlap from both sides. Include the
// world batches so a separate box can't reintroduce a second face.
{
  const roof=scene.getObjectByName('Aquarium roof');
  const surfaces=[roof,...scene.children.filter(m=>m.isInstancedMesh&&m.geometry.type==='BoxGeometry')];
  for(const side of [-1,1])for(let i=0;i<24;i++){
    const start=roof.localToWorld(new T.Vector3(9+side*4.3,3.533,7.87+(i+.37)*12.45/24));
    const ray=new T.Raycaster(start,new T.Vector3(-side,0,0),0,.12);
    const hits=ray.intersectObjects(surfaces,false);
    assert.equal(hits.length,1,'Single aquarium fascia at '+start.toArray());
    assert.equal(hits[0].object,roof);
  }
}
// The north roof lip must be the only visible face just above the soffit.
{
  const roof=scene.getObjectByName('Aquarium roof');
  for(const side of [-1,1]){
    const start=roof.localToWorld(new T.Vector3(9+side*2.5,3.485,7.7));
    const hits=new T.Raycaster(start,new T.Vector3(0,0,1),0,.18).intersectObject(scene,true);
    assert.deepEqual(hits.map(hit=>hit.object.name),['Aquarium roof']);
  }
  const north=scene.getObjectByName('Aquarium north sign');
  const south=scene.getObjectByName('Aquarium south sign');
  assert.equal(north.children[2].geometry,south.children[2].geometry,'Matching sharks');
  for(const [sign,out] of [[north,-1],[south,1]]){
    assert.ok(sign.getWorldDirection(new T.Vector3()).z*out>.99,'Outward-facing aquarium sign');
    assert.ok(new T.Box3().setFromObject(sign).min.y>2.2,'Clear aquarium entrance');
  }
  const exhibits=scene.getObjectByName('Aquarium exhibits');
  for(let j=0;j<3;j++)for(const side of [-1,1]){
    const start=exhibits.localToWorld(new T.Vector3(5.35,.37+j*.6,18.56+side*1.2));
    const hits=new T.Raycaster(start,new T.Vector3(0,0,-side),0,.16).intersectObject(exhibits,true);
    assert.equal(hits.length,1,'Only the backing reaches the shelf end');
  }
  for(const side of [-1,1])for(const y of [.14,.31]){
    const start=exhibits.localToWorld(new T.Vector3(9+side*2.4,y,14.1));
    const hits=new T.Raycaster(start,new T.Vector3(0,0,-1),0,.11).intersectObject(exhibits,true);
    assert.equal(hits.length,1,'Single tank front at '+start.toArray());
    assert.equal(hits[0].object.material.transparent,y>.23);
  }
}
const {park,aquarium,game}=map;
assert.ok(game.occupied(...park.mound));
assert.ok(!game.occupied(...park.home));
function checkPath(points){
  let last;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[a,b]=points[i];
    const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)*24));
    for(let j=0;j<=n;j++){
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n,h=map.ground(u,v);
      assert.ok(Number.isFinite(h)&&(last===undefined||Math.abs(last-h)<.55),'Blocked at '+[u,v]);
      last=h;
    }
  }
}
for(const [name,point] of Object.entries({...park.destinations,...aquarium.destinations}))
  assert.ok(Number.isFinite(map.ground(...point)),name);
for(const sign of [-1,1]){
  const route=aquarium.route.map(([x,z])=>[places.Aquarium[0]+sign*(x-places.Aquarium[0]),z]);
  checkPath(route);
  checkPath(route.reverse());
}
assert.equal(map.ground(places.Aquarium[0],18.5),null);
assert.equal(map.ground(places.Aquarium[0]+1.3,12),null);
assert.equal(map.road(9,19,0,0),null);
assert.equal(map.road(21,16,0,0),null);
const polar=(r,a)=>[park.home[0]+r*Math.sin(a),15+r*Math.cos(a)];
const aisle=Math.PI/11;
const stands=[places['Rogers Centre'],park.home,[park.home[0],15],polar(5.65,aisle)];
for(let i=1;i<=180;i++)stands.push(polar(5.65,aisle+i*(2*Math.PI-2*aisle)/180));
checkPath(stands);
checkPath(stands.reverse());
assert.equal(map.ground(park.home[0]+6.3,15),null);
const dome=scene.getObjectByName('SkyDome');
// Cast across the arch plane near the tips of the diagonal braces.
function checkDomeJoints(){
  dome.updateMatrixWorld(true);
  for(const [k,leaf] of dome.children.entries()){
    const v=(k+1)*Math.PI/4,normal=new T.Vector3(0,Math.cos(v),-Math.sin(v));
    const point=(u,r)=>new T.Vector3(r*Math.sin(u),r*Math.cos(u)*Math.sin(v),r*Math.cos(u)*Math.cos(v));
    for(let i=2;i<30;i++)for(const offset of [-.352,-.067]){
      const radius=5.76+k*.24+offset;
      const u=(i-16)*Math.PI/32;
      const p=point(u,radius).lerp(point(u+Math.PI/32,radius),.053);
      const start=leaf.localToWorld(p.clone().addScaledVector(normal,.012));
      const dir=leaf.localToWorld(p).sub(start).normalize();
      const hits=new T.Raycaster(start,dir,0,.02).intersectObject(leaf,true);
      assert.equal(hits.length,1,'Single arch face at '+[k,i,offset,park.opening]);
    }
  }
}
function covered(z){
  dome.updateMatrixWorld(true);
  return new T.Raycaster(new T.Vector3(park.home[0],.5,z),new T.Vector3(0,1,0)).intersectObject(dome,true).length>0;
}
let t=1000;
const advance=seconds=>map.update(t+=seconds,{x:park.home[0],z:18});
advance(0);
park.reset();
checkDomeJoints();
assert.ok(!covered(12)&&covered(20));
advance(67.5);
assert.equal(park.opening,.5);
checkDomeJoints();
advance(7.5);
checkDomeJoints();
assert.ok(covered(12));
advance(75);
assert.equal(park.opening,1);
park.toggle();
advance(8);
assert.ok(park.opening>0&&park.opening<.5);
park.open(true);
assert.equal(park.opening,1);
park.toggle(true);
assert.ok(covered(12));
park.reset();
game.start();
for(const delay of [1.78,1.54,1.66,1.85,1.48]){
  advance(delay);
  game.swing();
  game.swing();
  advance(1.9);
}
assert.ok(game.done&&game.label.includes('5 of 5'),game.label);
game.reset();
game.start();
game.swing();
advance(2.1);
assert.ok(game.label.includes('Too early'),game.label);
game.reset();
assert.ok(!game.active&&!game.done);
console.log('Tower clearance, aquarium, stadium, roof and batting checks passed');

import {track} from './src/transit.js';
import {battery,carScale,insideCar,parkedArrival,driveStep,vehicleExit} from './src/driving.js';
const {tram}=map;
const operator=tram.v.getObjectByName('TTC operator');
const passenger=new T.Vector3();
const rails=scene.getObjectByName('TTC causeway');
const transitTime=time=>map.update(time,passenger);
for(const [i,stop] of tram.stops.entries()){
  const point=(x,z)=>[stop.x+x*Math.cos(stop.yaw)+z*Math.sin(stop.yaw),
    stop.z-x*Math.sin(stop.yaw)+z*Math.cos(stop.yaw)];
  const arrival=i*22;
  transitTime(arrival);
  assert.equal(tram.ready,false);
  transitTime(arrival+.5);
  assert.ok(tram.ready&&tram.v.position.distanceTo(new T.Vector3(stop.x,0,stop.z))<.001);
  const access=point(stop.name==='Rogers Centre'?5.96:6.49,0);
  assert.ok(reached.has(access.map(x=>Math.round(4*x)).join(',')),stop.name+' station disconnected');
  for(const z of [-2.45,2.45]){
    checkPath([access,point(2.1,0),point(2.1,z)]);
    const [x,b]=point(2.1,z);
    passenger.set(x,.36,b);
    const board=tram.board(passenger);
    assert.ok(board,stop.name+' door '+z);
    board.run();
    assert.ok(tram.aboard&&operator.visible);
    tram.eye(passenger);
    assert.ok(passenger.distanceTo(tram.v.position)<4.2);
    assert.ok(Number.isFinite(tram.exit(passenger)));
    assert.equal(map.ground(passenger.x,passenger.z),passenger.y);
    assert.ok(!tram.occupied(passenger.x,passenger.z));
  }
  tram.drive();
  assert.equal(operator.visible,false);
  transitTime(arrival+7.5);
  assert.ok(tram.ready);
  transitTime(arrival+8.5);
  assert.equal(tram.exit(passenger),null);
  assert.equal(tram.board(passenger),null);
  for(let j=1;j<=120;j++){
    transitTime(arrival+8+j*14/120);
    tram.eye(passenger);
    assert.ok(passenger.toArray().every(Number.isFinite));
  }
  tram.clear();
  assert.ok(!tram.aboard&&operator.visible);
}
for(let i=0;i<=512;i++){
  const {x,y,z,yaw}=track(i*(42+7*Math.PI)/128);
  assert.ok(Math.abs(map.ground(x,z)-y)<.001,'Track surface '+[i,x,y,z]);
  assert.ok(map.road(x,z,yaw,y)!==null,'Sedan clearance '+[i,x,y,z]);
  if(i%4===0){
    ray.set(new T.Vector3(x,y+1,z),new T.Vector3(0,-1,0));
    const hit=ray.intersectObject(rails)[0];
    assert.ok(hit&&Math.abs(hit.point.y-y)<.01,'Causeway mesh mismatch');
  }
}
{
  const car=map.car;
  const visitor=car.position.clone();
  assert.ok(insideCar(car,visitor.x,visitor.z));
  parkedArrival(map,visitor);
  assert.ok(!insideCar(car,visitor.x,visitor.z)&&visitor.distanceTo(car.position)<3,'Arrival beside parked sedan');
  const power=battery(map.chargers);
  power.update(car.position,548,42);
  assert.equal(power.range,433,'Map scale York to Niagara');
  power.update(car.position,1732,140);
  assert.equal(power.range,0);
  for(const [x,z] of map.chargers){
    const spot={x,z:z+(x<-100?-2.5:2.5)};
    assert.ok(map.ground(spot.x,spot.z)!==null,'Charging bay');
    power.update(spot,0,1);
    assert.ok(power.charging);
  }
  power.update(car.position,0,10);
  assert.equal(power.range,48);
  assert.ok(!power.charging);
  assert.deepEqual(car.scale.toArray(),[carScale,carScale,carScale]);
  const wheels=car.children.filter(o=>o.name==='Graphite Y spoke wheel');
  assert.equal(wheels.length,4);
  for(const wheel of wheels){
    const box=new T.Box3().setFromObject(wheel);
    const size=box.getSize(new T.Vector3()).divideScalar(carScale);
    assert.ok(size.x>.23&&size.x<.25&&size.y<=.6,'Wide wheels within body envelope');
    assert.ok(Math.abs(box.min.y)<.01,'Tire contact');
    const pos=wheel.geometry.attributes.position;
    let rim=0;
    for(let i=0;i<pos.count;i++)if(pos.getX(i)>.028)
      rim=Math.max(rim,Math.hypot(pos.getY(i),pos.getZ(i)));
    assert.ok(rim>.18&&rim<.19&&size.y/2-rim>.10,'High profile sidewall');
  }
  const housings=[];
  scene.traverse(o=>{if(o.name==='Supercharger housing')housings.push(o)});
  assert.equal(housings.length,2);
  for(const housing of housings){
    for(const side of [-1,1])for(const x of [-.316,.316])for(const y of [.278,.95,1.573]){
      const point=housing.localToWorld(new T.Vector3(x,y,side*.5));
      const direction=new T.Vector3(0,0,-side).transformDirection(housing.matrixWorld);
      const ray=new T.Raycaster(point,direction,0,.4);
      const hits=ray.intersectObject(housing);
      assert.equal(hits.length,1,'Single charger face at '+point.toArray());
    }
  }
  const cable=car.getObjectByName('Charging cable');
  const start=car.position.clone();
  for(const [x,z] of map.chargers){
    const side=x<-100?-1:1,y=side<0?-7.5:0;
    const energy=battery(map.chargers);
    energy.update(start,600,50);
    car.position.set(x,y,z+side*5);
    car.rotation.y=side<0?Math.PI:0;
    let speed=0;
    for(let i=0;i<90;i++){
      const before=car.position.clone();
      speed=driveStep(map,{v:car},speed,1/60,{throttle:-1,steer:0,brake:i>=40});
      energy.update(car.position,before.distanceTo(car.position),1/60);
      if(speed)assert.ok(!energy.station,'No cable while moving');
    }
    assert.ok(energy.charging&&energy.range>420,'Recharge after reversing at '+x);
    map.updateCar(0,false,energy.station,0);
    car.updateWorldMatrix(true,true);
    assert.ok(cable.visible&&cable.instanceMatrix.array.every(Number.isFinite));
    assert.ok(vehicleExit(map,{v:car,drive:true},0)?.point,'Leave car at '+x);
    for(let i=0;i<130;i++)energy.update(car.position,0,1);
    assert.equal(energy.range,570);
    assert.ok(!energy.charging&&energy.percent===100);
    energy.update(car.position,.15,.05);
    map.updateCar(.15,false,energy.station,0);
    assert.ok(!cable.visible&&energy.range<570,'Disconnect on movement');
  }
  car.position.copy(start);
  car.rotation.set(0,Math.PI,0);
  car.updateWorldMatrix(true,true);
  console.log('Model 3 consumption, reverse parking, cable and full charge at both bays passed');
}
const boat=map.actions.find(a=>a.boat).v;
for(const ride of [car,map.actions.find(a=>a.boat)]){
  assert.equal(vehicleExit(map,ride,ride.boat?-.81:-.61),null);
  assert.equal(vehicleExit(map,ride,2),null);
  const {point:[x,h,z]}=vehicleExit(map,ride,0);
  assert.equal(map.ground(x,z),h);
  assert.ok(!map.tram.occupied(x,z));
  assert.ok(ride.v.position.distanceTo(new T.Vector3(x,h,z))<3,'Reboarding after exit');
}
assert.ok(map.navigable(boat.position.x,boat.position.z,boat.rotation.y),'Marina clearance');
for(let x=16;x>=0;x-=.125)assert.ok(map.navigable(x,31.5,-Math.PI/2),'South channel '+x);
for(let z=30;z>=0;z-=.125)assert.ok(map.navigable(0,z,Math.PI),'Equinox south channel '+z);
for(const sign of [-1,1]){
  for(let i=0;i<42;i+=.2)assert.ok(map.navigable(i*sign,0,Math.PI/2),'Boat blocked at '+i*sign);
  assert.equal(map.navigable(35*sign,7,Math.PI/2),false);
  ray.set(new T.Vector3(35*sign,-.5,0),new T.Vector3(0,1,0));
  assert.ok(ray.intersectObject(rails)[0].distance>2.7,'Boat bridge headroom');
}
console.log('TTC platforms, boarding, cameras, driving and boat clearances passed');

const {airport,plane}=map;
const [airportX,airportZ]=field.point(-54,-42);
// The midpoint between the old airport and York's northwest shoreline.
const shoreX=2*airportX+68,shoreZ=2*airportZ+61.25;
assert.ok(Math.abs(((shoreX+16)**4+(shoreZ+16)**4)**.25-14)<.01);
const ramp=scene.getObjectByName('Airport ramp');
for(const {x,y,z,yaw} of airport.ramp){
  assert.ok(map.road(x,z,yaw,y)!==null,'Airport ramp driving clearance '+[x,z]);
  const inset=y===0?.002:y>=.069?-.002:0;
  ray.set(new T.Vector3(x+Math.sin(yaw)*inset,2,z+Math.cos(yaw)*inset),new T.Vector3(0,-1,0));
  const top=ray.intersectObject(ramp)[0]?.point.y;
  assert.ok(Math.abs(top-y)<.015,'Airport deck '+[x,z,top]);
}
assert.equal(map.ground(...field.point(-43.8,-43.02)),null,'Windsock protected');
for(let x=-48;x<=-45.1;x+=.1)assert.ok(map.road(...field.point(x,-41.17),-Math.PI/2,.069)!==null,'Clear apron');
const lounge=airport.destinations['Departure lounge'];
const entrance=field.point(-54,-49.62);
checkPath([places.Airport,entrance,lounge,entrance,airport.gate]);
assert.ok(reached.has(field.point(-54,-45.5).map(v=>Math.round(v*4)).join(',')),'Airport approach from TTC loop');
assert.equal(map.ground(...field.point(-54,-52.6)),null,'Rear glazing');
assert.equal(map.ground(...field.point(-51.83,-49.65)),null,'Terminal seats');
assert.equal(map.road(...field.point(-54,-49.7),0,.07),null);
// The canopy covers a real opening. From above, the first opaque hull
// surface in the seat well must be the floor, well below the sill.
{
  const shell=plane.getObjectByName('Twin shell');
  const geometry=shell.geometry,copy=new T.Mesh(geometry,shell.material);
  for(const z of [-.35,0,.43])for(const x of [-.15,0,.15]){
    const ray=new T.Raycaster(new T.Vector3(x,2,z),new T.Vector3(0,-1,0));
    const hit=ray.intersectObject(copy)[0];
    assert.ok(hit&&Math.abs(hit.point.y-.758)<.001,'Open cockpit above floor');
  }
  const sight=new T.Raycaster(new T.Vector3(...plane.userData.eye).divideScalar(.91),new T.Vector3(0,0,1));
  assert.equal(sight.intersectObject(copy).length,0,'Tour pilot horizon');
  assert.ok(plane.getObjectByName('Tour canopy').material.transparent);
}
const airTime=t=>map.update(t,{x:0,z:0});
airTime(0);
const base=plane.position.clone();
airTime(7.99);
assert.ok(plane.position.equals(base)&&map.tour.occupied(8,66));
const quadrants=new Set();
for(const aspect of [16/9,390/844]){
  for(const [distance,span] of [[Math.max(8,8.75/aspect),2.7],[Math.max(13,13.3/aspect),4]]){
    const visibleWidth=distance*Math.tan(47*Math.PI/360)*aspect;
    assert.ok(span<visibleWidth*.84,'Flight camera wingtip margin');
  }
}
for(let i=0;i<=960;i++){
  airTime(i*map.tour.cycle/960);
  const {x,y,z}=plane.position;
  assert.ok(plane.quaternion.toArray().every(Number.isFinite));
  assert.equal(plane.userData.gear.visible,y<3);
  if(y>10)quadrants.add(Math.sign(x)+','+Math.sign(z));
  if(y<3)assert.ok(Math.abs(z-66)<.3&&Math.hypot(x-9.5,z-62.68)>3,'Low approach '+[x,y,z]);
  assert.ok(Math.hypot(x-16,z+16)>8,'Tower clearance');
}
assert.equal(quadrants.size,4);
assert.ok(plane.position.distanceTo(base)<.01,'Return to island airstrip');
map.tour.depart();
assert.ok(plane.position.distanceTo(base)<.01);
const bounds=[[-60.1,-50.36,1.26],[-43.8,-43.02,.18],[-55.69,-47.41,.14],[-52.31,-47.41,.14]];
const wing=new T.Vector3();
let hidden=0,maxDeparture=0,priorJet,previousPose;
const jetTracks=new Set();
for(let i=0;i<=airport.cycle*40;i++){
  airTime(i/20);
  const jet=airport.plane;
  assert.equal(airport.jets.filter(j=>j.visible).length,Number(jet.visible));
  if(!jet.visible){hidden++;continue}
  if(jet===priorJet){
    const step=jet.position.clone().sub(previousPose.position);
    assert.ok(step.length()<1 && jet.quaternion.angleTo(previousPose.rotation)<.06,'Continuous jet turn');
    if(step.length()>.001){
      assert.ok(step.setY(0).normalize().dot(new T.Vector3(Math.sin(jet.rotation.y),0,Math.cos(jet.rotation.y)))>.999,'Forward taxi');
      if(jet.position.y>.2){
        const arrival=step.x>0;
        assert.ok(jet.position.x<airportX-5,'Airborne west of runway crossing');
        assert.ok((jet.position.z-airportZ-1.37)*(arrival?1:-1)>2,'Western runway direction');
        jetTracks.add(arrival?'arrival':'departure');
      }
    }
  }
  priorJet=jet;
  previousPose={position:jet.position.clone(),rotation:jet.quaternion.clone()};
  const range=Math.hypot(jet.position.x,jet.position.z);
  const outside=Math.hypot(Math.max(0,Math.abs(jet.position.x)-21),Math.max(0,Math.abs(jet.position.z)-21));
  assert.ok(range>47&&outside>18,'Jet must stay outside TTC loop');
  assert.ok(Math.hypot(jet.position.x-woods.dx,jet.position.z-woods.dz+60)>22,'Jet clear of Hiking Island');
  if(!hidden)maxDeparture=Math.max(maxDeparture,Math.hypot(jet.position.x-airportX,jet.position.z-airportZ));
  assert.ok(jet.quaternion.toArray().every(Number.isFinite));
  assert.equal(jet.userData.gear.visible,jet.position.y<4);
  if(jet.position.y>6)continue;
  for(const wheel of [-1.5,2.7]){
    const contact=new T.Vector3(0,0,wheel).applyQuaternion(jet.quaternion).add(jet.position);
    assert.ok(contact.y>=.086,'Jet wheels clear runway');
  }
  for(const k of [-1,1])for(let j=0;j<=16;j++)for(const edge of [-1,1]){
    const u=j*3.95/16;
    wing.set(k*u,1.3,-.41*u+edge*(1-.22*u)).applyQuaternion(jet.quaternion).add(jet.position);
    const x=wing.x-field.dx,z=wing.z-field.dz;
    assert.ok(Math.abs(x+54)>4.84||z>-47.58,'Wing intersects terminal at '+[x,z]);
    for(const [a,b,r] of bounds)assert.ok(Math.hypot(x-a,z-b)>r,'Wing intersects obstacle at '+[a,b]);
  }
}
assert.equal(jetTracks.size,2);
assert.ok(maxDeparture>350&&hidden===400);
airTime(0);
const departing=airport.plane;
airTime(airport.cycle);
assert.ok(airport.boarding&&airport.plane!==departing);
console.log('Airport bridge, wing clearance, alternating jets and island air tour passed');

// The player root remains at ground level even when the outfit is resized.
avatar.rotation.y=0;
avatar.position.set(0,0,0);
map.player.pose(0);
avatar.updateMatrixWorld(true);
// Transform individual vertices. A rotated box overestimates the cap.
function explorerBounds(){
  const box=new T.Box3(),vertex=new T.Vector3(),matrix=new T.Matrix4();
  avatar.traverseVisible(m=>{
    if(!m.isMesh)return;
    const pos=m.geometry.attributes.position;
    for(let i=0;i<(m.isInstancedMesh?m.count:1);i++){
      if(m.isInstancedMesh)m.getMatrixAt(i,matrix);
      else matrix.identity();
      matrix.premultiply(m.matrixWorld);
      for(let j=0;j<pos.count;j++)box.expandByPoint(vertex.fromBufferAttribute(pos,j).applyMatrix4(matrix));
    }
  });
  return box;
}
const boundsStanding=explorerBounds();
assert.ok(Math.abs(boundsStanding.min.y)<.006,'Boot soles at ground');
assert.ok(boundsStanding.max.y>1.31&&boundsStanding.max.y<1.4,'Standing height '+boundsStanding.max.y);
for(const [pace,{speed,steps,contact}] of Object.entries(gaits)){
  for(const fps of [15,60,120]){
    const motion=footMotion();
    let total=0;
    for(let n=0;n<fps*2;n++){
      const v=n<fps?speed:0;
      total+=Math.hypot(...motion.step(1/fps,.6*v,.8*v));
    }
    assert.ok(Math.abs(total-speed)<.001,pace+' travel at '+fps+' fps');
  }
  const dt=1/steps,distance=speed*dt; // 120 samples per stride
  let prev,plants=0;
  map.player.reset();
  for(let n=1;n<=360;n++){
    map.player.pose(distance,false,0,false,null,dt);
    avatar.updateMatrixWorld(true);
    for(const {hip,knee,ankle,s} of map.player.legs){
      const toe=ankle.localToWorld(new T.Vector3(0,-.168,.249));
      const heel=ankle.localToWorld(new T.Vector3(0,-.168,-.123));
      assert.ok(Math.min(toe.y,heel.y)>-.001,pace+' sole clipped ground');
      if(n<=240)continue;
      assert.ok(Math.abs(hip.rotation.x)<Math.PI/4&&knee.rotation.x>.17,pace+' knee lift or lock');
      if(s<0&&(n-240)*distance<=contact){
        assert.ok(Math.min(toe.y,heel.y)<.001,pace+' missing ground contact');
        if(prev)assert.ok(Math.min(Math.abs(toe.z-prev.toe+distance),
          Math.abs(heel.z-prev.heel+distance))<.001,pace+' sliding boot');
        prev={toe:toe.z,heel:heel.z};
        plants++;
      }
    }
    avatar.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
  }
  assert.equal(plants,Math.floor(contact/distance),pace+' planted samples');
  for(let n=0;n<30;n++)map.player.pose(0);
  assert.ok(map.player.legs.every(({knee})=>knee.rotation.x===0),pace+' idle');
}
map.player.pose(0,true);
avatar.updateMatrixWorld(true);
assert.ok(explorerBounds().max.y<boundsStanding.max.y-.2);
const driver=map.actions.find(a=>a.boat);
const soles=driver.seatHeight+explorerBounds().min.y;
assert.ok(driver.berth.y+driver.seatHeight+explorerBounds().max.y+.022<1.17,'Explorer head below Equinox');
for(const side of [-1,1])for(const heading of [-Math.PI/2,Math.PI/2]){
  for(let i=-6;i<=6;i+=.25){
    const focus=new T.Vector3(35*side+i,driver.berth.y+driver.seatHeight+.82,0);
    const d=chaseDistance(map,focus,heading,.14,4.7,()=>false,true);
    assert.equal(d,4.7,'Keep chase camera under causeway at '+focus.x);
  }
}
assert.ok(soles>=.545&&soles<.58,'Boat deck to boot clearance '+(soles-.545));
map.player.pose(0);
{
  const range=(x,y,z,yaw,pitch)=>chaseDistance(map,new T.Vector3(x,y,z),yaw,pitch,5,()=>false);
  assert.ok(range(-16,1.11,-12.5,Math.PI,.65)<1.8,'York canopy clears the chase camera');
  assert.ok(range(-16,1.11,22,0,-1.1)<1.2,'Rink camera stays above ice');
  assert.ok(range(-20.47,2.04,-25.52,0,.33)<5,'Reverse view stops before York glazing');
  assert.ok(range(-20.47,2.04,-25.52,0,.33)>3,'Car remains visible in front of glazing');
  assert.ok(range(-16,1.11,22,0,.24)>3.8,'Clear rink sightline');
}
// Sample both sides of every marked route, including junctions and diagonal
// turns. The bridge throat is constrained by its two handrails.
{
  let length=0;
  for(const [name,path] of Object.entries(walks)){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i];
      const span=Math.hypot(u-x,v-z),steps=Math.ceil(span/.1);
      length+=span;
      const clearance=name==='Square'&&i<=2?.4:.6;
      for(let j=0;j<=steps;j++){
        const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps;
        assert.ok(!map.tram.wait({x:a,z:b}),name+' enters platform mode at '+[a,b]);
        for(let k=-1;k<8;k++){
          const r=k<0?0:clearance;
          const px=a+r*Math.cos(k*Math.PI/4),pz=b+r*Math.sin(k*Math.PI/4);
          const h=map.york.surface(px,pz,0);
          assert.ok(Number.isFinite(h===undefined?map.ground(px,pz):h),
            name+' blocked near '+[px,pz]);
        }
      }
    }
  }
  assert.equal(map.ground(-23.89,18.05),null);
  assert.ok(!map.obstructed(-23.89,18.05,1.42),'Camera clears bench');
  console.log(Math.round(length)+' m of downtown promenade segments and side clearances passed');
}
const trees=new Map();
for(const mesh of scene.children)if(mesh.isInstancedMesh)trees.set(mesh,mesh.instanceMatrix.array.slice());
const target=new T.Vector3(27.1,1.05,23.71);
map.sightline(new T.Vector3(27.1,2.31,28.6),target,.36);
assert.ok([...trees.keys()].some(m=>m.instanceMatrix.array.includes(-900)),'Tree should clear camera');
map.sightline(target,target,0);
for(const [mesh,before] of trees)assert.deepEqual(mesh.instanceMatrix.array,before,'Restore tree batch');
for(let j=0;j<=48;j++){
  const a=j*Math.PI/96;
  assert.ok(map.navigable(3-3*Math.sin(a),28.5+3*Math.cos(a),-Math.PI/2-a),'Boat turn into central channel');
  for(const sign of [-1,1]){
    const r=2.15;
    const cx=car.v.position.x+sign*r*(1-Math.cos(a)),cz=-35+r*(1-Math.sin(a));
    assert.equal(map.road(cx,cz,Math.PI-sign*a,0),0,'Car park turn '+[cx,cz]);
  }
  const x=-13-3*Math.cos(a),z=-32-3*Math.sin(a);
  assert.equal(map.road(x,z,Math.PI-a,0),0,'York driveway onto the ring');
}
console.log('Explorer height',boundsStanding.max.y.toFixed(3),'poses, camera trees and vehicle turns passed');

// Meet the streetcar head-on, then leave the tracks and verify that its
// timetable resumes without a jump or a skipped stop.
{
  const saved=map.car.position.clone(),start=track(6);
  map.car.position.set(start.x-2,start.y,start.z);
  map.car.rotation.y=start.yaw;
  transitTime(0);
  let speed=0;
  for(let i=1;i<=600;i++){
    transitTime(i/30);
    if(i<=120)speed=driveStep(map,car,speed,1/30,{steer:0,throttle:1});
    assert.ok(!tram.conflicts(map.car.position.x,map.car.position.z,map.car.rotation.y));
  }
  assert.equal(speed,0);
  assert.match(tram.label,/Waiting for car/);
  const held=tram.v.position.clone();
  map.car.position.copy(saved);
  map.car.rotation.set(0,Math.PI,0);
  transitTime(20+1/30);
  assert.ok(tram.v.position.distanceTo(held)<.25);
  transitTime(35);
  assert.ok(tram.ready);
  console.log('Streetcar and sedan stop before contact and service resumes');
}
// Clear the shared lane for the isolated steering and road tests.
const tramPosition=tram.v.position.clone();
tram.v.position.set(0,0,0);
for(const hz of [15,60,120]){
  const v=new T.Group(),dt=1/hz,start=track(0);
  v.position.set(start.x,start.y,start.z);
  v.rotation.y=start.yaw+Math.PI;
  const ride={v};
  let speed=0,distance=0;
  while(distance<4*(42+7*Math.PI)){
    const aim=track(distance+1.6);
    const error=Math.atan2(aim.x-v.position.x,aim.z-v.position.z)-v.rotation.y;
    speed=driveStep(map,ride,speed,dt,{steer:Math.sin(error)*4,throttle:speed<6?1:0});
    assert.ok(speed>0,'Blocked on ring at '+distance);
    distance+=speed*dt;
    const point=track(distance);
    assert.ok(Math.hypot(v.position.x-point.x,v.position.z-point.z)<.62,'Drift on ring at '+distance);
  }
  for(let i=0;i<hz;i++)speed=driveStep(map,ride,speed,dt,{steer:0,throttle:1,brake:true});
  assert.equal(speed,0,'Brake holds against throttle');
  const stopped=v.position.clone();
  for(let i=0;i<hz;i++)speed=driveStep(map,ride,speed,dt,{steer:0,throttle:0,brake:true});
  assert.ok(v.position.equals(stopped),'Holding brake must not reverse');
  speed=driveStep(map,ride,speed,.25,{steer:1,throttle:-1});
  assert.ok(speed<0&&v.position.x>stopped.x,'Reverse on south straight');
  v.position.copy(car.v.position);
  v.rotation.set(0,0,0);
  speed=0;
  for(let i=1;i<=2*hz;i++){
    speed=driveStep(map,ride,speed,dt,{steer:0,throttle:1});
    const {x,y,z}=v.position;
    assert.notEqual(map.road(x,z,v.rotation.y,y),null,'Car entered the facade');
    if(i===hz)assert.ok(z>car.v.position.z&&z< -22.7,'Turn short of rear facade');
  }
  assert.ok(Math.abs(v.position.x-car.v.position.x)>2&&Math.abs(v.rotation.y)>.8,'Steer along the facade');

  // Approach the east causeway bow first, at a glancing angle and in reverse.
  for(const [yaw,throttle] of [[-Math.PI/2,1],[-1.17,1],[Math.PI/2,-1]]){
    const hull=new T.Group();
    hull.position.set(44,-.635,12);
    hull.rotation.y=yaw;
    speed=0;
    for(let i=0;i<3*hz;i++){
      speed=driveStep(map,{v:hull,boat:true},speed,dt,{steer:0,throttle});
      assert.ok(map.navigable(hull.position.x,hull.position.z,hull.rotation.y),'Hull crossed the causeway');
    }
    assert.ok(Math.abs(hull.position.z-12)>3&&Math.abs(hull.rotation.y-yaw)>.65,'Turn along shore');
  }
  for(const angle of [0,.42,-.42]){
    const p=new T.Vector3(),slide=walker(p,(x,z)=>z<=1?0:null);
    for(let i=0;i<hz;i++){
      slide.move(Math.sin(angle)*gaits.Run.speed*dt,Math.cos(angle)*gaits.Run.speed*dt,.23);
      assert.ok(p.z<=1&&p.y===.23,'Solid wall and jump height');
    }
    assert.ok(p.x*(Math.sign(angle)||1)>1.5,'Sidestep without reversing');
  }
  for(const angle of [.09,Math.PI/4,1.21]){
    const p=new T.Vector3(),slide=walker(p,(x,z)=>x<=1&&z<=1?0:null);
    for(let i=0;i<hz*2;i++){
      slide.move(Math.sin(angle)*gaits.Run.speed*dt,Math.cos(angle)*gaits.Run.speed*dt,0);
      assert.ok(p.x<=1&&p.z<=1,'Inside corner is solid');
    }
    assert.ok(Math.min(p.x,p.z)<-.4,'Walk clear of inside corner');
  }
  const p=new T.Vector3(-19,0,18.6),slide=walker(p,map.ground);
  for(let i=0;i<hz;i++){
    slide.move(0,-gaits.Run.speed*dt,0);
    assert.notEqual(map.ground(p.x,p.z),null);
  }
  assert.ok(Math.abs(p.x+19)>1,'Follow the Toronto sign');
}
console.log('Ring, brakes, reverse, corner sidesteps and vehicle deflection at 15, 60 and 120 Hz passed');
tram.v.position.copy(tramPosition);

function followRoute(ride,points){
  const {v}=ride;
  let speed=0,frames=0;
  for(const [x,z] of points){
    while(Math.hypot(x-v.position.x,z-v.position.z)>1){
      const turn=Math.atan2(x-v.position.x,z-v.position.z)-v.rotation.y;
      speed=driveStep(map,ride,speed,1/60,{steer:Math.sin(turn)*6,throttle:speed<4?1:0});
      assert.ok(speed>0&&++frames<18000,'Vehicle stalled at '+v.position.toArray()+' toward '+[x,z]);
    }
  }
}
{
  const v=new T.Group(),route=[];
  v.position.copy(boat.position);
  v.rotation.y=boat.rotation.y;
  for(let j=0;j<=48;j++){
    const a=j*Math.PI/96;
    route.push([3-3*Math.sin(a),28.5+3*Math.cos(a)]);
  }
  route.push([0,3]);
  for(let j=1;j<=48;j++){
    const a=j*Math.PI/96;
    route.push([3-3*Math.cos(a),3-3*Math.sin(a)]);
  }
  route.push([44,0]);
  followRoute({v,boat:true},route);
  assert.equal(vehicleExit(map,{v,boat:true},.81),null);
  assert.ok(vehicleExit(map,{v,boat:true},0).returnToMarina);
  // Turn around on open water, pass under both bridges toward the
  // west, then loop back through the western opening to the marina.
  function turn(x,z,r,from,to){
    for(let j=0;j<=32;j++){
      const a=from+(to-from)*j/32;
      route.push([x+r*Math.cos(a),z+r*Math.sin(a)]);
    }
  }
  const pi=Math.PI;
  route.length=0;
  turn(48,3,3,-pi/2,pi/2);
  turn(46,3,3,pi/2,pi);
  turn(40,3,3,0,-pi/2);
  route.push([-48,0]);
  turn(-48,3,3,-pi/2,-1.5*pi);
  turn(-46,3,3,pi/2,0);
  turn(-40,3,3,pi,1.5*pi);
  route.push([-3,0]);
  turn(-3,3,3,-pi/2,0);
  route.push([0,28.5]);
  turn(3,28.5,3,pi,pi/2);
  route.push([16,31.5]);
  followRoute({v,boat:true},route);
  assert.ok(vehicleExit(map,{v,boat:true},0).point,'Back at the marina');
  route.length=0;

  // Exercise the two junctions in one uninterrupted drive from the bay.
  // The stationary shuttle and TTC obstruction cases have separate tests.
  const shuttle=map.traffic.vehicle,parked=shuttle.position.clone();
  shuttle.position.set(0,0,0);
  tram.v.position.set(0,0,0);
  v.position.copy(car.v.position);
  v.rotation.copy(car.v.rotation);
  route.push([-20.47,-32.85]);
  turn(-22.62,-32.85,2.15,0,-pi/2);
  turn(-21,-21,14,-pi/2-.12,-pi);
  route.push([-35,12.48]);
  turn(-37.8,12.48,2.8,0,pi/2);
  function lane(x,r){
    const [u,,z]=map.west.section(x).point(r);
    route.push([u,z]);
  }
  for(let x=-38;x>=tunnelEnd;x--)lane(x,.78);
  for(const point of [[-144,-20.09],[-149,-20.21],[-151,-20.1]])route.push(fallsRegion.point(...point));
  turn(-151+fallsRegion.dx,-17.48+fallsRegion.dz,2.62,-pi/2,-1.5*pi);
  route.push(fallsRegion.point(-147,-14.86),fallsRegion.point(-143,-16.35));
  for(let x=tunnelEnd;x<=-38;x++)lane(x,3.65);
  turn(-38,15.15,3,pi/2,0);
  route.push([-35,-21]);
  turn(-21,-21,14,pi,1.5*pi);
  route.push([-19,-35]);
  followRoute({v},route);
  shuttle.position.copy(parked);
  tram.v.position.copy(tramPosition);
}
console.log('Driven both underpasses and York to Niagara and back passed');

// Check both sides of each seam, including the former patch by the rails.
{
  const decks=scene.children.filter(o=>['TTC causeway','Mimico junction','GO corridor'].includes(o.name));
  const probe=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.15);
  for(const seam of [-40.5,-39,-36.96])for(const dx of [-.012,.012]){
    const x=seam+dx;
    for(let i=0;i<27;i++){
      const z=14.09+i*.21;
      probe.ray.origin.set(x,.08,z);
      const hits=probe.intersectObjects(decks,false).filter(h=>Math.abs(h.point.y)<.0001);
      assert.equal(hits.length,1,'Mimico asphalt at '+[x,z]);
      assert.equal(map.ground(x,z),0,'Mimico walking seam at '+[x,z]);
    }
  }
  for(let x=-35;x>=-42.25;x-=.125){
    assert.notEqual(map.ground(x,9.5),null,'Station walk at '+x);
    for(const z of [15.28,18.15])assert.equal(map.road(x,z,Math.PI/2,0),0,'Tunnel lane at '+[x,z]);
  }
  assert.equal(map.road(-38,9.5,0,0),null,'Cars stay off station ramp');
  assert.equal(map.ground(-37.25,20.6),0,'South flare');
  assert.equal(map.ground(-37.25,12.9),0,'North flare');
  // A top-down test misses holes between the lake and the deck.
  for(const side of [-1,1]){
    const z=14.5+side*5.6;
    for(let x=-78.77;x<(side>0?-40.5:-51);x+=.25){
      probe.ray.direction.set(0,0,-side);
      for(const y of [-.67,-.49,-.19,.23,.45]){
        probe.ray.origin.set(x,y,z+side*.08);
        const hits=probe.intersectObjects(decks,false);
        assert.equal(hits.length,1,'Ramp wall at '+[x,y,z]);
      }
      probe.ray.direction.set(0,-1,0);
      probe.ray.origin.set(x,.55,z-side*.12);
      const cap=probe.intersectObjects(decks,false);
      assert.equal(cap.length,1,'Continuous ramp cap at '+[x,z]);
      assert.ok(Math.abs(cap[0].point.y-.46)<.0001);
    }
  }
}
console.log('Mimico road seams, turns and station access passed');

// Board on foot at each berth and ride both directions without a seat action.
{
  const {ferry}=map;
  // A plank and the swept asphalt used to share the same top face.
  // Sample across both sides of the curved joint and up to the first plank.
  const landing=[scene.getObjectByName('TTC causeway'),...scene.children.filter(o=>o.isInstancedMesh)];
  const probe=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.15);
  for(const x of [-25.11,-24.61,-23.97,-23.34,-22.89]){
    for(let i=0;i<28;i++){
      const z=35.84+i*.05;
      probe.ray.origin.set(x,.08,z);
      const hits=probe.intersectObjects(landing,false).filter(hit=>Math.abs(hit.point.y)<.0001);
      assert.equal(hits.length,1,'City pier top surface at '+[x,z]);
      assert.equal(map.ground(x,z),0,'City pier walking seam at '+[x,z]);
    }
  }
  // No plank should share the island's top face behind either stone edge.
  for(const x of [-.78,.14,.85])for(const shore of [45,61]){
    for(let i=0;i<12;i++){
      const z=shore+(shore===45?1:-1)*(.04+i*.088);
      probe.ray.origin.set(x,.08,z);
      const hits=probe.intersectObjects(scene.children,false).filter(hit=>Math.abs(hit.point.y)<.0001);
      assert.equal(hits.length,1,'Centre Island surface at '+[x,z]);
      assert.equal(map.ground(x,z),0,'Centre Island walking seam at '+[x,z]);
    }
  }
  const passenger=new T.Vector3(-24,0,41);
  for(const side of [-1,1])for(const end of [-1,1]){
    ferry.update(0);
    passenger.set(-24,0,41);
    assert.equal(ferry.seat(passenger),null,'Gate remains clear');
    passenger.set(-24+end*2,0,41+side*.4);
    const chair=ferry.seat(passenger);
    for(let i=0;i<=1200;i++){
      ferry.update(i/30,passenger);
      chair.sit();
      assert.ok(ferry.aboard(passenger));
      assert.equal(passenger.x,ferry.v.position.x+end*2);
      assert.equal(passenger.y,.46);
      assert.equal(passenger.z,41+side*.99);
      chair.stand();
      assert.equal(map.ground(passenger.x,passenger.z),0);
    }
  }
  for(const [name,[x,z]] of Object.entries(ferry.destinations))assert.ok(Number.isFinite(map.ground(x,z)),name);
  for(let leg=0;leg<2;leg++){
    const start=leg*20,x=leg?0:-24,side=leg?1:-1;
    ferry.update(start);
    for(let i=0;i<=120;i++){
      assert.equal(map.ground(x,41+side*i*.05),0,'Pier to deck '+i);
    }
    assert.equal(map.ground(x,41-side*1.3),null);
    assert.equal(map.ground(x+1.5,42),null,'Bench');
    assert.equal(map.ground(x+3,41),null,'End wall');
    const waiting=new T.Vector3(x,0,41+side*1.51);
    ferry.update(start+8,waiting);
    assert.equal(map.ground(waiting.x,waiting.z),0);
    assert.equal(map.ground(x,41+side*1.51),null);
    ferry.update(start);
    passenger.set(x+.43,0,41+side*1.48);
    for(let i=0;i<=600;i++){
      ferry.update(start+i/30,passenger);
      assert.ok(Math.abs(passenger.x-ferry.v.position.x-.43)<1e-6);
      assert.equal(map.ground(passenger.x,passenger.z),0,'Deck during travel');
      if(i>=240&&i<600)assert.equal(map.ground(ferry.v.position.x,41+side*1.3),null);
    }
    assert.equal(ferry.v.position.x,leg?-24:0);
  }
  for(let i=0;i<=440;i++)assert.ok(Number.isFinite(map.ground(0,44+i*.05)),'Landing to strip '+i);
  for(let i=0;i<=120;i++)assert.ok(Number.isFinite(map.ground(i*.04,66)));
  assert.equal(map.ground(4,56.6),null);
  assert.equal(map.ground(8,66),0);
  assert.equal(map.ground(2,62),null);
  console.log('Ferry round trip, gates, piers, green and airstrip passed');
  for(const start of [0,20]){
    ferry.update(0);
    ferry.update(start);
    const crossing=new T.Group();
    crossing.position.set(-12,-.5,41);
    crossing.rotation.y=start?Math.PI/2:0;
    const passenger=new T.Vector3(ferry.v.position.x+.4,0,41);
    let stopped;
    for(let i=1;i<=900;i++){
      const previous=ferry.v.position.x;
      ferry.update(start+i/30,passenger,crossing);
      const x=ferry.v.position.x;
      assert.ok(Math.abs(x-previous)<.106,'No jump after ferry hold');
      assert.ok(Math.abs(passenger.x-x-.4)<1e-6,'Passenger stays aboard during hold');
      assert.equal(map.navigable(-12,41,crossing.rotation.y),i<=510||Math.abs(x+12)>=(start?6.5:5.35));
      if(i===420)stopped=x;
      if(i===510){
        assert.equal(x,stopped);
        assert.match(ferry.hint(passenger),/Waiting for boat/);
        crossing.position.z=47;
      }
    }
    assert.equal(ferry.v.position.x,start?-24:0);
  }
  ferry.update(0);
  console.log('Ferry yields and resumes with passenger in both directions');
}

{
  const {loop,destinations}=map.forest;
  assert.deepEqual(woods.point(0,-60),[42,-102.2]);
  for(const name of ['Cabin puppy','Starlink','Doghouse'])assert.ok(scene.getObjectByName(name),name);
  const [px,pz,yaw]=destinations['Pine ridge'];
  assert.ok(px>0&&pz<0&&Math.hypot(px-16,pz+16)<100);
  const eye=new T.Vector3(px,map.ground(px,pz)+1.14,pz);
  for(const aspect of [16/9,390/844]){
    const camera=new T.PerspectiveCamera(Math.max(43,2*Math.atan(.35/aspect)*180/Math.PI),aspect,.055,380);
    camera.position.copy(eye);
    camera.rotation.set(.145,yaw,0,'YXZ');
    camera.updateMatrixWorld();
    for(const x of [-16,16])for(const z of [-16,16]){
      const point=new T.Vector3(x,x===16&&z===-16?40.72:4,z).project(camera);
      assert.ok(Math.abs(point.x)<1&&Math.abs(point.y)<.93,'Summit landmark framing');
    }
  }
  assert.equal(map.overlooks.filter(s=>s.fov&&!s.panorama).length,2);
  for(const spot of map.overlooks)assert.ok(spot.eye.every(Number.isFinite)&&Number.isFinite(spot.yaw));
  const [x,z]=destinations['Pine ridge'];
  const [u,,v]=map.forest.telescope.eye;
  assert.ok(Math.hypot(u-x,v-z)<1.22&&map.ground(u,v)===null);
  for(const [x,z] of [[4.4,-63],[5.06,-64.68],[9.46,-64.51],[8.75,-64.51],[9.38,-61.53]])
    assert.equal(map.ground(...woods.point(x,z)),null,'Cabin furniture '+[x,z]);
  for(const [x,z] of [[5,-63],[6.3,-64],[8.1,-64.1],[8.25,-61.8]])
    assert.equal(map.ground(...woods.point(x,z)),.19,'Cabin clearance '+[x,z]);
  const pup=new T.Group(),animate=[];
  cabinPuppy({T,group:()=>pup,animate});
  let naps=0,asleep=false,doorCrossings=0;
  const prior=new T.Vector3().copy(pup.position);
  for(let i=0;i<=92*30;i++){
    animate[0](i/30);
    const {x,z}=pup.position;
    assert.ok(pup.position.distanceTo(prior)<.11,'Puppy path continuity');
    if((prior.x<10)!==(x<10)){
      assert.ok(Math.abs(z+63)<.25,'Puppy clears doorway');
      doorCrossings++;
    }
    if(x<10)assert.equal(map.ground(...woods.point(x,z)),.19,'Puppy clears furniture');
    const down=pup.children[0].position.y<.145;
    if(down&&!asleep)naps++;
    if(down)assert.ok(Math.hypot(x-7,z+63)<.4);
    asleep=down;
    prior.copy(pup.position);
  }
  assert.equal(naps,2);
  assert.equal(doorCrossings,4);
  const bookcase=scene.getObjectByName('Cabin bookcase');
  assert.ok(bookcase.children.some(o=>o.name.includes('24-120mm')));
  assert.ok(bookcase.children.some(o=>o.name.includes('100-400mm')));
  const fire=scene.getObjectByName('Cabin fire').material.uniforms.time;
  map.update(0,{x:0,z:0});
  assert.equal(fire.value,0);
  map.update(.25,{x:0,z:0});
  assert.equal(fire.value,.25);
  assert.equal(map.ground(...woods.point(15,-51)),null,'Removed dock is open water');
  assert.equal(map.ground(...woods.point(15,-63)),.145,'Cabin pier retained');
  assert.ok(destinations['Deer meadow']);
  const wildlife=map.forest.animals.children;
  assert.deepEqual(wildlife.map(o=>o.name),['Buck','Doe','Fawn']);
  for(const animal of wildlife)assert.equal(map.ground(...woods.point(animal.position.x,animal.position.z)),null,animal.name);
  const pit=map.forest.pit;
  assert.equal(map.ground(...woods.point(pit.position.x,pit.position.z)),null);
  const flames=pit.getObjectByName('Campfire flames');
  map.update(1.2,{x:0,z:0});
  assert.equal(flames.material.uniforms.time.value,1.2);
  const hill=scene.getObjectByName('Pine ridge');
  const pane=scene.getObjectByName('Cabin glazing');
  for(const [name,[x,z]] of Object.entries(destinations))assert.ok(Number.isFinite(map.ground(x,z)),name);
  for(const sign of [1,-1]){
    let last;
    for(let i=0;i<=600;i++){
      const t=sign===1?i/600:1-i/600;
      const {x,z}=loop.getPointAt(t);
      const h=map.ground(...woods.point(x,z));
      assert.ok(h!=null&&(!i||Math.abs(h-last)<.18),'Trail at '+[x,z,h,last]);
      last=h;
      ray.set(new T.Vector3(x+woods.dx,10,z+woods.dz),new T.Vector3(0,-1,0));
      const deck=x>=4&&x<=12.2&&Math.abs(z+63)<=3.32;
      const terrain=ray.intersectObject(hill)[0]?.point.y;
      assert.ok(Math.abs(terrain-(deck?.025:h))<.05,'Ridge surface at '+[x,z,h]);
    }
    for(let i=0;i<=139;i++){
      const x=sign===1?5+i*.1:18.9-i*.1;
      assert.ok(map.ground(...woods.point(x,-63))>.12,'Cabin to lake at '+x);
    }
  }
  assert.equal(map.ground(...woods.point(-2,-58)),null);
  assert.ok(Math.abs(map.ground(...woods.point(-6,-67))-3.375)<.01);
  for(const x of [4,6.2,9.38,10])assert.equal(map.ground(...woods.point(x,-61.7)),null);
  for(const [y,z,blocked] of [[1,-63,false],[1,-62,true],[3,-63,true]]){
    ray.set(new T.Vector3(4.54+woods.dx,y,z+woods.dz),new T.Vector3(1,0,0));
    assert.equal(ray.intersectObject(pane).length>0,blocked);
  }
  console.log('Forest circuit, ridge, pond barriers, cabin and jetty passed');
}

{
  const {lighting}=await import('./src/lighting.js');
  scene.fog=new T.Fog(0,103,337);
  const sky=lighting(T,scene,new T.DirectionalLight(),new T.HemisphereLight(),map.water);
  sky('Dusk',0,true,false);
  const sun=map.water.solar.value;
  assert.ok(sun.x<-.96&&sun.y>0&&sun.y<.05);
  for(const aspect of [16/9,390/844,374/816,1883/900,4/3,21/9,32/9]){
    const cam=new T.PerspectiveCamera(47,aspect,.1,440);
    const {distance,focus,pitch,yaw,portraitSetback}=islandView(aspect);
    const d=distance*Math.max(1,.86/aspect)*(1+portraitSetback*(1-T.MathUtils.smoothstep(aspect,.5,.86)));
    cam.position.setFromSphericalCoords(d,Math.PI/2-pitch,yaw).add(new T.Vector3(...focus));
    cam.lookAt(...focus);
    cam.updateMatrixWorld();
    for(const x of [-12,12])for(const z of [-12,12]){
      const corner=new T.Vector3(airportX+x,0,airportZ+z).project(cam);
      assert.ok(corner.x< -1,'Airport outside opening at '+aspect+' '+corner.x);
    }
    for(const point of [sun.clone().multiplyScalar(300).add(cam.position),new T.Vector3(woods.dx+10,5.6,woods.dz-63),new T.Vector3(woods.dx+19,.145,woods.dz-63)]){
      point.project(cam);
      assert.ok(Math.max(Math.abs(point.x),Math.abs(point.y))<1,'Hiking Island sunset framing');
    }
  }
}

{
  const {section,train}=map.west;
  const waterShell=scene.getObjectByName('Underwater horizon');
  for(const mesh of [waterShell,scene.getObjectByName('Lake glazing')]){
    assert.equal(mesh.material.uniforms.solar,map.water.solar,'Lake and shafts share sun direction');
    assert.equal(mesh.material.uniforms.time,map.water.clock,'Underwater light follows reduced water motion');
  }
  for(const x of [-58,-75.9,-76.1,-78,-82,-90,tunnelEnd+2,tunnelEnd-18,tunnelEnd-32]){
    const {y,z}=section(x);
    map.update(1,{x,y,z});
    assert.ok(waterShell.visible&&waterShell.parent.visible,'Water present on approach');
    ray.set(new T.Vector3(x,y+1.3,z+1.8),new T.Vector3(1,0,0));
    assert.equal(ray.intersectObject(waterShell).length,0,'No water wall across Toronto exit');
    ray.ray.direction.set(-1,0,0);
    assert.equal(ray.intersectObject(waterShell).length,0,'No water wall across Niagara exit');
    ray.ray.direction.set(0,1,0);
    const roof=ray.intersectObject(waterShell)[0];
    if(x< -79&&x>tunnelEnd)assert.ok(Math.abs(roof.point.y+.68)<.001,'Underwater ceiling at lake surface');
    else assert.equal(roof,undefined,'Open sky above ramp');
  }
  const fish=scene.getObjectByName('Tunnel fish');
  assert.ok(fish.count>20&&fish.parent===waterShell.parent);
  assert.ok(scene.getObjectByName('GO corridor').parent!==fish.parent,'Exclude road and rails from underwater range pass');
  // Check the actual range pass from high above the ramp and facing away.
  const rampCamera=new T.PerspectiveCamera(52,16/9,.1,500);
  const draws=[];
  const renderer={setRenderTarget(){},render(s){draws.push(s)}};
  map.update(0,new T.Vector3(-51,0,16));
  for(const x of [-32,-45,-52,-64]){
    rampCamera.position.set(x,4.5,17);
    rampCamera.lookAt(-79,-4,15);
    rampCamera.updateMatrixWorld();
    map.west.glassPass.capture(renderer,rampCamera,640,360);
    assert.equal(draws.pop(),fish.parent,'Water visible before descent at '+x);
    rampCamera.lookAt(0,0,15);
    rampCamera.updateMatrixWorld();
    map.west.glassPass.capture(renderer,rampCamera,640,360);
    assert.equal(draws.length,0,'Skip elevated view away from tunnel');
  }
  const positions=Array.from({length:fish.count},()=>new T.Vector3());
  const matrix=new T.Matrix4(),point=new T.Vector3();
  for(let t=0;t<=45;t+=.5){
    map.update(t,{x:-100,y:-7.5,z:18});
    let east=0,west=0,rising=0,diving=0;
    const speeds=new Set();
    positions.forEach((previous,i)=>{
      fish.getMatrixAt(i,matrix);
      point.setFromMatrixPosition(matrix);
      const a=section(point.x);
      assert.ok(Math.abs(point.z-a.z)/a.scale>6.4&&point.y> -7&&point.y< -1,'Fish outside arch and below lake');
      if(t){
        const speed=point.distanceTo(previous)*2;
        assert.ok(speed<4,'Continuous swim');
        speeds.add(Math.round(speed*10));
        if(point.x>previous.x+.04)east++;
        if(point.x<previous.x-.04)west++;
        if(point.y>previous.y+.02)rising++;
        if(point.y<previous.y-.02)diving++;
      }
      previous.copy(point);
    });
    if(t)assert.ok(Math.min(east,west,rising,diving)>3&&speeds.size>5,'Independent fish paths');
  }
  console.log(fish.count+' tunnel fish, opposing directions, varied speeds and glass clearance passed');
  const doors=map.actions.filter(a=>a.go===train);
  assert.equal(doors.length,4);
  for(let i=0;i<=train.legTime*20;i++){
    const t=i/10;
    map.update(t,{x:-92,z:10});
    const {x,y,z}=train.v.position;
    const a=section(x);
    assert.ok(Math.abs((z-a.z)/a.scale+3)<.001&&Math.abs(y-a.y)<.001);
    assert.equal(train.front,t%(2*train.legTime)<train.legTime?-1:1);
    if(i%50===0){
      train.v.updateMatrixWorld(true);
      const eye=train.eye(new T.Vector3());
      const seat=train.v.worldToLocal(train.seat(new T.Vector3()));
      assert.ok(seat.y>2&&seat.x*train.front>3.5,'GO upper front seat');
      for(const side of [-.9,0,.9])for(const slope of [-.5,0,.44]){
        const direction=new T.Vector3(train.front,slope,side).normalize().applyQuaternion(train.v.quaternion);
        const sight=new T.Raycaster(eye,direction,0,2);
        assert.equal(sight.intersectObject(train.v).length,0,'GO front window blocked '+[t,side,slope]);
      }
    }
    const open=doors.filter(d=>d.available(...d.points[0]));
    assert.equal(open.length,t%train.legTime>=.5&&t%train.legTime<=17.5?2:0);
    for(const d of open){
      const [u,h,w]=d.landing;
      assert.equal(map.ground(u,w),h);
      assert.equal(map.road(u,w,0,h),null);
    }
  }
  for(const r of [.78,3.65]){
    for(let i=0;i<=(-35-tunnelEnd)*10;i++){
      const x=-35.2-i/10;
      const [u,y,z]=section(x).point(r);
      const yaw=Math.atan2(.2,section(x+.1).point(r)[2]-section(x-.1).point(r)[2]);
      for(const angle of [yaw,yaw+Math.PI])assert.equal(map.road(u,z,angle,y),y,'GO lane '+[u,y,z]);
    }
  }
  const atCave=(x,z)=>map.ground(...fallsRegion.point(x,z));
  assert.equal(atCave(-148,-18.3),null);
  assert.equal(atCave(-152.6,-23.5),null);
  for(let i=0;i<=110;i++)assert.ok(atCave(-143.32-i*.1,-25.5)!=null,'platform to crossing');
  for(let i=0;i<=70;i++)assert.equal(atCave(-154.32,-25.5+i*.1),-7.5);
  for(let i=0;i<=40;i++)assert.equal(atCave(-154.32-i*.1,-18.5),-7.5);
  console.log('GO doors, curved rail, both road lanes and cave crossing passed');
}

{
  const {destinations}=map.falls;
  const surface=(x,z,y)=>map.falls.surface(...fallsRegion.point(x,z),y);
  const [gx,gz]=guards.lumi;
  const stair=(u,y,v)=>[gx+v,y+guardianRise,gz-u];
  const route=[[-158.3,-7.5,-18.5],[-161.4,-7.5,-18.5],[-161.4,-7.5,-14],[-161.9,-7.5,-14],
    ...trails['Cliff walk'].slice(0,-1),...trails['Lumi approach'].slice(1),stair(2,-3,-1)];
  for(let i=0;i<6;i++){
    const k=i%2?1:-1,y=(i+1)*2.6-3;
    route.push(stair(2*k,y,k),stair(2.8*k,y,k));
    if(i<5)route.push(stair(2.8*k,y,-k),stair(2*k,y,-k));
  }
  route.push(stair(2.8,12.6,0),stair(2,12.6,0),stair(-.4,17.32,0),
    stair(-.78,17.32,0),stair(-.7,17.32,.55));
  const scope=map.overlooks.find(s=>s.label==='View the falls');
  const [ex,,ez]=scope.eye,[px,pz]=destinations['Falls telescope'];
  assert.equal(map.falls.surface(px,pz,-7.5),-7.5);
  assert.equal(map.falls.surface(ex,ez,-7.5),null);
  assert.ok(Math.hypot(px-ex,pz-ez)<1.22);

  const gorge=scene.getObjectByName('Niagara gorge');
  const bed=(x,z)=>map.falls.height(...fallsRegion.point(x,z),true);
  const river=scene.getObjectByName('Horseshoe Falls').geometry.attributes.position;
  const lake=scene.getObjectByName('Upper Niagara lake').geometry.attributes.position;
  const at=(p,i)=>new T.Vector3().fromBufferAttribute(p,i);
  for(let i=0;i<=36;i++)assert.ok(at(lake,i).distanceTo(at(river,4*i))<.001,'Shared outlet');
  for(const [p,n,rows] of [[river,144,24],[lake,36,36]]){
    for(let j=0;j<rows;j++)for(const k of [0,n]){
      const a=j*(n+1)+k;
      for(let i=0;i<20;i++){
        const {x,z}=at(p,a).lerp(at(p,a+n+1),i/20);
        assert.ok(bed(x,z)>lakeLevel+.1,'Water edge tucked into bank at '+[x,z]);
      }
    }
  }
  for(let z=70;z<=410;z++){
    const [x,r]=upper(z);
    let wet=0;
    for(let i=-20;i<=20;i++){
      const y=bed(x+r*i/20,z);
      assert.ok(Number.isFinite(y),'Continuous riverbed');
      if(y<lakeLevel)wet++;
    }
    assert.ok(wet>20,'Open water across the channel at '+z);
  }
  for(const [x,z] of islets)assert.ok(bed(x,z)>lakeLevel+1,'Island above lake');
  console.log('Upper river, lake outlet, five islands and 2400 bank samples passed');
  const local=(x,y,z)=>new T.Vector3(fallsRegion.dx+x,y,fallsRegion.dz+z);
  const solids=[];
  gorge.traverse(o=>{if(o.isMesh&&!o.material.transparent)solids.push(o)});
  // The forested headland must cover the original rectangular vault
  // without closing the station or its pedestrian entrance.
  for(let x=-158;x<=-140;x+=1.5)for(let z=-29;z<=-11;z+=1.5){
    const h=map.falls.height(...fallsRegion.point(x,z),true);
    assert.ok(h>1.53,'Exposed cave roof '+[x,z,h]);
  }
  for(const [x,z] of Object.values(guards)){
    assert.ok(z>32&&Math.abs(x+216)>50,'Statue on upstream bank');
  }
  const [sx,sz,,sy]=destinations['Lumi summit'];
  const crownEye=new T.Vector3(sx,sy+1.135,sz);
  const skyRay=new T.Raycaster(crownEye,new T.Vector3(0,1,0));
  assert.equal(skyRay.intersectObject(scene.getObjectByName('Lumi'),true).length,0,'Open summit');
  const panorama=map.overlooks.find(s=>s.panorama);
  for(const x of [-245,-216,-187]){
    const eye=new T.Vector3(...panorama.eye);
    const ray=new T.Raycaster(eye,local(x,6,58).sub(eye).normalize(),.52,110);
    assert.equal(ray.intersectObjects(solids)[0]?.object.name,'Horseshoe Falls','Bridge sightline '+x);
  }
  const origin=local(-201,27,-83);
  for(const x of [-252,-235,-216,-200,-180]){
    const target=local(x,7,29+29*Math.sqrt(1-((x+216)/50)**2));
    const first=new T.Raycaster(origin,target.sub(origin).normalize()).intersectObjects(solids)[0];
    assert.equal(first?.object.name,'Horseshoe Falls','Crest sightline '+x+' '+first?.point.toArray());
  }
  const shot=new T.Raycaster(new T.Vector3(...scope.eye),
    new T.Vector3(-Math.sin(scope.yaw),-Math.tan(scope.pitch),-Math.cos(scope.yaw)).normalize(),scope.near,120);
  const hit=shot.intersectObjects(solids)[0];
  assert.equal(hit?.object.name,'Horseshoe Falls','Falls lens aim '+hit?.point.toArray());
  const up=new T.Vector3(0,1,0),down=up.clone().negate();
  const deck=scene.getObjectByName('Niagara footpaths');
  for(const [cx,cz,h] of [[-160.61,8,1.5],[-152.6,6,5.7]]){
    for(const dz of [-.91,-.43,.117,.67,.97])for(let i=0;i<18;i++){
      const x=cx-.324+i*.043,z=cz+dz;
      const ray=new T.Raycaster(local(x,h+.42,z),down,0,.81);
      const hits=ray.intersectObjects([deck,scene.getObjectByName('Falls heliport')]);
      assert.equal(hits.filter(a=>Math.abs(a.point.y-h)<(cx<-155?.16:.045)).length,1,'One deck surface at '+[x,z,h,hits.map(a=>a.point.y)]);
    }
  }
  for(const [name,line] of Object.entries(trails)){
    for(const path of [line,line.slice().reverse()]){
      let floor=path[0][1];
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.17);
        for(let j=1;j<steps;j++){
          const [x,h,z]=a.map((v,k)=>v+(b[k]-v)*j/steps);
          if(Math.hypot(x-line.at(-1)[0],z-line.at(-1)[2])<.29)continue;
          floor=surface(x,z,floor);
          assert.ok(floor!=null&&Math.abs(floor-h)<.002,name+' floor '+[x,h,z,floor]);
          if(path===line&&j%6===2){
            const eye=local(x,h+.23,z);
            const block=new T.Raycaster(eye,up,0,1.46).intersectObjects(solids)[0];
            assert.ok(!block,name+' obstruction '+[x,h,z,block?.object.parent.name,block?.distance]);
            const plank=new T.Raycaster(eye,down,0,.45).intersectObject(deck)[0];
            assert.ok(plank,name+' missing floor '+[x,h,z]);
          }
        }
      }
    }
  }
  for(const name of ['Forest trail','Mist walk','Mountain lookout','Lulu lookout']){
    const [x,h,z]=trails[name].at(-1);
    assert.equal(surface(x,z,h),null,'Stop before the end rail on '+name);
  }
  map.falls.update(56,false,true);
  assert.equal(deck.visible,false);
  map.falls.update(56,true,false);
  assert.equal(deck.visible,true);
  console.log('Niagara horseshoe, telescope, trail connections, decking and clearance passed');
  const balcony=[[-160.5,-18.5],[-159.8,-15],[-163.55,-13.45]];
  for(let i=1;i<balcony.length;i++)for(let j=0;j<=60;j++){
    const [x,z]=balcony[i-1].map((v,k)=>v+(balcony[i][k]-v)*j/60);
    assert.equal(surface(x,z,-7.5),-7.5,'Balcony connection at '+[x,z]);
  }
  // Check the stair arch from the approach. Adjacent pieces share edges,
  // but their front faces must not cover each other at the same depth.
  const arch=scene.getObjectByName('Lumi');
  for(let i=0;i<72;i++){
    const a=(i+.37)*Math.PI/72;
    const eye=local(gx-1+1.26*Math.cos(a),guardianRise-1.55+1.26*Math.sin(a),gz-5.6);
    const hits=new T.Raycaster(eye,new T.Vector3(0,0,1),0,.79).intersectObject(arch,true);
    assert.equal(hits.length,1,'Single arch face '+i);
  }

  const objects=['Lumi trail','Lumi stairs','Lumi','Lulu','Niagara gorge'].map(name=>scene.getObjectByName(name));
  const ray=new T.Raycaster();
  ray.far=1.55;
  for(const points of [route,route.slice().reverse()]){
    let y=points[0][1];
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      for(let step=1;step<=48;step++){
        const [x,h,z]=a.map((v,j)=>v+(b[j]-v)*step/48);
        y=x< -158.4?surface(x,z,y):map.ground(...fallsRegion.point(x,z));
        assert.ok(y!==null&&Math.abs(y-h)<.001,'Lumi floor '+[x,h,z,y]);
        if(step%4===0&&points===route){
          ray.set(new T.Vector3(x+fallsRegion.dx,h+.21,z+fallsRegion.dz),new T.Vector3(0,1,0));
          const hit=ray.intersectObjects(objects)[0];
          assert.ok(!hit,'Lumi clearance '+[x,h,z,hit?.object.parent.name,hit?.distance]);
        }
      }
    }
  }
  for(const [name,[x,z,,y]] of Object.entries(destinations))assert.equal(map.falls.surface(x,z,y),y,name);
  assert.equal(surface(gx,gz,1.5+guardianRise),null);
  assert.equal(surface(gx,gz-.1,17.32+guardianRise),null);
  assert.equal(surface(gx,gz+.8,17.32+guardianRise),17.32+guardianRise);
  assert.equal(surface(gx-1.1,gz,17.32+guardianRise),null,'Stop before the tangerine railing');
  assert.equal(surface(-160,-11,-7.5),null);
  assert.equal(map.road(...fallsRegion.point(-158,-18.5),0,-7.5),null);
  console.log('Lumi arch, trail, seven flights, summit landing, clearance and return passed');
}

{
  const {v,advance,reset}=map.helicopter;
  const origin=v.position.clone(),previous=origin.clone(),turn=v.quaternion.clone();
  const skins=v.getObjectsByProperty('name','Cabin shell');
  assert.equal(skins.length,1);
  for(const side of [-1,1]){
    for(const z of [.18,.4,.62]){
      const start=v.localToWorld(new T.Vector3(side*.46,1.67,z));
      const down=new T.Vector3(0,-1,0).applyQuaternion(turn);
      const hit=new T.Raycaster(start,down,0,1.4).intersectObjects(skins)[0];
      assert.ok(hit&&hit.distance>1,'Fuselage clears seat cushion');
    }
  }
  const deck=scene.getObjectByName('Falls heliport');
  assert.equal(map.falls.surface(origin.x,origin.z,pad.y),null,'No walking through fuselage');
  for(let i=0;i<32;i++){
    const x=origin.x-6.48+i*.1;
    assert.equal(map.falls.surface(x,origin.z,pad.y),pad.y,'Boarding path');
    const ray=new T.Raycaster(new T.Vector3(x,pad.y+.23,origin.z),new T.Vector3(0,-1,0),0,.31);
    assert.ok(ray.intersectObject(deck,true).length,'Pad surface');
  }
  for(const fps of [20,60,120]){
    reset();
    previous.copy(origin);
    turn.copy(v.quaternion);
    let lakeReached=false;
    for(let i=0;i<tourSeconds*fps;i++){
      const done=advance(1/fps,fps===20);
      assert.ok(!done||i===tourSeconds*fps-1,'No early landing');
      const {x,y,z}=v.position;
      if(z>fallsRegion.dz+238&&y>lakeLevel+50)lakeReached=true;
      assert.ok(v.position.distanceTo(previous)*fps<15,'Continuous flight');
      assert.ok(v.quaternion.angleTo(turn)*fps<1,'Smooth turn');
      previous.copy(v.position);
      turn.copy(v.quaternion);
      if(i%Math.floor(fps/10))continue;
      assert.ok(y>map.falls.height(x,z,true)+1,'Terrain clearance');
      for(const [u,w] of Object.values(guards))
        assert.ok(Math.hypot(x-fallsRegion.dx-u,z-fallsRegion.dz-w)>18,'Guardian clearance');
      for(let k=0;k<8;k++){
        const tip=new T.Vector3(4.1*Math.sin(k*Math.PI/4),2.89,4.1*Math.cos(k*Math.PI/4)-.14)
          .applyQuaternion(v.quaternion).add(v.position);
        assert.ok(tip.y>map.falls.height(tip.x,tip.z,true)+1,'Rotor clearance');
      }
    }
    assert.ok(lakeReached,'Tour reaches lake before returning');
    assert.ok(advance(1/fps)&&origin.distanceTo(v.position)<.001,'Land on the same pad');
  }
  reset();
  console.log('Niagara helicopter, rotor clearance and landing at 20, 60 and 120 Hz passed');
}

{
  const {quality}=await import('./src/quality.js');
  const auto=quality('Auto','Auto');
  const run=(q,frames,fps)=>{for(let i=0;i<frames;i++)q.sample(1/fps)};
  const paced=quality('Auto','Auto');
  run(paced,84,40);
  assert.deepEqual(paced.current,[1,1],'Upgrade with sustained headroom below 52 fps');
  for(const fps of [30,29.97,31,36,30])run(paced,180,fps);
  assert.deepEqual(paced.current,[1,1],'Hold quality near 30 fps');
  run(paced,90,28);
  assert.deepEqual(paced.current,[0,1],'Sustained missed frame budget');
  const fixed=quality('High','High');
  run(fixed,300,15);
  assert.deepEqual(fixed.current,[2,3]);
  const slow=quality('Auto','Auto');
  run(slow,25,24);
  assert.deepEqual(slow.current,[0,0],'Heavy load drops a step after one second');
  assert.deepEqual(auto.current,[0,1]);
  run(auto,110,60);
  auto.sample(.31);
  run(auto,100,60);
  assert.deepEqual(auto.current,[0,1],'Ignore stalls and restart the two-second window');
  run(auto,24,60);
  assert.deepEqual(auto.current,[1,1]);
  run(auto,45,20);
  assert.deepEqual(auto.current,[0,1]);
  run(auto,420,60);
  assert.deepEqual(auto.current,[0,1],'Failed level blocked for eight seconds');
  run(auto,720,60);
  assert.deepEqual(auto.current,[2,3]);
  for(const [r,s,result] of [['High','Auto',[2,3]],['Auto','Off',[2,0]],['Med','Low',[1,1]]]){
    const q=quality(r,s);
    run(q,900,60);
    assert.deepEqual(q.current,result);
  }
  const {neighbours}=await import('./src/neighbours.js');
  const district=new T.Scene(),{refresh:update,gather,flinch}=neighbours(T,district);
  const eye=new T.Vector3(0,2,10),visitor=new T.Vector3(-12.54,0,-9.35);
  const [pigeons,geese,swimmers,west]=district.children;
  assert.equal(district.getObjectByName('York students'),undefined);
  const boards=[];
  scene.traverse(o=>{if(o.name.endsWith(' seminar whiteboard'))boards.push(o.material.map)});
  assert.equal(new Set(boards).size,6);
  const lecture=scene.getObjectByName('Econometrics seminar');
  map.york.updateView(new T.Vector3(-16,1,21));
  assert.equal(lecture.visible,false);
  map.york.updateView(new T.Vector3(-24.55,3.9,-16));
  assert.equal(lecture.visible,true);
  const m=new T.Matrix4(),position=new T.Vector3();
  // Track all eight York birds through feeding, takeoff and resettling.
  const away=new T.Vector3(0,0,0);
  for(let frame=0;frame<240;frame++){
    update(eye,frame*.1,away);
    let min=Infinity,max=0;
    for(let j=0;j<pigeons.count;j+=12){
      pigeons.getMatrixAt(j,m);
      position.setFromMatrixPosition(m);
      const d=Math.hypot(position.x+16,position.z+8.92);
      min=Math.min(min,d);max=Math.max(max,d);
      assert.ok(d>2.55&&map.ground(position.x,position.z)===0,'York pigeon clears the fountain');
    }
    assert.ok(max-min>1.4,'York birds spread across paving instead of forming a ring');
  }
  let height=0,independentPauses=0;
  const previousGeese=Array.from({length:4},()=>new T.Vector3());
  for(let i=0;i<520;i++){
    update(eye,i*.05,visitor);
    let resting=0;
    for(let j=0;j<4;j++){
      geese.getMatrixAt(j*11,m);
      position.setFromMatrixPosition(m);
      if(position.distanceTo(previousGeese[j])<.0001)resting++;
      previousGeese[j].copy(position);
    }
    if(resting>0&&resting<4)independentPauses++;
    for(const [batch,size] of [[pigeons,12],[geese,11],[swimmers,11],[west,11]]){
      for(let j=0;j<batch.count;j+=size){
        batch.getMatrixAt(j,m);
        position.setFromMatrixPosition(m);
        const {x,y,z}=position;
        if(batch===pigeons)height=Math.max(height,y);
        if(batch===swimmers||batch===west)assert.equal(map.ground(x,z),null);
        else if(y<.4)assert.ok(map.ground(x,z)!=null,batch.name+' at '+[x,z]);
      }
    }
  }
  assert.ok(independentPauses>150,'Geese graze and walk independently');
  assert.ok(height>2.5,'Pigeons take off near visitor');
  pigeons.getMatrixAt(3*12,m);
  assert.ok(position.setFromMatrixPosition(m).x< -18,'Startled York pigeon changes feeding spot');
  const runner=previousGeese[0].clone();
  runner.y=0;
  for(let frame=0;frame<=520;frame++){
    const t=26+frame/30;
    if(frame>12&&frame<=36)runner.x=Math.min(0,runner.x+.16);
    if(frame>36&&frame<=101)runner.z-=.16;
    update(eye,t,frame<240?runner:visitor);
    geese.getMatrixAt(0,m);
    position.setFromMatrixPosition(m);
    if(frame===9)assert.ok(flinch(t)>.8,'Direct contact triggers a nip');
    if(frame===198)assert.ok(position.distanceTo(runner)<.9,'Goose pursues across the plaza');
  }
  assert.ok(position.z>56&&position.x<-2,'Goose returned to grazing');
  const plaza=district.getObjectByName('City Hall pigeons');
  const {x,z}=walkSpawn;
  const spawn=new T.Vector3(x,0,z);
  eye.set(x,2,z+5);
  for(const start of [26,43,101]){
    gather();
    const launches=new Set();
    for(let frame=0;frame<=300;frame++){
      update(eye,start+frame/60,spawn);
      for(let j=0;j<plaza.count;j+=12){
        plaza.getMatrixAt(j,m);
        position.setFromMatrixPosition(m);
        if(position.y<.22)assert.equal(map.ground(position.x,position.z),0,'Pigeon on unobstructed paving');
        if(frame===0)assert.ok(position.distanceTo(spawn)<2);
        if(position.y>2.5)launches.add(j);
        if(frame===300)assert.ok(position.y<.2&&position.distanceTo(spawn)>2,'Pigeon settled away from visitor');
      }
    }
    assert.equal(launches.size,7,'Every City Hall pigeon took off');
  }
  update(new T.Vector3(-164,2,0),107,visitor);
  assert.ok(district.children.every(o=>!o.visible));
  update(eye,108,visitor);
  assert.ok(district.children.every(o=>o.visible));
  console.log('Auto and fixed quality, six York boards, pigeons, geese and distance checks passed');
}

{
  const regional=scene.children.filter(m=>m.isInstancedMesh&&m.boundingBox);
  const counts=regional.map(m=>m.count);
  const signs=[];
  scene.traverse(o=>{if(o.material?.map?.isCanvasTexture&&o.geometry.type==='PlaneGeometry')signs.push(o)});
  assert.ok(signs.length>10);
  map.detail(new T.Vector3(0,220,0));
  const hidden=signs.filter(o=>!o.visible);
  assert.ok(hidden.length>=10,'Distant signs');
  for(const sign of hidden){
    map.detail(sign.getWorldPosition(new T.Vector3()));
    assert.ok(sign.visible,'Sign restoration');
  }
  assert.ok(regional.length>10);
  map.detail(new T.Vector3(0,800,0));
  assert.ok(regional.every(m=>m.count===0));
  for(let i=0;i<regional.length;i++){
    map.detail(regional[i].boundingBox.getCenter(new T.Vector3()));
    assert.equal(regional[i].count,counts[i]);
    assert.ok(regional[i].visible);
  }
  console.log('Regional detail culling and restoration passed');
}

{
  const {vehicle,advance,occupied}=map.traffic;
  const empty=new T.Vector3(999,0,999);
  const angles=new Set();
  let minX=0,maxX=-200;
  for(let i=0;i<3800;i++){
    advance(.05,empty,map.car);
    const {x,y,z}=vehicle.position;
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);
    if(x< -90&&x> -91)angles.add(Math.sign(Math.sin(vehicle.rotation.y)));
    assert.ok(occupied(x,z,.1));
    for(const dx of [-.58,.58])for(const dz of [-1.29,1.29]){
      const corner=new T.Vector3(dx,0,dz).applyQuaternion(vehicle.quaternion);
      const h=map.ground(x+corner.x,z+corner.z);
      assert.ok(h!==null&&Math.abs(h-y-corner.y)<.18,'Shuttle corner '+[x,y,z,dx,dz,h]);
    }
  }
  assert.ok(minX<tunnelEnd-11&&maxX> -38&&angles.size===2);
  const ahead=new T.Vector3(0,0,4).applyQuaternion(vehicle.quaternion).add(vehicle.position);
  for(let i=0;i<100;i++)advance(.05,ahead,map.car);
  assert.ok(!occupied(ahead.x,ahead.z,.25));
  const wait=vehicle.position.clone();
  advance(.05,ahead,map.car);
  assert.ok(wait.distanceTo(vehicle.position)<.002);
  const parked=new T.Object3D();
  parked.position.copy(ahead);
  parked.quaternion.copy(vehicle.quaternion);
  for(let i=0;i<60;i++)advance(.05,empty,parked);
  assert.ok(wait.distanceTo(vehicle.position)<.002,'Wait behind a parked car');
  for(let i=0;i<60;i++)advance(.05,empty,map.car);
  assert.ok(wait.distanceTo(vehicle.position)>2,'Resume after the lane clears');
  console.log('Shuttle lanes, turns, pedestrian and sedan yielding passed');
}
