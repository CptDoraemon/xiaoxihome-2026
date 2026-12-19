import {point} from './layout.js';

const [ox,oz]=point([669,349]);
const {PI,sin,cos}=Math;
const white=0xfaf5e8,tile=0xd8dfe1,slate=0x324856,iron=0x202833,gold=0xe3ab46;
const wood=0xbc7740,blue=0x32539b,mint=0x8bb9a9,red=0xcd3626,glass=0x426577;
const wingX=-6.6,fieldX=9.62,fieldZ=-6.28;
const front=-5.12,back=-11.45,left=4.8,right=12.1;

function southGate({box,rod,part,placard},yard,solid){
  const stone=0xc18f79;
  for(const s of [-1,1]){
    const x=s*2.01;
    box(stone,x,1.38,0,.59,2.76,.64,yard);
    for(const y of [.18,.84,1.5,2.16,2.74])box(iron,x,y,0,.615,.041,.66,yard);
    box(slate,x,2.86,0,.92,.17,.84,yard);
    for(const k of [-1,1])box(iron,x+k*.45,2.94,0,.27,.115,.87,yard).rotation.z=k*.46;
    box(gold,x,3,0,.185,.14,.18,yard);
    solid(x,0,.61,.68,3.12);
    // Recess the open leaves just inside the two stone piers.
    for(const y of [.26,.61,1.94,2.39])box(iron,x,y,-1.17,.074,.084,1.81,yard);
    for(let j=0;j<=8;j++){
      const z=-.33-j*.21;
      box(iron,x,1.3,z,.05,2.32,.042,yard);
      rod(gold,[x,2.45,z],[x,2.55,z],.035,yard);
      if(j%2)part('ring',gold,x,2.16,z,.16,.16,.44,yard).rotation.y=PI/2;
    }
    solid(x,-1.19,.08,1.81,2.52);
    for(let j=0;j<13;j++){
      const u=s*(2.36+j*.22);
      box(iron,u,1.26,0,.044,2.31,.07,yard);
      box(gold,u,2.45,0,.085,.12,.085,yard).rotation.z=PI/4;
      if(j%2===0)for(const y of [.49,2.14])part('ring',gold,u,y,.038,.159,.159,.38,yard);
    }
    for(const y of [.26,.71,1.94,2.36])box(iron,s*3.67,y,0,2.76,.064,.09,yard);
    solid(s*3.67,0,2.76,.1,2.48);
  }
  const plaque=document.createElement('canvas');
  plaque.width=144;plaque.height=432;
  const ctx=plaque.getContext('2d');
  ctx.fillStyle='#fff4d7';ctx.fillRect(0,0,144,432);
  ctx.fillStyle='#252931';ctx.font='bold 115px serif';ctx.textAlign='center';
  ctx.fillText('中',72,170);ctx.fillText('学',72,340);
  placard(plaque,2.01,1.55,.34,.492,yard);
  function fence(x,z,w,d){
    box(stone,x,.32,z,w,.64,d,yard);
    box(white,x,.67,z,w+.04,.083,d+.04,yard);
    box(iron,x,1.39,z,w,.053,d,yard);
    const n=Math.ceil(Math.max(w,d)/.29);
    for(let j=0;j<=n;j++){
      const u=j/n-.5;
      box(iron,x+(w>d?w*u:0),1.02,z+(d>w?d*u:0),.032,.72,.032,yard);
    }
    solid(x,z,w,d,1.43);
  }
  fence(-8.29,0,6.52,.14);
  fence(-11.55,-5.75,.14,11.5);
  fence(-11.075,-11.5,.95,.14);
  fence(5.74,0,1.42,.14);
  fence(6.45,-.54,.14,1.08);
  fence(9.825,-1.08,6.75,.14);
  fence(13.2,-6.29,.14,10.42);
  fence(9.35,-11.5,7.7,.14);
}

function shelter({box,rod,part,rock},yard,solid){
  const teal=0x317872,chrome=0x9dabb3;
  for(const x of [-10,-6.75,-3.5]){
    box(teal,x,1.13,-.76,.093,2.26,.09,yard);
    for(let j=0;j<6;j++)rod(teal,[x,2.19+.33*sin(j*PI/6),-.47-j*.49],
      [x,2.19+.33*sin((j+1)*PI/6),-.47-(j+1)*.49],.05,yard);
  }
  for(let j=0;j<6;j++){
    const a=j*PI/6,b=(j+1)*PI/6;
    box(0x89b6bd,-6.75,2.22+.165*(sin(a)+sin(b)),-.47-(j+.5)*.49,6.83,.054,.535,yard)
      .rotation.x=Math.atan2(.33*(sin(b)-sin(a)),.49);
  }
  for(const x of [-8.45,-5.1])box('!#fff0c4',x,2.43,-1.95,1.74,.047,.1,yard);
  solid(-6.75,-1.79,6.66,2.19,2.54);
  for(let j=0;j<8;j++){
    const x=-9.6+j*.79,z=-1.78,color=[blue,red,teal,iron,gold,glass,iron,0x87d52a][j];
    for(const s of [-1,1]){
      const center=z+.51*s;
      part('ring',iron,x,.407,center,.315,.315,.7,yard).rotation.y=PI/2;
      part('ring',chrome,x,.407,center,.287,.287,.26,yard).rotation.y=PI/2;
      for(let k=0;k<5;k++)box(chrome,x,.407,center,.009,.568,.009,yard).rotation.x=k*PI/5;
      rod(color,[x+s*.05,.407,z+.51],[x,.85,z+.25],.032,yard);
      rod(chrome,[x+s*.05,.407,z+.51],[x,.41,z],.02,yard);
      rod(iron,[x+s*.05,.407,z-.51],[x,.41,z],.026,yard);
    }
    rod(color,[x,.407,z-.51],[x,.91,z-.21],.033,yard);
    rod(color,[x,.409,z],[x,.98,z-.25],.03,yard);
    rod(color,[x,.415,z],[x,.854,z+.24],.037,yard);
    rod(color,[x,.91,z-.21],[x,.854,z+.24],.029,yard);
    box(iron,x,1,z-.24,.19,.077,.29,yard);
    rod(chrome,[x,.83,z+.26],[x,1.14,z+.29],.029,yard);
    box(iron,x,1.15,z+.29,.62,.053,.055,yard);
    box(slate,x,.81,z+.55,.4,.037,.35,yard);
    for(let i=-2;i<=2;i++)box(chrome,x+.094*i,.934,z+.718,.019,.25,.02,yard);
    box(chrome,x,1.056,z+.72,.408,.024,.028,yard);
    if(j===7){
      rock(red,x,1.048,z+.55,.193,.274,.14,yard);
      box(red,x,1.04,z+.664,.239,.154,.043,yard);
      part('ring',iron,x,1.3,z+.55,.066,.063,.39,yard);
    }
  }
}

function athletics(kit,yard,solid){
  const {box,part,rod,ball}=kit;
  const center=0,z=0,half=1.56;
  // Straight lanes and tangent semicircles share the same radii.
  function band(radius,width,y,color){
    for(const s of [-1,1]){
      box(color,center,y,z+s*radius,half*2,.012,width,yard);
      for(let i=0;i<28;i++){
        const a=(i+.5)*PI/28;
        box(color,center+s*(half+radius*sin(a)),y,z+s*radius*cos(a),
          2*(radius+width/2)*Math.tan(PI/56)+.005,.012,width,yard).rotation.y=a;
      }
    }
  }
  band(2.76,1.02,.085,0xc44d36);
  for(let i=0;i<=3;i++)band(2.25+i*.34,.038,.096,white);
  box(0x539371,center,.044,z,2*half,.089,4.54,yard);
  for(const s of [-1,1]){
    kit.cyl(0x539371,center+s*half,.044,z,2.27,.089,2.27,yard);
    box(white,center,.1,z+s*1.74,6.02,.011,.05,yard);
    box(white,center+s*3.01,.1,z,.05,.011,3.51,yard);
    box(white,center+s*2.33,.1,z,1.36,.011,1.69,yard);
    box(0xc2774e,center+s*2.33,.111,z,1.31,.01,1.6,yard);
    const x=center+s*3.33;
    rod(0x296865,[x,.08,z],[x,2.43,z],.085,yard);
    solid(x,z,.19,.19,2.8);
    rod(iron,[x,2.03,z],[x-s*.49,2.42,z],.048,yard);
    box(white,x-s*.49,2.46,z,.079,.92,1.39,yard);
    box(iron,x-s*.54,2.39,z,.032,.47,.66,yard);
    box(white,x-s*.56,2.39,z,.023,.4,.58,yard);
    part('ring',red,x-s*.81,2.23,z,.225,.225,.49,yard).rotation.x=PI/2;
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      rod(white,[x-s*.81+.21*sin(a),2.23,z+.21*cos(a)],
        [x-s*.81+.144*sin(a+.38),1.98,z+.144*cos(a+.38)],.009,yard);
    }
  }
  box(white,center,.1,z,.048,.011,3.48,yard);
  part('ring',white,center,.106,z,.88,.88,.11,yard).rotation.x=PI/2;
  const dribble=kit.group(-1.96,0,.96,yard);
  ball(0xed812e,0,0,0,.18,.18,.18,dribble);
  for(const a of [0,PI/2])part('ring',iron,0,0,0,.179,.179,.12,dribble).rotation.y=a;
  kit.animate.push(t=>{
    const phase=t*1.73%1;
    dribble.position.y=.29+.64*4*phase*(1-phase);
  });
}

function teachingBlock({box,cyl,rock},yard,solid){
  const height=9.92;
  box(white,.4,height/2,-9.43,8.8,height,4.16,yard);
  box(white,-3.48,height/2,-6.35,1.04,height,2.1,yard);
  box(white,3.9,height/2,-6.35,1.81,height,2.1,yard);
  box(white,0,4.96,-6.35,6.1,9.92,2.1,yard);
  solid(.4,-8.4,8.8,6.2,height);
  cyl(white,0,height/2,-7.28,3.22,height,3.22,yard);
  for(let j=-3;j<=3;j++){
    const x=j*.82;
    const edge=-7.28+Math.sqrt(3.22**2-x*x);
    solid(x,(edge-7.27)/2,.83,edge+7.27,height);
  }
  box(tile,.4,10,-8.41,9.06,.19,6.46,yard);
  cyl(tile,0,10,-7.28,3.42,.22,3.42,yard);
  box(white,3.22,5.33,-5.21,.94,10.66,.78,yard);
  solid(3.22,-5.21,.94,.78,10.66);
  for(let level=0;level<3;level++){
    const y=level*3.28;
    cyl(glass,0,y+1.78,-7.28,3.25,1.85,3.25,yard);
    for(let i=-7;i<=7;i++){
      const a=i*PI/24;
      box(tile,3.24*sin(a),y+1.78,-7.28+3.24*cos(a),.057,1.89,.069,yard).rotation.y=a;
    }
    for(const h of [.19,.45,.7,2.91,3.16])cyl(0xd5d3c9,0,y+h,-7.28,3.229,.018,3.229,yard);
    for(const h of [.85,2.26,2.71])cyl(tile,0,y+h,-7.28,3.29,.061,3.29,yard);
    for(let j=0;j<4;j++)box(glass,-4.02,1.71+y,-6.19-j*1.43,.075,1.68,1.21,yard);
    for(let j=0;j<7;j++)box(glass,-3.34+j*1.236,y+1.71,-11.52,1.09,1.6,.06,yard);
    if(!level)continue;
    box(white,8.45,y+1.68,-8.28,7.34,3.3,6.4,yard);
    for(const s of [-1,1])for(let j=0;j<6;j++)
      box(glass,5.49+j*1.17,y+1.77,-8.28+s*3.203,1.01,1.69,.046,yard);
    for(let j=0;j<5;j++){
      box(glass,12.133,y+1.77,-5.83-j*1.21,.06,1.69,1.12,yard);
      box(tile,12.177,y+1.77,-5.83-j*1.21,.049,1.69,.05,yard);
    }
    box(tile,8.45,y+.78,-5.03,7.39,.123,.27,yard);
    box(tile,12.16,y+.78,-8.28,.21,.123,6.42,yard);
  }
  for(const s of [-1,1]){
    const x=s*2.78;
    box(tile,x,.24,-4.44,1.26,.46,.62,yard);
    for(let j=-3;j<=3;j++){
      rock(j%2?0x5e8d36:0x7ca639,x+j*.17,.51,-4.44,.224,.198,.256,yard);
      if(j%2)rock(0xf99c43,x+j*.17,.69,-4.36,.072,.069,.082,yard);
    }
    solid(x,-4.44,1.27,.63,.74);
  }
  box(tile,8.46,10,-8.28,7.61,.2,6.68,yard);
}

function student({box,rod,ball,rock},yard,x,z,ponytail,pose='seated'){
  const standing=pose!=='seated';
  const skin=0xffbd85,hair=0x30242b,y=standing?1.25:.955;
  box(blue,x,y-.12,z,.31,.41,.434,yard);
  box(white,x,y+.092,z,.32,.217,.45,yard);
  ball(skin,x-.035,y+.358,z,.181,.202,.183,yard);
  rock(hair,x-.013,y+.441,z,.212,.164,.214,yard);
  if(ponytail){
    ball(red,x+.177,y+.406,z,.074,.071,.071,yard);
    rock(hair,x+.235,y+.31,z,.097,.15,.104,yard);
  }
  for(const s of [-1,1]){
    const v=z+s*(standing ? .17 : .122),k=standing?x-.048:x-.28;
    const foot=standing?x+s*.175:k;
    ball(iron,x-.205,y+.359,z+s*.064,.012,.023,.014,yard);
    rod(blue,[x,y-.23,v],[k,.548,v],.081,yard);
    rod(blue,[k,.56,v],[foot,.225,v],.078,yard);
    box(white,foot-.047,.175,v,.231,.102,.133,yard);
    let hand=[x-.422,.952,z+s*.155];
    if(standing)hand=[x-.18,y-.27,z+s*.26];
    if(pose==='dribble'&&s>0)hand=[x-.35,y-.14,z+.27];
    if(pose==='guard')hand=[x-.23,y+.27,z+s*.53];
    rod(blue,[x,y+.126,z+s*.228],hand,.067,yard);
    rod(white,[x,y+.16,z+s*.237],[(x+hand[0])/2,y+.045,z+s*.24],.076,yard);
    ball(skin,...hand,.061,.056,.058,yard);
  }
}

function classroom(kit,yard,solid){
  const {box,cyl,rod,rock,placard}=kit;
  box(0xbfac92,8.45,.047,-8.28,7.3,.095,6.33,yard);
  box(white,8.45,3.3,-8.28,7.54,.18,6.56,yard);
  box(white,8.45,1.68,back,7.36,3.36,.15,yard);
  box(white,left,1.68,-8.28,.15,3.36,6.4,yard);
  solid(8.45,back,7.36,.15,10);
  solid(right,-8.28,.16,6.36,10);
  solid(9.58,front,5.04,.16,10);
  solid(5.02,front,.44,.16,10);
  for(const [x,z,w,d] of [[8.45,back+.09,7.3,.074],[right,-8.28,.16,6.4],[9.58,front,5.04,.16],[5.02,front,.44,.16]]){
    box(mint,x,.51,z,w,1.02,d,yard);
    box(white,x,2.96,z,w,.53,d,yard);
  }
  for(const h of [1.02,2.33,2.71]){
    box(slate,right,h,-8.28,.136,.062,6.3,yard);
    box(slate,9.58,h,front,5.04,.062,.12,yard);
  }
  for(let j=0;j<=10;j++){
    const z=front-j*.63;
    if(j!==5)box(slate,right,1.85,z,.1,1.67,.05,yard);
    if(j===0||j===10)for(let k=0;k<3;k++)
      cyl(k%2?0x5376aa:blue,11.93,1.908,z-.12+k*.094,.069,1.72,.074,yard);
    box(slate,7.06+j*.5,1.85,front,.045,1.72,.12,yard);
  }
  for(const x of [5.23,7.06])box(wood,x,1.41,front,.089,2.8,.19,yard);
  box(white,6.15,3,front,1.87,.63,.17,yard);
  kit.sign('教 室',6.15,2.98,front+.098,1.67,yard);
  const board=document.createElement('canvas');
  board.width=960;board.height=320;
  const ctx=board.getContext('2d');
  ctx.fillStyle='#19443c';ctx.fillRect(0,0,960,320);
  ctx.strokeStyle='#f9f1cf';ctx.lineWidth=4;
  ctx.fillStyle='#f9f1cf';ctx.font='28px serif';
  ctx.beginPath();
  ctx.moveTo(140,247);
  for(const [x,y] of [[283,61],[387,247],[140,247],[283,61],[283,247]])ctx.lineTo(x,y);
  for(const [c,x,y] of [['A',274,48],['B',114,266],['C',395,264]])ctx.fillText(c,x,y);
  for(let i=0;i<=48;i++){
    const a=i*PI/24;
    ctx[i?'lineTo':'moveTo'](654+112*cos(a),163+112*sin(a));
  }
  ctx.moveTo(554,213);ctx.lineTo(727,79);ctx.lineTo(737,238);ctx.lineTo(554,213);ctx.stroke();
  box(wood,4.94,1.774,-8.28,.13,1.69,4.86,yard);
  placard(board,5.012,1.774,-8.28,4.7,yard).rotation.y=PI/2;
  box(wood,5.05,.956,-8.28,.22,.064,4.88,yard);
  box(white,5.089,2.701,-8.28,.095,.533,2.46,yard);
  box(iron,5.1,2.422,-8.28,.085,.043,2.57,yard);
  box(wood,5.46,.562,-8.24,.63,.92,1.57,yard);
  box(0xe1a564,5.46,1.03,-8.24,.69,.084,1.72,yard);
  solid(5.46,-8.24,.69,1.72,1.1);
  box(white,5.35,.61,-10.95,.48,1.02,.485,yard);
  cyl(0x5195ce,5.35,1.37,-10.95,.194,.486,.194,yard);
  solid(5.35,-10.95,.48,.49,1.64);
  for(const x of [6.44,8.66,10.88])for(const z of [-6.85,-9.76]){
    box(slate,x,3.072,z,.19,.068,1.74,yard);
    box('!#ffefc2',x,3.024,z,.146,.052,1.68,yard);
  }
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const x=7.42+i*1.34,z=[-10.36,-9.14,-7.39,-6.17][j];
    solid(x+.24,z,1.13,1.015,1.48);
    box(0xdca466,x,.818,z,.615,.076,1.014,yard);
    box(wood,x,.683,z,.55,.18,.933,yard);
    for(const s of [-1,1]){
      box(slate,x,.464,z+s*.418,.418,.68,.043,yard);
      box(slate,x+.588,.344,z+s*.196,.36,.45,.037,yard);
    }
    box(wood,x+.588,.568,z,.42,.052,.48,yard);
    box(wood,x+.8,.775,z,.065,.41,.48,yard);
    box(white,x,.874,z,.29,.025,.399,yard);
    const n=2+(i*3+j)%5;
    for(let k=0;k<n;k++){
      box(white,x-.042,.88+k*.053,z-.354,.34,.05,.227,yard);
      box([blue,mint,red,gold][k%4],x-.042,.907+k*.053,z-.354,.35,.009,.23,yard);
    }
    if(i===2&&j===2){
      rock(red,x+.939,.762,z,.143,.296,.226,yard);
      box(0xe9482e,x+1.05,.705,z,.056,.187,.296,yard);
    }else if((i+j)%3)student(kit,yard,x+.51,z,j%2);
  }
  for(const s of [-1,1])rod(iron,[10.1,.89,-7.35+s*.106],[10.1,1.139,-7.35],.011,yard);
}

export function secondary(kit,walls,body){
  const {box,group,tree}=kit;
  const yard=group(ox,0,oz);
  yard.name='中学';
  const solid=(x,z,w,d,h)=>walls.push([ox+x,oz+z,w/2,d/2,h]);
  box(0xd9c6a5,.825,.011,-6.3,24.75,.077,10.44,yard);
  box(0xd9c6a5,-2.55,.011,-.54,18,.077,1.08,yard);
  for(let i=0;i<9;i++)box(i%2?0xe9dabc:0xe2cfab,0,.055,-.212-i*.424,3.57,.017,.415,yard);
  box(0xe9dabc,3.04,.054,-3.51,6.08,.015,1.97,yard);
  southGate(kit,yard,solid);
  shelter(kit,yard,solid);
  const wing=group(wingX,0,0,yard);
  const wingWall=(x,...rest)=>solid(wingX+x,...rest);
  teachingBlock(kit,wing,wingWall);
  classroom(kit,wing,wingWall);
  // Rotate the court so its straights follow the new pedestrian frontage.
  const field=group(fieldX,0,fieldZ,yard);
  field.rotation.y=PI/2;
  const fieldWall=(x,z,w,d,h)=>solid(fieldX+z,fieldZ-x,d,w,h);
  athletics(kit,field,fieldWall);
  for(const [x,z] of [[-10.86,-3.64],[3.74,-1.24],[6.4,-10.68],[12.68,-10.68]]){
    tree(ox+x,oz+z,1.17,false,.04);
    solid(x,z,.29,.29,3.88);
  }
  for(const [x,z,hair,pose] of [[-1.61,.69,false,'dribble'],[.84,-1.04,true,'guard'],[1.9,.87,false,'standing']]){
    student(kit,field,x,z,hair,pose);
    fieldWall(x,z,.36,.47,1.86);
  }
  return {
    frame(camera,focus){
      const p=body.position,x=p.x-ox-wingX,z=p.z-oz;
      if(x<=left||x>=right||z<back||z>front+.15)return false;
      camera.position.copy(focus);
      camera.position.y=Math.min(2.8,p.y+1.29);
      camera.rotateX(.15);
      body.visible=false;
      return true;
    }
  };
}
