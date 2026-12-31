import {chairlift} from './chairlift.js';
import {roadTraffic} from './traffic.js';
import {underground} from './underground.js';
import {riverFerry} from './river-ferry.js';
import {cyclist} from './cyclist.js';
import {parking} from './wusheng.js';
import {elevation,sea} from './ring.js';

const {hypot,sin,cos,PI}=Math;
function tugboat(kit){
  const {group,box,cyl}=kit;
  const tug=group();
  tug.name='港作拖轮';
  box(0x293d52,0,.18,0,1.89,.55,4.2,tug);
  box(0xbb552f,0,.48,0,1.95,.13,4.24,tug);
  box(0xffeacc,0,.896,.25,1.32,.73,1.55,tug);
  box(0x27516a,0,1.14,.25,1.36,.31,1.58,tug);
  box(0xf7deb8,0,1.34,.25,1.54,.12,1.76,tug);
  cyl(0x393e46,0,1.15,1.36,.18,1.34,.18,tug);
  for(const s of [-1,1])for(let i=-1;i<2;i++)kit.part('ring',0x191d23,s,.35,i*1.35,.27,.27,1.9,tug).rotation.y=PI/2;
  kit.animate.push(t=>{
    const a=t*.057;
    tug.position.set(39+13*sin(a),sea,8-7*sin(a)+2*cos(a));
    tug.rotation.y=Math.atan2(-13*cos(a),7*cos(a)+2*sin(a));
  });
}

export function mobility(kit,avatar,walls,wheel){
  tugboat(kit);
  const roads=roadTraffic(kit,avatar.body);
  const {body,legs,arms}=avatar,p=body.position;
  const subway=underground(kit,body);
  const lift=chairlift(kit,avatar,walls);
  const other=[wheel,lift,subway,riverFerry(kit,body)];
  const services=[...other,...roads.services];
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
    traffic:roads.seek,resetTraffic:roads.resetTime,
    update(dt,reduced,walk=true){
      for(const service of other)service.update(walk||service===lift||service===wheel?dt:0,reduced);
      if(!reduced||roads.services.some(s=>s.active))roads.advance(dt,walk&&!current());
    },
    switchView(){current()?.switchView?.()},
    frame(camera){current()?.frame(camera)},
    interact(reduced=false){
      if(mounted)return reset();
      const service=current()||services.find(s=>s.action());
      if(roads.services.includes(service))return roads.board(service,reduced);
      if(service)return service.interact(reduced);
      if(action())mounted=bike.visible=true;
    },
    hint:()=>mounted?'山地车 · 随时停车':current()?.hint()||services.find(s=>s.action())?.hint()||''};
}
