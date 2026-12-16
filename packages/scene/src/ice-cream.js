import {cream,white,steel,gold} from './palette.js';

// Keep the glass counter on the promenade side of the truck. All fixed
// parts share the plaza batches, only the server's hand and cone move.
export function iceCreamTruck({box,cyl,rod,ball,cone,sign,group,block,animate,lanterns}){
  const x=21.45,z=-5.86,pink=0xf68c9e,berry=0xc9385b,mint=0x7acfc1;
  const panel=(c,u,h,v,w,d,l)=>box(c,x+u,h,z+v,w,d,l);
  block(x,z,4.06,1.82);
  panel(steel,0,.32,0,3.95,.19,1.56);
  panel(pink,0,.72,0,4.03,.64,1.72);
  panel(cream,-.57,1.54,-.795,2.85,1.08,.12);
  for(const u of [-1.94,.79])panel(cream,u,1.55,0,.13,1.1,1.68);
  panel(cream,-.56,2.11,0,2.91,.18,1.8);
  panel(berry,-.56,2.2,0,3,.07,1.86);
  panel(0x255571,1.34,1.38,0,.97,.74,1.64);
  panel(mint,1.33,1.8,0,1.12,.14,1.76);
  panel(cream,1.91,.52,0,.36,.14,1.86);
  for(const k of [-1,1]){
    panel(mint,1.32,1.01,.86*k,1.02,.25,.078);
    panel(cream,1.78,1.42,.82*k,.08,.7,.06);
    panel(gold,2.03,.78,.64*k,.06,.14,.26);
    panel(berry,-2.02,.75,.69*k,.06,.26,.12);
    for(const u of [-1.3,1.31]){
      cyl(0x293341,x+u,.34,z+k*.857,.343,.176,.343).rotation.x=Math.PI/2;
      cyl(white,x+u,.34,z+k*.95,.206,.04,.206).rotation.x=Math.PI/2;
      cyl(mint,x+u,.34,z+k*.978,.131,.032,.131).rotation.x=Math.PI/2;
    }
  }
  panel(white,-.56,1.05,.91,2.84,.094,.39);
  for(let j=0;j<10;j++){
    const u=-1.82+j*.28,c=j%2?berry:cream;
    panel(c,u,1.98,1.09,.278,.079,.62).rotation.x=.28;
    cyl(c,x+u,1.88,z+1.37,.139,.07,.139).rotation.x=Math.PI/2;
  }
  sign('ICE CREAM',x-.56,.73,z+.868,1.69);
  for(const k of [-1,1])lanterns.push(x-.56+k,1.9,z+1.17);
  cone(0xe6a256,x-.53,2.56,z,.35,.76,.35).rotation.z=Math.PI;
  for(const [side,c] of [[-.17,mint],[.17,pink],[0,cream]]){
    ball(c,x-.53+side,side?2.97:3.24,z,.28,.28,.28);
  }
  ball(berry,x-.53,3.53,z,.09,.09,.09);
  for(let j=0;j<4;j++){
    const u=-1.63+j*.225;
    cyl(cream,x+u,1.21,z+.67,.096,.25,.096);
    ball([mint,berry,white,0xffc267][j],x+u,1.34,z+.67,.095,.074,.095);
  }
  const skin=0xab603a;
  ball(mint,x-.14,1.19,z+.24,.263,.34,.197);
  ball(skin,x-.14,1.56,z+.29,.199,.214,.191);
  ball(white,x-.14,1.72,z+.29,.22,.117,.22);
  panel(berry,-.14,1.68,.49,.4,.04,.22);
  for(const k of [-1,1])ball(steel,x-.14+.072*k,1.58,z+.47,.023,.03,.021);
  rod(white,[x+.02,1.34,z+.24],[x+.31,1.09,z+.62],.08);
  const arm=group(x-.34,1.32,z+.31);
  rod(white,[0,0,0],[-.22,-.13,.24],.078,arm);
  rod(skin,[-.22,-.13,.24],[-.29,-.09,.47],.064,arm);
  cone(0xe19e56,-.29,-.04,.47,.089,.23,.089,arm).rotation.z=Math.PI;
  ball(pink,-.29,.09,.47,.105,.104,.105,arm);
  animate.push(t=>{
    const phase=t*Math.PI*2/9;
    arm.rotation.x=-.35-.34*Math.cos(phase);
    arm.rotation.y=.22*Math.sin(phase);
  });
}
