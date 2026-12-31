import {point} from './layout.js';
import {sea,elevation} from './ring.js';
import {docks} from './streets.js';
import {label} from './shop-sign.js';
import {neighbour} from './liuduqiao.js';

const {sin,cos,PI}=Math;
const ink=0x243948,green=0x136a65,jade=0x299089,cream=0xffe7b8,red=0xd9412a,glow='!#fff2bb';

// Distances along the straight bank toward the old street, and out toward the river.
const [ox,oz]=point([675,769]),yaw=Math.atan2(38,58),c=cos(yaw),s=sin(yaw);
const left=4.11,right=9.49,start=-.064,run=.128,count=32,end=start+count*run,edge=end+1.32;
const low=sea+1.12;
function site(a,d){
  const x=ox+c*a-s*d,z=oz-s*a-c*d;
  const top=elevation(ox+c*a-s*start,oz-s*a-c*start);
  const y=d<start?elevation(x,z):top+(low-top)*Math.min(1,(d-start)/(end-start));
  return {x,y,z};
}

function steps(kit,root){
  const {T,group,box,cyl,rod,ball,part}=kit;
  const xyz=[],rgb=[],uv=[];
  function quad(a,b,u,v,tint){
    const tone=new T.Color(tint).multiplyScalar(1.16);
    for(const p of [a,b,u,a,u,v]){
      xyz.push(p.x,p.y,p.z);
      uv.push((p.x*c-p.z*s)/3.8,(p.x*s+p.z*c+p.y)/3.8);
      rgb.push(tone.r,tone.g,tone.b);
    }
  }
  const at=(a,d,h)=>({...site(a,d),y:h});
  // Sample the sloping shoreline across the top. Treads level out at the water.
  for(let k=0;k<6;k++){
    const a=left+(right-left)*k/6,b=left+(right-left)*(k+1)/6;
    for(let j=0;j<=count;j++){
      const d=start+j*run,f=j===count?edge:d+run;
      const h=site(a,d).y+.114,g=site(b,d).y+.114;
      const p=at(a,d,h),q=at(b,d,g),u=at(b,f,g),v=at(a,f,h);
      quad(p,q,u,v,j===count?0xc1ac91:j%8?0xd7c6ae:0xecd6b3);
      const bottom=j===count?sea-.1:site(a,f).y+.115;
      quad(v,u,at(b,f,j===count?bottom:site(b,f).y+.115),at(a,f,bottom),0xab8970);
      if(!k)quad(p,v,at(a,f,sea-.1),at(a,d,sea-.1),0x93796a);
      if(k===5)quad(q,u,at(b,f,sea-.1),at(b,d,sea-.1),0x93796a);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  const slab=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:kit.pavingStone}));
  slab.receiveShadow=true;
  root.add(slab);
  function railing(a,b){
    const p=site(...a),q=site(...b);
    for(const h of [.49,.932])rod(h>.6?green:ink,[p.x,p.y+h,p.z],[q.x,q.y+h,q.z],h>.6?.046:.022,root);
  }
  function post(a,d){
    const {x,y,z}=site(a,d);
    cyl(ink,x,y+.52,z,.046,.846,.046,root);
    ball(cream,x,y+.96,z,.071,.071,.071,root);
  }
  for(const a of [left+.08,right-.08]){
    for(let j=0;j<=count/4;j++)post(a,start+j*run*4);
    post(a,edge-.1);
    railing([a,start],[a,end]);
    railing([a,end],[a,edge-.1]);
  }
  railing([left+.08,edge-.1],[right-.08,edge-.1]);
  for(let k=1;k<5;k++)post(left+.08+(right-left-.16)*k/5,edge-.1);
  const ring=site(left+.75,edge-.18);
  part('letter',red,ring.x,low+.654,ring.z,.292,.292,.292,root).rotation.y=yaw;
  for(const [a,j,color] of [[4.87,8,0xbb412d],[5.59,9,0x365279],[8.67,18,0xd99536],[8.01,19,0x438074]]){
    const {x,y,z}=site(a,start+j*run);
    const g=group(x,y-.31,z,root);
    g.rotation.y=yaw+PI;
    neighbour(kit,g,0,0,0,color,true);
  }
  const p=site(8.68,edge-.694);
  const angler=group(p.x,p.y+.12,p.z,root);
  angler.rotation.y=yaw+PI-1.14;
  neighbour(kit,angler,0,0,0,0x597142,false,true);
  rod(ink,[.17,1.06,.36],[.35,2.07,2.94],.023,angler);
  rod(cream,[.35,2.07,2.94],[.35,-1.29,3.38],.008,angler);
  ball(red,.35,-1.18,3.36,.055,.092,.055,angler);
  cyl(0x477c9a,-.53,.212,0,.16,.393,.16,angler);
}

function canopy(kit,root,dock){
  const {group,box,cyl,ball,part,rod}=kit;
  const g=group(dock.x,dock.top,dock.z,root);
  g.rotation.y=dock.yaw;
  // Stone revetment follows the bank behind the gangway.
  const {T}=kit;
  const length=9*1.445,start=.0875;
  const height=d=>dock.top+dock.grade*d-.27-sea;
  const face=new T.PlaneGeometry(length,1);
  const pos=face.attributes.position;
  for(let i=0;i<pos.count;i++){
    const d=pos.getX(i)+length/2+start;
    const y=pos.getY(i)>0?height(d):-.3;
    pos.setXYZ(i,-1.325,sea+y-dock.top,-d);
    face.attributes.uv.setXY(i,d/6.24,y/6);
  }
  face.computeVertexNormals();
  const stones=new T.Mesh(face,new T.MeshStandardMaterial({map:kit.bankMap,side:T.DoubleSide}));
  stones.receiveShadow=true;
  stones.name='Zhonghua stone bank';
  g.add(stones);
  box(cream,-1.39,sea+height(start+length/2)-dock.top,-start-length/2,.39,.15,length,g).rotation.x=Math.atan(dock.grade);
  const floor=sea-dock.top;
  for(const x of [-.989,.989]){
    for(const d of [-.97,1.68]){
      cyl(ink,x,floor/2,-d,.146,-floor,.146,g);
      for(const y of [floor+1.27,-.66])cyl(green,x,y,-d,.192,.19,.192,g);
    }
    rod(ink,[x,-2.55,.97],[x,-.221,-1.68],.087,g);
    rod(ink,[x,-.221,.97],[x,-2.55,-1.68],.087,g);
    rod(green,[x,-.327,-2],[x,floor+.32,2.4-dock.length],.128,g);
  }
  // The head of the existing ramp stays open on its landward side.
  for(const k of [-1,1]){
    for(const z of [-1.78,1.2]){
      const base=z>0?-z*dock.grade:0;
      box(green,k*1.19,1.34+base/2,z,.146,2.68-base,.146,g);
      box(cream,k*1.19,.356+base,z,.224,.53,.224,g);
      box(jade,k*1.19,.651+base,z,.254,.092,.254,g);
      rod(green,[k*1.19,1.91,z],[k*.613,2.54,z],.061,g);
    }
    const face=group(k*1.52,0,-.28,g);
    face.rotation.y=k*PI/2;
    box(green,0,2.864,0,3.74,.839,.166,face);
    box(cream,0,3.314,0,3.87,.096,.244,face);
    label(kit,face,'中华路码头',0,2.866,.103,3.18,'#105750','#ffeaca',127);
    for(const i of [-1,1]){
      ball(glow,i*1.685,3.483,0,.114,.159,.114,face);
      cyl(ink,i*1.685,3.39,0,.102,.123,.102,face);
    }
    const d=dock.length-1.2;
    for(const z of [-d-.841,-d+.841]){
      cyl(ink,k*1.04,sea+.973-dock.top,z,.099,.361,.099,g);
      cyl(cream,k*1.04,sea+1.168-dock.top,z,.143,.057,.143,g);
    }
    for(let j=1;j<12;j++){
      const t=j/12;
      box(ink,k*1.17,.405+t*(sea+.67-dock.top),-2-t*(dock.length-4.4),.052,.752,.052,g);
    }
    rod(green,[k*1.17,.48,-2],[k*1.17,sea+1.15-dock.top,2.4-dock.length],.037,g);
    if(k===1)part('letter',red,1.184,1.158,-.332,.279,.279,.279,g).rotation.y=PI/2;
  }
  box(green,0,2.472,-.28,3.21,.191,3.794,g);
  box(cream,0,2.622,-.28,3.346,.119,3.872,g);
  for(let j=-5;j<=5;j++){
    const a=j*PI/15;
    box(j%2?green:jade,1.652*sin(a),2.171+1.321*cos(a),-.28,.377,.095,3.781,g).rotation.z=-a;
  }
  for(const k of [-1,1]){
    box(cream,0,2.887,k*1.827-.28,2.994,.449,.129,g);
    box(cream,0,3.16,k*1.827-.28,2.34,.227,.127,g);
    box(cream,0,3.349,k*1.827-.28,1.411,.19,.128,g);
    box(green,0,2.516,k*1.933-.28,3.17,.13,.104,g);
    const sign=label(kit,g,k>0?'往武汉关':'中华路码头',0,2.906,k*1.925-.28,2.321,'#ffedc4','#144f51',105);
    if(k<0)sign.rotation.y=PI;
    box(glow,k*.744,2.344,-.28,.092,.044,1.713,g);
  }
  for(const z of [-.39,-1.4])part('letter',ink,1.242,sea+.416-dock.top,-dock.length-z,.242,.242,.242,g).rotation.y=PI/2;
}

export function zhonghua(kit,walls){
  const root=kit.group(),dock=docks.find(d=>d.id==='W04');
  canopy(kit,root,dock);
  steps(kit,root);
  const {box,group,ball,cyl,rock}=kit;
  const wall=group(ox,sea,oz,root);
  wall.rotation.y=yaw;
  for(let i=0;i<4;i++){
    const a=i+.5,h=site(a,0).y-sea-.262;
    box(i%2?0x9a8a79:0xa79682,a,h/2,-.043,.993,h,.107,wall);
    box(0x716355,a,.994,-.096,.994,2.026,.084,wall);
    box(cream,a,h,-.093,.993,.119,.152,wall);
    box(0x716558,a-.45,h/2,-.107,.073,h,.095,wall);
  }
  for(const a of [1.19,3.39]){
    const {x,z}=site(a,.31),y=elevation(ox+c*a,oz-s*a);
    box(0x93796a,a,(y-sea)/2,-.29,.924,y-sea,.76,wall);
    box(cream,a,y-sea+.058,-.29,.978,.124,.824,wall);
    cyl(cream,x,y+.201,z,.352,.44,.352,root);
    cyl(ink,x,y+.432,z,.371,.078,.371,root);
    cyl(0x674831,x,y+1.353,z,.094,1.87,.094,root);
    rock(0x518545,x,y+2.178,z,.874,.869,.843,root);
    rock(0x80a54c,x+.236,y+2.796,z,.716,.684,.709,root);
    walls.push([x,z,.29,.29,y+2.46,true]);
  }
  // Keep the sign between the two planters, facing pedestrians on the
  // quay. The original offset put its post in the traffic lane.
  const a=2.29,p=site(a,.31),y=elevation(ox+c*a,oz-s*a);
  const post=group(p.x,y+.109,p.z,root);
  box(0x93796a,a,(y-sea)/2,-.29,.71,y-sea,.72,wall);
  box(cream,a,y+.058,-.29,.761,.124,.77,wall);
  post.rotation.y=yaw;
  walls.push([p.x,p.z,.091,.091,y+3.12]);
  // Stand the blades proud of the crowns while the post stays off the path.
  cyl(ink,0,1.411,0,.054,2.842,.054,post);
  ball(glow,0,2.911,0,.107,.141,.107,post);
  const blades=group(0,.32,.96,post);
  for(const h of [1.779,2.215])box(ink,0,h+.32,.46,.086,.092,.92,post);
  for(const [i,text] of ['老街 →','← 阅马场'].entries()){
    box(cream,0,2.215-i*.436,0,1.689,.424,.111,blades);
    label(kit,blades,text,0,2.215-i*.436,.067,1.599,'#145c58','#fff0d6',123);
  }

  return {
    site,start,end,edge,dock,post,
    includes(x,z){
      const u=x-ox,v=z-oz,a=u*c-v*s,d=-u*s-v*c;
      return a>left+.36&&a<right-.36&&d>=start&&d<edge-.42;
    },
    grade(x,z,ground){
      const u=x-ox,v=z-oz,a=u*c-v*s,d=-u*s-v*c;
      return a>=left&&a<=right&&d>=start&&d<=edge?site(a,d).y:ground;
    }
  };
}
