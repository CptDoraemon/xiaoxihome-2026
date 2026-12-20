import {gateX,gateZ,southBank,trails} from './hanyang-ground.js';
import {sea,elevation} from './ring.js';


const {sin,cos,PI,hypot}=Math;
const red=0xd84927,orange=0xfa7441,stone=0xe9dbbc,ink=0x243e4e,gold=0xe3b456;
const warm='!#ffe1a0',tile=0x344956,wood=0x9f3830;

// A single tied arch leaves the Han River clear all the way to the confluence.
export function rainbowBridge(kit,deck,length,width){
  const {T,box,rod,scene}=kit;
  const wires=[];
  deck.name='晴川桥';
  deck.userData.keepArch=true;
  // Leave level approaches on the paved banks.
  const span=length-7.1;
  const foot=d=>2.55+d*span;
  const crown=d=>.24+3.43*4*d*(1-d);
  const slab=(c,x,y,z,w,h,d)=>box(c,x,y,-z,w,h,d,deck);
  slab(ink,0,-.21,length/2,width-.25,.39,length);
  slab(stone,0,.043,length/2,width,.14,length);
  slab(0x45586c,0,.116,length/2,4.24,.015,length);
  for(let j=1;j<length;j+=1.44)slab(stone,0,.132,j,.052,.012,.65);
  for(const d of [foot(0),foot(1)]){
    slab(0x998b79,0,sea/2-.31,d,width+.12,-sea,.83);
    slab(stone,0,-.45,d,width+.34,.22,1.01);
  }
  for(const side of [-1,1]){
    const x=side*(width/2-.13);
    slab(gold,side*2,.136,length/2,.077,.017,length);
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
      const start=[x,.19,-foot(a)],end=[x,h,-foot(a)];
      rod(0xe9b288,start,end,.032,deck);
      wires.push(...start,...end);
      if(j%6===0){
        const z=-foot(a),c=cos(deck.rotation.y),s=sin(deck.rotation.y);
        scene.userData.lanterns.push(deck.position.x+x*c+z*s,1,deck.position.z-x*s+z*c);
      }
    }
  }
  // The opaque cylinders hide the centerlines up close. They fill in
  // subpixel gaps in the silhouette from the opposite bank.
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(wires,3));
  const lines=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xffcf91}));
  lines.name='Qingchuan hangers';
  deck.add(lines);
}

// The west fork climbs to Guishan. Keep a clear path beside the tower
// instead of sending visitors through its circular plinth.
export {trails};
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
      const count=Math.max(Math.ceil(length/.26),Math.ceil(Math.abs(elevation(a,b)-elevation(u,v))/.2)),run=length/count;
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,x=a+t*dx,z=b+t*dz;
        const h=elevation(x,z),up=elevation(x+dx/count,z+dz/count)-h;
        const stair=Math.abs(up)>.057;
        const width=k===2?1.9:1.48;
        const block=box(stair?0xead5ae:i%3?0xd3bb96:0xdcc7a7,x,h-.251,z,width,.82,run-.001,root);
        block.rotation.y=angle;
        if(stair){
          box(0xad8966,x,h+.172,z,width,.013,.035,root).rotation.y=angle;
        }
      }
      if(j<path.length-1)cyl(stone,u,elevation(u,v)+.021,v,.79,.19,.79,root);
    }
  }
  for(const [x,z] of [[-57,44.2],[-68,45.5],[-71.4,43.3],[-76.4,45.4],[-86,52],[-70,53.9],[-56.3,49.5],[-54.4,40.4]]){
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
        if(j%2===0&&j>0)rod(0x59737a,A,D,.034,parent);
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

// The stair arrives at the west parapet. The street and upper terrace
// overlap in plan, so pick the layer from the last accepted foot position.
export function tiemenguan(kit,body){
  const {group,box,cyl,rod,ball,sign,T}=kit;
  const root=group(),p=body.position;
  root.name='铁门关';
  paths(kit,root);
  const hall=group(gateX,0,gateZ,root),top=2.81,half=3.38;
  const brick=[0x9f513b,0xb26145,0xaa5942,0xb96b4c],sand=0xe1b989;
  const wall=0x8e493b;
  // Thick sandstone piers and radial voussoirs around the barrel vault.
  const spring=-.86,arc=1.58;
  for(const side of [-1,1]){
    box(wall,side*4.69,-.815,0,2.62,6.91,4.04,hall);
    for(const face of [-1,1])for(let j=0;j<15;j++){
      const n=2+j%2;
      for(let i=0;i<n;i++)
        box(brick[(i+j+(face+1))%4],side*(half+2.62*(i+.5)/n),2.44-j*.4,face*2.032,2.62/n-.018,.382,.05,hall);
    }
    for(const y of [spring,2.57])box(sand,side*4.72,y,0,2.74,.145,4.27,hall);
  }
  const vertices=[];
  for(let j=0;j<24;j++){
    const at=i=>[half*cos(i*PI/24),spring+arc*sin(i*PI/24)];
    const [x,y]=at(j),[u,v]=at(j+1);
    for(const s of [-1,1]){
      const z=s*2.019;
      vertices.push(x,y,z,u,v,z,x,2.65,z,u,v,z,u,2.65,z,x,2.65,z);
      const rim=box(j%2?sand:0xd59968,(x+u)/2,(y+v)/2+.093,s*(2.063+.015*(j%2)),hypot(x-u,y-v)+.017,.28,.16,hall);
      rim.rotation.z=Math.atan2(v-y,u-x);
    }
    vertices.push(x,y,-2.02,u,v,-2.02,x,y,2.02,u,v,-2.02,u,v,2.02,x,y,2.02);
  }
  const vault=new T.BufferGeometry();
  vault.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  vault.computeVertexNormals();
  const arch=new T.Mesh(vault,new T.MeshStandardMaterial({color:0xb8684a,side:T.DoubleSide}));
  arch.receiveShadow=arch.castShadow=true;
  hall.add(arch);
  box(sand,0,top-.1,0,12.24,.2,4.34,hall);
  for(const s of [-1,1]){
    box(0x733e34,0,1.73,s*2.074,3.37,1.03,.18,hall);
    sign('铁门关',0,1.73,s*2.19,2.93,hall,'#ffe2a2').rotation.y=s<0?PI:0;
    for(const side of [-1,1]){
      ball(warm,side*3.16,-.61,s*1.4,.1,.13,.1,hall);
      box(ink,side*4.6,1.29,s*2.2,.32,.56,.23,hall);
      box(warm,side*4.6,1.31,s*2.32,.23,.36,.09,hall);
    }
    box(wall,0,top+.245,s*1.97,12.01,.49,.34,hall);
    for(let j=-8;j<=8;j++){
      box(brick[(j+8)%4],j*.71,top+.624,s*1.97,.46,.268,.364,hall);
      box(sand,j*.71,top+.79,s*1.97,.5,.07,.39,hall);
    }
  }
  box(wall,5.88,top+.39,0,.31,.78,3.6,hall);
  box(sand,5.88,top+.8,0,.38,.088,3.77,hall);
  // Twin dark tiled roofs over a through gallery.
  for(let level=0;level<2;level++){
    const y=top+level*1.54,h=level?1.74:2.16,w=level?2.47:3.12;
    for(const s of [-1,1]){
      const z=s*(level?.89:1.23);
      box(0x18525b,0,y+h,z,w*2+.53,.26,.23,hall);
      box(gold,0,y+h-.167,z,w*2+.49,.055,.26,hall);
      for(let j=-2;j<=2;j++){
        const x=j*w/2;
        cyl(wood,x,y+h/2,z,.112,h,.115,hall);
        for(let k=0;k<3;k++)
          box(k===1?gold:wood,x,y+h-.38+k*.098,z,.25+k*.18,.092,.32+.12*k,hall);
      }
      if(level){
        box(wood,0,y+.91,z,w*2,.99,.12,hall);
        for(let j=-9;j<=9;j++)box(0xf2b868,j*.245,y+1.08,z+s*.07,.145,.54,.045,hall);
      }
      for(const j of [-1,1])ball(warm,j*w,y+h-.52,z+.29*s,.132,.189,.132,hall);
    }
    const canopy=group(0,y+h+.08,0,hall);
    canopy.rotation.y=PI/2;
    roof(kit,canopy,0,level?1.73:2.16,w+.89,level?1.2:.79);
  }
  const start=gateX-10.5,landing=gateX-6.12,foot=elevation(start,gateZ)+.12;
  const steps=14;
  for(let j=0;j<steps;j++){
    // End the last tread at the projecting edge of the stone coping.
    const run=(4.5-.12)/steps;
    const x=start+run*(j+.5),y=foot+(j+1)*(top-foot)/steps;
    box(j%2?0xc19b79:0xceae8b,x,y/2-.25,gateZ,run,y+.5,2.21,root);
    for(const s of [-1,1]){
      box(wall,x,y+.12,gateZ+s*1.06,run,.29,.17,root);
      if(j%2===0)cyl(wood,x,y+.45,gateZ+s*1.06,.06,.72,.06,root);
    }
  }
  for(const s of [-1,1])rod(wood,[start,foot+.81,gateZ+s*1.06],[landing,top+.81,gateZ+s*1.06],.067,root);
  function upstairs(){return p.y>1.74&&p.x>=start-.1&&p.x<gateX+6.2&&Math.abs(p.z-gateZ)<1.98}
  function footing(x,z){
    const u=x-gateX,v=Math.abs(z-gateZ);
    const radius=hypot(x+92,z-59.92);
    if(radius<2.98)return 1.55+.22*Math.min(1,(2.98-radius)/.6);
    if(x>=start&&x<landing&&v<=1.04)return foot+(top-foot)*(x-start)/(landing-start)-.12;
    if(upstairs()&&u>=-6.12&&u<6&&v<2)return top-.12;
    if(x> -76.5&&x< -57.5&&z>55&&z<65&&p.y<.5)return southBank(x,z,2);
  }
  function clear(x,z,street){
    const u=x-gateX,v=Math.abs(z-gateZ);
    if(!street&&p.y<.5&&z>53&&z<64.4&&Math.abs(u)>2.91&&Math.abs(u)<3.42)return false;
    if(!street&&upstairs()){
      if(x<start)return true;
      return x<landing?v<.84:u<5.46&&v<1.47&&(u>-5.87||v<.84);
    }
    if(x>start+.09&&x<landing&&v<1.28)return v<.84&&(p.x<=start+.13||Math.abs(p.z-gateZ)<.85||street);
    if(v<2.28&&Math.abs(u)<6.24)return Math.abs(u)<3.13;
    return true;
  }
  function frame(camera){
    const x=p.x,z=p.z;
    if(!(Math.abs(x-gateX)<6.4&&Math.abs(z-gateZ)<2.5||p.y<.5&&x> -76&&x< -57&&z>54.5&&z<66))return false;
    camera.position.copy(p);camera.position.y+=1.31;body.visible=false;
    return true;
  }
  return {clear,footing,frame};
}
