import assert from 'node:assert/strict';
import {carCount,spacing,trainPeriod} from './src/wuhan/passenger-train.js';
import {halfRoad} from './src/wuhan/ring.js';
import {crossings} from './src/wuhan/layout.js';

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
