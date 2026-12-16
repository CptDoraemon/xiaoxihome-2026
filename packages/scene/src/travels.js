import {cream,blue,red,steel,gold,white,wood,tau} from './palette.js';
const {sin,cos,PI,hypot,abs}=Math;

export function outskirts(s){
  const {group,box,cyl,cone,ball,rock,rod,sign,tree,island,random,plank,floor,animate,actions}=s;
  island(-54,-42,12,true);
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
  const train=vehicle(0x399557,2,'GO');
  for(const side of [-1,1])
    cyl(steel,side*1.65,.2,0,.32,2,.32,train).rotation.x=PI/2;
  animate.push(t=>{
    const d=63*Math.min(1,Math.max(0,.5-.7*cos(t*.14)));
    train.position.set(-43-d,-6*Math.min(1,d/11,(63-d)/11),13);
  });
  actions.push({v:train,label:'GO train',points:[[-43,13],[-106,13]]});
}
