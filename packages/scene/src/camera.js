import {insideCar} from './driving.js';
const {sin,cos,max}=Math;

// Local probes cover the eye and near plane. Instant contraction avoids
// seeing through a wall while turning, even with a long zoom distance.
export function chaseDistance(map,focus,yaw,pitch,distance,enclosed,boat=false){
  const dx=sin(yaw)*cos(pitch),dz=cos(yaw)*cos(pitch),dy=sin(pitch);
  for(let s=.14;s<distance+.14;s+=.14){
    const x=focus.x+dx*s,y=focus.y+dy*s,z=focus.z+dz*s;
    if(boat&&map.tram.spans(x,z)&&map.tram.underpass(x,z)&&
       y>-.46&&y<map.tram.level(x,z)-.59)continue;
    const parked=map.car&&y<map.car.position.y+1.48&&insideCar(map.car,x,z)&&
      !insideCar(map.car,focus.x,focus.z);
    if(y<-.46||parked||map.cameraBlocked(x,y,z)||enclosed(x,z)||map.york.indoors(x,z)||
      map.obstructed(x,z,y)||map.tram.occupied(x,z)||map.traffic.occupied(x,z,.16)||
      (map.ground(x,z)??-Infinity)>y-.21)return max(.08,s-.28);
  }
  return distance;
}
