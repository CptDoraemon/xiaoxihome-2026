import assert from 'node:assert/strict';
import {busPose,circuit,vehicle,station,elevation,sea,ridges,halfRoad} from './src/wuhan/ring.js';
import {checkBridgeTraffic} from './wuhan-traffic.mjs';
import {spans} from './src/wuhan/yangtze.js';
import {streets} from './src/wuhan/streets.js';
import {crossings,islands} from './src/wuhan/layout.js';
import {start,finish,sidewalk} from './wuhan-tracks.js';

export function checkCrossing(T,city){
  // Check rendered objects too. Walk collisions omit lamps, roofs and foliage.
  const boxes=[],matrix=new T.Matrix4();
  // Preserve object-space bounds for the narrow phase. Rotating a world
  // AABB back into bus space makes diagonal cables span multiple lanes.
  const instances=new Map(),relative=new T.Matrix4();
  const rider=city.scene.getObjectByName('Bridge cyclist');
  const train=city.scene.getObjectByName('DF4B');
  city.scene.updateMatrixWorld(true);
  const bus=city.scene.getObjectByName('Route 64');
  const trolley=city.scene.getObjectByName('Route 1');
  assert.ok(bus&&trolley);
  function collect(o){
    if(o===train||o===rider||o===trolley||o===bus||o===city.body||o===city.labels||o===city.beacon)return;
    if(o.isMesh){
      const g=o.geometry;
      if(!g.boundingBox)g.computeBoundingBox();
      for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
        if(o.isInstancedMesh){
          o.getMatrixAt(i,matrix);
          matrix.premultiply(o.matrixWorld);
        }else matrix.copy(o.matrixWorld);
        const box=g.boundingBox.clone().applyMatrix4(matrix);
        if(box.max.y<1.45||box.min.y>10)continue;
        if(o.isInstancedMesh)instances.set(box,{geometry:g,transform:matrix.clone()});
        if(o.isInstancedMesh||box.max.y-box.min.y<.1)boxes.push(box);
        else{
          // The terrain and ring each share a single mesh across the city.
          const points=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
          for(let j=0;j<(g.index??g.attributes.position).count;j+=3){
            points.forEach((p,k)=>p.fromBufferAttribute(g.attributes.position,g.index?g.index.getX(j+k):j+k).applyMatrix4(matrix));
            const part=new T.Box3().setFromPoints(points);
            if(part.max.y>=1.45)boxes.push(part);
          }
        }
      }
    }
    o.children.forEach(collect);
  }
  collect(city.scene);
  // Check real clearances in the middle of a truss bay, between piers.
  const track=train.parent;
  track.remove(train);
  const {x,z,yaw,length}=crossings[0];
  assert.equal(spans,9);
  // The first two bays now span the Hanyang shore and road.
  const bay=length/spans,span=bay*2.5;
  const rail=new T.Vector3(x-span*Math.sin(yaw),sea+6.1,z-span*Math.cos(yaw));
  const ray=new T.Raycaster();
  function clearance(origin,dy){
    ray.set(origin,new T.Vector3(0,dy,0));
    return ray.intersectObjects(city.scene.children,true)[0].distance;
  }
  const under=clearance(rail.clone().setY(sea+.01),1);
  const headroom=clearance(rail,1)+clearance(rail,-1);
  assert.ok(under>5.4&&under<5.8&&headroom>2.1&&headroom<2.5);
  // Probe the built bridge in its own frame. Check the pier positions,
  // the open center of every bay and the lower deck between abutments.
  const deck=city.scene.getObjectByName('Yangtze main span');
  assert.ok(deck);
  function cast(u,y,d,dx,dy,dz){
    const origin=new T.Vector3(u,y,-d).applyMatrix4(deck.matrixWorld);
    const direction=new T.Vector3(dx,dy,dz).transformDirection(deck.matrixWorld);
    ray.set(origin,direction);
    return ray.intersectObject(deck,true)[0]?.distance??Infinity;
  }
  for(let i=1;i<spans;i++){
    assert.ok(cast(-6,-6,i*bay,1,0,0)<4,'Missing pier '+i);
  }
  for(let i=0;i<spans;i++){
    // The two shore spans include the towers. Only the interior bays
    // reserve a full-width navigation channel.
    for(const offset of (i===0||i===spans-1)?[0]:[-1.45,0,1.45]){
      const d=(i+.5)*bay+offset;
      for(const h of [-8.6,-6.5,-4]){
        assert.ok(cast(-6,h,d,1,0,0)>12,'Obstructed opening '+i);
      }
    }
  }
  for(const x of [-1,0,1])for(const y of [-2.7,-1.8,-.72]){
    assert.ok(cast(x,y,-.1,0,0,-1)>length,'Blocked rail corridor');
  }
  track.add(train);
  console.log('B1 eight piers, nine clear openings and lower rail corridor passed');
  for(const [i,level] of [[0,4],[2,5]]){
    for(const loop of islands[i].holes){
      const [u,v]=[0,1].map(k=>loop.reduce((a,p)=>a+p[k],0)/loop.length);
      const water=clearance(new T.Vector3(u,sea+10,v),-1);
      assert.ok(Math.abs(10-water-level)<.001,'Inland water elevation');
    }
  }
  for(const [u,v,,,h] of ridges)assert.ok(Math.abs(city.elevation(u,v)+.12-sea-h)<.02);
  // A boulevard transition must not erase the north face of Turtle Hill.
  for(let z=26;z<35;z+=.05){
    assert.ok(Math.abs(elevation(-81.2,z+.05)-elevation(-81.2,z))<.1);
  }
  const grade=(a,b)=>Math.abs(elevation(a.x,a.z)-elevation(b.x,b.z))/Math.hypot(a.x-b.x,a.z-b.z);
  const maxima=[0,0,0];
  for(let s=0;s<circuit;s+=.05){
    for(const offset of [0,-halfRoad,halfRoad,-2.68,2.68]){
      const k=offset===0?0:Math.abs(offset)===halfRoad?1:2;
      maxima[k]=Math.max(maxima[k],grade(station(s,offset),station(s+.05,offset)));
    }
  }
  assert.ok(maxima[0]<.05&&maxima[1]<.08&&maxima[2]<.08,'Ring grades '+maxima);
  for(const {kind,points} of streets){
    if(kind!=='lake'&&kind!=='street')continue;
    for(let i=1;i<points.length;i++){
      const [u,v]=points[i-1],[a,b]=points[i],n=Math.ceil(Math.hypot(a-u,b-v)/.05);
      const at=j=>({x:u+(a-u)*j/n,z:v+(b-v)*j/n});
      for(let j=0;j<n;j++)assert.ok(grade(at(j),at(j+1))<(kind==='lake' ? .05 : .08),kind+' grade');
    }
  }
  console.log('A3 ring grades',maxima.map(v=>(100*v).toFixed(2)), 'rail and water clearance',headroom.toFixed(2),under.toFixed(2));
  const cells=new Map();
  function eachCell(box,visit){
    for(let x=Math.floor(box.min.x/8);x<=Math.floor(box.max.x/8);x++){
      for(let z=Math.floor(box.min.z/8);z<=Math.floor(box.max.z/8);z++)visit(x+','+z);
    }
  }
  for(const b of boxes)eachCell(b,key=>{
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(b);
  });
  // On bends even a bus-aligned box can include empty space beside a
  // long stay. Test the rendered triangles against the entire upper deck.
  const triangle=new T.Triangle();
  function intersectsUpper({geometry,transform}){
    relative.multiplyMatrices(matrix,transform);
    if(!local.copy(geometry.boundingBox).applyMatrix4(relative).intersectsBox(upper))return false;
    const {index,attributes:{position}}=geometry;
    const vertex=(out,i)=>out.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(relative);
    for(let i=0;i<(index??position).count;i+=3){
      vertex(triangle.a,i);
      vertex(triangle.b,i+1);
      vertex(triangle.c,i+2);
      if(upper.intersectsTriangle(triangle))return true;
    }
    return geometry.boundingBox.containsPoint(origin.set(0,0,0).applyMatrix4(relative.invert()));
  }
  const half=new T.Vector3(vehicle.width/2+.04,.68,vehicle.length/2+.06);
  const upper=new T.Box3(half.clone().negate(),half);
  const world=new T.Box3(),local=new T.Box3(),origin=new T.Vector3(),rotation=new T.Euler();
  for(let i=0;i<=Math.ceil(circuit*10);i++){
    const s=i*circuit/Math.ceil(circuit*10);
    const {x,y,z,yaw,pitch}=busPose(s);
    matrix.makeRotationFromEuler(rotation.set(pitch,yaw,0,'YXZ'));
    origin.set(0,vehicle.height-.65,0).applyMatrix4(matrix);
    matrix.setPosition(origin.x+x,origin.y+y+.13,origin.z+z);
    world.copy(upper).applyMatrix4(matrix);
    matrix.invert();
    eachCell(world,key=>{
      for(const b of cells.get(key)??[]){
        if(!world.intersectsBox(b))continue;
        const instance=instances.get(b);
        const hit=instance?intersectsUpper(instance):local.copy(b).applyMatrix4(matrix).intersectsBox(upper);
        assert.ok(!hit,
          'Upper deck obstruction at '+s+' '+JSON.stringify(b));
      }
    });
  }
  const pos=city.body.position,first=sidewalk(start);
  pos.set(first.x,city.elevation(first.x,first.z)+.12,first.z);
  let distance=0;
  for(let s=start;s<finish;s+=.05){
    const {x,z}=sidewalk(Math.min(s+.05,finish));
    const dx=x-pos.x,dz=z-pos.z,y=pos.y;
    distance+=Math.hypot(dx,dz);
    city.move(dx,dz,0,1/60,false);
    assert.ok(Math.hypot(pos.x-x,pos.z-z)<1e-6&&Math.abs(pos.y-y)<.1,'Crossing blocked at '+s);
  }
  checkBridgeTraffic(T,city,train,rider,bus);
  console.log('A2.3 upper deck clear, Wusheng to Yuemachang sidewalk',distance.toFixed(2),'units');
}
