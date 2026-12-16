import { cityHall } from './city-hall.js';
import { paving } from './paving.js';
import { skaters } from './skaters.js';
import { civic } from './civic.js';
import { gardens } from './gardens.js';
import { studio, lake } from './studio.js';
import { interiors } from './interiors.js';
import { outskirts, traffic, explorer } from './travels.js';

export const places={
  'City Hall':[-16,22], 'York University':[-16,-6], 'CN Tower':[16,-9],
  'Rogers Centre':[21,23], Aquarium:[9,23], Equinox:[0,0],
  Airport:[-53,-39], 'Centre Island':[0,57], 'Hiking Island':[6,-59],
  'GO Station':[-39,13], Niagara:[-106,10], 'Car park':[-15,-25], Marina:[16,29]
};
import {cream,blue,red,steel,gold,white,wood,tau} from './palette.js';
const {sin,cos,PI,abs,hypot}=Math;
export function world(T,scene) {
  const s=studio(T,scene);
  const {box,cyl,cone,rock,ball,group,rod,sign}=s;
  const water=lake(T,scene);
  let seed=718;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const paths=[], barriers=[], actions=[], animate=[];
  function floor(x,z,w,d,h=0) {
    paths.push((a,b)=>abs(a-x)<=w/2 && abs(b-z)<=d/2 ? h : null);
  }
  function block(x,z,w,d) {
    barriers.push((a,b)=>abs(a-x)<w/2+.24 && abs(b-z)<d/2+.24);
  }
  function ground(x,z) {
    if(barriers.some(test=>test(x,z))) return null;
    for(let i=paths.length-1;i>=0;i--){
      const h=paths[i](x,z);
      if(h!=null) return h;
    }
    return null;
  }
  const tree=s.tree;
  const lanterns=[],slabs=[];
  function lamp(x,z) {
    lanterns.push(x,1.67,z);
    cyl(steel,x,.79,z,.055,1.58,.055);
    cyl(gold,x,1.64,z,.13,.35,.13);
    cone(steel,x,1.89,z,.22,.18,.22);
  }
  function entry(x,z,w,h){
    box(steel,x,h/2,z,w,h,.18);
    for(const k of [-1,1]){
      box(0x316481,x+k*w*.222,h*.47,z+.11,w*.42,h*.91,.08);
      box(gold,x+k*w*.47,h/2,z+.08,.075,h,.12);
      box(cream,x+k*.1,h*.44,z+.19,.035,.49,.04);
    }
    box(gold,x,h,z,w,.1,.24);
    box(wood,x,h+.13,z+.38,w+.66,.16,1.15);
    box(cream,x,.067,z+.5,w+.44,.13,1.02);
  }
  function island(x,z,r,autumn=false) {
    const radius=a=>r/Math.pow(cos(a)**4+sin(a)**4,.25);
    paths.push((a,b)=>((a-x)/r)**4+((b-z)/r)**4<.98?0:null);
    const shape=new T.Shape();
    for(let i=0;i<=64;i++){
      const a=i*tau/64, u=cos(a)*radius(a),v=sin(a)*radius(a);
      if(i) shape.lineTo(u,v); else shape.moveTo(u,v);
      if(i===64) continue;
      const px=x+u,pz=z+v;
      const b=(i+1)*tau/64,dx=cos(b)*radius(b)-u,dz=sin(b)*radius(b)-v;
      const span=hypot(dx,dz),angle=Math.atan2(-dz,dx);
      // Continuous cut-stone coping over darker, staggered armour stone.
      box(i%3?0xf3d6ac:0xf5dfc4,px+dx/2,-.075,pz+dz/2,span-.012,.17,.38).rotation.y=angle;
      rock([0xb78368,0xe1ae82,0x986d62][i%3],px,-.6,pz,span*.76,.34+random()*.25,.55+random()*.34).rotation.y=angle;
      if(i%16>1 && i%16<14 && !(abs(px)<10 && abs(pz)<10)){
        const gx=x+u*.9,gz=z+v*.9;
        cyl(0x97bc46,gx,.023,gz,1.58,.05,1.58);
        if(i%2===0) tree(gx,gz,.65+random()*.61,autumn);
        const sx=gx+u*.056,sz=gz+v*.056;
        rock(i%3?0x689b3a:0x87ad36,sx,.16,sz,.58,.34,.49);
        for(let k=0;k<4;k++){
          const a=k*2.4+i;
          rock([0xff8ea4,0xffda48,cream,0xf86272][(i+(k>>1))%4],
            sx+.36*cos(a),.41+random()*.12,sz+.29*sin(a),.115,.104,.115);
        }
      }
      if(i%8===2){
        lamp(x+u*.8,z+v*.8);
        s.reflection(px,pz);
      }
    }
    const groundMesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.88,bevelEnabled:false}),
      new T.MeshStandardMaterial({color:0xe3c5a8}));
    groundMesh.rotation.x=-PI/2;
    groundMesh.position.set(x,-.88,z);
    groundMesh.receiveShadow=true;
    scene.add(groundMesh);
    if(r===14)slabs.push(groundMesh);
  }
  for(const x of [-16,16]) for(const z of [-16,16]) island(x,z,14,x<0&&z<0);

  function bed(x,z,r){
    cyl(cream,x,.14,z,r,.28,r);
    cyl(0x78a534,x,.3,z,r-.12,.08,r-.12);
    tree(x,z,.94,false,.32);
    for(let i=0;i<24;i++){
      const a=i*tau/24;
      rock(i%3?0xf57893:0xffc63c,x+cos(a)*(r-.35),.48,z+sin(a)*(r-.35),.25,.24,.25);
    }
  }
  for(const side of [-1,1]){
    for(const z of [-22,-10])bed(16+7*side,z,1.9);
    for(const z of [-12,-8])bed(-16+8*side,z,1.42);
    bed(15+8*side,25.5,1.4);
    for(let j=0;j<3;j++){
      const x=-16+side*8.15,z=17+j*4;
      box(cream,x,.36,z,.63,.24,2.4);
      for(const k of [-1,1])box(steel,x,.14,z+k*.9,.52,.28,.18);
      lamp(x,z+1.6);
    }
  }
  for(const [x,z,r] of [[16,-16,5.9],[-16,-10,3.3],[-6,20,2.35],[6,22,2.25]]){
    cyl(0xb78b71,x,.012,z,r,.024,r);
    cyl(cream,x,.032,z,r-.15,.023,r-.15);
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      box(0xd8b28e,x+cos(a)*(r-.68),.05,z+sin(a)*(r-.68),1.1,.02,.12).rotation.y=-a;
    }
  }
  for(const [x,z,w,d] of [[16,-6,3,7],[16,-26,3,7],[9,24,3,7],[21,25,3,7],[-16,-5,3,5]]){
    box(0xf5dfba,x,.015,z,w,.03,d);
    for(const k of [-1,1])box(wood,x+k*w/2,.03,z,.09,.06,d);
  }
  // North car park and garden
  box(steel,-16,.03,-25,9,.06,5);
  for(let i=0;i<=3;i++)box(white,-20.5+i*3,.07,-25,.08,.02,4.8);
  box(white,-19,1,-26.8,.8,2,.4);
  box(red,-19,1.23,-26.58,.5,1,.06);
  const car=group(-13,0,-25);
  box(0xbbc7d0,0,.55,0,1.84,.63,3.9,car);
  ball(steel,0,.86,0,.86,.62,1.46,car);
  for(const k of [-1,1])box(gold,k*.54,.66,1.97,.53,.15,.05,car);
  for(const k of [-1,1])for(const j of [-1,1])
    cyl(steel,k*.84,.36,j*1.29,.32,.28,.32,car).rotation.z=PI/2;
  actions.push({v:car,label:'Drive',drive:true});
  const boat=group(16,-.5,31.5);
  ball(white,0,0,0,1,.56,2.15,boat);
  box(wood,0,.48,0,1.43,.13,2.16,boat);
  box(blue,0,.8,.85,1.57,.61,.13,boat);
  box(red,0,.44,-1.87,.58,1,.52,boat);
  actions.push({v:boat,label:'Sail',drive:true,boat:true});

  // Equinox. Project onto each plank's centre line for the walk surface.
  function surface(a,b,width){
    const [x,y,z]=a,dx=b[0]-x,dz=b[2]-z,dy=b[1]-y,len=hypot(dx,dz);
    paths.push((u,v)=>{
      const t=((u-x)*dx+(v-z)*dz)/(len*len);
      return t>=-.12 && t<=1.12 && abs((u-x)*dz-(v-z)*dx)<len*width/2?y+t*dy:null;
    });
  }
  function plank(a,b,rail=false,width=1.65){
    surface(a,b,width);
    const [x,y,z]=a,dx=b[0]-x,dz=b[2]-z,dy=b[1]-y,len=hypot(dx,dz);
    const p=box(0xd78a50,x+dx/2,y+dy/2-.09,z+dz/2,width,.18,hypot(len,dy)+.09);
    p.rotation.set(-Math.atan2(dy,len),Math.atan2(dx,dz),0,'YXZ');
  }

  // Sweep a common cross section along the centreline. The arched rib
  // lands beside each ramp, leaving both ends of the walkway clear.
  function bridge(t){
    const bend=5.5*sin(t*tau);
    return [12*t-6+bend*.76,0,7-14*t+bend*.65];
  }
  function arch(t){
    const bend=5.5*sin(t*tau);
    return [14.7*t-7.35-bend*.76,10*sin(t*PI),5.55-11.1*t-bend*.65];
  }
  const centre=Array.from({length:97},(_,i)=>bridge(i/96));
  let distance=0;
  for(let i=1;i<=48;i++){
    const [x,,z]=centre[i],[u,,v]=centre[i-1];
    distance+=hypot(x-u,z-v);
    centre[i][1]=centre[96-i][1]=1.35*Math.min(1,distance/3.5);
  }
  function section(points,i){
    const [x,y,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz);
    return (offset,h=0)=>[x+offset*dz/len,y+h,z-offset*dx/len];
  }
  const panes=[],boards=[],colours=[];
  function quad(buffer,a,b,c,d,color){
    buffer.push(...a,...b,...c,...a,...c,...d);
    if(color){
      const rgb=new T.Color(color).toArray();
      for(let j=0;j<6;j++)colours.push(...rgb);
    }
  }
  // Reuse the actual top triangles for height queries, including the
  // non-planar first course where each branch meets the curved deck.
  const faces=[];
  function timber(a,b,c,color){
    const [x,y,z]=a,u=b[0]-x,v=b[2]-z,w=c[0]-x,q=c[2]-z;
    const det=u*q-v*w;
    const h1=b[1]-y,h2=c[1]-y;
    if(det>0)[b,c]=[c,b];
    boards.push(...a,...b,...c);
    const rgb=new T.Color(color).toArray();
    colours.push(...rgb,...rgb,...rgb);
    faces.push((px,pz)=>{
      if(abs(px-x)>2||abs(pz-z)>2)return null;
      const s=((px-x)*q-(pz-z)*w)/det,t=((pz-z)*u-(px-x)*v)/det;
      return s>=-1e-6&&t>=-1e-6&&s+t<=1.000001?y+s*h1+t*h2:null;
    });
  }
  paths.push((x,z)=>{
    if(abs(x)>8||abs(z)>9)return null;
    for(const height of faces){
      const h=height(x,z);
      if(h!==null)return h;
    }
    return null;
  });
  const rails=[];
  function rail(a,b,post){
    const top=([x,y,z])=>[x,y+.72,z];
    quad(panes,a,top(a),top(b),b);
    rod(cream,top(a),top(b),.025);
    if(post)rod(steel,a,top(a),.022);
    const dx=b[0]-a[0],dz=b[2]-a[2];
    rails.push([a[0],a[2],dx,dz,dx*dx+dz*dz]);
  }
  barriers.push((x,z)=>abs(x)<8 && abs(z)<9 && rails.some(([u,v,dx,dz,len2])=>{
    if(abs(x-u)>1.4||abs(z-v)>1.4)return false;
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/len2));
    return (x-u-dx*t)**2+(z-v-dz*t)**2<.16**2;
  }));
  const mix=(a,b,t)=>a.map((n,i)=>n+(b[i]-n)*t);
  const edge=centre.map((_,i)=>section(centre,i));
  // Intersect each ramp's parallel rail lines with the faceted outer
  // edge. Both sweeps share those exact vertices at the junction.
  function junction(k){
    const start=bridge(.5-k*.185),end=[7*k,0,7*k];
    start[1]=1.35;
    const dx=end[0]-start[0],dz=end[2]-start[2],len=hypot(dx,dz);
    const across=([x,,z])=>((x-start[0])*dz-(z-start[2])*dx)/len;
    const rim=edge.map(cut=>cut(-k*.75));
    const crossings=[-.75,.75].map(r=>{
      const index=Math.round((.5-k*.185)*96);
      for(let i=index-7;i<index+7;i++){
        const a=across(rim[i]),b=across(rim[i+1]);
        const t=(r-a)/(b-a);
        if(t>=0 && t<=1)return {i,p:mix(rim[i],rim[i+1],t),r};
      }
      throw Error('Equinox ramp missed rim');
    }).sort((a,b)=>a.i-b.i);
    const [first,last]=crossings;
    const seam=[first.p,...rim.slice(first.i+1,last.i+1),last.p];
    const mid=seam[Math.floor(seam.length/2)];
    const along=((mid[0]-start[0])*dx+(mid[2]-start[2])*dz)/(len*len);
    const points=Array.from({length:9},(_,i)=>mix(mix(start,end,along),end,i/8));
    points[0][1]=1.35;
    for(let i=1;i<=8;i++)points[i][1]=1.35*(1-i/8);
    return {first,last,seam,points};
  }
  const ramps={'-1':junction(1),1:junction(-1)};
  function span(points,ramp){
    const cuts=points.map((_,i)=>section(points,i));
    if(ramp){
      const {first,last,seam}=ramp;
      cuts[0]=(r,h=0)=>{
        const [x,y,z]=r===first.r?first.p:last.p;
        return [x,y+h,z];
      };
      // Fan the first course to the curved rim, with no overlapping timber.
      const pivot=cuts[1](first.r);
      for(let j=1;j<seam.length;j++){
        timber(seam[j-1],seam[j],pivot,0xdf9550);
      }
      timber(last.p,cuts[1](last.r),pivot,0xdf9550);
    }
    for(let i=0;i<points.length-1;i++){
      const a=cuts[i],b=cuts[i+1];
      if(!ramp||i){
        const color=[0xdf9550,0xf4ac61,0xe89a50,0xf7b063][i%4];
        timber(a(.75),a(-.75),b(-.75),color);
        timber(a(.75),b(-.75),b(.75),color);
      }
      quad(boards,a(-.75,-.15),a(.75,-.15),b(.75,-.15),b(-.75,-.15),steel);
      for(const side of [-1,1]){
        const r=.75*side;
        const {first,last}=ramps[side];
        if(!ramp&&i>first.i&&i<last.i)continue;
        const from=!ramp&&i===last.i?last.p:a(r);
        const to=!ramp&&i===first.i?first.p:b(r);
        const lower=([x,y,z],h)=>[x,y-h,z];
        quad(boards,from,lower(from,.15),lower(to,.15),to,0xaebcca);
        rod('!#fff2bf',lower(from,.08),lower(to,.08),.025);
        rail(from,to,i%3===0);
        if(i===points.length-2)rod(steel,b(r),b(r,.72),.024);
      }
    }
  }
  span(centre);
  for(const k of [-1,1]){
    span(ramps[-k].points,ramps[-k]);
    const [x,,z]=arch(k===1?1:0);
    cyl(steel,x,.08,z,.44,.16,.44);
    cyl(cream,x,.18,z,.35,.06,.35);
    const seat=section(centre,48-k*26),side=-k;
    const [x0,y0,z0]=seat(side*.56),n=seat(1),m=seat(0);
    const bench=group(x0,y0,z0);
    bench.rotation.y=Math.atan2(m[2]-n[2],n[0]-m[0]);
    for(const j of [-1,1]){
      box(steel,0,.13,j*.36,.24,.26,.05,bench);
      box(wood,j*.075,.28,0,.13,.06,.94,bench);
    }
  }
  for(const data of [boards,panes]){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
    if(data===boards)geo.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial(data===boards?
    {vertexColors:true,side:T.DoubleSide}:{color:0x92e6f6,transparent:true,opacity:.24,roughness:.14,depthWrite:false,side:T.DoubleSide}));
    mesh.castShadow=mesh.receiveShadow=data===boards;
    mesh.name=data===boards?'Equinox deck':'Equinox glass';
    scene.add(mesh);
  }
  const curve=new T.CatmullRomCurve3(Array.from({length:49},(_,i)=>new T.Vector3(...arch(i/48))));
  const rib=new T.Mesh(new T.TubeGeometry(curve,96,.22,12),new T.MeshStandardMaterial({color:0xced9e8,metalness:.28,roughness:.29}));
  rib.castShadow=true;
  scene.add(rib);
  for(let i=0;i<96;i++){
    const edge=t=>{const [x,y,z]=arch(t);return [x,y-.216,z]};
    rod('!#fff5d5',edge(i/96),edge((i+1)/96),.039);
  }
  const stays=group();
  stays.name='Equinox stays';
  for(let i=1;i<=22;i++){
    const t=i/23,cut=section(centre,Math.round(t*96)),p=arch(t);
    const dist=([x,,z])=>hypot(x-p[0],z-p[2]);
    // Outboard lugs keep stay cables and fittings clear of the glazing.
    const side=dist(cut(.75))<dist(cut(-.75))?1:-1;
    const anchor=cut(side*.93,-.055);
    rod(steel,cut(side*.72,-.055),anchor,.066);
    rod(white,anchor,p,.022,stays);
    rock(steel,...anchor,.08,.09,.08);
  }

  const tracks=Array.from({length:6},()=>new T.Vector2(100,100));
  const city=cityHall({...s,T,scene,block,lanterns,animate});
  civic({...s,tracks,T,scene,block,entry,lanterns,water,floor});
  gardens({...s,block,lamp,animate,lanterns});

  // Vari Hall, glass links and colonnades.
  block(-16,-19,21,6);
  for(const side of [-1,1]) {
    const x=-16+side*7;
    box(blue,x,3.1,-19,8,6.2,5.5);
    for(let f=0;f<3;f++)for(let j=-4;j<4;j++){
      const lit=(f*7+j*3+side)%5===0;
      box(lit?gold:0x378aab,x+j+.5,1+f*2,-16.22,.78,1.36,.09);
      box(cream,x+j+.5,.28+f*2,-16.05,.91,.1,.4);
    }
    for(let i=-3;i<=3;i++) box(cream,x+i,3,-16.16,.22,6,.45);
    for(let i=0;i<=3;i++) box(0xe7ae75,x,2*i,-19,8.3,.25,6);
    for(let i=0;i<3;i++) for(let j=0;j<4;j++)
      for(let k=0;k<4;k++) box(wood,x-2+j,2*i+.59,-18+k*.45,.64,.1,.34);
  }
  cyl(0xb95936,-16,3.44,-19,4,6.88,4);
  for(let i=0;i<32;i++){
    const a=i*tau/32;
    for(const y of [4.84,6.21]){
      box(i%4===1?gold:blue,-16+4*sin(a),y,-19+4*cos(a),.67,.94,.12).rotation.y=a;
    }
    rod(0x82ada4,[-16+4.42*sin(a),6.8,-19+4.42*cos(a)],[-16,9.2,-19],.05);
  }
  cyl(cream,-16,6.79,-19,4.35,.23,4.35);
  cyl(gold,-16,4.11,-19,4.08,.13,4.08);
  cone(0x528987,-16,8,-19,4.42,2.4,4.42);
  sign('YORK',-16,5,-14.78,4);
  for(let i=-2;i<=2;i++) cyl(cream,-16+i,2,-15,.23,4,.23);
  entry(-16,-14.7,2.62,2.67);
  cyl(cream,-16,.25,-10,2.6,.5,2.6);
  cyl(0x39c6da,-16,.53,-10,2.35,.08,2.35);
  for(let i=0;i<12;i++) rod(0xadeafa,[-16,2,-10],[-16+cos(i)*1.55,.54,-10+sin(i)*1.55],.044);
  cyl(steel,-20,2.5,-10,.06,5,.06);
  box(red,-19.15,4.5,-10,1.7,1,.05);
  box(white,-19.15,4.5,-10,.86,1,.07);
  rock(red,-19.15,4.5,-9.95,.32,.35,.06);

  // CN Tower tripod and observation rings.
  block(16,-16,5,5);
  cyl(blue,16,1,-16,3.2,2,3.2);
  cyl(cream,16,2,-16,3.45,.29,3.45);
  for(let i=0;i<3;i++){
    const a=i*tau/3;
    rod(white,[16+2.2*cos(a),2,-16+2.2*sin(a)],[16,24,-16],.54);
  }
  cyl(0xa7bfd1,16,16,-16,.7,32,.7);
  for(const [y,r] of [[23,3],[31,1.28]]){
    for(const [dy,f,c] of [[-1,.7,steel],[-.7,1,white],[-.48,1.01,gold],[0,.96,blue],[.52,1,cream],[.73,.91,red]])
      cyl(c,16,y+dy,-16,r*f,dy===0?.86:.26,r*f);
  }
  for(let i=0;i<10;i++) cyl(i%2?red:white,16,32+i*.65,-16,.27-i*.018,.66,.27-i*.018);
  ball('!#ff4539',16,38,-16,.2,.2,.2);
  entry(16,-12.78,2.2,1.94);
  sign('CN TOWER',16,2.45,-12.22,3.4);
  box(0xff9fb2,23,1,-11,3,2,1.6);
  cone(wood,23,2.24,-11,.34,.81,.34).rotation.z=PI;
  ball(white,23,2.6,-11,.65,.65,.65);
  sign('ICE CREAM',23,1.55,-10.15,2.4);

  // Quadrant rose gardens leave four radial promenades open.
  for(let i=0;i<64;i++){
    if(i%16<2||i%16>14)continue;
    const a=tau*i/64;
    for(const [r,w,h,c] of [[6.5,.18,.3,cream],[7.5,1.85,.24,0x78a937],[8.45,.18,.3,cream]]){
      box(c,16+r*sin(a),h/2,-16+r*cos(a),r*.1,h,w).rotation.y=a;
    }
    const x=16+7.5*sin(a),z=-16+7.5*cos(a);
    rock(0x569339,x,.41,z,.67,.43,.64);
    if(i%4===0)lamp(x,z);
    for(let j=0;j<5;j++)rock([0xff5977,0xffc3ce,0xffba37][(i>>2)%3],x+.39*sin(j*4),.73+.09*cos(j),z+.39*cos(j*4),.18,.16,.18);
  }
  for(let i=0;i<32;i++){
    const a=i*tau/32;
    for(const [y,r,h] of [[23,2.89,.93],[1,3.2,1.95],[31,1.24,.9]]){
      if(y===1&&(i<2||i>30))continue;
      box(i%5===2?gold:cream,16+r*sin(a),y,-16+r*cos(a),.075,h,.1).rotation.y=a;
    }
  }

  // Retractable shell over the diamond.
  const roof=group(21,3,15);
  for(let i=0;i<48;i++){
    const a=i*tau/48;
    if(abs(a)<.2 || a>tau-.2) continue;
    const x=21+sin(a)*6,z=15+cos(a)*6;
    box(blue,x,1.45,z,.86,2.9,.6).rotation.y=a;
    box(cream,x+.35*sin(a),1.46,z+.35*cos(a),.13,2.92,.21).rotation.y=a;
    for(const y of [.2,1.59,2.65])box(y===1.59?gold:cream,x+.32*sin(a),y,z+.32*cos(a),.87,.13,.16).rotation.y=a;
    box(cream,x,2.9,z,.92,.32,.94).rotation.y=a;
    for(let j=0;j<4;j++) box(0x2157af,x-sin(a)*(.5+j*.46),2.1-j*.45,z-cos(a)*(.5+j*.46),.84,.52,.58).rotation.y=a;
    block(x,z,.53,.53);
  }
  // Front leaves travel on nested elliptical tracks, stacking over the rear half.
  const leaves=[group(0,0,0,roof),group(0,0,0,roof),group(0,0,0,roof)];
  roof.scale.y=.68;
  for(let i=-8;i<=8;i++){
    for(let j=0;j<28;j++){
      const leaf=j<7?0:j<14?1:2;
      const r=Math.sqrt(43-i*i*.57)+(2-leaf)*.28;
      const a=(j+.5)*PI/28;
      const tile=box(i%4?white:0xbdd5e3,i*.76,r*sin(a),r*cos(a),.77,.18,r*.116,leaves[leaf]);
      tile.rotation.x=PI/2-a;
    }
  }
  let opening=.81;
  animate.push((t,p)=>{
    const near=hypot(p.x-21,p.z-15)<9;
    opening+=((near?1:.81)-opening)*.035;
    leaves[0].rotation.x=-opening*PI*.5;
    leaves[1].rotation.x=-opening*PI*.25;
  });
  cyl(0x64ae56,21,.04,15,5,.08,5);
  box(0xdd9859,21,.1,16,3,.04,3).rotation.y=PI/4;
  for(let i=0;i<9;i++){
    const z=11.4+i*.9,w=Math.sqrt(22-(z-15)**2);
    box(i%2?0x76ba42:0x61ac42,21,.085,z,w*2,.009,.9);
  }
  for(const k of [-1,1]){
    box(white,21+k*1.54,.135,15.97,.065,.02,4.36).rotation.y=-k*PI/4;
    box(white,21+k*2.1,.14,16,.32,.035,.32).rotation.y=PI/4;
  }
  sign('ROGERS CENTRE',21,2.81,21.6,5);
  sign('TOR  3 – 2',21,2.5,10,3);
  for(let i=0;i<7;i++){
    const x=21+sin(i*3)*3,z=15+cos(i*3)*3;
    cyl(i%2?white:blue,x,.55,z,.18,.87,.18);
    ball(0xf4af72,x,1.1,z,.18,.2,.18);
  }
  block(9,15,8,9);
  box(blue,9,1.65,15,8,3.3,9);
  for(let i=0;i<3;i++) for(let j=0;j<12;j++){
    const a=j*PI/6;
    box(j===5?blue:white,5.15+j*.7,3.65+.52*sin(a),12+i*3,.84,.24,3.1).rotation.z=.39*cos(a);
  }
  for(let i=-5;i<=5;i++){
    const x=9+i*.72;
    box(0x1e5278,x,1.41,19.55,.085,2.82,.12);
    if(abs(i)>2)box(0x50aed2,x+.28,1.44,19.51,.51,2.59,.03);
  }
  entry(9,19.68,2.88,2.02);
  sign('AQUARIUM',9,2.78,19.91,5);
  ball(0x668fac,9,3.78,20,1.55,.46,.46);
  cone(blue,9,4.3,20,.32,.79,.19);
  cone(blue,7.5,3.8,20,.45,1,.15).rotation.z=-1;
  cyl(0x38bac8,6,.08,22,1.75,.16,1.75);
  for(let i=0;i<6;i++) ball(i%2?red:white,6+cos(i),.18,22+sin(i),.23,.08,.1);

  const api={...s,T,scene,random,actions,animate,tree,lamp,island,plank,floor,block,paths};
  outskirts(api);
  const plane=traffic(api);
  paving(T,slabs,lanterns,water,animate);
  skaters(T,scene,animate,tracks);
  scene.userData.lanterns=lanterns;
  // The cabin is controlled exclusively by circulation during a lift ride.
  // Restoring the outdoor world must never enable its private camera layer.
  const outdoor=scene.children.filter(obj=>!obj.isLight && obj!==city.cabin);
  const player=explorer(s);
  const rooms=interiors(api);
  s.finish();
  outdoor.push(...scene.children.filter(obj=>obj.isInstancedMesh));
  return {city,ground,actions,plane,player,water,rooms,obstructed:(x,z)=>barriers.some(test=>test(x,z)),inside(room){
    for(const obj of outdoor)obj.visible=!room;
    for(const r of Object.values(rooms))r.g.visible=r===room;
    return room;
  },update(t,p){
    water.clock.value=t;
    for(const tick of animate) tick(t,p);
  }};
}
