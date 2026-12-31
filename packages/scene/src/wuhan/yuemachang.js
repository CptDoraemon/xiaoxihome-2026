import {station,elevation,extraSpan} from './ring.js';
import {point,across} from './layout.js';
import {label} from './shop-sign.js';
import {neighbour} from './liuduqiao.js';

const {PI,sin,cos,hypot}=Math;
const origin=station(96+extraSpan),c=cos(origin.a),s=sin(origin.a);
const brick=0xb64932,clay=0x953d2e,cream=0xf3d6a5,stone=0xc6a984;
const roof=0x434958,iron=0x243842,teal=0x155a50,glow='!#ffe6ab';
function site(u,v,h=0){
  const x=origin.x+c*u-s*v,z=origin.z+s*u+c*v;
  return [x,elevation(x,z)+.12+h,z];
}

export const squareOrigin=[origin.x,origin.z,origin.a];
export const hillTrees=[[-5.88,48.3],[-.04,54.63],[-.35,57.96],[-4.696,62.27]].map(across);

// Connect the transfer square to the south entrance, around the east flank of Snake Hill.
export const craneWalk=[point([696,875]),...[[-2.69,46.06],[-1.43,48.58],[-1.43,54.75],[-2.168,58.611],[-3.91,60.34]].map(across),point([646,992])];

// The arcade faces the ring road. The centre portico extends into the square.
function redHouse(kit,p){
  const {box,ball,rod,cyl}=kit;
  const band=(color,y,w,h,d)=>box(color,0,y,0,w,h,d,p);
  band(stone,.062,7.28,.916,2.88);
  band(brick,2.282,7.18,3.67,2.775);
  for(const y of [.51,2.23,4.073]){
    band(cream,y,7.348,.122,2.934);
    band(clay,y-.111,7.293,.081,2.878);
  }
  for(const k of [-1,1]){
    box(roof,0,4.456,k*.792,7.592,.139,1.764,p).rotation.x=.408*k;
    for(let j=-20;j<=20;j++)
      rod(0x64616a,[j*.184,4.869,0],[j*.184,4.181,k*1.596],.028,p);
    box(cream,k*3.518,2.31,0,.12,3.61,2.846,p);
    box(clay,k*2.674,4.644,-.22,.34,1.21,.371,p);
    box(cream,k*2.674,5.229,-.22,.41,.094,.447,p);
    box(roof,k*2.674,5.314,-.22,.33,.069,.35,p);
  }
  function arch(parent,x,y,r,z){
    for(let j=0;j<11;j++){
      const a=(j+.5)*PI/11;
      box(j===5?cream:stone,x+r*cos(a),y+r*sin(a),z,.091,2*r*sin(PI/22)+.007,.087,parent).rotation.z=a;
    }
  }
  for(let j=0;j<4;j++){
    const g=kit.group(0,0,0,p);
    g.rotation.y=j*PI/2;
    const depth=j%2?3.615:1.41;
    for(const x of j%2?[-.84,0,.84]:[-3.073,-2.302,-1.531,1.531,2.302,3.073]){
      for(const h of [1.12,2.828]){
        const glass=(j+Math.round(x*10))%3?glow:iron;
        box(iron,x,h,depth,.534,.927,.068,g);
        box(glass,x,h,depth+.047,.445,.861,.031,g);
        cyl(glass,x,h+.423,depth+.047,.226,.028,.226,g).rotation.x=PI/2;
        arch(g,x,h+.423,.27,depth+.081);
        for(const i of [-1,1])box(clay,x+i*.277,h,depth+.063,.074,.909,.075,g);
        box(iron,x,h+.08,depth+.082,.041,1.064,.031,g);
        for(const y of [-.083,.388])box(iron,x,h+y,depth+.092,.511,.031,.033,g);
        box(cream,x,h-.47,depth+.074,.639,.072,.142,g);
      }
    }
  }
  box(brick,0,2.248,1.489,2.265,3.757,.467,p);
  box(cream,0,1.312,1.759,2.18,1.878,.317,p);
  box(0x512a21,0,1.02,1.929,1.029,1.291,.069,p);
  cyl(iron,0,1.623,1.932,.516,.079,.516,p).rotation.x=PI/2;
  arch(p,0,1.623,.561,2);
  for(const k of [-1,1]){
    box(0x763d28,k*.246,.979,1.982,.453,1.17,.055,p);
    ball(cream,k*.077,1.014,2.028,.034,.034,.032,p);
    box(iron,k*.781,1.469,2,.071,.362,.138,p);
    ball(glow,k*.781,1.601,2.113,.077,.138,.077,p);
    box(iron,k*.397,3.138,1.764,.513,1.311,.054,p);
    box(glow,k*.397,3.138,1.81,.39,1.226,.057,p);
    for(const y of [2.96,3.33])box(iron,k*.397,y,1.859,.422,.054,.044,p);
  }
  for(const y of [2.298,4.075,4.221])box(cream,0,y,1.748,2.387,.121,.681,p);
  for(let k=-1;k<=1;k++){
    box(cream,k*.883,3.193,1.982,.166,1.68,.177,p);
    for(const h of [2.451,3.954])box(stone,k*.883,h,1.983,.251,.143,.253,p);
  }
  for(let j=-6;j<=6;j++)box(cream,j*.137,2.56,2.015,.036,.366,.058,p);
  box(cream,0,2.774,2.018,1.886,.073,.102,p);
  for(let i=0;i<12;i++)box(stone,0,4.263+i*.052,1.746,2.27-i*.191,.06,.611,p);
  for(const k of [-1,1])box(cream,k*.605,4.578,1.797,1.431,.097,.667,p).rotation.z=-k*.489;
  cyl(cream,0,4.477,2.081,.144,.071,.144,p).rotation.x=PI/2;
  for(let j=0;j<3;j++)box(stone,0,.308-.132*j,2.119+j*.185,1.892+.124*j,.139,.214,p);
}

function shelter(kit,p){
  const {box,cyl,group,rod}=kit;
  for(const k of [-1,1]){
    cyl(teal,k*1.409,1.088,0,.068,2.488,.068,p);
    rod(teal,[k*1.409,1.797,0],[k*1.409,2.262,.663],.043,p);
    box(iron,k*.887,.164,.277,.094,.606,.277,p);
  }
  box(teal,0,2.347,.241,3.43,.147,1.266,p);
  box(glow,0,2.251,.578,2.996,.044,.075,p);
  box(cream,0,1.416,0,2.877,1.373,.124,p);
  for(const k of [-1,1]){
    const panel=group(0,0,0,p);
    if(k<0)panel.rotation.y=PI;
    label(kit,panel,'阅 马 场',0,1.821,.076,2.75,'#125540','#fff5ce',93);
    label(kit,panel,'64 路  ·  内环',0,1.421,.076,2.09,'#fff3d1','#154d52',56);
    label(kit,panel,'1 路电车  ·  六渡桥',0,1.118,.076,2.09,'#fff3d1','#154d52',56);
    box(iron,0,.847,.078,2.223,.027,.014,panel);
    for(let j=-4;j<=4;j++)box(j===0?0xba301c:teal,j*.279,.847,.098,.07,.105,.034,panel);
  }
  for(let j=0;j<3;j++)box(0xc17e46,0,.46,.17+.154*j,2.411,.089,.143,p);
  neighbour(kit,p,1.043,.293,0,0x428079,true);
  neighbour(kit,p,-1.034,.293,0,0xd17b31,true);
  {
    const umbrella=group(-.163,.02,.561,p);
    umbrella.rotation.z=-.236;
    rod(iron,[0,0,0],[0,.957,0],.021,umbrella);
    kit.cone(0x265898,0,.382,0,.126,.752,.126,umbrella).rotation.x=PI;
    cyl(cream,0,.589,0,.094,.046,.094,umbrella);
  }
}

function lamp({rod,cyl,ball},p){
  cyl(iron,0,1.395,0,.041,3.19,.041,p);
  cyl(teal,0,.316,0,.119,.796,.119,p);
  for(const k of [-1,1]){
    rod(iron,[0,2.748,0],[k*.267,2.94,0],.035,p);
    rod(iron,[k*.267,2.94,0],[k*.423,2.776,0],.033,p);
    cyl(iron,k*.423,2.77,0,.147,.071,.147,p);
    ball(glow,k*.423,2.611,0,.135,.161,.135,p);
  }
  ball(cream,0,3.012,0,.073,.116,.073,p);
}

export function yuemachang(kit,walls){
  const {group,box,cyl,rock,rod}=kit;
  function at(u,v,angle=0,r=0){
    const [x,y,z]=site(u,v),p=group(x,y,z);
    p.rotation.y=-origin.a+angle;
    if(r)walls.push([x,z,r,r,y+3,true]);
    return p;
  }
  for(const [x,z] of hillTrees){
    const g=group(x,elevation(x,z),z);
    cyl(0x6d543c,0,1.03,0,.107,2.11,.107,g);
    for(let j=0;j<5;j++)rock(j%2?0x4c7c37:0x759b42,.623*sin(j*2.4),2.145+j*.149,.625*cos(j*2.4),.831,.836,.813,g);
    walls.push([x,z,.124,.124,elevation(x,z)+2,true]);
  }
  for(const [x,z] of [[-3.87,46.19],[-.42,49.08],[-2.48,52.756],[-.77,57.21],[-3.892,61.358]].map(across)){
    lamp(kit,group(x,elevation(x,z)+.12,z));
    walls.push([x,z,.096,.096,elevation(x,z)+3,true]);
  }
  redHouse(kit,at(6.482,10.791,PI));
  shelter(kit,at(2.3,6.31,PI));
  const guide=at(-2.47,8.275,PI,.064);
  cyl(iron,0,.841,0,.038,1.729,.038,guide);
  label(kit,guide,'黄鹤楼  ↗',0,1.507,.053,1.36,'#204d40','#ffe3ae',133);
  const pole=at(5.92,3.979,0,.114);
  cyl(teal,0,1.197,0,.056,2.689,.056,pole);
  for(const k of [-1,1]){
    const face=group(0,0,0,pole);
    face.rotation.y=k*PI/2;
    label(kit,face,'阅马场',0,2.156,.082,1.326,'#fff2cf','#145345',176);
  }
  for(const [u,v] of [[-7.37,4.171],[-1.994,5.82],[5.063,6.491],[10.057,7.04]])lamp(kit,at(u,v,0,.111));
  for(const [u,v] of [[-7,6.052],[10.635,8.424]]){
    const g=at(u,v,0,.217);
    cyl(stone,0,.08,0,.437,.283,.437,g);
    cyl(0x795138,0,1.462,0,.151,2.951,.151,g);
    for(let j=0;j<7;j++){
      const a=j*2.399;
      rod(0x78553c,[0,1.597,0],[.79*sin(a),2.708,.79*cos(a)],.092,g);
      rock([0x648835,0x79973d,0x477542][j%3],.818*sin(a),2.969+.312*(j%3),.817*cos(a),.899,.81,.87,g);
    }
  }
  for(const k of [-1,1]){
    const bed=at(6.482+k*2.316,8.162);
    box(stone,0,.075,0,2.24,.451,.794,bed);
    for(let j=-5;j<=5;j++){
      rock(0x4d7d33,j*.199,.375,.035,.205,.227,.318,bed);
      rock(j%2?0xf4b931:0xe95139,j*.193,.594,.113*cos(j),.097,.084,.094,bed);
      box(iron,j*.201,.419,-.417,.03,.433,.029,bed);
    }
    box(iron,0,.582,-.412,2.211,.035,.042,bed);
  }
  neighbour(kit,at(3.161,7.463),0,0,.663,0x3f7393);
  neighbour(kit,at(6.991,7.904),0,0,PI,0xa4402b);
  const bounds=[[6.482,10.791,3.67,1.473],[6.482,8.942,1.203,.677],
    [2.3,6.152,1.5,.361],[4.166,8.162,1.123,.413],[8.798,8.162,1.123,.413]];
  return {site,clear(x,z,h=0){
    const dx=x-origin.x,dz=z-origin.z;
    if(h>6||Math.abs(dx)>19||Math.abs(dz)>20)return true;
    const u=c*dx+s*dz,v=c*dz-s*dx;
    return !bounds.some(([a,b,w,d])=>Math.abs(u-a)<w+.28&&Math.abs(v-b)<d+.28);
  }};
}
