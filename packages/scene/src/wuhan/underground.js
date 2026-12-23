import {studio} from '../studio.js';
import {metro} from './streets.js';
import {elevation} from './ring.js';
import {stationHall} from './station-hall.js';


const {abs,hypot,PI}=Math;
const exits=[[-2.57,0,PI/2],[0,2.12,PI],[-2.18,1.23,2.09]];
import {train} from './metro-train.js';
const navy=0x21384e;

export function underground({T},body){
  const p=body.position,scene=new T.Scene();
  const kit={T,...studio(T,scene)},halls=[];
  let car,set,tunnel,transit=null;
  function ensure(i){
    if(halls[i])return halls[i];
    if(!car)buildTrain();
    const hall=halls[i]=stationHall(kit,i,scene);
    hall.visible=false;
    kit.finish();
    return hall;
  }
  function buildTrain(){
  const {group,box}=kit;
  scene.background=new T.Color(0x152632);
  scene.add(new T.HemisphereLight(0xfff9eb,0xa1aeba,1.93));
  const sun=new T.DirectionalLight(0xffeabc,1.47);
  sun.position.set(6,9,4);
  scene.add(sun);

  ({car,set}=train(kit,scene));
  tunnel=group(0,0,0,scene);
  for(const s of [-1,1]){
    box(navy,0,1.37,s*1.89,54,3.61,.15,tunnel);
    for(let j=-12;j<=12;j++)box('!#ffd486',j*2,1.58,s*1.78,.17,.19,.12,tunnel);
  }
  }
  let station=-1,level=1,stairs=0,ride=0,target=0,direction=0;
  const entry=()=>metro.findIndex(({x,z},i)=>{
    const [u,v]=exits[i];
    return hypot(p.x-x-u,p.z-z-v)<1.96&&abs(p.y-elevation(x,z))<1.4;
  });
  function reset(){
    ride=stairs=0;
    if(transit){
      const {escalators,lifts}=halls[station].userData.access;
      escalators.forEach(({belt})=>belt.position.set(0,0,0));
      lifts.forEach(lamp=>lamp.visible=true);
    }
    transit=null;station=-1;
    halls.forEach(hall=>hall.visible=false);
  }
  function arrive(i,floor,u,v){
    ensure(i);
    station=i;
    level=floor;
    ride=stairs=0;
    const {x,z}=metro[i];
    p.set(x+u,-9-(floor-1)*4,z+v);
    halls.forEach((g,k)=>g.visible=i===k);
    tunnel.visible=false;
    car.position.set(x,-17,z-4.39);
    set(i,1);
  }
  function action(){
    if(station<0){
      const i=entry();
      return i<0?'':'进入'+metro[i].name+'站';
    }
    if(ride||stairs||transit)return '';
    const {x,z}=metro[station],u=p.x-x,v=p.z-z;
    if(v>4.28&&abs(u+4.85)<1.14)return '电梯到 B'+liftTarget(u);
    if(level===1&&v>3.48&&abs(u)<2.65)return '出站';
    if(level===3&&v< -1.24&&abs(u)<4.73){
      direction=station===1?(u<0?-1:1):1-station;
      return '乘车往'+metro[station+direction].name;
    }
    if(level===1&&u>4.97&&v>2.94||level===2&&u< -4.97&&v>2.94)return '下到 B'+(level+1);
    if(level===2&&u>4.97&&v< -2.94||level===3&&u< -5.95&&v< -1.23)return '上到 B'+(level-1);
    return '';
  }
  // At the landing choose the upper or lower stop by the two call buttons.
  const liftTarget=u=>[0,u< -4.85?2:3,u< -4.85?1:3,u< -4.85?1:2][level];
  function interact(){
    const key=action();
    if(!key)return;
    if(station<0){arrive(entry(),1,0,4.1);return 0}
    const {x,z}=metro[station];
    if(key==='出站'){
      const [u,v,yaw]=exits[station];
      reset();
      p.set(x+u,elevation(x+u,z+v)+.12,z+v);
      return yaw;
    }
    if(level===3&&p.z-z<0&&abs(p.x-x)<4.73){
      target=station+direction;
      ensure(target);
      ride=.001;
      p.set(x,-17,z-4.39);
      return -direction*1.06;
    }
    if(key.startsWith('电梯')){
      transit={lift:true,to:liftTarget(p.x-x),time:0,duration:1.65};
      return PI;
    }
    const down=p.z>z,upper=down?level:level-1;
    transit={to:level+(down?1:-1),time:0,duration:3.1,upper,down};
    return down?0:PI;
  }
  function advanceAccess(dt){
    const {x,z}=metro[station],a=transit;
    const t=Math.min(1,(a.time+=dt)/a.duration);
    const {escalators,lifts}=halls[station].userData.access;
    if(a.lift){
      lifts.forEach((lamp,i)=>lamp.visible=i===a.to-1||i===level-1&&t<.5);
      if(t>=.5&&level!==a.to){
        level=a.to;
        p.set(x-4.85,-9-4*(level-1),z+4.56);
      }
      if(t===1)lifts.forEach(lamp=>lamp.visible=true);
    }else{
      const {belt,run}=escalators[a.upper-1];
      const f=a.down?t:1-t;
      const offset=t===1?0:(24*f%1)/24;
      belt.position.set(0,-4*offset,-run*offset);
      p.set(x+(a.upper===1?6.85:-6.85),-9-4*(a.upper-1+f),z+3-run*f);
      if(t===1){
        level=a.to;
        p.z+=a.down?-.61:.61;
      }
    }
    if(t===1)transit=null;
  }
  function move(dx,dz){
    if(ride||transit)return;
    const {x,z}=metro[station];
    const n=Math.ceil(hypot(dx,dz)/.075);
    function step(u,v){
      if(u< -7.48||u>(level===3?18.48:7.48)||abs(v)>5.42)return;
      if(v>5.19&&abs(u+4.85)<1.22)return;
      if(stairs){
        if(abs(u-stairs*6.8)>.67)return;
        const upper=stairs===1?1:2;
        level=v>0?upper:upper+1;
        if(v>=3||v<=(stairs===-1?-1.14:-3))stairs=0;
      }else{
        if(level===1&&abs(u)<3.24&&abs(v)<3.23)return;
        if(level===1&&v< -4.23&&abs(u)>1.38)return;
        if(level===2&&(hypot(u,v)<2.38||abs(v-3.96)<.83&&abs(u)<3&&abs(u-Math.round(u/1.3)*1.3)<.4))return;
        if(level===3&&v< -2.73&&u> -6.1)return;
        if(level<3&&abs(abs(u)-4.55)<.52&&abs(abs(v)-2.83)<.52)return;
        if(abs(v)<3&&(level<3&&u>5.61||level===2&&u< -5.61||level===3&&v> -1.14&&u< -5.61)){
          const side=Math.sign(u),upper=side===1?1:2;
          if(abs(u-side*6.8)>.67||(level===upper?v<2.88:v>(side===-1?-1.02:-2.88)))return;
          stairs=side;
        }
      }
      const depth=stairs?(stairs===1?0:4)+(3-v)*4/(stairs===1?6:4.14):(level-1)*4;
      p.set(x+u,-9-depth,z+v);
    }
    for(let j=0;j<n;j++){
      if(dx)step(p.x-x+dx/n,p.z-z);
      if(dz)step(p.x-x,p.z-z+dz/n);
    }
  }
  function update(dt,reduced){
    if(transit){advanceAccess(dt*(reduced?6:1));return}
    if(!ride)return;
    ride+=dt*(reduced?5:1);
    const {x,z}=metro[station];
    const t=Math.min(1,ride/7);
    const open=Math.max(0,1-ride*2,(t-.93)/.07);
    set(t<.5?station:target,open);
    const f=Math.min(1,Math.max(0,(t-.09)/.82));
    const s=direction*64*f*f*(3-2*f);
    car.position.x=p.x=x+s;
    halls[station].visible=t<.32;
    tunnel.visible=t>=.32&&t<.68;
    tunnel.position.set(x+direction*32,-17,z-4.39);
    if(t>=.68){
      halls[target].visible=true;
      halls[target].position.set(x+direction*64,-9,z);
    }
    if(t===1){
      halls[target].position.set(metro[target].x,-9,metro[target].z);
      arrive(target,3,2.68*direction,-2.06);
      return true;
    }
  }
  reset();
  return {scene,action,interact,update,move,
    get active(){return station>=0},
    get riding(){return !!ride},
    reset(){if(ride)halls[target].position.set(metro[target].x,-9,metro[target].z);reset()},
    hint(){
      if(station<0)return '';
      if(transit)return (transit.lift?'电梯':'自动扶梯')+' · B'+transit.to;
      if(ride)return '下一站 · '+metro[target].name;
      return metro[station].name+'站 · B'+level+' · '+(stairs?'楼梯':level===1?'东南下楼 · 南侧出口':level===2?'西南下站台 · 东北上回廊':'北侧乘车 · 西北上楼');
    },
    frame(camera){camera.position.copy(p);camera.position.y+=ride?1.42:1.48;body.visible=false}
  };
}
