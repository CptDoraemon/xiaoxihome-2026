const {sin,cos,abs,sign,min,max,exp}=Math;
const axis=n=>min(1,max(-1,n));

// A stopped boat outside walking range can always return to its berth.
// Keep the search side-first, clear of the bow, stern and passing transit.
export function vehicleExit(map,ride,speed){
  if(abs(speed)>(ride.boat?.8:.6))return null;
  const {position:p,rotation}=ride.v;
  for(const offset of [0,1,-1,2,-2,3,-3]){
    for(const side of [-1,1]){
      const a=rotation.y+side*Math.PI/2+offset*Math.PI/8;
      const r=abs(offset)>1?2.5:2.1;
      const x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r,h=map.ground(x,z);
      if(h===null||abs(h-p.y)>(ride.boat?1.2:.65)||map.tram.occupied(x,z)||
        map.traffic.occupied(x,z,.25)||map.ferry.aboard({x,z})||map.york.indoors(x,z))continue;
      return {point:[x,h,z]};
    }
  }
  return ride.boat?{returnToMarina:true}:null;
}

// Bound the distance between clearance samples, even on slow frames.
export function driveStep(map,{v,boat},speed,dt,{throttle,steer,brake}){
  const steps=Math.ceil(dt*60);
  if(!steps)return speed;
  const step=dt/steps,{position,rotation}=v;
  for(let i=0;i<steps;i++){
    if(brake)speed=sign(speed)*max(0,abs(speed)-18*step);
    else{
      speed=(speed+axis(throttle)*8*step)*exp(-step*(throttle?.35:2));
      speed=max(-5,min(boat?14:13,speed));
    }
    if((brake||!throttle)&&abs(speed)<.01)return 0;
    const yaw=rotation.y+axis(steer)*2*step*axis(speed/3);
    const x=position.x+sin(yaw)*speed*step,z=position.z+cos(yaw)*speed*step;
    if(boat){
      if(!map.navigable(x,z,yaw))return 0;
      position.set(x,position.y,z);
    }else{
      const h=map.road(x,z,yaw,position.y);
      if(h===null||map.tram.conflicts(x,z,yaw))return 0;
      for(let j=-1;j<=1;j++)if(map.traffic.occupied(x+j*sin(yaw),z+j*cos(yaw),.94))return 0;
      position.set(x,h,z);
      const grade=end=>x<-40?map.west.section(x+sin(yaw)*end).y:map.tram.level(x+sin(yaw)*end,z+cos(yaw)*end);
      rotation.order='YXZ';
      rotation.x=x<-40||map.tram.onTrack(x,z)?Math.atan2(grade(-1.3)-grade(1.3),2.6):0;
    }
    rotation.y=yaw;
  }
  return speed;
}
