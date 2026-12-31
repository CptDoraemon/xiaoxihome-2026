import {passengerCab} from './coach.js';
import {shelters} from './streets.js';
import {returnLane,circuit,elevation,busPose} from './ring.js';
import {squareStop} from './arterial.js';

const {cos,sin,hypot,abs}=Math;
export const merge=444.8;
const turn=438.5;
export const first=383.5;
const trolleyStops=[
  [3,first,-23.8,-7.52],[0,461,-78.4,9.12],[5,circuit+squareStop,25.75,43.63]
];
// The trolley shares the narrow local street in both directions. Each
// turn is tangent to its own lane on the ring, including the return trip.
function trolleyPoint(d,reverse){
  const ring=s=>reverse?returnLane(s,-.98):busPose(s);
  if(d>=merge)return ring(d);
  const z=reverse?-8.93:-9.39;
  if(d<=turn)return {x:-23.8-(d-first),z};
  const p=ring(merge),q=ring(merge+.1),t=(d-turn)/(merge-turn),u=1-t;
  const curve=(a,b,c,h)=>a*u**3+3*b*u*u*t+3*c*u*t*t+h*t**3;
  return {x:curve(-78.8,-81.16,p.x-15*(q.x-p.x),p.x),z:curve(z,z,p.z-15*(q.z-p.z),p.z)};
}
export function trolleyPose(d,reverse=false){
  if(!reverse&&d>=merge)return busPose(d);
  const {x,z}=trolleyPoint(d,reverse),reach=reverse?-.86:.86;
  const a=trolleyPoint(d-reach,reverse),b=trolleyPoint(d+reach,reverse);
  const dx=b.x-a.x,dz=b.z-a.z;
  const h=elevation(a.x,a.z),k=elevation(b.x,b.z);
  return {x,z,y:(h+k)/2,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(k-h,hypot(dx,dz))};
}
function wires(kit){
  const root=kit.group();
  root.name='电车接触网';
  for(const side of [-1,1]){
    let prev;
    for(let d=first-3;d<=trolleyStops[2][1]+2;d+=.78){
      const {x,z,y,yaw}=trolleyPose(d);
      const pt=[x+side*.289*cos(yaw),y+3.42,z-side*.289*sin(yaw)];
      if(prev)kit.rod(0x34383a,prev,pt,.013,root);
      prev=pt;
    }
  }
}
export function busService(kit,body,coach,loop,resume){
  const bays=loop?[[0,461,-77.2,9.12],[5,circuit+squareStop,28.34,44.56],[6,circuit+169.48,63,23]]:trolleyStops;
  if(!loop)wires(kit);
  const p=body.position;
  const cab=passengerCab(kit,loop);
  const views=loop?['二楼前排','车外','一楼过道','二楼过道']:['前窗','车外','车厢过道'];
  let start=0,target=0;
  let active=false,index=0,reverse=false,requested=false,view=0,d=0,dwell=0;
  const bay=()=>bays.findIndex(([i])=>{
    if((i===0||i===5)&&loop!==(p.x>shelters[i].at[0]))return false;
    const {at:[x,z]}=shelters[i];
    return hypot(p.x-x,p.z-z)<2.78&&Math.abs(p.y-elevation(x,z))<1.4;
  });
  const name=i=>shelters[bays[i][0]].name;
  function reset(){
    if(active)resume(d,reverse);
    cab.visible=active=requested=false;
    dwell=view=0;
  }
  function leave(i){
    const [,,x,z]=bays[i];
    reset();
    p.set(x,elevation(x,z)+.12,z);
    return bays[i][0]===5?-.77:0;
  }
  function advance(){
    index=(index+(reverse?-1:1)+bays.length)%bays.length;
    target=bays[index][1];
    if(loop&&target<d)target+=circuit;
  }
  function update(dt,clearance=Infinity){
    if(!active)return;
    if(dwell>0)dwell=Math.max(0,dwell-dt);
    else{
      const left=abs(target-d);
      const step=Math.min(left,clearance,dt*Math.min(5.8,Math.sqrt(6*left)+.25));
      d+=step*(reverse?-1:1);
      if(step===left){
        if(requested||(loop?index===start:index===0||index===2)){leave(index);return}
        advance();
        dwell=2;
      }
    }
    const {x,y,z,yaw,pitch}=loop?busPose(d):trolleyPose(d,reverse);
    p.set(x,y+.13,z);
    cab.position.copy(p);
    cab.rotation.set(pitch,yaw,0,'YXZ');
    coach.position.copy(cab.position);
    coach.quaternion.copy(cab.quaternion);
    coach.visible=view===1;
    cab.visible=view!==1;
  }
  function hint(){
    if(!active){
      const i=bay();
      return i>=0&&[0,5].includes(bays[i][0])?'站牌西侧 1 路 · 东侧 64 路':'';
    }
    const stop=dwell?'停靠 '+name((index+(reverse?1:-1)+bays.length)%bays.length):'下一站 '+name(index);
    return (loop?'64 路 · ':'1 路 · ')+stop+' · '+views[view]+' · C / 跳跃键换视角';
  }
  const look=new kit.T.Quaternion();
  return {reset,update,hint,get active(){return active},
    get distance(){return d},
    action(){
      if(active)return dwell?'下车':requested?'取消预约':'下一站下车';
      return bay()<0?'':loop?'乘 64 路':'乘 1 路电车';
    },
    switchView(){view=(view+1)%views.length},
    interact(reduced,departure){
      if(active){
        if(dwell)return leave((index+(reverse?1:-1)+bays.length)%bays.length);
        requested=!requested;
        return;
      }
      start=index=bay();
      reverse=!loop&&index===2;
      d=departure(bays[index][1],reverse);
      advance();
      active=true;
      update(0);
      return 0;
    },
    frame(camera){
      look.copy(camera.quaternion);
      const upper=loop&&(view===0||view===3);
      if(view===1)camera.position.set(1.18,loop?3.63:2.94,5.68);
      else camera.position.set(view===0?(loop?.096:.035):0,upper?2.208:1.088,view===0?(loop?-1.406:-1.355):1.638);
      camera.position.applyQuaternion(cab.quaternion).add(cab.position);
      camera.quaternion.copy(cab.quaternion);
      if(view===1){camera.rotateY(.205);camera.rotateX(loop?-.328:-.297)}
      else camera.quaternion.multiply(look);
      body.visible=false;
    }};
}
