import {deflect} from './contact.js';
const {sin,cos,abs,sign,min,max,exp}=Math;
const axis=n=>min(1,max(-1,n));

export const carScale=.9;
export const carHalfWidth=.8*carScale,carHalfLength=1.52*carScale;

// The sedan can be parked away from York. Share this moving footprint
// across walking, disembarkation and camera probes.
export function insideCar(car,x,z,padding=.2){
  const dx=x-car.position.x,dz=z-car.position.z,a=car.rotation.y;
  return abs(dx*cos(a)-dz*sin(a))<carHalfWidth+padding&&abs(dx*sin(a)+dz*cos(a))<carHalfLength+padding;
}

export function parkedArrival(map,p){
  const {x,y,z}=p;
  if(abs(y-map.car.position.y)>1.5||!insideCar(map.car,x,z))return;
  for(let radius=.25;radius<=4;radius+=.25){
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,u=x+radius*cos(a),v=z+radius*sin(a);
      if(insideCar(map.car,u,v)||map.tram.occupied(u,v)||map.traffic.occupied(u,v,.25))continue;
      const h=map.ground(u,v);
      if(h!==null&&abs(y-h)<.5){p.set(u,h,v);return}
    }
  }
}

// The map compresses the York to Niagara trip to about 550 world units.
// Keep the simulated 570 km full range and price the trip at ~138 km.
export const fullRange=570;
export function battery(chargers){
  let range=fullRange,station=null;
  return {
    get range(){return range},
    get percent(){return Math.floor(100*range/fullRange)},
    get station(){return station},
    get charging(){return !!station&&range<fullRange},
    update(p,metres,dt){
      range=max(0,range-metres*.25);
      station=metres<1e-6?chargers.find(([x,z])=>Math.hypot(p.x-x,p.z-z)<3.1):null;
      if(station)range=min(fullRange,range+dt*(range<285?24:range<456?12:1));
    }
  };
}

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
      if(insideCar(map.car,x,z)||h===null||abs(h-p.y)>(ride.boat?1.2:.65)||map.tram.occupied(x,z)||
        map.traffic.occupied(x,z,.25)||map.ferry.aboard({x,z})||map.york.indoors(x,z))continue;
      return {point:[x,h,z]};
    }
  }
  return ride.boat?{returnToMarina:true}:null;
}

// Static contact can redirect motion. Transit still has priority and
// blocks every candidate, including the swept ends of a turning vehicle.
function traffic(map,x,z,yaw){
  if(map.tram.conflicts(x,z,yaw))return true;
  for(let i=-1;i<=1;i++)if(map.traffic.occupied(x+i*sin(yaw),z+i*cos(yaw),.94))return true;
  return false;
}

const steeringAssist=new WeakMap();
export function driveStep(map,{v,boat},speed,dt,{throttle,steer,brake,limit=Infinity}){
  const steps=Math.ceil(dt*60);
  if(!steps)return speed;
  const step=dt/steps,{position,rotation}=v;
  if(!steeringAssist.has(v))steeringAssist.set(v,{side:0,clear:0});
  const assist=steeringAssist.get(v);
  if(!speed||!throttle||brake)assist.side=0;
  function floor(x,z,yaw){
    if(boat)return map.navigable(x,z,yaw)?position.y:null;
    return map.road(x,z,yaw,position.y);
  }
  function commit(x,z,yaw,h){
    position.set(x,h,z);
    if(!boat){
      const grade=end=>x<-40?map.west.section(x+sin(yaw)*end).y:map.tram.level(x+sin(yaw)*end,z+cos(yaw)*end);
      rotation.order='YXZ';
      rotation.x=x<-40||map.tram.onTrack(x,z)?Math.atan2(grade(-1.3)-grade(1.3),2.6):0;
    }
    rotation.y=yaw;
  }
  function attempt(x,z,yaw){
    const h=floor(x,z,yaw);
    if(h===null||!boat&&traffic(map,x,z,yaw))return false;
    commit(x,z,yaw,h);
    return true;
  }
  for(let i=0;i<steps;i++){
    if(brake)speed=sign(speed)*max(0,abs(speed)-18*step);
    else{
      speed=(speed+axis(throttle)*8*step)*exp(-step*(throttle?.35:2));
      speed=max(-5,min(boat?14:13,speed));
    }
    speed=min(limit,max(-limit,speed));
    if((brake||!throttle)&&abs(speed)<.01)return 0;
    const yaw=rotation.y+axis(steer)*2*step*axis(speed/3);
    const x=position.x+sin(yaw)*speed*step,z=position.z+cos(yaw)*speed*step;
    if(!boat&&traffic(map,x,z,yaw))return 0;
    const h=floor(x,z,yaw);
    if(h!==null){
      commit(x,z,yaw,h);
      assist.clear+=abs(speed)*step;
      if(assist.clear>.75)assist.side=0;
      continue;
    }
    if(brake||!throttle||throttle*speed<=0)return 0;

    // Preserve forward travel when only the attempted turn was blocked.
    const a=rotation.y,dir=sign(speed);
    if(steer&&attempt(position.x+sin(a)*speed*step,position.z+cos(a)*speed*step,a))continue;
    const preferred=sign(steer)*dir||assist.side||1;
    const rate=min(boat?1.6:1.85,abs(speed)*.8)*step;
    const course=a+(dir<0?Math.PI:0);
    // Find an open path for the current footprint before rotating into
    // it. Otherwise the outside corners can trade places every frame.
    function slide(dx,dz,turn,side){
      const along=max(0,cos(turn));
      const reduced=dir*min(abs(speed),3+7*along);
      const travel=abs(reduced)*step*max(.32,along);
      const u=position.x+dx*travel,w=position.z+dz*travel;
      const ground=floor(u,w,a);
      if(ground===null)return false;
      const next=a+side*rate;
      // A square hit needs room for the outside corner to swing clear.
      const back=dir*rate*1.1;
      if(!attempt(u,w,next)&&!attempt(u-sin(a)*back,w-cos(a)*back,next)){
        if(!boat&&traffic(map,u,w,a))return false;
        commit(u,w,a,ground);
      }
      speed=reduced;
      return true;
    }
    const side=deflect(course,preferred,slide,!!assist.side);
    if(!side)return 0;
    assist.side=side;assist.clear=0;
  }
  return speed;
}
