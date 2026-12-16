import {cream,steel,wood,red,gold,white} from './palette.js';

export function gardens({box,cyl,rod,cone,ball,rock,group,block,animate,lanterns}){
  const {sin,cos,PI}=Math;
  // Cedar stall, with separate panels and a scalloped canvas valance.
  block(-26,19,3.6,1.95);
  box(0x914120,-26,.53,19,3.55,1,1.82);
  for(let i=-8;i<=8;i++){
    const x=-26+i*.21;
    box(i%3?0xd8752d:0xe88a34,x,.57,19.94,.204,.91,.075);
    box(i%2?wood:0xac5327,x,1.66,18.13,.206,2.42,.12);
  }
  box(wood,-26,.14,19,3.68,.16,2);
  box(0xf19c44,-26,1.065,19,3.86,.12,2.18);
  for(const side of [-1,1]){
    box(wood,-26+side*1.73,1.92,19.8,.16,1.76,.15);
    rod(wood,[-26+side*1.73,2.04,19.8],[-26+side*1.18,2.63,19.8],.064);
    ball(0xffa827,-26,3.33,19.04+.32*side,1.36,.29,.32);
  }
  box(red,-26,2.96,19,3.95,.15,2.1);
  for(let i=-5;i<=5;i++){
    const x=-26+i*.36,c=i%2?cream:0xe82325;
    box(c,x,2.86,19.15,.36,.105,2.56).rotation.x=.24;
    box(c,x,2.48,20.38,.36,.18,.09);
    cyl(c,x,2.41,20.38,.18,.09,.18).rotation.x=PI/2;
    if(i%2===0){
      ball(gold,x,2.33,20.11,.069,.082,.069);
      lanterns.push(x,2.33,20.14);
    }
  }
  ball(0xcf3215,-26,3.51,19.04,1.6,.32,.41);
  for(let i=-8;i<8;i++){
    const mustard=k=>[-26+k*.15,3.69+.085*cos(k*1.57),19.36-.0017*k*k];
    rod(0xffcf15,mustard(i),mustard(i+1),.05);
  }
  // Grill, squeeze bottles, bread rack and vendor.
  box(steel,-25.58,1.19,19.76,.86,.12,.56);
  for(let j=0;j<5;j++)rod(0xc84117,[-25.9+.16*j,1.3,19.56],[-25.9+.16*j,1.3,19.94],.061);
  for(const y of [1.16,1.46]){
    box(cream,-24.72,y,19.7,.79,.05,.56);
    for(let j=-1;j<=1;j++)ball(0xffae39,-24.72+.23*j,y+.12,19.7,.11,.11,.23);
  }
  for(const s of [-1,1]){
    const x=-27.36+.109*s,c=s===1?red:0xffbe05;
    cyl(c,x,1.31,19.8,.092,.37,.092);
    cone(c,x,1.56,19.8,.062,.17,.062);
    ball(steel,-26.61+.1*s,1.83,19.52,.026,.038,.024);
    rod(cream,[-26.61+.22*s,1.41,19.19],[-26.61+.33*s,1.21,19.58],.092);
  }
  ball(red,-26.61,1.27,19.19,.29,.39,.24);
  ball(0xffaf75,-26.61,1.81,19.25,.28,.3,.29);
  ball(red,-26.61,2.026,19.24,.31,.168,.32);
  ball(red,-26.61,2,19.52,.29,.055,.21);

  block(-6,20,2.32,2.32);
  cyl(cream,-6,.1,20,1.4,.19,1.4);
  cyl(0x568329,-6,.2,20,1.31,.065,1.31);
  for(let i=0;i<26;i++){
    const a=i*PI/13,x=-6+1.04*cos(a),z=20+1.04*sin(a);
    rock(i%2?0x789b20:0x548438,x,.315,z,.31,.23,.32);
    for(let k=0;k<5;k++){
      const b=k*PI*.4;
      rock(i%4?0xff6496:cream,x+.088*cos(b),.514,z+.088*sin(b),.073,.059,.073);
    }
    rock(gold,x,.551,z,.051,.034,.051);
  }
  box(0xa76f54,-6,.57,20,1.17,.85,1.17).rotation.y=.46;
  box(0xe6ad85,-6,.99,20,1.26,.14,1.26).rotation.y=.46;
  for(let j=0;j<3;j++)cyl(0x713925,-6,1.11+j*.066,20,.37+j*.09,.077,.37+j*.09);
  cyl(gold,-6,1.28,20,.49,.05,.49);
  lanterns.push(-6,1.6,20);
  for(let i=0;i<3;i++){
    const fire=group(-6,1.29,20);
    for(let j=0;j<4;j++){
      const a=j*PI/2+i,r=.31-.117*i,h=.69+.28*i+.16*cos(a);
      const c=['!#ff5316','!#ffae0c','!#fff69a'][i];
      rock(c,r*cos(a),.21,r*sin(a),.19,.29,.19,fire);
      cone(c,r*cos(a),h*.51,r*sin(a),.19,h,.19,fire).rotation.z=.24*sin(a);
      rock(gold,r*cos(a)*1.4,h+.21,r*sin(a)*1.4,.021,.05,.021,fire);
    }
    animate.push(t=>{
      fire.scale.y=1+.17*sin(t*8+i*2)+.08*cos(t*17+i);
      fire.rotation.z=.085*sin(t*6+i);
    });
  }
  for(const s of [-1,1]){
    const x=-6+2.03*s;
    box(cream,x,.4,20,.46,.14,1.61);
    for(const k of [-1,1]){
      box(0xbe967b,x,.175,20+k*.55,.36,.35,.23);
      const u=-6+1.24*s,z=20+1.82*k;
      cyl(steel,u,.23,z,.075,.46,.075);
      box(gold,u,.57,z,.19,.29,.19);
      box(steel,u,.74,z,.26,.07,.26);
      lanterns.push(u,.57,z);
    }
  }
}
