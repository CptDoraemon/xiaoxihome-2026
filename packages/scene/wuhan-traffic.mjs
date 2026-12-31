import assert from 'node:assert/strict';
import {carCount,spacing,trainPeriod} from './src/wuhan/passenger-train.js';
import {halfRoad} from './src/wuhan/ring.js';
import {crossings} from './src/wuhan/layout.js';
import {trolleyPose,merge} from './src/wuhan/bus-service.js';

export function checkWuhanTraffic(T,city){
  const {scene,travel,body}=city;
  const riders=['Route 64','Route 1','爱丽舍','富康','3 系','307','麻木','桑塔纳','晴川桥出租车','Bridge cyclist'];
  const fleet=riders.map((name,i)=>({
    model:scene.getObjectByName(name),
    l:i<2?2.4:i===6?.95:i===9?.64:1.37,
    w:i<2?.74:i===6?.5:i===9?.24:.58
  }));
  const angles=new T.Euler();
  function sample(){
    for(const a of fleet){
      const yaw=angles.setFromQuaternion(a.model.quaternion,'YXZ').y;
      a.c=Math.cos(yaw);a.s=Math.sin(yaw);
    }
    // Separating axes of both vehicles, including during a turn. The
    // lower road passes under the bridge, so reject different levels.
    for(const [i,a] of fleet.entries())for(let j=0;j<i;j++){
      const b=fleet[j],p=a.model.position,q=b.model.position;
      if(!a.model.visible||!b.model.visible||p.distanceToSquared(q)>27||Math.abs(p.y-q.y)>1.6)continue;
      const dx=p.x-q.x,dz=p.z-q.z;
      const cos=Math.abs(a.c*b.c+a.s*b.s),sin=Math.abs(a.c*b.s-a.s*b.c);
      const apart=(u,v)=>Math.abs(dx*u.c-dz*u.s)>u.w+v.w*cos+v.l*sin||
        Math.abs(dx*u.s+dz*u.c)>u.l+v.l*cos+v.w*sin;
      assert.ok(apart(a,b)||apart(b,a),a.model.name+' overlaps '+b.model.name+' at '+p.toArray());
    }
  }
  for(const reverse of [true,false]){
    let last=trolleyPose(merge-10,reverse);
    for(let s=merge-9.95;s<merge+2;s+=.05){
      const p=trolleyPose(s,reverse);
      assert.ok(Math.hypot(p.x-last.x,p.z-last.z)<.105,'Continuous trolley merge');
      last=p;
    }
  }
  travel.reset();
  city.traffic(0);
  for(let i=0;i<4200;i++){
    travel.update(.05,false,false);
    sample();
    const {x,z}=fleet[8].model.position;
    assert.ok(x< -65.3||x> -52.3||z<10.2||z>24,'Taxi clear of Carrefour plinth');
  }
  body.position.set(25.75,city.elevation(25.75,43.63)+.12,43.63);
  travel.interact();
  travel.switchView();
  for(let i=0;i<2300&&travel.locked;i++){
    travel.update(.05,false);
    sample();
  }
  assert.ok(!travel.locked&&body.position.x===-23.8,'Return trolley exited the shared bends');
  const water=scene.children.find(o=>o.userData.horizon&&o.material.uniforms===city.water);
  const pos=water.geometry.attributes.position,levels=new Set();
  for(let i=0;i<pos.count;i++){
    assert.equal(pos.getZ(i),0);
    if(Math.abs(pos.getX(i))<=160)levels.add(pos.getX(i));
  }
  assert.ok(levels.size>=33,'Short, coplanar water triangles at the banks');
  console.log('Wuhan traffic spacing, taxi clearance, trolley return and river grid passed');
}

export function checkBridgeTraffic(T,city,train,rider,bus){
  const deck=train.parent,{length}=crossings[0];
  const local=p=>deck.worldToLocal(p.clone());
  const world=(x,y,d)=>deck.localToWorld(new T.Vector3(x,y,-d));
  const spans=new Set();
  assert.equal(train.children.length,carCount);
  // Measure the model components in car space, including vents, wheels
  // and side steps, against the static lower corridor tested separately.
  for(const car of train.children){
    const box=new T.Box3(),matrix=new T.Matrix4();
    for(const part of car.children){
      if(!part.isInstancedMesh)continue;
      part.geometry.computeBoundingBox();
      for(let i=0;i<part.count;i++){
        part.getMatrixAt(i,matrix);
        box.union(part.geometry.boundingBox.clone().applyMatrix4(matrix));
      }
    }
    assert.ok(Math.abs(box.min.y)<.002,'Wheels must sit on rail heads');
    assert.ok(box.max.y+train.position.y<-.72&&box.min.x>-1&&box.max.x<1);
    assert.ok(Math.abs(box.min.z+spacing/2)<.001&&Math.abs(box.max.z-spacing/2)<.001,'Couplers must meet');
  }
  let passing=false;
  for(let i=0;i<=Math.ceil(trainPeriod(length)*30);i++){
    city.traffic(i/30);
    for(const [j,car] of train.children.entries()){
      if(Math.abs(car.position.z+length/2)<.15&&car.visible)spans.add(j);
      if(!car.visible)assert.ok(car.position.z>spacing/2||car.position.z< -length-spacing/2);
    }
    const bike=local(rider.position),coach=local(bus.position);
    if(Math.abs(coach.z-bike.z)<2&&bike.z< -3&&bike.z>3-length){
      passing=true;
      assert.ok(bike.x-.24> -halfRoad&&coach.x+.72<halfRoad);
      assert.ok(coach.x-bike.x>1.02,'Bus and handlebars overlap');
    }
  }
  assert.equal(spans.size,carCount);
  assert.ok(passing);
  city.update(0,true,'Day',false);
  const moving=[bus,rider,...train.children],rest=moving.map(o=>o.position.clone());
  city.update(.5,true,'Day',true);
  moving.forEach((o,i)=>assert.ok(rest[i].equals(o.position),'Motion while reduced'));
  city.spawn(city.bridge);
  const p=city.body.position;
  assert.ok(local(p).x>halfRoad+.24);
  for(let i=0;i<24;i++)city.move(-.05*Math.cos(deck.rotation.y),.05*Math.sin(deck.rotation.y),0,1/60,false);
  assert.ok(local(p).x>=halfRoad+.239,'Player crossed curb rail');
  const lamps=deck.getObjectByName('Yangtze streetlights');
  const hidden=()=>lamps.children.some(o=>o.instanceMatrix.array.some((v,i)=>i%16===13&&v===-50));
  const camera=new T.PerspectiveCamera();
  for(const side of [-1,1])for(let i=3;i<36;i+=6){
    const d=length*i/36,focus=world(side*2.68,1.1,d),eye=world(side*5,2.1,d);
    camera.position.copy(eye);
    city.frame(camera,focus,true);
    assert.ok(camera.position.distanceTo(eye)<.001&&hidden(),'Pole obscured the player');
    city.frame(camera,focus,false);
    assert.ok(!hidden(),'Hidden pole did not return');
  }
  console.log('B2 five-car passage, rail contact, passing rider, sidewalk, 12 lamp views and reduced motion passed');
}
