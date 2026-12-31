import {returnLane,elevation,bridgeStart} from './ring.js';
import {crossings} from './layout.js';

const {cos,sin,atan2,hypot,PI}=Math;
const bridge=crossings[0];
export const bikeOffset=-1.22;
export const bikeSpeed=3.15,bikeStart=bridgeStart+bridge.length*.48;
export function bikePose(seconds){
  const s=bikeStart-bikeSpeed*seconds;
  const back=returnLane(s+.372,bikeOffset),front=returnLane(s-.372,bikeOffset);
  const x=(front.x+back.x)/2,z=(front.z+back.z)/2;
  const dx=front.x-back.x,dz=front.z-back.z;
  const a=elevation(back.x,back.z),b=elevation(front.x,front.z);
  return {x,z,y:(a+b)/2+.105,yaw:atan2(-dx,-dz),pitch:atan2(b-a,hypot(dx,dz))};
}

// A passing rider for the bridge scale study. Two-link legs follow the
// opposed crank pins, independently of the front and rear wheel phase.
export function cyclist(kit,player=false){
  const {group,part,box,cyl,ball,rod,rock}=kit;
  const bike=group(),lime=0x86d329,tire=0x1a2935,chrome=0xabbcc1;
  const jeans=0x274c69,shirt=0x3985aa,skin=0xffbb78;
  bike.name=player?'山地车':'Bridge cyclist';
  bike.userData.keepSilhouette=true;
  const wheels=[],legs=[];
  for(const s of [-1,1]){
    const wheel=group(0,.253,s*.372,bike);
    wheels.push(wheel);
    part('ring',tire,0,0,0,.24,.24,.58,wheel).rotation.y=PI/2;
    part('ring',chrome,0,0,0,.222,.222,.24,wheel).rotation.y=PI/2;
    for(let j=0;j<5;j++)box(chrome,0,0,0,.009,.438,.009,wheel).rotation.x=j*PI/5;
    cyl(tire,0,0,0,.034,.135,.034,wheel).rotation.z=PI/2;
    const x=s*.061;
    rod(lime,[x,.253,.372],[0,.24,0],.017,bike);
    rod(lime,[x,.253,.372],[0,.571,.133],.017,bike);
    rod(chrome,[x,.253,-.372],[x,.57,-.302],.021,bike);
    rod(tire,[x,.253,-.372],[x,.394,-.342],.027,bike);
    if(player)continue;
    rod(shirt,[s*.122,.966,-.112],[s*.178,.84,-.197],.056,bike);
    rod(skin,[s*.178,.84,-.197],[s*.166,.745,-.326],.044,bike);
    ball(skin,s*.166,.745,-.326,.05,.052,.052,bike);
    const hip=group(s*.091,.722,.132,bike),knee=group(0,-.292,0,hip);
    const shoe=group(0,-.292,0,knee);
    cyl(jeans,0,-.135,0,.076,.306,.075,hip);
    cyl(jeans,0,-.14,0,.06,.294,.06,knee);
    box(0xffe9bd,0,0,-.018,.115,.082,.192,shoe);
    box(tire,0,-.055,0,.128,.028,.094,shoe);
    legs.push({s,hip,knee,shoe});
  }
  rod(lime,[0,.56,.126],[0,.6,-.303],.028,bike);
  rod(lime,[0,.24,0],[0,.554,-.303],.032,bike);
  rod(lime,[0,.24,0],[0,.64,.154],.024,bike);
  box(tire,0,.65,.147,.16,.054,.21,bike);
  rod(tire,[0,.57,-.303],[0,.745,-.326],.021,bike);
  rod(tire,[-.211,.745,-.326],[.211,.745,-.326],.018,bike);
  ball(chrome,.095,.778,-.326,.034,.034,.034,bike);
  box(tire,0,.56,-.502,.335,.023,.266,bike);
  rock(0xc93223,0,.712,-.51,.161,.214,.116,bike);
  box(0xee5d41,0,.717,-.607,.19,.156,.049,bike);
  for(const s of [-1,1]){
    for(let j=-2;j<=2;j++){
      box(tire,j*.08,.641,-.502+s*.133,.011,.17,.012,bike);
      box(tire,s*.16,.641,-.502+j*.063,.011,.17,.012,bike);
    }
    box(tire,0,.729,-.502+s*.133,.34,.016,.016,bike);
    box(tire,s*.16,.729,-.502,.016,.016,.27,bike);
  }
  if(player)return bike;
  rock(shirt,0,.863,.012,.166,.27,.143,bike).rotation.x=-.65;
  ball(skin,0,1.198,-.161,.191,.198,.19,bike);
  rock(tire,0,1.274,-.121,.208,.151,.204,bike);
  rock(0xffb01f,0,1.369,-.161,.227,.126,.24,bike);
  for(const s of [-1,1])ball(tire,s*.077,1.192,-.335,.015,.023,.012,bike);
  function ride(t){
    const {x,y,z,yaw,pitch}=bikePose(t);
    bike.position.set(x,y,z);
    bike.rotation.set(pitch,yaw,0,'YXZ');
    const phase=t*bikeSpeed/.253;
    for(const wheel of wheels)wheel.rotation.x=-phase;
    for(const {s,hip,knee,shoe} of legs){
      const down=.722-.295-s*.102*cos(phase/2),forward=.132+s*.102*sin(phase/2);
      const bend=Math.acos(Math.min(1,hypot(down,forward)/.584));
      hip.rotation.x=atan2(forward,down)+bend;
      knee.rotation.x=-2*bend;
      shoe.rotation.x=-hip.rotation.x-knee.rotation.x;
    }
  }
  ride(0);
  return ride;
}
