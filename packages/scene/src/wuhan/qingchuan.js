import {sea,elevation} from './ring.js';


const {sin,cos,PI,hypot}=Math;
const red=0xd84927,orange=0xfa7441,stone=0xe9dbbc,ink=0x243e4e,gold=0xe3b456;
const warm='!#ffe1a0',tile=0x344956,wood=0x9f3830;

// A single tied arch leaves the Han River clear all the way to the confluence.
export function rainbowBridge(kit,deck,length,width){
  const {box,rod,scene}=kit;
  deck.name='晴川桥';
  // Leave level approaches on the paved banks.
  const span=length-7.1;
  const foot=d=>2.55+d*span;
  const crown=d=>.24+3.43*4*d*(1-d);
  const slab=(c,x,y,z,w,h,d)=>box(c,x,y,-z,w,h,d,deck);
  slab(ink,0,-.21,length/2,width-.25,.39,length);
  slab(stone,0,.043,length/2,width,.14,length);
  slab(0x746a61,0,.116,length/2,2.22,.015,length);
  for(let j=1;j<length;j+=1.44)slab(stone,0,.132,j,.052,.012,.65);
  for(const d of [foot(0),foot(1)]){
    slab(0x998b79,0,sea/2-.31,d,width+.12,-sea,.83);
    slab(stone,0,-.45,d,width+.34,.22,1.01);
  }
  for(const side of [-1,1]){
    const x=side*(width/2-.13);
    slab(red,x,-.13,length/2,.29,.48,length);
    slab(warm,x+side*.15,-.09,length/2,.033,.053,length);
    for(const y of [.4,.88])slab(y>.5?red:ink,x,y,length/2,.096,.081,length);
    for(let j=0;j<=40;j++)slab(ink,x,.49,length*j/40,.036,.74,.044);
    for(const d of [.36,foot(0),foot(1),length-.36]){
      slab(ink,x,.65,d,.204,1.1,.204);
      slab(warm,x,1.31,d,.18,.29,.18);
      slab(red,x,1.49,d,.26,.089,.26);
    }
    for(let j=0;j<24;j++){
      const a=j/24,b=(j+1)/24;
      const beam=(c,s,h,r)=>rod(c,[s,crown(a)+h,-foot(a)],[s,crown(b)+h,-foot(b)],r,deck);
      beam(red,x,0,.162);
      beam(orange,x,.125,.065);
      beam(warm,x+.161*side,.036,.024);
      if(j%2||!j)continue;
      const h=crown(a);
      rod(0xe9b288,[x,.19,-foot(a)],[x,h,-foot(a)],.032,deck);
      if(j%6===0){
        const z=-foot(a),c=cos(deck.rotation.y),s=sin(deck.rotation.y);
        scene.userData.lanterns.push(deck.position.x+x*c+z*s,1,deck.position.z-x*s+z*c);
      }
    }
  }
}

// The west fork climbs to Guishan. Keep a clear path beside the tower
// instead of sending visitors through its circular plinth.
export const trails=[
  [[-50.54,24.08],[-50.54,25.3]],
  [[-58,44.5],[-60.2,45.2],[-65,44.2],[-69,44],[-73.3,45],[-77.8,47.5],[-78.4,49.6],[-78.4,52.12],[-84,52.4],[-89.5,54.6],[-91.4,55.2]],
  [[-58,44.5],[-56,43.6],[-53.6,41.8],[-52.6,40.8]],
  [[-65,44.2],[-63.5,44.64],[-63.5,47.9],[-63.5,51.7],[-59.58,51.7]],
  [[-60.2,45.2],[-60.24,48.3],[-59.58,51.7],[-60.08,54.55],[-60.99,55.68],[-66.95,55.68],[-67.7,52.5],[-71.8,52.3],[-75.4,51.1],[-78.4,49.6]],
  [[-71.8,52.3],[-74,52.34],[-78.9,53.27],[-81,54.8],[-81,56.7]]
];
export function besideTrail(x,z,margin){
  return trails.some(path=>path.slice(1).some(([u,v],i)=>{
    const [a,b]=path[i],dx=u-a,dz=v-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    return hypot(x-a-t*dx,z-b-t*dz)<margin;
  }));
}

function paths(kit,root){
  const {box,cyl,rod}=kit;
  for(const [k,path] of trails.entries()){
    for(let j=1;j<path.length;j++){
      const [a,b]=path[j-1],[u,v]=path[j],dx=u-a,dz=v-b;
      const length=hypot(dx,dz),angle=Math.atan2(dx,dz);
      const count=Math.ceil(length/.31),run=length/count;
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,x=a+t*dx,z=b+t*dz;
        const h=elevation(x,z),up=elevation(x+dx/count,z+dz/count)-h;
        const stair=Math.abs(up)>.057;
        const width=k===0?3.4:k===3?1.91:1.48;
        const block=box(stair?0xead5ae:i%3?0xd3bb96:0xdcc7a7,x,h-.091,z,width,.384,run-.004,root);
        block.rotation.y=angle;
        if(stair){
          box(0xad8966,x,h+.102,z,width,.013,.035,root).rotation.y=angle;
        }
      }
      if(j<path.length-1)cyl(stone,u,elevation(u,v)+.021,v,.79,.19,.79,root);
    }
  }
  for(const [x,z] of [[-59,43.6],[-66,45.5],[-71.4,43.3],[-76.4,45.4],[-86,52],[-70,53.9],[-58.95,49.5],[-54.4,40.4]]){
    const y=elevation(x,z);
    box(ink,x,y+.42,z,.17,.85,.17,root);
    box(warm,x,y+.92,z,.26,.37,.26,root);
    box(tile,x,y+1.14,z,.38,.1,.38,root);
  }
  // Stone rail on the low terrace at the confluence.
  const rim=[[-55,39.3],[-51.6,39.55],[-50.96,40.75],[-52.5,43.73],[-54.73,46.05]];
  for(let i=1;i<rim.length;i++){
    const [x,z]=rim[i-1],[a,b]=rim[i],n=Math.ceil(hypot(a-x,b-z)/.82);
    for(let j=i===1?0:1;j<=n;j++){
      const t=j/n,u=x+(a-x)*t,v=z+(b-z)*t;
      box(stone,u,-.37,v,.132,.82,.132,root);
      box(ink,u,.06,v,.178,.095,.178,root);
    }
    for(const h of [-.38,-.057])rod(stone,[x,h,z],[a,h,b],.065,root);
  }
}

// Four hipped roof faces with upturned corners, projecting rafters and a tiled ridge.
function roof(kit,parent,y,w,d,rise){
  const {T,rod,box}=kit,vertices=[];
  for(let face=0;face<4;face++){
    const end=face%2,side=face<2?1:-1;
    const point=(u,t)=>{
      const a=w*(1-t),b=d*(1-t)+t*d*.44;
      const h=y+rise*t*t+.37*(1-t)*u**4;
      return end?[u*a,h,side*b]:[side*a,h,u*b];
    };
    for(let j=0;j<16;j++){
      const u=j/8-1,v=u+.125;
      rod(gold,point(u,0),point(v,0),.047,parent);
      for(let i=0;i<3;i++){
        const t=i/3,b=(i+1)/3;
        const A=point(u,t),B=point(v,t),C=point(v,b),D=point(u,b);
        vertices.push(...A,...B,...C,...A,...C,...D);
        if(i===0)rod(wood,[A[0],A[1]-.077,A[2]],D,.052,parent);
        if(j%2===0)rod(0x59737a,A,D,.034,parent);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:tile,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  box(ink,0,y+rise,0,.19,.19,d*1.02,parent);
  for(const side of [-1,1])rod(gold,[0,y+rise,side*d*.43],[0,y+rise+.28,side*d*.56],.082,parent);
}

export function qingchuan(kit,walls,body){
  const {group,box,cyl,ball,rock,sign}=kit;
  const root=group(),x=-63.5,z=51.7,base=elevation(x,z)+.12+.95,p=body.position;
  root.name='晴川阁';
  paths(kit,root);
  const hall=group(x,base,z,root);
  // Three staggered courses, a projecting cap and four flights of cut stone.
  const slate=[0x788694,0x94a1a8,0x86929b,0x9eabb0];
  box(0x495360,0,-.57,0,5.14,.99,5.14,hall);
  box(0x667682,0,-.919,0,5.41,.21,5.41,hall);
  box(0xcbd1cd,0,-.078,0,5.39,.156,5.39,hall);
  for(let face=0;face<4;face++){
    const edge=group(0,0,0,hall);
    edge.rotation.y=face*PI/2;
    for(let j=0;j<3;j++){
      const n=j===1?5:6,run=5.19/n;
      for(let i=0;i<n;i++)
        box(slate[(i+face+2*j)%4],(i+.5)*run-2.595,-.269-j*.225,2.57,run-.016,.212,.095,edge);
    }
    for(let j=0;j<4;j++){
      const h=(j+1)*.19;
      box(j%2?0xadb9bf:0xbfc7c8,0,h/2-1.02,3.57-.25*j,2.07,h+.14,.262,edge);
    }
    for(const side of [-1,1]){
      box(0x798894,side*1.113,-.53,3.16,.16,.29,1.28,edge).rotation.x=.63;
      box(0xb2bcbf,side*1.113,-.39,3.16,.18,.084,1.29,edge).rotation.x=.63;
    }
    box(0x81909a,2.45,.157,2.45,.29,.32,.29,edge);
    box(0xd0d6d2,2.45,.35,2.45,.36,.09,.36,edge);
  }
  function footing(u,v){
    const a=Math.abs(u-x),b=Math.abs(v-z),r=Math.max(a,b);
    if(r<=2.695)return base-.12;
    if(r<3.7&&Math.min(a,b)<1.04)return base-.12-.95*(r-2.695)/1.005;
  }
  function clear(u,v){
    const a=Math.abs(u-x),b=Math.abs(v-z),r=Math.max(a,b);
    return r<2.43||r>2.94||Math.min(a,b)<.87;
  }
  const rise=3.46;
  for(let floor=0;floor<2;floor++){
    const y=rise*floor;
    if(floor){
      box(wood,0,y-.24,0,5.17,.32,5.09,hall);
      box(0xa86946,0,y-.05,0,5.28,.1,5.22,hall);
    }
    for(const side of [-1,1]){
      for(const j of [-1,0,1]){
        const u=1.94*side,v=j*1.89;
        if(!j)continue;
        cyl(wood,u,y+1.18,v,.139,2.36,.124,hall);
        cyl(0x919fa7,u,y+.145,v,.237,.29,.206,hall);
        for(let i=0;i<3;i++)
          box(i===1?gold:0x246060,u,y+1.97+i*.12,v,.35+i*.21,.112,.34+i*.19,hall);
        if(!floor)walls.push([x+u,z+v,.16,.16,base+2.4]);
      }
      for(const j of [-1,1]){
        const v=j*1.91;
        if(side===1)box(0x215658,0,y+2.26,v,4.47,.27,.21,hall);
        if(j===1)box(wood,side*1.94,y+2.23,0,.21,.24,4.57,hall);
        ball(warm,side*2.13,y+1.83,v,.184,.255,.184,hall);
      }
      for(const a of [-1,1]){
        // Fretwork screens flank the open central bay.
        const v=a*1.51;
        box(wood,side*1.42,y+1.075,v,.114,2.11,.73,hall);
        box(0xffcf8c,side*1.42+.067*side,y+1.24,v,.03,1.18,.58,hall);
        for(const k of [-1,0,1])box(wood,side*1.51,y+1.24,v+k*.17,.042,1.21,.034,hall);
        for(const h of [.88,1.59])box(wood,side*1.51,y+h,v,.047,.048,.61,hall);
        if(!floor)walls.push([x+side*1.42,z+v,.084,.37,base+2.2]);
      }
      if(floor){
        for(const h of [.23,.77]){
          box(wood,side*2.51,y+h,0,.092,.09,5.13,hall);
          box(wood,0,y+h,side*2.5,5.01,.091,.095,hall);
        }
        for(let j=-8;j<=8;j++){
          box(wood,side*2.51,y+.391,j*.3,.06,.773,.057,hall);
          box(wood,j*.3,y+.391,side*2.5,.057,.773,.06,hall);
        }
      }
    }
    roof(kit,hall,y+2.42,floor?2.94:3.14,floor?3.02:3.25,floor?1.49:.83);
  }
  for(const s of [-1,1]){
    const board=sign('晴 川 阁',2.274*s,5.59,0,2.32,hall,'#ffdc81');
    board.rotation.y=s*PI/2;
  }
  // Mountain gate at the top of the steps.
  const gate=group(x,elevation(x,46.88)+.12,46.88,root);
  for(const s of [-1,1]){
    cyl(wood,s*1.21,1.12,0,.127,2.24,.127,gate);
    box(stone,s*1.21,.26,0,.394,.52,.394,gate);
    walls.push([x+s*1.21,46.88,.2,.2,4.72]);
  }
  box(wood,0,2.11,0,3.13,.258,.39,gate);
  box(tile,0,2.382,0,3.57,.272,1.08,gate);
  sign('禹功矶',0,2.077,-.22,1.41,gate).rotation.y=PI;
  for(const [u,v,r] of [[-65.8,41.7,.91],[-69.8,42.1,1.08],[-68.4,46.9,.88],[-66.4,46.7,.66],[-58.4,48.6,.85],[-57.6,50.6,.75],[-71.7,49.3,.84],[-55.7,40.4,.52],[-60.8,41.3,.76]]){
    const y=elevation(u,v);
    cyl(0x704329,u,y+r,v,.123,2*r,.113,root);
    rock(u< -66?0x477548:0xb24827,u,y+2*r,v,r,1.13*r,r,root);
    rock(0x759544,u+.44*r,y+1.69*r,v,.92*r,.91*r,.88*r,root);
  }
  let up=false;
  return {
    footing,clear,
    get active(){return up},
    reset(){up=false},
    action(){return up?'下楼':hypot(p.x-x,p.z-z)<1.07?'登晴川阁':''},
    visit(){
      up=!up;
      p.set(x+(up?2.05:0),base+(up?rise:0),z);
      body.rotation.y=up?PI/2-.1:PI;
      return up?-PI/2-.1:0;
    },
    move(dz){p.z=Math.max(z-1.36,Math.min(z+1.36,p.z+dz))},
    frame(camera){
      if(!up&&(Math.abs(p.x-x)>2.73||Math.abs(p.z-z)>2.58))return false;
      camera.position.copy(p);
      camera.position.y+=1.34;
      body.visible=false;
      return true;
    }
  };
}
