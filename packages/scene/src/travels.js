import {steel,white,wood} from './palette.js';
const {sin,cos,abs}=Math;

export function outskirts(s){
  const {group,box,cyl,cone,ball,rock,rod,sign,island,random,floor,animate}=s;
  island(-54,-42,12,true);
  floor(-155,10,11,15);
  box(wood,-155,-.28,10,11,.56,15);
  box(0x1684b4,-197,-16,0,70,1,42);
  for(let side of [-1,1]){
    for(let j=0;j<55;j++){
      const x=-162-random()*40,z=side*(15+random()*10);
      rock(j%2?0x685969:0x846b60,x,-10,z,5,9+random()*9,5);
      cone(0x396e48,x,2,z,1,5,1);
    }
    const z=side*15,c=side===1?0xffaf31:0xf78499;
    cyl(steel,-165,0,z,4,3,4);
    rock(c,-165,5,z,3.4,4.2,3);
    rock(side===1?0xffb433:white,-165,10,z,4.5,4,4.4);
    for(const k of [-1,1]){
      rock(c,-165,12.6,z+k*2.6,1.45,1.65,1.4);
      ball(steel,-115.1,10,z+k, .26,.5,.28);
      rod(c,[-165,5,z+2*k],[-115,7,z+4*k],1);
      rock(0xffbb57,-115,7.6,z+4*k,1,1.6,.98);
    }
    if(side===-1) rock(0xff8828,-165,14,z,1,.83,1);
  }
  for(let j=-12;j<=12;j++){
    const x=-166+random()*1.3;
    rock(j%2?0x49d7e2:0x85f4f8,x,-8,j,2,10,2);
    const foam=group(x-2,-14,j);
    rock(white,0,0,0,2,2,2,foam);
    animate.push(t=>foam.position.y=-14+.66*sin(t*4+j));
  }
  sign('HORSESHOE FALLS',-155,1.9,6,5);
  for(let i=0;i<12;i++){
    const x=random()*260-130,z=-100-random()*62;
    for(let k=-2;k<=2;k++) rock(0xffebe4,x+2*k,9+sin(i)*4+sin(k*13+i),z+cos(k+i),3,2.4-.65*abs(k),2.3);
  }
}
