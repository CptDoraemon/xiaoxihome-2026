import {point} from './layout.js';
import {elevation} from './ring.js';

const [ox,oz]=point([167,472]);
const {PI,sin,cos,abs}=Math;
const ink=0x293945,wood=0x995634,honey=0xd69a54,ivory=0xfff2cc,brick=0xe0b67f;
const red=0xd43729,teal=0x287971,mint=0x88bba4,blue=0x377cb2,skin=0xffbd86;
const door=5.6,front=-5.35,back=-12.22;

function stationery({T,group,box,rod,cyl,ball,rock},yard){
  const stall=group(-2.98,0,.76,yard);
  stall.name='文具摊';
  const pole=-.43;
  cyl(wood,pole,1.28,-.41,.036,2.48,.036,stall);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    const panel=new T.Mesh(new T.CylinderGeometry(.065,1.26,.43,1,1,true,a,PI/6),
      new T.MeshStandardMaterial({color:i%2?ivory:red,side:T.DoubleSide}));
    panel.position.set(pole,2.29,-.41);
    stall.add(panel);
    const t=a+PI/12;
    box(i%2?ivory:red,pole+1.216*sin(t),2.02,-.41+1.216*cos(t),.656,.13,.035,stall).rotation.y=t;
  }
  box(wood,0,.72,0,1.93,.08,.76,stall);
  for(const s of [-1,1])for(const k of [-1,1]){
    rod(wood,[s*.81,.13,k*.29],[s*.46,.71,k*.29],.045,stall);
    rod(wood,[s*.46,.13,k*.29],[s*.81,.71,k*.29],.045,stall);
  }
  const colors=[red,0xffbb29,blue,0x40916d,0xef96a7];
  for(let i=0;i<3;i++){
    const x=-.29+i*.215;
    cyl([0xb6b7a7,ivory,blue][i],x,.865,-.19,.092,.21,.092,stall);
    for(let j=0;j<7;j++){
      const a=j*2.4,u=x+.079*cos(a),z=-.19+.078*sin(a),y=1.17+.042*cos(j*3);
      rod(colors[(i+j)%5],[x+.032*cos(a),.9,-.19+.032*sin(a)],[u,y,z],.013,stall);
      cyl(0xf7a997,u,y,z,.014,.037,.014,stall);
    }
  }
  for(let j=0;j<7;j++){
    const x=.584+.012*sin(j);
    box(ivory,x,.78+j*.033,-.16,.408,.03,.297,stall);
    box(j%2?0x99bf94:0x8bb8ce,x,.796+j*.033,-.16,.415,.007,.303,stall);
  }
  box(ivory,.59,1,-.166,.21,.005,.112,stall);
  for(let i=0;i<4;i++)box(honey,-.86+i*.345,.81,.18,.019,.1,.33,stall);
  for(const s of [-1,1])box(honey,-.345,.81,.18+s*.159,1.05,.1,.018,stall);
  for(let i=0;i<9;i++){
    const x=-.74+i%3*.34,z=.09+.087*Math.floor(i/3);
    box(colors[i%5],x,.817,z,.161,.07,.07,stall);
    box(ivory,x+.02,.821,z,.068,.074,.072,stall);
  }
  box(blue,.54,.797,.18,.54,.072,.22,stall);
  box(ivory,.54,.836,.18,.507,.011,.19,stall);
  box(blue,.54,.923,.061,.532,.19,.02,stall).rotation.x=-.24;
  for(let i=0;i<3;i++)rod(colors[i],[.33,.855,.13+i*.05],[.74,.855,.13+i*.05],.014,stall);
  // Sticker cards clipped to the umbrella stay.
  rod(ink,[-1.3,1.83,.03],[.38,1.83,.03],.011,stall);
  for(let j=0;j<5;j++){
    const x=-.83+j*.236;
    box(ivory,x,1.645,.036,.205,.32,.012,stall);
    box(wood,x,1.806,.048,.037,.077,.031,stall);
    for(const s of [-1,1]){
      const y=1.643+s*.069;
      box(colors[(j+s+5)%5],x,y,.049,.127,.051,.013,stall);
      box(colors[(j+s+5)%5],x,y+.037,.049,.074,.032,.012,stall);
      for(const k of [-1,1])ball(ink,x+k*.04,y-.023,.062,.017,.017,.008,stall);
    }
  }
  box(0xad6171,-.73,1.019,-.39,.432,.54,.29,stall);
  ball(skin,-.73,1.367,-.306,.168,.18,.163,stall);
  rock(0x422d31,-.73,1.45,-.351,.204,.152,.174,stall);
  for(const s of [-1,1]){
    box(ink,-.73+s*.106,.435,-.49,.147,.71,.151,stall);
    box(wood,-.73+s*.106,.129,-.456,.16,.099,.222,stall);
    ball(ink,-.73+s*.062,1.36,-.155,.012,.018,.009,stall);
    rod(skin,[-.73+s*.185,1.12,-.31],[-.73+s*.125,.832,-.105],.057,stall);
  }
}

function classroom(kit,yard,solid){
  const {box,group,cyl,rod,rock,ball,placard}=kit;
  let room=group(door,0,front,yard);
  room.name='小学教室';
  const depth=front-back;
  const block=(x,z,w,d,h)=>solid(door+x,front+z,w,d,h);
  box(0xc1b39e,0,.035,-depth/2,8.85,.15,depth,room);
  for(let i=-4;i<=4;i++)box(0x9d9788,i,.112,-depth/2,.012,.003,depth,room);
  for(let i=1;i<7;i++)box(0x9d9788,0,.112,-i,8.8,.003,.012,room);
  box(ivory,0,1.71,-depth,8.88,3.42,.16,room);
  box(mint,0,.61,-depth+.09,8.85,1.22,.035,room);
  block(0,-depth,8.88,.16,6.8);
  for(const s of [-1,1]){
    const x=s*4.36;
    block(x,-depth/2,.16,depth,6.8);
    block(2.67*s,0,3.46,.16,6.8);
    box(mint,x,.52,-depth/2,.16,1.04,depth,room);
    box(ivory,x,3.04,-depth/2,.16,.67,depth,room);
    for(let i=0;i<=12;i++)box(teal,x,1.85,-depth*i/12,.11,1.79,.055,room);
    for(const h of [1.04,2.23,2.7])box(teal,x,h,-depth/2,.112,.055,depth,room);
    box(brick,2.67*s,.54,0,3.46,1.08,.16,room);
    box(mint,2.67*s,.54,-.09,3.46,1.08,.036,room);
    for(let i=0;i<7;i++)box(teal,s*(.97+i*.566),1.84,0,.046,1.61,.13,room);
    for(const h of [1.07,2.25,2.61])box(teal,2.67*s,h,0,3.46,.058,.15,room);
    box(wood,s*.94,1.37,0,.124,2.74,.19,room);
  }
  box(ivory,0,2.97,0,8.88,.72,.17,room);
  box(ivory,0,3.39,-depth/2,9,.18,depth+.39,room);
  kit.sign('教 室',0,2.92,.1,1.9,room);
  // Two exterior gallery floors above the walk-in classroom.
  box(brick,0,5.62,-depth/2,8.84,4.4,depth,room);
  for(let i=0;i<2;i++){
    const h=3.49+i*2.18;
    for(const s of [-1,1])for(let j=1;j<=4;j++){
      box(ivory,s*4.43,h+1,-j*1.4,.075,1.4,1.09,room);
      for(const k of [-1,1])box(0x4a6978,s*4.48,h+1,-j*1.4+k*.23,.045,1.23,.412,room);
    }
    box(ivory,0,h,.36,9.02,.15,1.13,room);
    for(let j=-3;j<=3;j++){
      box(ivory,j*1.21,h+.96,.04,1.09,1.52,.11,room);
      for(const s of [-1,1])box(0x4a6978,j*1.21+s*.235,h+.96,.11,.422,1.33,.06,room);
      if(j%2)box(ivory,j*1.21,h+1.07,.849,.116,2.15,.13,room);
      else for(let k=-2;k<=2;k++)rock(k%2?0x558942:0xe67159,j*1.21+k*.185,h+.35,.64,.16,.23,.17,room);
    }
    for(let j=-20;j<=20;j++)box(ink,j*.214,h+.4,.87,.024,.74,.036,room);
    box(ink,0,h+.785,.87,8.69,.066,.06,room);
  }
  box(ivory,0,7.88,-depth/2+.33,9.2,.22,depth+1.28,room);
  room=group(0,0,0,room);
  room.userData.furnishings=true;
  const board=document.createElement('canvas');
  board.width=1024;board.height=320;
  const c=board.getContext('2d');
  c.fillStyle='#1d4942';c.fillRect(0,0,1024,320);
  c.fillStyle='#fff4ca';c.font='64px serif';c.textAlign='center';c.fillText('数  学',512,79);
  c.strokeStyle='#f6f2d7';c.lineWidth=5;c.beginPath();
  c.moveTo(143,244);c.lineTo(223,113);c.lineTo(303,244);c.lineTo(143,244);
  c.moveTo(429,129);c.lineTo(595,129);c.lineTo(595,243);c.lineTo(429,243);c.lineTo(429,129);
  c.moveTo(865,182);c.bezierCurveTo(865,88,725,88,725,182);c.bezierCurveTo(725,276,865,276,865,182);c.stroke();
  box(wood,0,1.754,-depth+.15,5.02,1.65,.12,room);
  placard(board,0,1.754,-depth+.216,4.88,room);
  box(honey,0,.941,-depth+.25,5.02,.07,.15,room);
  box(wood,0,.523,-5.69,1.56,.89,.59,room);
  box(honey,0,.99,-5.69,1.76,.087,.73,room);
  block(0,-5.69,1.72,.67,1.04);
  cyl(ivory,-.47,1.131,-5.71,.077,.19,.077,room);
  box(ivory,.17,1.052,-5.7,.43,.034,.28,room);
  for(const x of [-2.14,2.14]){
    const fan=group(x,2.77,-3.51,room);
    cyl(ink,0,.265,0,.024,.556,.024,fan);
    cyl(teal,0,0,0,.16,.13,.16,fan);
    for(let i=0;i<3;i++){
      const a=i*PI*2/3;
      box(teal,.53*sin(a),0,.53*cos(a),.153,.034,.82,fan).rotation.y=a;
    }
    kit.animate.push(t=>fan.rotation.y=t*2.4);
    for(const z of [-1.64,-5.47]){
      box(ink,x,3.14,z,1.8,.071,.21,room);
      box('!#fff1be',x,3.091,z,1.74,.056,.16,room);
    }
  }
  for(let row=0;row<3;row++)for(const x of [-3,-1.49,1.49,3]){
    const z=-1.63-row*1.28;
    block(x,z+.24,1.09,1.02,1.36);
    for(const s of [-1,1]){
      box(ink,x+s*.43,.411,z,.04,.596,.39,room);
      box(ink,x+s*.21,.31,z+.521,.036,.4,.295,room);
    }
    box(honey,x,.74,z,1.09,.078,.568,room);
    box(wood,x,.602,z,.96,.19,.48,room);
    box(wood,x,.52,z+.53,.53,.056,.42,room);
    box(wood,x,.723,z+.73,.54,.42,.059,room);
    box(ivory,x,.79,z,.38,.019,.25,room);
    box(blue,x+.307,.801,z,.025,.022,.245,room).rotation.y=.35;
    if(!row&&x>0){
      rock(red,x,.706,z+.864,.236,.283,.136,room);
      box(0xe24c38,x,.654,z+.954,.28,.176,.062,room);
      continue;
    }
    box(ivory,x,.824,z+.457,.375,.49,.267,room);
    ball(skin,x,1.19,z+.423,.178,.184,.171,room);
    rock(0x38282b,x,1.264,z+.456,.212,.159,.204,room);
    if(x<0)for(const s of [-1,1])ball(ink,x+s*.151,1.18,z+.569,.082,.112,.079,room);
    box(red,x,.996,z+.594,.154,.154,.026,room).rotation.z=PI/4;
    for(const s of [-1,1]){
      box(blue,x+s*.092,.535,z+.306,.142,.131,.372,room);
      box(blue,x+s*.092,.361,z+.16,.12,.318,.12,room);
      box(ivory,x+s*.092,.161,z+.109,.139,.1,.229,room);
      const hand=!row&&x===-1.49&&s===1?[x+.32,1.58,z+.3]:[x+s*.156,.828,z+.108];
      rod(skin,[x+s*.174,.985,z+.42],hand,.054,room);
      ball(skin,...hand,.067,.078,.053,room);
    }
  }
  block(1.75,-5.98,.53,.42,1.84);
  box(0x785678,1.75,.639,-5.98,.41,1.02,.316,room);
  box(ivory,1.75,1.25,-5.98,.434,.512,.31,room);
  ball(skin,1.75,1.694,-5.99,.197,.218,.195,room);
  rock(0x38272a,1.75,1.784,-6.04,.23,.176,.207,room);
  ball(ink,1.93,1.845,-6.14,.124,.125,.13,room);
  for(const s of [-1,1])ball(ink,1.75+s*.07,1.69,-5.805,.014,.022,.011,room);
  rod(skin,[1.56,1.44,-6],[1.23,1.71,-6.56],.062,room);
  rod(ivory,[1.23,1.71,-6.56],[1.2,1.74,-6.66],.017,room);
  rod(skin,[1.954,1.4,-6],[1.85,1.19,-5.7],.059,room);
  box(blue,1.83,1.19,-5.66,.33,.048,.24,room);
}

export function primary(kit,walls,body){
  const {box,group,sign,rod,rock,part}=kit;
  const yard=group(ox,0,oz);
  yard.name='小学';
  const solid=(x,z,w,d,h)=>walls.push([ox+x,oz+z,w/2,d/2,h]);
  stationery(kit,yard);
  solid(-2.98,.76,1.95,.78,2.49);
  for(const s of [-1,1]){
    const x=s*1.69;
    box(brick,x,1.16,0,.45,2.32,.46,yard);
    box(ivory,x,2.34,0,.555,.113,.538,yard);
    solid(x,0,.45,.5,2.4);
    box(wood,x,.53,-.83,.091,.82,1.59,yard);
    for(let j=0;j<9;j++)box(ink,x,1.43,-.15-j*.18,.046,1.03,.036,yard);
    for(const h of [.95,1.85])box(ink,x,h,-.83,.076,.062,1.64,yard);
    solid(x,-.83,.095,1.61,1.94);
  }
  box(ivory,-1.69,1.462,.24,.372,.93,.043,yard);
  for(const [i,letter] of ['小','学'].entries())sign(letter,-1.69,1.66-i*.395,.266,.344,yard);
  function fence(x,z,w,d){
    box(brick,x,.252,z,w,.86,d,yard);
    box(ivory,x,.708,z,w+.06,.096,d+.06,yard);
    box(ink,x,1.327,z,w,.048,d,yard);
    const n=Math.ceil(Math.max(w,d)/.246);
    for(let i=0;i<=n;i++){
      const t=i/n-.5;
      box(ink,x+(w>d?w*t:0),1.038,z+(d>w?d*t:0),.036,.588,.038,yard);
    }
    solid(x,z,w,d,1.36);
  }
  fence(11.75,0,19.8,.137);
  fence(21.6,-1.14,.14,2.28);
  fence(21.6,-8.69,.14,6.98);
  fence(17.7,-12.2,7.8,.14);
  fence(10.54,-12.2,1.14,.14);
  fence(.15,-12.2,2,.14);
  fence(-.85,-9.4,.14,5.6);
  fence(-1.665,-6.6,1.63,.14);
  fence(-2.48,-3.3,.14,6.6);
  fence(-2.17,0,.63,.14);
  for(const [x,z] of [[-.94,-3.68],[-.31,-9.3],[2.83,-1.27],[9.21,-1.21],[11.49,-6.87],[19.94,-10.72],[20.56,-1.4]]){
    const y=elevation(ox+x,oz+z);
    rod(0x81613f,[x,y-.1,z],[x,y+2.9,z],.19,yard);
    solid(x,z,.37,.37,3);
    for(let j=0;j<6;j++){
      const a=j*2.4+x,u=x+sin(a)*1.18,v=z+cos(a)*1.18,h=y+3.22+j*.24+(x<0&&z<-7?1.1:0);
      rod(0x90714d,[x,y+1.97,z],[u,h,v],.083,yard);
      rock([0x488548,0x659c40,0x94b443,0x5d9440,0xaaba3c,0x81ab3d][j],u,h,v,1.48,1.07,1.42,yard);
    }
  }
  for(let i=0;i<14;i++)box(i%2?0xe4c79f:0xe8d3b0,0,.058,1.39-i*.42,2,.082,.412,yard);
  for(let i=0;i<13;i++)box(i%2?0xe4c79f:0xe8d3b0,5.61,.058,-1.97-i*.26,2.21,.082,.254,yard);
  box(0xc5ae86,5.52,.048,-3.49,10.92,.068,1.78,yard);
  box(0x5e9f82,15.89,-.126,-6.52,7.22,.42,9.52,yard);
  for(const s of [-1,1]){
    box(ivory,15.89+s*3.21,.092,-6.52,.046,.012,8.81,yard);
    box(ivory,15.89,.092,-6.52+s*4.4,6.47,.012,.046,yard);
  }
  box(ivory,15.89,.092,-6.52,6.47,.012,.046,yard);
  part('ring',ivory,15.89,.1,-6.52,1,1,.12,yard).rotation.x=PI/2;
  rod(teal,[15.89,.08,-11.03],[15.89,2.67,-11.03],.083,yard);
  solid(15.89,-11.03,.17,.17,2.74);
  box(ivory,15.89,2.43,-10.91,1.42,.92,.089,yard);
  box(teal,15.89,2.43,-10.85,.72,.501,.04,yard);
  box(ivory,15.89,2.43,-10.819,.64,.42,.028,yard);
  part('ring',red,15.89,2.23,-10.57,.23,.23,.48,yard).rotation.x=PI/2;
  classroom(kit,yard,solid);
  const p=body.position;
  let browsing=false;
  function action(){
    if(browsing)return '离开';
    return p.z>oz+1.38&&p.z<oz+2.72&&p.x>=ox-4.37&&p.x<=ox+.11?'看看文具':'';
  }
  function closeup(camera){
    camera.position.set(ox-2.52,1.538,oz+.76+1.24*Math.max(1,1.08/camera.aspect));
    camera.lookAt(ox-2.98,1.199,oz+.76);
  }
  return {action,closeup,get browsing(){return browsing},
    floor(x,z,grade){
      x-=ox;
      z-=oz;
      if(abs(x-door)<4.425&&z<front&&z>back)return Math.max(grade,.11);
      if(abs(x-15.89)<3.61&&abs(z+6.52)<4.76)return Math.max(grade,.084);
      return grade;
    },
    toggle(){browsing=!browsing},
    reset(){browsing=false},
    frame(camera,focus){
      if(browsing)closeup(camera);
      else if(abs(p.x-ox-door)<4.39&&p.z<oz+front+.24&&p.z>oz+back){
        camera.position.copy(focus);
        camera.rotateX(.15);
        camera.position.y=Math.min(2.98,p.y+1.15);
      }else return false;
      body.visible=false;
      return true;
    }
  };
}
