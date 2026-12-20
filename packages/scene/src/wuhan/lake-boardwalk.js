import {contains,islands} from './layout.js';
import {sea,lakeLevels} from './ring.js';
import {streets} from './streets.js';
import {label} from './shop-sign.js';
import {willow} from './riverfront.js';

const {sin,cos,hypot,PI,abs}=Math;
const oak=0xd39859,wood=0x925338,iron=0x26494a,cream=0xf8e8b7;
const water=sea+lakeLevels[1];
const lake=streets.find(s=>s.kind==='lake').points;
const seats=[72.48,75.52],seatZ=40.58;

// A single run of planks follows the south shore. The third coordinate
// widens the lakeside edge only, leaving the through lane behind the seats.
const path=[lake[3],[58.84,46.17],[60.71,44.12],[64.2,42.06],[69.8,42.2],
  [71.6,42.2,3.15],[76.4,42.2,3.15],[78.6,42.2],[83.15,39.3],[84.91,39.83],lake[7]];
const mix=([x,z],[u,v],t)=>[x+t*(u-x),z+t*(v-z)];
function edges(inset){
  const normals=path.slice(1).map(([x,z],i)=>{
    const dx=x-path[i][0],dz=z-path[i][1],d=hypot(dx,dz);
    return [dz/d,-dx/d];
  });
  return path.map(([x,z,out=1.07],i)=>{
    const [a,b]=normals[i-1]??normals[0],[c,d]=normals[i]??normals.at(-1);
    const scale=1/(1+a*c+b*d);
    return [out-inset,inset-1.07].map(w=>[x+w*(a+c)*scale,z+w*(b+d)*scale]);
  });
}
const tread=edges(.29);
const safe=tread.map(row=>row[0]).concat(tread.map(row=>row[1]).reverse());

function timber(kit,root){
  const {T,box,cyl,rod}=kit;
  const rows=edges(0),points=[],colors=[];
  function quad(a,b,c,d,tint,y=.118){
    const color=new T.Color(tint);
    for(const p of [a,b,c,a,c,d]){
      points.push(p[0],y,p[1]);
      colors.push(color.r,color.g,color.b);
    }
  }
  function pile([x,z],lamp){
    cyl(wood,x,(water+.86)/2,z,.073,1.17-water,.092,root);
    cyl(iron,x,.87,z,.099,.126,.099,root);
    if(lamp){
      cyl('!#ffde98',x,1.033,z,.087,.21,.087,root);
      cyl(iron,x,1.167,z,.12,.065,.12,root);
    }
  }
  for(let i=1;i<rows.length;i++){
    const [a,b]=rows[i-1],[c,d]=rows[i];
    quad(a,b,d,c,0x633f31,.09);
    const n=Math.ceil(hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1])/.233);
    for(let j=0;j<n;j++){
      const tint=[0xd89e63,0xe4ae76,0xc38a54,0xdca870,0xd19964][(i+j)%5];
      quad(mix(a,c,j/n),mix(b,d,j/n),mix(b,d,(j+.96)/n),mix(a,c,(j+.96)/n),tint);
    }
    for(const [p,q] of [[a,c],[b,d]]){
      const len=hypot(p[0]-q[0],p[1]-q[1]);
      const beam=(x,z,h,r,color)=>rod(color,[x[0],h,x[1]],[z[0],h,z[1]],r,root);
      beam(p,q,-.022,.115,wood);
      const start=i===1?mix(p,q,1.36/len):p;
      const end=i===rows.length-1?mix(q,p,1.36/len):q;
      const count=Math.ceil(hypot(start[0]-end[0],start[1]-end[1])/1.76);
      for(let j=0;j<count;j++)pile(mix(start,end,j/count),j===0&&i%2===1);
      if(i===rows.length-1)pile(end,true);
      for(const y of [.37,.61])beam(start,end,y,.018,iron);
      beam(start,end,.854,.057,oak);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const floor=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  floor.receiveShadow=true;
  root.add(floor);
  for(const x of seats){
    for(const dx of [-.85,.85]){
      box(iron,x+dx,.331,seatZ,.086,.45,.496,root);
      box(iron,x+dx,.685,seatZ+.242,.081,1.06,.084,root);
    }
    for(let i=0;i<4;i++){
      box(oak,x,.57,seatZ-.207+.134*i,2.16,.075,.119,root);
      box(wood,x,.734+i*.134,seatZ+.185,2.16,.112,.066,root);
    }
  }
}

function lotus({group,rock,cyl,rod},root){
  // A low, broken band of reeds and stones softens the retaining wall.
  const [shore]=islands.find(i=>i.name==='武昌').holes;
  for(let i=0;i<9;i++){
    const a=shore[i],b=shore[i+1],n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/1.24);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,phase=2.4*j+i;
      const [x,z]=mix(a,b,t);
      const f=.44+.21*sin(phase);
      const X=x-(b[1]-a[1])*f/n,Z=z+(b[0]-a[0])*f/n;
      rock(j%2?0x888775:0x69756c,X,water+.09,Z,.92,.46+.33*cos(phase),.81,root).rotation.y=phase;
      if(sin(phase)<-.22)continue;
      rock(j%2?0x6d9a42:0x85ac48,x,-.61,z,.99,.57,.84,root);
      for(let k=-2;k<=2;k++){
        const length=.89+.26*sin(phase+k);
        rod(k%2?0xb1bb58:0x6d933f,[X,water,Z],[X+k*.11,water+length,Z+.22*cos(k)],.044,root);
      }
    }
  }
  const pool=group(0,water,0,root);
  for(const [x,z] of [[62,40.59],[67.5,39.72],[70.8,37.84],[77.7,38.1],[82.7,37.38]]){
    for(let j=0;j<11;j++){
      const a=2.4*j,X=x+.44*Math.sqrt(j)*cos(a),Z=z+.27*Math.sqrt(j)*sin(a),r=.19+.078*cos(j*3);
      cyl(j%2?0x64964a:0x87b745,X,.075+j*.004,Z,r,.029,r,pool).scale.z*=.82;
      if(j%5)continue;
      const h=.39+.128*sin(x+j);
      rod(0x578346,[X,0,Z],[X,h,Z],.018,pool);
      for(let i=0;i<6;i++){
        const t=i*PI/3;
        const petal=rock(i%2?0xf6809a:0xffc1cf,X+.083*cos(t),h,Z+.083*sin(t),.107,.063,.06,pool);
        petal.rotation.set(0,-t,.6,'YXZ');
      }
      cyl(0xfecd57,X,h+.041,Z,.061,.075,.061,pool);
    }
  }
}

export function lakeBoardwalk(kit,body,junction,walls){
  const {group,box,cyl}=kit;
  const root=group();
  root.name='东湖栈道';
  timber(kit,root);
  lotus(kit,root);
  const local=(u,v)=>{
    const [x,,z]=junction.site(u,v);
    return [x,z];
  };
  const north=[lake[13],local(-1.62,2.4),local(-2.55,1.95),local(-2.55,0)];
  for(let i=1;i<north.length;i++){
    const [x,z]=north[i-1],[u,v]=north[i];
    box(0xe6bc86,(x+u)/2,.073,(z+v)/2,hypot(u-x,v-z),.052,1.27,root).rotation.y=-Math.atan2(v-z,u-x);
    if(i>1)cyl(0xe6bc86,x,.073,z,.636,.052,.636,root);
  }
  for(const [x,z,yaw,text] of [[57.62,47.93,PI/3,'东湖栈道'],[67.25,24.8,.67,'螃蟹岬 地铁 ↗']]){
    const pole=group(x,0,z,root);
    pole.rotation.y=yaw;
    box(wood,0,.83,0,.097,1.66,.102,pole);
    box(iron,0,1.57,0,1.82,.491,.11,pole);
    label(kit,pole,text,0,1.57,.071,1.78,'#215651');
    walls.push([x,z,.06,.06,1.84]);
  }
  for(const [x,z] of [[56.44,49.2],[66,45.55],[81.71,43.13]]){
    const tree=group(x,.03,z,root);
    tree.scale.setScalar(.81);
    willow(kit,tree);
    walls.push([x,z,.39,.39,2.8]);
  }
  let seat;
  function nearby(){
    const {x,z}=body.position;
    return seats.find(u=>hypot(x-u,z-seatZ)<1.61);
  }
  return {
    path,north,
    includes(x,z){return x>57&&x<89&&z>37&&z<51&&contains(safe,x,z)},
    clear(x,z){return z<40||z>41.14||seats.every(u=>abs(x-u)>1.36)},
    reset(){seat=undefined},
    action(){return seat?'起身':nearby()?'坐下看湖':''},
    interact(){seat=seat?undefined:nearby()},
    frame(camera){
      if(!seat)return false;
      body.visible=false;
      camera.position.set(seat,1.37,seatZ-.14);
      return true;
    }
  };
}
