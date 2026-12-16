import {fallsRegion,tunnelEnd} from './regions.js';
import {steel,cream} from './palette.js';

const {sin,cos,PI,abs,hypot}=Math;

// A compact park shuttle follows both lanes. Sample by arc length so it
// does not accelerate in the glass bends. Turn before the pedestrian crossing.
export function shuttle({T,group,box,cyl},section){
  const points=[],steps=(-39-tunnelEnd)*4;
  for(let i=0;i<=steps;i++)points.push(new T.Vector3(...section(-39-i/4).point(.78)));
  for(const [x,z] of [[-142,-19.91],[-145,-20.24],[-148,-20.29],[-150,-20.26],[-151.9,-19.71],[-152.65,-17.95],
    [-151,-15.85],[-148,-15.14],[-145,-15.78],[-142,-16.85]])points.push(new T.Vector3(x+fallsRegion.dx,-7.5,z+fallsRegion.dz));
  for(let i=steps;i>=0;i--)points.push(new T.Vector3(...section(-39-i/4).point(3.65)));
  for(let j=1;j<16;j++){
    const a=j*PI/16;
    points.push(new T.Vector3(-39+1.435*sin(a),0,16.715+1.435*cos(a)));
  }
  const path=new T.CatmullRomCurve3(points,true);
  path.arcLengthDivisions=steps*6;
  const length=path.getLength(),vehicle=group();
  vehicle.name='Niagara park shuttle';
  vehicle.scale.x=.84;
  const paint=0x1b9986;
  box(paint,0,.49,0,1.33,.52,2.58,vehicle);
  box(0x233d53,0,.976,0,1.24,.58,2.29,vehicle);
  box(cream,0,1.29,0,1.34,.13,2.45,vehicle);
  box(steel,0,.32,1.29,1.29,.14,.09,vehicle);
  for(const k of [-1,1]){
    box(cream,.669*k,.57,0,.032,.15,2.54,vehicle);
    box('!#fff4bc',k*.48,.52,1.3,.28,.12,.05,vehicle);
    box('!#ff3333',k*.5,.51,-1.3,.19,.23,.06,vehicle);
    for(const z of [-1.14,-.48,.51,1.14])box(paint,k*.611,.97,z,.082,.55,.065,vehicle);
    for(const z of [-.81,.81]){
      cyl(steel,k*.624,.245,z,.244,.16,.244,vehicle).rotation.z=PI/2;
      cyl(cream,k*.714,.245,z,.13,.025,.13,vehicle).rotation.z=PI/2;
    }
  }
  let distance=0,speed=0;
  const probe=new T.Vector3(),dir=new T.Vector3();
  const sample=(d,out)=>path.getPointAt((d%length)/length,out);
  function occupied(x,z,r){
    const a=x-vehicle.position.x,b=z-vehicle.position.z;
    return abs(a*dir.x+b*dir.z)<1.34+r&&abs(a*dir.z-b*dir.x)<.71+r;
  }
  function advance(dt,p,car){
    let limit=distance<4||distance>length-6||abs(vehicle.position.x+148-fallsRegion.dx)<9?2.15:6.4;
    // Check a row of discs along the sedan so adjacent lanes can pass.
    const u=sin(car.rotation.y),v=cos(car.rotation.y);
    const {x:cx,z:cz}=vehicle.position;
    const nearby=hypot(cx-car.position.x,cz-car.position.z)<13||hypot(cx-p.x,cz-p.z)<11;
    for(let d=0;nearby&&d<9;d+=.4){
      sample(distance+d,probe);
      const x=probe.x-car.position.x,z=probe.z-car.position.z;
      const along=Math.max(-1,Math.min(1,x*u+z*v));
      if(hypot(x-along*u,z-along*v)<1.96||hypot(probe.x-p.x,probe.z-p.z)<1.27){
        limit=Math.min(limit,Math.max(0,(d-2.1)*1.55));
        break;
      }
    }
    speed=Math.min(limit,speed+dt*2.2);
    distance=(distance+speed*dt)%length;
    place();
  }
  function place(){
    sample(distance,vehicle.position);
    sample(distance+.1,dir).sub(vehicle.position).normalize();
    vehicle.rotation.set(-Math.asin(dir.y),Math.atan2(dir.x,dir.z),0,'YXZ');
  }
  place();
  return {vehicle,advance,occupied};
}
