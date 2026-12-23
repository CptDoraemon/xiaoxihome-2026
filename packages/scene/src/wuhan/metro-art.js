import {label} from './shop-sign.js';
const {sin,cos,PI}=Math;
const gold=0xd69c46,cream=0xffedce,brick=0xa94029,iron=0x203847,green=0x16615e;
const warm='!#ffeeaa';

// The clock sits on the island in the atrium. The bridge remains visible below.
function customs(kit,g){
  const {box,cyl,group}=kit;
  const tower=group(0,0,0,g);
  tower.name='江汉关钟楼';
  box(cream,0,-1.3,0,1.09,3.02,1.04,tower);
  for(const k of [-1,1])for(const s of [-1,1])
    box(gold,k*.51,-1.32,s*.5,.121,3.12,.12,tower);
  for(let j=0;j<4;j++){
    const face=group(0,0,0,tower);face.rotation.y=j*PI/2;
    for(const u of [-.25,0,.25])box(iron,u,-1.33,.55,.139,1.98,.06,face);
    box(iron,0,.867,.572,1.15,1.12,.17,face);
    cyl(gold,0,.867,.671,.543,.068,.543,face).rotation.x=PI/2;
    cyl(warm,0,.867,.717,.486,.04,.486,face).rotation.x=PI/2;
    for(let h=0;h<12;h++){
      const a=h*PI/6;
      box(iron,.404*sin(a),.867+.404*cos(a),.749,.027,.089,.014,face).rotation.z=-a;
    }
    for(const [a,l] of [[1.04,.358],[-1.04,.245]]){
      box(iron,l*.5*sin(a),.867+l*.5*cos(a),.769,.041,l,.022,face).rotation.z=-a;
    }
  }
  for(const [y,w] of [[-.31,1.36],[.24,1.55],[1.49,1.57],[1.62,1.33],[1.75,1.12]])
    box(y>1.5?green:gold,0,y,0,w,.119,w,tower);
  kit.cone(green,0,2.067,0,.659,.58,.659,tower);
  cyl(gold,0,2.545,0,.03,.61,.03,tower);
}

function riverMap(kit,g){
  const {box,rod}=kit;
  const p=kit.group(0,-2.114,-5.26,g);
  box(iron,0,0,0,8.98,2.82,.12,p);
  for(let i=-12;i<=12;i++){
    const x=i*.34,y=.424*sin(x*1.14);
    for(const k of [-1,1]){
      const h=1.12-k*y;
      box(i%3?0xb28b61:0xd2b689,x,k*(1.26-h/2),.097,.298,h,.04,p);
    }
    if(i<12)rod(0x69c6cc,[x,y,.136],[x+.34,.424*sin((x+.34)*1.14),.136],.074,p);
  }
  for(const [x,s] of [[-2.65,'六渡桥'],[0,'江汉路'],[2.65,'江汉关']]){
    const y=.424*sin(x*1.14);
    kit.ball(warm,x,y,.241,.105,.105,.071,p);
    label(kit,p,s,x,y+.438,.19,1.26,'#563520');
  }
}

function hankou(kit,g){
  const {box,group,cyl}=kit;
  customs(kit,g);
  riverMap(kit,g);
  // Ribbed art glass and the brick arcade frame the double-height opening.
  for(let j=-6;j<=6;j++){
    for(let k=-3;k<=3;k++){
      const color=[warm,'!#71c9c7','!#ffaf75','!#fff6d7'][(Math.abs(j)+Math.abs(k))%4];
      box(color,j*.72,3.701,k*.82,.684,.043,.775,g);
    }
  }
  for(const k of [-1,1]){
    const row=group(k*3,0,0,g);row.rotation.y=k*PI/2;
    for(const u of [-3,0,3]){
      box(brick,u,-.32,0,.282,6.51,.279,row);
      for(const y of [-3.29,.86,1.9,3.19])box(gold,u,y,0,.366,.12,.361,row);
    }
    for(const u of [-1.5,1.5])for(let j=0;j<15;j++){
      const a=PI*(j+.5)/15;
      box(j%2?brick:0xca6744,u+1.49*cos(a),1.86+1.49*sin(a),0,.319,.323,.267,row).rotation.z=a;
    }
    for(const u of [-1.5,1.5]){
      cyl(gold,u,3.018,0,.022,.743,.022,row);
      kit.ball(warm,u,2.623,0,.174,.194,.17,row);
    }
  }
  const bar=group(6.75,-4,5.47,g);
  bar.rotation.y=PI;
  box(0x824731,0,.492,0,1.92,.978,.675,bar);
  box(cream,0,1.011,0,2.04,.09,.76,bar);
  box(iron,.38,1.32,0,.735,.516,.467,bar);
  for(let j=0;j<3;j++){
    cyl(cream,-.78+j*.22,1.18,.15,.087,.237,.067,bar);
    cyl(0x54311f,-.78+j*.22,1.301,.15,.079,.018,.079,bar);
  }
  label(kit,bar,'江城咖啡',0,2.21,0,1.94,'#135045');
}

function wusheng(kit,g){
  const {box,group,cyl,rod}=kit;
  const lake=0x2085a2,tile=0x9cc8ca;
  // A cutaway deck on stone piers with shallow ribs below the road.
  const bridge=group(0,.405,0,g);
  bridge.name='江汉一桥浮雕';
  for(const k of [-1,1]){
    const z=k*.39;
    for(const x of [-2.32,0,2.32]){
      box(0xc1a488,x,-1.544,z,.212,3.06,.233,bridge);
      box(cream,x,-.279,z,.324,.364,.274,bridge);
    }
    for(const x of [-2.32,0]){
      const arch=t=>[x+2.32*t,-.69+1.965*t*(1-t),z];
      for(let j=0;j<12;j++)rod(lake,arch(j/12),arch((j+1)/12),.075,bridge);
    }
    for(let j=-8;j<=8;j++)box(iron,j*.302,.108,z,.025,.228,.027,bridge);
    box(cream,0,.225,z,4.92,.048,.044,bridge);
    for(const x of [-1.94,-.51,.81,1.94]){
      cyl(iron,x,.28,z,.014,.554,.014,bridge);
      box(warm,x,.536,z,.111,.074,.062,bridge);
    }
  }
  box(cream,0,-.09,0,5.04,.175,.891,bridge);
  box(iron,0,.002,0,4.99,.031,.731,bridge);
  const bus=group(-.55,.032,.174,bridge);
  box(0xcc3c26,0,.158,0,1.05,.236,.286,bus);
  box(cream,0,.36,0,1.051,.204,.29,bus);
  for(let j=-2;j<=2;j++)for(const y of [.21,.382])box(iron,j*.19,y,0,.159,.106,.301,bus);
  for(const x of [-.331,.331])cyl(iron,x,.072,0,.077,.32,.077,bus).rotation.x=PI/2;
  label(kit,bridge,'64',-.524,.28,0,.194,'#1a3639','#ffe87e',241).rotation.y=-PI/2;
  for(let j=-4;j<=4;j++){
    const a=j*.45;
    box(j%2?lake:tile,a,3.176,0,.415,.16,6.17,g);
    box('!#e5ffff',a,3.086,0,.061,.043,5.92,g);
    for(const k of [-1,1])rod(iron,[a,3.2,2.71*k],[a,3.89,2.71*k],.022,g);
  }
  for(const side of [-1,1]){
    const wall=group(7.768*side,-2.118,0,g);
    wall.rotation.y=-side*PI/2;
    for(let j=-10;j<=10;j++)for(let r=0;r<4;r++)
      box((j+r)%2?tile:lake,j*.462,.447*r-1.21,0,.45,.434,.035,wall);
    label(kit,wall,side<0?'老汉口  ·  过早去':'热干面   豆皮   面窝',0,.13,.076,4.96,'#185a78','#fff0c6',142);
  }
  const kiosk=group(6.73,-4,5.59,g);
  kiosk.rotation.y=PI;
  box(green,0,.69,0,1.88,1.38,.478,kiosk);
  for(let j=0;j<5;j++){
    const x=(j-2)*.346;
    box(cream,x,1.173,.288,.314,.463,.102,kiosk).rotation.x=-.13;
    for(let k=0;k<4;k++)box(iron,x,1.061+k*.056,.377,.242,.017,.016,kiosk);
    box(brick,x,1.334,.346,.25,.051,.019,kiosk);
  }
  label(kit,kiosk,'报刊亭',0,1.855,.04,1.76,'#136053');
}

export function stationArt(kit,g,i){
  if(i===0)wusheng(kit,g);
  if(i===1)hankou(kit,g);
}
