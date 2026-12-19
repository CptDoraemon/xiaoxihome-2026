import assert from 'node:assert/strict';
import {busPose,circuit,vehicle} from './src/wuhan/ring.js';
import {start,finish,sidewalk} from './wuhan-tracks.js';

export function checkCrossing(T,city){
  // Check rendered objects too. Walk collisions omit lamps, roofs and foliage.
  const boxes=[],matrix=new T.Matrix4();
  city.scene.updateMatrixWorld(true);
  const bus=city.scene.getObjectByName('Route 64');
  assert.ok(bus);
  function collect(o){
    if(o===bus||o===city.body||o===city.labels||o===city.beacon)return;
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
        assert.ok(!local.copy(b).applyMatrix4(matrix).intersectsBox(upper),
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
  console.log('A2.3 upper deck clear, Wusheng to Yuemachang sidewalk',distance.toFixed(2),'units');
}
