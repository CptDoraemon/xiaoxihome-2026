import {shelters} from './streets.js';
import {station,circuit,elevation,busPose} from './ring.js';
import {squareStop} from './arterial.js';

const {cos,sin,PI,hypot,abs}=Math;
const merge=444.8,turn=439,first=turn-55.5;
const bays=[
  [3,first,-23.8,-7.52],[0,461,-78.4,9.12],[5,circuit+squareStop,25.75,43.63]
];
function laneAt(d){
  if(d>=merge)return busPose(d);
  const k=Math.max(0,d-turn),a=k/(merge-turn)*PI/2;
  const x=-23.8-Math.min(55.5,d-first)-3.14*sin(a);
  const z=-9.78+3.13*(1-cos(a));
  return {x,z,y:elevation(x,z),yaw:PI/2+a,pitch:0};
}
function wires(kit){
  const root=kit.group();
  root.name='电车接触网';
  for(const side of [-1,1]){
    let prev;
    for(let d=first-3;d<=bays[2][1]+2;d+=.78){
      const {x,z,y,yaw}=laneAt(d);
      const pt=[x+side*.289*cos(yaw),y+3.42,z-side*.289*sin(yaw)];
      if(prev)kit.rod(0x34383a,prev,pt,.013,root);
      prev=pt;
    }
  }
}
export function busService(kit,body){
  wires(kit);
  const {scene,group,box,rod}=kit,p=body.position;
  const coach=scene.getObjectByName('Route 1');
  const cab=group(),gold=0xfab82e;
  cab.name='电车前窗';
  cab.visible=false;
  for(const side of [-1,1]){
    box(0x168f96,side*.6,1.1,-2.03,.068,1.13,.12,cab);
    box(0x225783,side*.43,.53,-.81,.36,.165,.48,cab);
    for(let j=0;j<3;j++){
      const x=side*(.11+j*.138),y=1.67;
      rod(gold,[x,y,-2],[x-.063,y-.13,-2],.012,cab);
      rod(gold,[x,y,-2],[x+.063,y-.13,-2],.012,cab);
      box(gold,x,y-.13,-2,.131,.024,.023,cab);
    }
  }
  box(0x284053,0,.653,-2,1.21,.105,.24,cab);
  box(0xeee2bb,0,1.72,-2.02,1.25,.13,.17,cab);
  let active=false,index=0,reverse=false,requested=false,view=0,d=0,dwell=0;
  const bay=()=>bays.findIndex(([i])=>{
    const {at:[x,z]}=shelters[i];
    return hypot(p.x-x,p.z-z)<2.78&&Math.abs(p.y-elevation(x,z))<1.4;
  });
  const name=i=>shelters[bays[i][0]].name;
  function reset(){
    coach.visible=true;
    cab.visible=active=requested=false;
    dwell=view=0;
  }
  function leave(i){
    const [,,x,z]=bays[i];
    reset();
    p.set(x,elevation(x,z)+.12,z);
    return i===2?-.77:0;
  }
  function update(dt){
    if(!active)return;
    if(dwell>0)dwell=Math.max(0,dwell-dt);
    else{
      const left=abs(bays[index][1]-d);
      const step=Math.min(left,dt*Math.min(5.8,Math.sqrt(6*left)+.25));
      d+=step*(reverse?-1:1);
      if(step===left){
        if(requested||index===0||index===2){leave(index);return}
        index+=reverse?-1:1;
        dwell=2;
      }
    }
    const {x,y,z,yaw,pitch}=laneAt(d);
    p.set(x,y+.13,z);
    cab.position.copy(p);
    cab.rotation.set(pitch,yaw,0,'YXZ');
    if(reverse){
      cab.position.x-=1.89*cos(yaw);
      cab.position.z+=1.89*sin(yaw);
      cab.rotateY(PI);
    }
    coach.position.copy(cab.position);
    coach.quaternion.copy(cab.quaternion);
    coach.visible=!!view;
    cab.visible=!view;
  }
  return {reset,update,get active(){return active},
    action(){
      if(active)return dwell?'下车':requested?'取消预约':'下一站下车';
      return bay()>=0?'乘 1 路电车':'';
    },
    hint:()=>active?'1路 · '+(dwell?'停靠 '+name(index+(reverse?1:-1)):'下一站 '+name(index))+' · C / ↑ 换视角':'',
    switchView(){view=1-view},
    interact(){
      if(active){
        if(dwell)return leave(index+(reverse?1:-1));
        requested=!requested;
        return;
      }
      index=bay();
      d=bays[index][1];
      reverse=index===2;
      index+=reverse?-1:1;
      active=true;
      update(0);
    },
    frame(camera){
      camera.position.set(0,view?3.6:1.19,view?5.8:-1.36).applyQuaternion(cab.quaternion).add(cab.position);
      camera.quaternion.copy(cab.quaternion);
      camera.rotateX(view?-.32:-.045);
      body.visible=false;
    }};
}
