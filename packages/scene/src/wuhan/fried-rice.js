import {treeSites} from './hankou-streets.js';
import {roofscape} from './roofscape.js';
import {signFont} from './shop-sign.js';
import {point} from './layout.js';
import {elevation} from './ring.js';
import {steam} from './breakfast.js';

const [ox,oz]=point([669,392]);
const {PI,sin,cos,abs}=Math;
const white=0xfff4d8,ink=0x273843,steel=0xa9b3ac,wood=0xa5582f,red=0xc72c20;
const jade=0x85b397,blue=0x32689e,gold=0xfbb741,brick=0xb04c36;
const tableX=-1.35,tableZ=4.15;

// The enamel plate is small enough to read as a single prop from the street.
function lunch(kit,room){
  const {group,ball,cyl,part,box,rod,rock}=kit;
  const dish=group(tableX,.858,tableZ,room);
  dish.name='牛肉素鸡炒饭';
  ball(white,0,.045,0,.396,.074,.396,dish);
  part('ring',blue,0,.067,0,.386,.386,.18,dish).rotation.x=PI/2;
  ball(0xe7a650,0,.102,0,.335,.134,.335,dish);
  const grains=group(0,0,0,dish);
  for(let i=0;i<310;i++){
    const a=i*2.4,r=.335*Math.sqrt(i/310),x=r*cos(a),z=r*sin(a);
    const y=.109+.134*Math.sqrt(1-r*r/.113);
    if(i%9===0)rock(0xffd64b,x,y+.009,z,.027,.023,.036,grains);
    else if(i%8===0)box(0x478a39,x,y+.012,z,.014,.019,.046,grains).rotation.y=a;
    else rock([0xffdc8c,0xf4b75e,0xf7c87c][i%3],x,y,z,.024,.013,.012,grains).rotation.y=a;
  }
  for(let i=0;i<4;i++){
    const a=i*PI/2+.25;
    const beef=group(.179*sin(a),.239,.179*cos(a),dish);
    beef.rotation.set(-.31,a,.08,'YXZ');
    rock(0x8c4025,0,0,0,.123,.021,.064,beef);
    for(const k of [-1,1])rod(0xc98960,[-.067,.016,k*.018],[.053,.017,k*.02+.008],.003,beef);
    const slice=group(.234*sin(a+.76),.211,.234*cos(a+.76),dish);
    slice.rotation.set(.48,a+.76,0,'YXZ');
    cyl(0x98502b,0,0,0,.067,.028,.067,slice);
    cyl(0xf4c781,0,.015,0,.059,.004,.059,slice);
    part('ring',0xd69b5c,0,.018,0,.039,.039,.044,slice).rotation.x=PI/2;
  }
  ball(steel,.24,.184,-.09,.065,.019,.084,dish);
  rod(steel,[.25,.19,-.12],[.45,.36,-.29],.015,dish);
  ball(steel,.45,.36,-.29,.025,.015,.021,dish);
  const soda=group(-.485,0,-.185,dish);
  cyl(0xf48a1e,0,.19,0,.082,.38,.082,soda);
  ball(0xffb23d,0,.377,0,.083,.076,.083,soda);
  cyl(0xf3dca9,0,.483,0,.037,.155,.037,soda);
  cyl(white,0,.561,0,.045,.024,.045,soda);
  box(white,0,.2,.081,.061,.109,.008,soda);
  cyl(red,.073,.009,.27,.046,.018,.046,soda);
  const bag=group(tableX+.35,.756,tableZ-.895,room);
  rock(red,0,0,0,.263,.324,.163,bag);
  box(0xe24732,0,-.076,.133,.335,.24,.099,bag);
  for(const x of [-.185,-.096])rod(red,[x,.212,.02],[x,.038,-.191],.033,bag);
  box(white,0,.039,.185,.335,.019,.01,bag);
  box(white,0,-.052,.186,.158,.036,.011,bag);
  return grains;
}

function kitchen(kit,room){
  const {box,group,rod,rock,ball,cyl,part}=kit;
  box(jade,-2.444,.46,.94,1.638,.92,.78,room);
  box(white,-2.444,.954,.94,1.664,.085,.85,room);
  for(let j=0;j<6;j++)box(white,-3.2+j*.302,.45,1.334,.015,.9,.012,room);
  for(const h of [.31,.62])box(white,-2.444,h,1.334,1.62,.013,.012,room);
  cyl(ink,-2.2,1.051,.9,.3,.122,.3,room);
  cyl('!#ffae28',-2.2,1.139,.9,.244,.067,.244,room);
  const pan=group(-2.2,1.35,.9,room);
  pan.name='炒锅';
  const bowl=new kit.T.Mesh(new kit.T.CylinderGeometry(.41,.213,.196,20,1,true),
    new kit.T.MeshStandardMaterial({color:ink,side:kit.T.DoubleSide}));
  bowl.position.y=-.089;
  pan.add(bowl);
  cyl(ink,0,-.18,0,.219,.022,.219,pan);
  part('ring',ink,0,0,0,.409,.409,.34,pan).rotation.x=PI/2;
  rod(ink,[-.372,0,0],[-.739,.077,-.065],.035,pan);
  // Share the grain mesh. Three staggered sections break up the toss
  // without rebuilding hundreds of transforms each frame.
  const grain=new kit.T.IcosahedronGeometry(1);
  const matte=new kit.T.MeshStandardMaterial({roughness:.83});
  const transform=new kit.T.Object3D();
  const color=new kit.T.Color();
  const rice=Array.from({length:3},(_,j)=>{
    const batch=new kit.T.InstancedMesh(grain,matte,180);
    batch.name='翻炒';
    pan.add(batch);
    for(let i=0;i<batch.count;i++){
      const a=(3*i+j)*2.4,r=(.286-.024*j)*Math.sqrt((3*i+j)/540);
      transform.position.set(r*sin(a),.074-r*r*1.22-.038*j,r*cos(a));
      transform.rotation.set(i*.3,a*1.43,.38*sin(i));
      transform.scale.set(.023,.009,.011);
      transform.updateMatrix();
      batch.setMatrixAt(i,transform.matrix);
      batch.setColorAt(i,color.set([0xffefbb,0xffdd97,0xfff1ce,0xffd689][i%4]));
    }
    return batch;
  });
  const vapor=group(0,0,.9,room);
  steam(kit,vapor,-2.2,1.49);
  const skin=0xffb986;
  const cook=group(0,.171,0,room);
  box(white,-2.79,.96,.28,.456,.768,.31,cook);
  box(red,-2.79,.647,.32,.477,.62,.352,room);
  for(const s of [-1,1]){
    box(ink,-2.79+s*.12,.211,.29,.16,.412,.19,room);
    rod(red,[-2.79+s*.15,1.49,.417],[-2.79+s*.112,.925,.478],.027,room);
  }
  const face=group(-2.74,1.53,.31,cook);
  face.rotation.y=.27;
  ball(skin,0,0,0,.204,.225,.202,face);
  rock(0x3d2822,-2.79,1.61,.259,.243,.215,.217,cook);
  rock(white,-2.78,1.77,.26,.265,.162,.253,cook);
  for(const s of [-1,1])ball(ink,s*.068,-.005,.192,.014,.022,.014,face);
  const arm=group(-2.939,1.427,.35,room);
  rod(skin,[0,0,0],[0,0,.485],.066,arm);
  ball(skin,0,0,.485,.079,.078,.078,arm);
  const stir=group(-2.58,1.41,.35,room);
  rod(skin,[0,0,0],[.22,.18,.254],.067,stir);
  rod(steel,[.22,.18,.254],[.44,-.02,.497],.022,stir);
  ball(steel,.44,-.02,.497,.075,.018,.088,stir);
  // Lift from the shoulder, then let the rice arc back into the returning pan.
  kit.animate.push(t=>{
    const beat=t%3.2;
    const phase=beat<1.6?beat%.8/.8:0;
    const lift=sin(PI*phase)**2;
    arm.rotation.x=-.32*lift;
    pan.rotation.x=-.38*sin(2*PI*phase)*lift;
    pan.position.y=1.35+.485*sin(.32*lift)-.065*sin(pan.rotation.x);
    pan.position.z=.415+.485*cos(.32*lift)+.077*sin(pan.rotation.x);
    for(let j=0;j<rice.length;j++){
      const flight=Math.max(0,(phase-.21-.064*j)/(.79-.064*j));
      rice[j].position.y=(1.54-.28*j)*flight*(1-flight);
      rice[j].position.z=.105*sin(2*PI*flight);
      rice[j].rotation.x=.64*sin(2*PI*flight);
    }
    stir.rotation.x=-.46*lift-.31*sin(PI*Math.max(0,beat-1.6)/.8)**2;
    stir.rotation.y=.145*sin(PI*beat/.4);
  });
  for(let j=0;j<4;j++){
    cyl(white,-1.81,1.06+j*.069,1.21,.144,.115,.144,room);
    part('ring',blue,-1.81,1.104+j*.069,1.21,.144,.144,.132,room).rotation.x=PI/2;
  }
  return [...rice,vapor];
}

function lettering({placard},room){
  const canvas=document.createElement('canvas');
  canvas.width=896;canvas.height=168;
  const c=canvas.getContext('2d');
  c.fillStyle='#a52219';c.fillRect(0,0,896,168);
  c.fillStyle='#ffd684';c.fillRect(8,8,880,152);
  c.fillStyle='#a52219';c.fillRect(13,13,870,142);
  c.fillStyle='#fff2ad';signFont(c,114);c.textAlign='center';
  c.fillText('粒 粒 香 炒 饭',448,122,836);
  placard(canvas,0,3.27,-.255,5.7,room).rotation.y=PI;
  placard(canvas,-2.245,2.32,.127,1.907,room);
}

function cooler({T,group,box,cyl,ball,placard},room,solid){
  const fridge=group(2.55,0,5.125,room);
  fridge.rotation.y=PI;
  fridge.name='饮料冰柜';
  solid(2.55,5.125,1.13,.97,2.21);
  box(white,0,1.1,-.403,1.12,2.2,.138,fridge);
  box('!#adedef',0,1.04,-.328,.997,1.69,.02,fridge);
  for(const s of [-1,1]){
    box(white,s*.53,1.1,0,.067,2.2,.94,fridge);
    box(red,s*.52,1.04,.468,.062,1.75,.05,fridge);
    box('!#e6ffff',s*.468,1.04,.416,.019,1.63,.021,fridge);
  }
  box(red,0,2.036,0,1.14,.33,.964,fridge);
  box(white,0,.105,0,1.12,.21,.968,fridge);
  for(let i=0;i<3;i++)box(ink,0,.06+i*.044,.49,.87,.017,.015,fridge);
  box(ink,-.485,1.08,.543,.058,.52,.093,fridge);
  const pane=new T.Mesh(new T.PlaneGeometry(.99,1.68),
    new T.MeshBasicMaterial({color:0x9addff,transparent:true,opacity:.14,depthWrite:false}));
  pane.position.set(0,1.04,.48);
  fridge.add(pane);
  const label=document.createElement('canvas');
  label.width=400;label.height=96;
  const ctx=label.getContext('2d');
  ctx.fillStyle='#b5221b';ctx.fillRect(0,0,400,96);
  ctx.fillStyle='#fff9df';signFont(ctx,76);ctx.textAlign='center';
  ctx.fillText('冰 镇 饮 料',200,77,378);
  placard(label,0,2.036,.488,1.04,fridge);
  for(let i=0;i<4;i++){
    const y=.22+i*.413;
    box(white,0,y,0,1,.034,.861,fridge);
    for(let j=0;j<6;j++){
      const x=(j-2.5)*.153;
      const [drink,band]=[[0x95dced,blue],[0x49271c,red],[0xff941f,gold],[0x259359,white]][i];
      for(const z of [-.03,.29]){
        cyl(drink,x,y+.134,z,.065,.219,.065,fridge);
        ball(drink,x,y+.239,z,.065,.05,.065,fridge);
        cyl(drink,x,y+.295,z,.03,.09,.03,fridge);
        cyl(band,x,y+.34,z,.036,.03,.036,fridge);
        cyl(band,x,y+.144,z,.067,.086,.067,fridge);
        box(i===3?red:white,x,y+.148,z+.067,.061,.021,.005,fridge);
      }
    }
  }
}

function wallFan(kit,room){
  const {box,cyl,group,part,rod}=kit;
  box(blue,3.151,1.905,1.59,.092,.385,.256,room);
  rod(steel,[3.14,1.81,1.59],[2.643,2.15,1.59],.046,room);
  const head=group(2.643,2.15,1.59,room);
  head.name='摇头壁扇';
  head.rotation.order='YXZ';
  head.rotation.x=.32;
  cyl(blue,0,0,0,.117,.273,.117,head).rotation.x=PI/2;
  const rotor=group(0,0,.158,head);
  rotor.name='扇叶';
  for(let j=0;j<3;j++){
    const a=j*PI*2/3;
    kit.ball(blue,.174*sin(a),.174*cos(a),0,.097,.16,.024,rotor).rotation.z=-a;
  }
  for(let j=0;j<12;j++)box(steel,0,0,.218,.011,.72,.012,head).rotation.z=j*PI/12;
  for(const z of [.105,.218])part('ring',blue,0,0,z,.36,.36,.31,head);
  cyl(white,0,0,.231,.079,.062,.079,head).rotation.x=PI/2;
  kit.animate.push(t=>{
    rotor.rotation.z=t*14;
    head.rotation.y=-1.01+.56*sin(t*1.25);
  });
}

function dining(kit,room,solid){
  const {box,cyl,rod}=kit;
  // Stop the walls at the floor and ceiling. The upper storey has
  // almost the same width and used to show through the side walls.
  const ceiling=2.815;
  box(0xc49670,0,-.15,2.88,6.68,.3,5.8,room);
  for(let i=-5;i<=5;i++)box(0xb28262,i*.59,.003,2.89,.012,.004,5.75,room);
  for(let i=1;i<10;i++)box(0xb28262,0,.003,i*.58,6.61,.004,.012,room);
  for(const s of [-1,1]){
    box(white,s*3.28,ceiling/2,2.825,.16,ceiling,5.73,room);
    box(jade,s*3.18,.59,2.84,.054,1.18,5.62,room);
    solid(s*3.28,2.87,.16,5.82,4);
    box(white,s*2.8625,1.33,0,.675,2.66,.18,room);
    solid(s*2.89,0,.73,.18,3.72);
    box(wood,s*2.52,1.31,0,.079,2.6,.21,room);
    box(ink,s*3.097,2.397,2.84,.12,.144,2.36,room);
    box('!#fff8c8',s*3.032,2.396,2.84,.08,.083,2.27,room);
  }
  box(white,-2.245,2.31,0,2.036,.594,.201,room);
  box(white,0,ceiling/2,5.77,6.72,ceiling,.16,room);
  box(jade,0,.59,5.674,6.306,1.18,.04,room);
  solid(0,5.77,6.64,.16,4);
  box(0xe2ceb1,0,2.91,2.88,6.79,.19,5.91,room);
  // Project the fascia beyond both corners and keep its back on the facade.
  box(red,0,3.219,-.115,6.88,1.23,.24,room);
  for(let j=0;j<18;j++){
    const x=(j-8.5)*.37,color=j%2?white:red;
    box(color,x,2.49,-.59,.369,.071,1.38,room).rotation.x=-.18;
    box(color,x,2.27,-1.266,.369,.209,.064,room);
  }
  lettering(kit,room);
  box(wood,-3.019,1.57,2.443,.34,.047,1.34,room);
  for(let i=0;i<4;i++){
    const z=2.011+i*.277;
    const sauce=i<2?0x5b301a:0xe79128;
    cyl(sauce,-3,1.735,z,.079,.276,.079,room);
    cyl(sauce,-3,1.918,z,.039,.101,.039,room);
    cyl(i%2?gold:red,-3,1.978,z,.045,.036,.045,room);
    cyl(white,-3,1.741,z,.082,.091,.082,room);
  }
  const stove=kit.group(-2.87,0,-1.48,room);
  stove.rotation.y=PI/2;
  const details=kitchen(kit,stove);
  solid(-2.335,.923,1.65,1.66,2.04);
  for(const [x,z] of [[tableX,tableZ],[2.23,1.86]]){
    box(wood,x,.803,z,1.39,.072,1.08,room);
    box(0xd2dfbb,x,.848,z,1.36,.019,1.06,room);
    solid(x,z,1.38,1.09,.96);
    for(const s of [-1,1]){
      for(const k of [-1,1])box(ink,x+s*.6,.414,z+k*.45,.056,.823,.056,room);
      if(x===tableX)continue;
      const v=z+s*.847;
      box(red,x,.455,v,.419,.063,.419,room);
      for(const i of [-1,1])for(const j of [-1,1])
        rod(red,[x+i*.193,.02,v+j*.19],[x+i*.15,.448,v+j*.15],.036,room);
      solid(x,v,.446,.44,.51);
    }
    if(x!==tableX){
      cyl(steel,x-.4,.975,z,.099,.236,.099,room);
      for(let j=0;j<10;j++)rod(wood,[x-.4,.964,z],[x-.4+.093*cos(j*2.4),1.302+.03*sin(j),z+.09*sin(j*2.4)],.011,room);
    }
  }
  for(const side of [-1,1]){
    const seat=side<0?tableZ-.826:5.366;
    const x=side<0?tableX:tableX+.36;
    box(wood,x,.463,seat,.68,.072,.51,room);
    box(wood,x,.815,seat+side*.22,.68,.143,.061,room);
    for(const s of [-1,1])for(const k of [-1,1])
      box(wood,x+s*.29,k===side?.445:.231,seat+k*.223,.052,k===side?.89:.462,.052,room);
    solid(x+.14,seat,.98,.61,1);
  }
  details.push(lunch(kit,room));
  cooler(kit,room,solid);
  wallFan(kit,room);
  return details;
}

function waterTower(kit,block,solid){
  const {box,cyl,rod,group}=kit;
  const x=10.5,z=8.68;
  const tower=group(x,elevation(ox+x,oz+z),z,block);
  tower.name='汉口水塔';
  const stone=0xc5ab8b;
  // Eight tangent faces with stone courses, projecting lintels and a roof lantern.
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    const face=group(0,0,0,tower);
    face.rotation.y=a;
    box(brick,0,5.33,.804,1.397,10.74,1.62,face);
    box(stone,0,.292,.86,1.46,.858,1.74,face);
    box(0x963823,.647,5.58,1.613,.109,9.78,.113,face);
    for(let k=0;k<5;k++){
      const y=.721+k*1.82;
      for(let j=0;j<6;j++)box(0xb76042,0,y+.165+j*.286,1.619,1.25,.018,.012,face);
      box(stone,0,y,1.641,1.41,.088,.12,face);
      box(0xe2b286,0,y+.84,1.647,.727,1.17,.1,face);
      box(ink,0,y+.84,1.707,.572,1.034,.05,face);
      box(wood,0,y+.84,1.743,.044,1.01,.035,face);
      box(wood,0,y+1.012,1.743,.594,.043,.035,face);
      for(let j=-3;j<=3;j++){
        const angle=j*.368;
        box(stone,.406*sin(angle),y+1.241+.348*cos(angle),1.717,.143,.179,.132,face).rotation.z=-angle;
      }
    }
    for(const h of [9.68,9.89,10.74])box(stone,0,h,1.74,1.53,.148,.29,face);
    for(let k=-2;k<=2;k++)box(ink,k*.219,10.32,1.64,.106,.423,.079,face);
    box(brick,0,11.37,.592,.99,1.26,1.19,face);
    box(ink,0,11.35,1.203,.615,.741,.078,face);
    box(stone,0,11.99,1.21,1.12,.116,.19,face);
    box(ink,0,11.16,1.816,1.52,.047,.056,face);
    for(let j=-3;j<=3;j++)box(ink,j*.24,10.968,1.816,.033,.382,.034,face);
  }
  cyl(0x414e54,0,12.084,0,1.38,.155,1.38,tower);
  rod(ink,[0,12.09,0],[0,13.31,0],.038,tower);
  solid(x,z,3.6,3.6,13.3);
}

function lane(kit,block,solid){
  const {box,group,rod,tree}=kit;
  // Low shop roofs frame the corner without hiding the tower from the crossing.
  for(const [x,z,w,d,h] of [[-8.44,3.88,6,7.45,5.07],[-3.86,10.15,13.72,2.98,4.59],
    [0,2.88,6.73,5.75,5.05],[7.05,2.47,3.69,4.82,4.49],[11.67,1.75,2.31,3.38,3.65],
    [6.1,9.44,2.66,2.39,4.83]]){
    const base=x===0?2.96:-1;
    box(x<0?0xd8b087:0xebcfaa,x,(h+base)/2,z,w,h-base,d,block);
    box(ink,x,h,z,w+.23,.166,d+.21,block);
    roofscape(kit,block,x,h+.083,z,w,d,'lane');
    if(x!==0)solid(x,z,w,d,h);
    const n=Math.max(1,Math.floor(w/1.43));
    const sill=x===0?4.39:h-.927;
    for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5);
      for(const k of [-1,1])box(0x506879,u+k*.267,sill,z-d/2-.022,.479,x===0 ? .79 : .939,.064,block);
      box(white,u,sill-(x===0 ? .421 : .494),z-d/2-.063,1.19,.078,.176,block);
      if(x===0)continue;
      box(0x577478,u,.93,z-d/2-.023,1.23,2.08,.09,block);
      for(let j=0;j<8;j++)box(0x8ba69e,u,.11+j*.216,z-d/2-.077,1.22,.022,.046,block);
    }
    if(x===0)continue;
    box(x<0?0x287e77:0xad4931,x,2.17,z-d/2-.329,w,.099,.79,block).rotation.x=-.26;
    // Cap the sloped edge, including both ends of the awning.
    box(white,x,2.065,z-d/2-.724,w+.08,.128,.078,block);
    for(const s of [-1,1]){
      const u=x+s*(w/2+.031);
      box(0x506879,u,h-.96,z,.06,.902,1.38,block);
      box(white,u,h-1.45,z,.175,.071,1.52,block);
      rod(0x998677,[u,-.67,z+d*.39],[u,h,z+d*.39],.061,block);
    }
  }
  for(const [x,z] of treeSites.H10){
    tree(ox+x,oz+z,z<1 ? .54 : 1.04,false,elevation(ox+x,oz+z));
    solid(x,z,.36,.36,4.1);
  }
  for(const [x,z] of [[5.33,5.45],[8.02,8.71],[11.89,4.4]]){
    const light=group(x,elevation(ox+x,oz+z),z,block);
    rod(ink,[0,0,0],[0,2.72,0],.046,light);
    box(ink,0,2.73,0,.391,.089,.391,light);
    box('!#ffcd82',0,2.511,0,.238,.35,.238,light);
    box(ink,0,2.31,0,.311,.064,.311,light);
    solid(x,z,.096,.096,2.8);
  }
  waterTower(kit,block,solid);
}

export function friedRice(kit,walls,body){
  const block=kit.group(ox,0,oz);
  block.name='粒粒香与水塔';
  const solid=(x,z,w,d,h)=>walls.push([ox+x,oz+z,w/2,d/2,h]);
  const room=kit.group(0,0,0,block);
  room.name='粒粒香炒饭';
  const motion=[];
  const details=dining({...kit,animate:motion},room,solid);
  for(const move of motion)move(0);
  for(const part of details)part.visible=false;
  const center=new kit.T.Vector3(ox,1.4,oz+2.3);
  let near=false;
  function detail(eye,time){
    // Hysteresis keeps the pan from resetting when the camera grazes the cutoff.
    const active=eye.distanceToSquared(center)<(near?16*16:13*13);
    if(active!==near){
      near=active;
      for(const part of details)part.visible=near;
      if(!near)for(const move of motion)move(0);
    }
    if(near)for(const move of motion)move(time);
  }
  lane(kit,block,solid);
  const p=body.position;
  let view=0;
  function inside(x,z){
    return abs(x-ox)<3.28&&z>=oz&&z<oz+5.77;
  }
  function seat(camera,plate=false){
    if(plate){
      const k=Math.max(1,1.31/camera.aspect);
      camera.position.set(ox+tableX+.247*k,1.1+Math.min(1.53,.585*k),oz+tableZ+Math.min(1.37,.717*k));
      camera.lookAt(ox+tableX-.028,1.039,oz+tableZ);
    }else{
      camera.position.set(ox-.99,1.445,oz+5.533);
      camera.lookAt(ox-.56,.73,oz-.69);
    }
  }
  return {
    seat,detail,
    get active(){return !!view},
    action(){
      if(view)return view===1?'看看炒饭':'起身';
      return inside(p.x,p.z)&&Math.hypot(p.x-ox-tableX,p.z-oz-tableZ)<1.87?'坐下':'';
    },
    interact(){view=(view+1)%3},
    reset(){view=0},
    floor(x,z,y){return inside(x,z)?0:y},
    frame(camera,focus){
      if(view)seat(camera,view===2);
      else if(inside(p.x,p.z)){
        camera.position.copy(focus);
        camera.position.y=Math.min(2.46,p.y+1.27);
        camera.rotateX(.12);
      }else return false;
      body.visible=false;
      return true;
    }
  };
}
