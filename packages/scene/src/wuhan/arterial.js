import {extraSpan,route,station,bridgeStart,circuit,halfRoad,halfDeck,busPose,vehicle,elevation} from './ring.js';
import {point,crossings as bridges} from './layout.js';

const {sin,cos,hypot}=Math;
// Both services brake into the same bay and recover their timing on
// the straight after the stop. Elsewhere the existing tour clock is unchanged.
export const squareStop=96+extraSpan+2.3;
export function serviceDistance(distance){
  const d=distance-squareStop-Math.round((distance-squareStop)/circuit)*circuit;
  const t=Math.abs(d);
  if(t>=31)return distance;
  const f=Math.max(0,(t-7)/24);
  return distance-d+Math.sign(d)*f*f*(69-38*f);
}
function transitTraffic(kit){
  const {box,cyl,group,sign}=kit;
  const bus=group(),glass=0x254464,red=0xd74432,cream=0xffedb9;
  const {length:l,width:w,height:h}=vehicle;
  box(red,0,h/2+.06,0,w,h-.32,l,bus);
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
  bus.name='Route 64';
  const trolley=group(),aqua=0x168f96;
  trolley.name='Route 1';
  box(0xf7efda,0,.938,0,w,1.394,l,trolley);
  box(aqua,0,.54,0,w+.027,.561,l+.036,trolley);
  box(aqua,0,1.639,0,w+.04,.124,l+.045,trolley);
  for(const side of [-1,1]){
    box(glass,0,1.12,side*2.27,1.166,.666,.044,trolley);
    for(let j=-2;j<=2;j++)box(glass,side*.644,1.134,j*.86,.036,.613,.788,trolley);
    for(const z of [-1.42,1.42]){
      cyl(0x27343e,side*.631,.291,z,.29,.095,.29,trolley).rotation.z=Math.PI/2;
      cyl(cream,side*.686,.291,z,.134,.025,.134,trolley).rotation.z=Math.PI/2;
    }
    box('!#fff0a9',side*.468,.487,-2.277,.172,.102,.04,trolley);
    kit.rod(0x3d4144,[side*.21,1.69,-.41],[side*.289,3.29,2.22],.028,trolley);
  }
  sign('1',0,1.524,-2.309,.62,trolley).rotation.y=Math.PI;
  sign('1',0,1.524,2.309,.62,trolley);
  function place(coach,d){
    const {x,y,z,yaw,pitch}=busPose(serviceDistance(d));
    coach.position.set(x,y+.13,z);
    coach.rotation.set(pitch,yaw,0,'YXZ');
  }
  return seconds=>{
    const lead=35+seconds*4.1,lag=lead-49.2;
    place(bus,lead);
    place(trolley,lag);
    const d=(lag%circuit+circuit)%circuit;
    trolley.visible=d>445||d<squareStop+1;
  };
}

export function arterial(kit,flat){
  const {T,box}=kit;
  const vertices=[],tints=[],indices=[];
  const link=bridges[3],dx=-sin(link.yaw),dz=-cos(link.yaw);
  const endX=link.x+link.length*dx,endZ=link.z+link.length*dz;
  const junction=route.reduce((a,b)=>hypot(a.x-endX,a.z-endZ)<hypot(b.x-endX,b.z-endZ)?a:b);

  // Build shared strips so the pavement bends through the turns without
  // seams between straight boxes. The raised verges belong to walkers.
  function band(left,right,y,color){
    const c=new T.Color(color);
    for(const [i,p] of route.entries()){
      const n=vertices.length/3;
      const junctionGap=p.s>circuit-19||p.s<5.4;
      for(const o of [left,right]){
        const x=p.x-sin(p.a)*o,z=p.z+cos(p.a)*o;
        vertices.push(x,elevation(x,z)+(y===.102&&junctionGap ? .085 : y),z);
        tints.push(c.r,c.g,c.b);
      }
      // Open both yellow edge lines where the airport road crosses the ring.
      if(i&&(!junctionGap||y===.102)&&(y!==.122||Math.abs(p.s-junction.s)>2.7))indices.push(n-2,n-1,n,n,n-1,n+1);
    }
  }
  for(let i=-3;i<3;i++)band(i*halfRoad/3,(i+1)*halfRoad/3,.102,0x45586c);
  for(const sign of [-1,1]){
    band(sign<0?-halfDeck:halfRoad,sign<0?-halfRoad:halfDeck,.127,0xdddbca);
    band(sign*2.01-.047,sign*2.01+.047,.122,0xfbc668);
  }
  // Round the diagonal approach into the southbound street. A shallow
  // bellmouth covers both kerbs, tapering back to the local road width.
  const asphalt=new T.Color(0x45586c),street=new T.Color(0x627386);
  for(let i=0;i<=32;i++){
    const t=i/32,u=1-t;
    const x=endX-6*dx*u*u,z=endZ-6*dz*u*u+5*t*t;
    const a=Math.atan2(6*dz*u+5*t,6*dx*u);
    const half=1.37-.07*t+.64*Math.sin(Math.PI*t)**2;
    const n=vertices.length/3;
    const color=asphalt.clone().lerp(street,Math.max(0,5*t-4));
    for(const side of [-1,1]){
      vertices.push(x-side*half*sin(a),.152,z+side*half*cos(a));
      tints.push(color.r,color.g,color.b);
    }
    if(i)indices.push(n-2,n-1,n,n,n-1,n+1);
  }
  // Stop bars on the side roads leave the through lanes clear.
  box(0xfff5d9,endX+.63,.164,endZ+2.46,1.08,.012,.12,flat);
  box(0xfff5d9,endX-4.15*dx-.63*dz,.164,endZ-4.15*dz+.63*dx,1.08,.012,.12,flat).rotation.y=Math.atan2(dx,dz);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const road=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true}));
  road.receiveShadow=true;
  flat.add(road);

  const stops=[[108,618],[105,497],[136,367],[340,258],[567,238],[895,238],
    [715,780],[1192,477]].map(p=>point(p));
  const crossings=stops.map(([x,z])=>route.reduce((a,b)=>
    hypot(x-a.x,z-a.z)<hypot(x-b.x,z-b.z)?a:b).s+2.3);
  crossings[3]=junction.s+4.7;
  // Cross the riverside road toward the old street and the metro.
  for(const [x,z] of [point([658,827]),point([810,728]),point([958,645])]){
    crossings.push(route.reduce((a,b)=>hypot(x-a.x,z-a.z)<hypot(x-b.x,z-b.z)?a:b).s);
  }
  function paint(s,o,w,l){
    const p=station(s,o),b=station(s-.15,o),f=station(s+.15,o);
    for(const q of [p,b,f])q.y=elevation(q.x,q.z);
    const slope=Math.atan2(f.y-b.y,hypot(f.x-b.x,f.z-b.z));
    box(0xf9f5de,p.x,p.y+.122,p.z,l,.018,w,flat).rotation.set(0,-p.a,slope,'YXZ');
  }
  for(let s=7.5;s<circuit-22;s+=3.25){
    if(s>bridgeStart-.4&&s<bridgeStart+bridges[0].length+.4)continue;
    if(Math.abs(s-junction.s)>3&&crossings.every(c=>Math.abs(s-c)>1.65))paint(s,0,.095,1.12);
  }
  for(const s of crossings)for(let j=-4;j<=4;j++)paint(s,j*.43,.26,1.04);

  return transitTraffic(kit);
}
