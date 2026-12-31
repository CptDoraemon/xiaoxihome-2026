import {busPose,circuit,route} from './ring.js';
import {serviceDistance,squareStop} from './arterial.js';
import {shoreTraffic} from './south-road.js';
import {cyclist,bikeSpeed,bikeStart} from './cyclist.js';
import {roadVehicle} from './road-vehicles.js';
import {coachBody} from './coach.js';
import {busService,trolleyPose,first,merge} from './bus-service.js';

const {min,max,abs,hypot,sin,cos,sqrt}=Math;
const wrap=d=>(d%circuit+circuit)%circuit;
const junctions=[[-83.44,-8.96],[-83,8],[-81,-27],[-18.76,-45.22],[27.16,-45.22]].map(([x,z])=>{
  const dist=q=>hypot(q.x-x,q.z-z);
  return route.reduce((a,b)=>dist(a)<dist(b)?a:b);
});
const inCircle=d=>wrap(d+26)<36;
const onFeeder=a=>!!a.trolley&&wrap(a.d)>=first&&wrap(a.d)<merge;
const passes=[[merge-11,merge+8],[-26,14],[90,121]];
const relative=(d,origin)=>wrap(d-origin+circuit/2)-circuit/2;

// All road users use the same signed distance along the ring. Across the
// zero point the inbound shortcut is shorter than the outbound roundabout.
function gap(a,b){
  if(a.reverse!==b.reverse||!b.present)return Infinity;
  if(onFeeder(a)!==onFeeder(b))return Infinity;
  const delta=wrap((b.d-a.d)*(a.reverse?-1:1));
  const bend=inCircle(a.d)&&a.reverse?2.9:1.32;
  return delta-(a.half+b.half+.48)*bend;
}

function draw(a){
  if(a.ride){a.ride((bikeStart-a.d)/bikeSpeed);return}
  if(a.service?.active)return; // The passenger cab owns the camera and shell.
  const d=wrap(a.d);
  a.model.visible=a.present=!a.trolley||d>=first||d<=squareStop+.1;
  const p=a.trolley&&d>=first?trolleyPose(d):busPose(d);
  a.model.position.set(p.x,p.y+(a.service ? .13 : .12),p.z);
  a.model.rotation.set(p.pitch,p.yaw,0,'YXZ');
}

export function roadTraffic(kit,body){
  const cars=[5.55,5.75,6,5.65,5.36,5.83].map((cruise,i)=>({
    ...roadVehicle(kit,i),cruise,start:35+(i+1)*(circuit-52)/7
  }));
  const coaches=[true,false].map(loop=>{
    const model=coachBody(kit,loop);
    const bus={model,trolley:!loop,half:2.41,cruise:4.1,start:loop?35:35-49.2};
    bus.service=busService(kit,body,model,loop,(d,reverse)=>{
      // A returning trolley goes out of service before its next departure.
      // Never flip its body straight into the occupied outbound lane.
      bus.reverse=false;
      bus.clock=reverse?first-12:d;
      bus.d=serviceDistance(bus.clock);
      model.visible=bus.present=!reverse;
    });
    return bus;
  });
  const ride=cyclist(kit);
  const rider={ride,model:kit.scene.getObjectByName('Bridge cyclist'),cruise:bikeSpeed,half:.64,start:bikeStart};
  const fleet=[...coaches,...cars,rider];
  const cab=roadVehicle(kit,0).model;
  cab.name='晴川桥出租车';
  const shore=shoreTraffic(kit,cab,body.position);
  let last=0;

  function resetTime(time){
    last=time;
    for(const a of fleet){
      a.reverse=a===rider;
      a.present=true;
      a.speed=a.cruise;
      a.clock=a.start+time*(a.reverse?-bikeSpeed:4.1);
      a.d=a.service?serviceDistance(a.clock):a.clock;
      draw(a);
    }
  }
  // Board into a free space instead of instantiating a coach on top of
  // a vehicle already passing the stop. The route itself stays unchanged.
  function board(service,reduced){
    const a=coaches.find(v=>v.service===service);
    return service.interact(reduced,(stop,reverse)=>{
      a.d=stop;
      a.reverse=reverse;
      a.present=true;
      const free=()=>fleet.every(b=>a===b||!b.present||(gap(a,b)>=0&&gap(b,a)>=0));
      for(let offset=.25;!free()&&offset<circuit/2;offset+=.25){
        a.d=stop+offset;
        if(free())break;
        a.d=stop-offset;
      }
      return a.d;
    });
  }

  // Allow traffic already in a tight turn to clear before letting the
  // long trolley swing across it. Stop lines are outside the shared area.
  function protectTurn(bus,left,right){
    const len=right-left,d=relative(bus.d,left),reverse=bus.reverse;
    if(reverse?d<0||d>len+12:d< -12||d>len)return;
    for(const a of fleet){
      if(a===bus||!a.present)continue;
      if(a.reverse===reverse&&(reverse||left!==merge-11))continue;
      const s=relative(a.d,left);
      if(s< -13||s>len+13)continue;
      const stop=a.reverse?s-len:-s;
      if(stop>=-.001)a.room=min(a.room,max(0,stop));
      else if(s>0&&s<len&&(reverse?d>=len:d<=0))bus.room=min(bus.room,reverse?d-len:-d);
    }
  }

  function step(dt,walking){
    const player=body.position;
    const busy=fleet.some(a=>a.present&&inCircle(a.d));
    const occupied=shore(dt,busy,walking);
    // Read every position before advancing any vehicle. The turn is
    // shared with Qingchuan traffic in both directions, one flow at a time.
    for(const a of fleet){
      let room=Infinity;
      if(a.present){
        for(const b of fleet)if(a!==b)room=min(room,gap(a,b));
        if(occupied)room=min(room,a.reverse?wrap(a.d-8)-1:wrap(-24-a.d)-1);
        if(walking){
          const p=a.model.position,dx=player.x-p.x,dz=player.z-p.z;
          if(abs(player.y-p.y)<1.54&&dx*dx+dz*dz<100){
            const yaw=a.model.rotation.y,d=-dx*sin(yaw)-dz*cos(yaw);
            if(d>0&&abs(dx*cos(yaw)-dz*sin(yaw))<(a.ride ? .64 : 1.11))room=min(room,d-a.half-.87);
          }
          if(!a.reverse&&!onFeeder(a))for(const j of junctions){
            const d=wrap(j.s-a.d);
            if(d<10&&hypot(player.x-j.x,player.z-j.z)<2.6)room=min(room,d-max(3.2,a.half+.95));
          }
        }
      }
      a.room=max(0,room);
    }
    const trolley=coaches[1];
    if(trolley.present){
      protectTurn(trolley,...passes[0]);
      if(trolley.reverse){
        protectTurn(trolley,...passes[1]);
        protectTurn(trolley,...passes[2]);
      }
    }
    for(const a of fleet){
      const limit=min(a.room,sqrt(8*a.room)*dt);
      if(a.service?.active){
        a.service.update(dt,limit);
        if(a.service.active)a.d=a.service.distance;
        continue;
      }
      if(a.service){
        let next=a.clock+dt*a.cruise;
        // Advance the timetable only as far as the queue allows, even
        // on the non-linear acceleration curve out of the stop.
        if(serviceDistance(next)-a.d>limit){
          let lo=a.clock,hi=next;
          for(let i=0;i<7;i++){
            const mid=(lo+hi)/2;
            if(serviceDistance(mid)-a.d>limit)hi=mid;else lo=mid;
          }
          next=lo;
        }
        a.clock=next;
        a.d=serviceDistance(next);
      }else{
        a.clock+=dt*a.cruise;
        const cruise=a.cruise+(a.ride?0:min(1.78,max(0,a.clock-a.d)*.6));
        a.speed=min(cruise,a.speed+dt*5,limit/dt);
        a.d+=dt*a.speed*(a.reverse?-1:1);
      }
    }
  }
  function advance(dt,walking){
    while(dt>0){
      const tick=min(dt,.05);
      step(tick,walking);
      for(const a of fleet)draw(a);
      dt-=tick;
    }
  }
  function seek(time){
    const dt=time-last;
    last=time;
    if(dt<0||dt>.35)resetTime(time);
    else advance(dt,true);
  }
  // Start the live loop by Wusheng Road. The review timeline can still
  // scrub to the original bridge tour using its absolute clock.
  resetTime((461-35)/4.1);
  shore(0);
  return {services:coaches.map(a=>a.service),advance,seek,board,resetTime};
}
