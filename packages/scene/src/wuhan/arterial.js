import {route,station,circuit,halfRoad,halfDeck,circle,busPose,vehicle,elevation} from './ring.js';
import {point} from './layout.js';

const {sin,cos,hypot}=Math;
function testBus(kit){
  const {box,cyl,group,sign}=kit;
  const bus=group(),glass=0x254464,red=0xd74432,cream=0xffedb9;
  const {length:l,width:w,height:h}=vehicle;
  box(red,0,h/2+.11,0,w,h-.22,l,bus);
  box(cream,0,h-.05,0,w+.03,.1,l+.02,bus);
  box(cream,0,.55,0,w+.02,.09,l+.02,bus);
  for(const side of [-1,1]){
    for(const y of [1.04,2.12]){
      box(glass,0,y,side*l/2,w-.13,.74,.03,bus);
      for(let j=-2;j<=2;j++)box(glass,side*w/2,y,j*.86,.03,.73,.77,bus);
    }
    for(const z of [-1.42,1.42]){
      cyl(0x253043,side*w/2,.29,z,.29,.085,.29,bus).rotation.z=Math.PI/2;
      cyl(cream,side*(w/2+.05),.29,z,.14,.025,.14,bus).rotation.z=Math.PI/2;
    }
    box('!#fff2a5',side*.47,.39,-l/2,.17,.11,.04,bus);
  }
  sign('64',0,1.55,-l/2-.03,1.14,bus).rotation.y=Math.PI;
  sign('64',0,1.55,l/2+.03,1.14,bus);
  let distance=35;
  return dt=>{
    distance=(distance+dt*4.1)%circuit;
    const {x,y,z,yaw,pitch}=busPose(distance);
    bus.position.set(x,y+.13,z);
    bus.rotation.set(pitch,yaw,0,'YXZ');
  };
}

export function arterial(kit,flat){
  const {T,box,cyl}=kit;
  const vertices=[],tints=[],indices=[];
  // Build shared strips so the pavement bends through the turns without
  // seams between straight boxes. The raised verges belong to walkers.
  function band(left,right,y,color,path=route){
    const c=new T.Color(color);
    for(const [i,p] of path.entries()){
      const n=vertices.length/3;
      for(const o of [left,right]){
        const x=p.x-sin(p.a)*o,z=p.z+cos(p.a)*o;
        const inset=path===route&&Math.hypot(x-circle[0],z-circle[1])<4.5 ? .09 : 0;
        vertices.push(x,elevation(x,z)+y-inset,z);
        tints.push(c.r,c.g,c.b);
      }
      if(i)indices.push(n-2,n-1,n,n,n-1,n+1);
    }
  }
  for(let i=-3;i<3;i++)band(i*halfRoad/3,(i+1)*halfRoad/3,.102,0x45586c);
  for(const sign of [-1,1]){
    band(sign<0?-halfDeck:halfRoad,sign<0?-halfRoad:halfDeck,.127,0xdddbca);
    band(sign*2.01-.047,sign*2.01+.047,.122,0xfbc668);
  }
  // Sample the turning apron on the same slope as the adjoining lanes.
  const [x,z]=circle;
  const round=Array.from({length:81},(_,i)=>({x,z,a:-Math.PI*i/40}));
  for(let i=0;i<10;i++)band(2+i*.25,2.25+i*.25,.17,0x45586c,round);
  band(2.01,2.14,.18,0xfbc668,round);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const road=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true}));
  road.receiveShadow=true;
  flat.add(road);

  const stops=[[108,618],[105,497],[136,367],[340,258],[567,238],[895,238],
    [715,780],[964,641],[1192,477]].map(p=>point(p));
  const crossings=stops.map(([x,z])=>route.reduce((a,b)=>
    hypot(x-a.x,z-a.z)<hypot(x-b.x,z-b.z)?a:b).s+2.3);
  function paint(s,o,w,l){
    const p=station(s,o),b=station(s-.15,o),f=station(s+.15,o);
    for(const q of [p,b,f])q.y=elevation(q.x,q.z);
    const slope=Math.atan2(f.y-b.y,hypot(f.x-b.x,f.z-b.z));
    box(0xf9f5de,p.x,p.y+.122,p.z,l,.018,w,flat).rotation.set(0,-p.a,slope,'YXZ');
  }
  for(let s=1;s<circuit;s+=3.25){
    if((s>4&&s<circuit-12)&&crossings.every(c=>Math.abs(s-c)>1.65))paint(s,0,.095,1.12);
  }
  for(const s of crossings)for(let j=-4;j<=4;j++)paint(s,j*.43,.26,1.04);

  cyl(0xdddbca,x,2.45,z,2,.25,2,flat);
  cyl(0x98bf71,x,2.57,z,1.82,.1,1.82,flat);
  return testBus(kit);
}
