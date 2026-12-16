import {twinProp} from './twin-prop.js';
import {cream,blue,red,steel,gold,white,wood,tau} from './palette.js';
const {sin,cos,PI,hypot,abs}=Math;

export function outskirts(s){
  const {group,box,cyl,cone,ball,rock,rod,sign,tree,island,random,plank,floor,animate,actions}=s;
  island(-54,-42,12,true);
  island(0,55,11);
  island(0,-60,13);
  for(let j=0;j<8;j++) cyl(j%2?red:white,-4,.5+j,52,1-j*.058,1,1-j*.058);
  cyl(gold,-4,8.33,52,.71,.79,.71);
  cone(red,-4,9.12,52,.94,.85,.94);
  // Lighthouse gallery, keeper's cottage and the landing green.
  cyl(steel,-4,7.98,52,1.21,.16,1.21);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    cyl(cream,-4+sin(a)*1.13,8.33,52+cos(a)*1.13,.046,.72,.046);
    box(steel,-4+sin(a)*1.13,8.7,52+cos(a)*1.13,.62,.065,.075).rotation.y=a;
  }
  for(const k of [-1,1]){
    box(0x82b842,k*5,.025,54,6,.05,10);
    box(cream,k*1.68,.06,54,.18,.12,12);
    for(let j=0;j<5;j++){
      tree(k*(6.8+.62*cos(j)),49+j*2.4,.83+.25*sin(j*4));
      rock(0x669638,k*2.51,.29,50+j*2,.7,.47,.75);
      rock(j%2?0xff819b:0xffcb55,k*2.51,.65,50+j*2,.38,.24,.47);
      if(j%2===0)s.lamp(k*1.76,50+j*2);
    }
    box(red,4+k*.87,2.48,53,2.23,.17,3.77).rotation.z=-k*.56;
  }
  s.block(4,53,3.3,3.2);
  s.block(-4,52,1.7,1.7);
  box(cream,4,1,53,3.3,2,3.2);
  box(steel,4,.81,54.64,.8,1.62,.1);
  for(const k of [-1,1])box(gold,4+k,1.2,54.64,.6,.77,.1);
  for(let i=-3;i<=3;i++){
    box(i%2?white:0xdde1d7,i*2.36,.176,62,1.25,.025,.12);
    for(const side of [-1,1])cyl(gold,i*2.36,.31,62+side*1.34,.072,.28,.072);
  }
  box(steel,0,.08,62,16,.16,2.8);
  plank([0,0,46],[0,0,41],false,3);
  plank([-24,0,34],[-24,0,41],false,3);
  // A-frame faces the city, with a clear trail from the southern landing.
  for(let i=0;i<60;i++){
    const x=random()*19-10,z=random()*18-69;
    if(hypot((x+3)/5,(z+60)/4)<1 || (x>1&&z>-64) || (abs(x)<2&&z>-58))continue;
    const h=2.25+random()*3.4;
    cyl(wood,x,.57,z,.14,1.14,.14);
    for(let j=0;j<3;j++)cone([0x17604b,0x268056,0x54a448][j],x,h*(.37+j*.22),z,h*(.29-j*.05),h*.55,h*(.29-j*.05));
  }
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    rock(i%2?0x867d74:0xc6b7a1,-3+4*cos(a),.22,-60+3*sin(a),.59,.33,.52);
  }
  cyl(0x269eaf,-3,.11,-60,4,.22,3);
  for(const side of [-1,1]){
    box(0xb44834,5+side*1.53,2.22,-60,5.55,.24,6).rotation.z=-side*.98;
    for(let j=-3;j<=3;j++)rod(wood,[5,.0+4.65,-60+j],[5+side*3.14,.02,-60+j],.1);
    for(let i=0;i<4;i++)box(wood,5+side*(1.42-i*.31),.52+i,-57.1,2.65-i*.62,.98,.18);
    box(gold,5+side*1.32,1.15,-56.96,.57,.89,.09);
    s.lamp(5+side*2,-55.3);
  }
  box(steel,5,1,-56.93,1.28,2,.15);
  box(0x894d2b,5,1,-56.82,1.08,1.8,.08);
  box(wood,5,.08,-55.95,6,.16,2.2);
  box(steel,6.4,3.29,-61.4,.61,2.62,.64);
  for(let i=0;i<14;i++)rock(0xc69d78,5*(1-i/14),.037,-54.6+i*.51,.83,.05,.44);
  box(wood,5,.5,-61.4,2,.8,1);
  box(cream,5,.98,-61.4,2,.15,1);
  box(steel,5,.7,-58.5,1,1.4,.72);
  box(gold,5,.6,-58.9,.74,.64,.1);
  plank([10,0,-60],[17,0,-60],false,2.8);

  // Railway to the gorge. The lake is clipped away over the low river.
  plank([-36.87,0,13],[-45,0,13],false,5);
  for(let i=0;i<4;i++){
    const x=-37.98-i*1.92;
    for(const k of [-1,1]){
      cyl(steel,x,1.51,13+k*2.28,.086,3.02,.086);
      box(gold,x,2.91,13+k*2.28,1.94,.09,.11);
    }
    box(i%2?0x359573:0x227d68,x,3.1,13,1.93,.18,5.27);
    box(cream,x,3.23,13,1.77,.1,1.23);
  }
  sign('GO  •  NIAGARA',-39,2,12,4);
  const rail=i=>[-43-i,-6*Math.min(1,i/11,(63-i)/11),13];
  for(let i=0;i<63;i++){
    plank(rail(i),rail(i+1),false,6);
    const [x,y,z]=rail(i);
    for(const side of [-1,1]) box(gold,x,y+.15,z+side*2.7,1,.12,.1);
    if(i%2===0) for(let j=0;j<10;j++){
      const at=k=>[x,y+4.3*sin(k*PI/10),z+3.15*cos(k*PI/10)];
      rod(steel,at(j),at(j+1),.12);
    }
  }
  floor(-109,10,11,15);
  box(wood,-109,-.28,10,11,.56,15);
  box(0x1684b4,-151,-16,0,70,1,42);
  for(let side of [-1,1]){
    for(let j=0;j<55;j++){
      const x=-116-random()*40,z=side*(15+random()*10);
      rock(j%2?0x685969:0x846b60,x,-10,z,5,9+random()*9,5);
      cone(0x396e48,x,2,z,1,5,1);
    }
    const z=side*15,c=side===1?0xffaf31:0xf78499;
    cyl(steel,-119,0,z,4,3,4);
    rock(c,-119,5,z,3.4,4.2,3);
    rock(side===1?0xffb433:white,-119,10,z,4.5,4,4.4);
    for(const k of [-1,1]){
      rock(c,-119,12.6,z+k*2.6,1.45,1.65,1.4);
      ball(steel,-115.1,10,z+k, .26,.5,.28);
      rod(c,[-119,5,z+2*k],[-115,7,z+4*k],1);
      rock(0xffbb57,-115,7.6,z+4*k,1,1.6,.98);
    }
    if(side===-1) rock(0xff8828,-119,14,z,1,.83,1);
  }
  for(let j=-12;j<=12;j++){
    const x=-120+random()*1.3;
    rock(j%2?0x49d7e2:0x85f4f8,x,-8,j,2,10,2);
    const foam=group(x-2,-14,j);
    rock(white,0,0,0,2,2,2,foam);
    animate.push(t=>foam.position.y=-14+.66*sin(t*4+j));
  }
  sign('HORSESHOE FALLS',-109,1.9,6,5);
  for(let i=0;i<12;i++){
    const x=random()*260-130,z=-100-random()*62;
    for(let k=-2;k<=2;k++) rock(0xffebe4,x+2*k,9+sin(i)*4+sin(k*13+i),z+cos(k+i),3,2.4-.65*abs(k),2.3);
  }
}

export function traffic(s){
  const {group,box,cyl,ball,sign,actions,animate}=s;
  function vehicle(color,levels,name){
    const root=group();
    box(color,0,.32,0,5.5,.48,2,root);
    for(let i=0;i<levels;i++){
      const y=i*1.56;
      for(const k of [-1,1]){
        box(color,0,.78+y,k*.97,5.5,.5,.09,root);
        box(steel,k*2.7,.79+y,0,.1,.55,2,root);
        for(let j=-3;j<=3;j++){
          box(white,j*.88,1.52+y,k*.97,.085,1.08,.09,root);
          if(Math.abs(j)<3){
            box(red,j*.76,.83+y,k*.69,.56,.16,.46,root);
            box(red,j*.76,1.08+y,k*.88,.56,.61,.09,root);
          }
        }
        cyl(gold,k*1.94,1.25+y,.48,.026,1.53,.026,root);
        box(gold,0,1.97+y,k*.4,5,.04,.05,root);
      }
      box(white,0,2.08+y,0,5.6,.14,2.08,root);
    }
    sign(name,0,.61,1.02,2.3,root);
    return root;
  }
  const ferry=vehicle(white,2,'FERRY'),train=vehicle(0x399557,2,'GO');
  box(red,0,3.78,0,5.6,.2,2.1,ferry);
  for(const v of [ferry,train]) for(const side of [-1,1])
    cyl(steel,side*1.65,.2,0,.32,2,.32,v).rotation.x=PI/2;
  animate.push(t=>{
    const u=Math.min(1,Math.max(0,.5-.7*cos(t*.2)));
    ferry.position.set(-24+24*u,-.46,41);
    const d=63*Math.min(1,Math.max(0,.5-.7*cos(t*.14)));
    train.position.set(-43-d,-6*Math.min(1,d/11,(63-d)/11),13);
  });
  for(const [v,label,points] of [[ferry,'Ferry',[[-24,41],[0,41]]],[train,'GO train',[[-43,13],[-106,13]]]])
    actions.push({v,label,points});
  twinProp(s,2,.16,62,1.32,.84);
}
