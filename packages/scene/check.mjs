// Use a local copy of the pinned Three.js module for offline checks.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {world,places} from './src/world.js';
const T=await import(pathToFileURL(process.argv[2]));
globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
const scene=new T.Scene(),map=world(T,scene);
for(const [name,coords] of Object.entries(places)){
  assert.ok(Number.isFinite(map.ground(...coords)),name);
}
for(const room of Object.values(map.rooms)){
  assert.ok(Number.isFinite(map.ground(room.x,room.z)),room.name);
  map.inside(room);
  assert.equal(Object.values(map.rooms).filter(r=>r.g.visible).length,1);
  assert.equal(map.plane.visible,false);
}
map.inside(null);
assert.equal(map.city.cabin.visible,false,'Overview must render the world after a room change');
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
function walkDeck(route,label){
  for(const direction of [1,-1]){
    let last;
    for(let i=0;i<=160;i++){
      const [x,z]=route(direction===1?i/160:1-i/160);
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
        assert.ok(Math.abs(here.y-last.y)<.12,where+' steep step');
        ray.set(last,here.clone().sub(last).normalize());
        const rail=ray.intersectObject(glass)[0];
        assert.ok(!rail||rail.distance>last.distanceTo(here),where+' crosses glass');
      }
      last=here;
    }
  }
}
walkDeck(t=>centre(.001+.998*t),'City Hall ↔ CN Tower');
for(const k of [-1,1]){
  const [x,z]=centre(.5-k*.185);
  walkDeck(t=>[x+(7*k-x)*t*.999,z+(7*k-z)*t*.999],k===1?'Rogers Centre':'York');
}
console.log('Equinox deck, ramps and glass passed in both directions');
let triangles=0;
scene.traverseVisible(m=>{
  if(!m.isInstancedMesh)return;
  assert.ok(m.instanceMatrix.array.every(Number.isFinite));
  triangles+=m.count*(m.geometry.index?.count||m.geometry.attributes.position.count)/3;
});
console.log(triangles,'instanced triangles');
const reached=new Set(['0,0']),queue=[[0,0]];
for(const [x,z] of queue){
  for(const [u,v] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]]){
    const key=u+','+v;
    if(reached.has(key)||Math.abs(u)>168||Math.abs(v)>160)continue;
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
console.log('World, interiors, transit and walking checks passed');

const city={x:-14,z:15.25};
assert.ok(reached.has([city.x*4,city.z*4].join(',')),'City Hall lobby entrance disconnected');
assert.equal(map.ground(-19,15.88),null,'Sign must block walking');
assert.equal(map.ground(...places['City Hall']),.065,'Spawn must be on the ice');
const skaters=scene.getObjectByName('City Hall skaters');
const matrix=new T.Matrix4();
for(const [x,z] of [places['City Hall'],[-16,23.93],[-10.36,21]]){
  for(let i=0;i<=120;i++){
    map.update(i/10,{x,z});
    for(let actor=0;actor<5;actor++){
      skaters.getMatrixAt(actor*skaters.count/5,matrix);
      const torso=new T.Vector3().setFromMatrixPosition(matrix);
      assert.ok(Math.hypot(torso.x-x,torso.z-z)>.53,'Skater blocked stationary visitor');
      assert.ok(Math.abs(torso.x+16)<7&&Math.abs(torso.z-21)<4,'Skater left ice');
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
map.inside(null);
assert.equal(map.city.cabin.visible,false,'Initial orbit must not activate the lift camera');
visitor.set(-14,0,15.25);
ride('Enter');
walkTo(-19.5,6.8);
ride('terrace');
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
