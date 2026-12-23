import {clockHands} from './customs.js';
import {label} from './shop-sign.js';
const {sin,cos,PI}=Math;
const gold=0xd69c46,cream=0xffedce,brick=0xa94029,iron=0x203847,green=0x16615e;
const warm='!#ffeeaa';

// The clock sits on the island in the atrium. The bridge remains visible below.
function customs(kit,g){
  const {box,cyl,group}=kit;
  const faces=[];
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
    const hands=[.245,.358].map((length,i)=>{
      const pivot=group(0,.867,.769+i*.022,face);
      box(iron,0,length/2,0,.041,length,.018,pivot);
      return pivot;
    });
    faces.push(hands);
  }
  g.userData.clock=clockHands(faces);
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
  g.userData.coffee=coffeeBar(kit,g);
}

function coffeeBar(kit,g){
  const {box,group,cyl,ball}=kit;
  const bar=group(6.75,-4,5.47,g);
  bar.rotation.y=PI;
  const wood=0x894b32,bean=0x542718;
  box(wood,0,.492,0,1.92,.978,.675,bar);
  for(let j=-9;j<=9;j++)box(0xad663f,j*.1,.53,.344,.073,.844,.031,bar);
  box(cream,0,1.011,0,2.04,.09,.76,bar);
  box(green,0,1.956,-.329,1.96,1.88,.082,bar);
  for(const s of [-1,1])box(gold,s*.976,1.956,-.271,.059,1.9,.104,bar);
  label(kit,bar,'江城咖啡',0,2.536,-.24,1.84,'#135045');
  box(warm,0,2.239,-.181,1.88,.036,.104,bar);
  label(kit,bar,'拿铁  |  现磨',-.536,1.899,-.241,.626,'#4c291b','#ffeac0',382);
  // Brass-trimmed machine, bean hopper and drip tray.
  box(iron,.36,1.397,-.146,.873,.681,.248,bar);
  box(green,.36,1.695,.031,.882,.182,.535,bar);
  box(gold,.36,1.768,.308,.892,.035,.035,bar);
  cyl(iron,.36,1.578,.171,.102,.066,.102,bar);
  cyl(gold,.36,1.523,.171,.039,.07,.039,bar);
  box(iron,.36,1.097,.137,.84,.078,.423,bar);
  for(let j=-5;j<=5;j++)box(gold,.36+j*.07,1.14,.14,.018,.012,.361,bar);
  for(const s of [-1,1]){
    cyl(cream,.36+s*.293,1.673,.31,.055,.03,.055,bar).rotation.x=PI/2;
    box(iron,.36+s*.293,1.68,.334,.012,.045,.011,bar).rotation.z=.48*s;
  }
  cyl(bean,.587,1.907,-.032,.146,.246,.146,bar);
  cyl(iron,.587,2.042,-.032,.166,.037,.166,bar);
  const grinder=group(.587,1.924,-.032,bar);
  for(let j=0;j<9;j++)ball(0xab6940,.14*sin(j*.698),.036*sin(j*2),.14*cos(j*.698),.032,.041,.025,grinder);
  for(let j=0;j<2;j++){
    const x=-.794+.24*j;
    cyl(cream,x,1.184,.022,.096,.251,.096,bar);
    for(let k=0;k<4;k++)cyl(cream,x,1.317+k*.033,.107,.019,.107,bar);
  }
  box(wood,-.259,1.095,.149,.48,.076,.434,bar);
  const cup=group(0,0,0,bar);
  cup.name='江城拿铁';
  cyl(cream,0,.105,0,.101,.209,.101,cup);
  cyl(green,0,.099,0,.104,.106,.104,cup);
  cyl(gold,0,.098,.106,.031,.009,.031,cup).rotation.x=PI/2;
  cyl(cream,0,.211,0,.109,.018,.109,cup);
  cyl(0xb77845,0,.222,0,.096,.007,.096,cup);
  for(const s of [-1,1])ball(cream,s*.022,.226,0,.022,.004,.042,cup).rotation.y=s*.61;
  const stream=group(.36,1.42,.171,bar);
  cyl(bean,0,0,0,.015,.146,.015,stream);
  const steam=group(0,.243,0,cup);
  const wisps=[-1,0,1].map(k=>{
    const w=group(k*.042,0,0,steam);
    ball(cream,0,0,0,.009,.043,.009,w);
    return w;
  });
  let state='idle',t=0;
  function reset(){
    state='idle';t=0;
    stream.visible=steam.visible=cup.visible=false;
    grinder.rotation.y=cup.rotation.x=0;
  }
  reset();
  return {reset,
    near:(u,v)=>Math.abs(u-6.75)<1.11&&v>3.59,
    action:()=>state==='idle'?'来杯拿铁':state==='ready'?'喝拿铁':'',
    hint:()=>({brew:'咖啡制作中',ready:'拿铁好了',sip:'慢慢喝'})[state],
    interact(){
      state=state==='idle'?'brew':'sip';t=0;
    },
    update(dt,reduced,u,v){
      if(state==='idle')return;
      t+=dt;
      const ease=(a,b)=>kit.T.MathUtils.smoothstep(t,a,b);
      if(state==='brew'&&(reduced||t>=2.6)){state='ready';t=0}
      if(state==='sip'&&t>=(reduced?.45:2.1))return reset();
      const brew=state==='brew',sip=state==='sip'&&!reduced;
      const slide=brew?ease(1.93,2.6):1;
      const lift=sip?ease(0,.7)-ease(1.34,2.1):0;
      grinder.rotation.y=brew?Math.min(t,.62)*8:0;
      stream.visible=brew&&t>.62&&t<1.88;
      cup.visible=true;
      cup.position.set(.36-.619*slide+(6.75-u+.259)*lift,1.148+.227*lift,
        .171+(5.47-v-.56)*lift);
      cup.rotation.x=.48*lift;
      steam.visible=!reduced&&!sip&&(!brew||t>1.44);
      if(steam.visible)wisps.forEach((w,i)=>{
        const f=(t+i/3)%1;
        w.position.y=.029+f*.159;
        w.scale.y=sin(PI*f);
      });
    }
  };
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

function eastLake(kit,g){
  const {box,cyl,rock,group,rod}=kit;
  const bark=0x653a2c,wood=0xc88a54;
  const tree=group(0,-3.261,0,g);
  tree.name='东湖樱雨';
  cyl(0x51b8ad,0,.141,0,2.076,.277,2.076,tree);
  cyl(0x83b251,0,.298,0,.891,.2,.891,tree);
  rod(bark,[0,.29,0],[-.32,2.56,0],.244,tree);
  rod(bark,[-.32,2.56,0],[.22,4.33,.19],.187,tree);
  for(let j=0;j<12;j++){
    const a=j*2.4,r=j<8?1.72:1,h=4.11+.12*j;
    const end=[r*cos(a),h,r*sin(a)],elbow=[end[0]*.64,h-.85,end[2]*.67];
    rod(bark,[-.19,2.16+j*.143,0],elbow,.107,tree);
    rod(bark,elbow,end,.067,tree);
    for(let k=0;k<5;k++){
      const b=a+k*1.43;
      rock([0xffaeac,0xffd6c9,0xed8797,0xffebd9,0xffc2c9][k],end[0]+.42*sin(b),h+.31*cos(k*4),end[2]+.4*cos(b),.573,.359,.534,tree);
    }
    const pad=group(1.516*cos(a),.309,1.516*sin(a),tree);
    cyl(green,0,0,0,.263,.039,.263,pad);
    if(j%2)for(let k=0;k<6;k++){
      const b=k*PI/3;
      rock(0xffcfdf,.091*cos(b),.129,.091*sin(b),.066,.124,.066,pad).rotation.z=-.52*cos(b);
    }
  }
  for(let j=-10;j<=10;j++){
    const x=j*.511,h=3.368+.238*sin(x*1.49);
    box(wood,x,h,0,.143,.223,7.26,g);
    box('!#cffff2',x,h-.121,0,.055,.032,7.22,g);
  }
  for(const side of [-1,1]){
    const wall=group(7.72*side,-2.069,0,g);
    wall.rotation.y=-side*PI/2;
    for(let j=-8;j<=8;j++){
      const h=1.047+.52*sin(j*.74)+.24*cos(j*.21);
      box(0x96ceaf,j*.55,-1.36+h/2,0,.54,h,.1,wall);
      box(0x229383,j*.55,-1.53+h*.272,.083,.54,h*.52,.083,wall);
      box('!#a4ffdf',j*.55,-1.608+.13*cos(j),.164,.5,.063,.053,wall);
    }
    label(kit,wall,side<0?'磨山  ·  登高':'东湖  ·  赏樱',0,.327,.163,3.26,'#106d63');
  }
  const machine=group(6.81,-4,5.47,g);
  machine.rotation.y=PI;
  box(green,0,1.088,0,1.39,2.176,.626,machine);
  box('!#e1ffff',0,1.409,.326,1.216,1.14,.046,machine);
  for(let i=0;i<3;i++)for(let j=-3;j<=3;j++)
    cyl([0xd84832,0xf9c045,0x228181,0x358fcd][(j+3+i)%4],j*.157,1.065+i*.337,.414,.054,.23,.054,machine);
  box(iron,0,.371,.317,.824,.227,.057,machine);
  label(kit,machine,'冷饮',0,2.118,.339,.926,'#11665e');
}

export function stationArt(kit,g,i){
  if(i===0)wusheng(kit,g);
  if(i===1)hankou(kit,g);
  if(i===2)eastLake(kit,g);
}
