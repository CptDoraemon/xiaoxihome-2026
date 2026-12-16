const {sin,cos,max}=Math;

// Local probes cover the eye and near plane. Instant contraction avoids
// seeing through a wall while turning, even with a long zoom distance.
export function chaseDistance(map,focus,yaw,pitch,distance,enclosed){
  const dx=sin(yaw)*cos(pitch),dz=cos(yaw)*cos(pitch),dy=sin(pitch);
  for(let s=.14;s<distance+.14;s+=.14){
    const x=focus.x+dx*s,y=focus.y+dy*s,z=focus.z+dz*s;
    if(y<-.46||map.cameraBlocked(x,y,z)||enclosed(x,z)||map.york.indoors(x,z)||
      map.obstructed(x,z)||map.tram.occupied(x,z)||map.traffic.occupied(x,z,.16)||
      (map.ground(x,z)??-Infinity)>y-.21)return max(.08,s-.28);
  }
  return distance;
}
