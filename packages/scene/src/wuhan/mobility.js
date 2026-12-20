import {chairlift} from './chairlift.js';
import {shoreTraffic} from './south-road.js';
import {underground} from './underground.js';
import {busService} from './bus-service.js';
import {riverFerry} from './river-ferry.js';
import {cyclist} from './cyclist.js';
import {parking} from './wusheng.js';
import {busPose,circuit,elevation,sea,route} from './ring.js';
import {serviceDistance} from './arterial.js';

const {hypot,sin,cos,PI}=Math;
// Slow at side streets. A car holds short of the junction while a walker
// or cyclist crosses its lane, then recovers its spacing gradually.
function traffic(kit,player){
  const {group,box,cyl}=kit;
  function makeCar(paint,i){
    const car=group(),cab=i===0,three=i===4;
    car.name=['爱丽舍','富康','3 系','307','麻木','桑塔纳'][i];
    const l=three?1.53:2.51;
    box(paint,0,.337,0,1,.36,l,car);
    box(0x284457,0,.685,.07,.87,.365,three?1.14:1.48,car);
    box(three?0x366445:paint,0,.881,.07,.92,.093,three?1.32:1.41,car);
    if(cab){
      box('!#fff6ce',0,1.003,0,.43,.155,.18,car);
      box(0x327aa6,0,.363,-1.26,.39,.112,.02,car);
    }
    if(three){
      box(0x1a2625,0,.51,.84,.82,.18,.18,car);
      box(0xef9a37,.51,.5,.29,.04,.28,.14,car);
    }
    for(const s of [-1,1]){
      box(paint,.442*s,.68,.06,.033,.36,.07,car);
      box('!#ffefbb',s*.34,.39,-l/2,.21,.107,.029,car);
      box('!#fe3920',s*.34,.39,l/2,.18,.1,.033,car);
      for(const d of [-1,1]){
        if(three&&d<0&&s<0)continue;
        cyl(0x202532,three&&d<0?0:s*.45,.188,l*.324*d,.19,.15,.19,car).rotation.z=PI/2;
      }
    }
    return car;
  }
  const fleet=[0x8fcfc7,0x862f40,0x203956,0xdbbd91,0xa53725,0x202831].map(makeCar);
  const cab=makeCar(0x8fcfc7,0);
  cab.name="晴川桥出租车";
  const shore=shoreTraffic(kit,cab,player,[...fleet,kit.scene.getObjectByName("Route 64"),kit.scene.getObjectByName("Route 1")]);
  const tug=group();
  tug.name='港作拖轮';
  box(0x293d52,0,.18,0,1.89,.55,4.2,tug);
  box(0xbb552f,0,.48,0,1.95,.13,4.24,tug);
  box(0xffeacc,0,.896,.25,1.32,.73,1.55,tug);
  box(0x27516a,0,1.14,.25,1.36,.31,1.58,tug);
  box(0xf7deb8,0,1.34,.25,1.54,.12,1.76,tug);
  cyl(0x393e46,0,1.15,1.36,.18,1.34,.18,tug);
  for(const s of [-1,1])for(let i=-1;i<2;i++)kit.part('ring',0x191d23,s,.35,i*1.35,.27,.27,1.9,tug).rotation.y=PI/2;
  const bends=[[-83.44,-8.96],[-83,8],[-81,-27],[-18.76,-45.22],[27.16,-45.22]];
  const junctions=bends.map(([x,z])=>{
    const dist=q=>hypot(q.x-x,q.z-z);
    return route.reduce((a,b)=>dist(a)<dist(b)?a:b);
  });
  const progress=[];
  let last=0;
  kit.animate.push(t=>{
    const dt=t-last;
    last=t;
    shore(dt);
    // Keep a gap through bends and the shared boarding bay. The cars
    // follow the same braking curve as the coach ahead.
    fleet.forEach((car,i)=>{
      const s=35+t*4.1+(i+1)*(circuit-52)/7;
      let at=progress[i]??s;
      if(dt<0||dt>.35)at=s;
      else{
        let speed=4.1+Math.min(1.8,(s-at)*.6);
        for(const j of junctions){
          const gap=(j.s-at%circuit+circuit)%circuit;
          if(gap>9)continue;
          if(hypot(player.x-j.x,player.z-j.z)<2.6)speed=Math.min(speed,Math.max(0,gap-3.2)*2);
          else speed=Math.min(speed,2.9+.29*Math.abs(gap-3));
        }
        at=Math.min(s,at+dt*speed);
      }
      progress[i]=at;
      const {x,y,z,yaw,pitch}=busPose(serviceDistance(at));
      car.position.set(x,y+.12,z);
      car.rotation.set(pitch,yaw,0,'YXZ');
    });
    const a=t*.057;
    tug.position.set(39+13*sin(a),sea,8-7*sin(a)+2*cos(a));
    tug.rotation.y=Math.atan2(-13*cos(a),7*cos(a)+2*sin(a));
  });
}

export function mobility(kit,avatar,walls){
  traffic(kit,avatar.body.position);
  const {body,legs,arms}=avatar,p=body.position;
  const subway=underground(kit,body);
  const lift=chairlift(kit,avatar,walls);
  const services=[lift,subway,riverFerry(kit,body),busService(kit,body),busService(kit,body,true)];
  const current=()=>services.find(s=>s.active);
  const racks=[[-71.4,15.18],[-7.3,-28.63],[41.68,54.09]];
  parking(kit,kit.group(-7.3,.02,-28.63),'中学');
  const bike=cyclist(kit,true);
  bike.rotation.y=PI;
  bike.position.set(0,0,.135);
  body.add(bike);
  let mounted=false,phase=0;
  function reset(){
    services.forEach(s=>s.reset());
    mounted=bike.visible=false;
    avatar.reset();
  }
  reset();
  function action(){
    if(mounted)return '停车';
    const service=current()||services.find(s=>s.action());
    if(service)return service.action();
    return racks.some(([x,z])=>hypot(x-p.x,z-p.z)<2.6&&Math.abs(p.y-elevation(x,z))<1)?'骑山地车':'';
  }
  function pose(distance,reduced){
    if(!mounted)return;
    if(!reduced)phase+=distance*4;
    legs[0].hip.parent.position.y=.212;
    for(const {hip,knee,ankle,s} of legs){
      hip.rotation.x=-.97+s*.47*cos(phase);
      knee.rotation.x=1.23-s*.54*cos(phase);
      ankle.rotation.x=-hip.rotation.x-knee.rotation.x;
    }
    for(const {arm,elbow} of arms){arm.rotation.x=-.85;elbow.rotation.x=-.32}
  }
  return {subway,lift,reset,action,pose,racks,get mounted(){return mounted},
    get locked(){return !!current()},
    update(dt,reduced,walk=true){for(const service of services)service.update(walk||service===lift?dt:0,reduced)},
    switchView(){current()?.switchView?.()},
    frame(camera){current()?.frame(camera)},
    interact(reduced=false){
      if(mounted)return reset();
      const service=current()||services.find(s=>s.action());
      if(service)return service===lift?lift.interact(reduced):service.interact();
      if(action())mounted=bike.visible=true;
    },
    hint:()=>mounted?'山地车 · 随时停车':current()?.hint()||services.find(s=>s.action())?.hint()||''};
}
