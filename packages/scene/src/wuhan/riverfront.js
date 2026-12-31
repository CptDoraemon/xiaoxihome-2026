import {line,point} from './layout.js';
import {elevation,sea} from './ring.js';
import {neighbour} from './liuduqiao.js';

const {PI,hypot,cos,sin}=Math;
const hankou=line('1063,321 1022,382 953,451 871,487 770,533');
const wuchang=line('733,731 852,660 954,604 1041,558 1104,514 1189,448');
const top=.37,foot=5.51,edge=7.93,low=sea+1.36;
const iron=0x343842,stone=0xdbb895,cream=0xffe4c1,glow='!#ffe096';
const clamp=t=>Math.min(1,Math.max(0,t));

// Follow each bank with the water on its left. Miter the bends so all steps and both paths share
// a continuous seam. The cross-shore coordinate is positive toward the water.
function profile(path,offset,scale){
  const minX=Math.min(...path.map(p=>p[0]))-11,maxX=Math.max(...path.map(p=>p[0]))+11;
  const minZ=Math.min(...path.map(p=>p[1]))-11,maxZ=Math.max(...path.map(p=>p[1]))+11;
  let length=0;
  const spans=path.slice(1).map(([u,v],i)=>{
    const [x,z]=path[i],l=hypot(u-x,v-z),s=length;
    length+=l;
    return {x,z,s,l,dx:(u-x)/l,dz:(v-z)/l};
  });
  for(const [i,p] of spans.entries()){
    const bend=q=>(p.dx*q.dz-p.dz*q.dx)/(1+p.dx*q.dx+p.dz*q.dz);
    p.left=bend(spans[i-1]??p);
    p.right=bend(spans[i+1]??p);
  }

  function site(s,d){
    const p=spans.find(p=>s<=p.s+p.l)??spans.at(-1);
    const t=clamp((s-p.s)/p.l);
    const lateral=d*scale+offset;
    const along=t*p.l+lateral*(t*p.right+(1-t)*p.left);
    const x=p.x+p.dx*along+p.dz*lateral,z=p.z+p.dz*along-p.dx*lateral;
    const y=elevation(p.x+t*p.l*p.dx,p.z+t*p.l*p.dz)+.124;
    return {x,z,y:y+(low-y)*clamp((d-top)/(foot-top)),yaw:Math.atan2(p.dz,-p.dx)};
  }
  function locate(x,z){
    if(x<minX||x>maxX||z<minZ||z>maxZ)return;
    for(const p of spans){
      const u=x-p.x,v=z-p.z,d=u*p.dz-v*p.dx;
      if(d<offset-2.11*scale||d>edge*scale+offset)continue;
      const a=u*p.dx+v*p.dz-d*p.left,l=p.l+d*(p.right-p.left);
      if(a>=-1e-6&&a<=l+1e-6)return {s:p.s+p.l*a/l,d:(d-offset)/scale};
    }
  }

  return {length,site,locate,spans};
}

function terraces(kit,root,{length,site,spans},east){
  const {T}=kit;
  const xyz=[],rgb=[],uv=[];
  function quad(a,b,c,d,color){
    const tint=new T.Color(color);
    if(!east)tint.multiplyScalar(1.16);
    for(const p of [a,b,c,a,c,d]){
      xyz.push(p.x,p.y,p.z);
      // Run the joints along the bank and around its bends. Continue down
      // the risers without stretching the top face over the vertical edge.
      if(!east)uv.push((p.s??p.x)/3.8,((p.d??p.z)-p.y)/3.8);
      rgb.push(tint.r,tint.g,tint.b);
    }
  }
  const stations=[0];
  for(const p of spans){
    const n=Math.ceil(p.l/.974);
    for(let i=1;i<=n;i++)stations.push(p.s+p.l*i/n);
  }
  for(let j=1;j<stations.length;j++){
    const l=stations[j-1],r=stations[j];
    const strip=(a,b,col)=>{
      const [p,q]=a,[u,v]=b;
      quad(p,q,v,u,col);
      if(j===1)quad(p,u,{...u,y:sea-.22},{...p,y:sea-.22},stone);
      if(j===stations.length-1)quad(v,q,{...q,y:sea-.22},{...v,y:sea-.22},stone);
    };
    // Lift just the inland lip over the ring sidewalk, leaving steps intact.
    const row=d=>[l,r].map(s=>{
      const p=site(s,d);
      return {...p,s,d,y:p.y+(d<-.39 ? .026 : 0)};
    });
    const shelf=(d,at)=>row(d).map((p,k)=>({...p,y:at[k].y}));
    const bands=[-2.11,-1.95,-1.86,-1.12,-.39,.21,top];
    for(let k=1;k<bands.length;k++){
      const fill=k===2?0xa26148:k===6?0xf7ddb6:!east?0xd6c4a7:(j+k)%2?0xdacbac:0xcdbd9e;
      strip(row(bands[k-1]),row(bands[k]),fill);
    }
    const bottom=row(-2.11);
    strip(bottom,bottom.map(p=>({...p,y:p.y-.26})),stone);
    let prev=row(top);
    for(let i=1;i<=24;i++){
      const d=top+(foot-top)*i/24,lip=shelf(d,prev);
      const next=row(d);
      strip(prev,lip,i%5===0?0xf9d7a5:(j+i)%3?0xd9bb9f:0xe5c7ac);
      strip(lip,next,i%5===0?0x906856:0xb18a73);
      prev=next;
    }
    for(let i=1;i<=6;i++){
      const next=row(foot+(edge-foot)*i/6);
      strip(prev,next,i===6?0xf3d7a7:!east?0xb48b76:(j+i)%3?0xae8271:0xbf9482);
      prev=next;
    }
    strip(prev,prev.map(p=>({...p,y:sea-.27})),0x86736c);
  }
  // Taper the upper paving into the existing customs-house approach.
  if(!east){
    const [tx,tz]=point([724,516]);
    const a=site(length,-2.11),b=site(length,top);
    const join=(t,side)=>{
      const begin=side?a:b,x=begin.x+(tx-begin.x)*t,z=begin.z+(tz+(side?-.65:.65)-begin.z)*t;
      return {x,z,y:t===0?begin.y:elevation(x,z)+.136};
    };
    for(let i=0;i<15;i++){
      const t=i/15,u=(i+1)/15;
      quad(join(t,true),join(u,true),join(u,false),join(t,false),0xd6c4a7);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  if(!east)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:east?null:kit.hankouStone}));
  mesh.receiveShadow=true;
  root.add(mesh);
}

export function willow({rod,rock,cyl},p){
  cyl(stone,0,.152,0,.49,.308,.49,p);
  cyl(cream,0,.313,0,.525,.067,.525,p);
  cyl(0x617835,0,.354,0,.457,.033,.457,p);
  rod(0x71432a,[0,.341,0],[-.179,2.12,0],.164,p);
  for(let i=0;i<7;i++){
    const t=i*2*PI/7,x=cos(t),z=sin(t),y=2.941+.19*(i%3);
    rod(0x745038,[-.163,1.683+i*.067,0],[x,y,z],.083,p);
    rock(i%2?0x679035:0x659842,x,y,z,.985,.677,1.019,p);
    for(let k=0;k<4;k++){
      const a=t+(k-1.5)*.237,h=.84+.64*(.5+.5*sin(19*a));
      const end=[1.701*cos(a),y-h,1.701*sin(a)];
      const c=[0x619537,0x9bbd3f,0x86b636,0x487c42][(i+k)%4];
      rod(c,[1.43*cos(a),y+.151,1.43*sin(a)],end,.041,p);
      for(let m=0;m<3;m++){
        const r=1.566+.081*m;
        const leaf=rock(c,r*cos(a),y-h*(m+.43)/3,r*sin(a),.081,.309,.094,p);
        leaf.rotation.z=.28*cos(a);
      }
    }
  }
  rock(0x87aa3f,0,3.473,0,1.467,.769,1.467,p);
  for(let j=0;j<10;j++)rock(j%3?0xff8262:cream,.371*cos(j*2.4),.445,.371*sin(j*2.4),.085,.106,.085,p);
}

function lamp({cyl,ball,rod},p){
  cyl(iron,0,.289,0,.126,.601,.126,p);
  cyl(iron,0,1.532,0,.056,2.418,.056,p);
  for(const y of [.56,2.28,2.63])cyl(0xc19753,0,y,0,.093,.096,.093,p);
  for(const s of [-1,1]){
    rod(iron,[0,2.547,0],[s*.354,2.456,0],.039,p);
    cyl(iron,s*.354,2.361,0,.097,.201,.097,p);
    ball(glow,s*.354,2.106,0,.16,.202,.16,p);
  }
  ball(glow,0,2.896,0,.181,.219,.181,p);
}

function diamond({T,group,rod},parent){
  const p=group(0,0,0,parent);
  const rim=[[0,.58,0],[.54,0,0],[0,-.81,0],[-.54,0,0]];
  const xyz=[],rgb=[];
  for(const [i,color] of [0xff4735,0xffcc24,0x028ac9,0xff8832].entries()){
    const a=rim[i],b=rim[(i+1)%4],tint=new T.Color(color);
    xyz.push(...a,...b,0,0,.085);
    for(let j=0;j<3;j++)rgb.push(tint.r,tint.g,tint.b);
    rod(cream,a,b,.013,p);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  p.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  for(const side of [-1,1]){
    let a=rim[2];
    for(let j=1;j<=6;j++){
      const b=[side*j*.056+.086*sin(j*1.21),-.81-j*.135,.08*sin(j)];
      rod(side<0?0xff4033:0xffc521,a,b,.034,p);
      a=b;
    }
  }
  return p;
}

function swallow(kit,parent){
  const {group,rod,rock,ball}=kit;
  const p=group(0,0,0,parent);
  rock(iron,0,0,0,.223,.581,.139,p);
  ball(0xda4535,0,.268,.089,.163,.164,.088,p);
  for(const s of [-1,1]){
    const wing=rock(iron,s*.491,.135,0,.641,.223,.073,p);
    wing.rotation.z=s*.393;
    rod(cream,[s*.207,.145,.079],[s*.914,.362,.056],.037,p);
    rod(iron,[0,-.218,0],[s*.418,-.809,0],.085,p);
    let a=[s*.418,-.809,0];
    for(let i=1;i<=9;i++){
      const b=[s*(.418+.179*sin(i*.867)),-.809-i*.219,.156*sin(i)];
      rod(s>0?0xef6839:0xffcf57,a,b,.026,p);a=b;
    }
  }
  return p;
}

export function riverfront(kit,walls,east=false){
  // Keep the Wuchang upper promenade outside the ring road's sidewalks.
  const bank=profile(east?wuchang:hankou,east?1.37:0,east?.72:1);
  const {site,locate,length}=bank;
  const {group,cyl,rod,ball}=kit;
  const root=group(),near=group(0,0,0,root);
  root.name=east?'武昌江滩':'汉口江滩';
  terraces(kit,root,bank,east);
  function at(s,d,r=0,parent=root){
    const {x,y,z,yaw}=site(s,d),p=group(x,y,z,parent);
    p.rotation.y=yaw;
    if(r)walls.push([x,z,r,r,y+3,true]);
    return p;
  }
  for(const s of east?[14.28,20.15,25.84,30.4,37.2,44.1,51.9,58.8,65.4,72.1]:[10.6,16.83,22.63,28.34,35.83,41.63,47.74]){
    willow(kit,at(s,-1.825,.428));
    lamp(kit,at(s-2.44,-1.819,.125));
  }
  const post=(s,d)=>{
    const p=at(s,d);
    cyl(iron,0,.286,0,.066,.571,.066,p);
    cyl(stone,0,.069,0,.118,.142,.118,p);
    ball(0xc59458,0,.608,0,.087,.087,.087,p);
    return p.position;
  };
  function fence(points){
    let prev;
    for(const [s,d] of points){
      const p=post(s,d);
      if(prev)for(let i=0;i<4;i++){
        const sample=t=>[prev.x+(p.x-prev.x)*t,prev.y+(p.y-prev.y)*t+.533-.16*sin(PI*t),prev.z+(p.z-prev.z)*t];
        rod(iron,sample(i/4),sample((i+1)/4),.022,root);
      }
      prev=p;
    }
  }
  const n=Math.ceil(length/1.68);
  fence(Array.from({length:n+1},(_,i)=>[length*i/n,edge-.143]));
  for(const s of [0,length])fence(Array.from({length:9},(_,i)=>[s,top+i*(edge-top-.144)/8]));
  for(const [i,s] of (east?[3,12,13,19,33,34,47,58,59,69]:[5,6,15,23,24,32,40,48]).entries()){
    const p=at(s,1.442+(i%3)*1.285,0,near);
    neighbour(kit,p,0,0,0,[0xce4733,0x259499,0x364d72,0xe5ad42][i%4],true,i===4);
    p.position.y-=.312;
  }
  for(const [i,s] of [7.9,19.38,29.94,39.48,46.8].entries()){
    const p=at(s,7.231,0,near);
    neighbour(kit,p,0,0,i%2?.23:-.31,i%2?0xe1b35e:0x42888e);
  }
  function flyKites(){
    const child=at(26.71,4.96,0,near);
    neighbour(kit,child,0,0,0,0x3765aa).scale.setScalar(.748);
    const kite=swallow(kit,near);
    const flyer=at(13.21,5.48,0,near);
    neighbour(kit,flyer,0,0,0,0xd54637,false,true);
    rod(cream,[-.18,1.076,.363],[.18,1.076,.363],.055,flyer);
    for(const side of [-1,1])cyl(iron,side*.083,1.076,.363,.119,.028,.119,flyer).rotation.z=PI/2;
    const small=diamond(kit,near);
    const up=new kit.T.Vector3(0,1,0),dir=new kit.T.Vector3();
    function tether(body,person,x,y,z){
      const anchor=person.localToWorld(new kit.T.Vector3(x,y,z));
      const thread=group(anchor.x,anchor.y,anchor.z,near);
      cyl(cream,0,.5,0,.009,1,.009,thread);
      return (dx,dy,dz)=>{
        dir.set(dx,dy,dz);
        body.position.copy(anchor).add(dir);
        thread.scale.y=dir.length();
        thread.quaternion.setFromUnitVectors(up,dir.normalize());
      };
    }
    const flySwallow=tether(kite,child,.14,.796,.267);
    const flyDiamond=tether(small,flyer,0,1.076,.363);
    return t=>{
      flySwallow(6.13+1.27*sin(t*.67),9.24+.57*sin(t*1.3),3.28+.89*cos(t*.92));
      kite.rotation.set(.13*cos(t),-2.62,.33*sin(t*.9)-.32);
      flyDiamond(3.93+.72*cos(t*.72),6.97+.41*sin(t*1.21),3.27+.58*sin(t*.83));
      small.rotation.set(.16*sin(t*.79),2.94,.23*cos(t*1.32)+.17);
    };
  }
  const wind=east?null:flyKites();
  const walkers=(east?[1,13,24,36,49,61]:[2,14,25,38]).map((start,i)=>{
    const p=group(0,0,0,near);
    const body=neighbour(kit,p,0,0,0,[0xcd604b,0x3e6b7b,0xdc9946,0x577544][i],false,false,true);
    const legs=[-1,1].map(s=>{
      const hip=group(s*.111,.782,0,body);
      rod(iron,[0,0,0],[0,-.686,0],.089,hip);
      kit.box(cream,0,-.72,.044,.163,.103,.213,hip);
      return hip;
    });
    return time=>{
      const travel=(time*(.71+i*.03)+i*3.82)%19;
      const s=start+9.5-Math.abs(9.5-travel);
      const {x,y,z,yaw}=site(s,i%2?5.946:-.087);
      p.position.set(x,y,z);
      p.rotation.y=yaw+(travel<9.5?-1:1)*PI/2;
      legs[0].rotation.x=.329*sin(travel*7.4);
      legs[1].rotation.x=-legs[0].rotation.x;
    };
  });
  function detail(eye,t){
    near.visible=eye.distanceToSquared(center)<64*64;
    if(!near.visible)return;
    for(const move of walkers)move(t);
    wind?.(t);
  }
  const middle=site(length/2,0);
  const center=new kit.T.Vector3(middle.x,0,middle.z);
  detail(center,0);
  return {
    length,site,detail,
    includes(x,z){
      const at=locate(x,z);
      return !!at&&at.d<edge-.46&&(at.d<top||at.s>.34&&at.s<length-.34);
    },
    grade(x,z,ground){
      const at=locate(x,z);
      if(!at)return ground;
      return site(at.s,at.d).y-.12;
    }
  };
}
