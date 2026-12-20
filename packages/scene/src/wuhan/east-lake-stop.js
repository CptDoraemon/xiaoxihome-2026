import {parking} from './wusheng.js';
import {label,signFont} from './shop-sign.js';
import {hikes,elevation} from './ring.js';
import {streets} from './streets.js';
import {islands} from './layout.js';

const lake=streets.find(s=>s.kind==='lake').points;
const fir=0x235953,trim=0x478577,wood=0xb57241,oak=0xe3ae6c,cream=0xffefcc;
const routes=[
  {name:'环湖平缓线',color:'#007e82',path:lake},
  {name:'磨山登山线',color:'#ba572d',path:hikes[0]}
];

// Use the same surveyed paths as the paving so the map matches the fork.
function trailMap(kit,root){
  const canvas=document.createElement('canvas');
  canvas.width=840;canvas.height=420;
  const c=canvas.getContext('2d');
  c.fillStyle='#f9f0ce';c.fillRect(0,0,840,420);
  const project=([x,z])=>[42+(x-41)*9.76,26+(z-4)*6.14];
  function trace(points,color,fill=false){
    c.beginPath();
    for(const [i,p] of points.entries()){
      const [x,y]=project(p);
      if(i)c.lineTo(x,y);else c.moveTo(x,y);
    }
    if(fill){c.fillStyle=color;c.fill()}
    else{c.lineWidth=10;c.lineJoin='round';c.strokeStyle=color;c.stroke()}
  }
  trace(islands.find(i=>i.name==='武昌').holes[0],'#80c9c6',true);
  for(const route of routes)trace(route.path,route.color);
  const [x,y]=project(lake[0]);
  c.beginPath();c.arc(x,y,15,0,2*Math.PI);c.fillStyle='#da382d';c.fill();
  c.fillStyle='#174a47';signFont(c,34);
  c.fillText('东湖',300,225);c.fillText('磨山',531,365);
  c.fillText('当前位置',18,y-32);
  kit.placard(canvas,0,1.74,.122,2.54,root);
}

export function eastLakeStop(kit,walls,body){
  const {group,box,cyl,rod,rock,ball}=kit;
  const root=group(46.4,0,49.45);
  root.name='东湖驿站';
  const block=(color,x,y,z,w,h,d)=>box(color,x,y,z,w,h,d,root);
  const solid=(x,z,w,d,h)=>walls.push([46.4+x,49.45+z,w/2,d/2,h]);
  // Open timber shelter with a slatted soffit and a folded green roof.
  block(0xd6b994,0,.008,.42,5.37,.15,2.69);
  for(let i=-8;i<=8;i++)block(i%2?oak:0xd39a5f,i*.309,.09,.42,.3,.026,2.61);
  for(const k of [-1,1]){
    for(const z of [-.58,1.23]){
      block(wood,k*2.42,1.46,z,.158,2.86,.158);
      block(fir,k*2.42,.28,z,.217,.46,.217);
      solid(k*2.42,z,.17,.17,2.91);
      rod(wood,[k*2.42,2.15,z],[k*1.83,2.8,z],.066,root);
    }
    block(fir,0,3.065,.34+k*.856,5.93,.146,1.81).rotation.x=k*.267;
    for(let i=-6;i<=6;i++)block(trim,i*.46,3.149,.34+k*.856,.043,.036,1.81).rotation.x=k*.267;
    block(oak,0,2.777,.34+k*1.7,5.93,.108,.111);
    block('!#ffe5a6',k*1.75,2.723,.79,.915,.063,.147);
  }
  block(trim,0,3.34,.34,6,.11,.179);
  block(wood,0,2.761,1.229,5.11,.156,.193);
  block(fir,0,2.726,2.203,2.37,.62,.129);
  label(kit,root,'东湖驿站',0,2.73,2.284,2.25,'#184d47');
  block(fir,0,1.489,0,2.735,2.043,.197);
  solid(0,0,2.735,.197,2.51);
  trailMap(kit,root);
  const arrows=routes.map(({name,color,path},i)=>{
    label(kit,root,name,i ? .668 : -.668,.835,.128,1.267,color);
    const marks=group();
    const [a,b]=path;
    const yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);
    for(const t of [.26,.47,.68,.89]){
      const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
      for(const k of [-1,1])box('!'+color,x+k*.124*Math.cos(yaw),elevation(x,z)+.128,z-k*.124*Math.sin(yaw),
        .106,.03,.409,marks).rotation.y=yaw-k*.69;
    }
    marks.visible=false;
    return marks;
  });
  // Bottle filler with a drain grate, faucet and visible stream.
  const steel=0x9cbab7;
  block(trim,-1.86,.628,.28,.669,1.056,.607);
  solid(-1.86,.28,.67,.61,1.91);
  block(cream,-1.86,1.16,.28,.745,.116,.671);
  for(let i=-2;i<=2;i++)block(fir,-1.86+i*.095,1.225,.35,.042,.017,.321);
  cyl(steel,-1.86,1.445,.061,.047,.49,.047,root);
  block(steel,-1.86,1.677,.205,.094,.084,.367);
  cyl(steel,-1.86,1.61,.36,.052,.129,.052,root);
  label(kit,root,'饮水处',-1.86,.84,.596,.56,'#236d7b','#ffffff',200);
  const stream=group(-1.86,1.387,.36,root);
  cyl('!#93ecff',0,0,0,.021,.331,.026,stream);
  stream.visible=false;
  // Supplies and folded maps on the right.
  for(let i=0;i<10;i++)block(wood,1.51+i*.08,1.45,-.14,.042,2.45,.107);
  for(const h of [.62,1.23,1.82]){
    block(oak,1.865,h,.073,.89,.069,.48);
    for(const k of [-1,0,1]){
      cyl(k===0?0xdb7439:0x75bdbe,1.87+k*.208,h+.19,.108,.068,.294,.068,root);
      cyl(cream,1.87+k*.208,h+.365,.108,.04,.06,.04,root);
    }
  }
  solid(1.865,.062,.89,.51,2.63);
  const rack=group(41.68,.029,54.09);
  parking(kit,rack,'东湖');
  walls.push([41.68,54.09,1.66,.62,1]);
  for(const x of [-1.56,1.56])box(fir,x,.79,.659,.069,1.55,.067,rack);
  label(kit,rack,'自行车停放处',0,1.425,.683,2.23,'#20564d').rotation.y=Math.PI;
  box(wood,0,1.42,.728,3.25,.67,.071,rack);
  const pole=group(47.91,0,55.04);
  cyl(wood,0,1.127,0,.077,2.25,.091,pole);
  walls.push([47.91,55.04,.085,.085,2.3]);
  for(const [i,r] of routes.entries()){
    const h=2.04-i*.47;
    box(fir,0,h,0,1.885,.423,.117,pole);
    label(kit,pole,i?'磨山 ↗':'← 环湖',0,h,-.069,1.83,r.color,'#fff4dc',112).rotation.y=Math.PI;
    label(kit,pole,i?'↙ 磨山':'环湖 →',0,h,.069,1.83,r.color,'#fff4dc',112);
  }
  for(const [x,z] of [[41.35,56.19],[49.49,48.01]]){
    const y=elevation(x,z);
    cyl(wood,x,y+1.19,z,.082,2.38,.139);
    walls.push([x,z,.132,.132,y+2.49]);
    for(const k of [-1,0,1])rock(k?0x629a50:0x92b747,x+k*.504,y+2.86-Math.abs(k)*.477,z+k*.34,.983,1.11,1.02);
    for(let j=0;j<7;j++){
      const a=j*2.4,X=x+.55*Math.cos(a),Z=z+.55*Math.sin(a);
      rock(0x558646,X,y+.21,Z,.293,.32,.296);
      ball(j%2?0xffc24e:cream,X,y+.447,Z,.099,.094,.101);
    }
  }
  let choice=-1,water=0;
  function target(){
    const {x,y,z}=body.position;
    if(y>.7||z<49.76||z>51.22)return -1;
    if(Math.abs(x-44.54)<.46)return 2;
    if(Math.abs(x-46.4)<1.296)return x<46.4?0:1;
    return -1;
  }
  function select(i){
    choice=i;
    arrows.forEach((m,j)=>m.visible=j===choice);
  }
  return {
    frame(camera){
      const {x,z}=body.position;
      if(body.position.y>3||x<43.82||x>49||z<48.77||z>51.54)return false;
      body.visible=false;
      camera.position.copy(body.position);
      camera.position.y+=1.38;
      return true;
    },
    action(){
      const i=target();
      if(i===2)return water?'饮水中':'喝水';
      if(i>=0)return i===choice?'取消路线':'选'+routes[i].name;
    },
    interact(){
      const i=target();
      if(i===2&&!water){water=1.8;stream.visible=true}
      else if(i===0||i===1)select(i===choice?-1:i);
    },
    hint(){
      if(water)return '已补充饮水';
      return choice<0?'':routes[choice].name+' · 跟随地面箭头';
    },
    update(dt){
      water=Math.max(0,water-dt);
      stream.visible=water>0;
      if(choice>=0&&body.position.distanceToSquared(root.position)>13**2)select(-1);
    },
    reset(){select(-1);water=0;stream.visible=false}
  };
}
