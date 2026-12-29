import {fallsTour} from './helicopter.js';
import {carHalfWidth,carHalfLength} from './driving.js';
import {walkSpawn} from './walk-entry.js';
import {streetscape} from './promenades.js';
import {iceCreamTruck} from './ice-cream.js';
import { woods,fallsRegion,field,cityRadius,southRadius,aquariumSite } from './regions.js';
import { shuttle } from './shuttle.js';
import { airport as buildAirport } from './airport.js';
import { transit } from './transit.js';
import { stadium,ballparkX } from './stadium.js';
import { aquarium as buildAquarium } from './aquarium.js';
import { baseball } from './baseball.js';
import { cnTower } from './cn-tower.js';
import { yorkCampus, yorkFootprint } from './york.js';
import { yorkGrounds } from './york-grounds.js';
import { cityHall } from './city-hall.js';
import { paving } from './paving.js';
import { skaters } from './skaters.js';
import { civic } from './civic.js';
import { gardens } from './gardens.js';
import { studio, lake } from './studio.js';
import { niagara } from './niagara.js';
import { explorer } from './explorer.js';
import { centreIsland, ferryRoute, ferryConflict, flightBeacon } from './ferry.js';
import { hiking } from './hiking.js';
import { western } from './western.js';
import { outskirts } from './travels.js';

export const places={
  'City Hall':[walkSpawn.x,walkSpawn.z], 'York University':[-16,-12.5], 'CN Tower':[16,-9],
  'Rogers Centre':[ballparkX,23], Aquarium:aquariumSite.point(9,23), Equinox:[0,0],
  Airport:field.point(-54,-45.61), 'Centre Island':[0,57], 'Hiking Island':woods.point(17,-63), Cabin:woods.point(5.8,-63),
  'GO Station':[-42.25,9.5], Niagara:fallsRegion.point(-163.55,-13.45), 'Car park':[-21.15,-24.25], Marina:[16,29]
};
import {cream,blue,red,steel,gold,white,wood,tau} from './palette.js';
const {sin,cos,PI,abs,hypot}=Math;
export function world(T,scene,hasWuhan=false) {
  const s=studio(T,scene);
  const {box,cyl,cone,rock,ball,group,rod,sign}=s;
  const water=lake(T,scene);
  let seed=718;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const paths=[], barriers=[], actions=[], animate=[],seats=[];
  function floor(x,z,w,d,h=0) {
    paths.push((a,b)=>abs(a-x)<=w/2 && abs(b-z)<=d/2 ? h : null);
  }
  function block(x,z,w,d,top=Infinity) {
    barriers.push((a,b,y=0)=>y<=top&&abs(a-x)<w/2+.2 && abs(b-z)<d/2+.2);
  }
  function ground(x,z) {
    if(barriers.some(test=>test(x,z))) return null;
    for(let i=paths.length-1;i>=0;i--){
      const h=paths[i](x,z);
      if(h!=null) return h;
    }
    return null;
  }
  function road(x,z,yaw,previousHeight){
    const heading=sin(yaw),forward=cos(yaw);
    const height=ground(x,z);
    if(x<fallsRegion.dx-155.5||west.station(x,z)||z>37&&x>-79||height===null||abs(height-previousHeight)>.55||airport.indoors(x,z)||aquarium.indoors(x,z)||hypot(x-ballparkX,z-15)<6.95||york.indoors(x,z))return null;
    for(const side of [-carHalfWidth,carHalfWidth])for(const end of [-carHalfLength,carHalfLength]){
      const a=x+side*forward+end*heading,b=z-side*heading+end*forward;
      const h=ground(a,b);
      if(a<fallsRegion.dx-155.5||west.station(a,b)||h===null||abs(h-height)>(tram.onTrack(a,b)&&tram.onTrack(x,z)?.91:.55)||airport.indoors(a,b)||aquarium.indoors(a,b)||hypot(a-ballparkX,b-15)<6.95||york.indoors(a,b))return null;
    }
    return height;
  }
  function navigable(x,z,yaw){
    if(ferryConflict(x,z,yaw,ferry.v.position.x,ferry.v.position.x))return false;
    // Taper the bow and stern to match the hull, including when turning
    // inside the channel between the shore and the causeway.
    for(const end of [-1.93,-1.34,0,1.34,1.93])for(const k of [-1,1]){
      const side=k*Math.sqrt(1-(end/2.15)**2);
      const a=x+side*cos(yaw)+end*sin(yaw),b=z-side*sin(yaw)+end*cos(yaw);
      if(a<-37&&a>-79.5&&b>7&&b<20.4)return false;
      if(tram.spans(a,b)){
        if(!tram.underpass(a,b))return false;
      }else{
        const h=ground(a,b);
        // Rails block feet on Equinox, but its high central spans leave
        // a water channel underneath. Sample the deck before walk barriers.
        const crossing=abs(a)<8&&abs(b)<9&&(
          bridgeHeight(a,b)>1.12||rails.some(([x,z,dx,dz,l,y,dy])=>{
            const t=Math.min(1,Math.max(0,((a-x)*dx+(b-z)*dz)/l));
            const u=x+t*dx,v=z+t*dz;
            return hypot(u-a,v-b)<.3&&y+t*dy>1.12;
          }));
        if(!crossing&&((h!==null&&h>=-.9)||barriers.some(test=>test(a,b))))return false;
      }
    }
    return abs(x)<190&&abs(z)<180;
  }
  const tree=s.tree;
  const lanterns=[],slabs=[];
  function lamp(x,z) {
    block(x,z,.1,.1);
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
  function island(x,z,r,autumn=false,rz=r) {
    const downtown=r===cityRadius;
    const radius=a=>1/Math.pow(cos(a)**4+sin(a)**4,.25);
    paths.push((a,b)=>((a-x)/r)**4+((b-z)/rz)**4<.98?0:null);
    const shape=new T.Shape();
    for(let i=0;i<=64;i++){
      const a=i*tau/64, u=r*cos(a)*radius(a),v=rz*sin(a)*radius(a);
      if(i) shape.lineTo(u,v); else shape.moveTo(u,v);
      if(i===64) continue;
      const px=x+u,pz=z+v;
      const b=(i+1)*tau/64,dx=r*cos(b)*radius(b)-u,dz=rz*sin(b)*radius(b)-v;
      const span=hypot(dx,dz),angle=Math.atan2(-dz,dx);
      // Recess the coping at the TTC aprons and York driveway.
      const apron=downtown&&((abs(px)>30&&abs(pz-Math.sign(px)*15)<5.9)||
        (pz< -30&&px< -13&&px> -23)||(pz>29&&abs(px+15)<2));
      if(!apron)box(i%3?0xf3d6ac:0xf5dfc4,px+dx/2,-.075,pz+dz/2,span-.012,.17,.38).rotation.y=angle;
      rock([0xb78368,0xe1ae82,0x986d62][i%3],px,-.6,pz,span*.76,.34+random()*.25,.55+random()*.34).rotation.y=angle;
      if(downtown){
        // Keep the same seed sequence for all outlying islands.
        const oldX=16*Math.sign(x)+14*u/r,oldZ=16*Math.sign(z)+14*v/rz;
        if(!autumn&&i%16>1&&i%16<14&&!(abs(oldX)<10&&abs(oldZ)<10)){
          for(let j=0;j<(i%2?4:5);j++)random();
        }
        if(i%8===2)s.reflection(px,pz);
        continue;
      }
      if(!autumn && i%16>1 && i%16<14 && !(abs(px)<10 && abs(pz)<10)){
        const gx=x+u*.9,gz=z+v*.9;
        cyl(0x97bc46,gx,.023,gz,1.58,.05,1.58);
        if(i%2===0){tree(gx,gz,.65+random()*.61,autumn);block(gx,gz,.26,.26)}
        const sx=gx+u*.056,sz=gz+v*.056;
        rock(i%3?0x689b3a:0x87ad36,sx,.16,sz,.58,.34,.49);
        for(let k=0;k<4;k++){
          const a=k*2.4+i;
          rock([0xff8ea4,0xffda48,cream,0xf86272][(i+(k>>1))%4],
            sx+.36*cos(a),.41+random()*.12,sz+.29*sin(a),.115,.104,.115);
        }
      }
      if(!autumn && i%8===2){
        const ax=x+u*.8,az=z+v*.8;
        if(x===0&&z===53&&hypot(ax-4,az-59)<1)lamp(ax+1,az-.34);
        else lamp(ax,az);
        s.reflection(px,pz);
      }
    }
    if(downtown&&x<0&&z<0)shape.holes.push(yorkFootprint(T,x,z));
    const groundMesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.88,bevelEnabled:false}),
      new T.MeshStandardMaterial({color:0xe3c5a8}));
    groundMesh.rotation.x=-PI/2;
    groundMesh.position.set(x,-.88,z);
    groundMesh.receiveShadow=true;
    scene.add(groundMesh);
    if(downtown)slabs.push(groundMesh);
  }
  for(const side of [-1,1]){
    const x=side*(2+cityRadius);
    island(x,-2-cityRadius,cityRadius,side<0);
    island(x,2+southRadius,cityRadius,false,southRadius);
  }

  streetscape({...s,lamp,block:(x,z,w,d)=>block(x,z,w,d,.72)});

  function bed(x,z,r){
    barriers.push((u,v,y=0)=>y<.95&&(u-x)**2+(v-z)**2<(r+.07)**2);
    cyl(cream,x,.14,z,r,.28,r);
    cyl(0x78a534,x,.3,z,r-.12,.08,r-.12);
    tree(x,z,.94,false,.32);
    for(let i=0;i<24;i++){
      const a=i*tau/24;
      rock(i%3?0xf57893:0xffc63c,x+cos(a)*(r-.35),.48,z+sin(a)*(r-.35),.25,.24,.25);
    }
  }
  for(const side of [-1,1]){
    for(const z of [-25.3,-11.1])bed(16+9.75*side,z,1.12);
    bed(side<0?7:27.1,side<0?28.19:24.96,1.03);
    // Keep the vendor queue and the central east-west aisle open.
    const x=-16+side*7.89;
    for(const z of [18.05,19.78,24.88]){
      block(x,z,.53,1.64,1);
      seats.push({label:'Sit by the rink',eye:[x,1.06,z],yaw:side*PI/2,pitch:.08});
      box(cream,x,.36,z,.53,.24,1.64);
      for(const k of [-1,1])box(steel,x,.14,z+k*.56,.44,.28,.18);
    }
    lamp(x+side*.76,18.96);
    lamp(x,25.98);
  }
  for(const [x,z,r] of [[16,-16,7.79],[-5.8,19.46,1.96]]){
    cyl(0xb78b71,x,.012,z,r,.024,r);
    cyl(cream,x,.032,z,r-.15,.023,r-.15);
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      box(0xd8b28e,x+cos(a)*(r-.68),.05,z+sin(a)*(r-.68),1.1,.02,.12).rotation.y=-a;
    }
  }
  const boat=group(16,-.635,31.5);
  boat.rotation.y=-PI/2;
  ball(white,0,0,0,1,.53,2.15,boat);
  box(wood,0,.48,0,1.43,.13,2.16,boat);
  // The seated rig is anchored at the cushion, with soles .21 below it.
  const seatHeight=.775;
  box(steel,0,.63,-.07,.45,.17,.23,boat);
  box(blue,0,seatHeight-.04,-.08,.67,.08,.36,boat);
  box(white,0,.83,-.27,.66,.19,.055,boat);
  box(blue,0,.71,.85,1.43,.33,.13,boat);
  box(white,0,.896,.85,1.44,.043,.15,boat);
  for(const side of [-1,1]){
    box(blue,side*.69,.65,0,.08,.21,2.14,boat);
    box(white,side*.69,.77,0,.09,.04,2.14,boat);
  }
  box(red,0,.44,-1.87,.58,1,.52,boat);
  actions.push({v:boat,label:'Sail',drive:true,boat:true,seatHeight,
    berth:boat.position.clone(),heading:boat.rotation.y});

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
  function bridgeHeight(x,z){
    if(abs(x)>8||abs(z)>9)return null;
    for(const height of faces){
      const h=height(x,z);
      if(h!==null)return h;
    }
    return null;
  }
  paths.push(bridgeHeight);
  const rails=[];
  function rail(a,b,post){
    const top=([x,y,z])=>[x,y+.72,z];
    quad(panes,a,top(a),top(b),b);
    rod(cream,top(a),top(b),.025);
    if(post)rod(steel,a,top(a),.022);
    const dx=b[0]-a[0],dz=b[2]-a[2];
    rails.push([a[0],a[2],dx,dz,dx*dx+dz*dz,a[1],b[1]-a[1]]);
  }
  barriers.push((x,z,eye)=>abs(x)<8 && abs(z)<9 && rails.some(([u,v,dx,dz,len2,y,dy])=>{
    if(abs(x-u)>1.4||abs(z-v)>1.4)return false;
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/len2));
    // Ground queries omit eye. Allow the camera near plane above the sloping handrail.
    if(eye!==undefined&&eye>y+t*dy+.72+.14)return false;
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
    seats.push({label:'Sit on Equinox',eye:[x0,y0+.94,z0],yaw:Math.atan2(x0-m[0],z0-m[2]),pitch:.11});
    barriers.push((u,v,eye)=>(eye===undefined||eye<=y0+.31+.14)&&abs(u-x0)<.64&&abs(v-z0)<.64&&
      abs((u-x0)*(n[0]-m[0])+(v-z0)*(n[2]-m[2]))<.305&&
      abs((v-z0)*(n[0]-m[0])-(u-x0)*(n[2]-m[2]))<.55);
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
  const ice=civic({...s,tracks,T,scene,block,entry,lanterns,water,floor});
  gardens({...s,block,lamp,animate,lanterns});

  const york=yorkCampus({...s,T,animate,water});
  const {car,charger,lead}=yorkGrounds({...s,T,scene,lamp,block,barriers,actions,animate,seats});

  const tower=cnTower({...s,T,water,animate,barriers});
  iceCreamTruck({...s,block,animate,lanterns});

  // Short arcs open both axial and diagonal approaches to the tower.
  barriers.push((x,z,y=0)=>{
    if(y>1.08)return false;
    const u=abs(x-16),v=abs(z+16),r=u*u+v*v;
    return r>7.72**2&&r<9.22**2&&Math.min(u,v)>1.72&&abs(u-v)>2.32;
  });
  for(let i=0;i<64;i++){
    if(i%8<3||i%8>5)continue;
    const a=tau*i/64;
    for(const [r,w,h,c] of [[7.94,.16,.36,cream],[8.48,1,.3,0x78a937],[9.02,.16,.36,cream]]){
      box(c,16+r*sin(a),h/2,-16+r*cos(a),r*.1,h,w).rotation.y=a;
    }
    const x=16+8.48*sin(a),z=-16+8.48*cos(a);
    rock(0x569339,x,.41,z,.67,.43,.64);
    if(i%4===0)lamp(x,z);
    // Blossom trees flank the paths, away from the axial entrances.
    if(i%8===5)tree(x,z,.88,false,.32,false,[0xde5981,0xff95a7,0xffc8cd]);
    for(let j=0;j<5;j++)rock([0xff5977,0xffc3ce,0xffba37][(i>>2)%3],x+.39*sin(j*4),.73+.09*cos(j),z+.39*cos(j*4),.18,.16,.18);
  }

  const southeast={...s,T,scene,random,actions,animate,tree,lamp,block,paths,barriers};
  const park=stadium(southeast);
  const aquarium=buildAquarium(aquariumSite.local(southeast));
  const game=baseball(southeast,park);

  const api={...s,T,scene,random,actions,animate,tree,lamp,island,plank,floor,block,paths};
  const tour=centreIsland({...api,barriers,seats});
  island(...woods.point(0,-60),13,true);
  const forest=hiking(woods.local({...api,barriers,lanterns}));
  outskirts(api);
  const ferry=ferryRoute(api);
  const tram=transit({...api,barriers,car});
  const west=western({...api,water});
  const fallsApi=fallsRegion.local(api),trail=niagara(fallsApi);
  const helicopter=fallsTour(api);
  const falls={root:fallsApi.scene,height:fallsRegion.query(trail.height),update:trail.update,surface:fallsRegion.query(trail.surface),destinations:fallsRegion.stops(trail.destinations),
    guide:p=>trail.guide({x:p.x-fallsRegion.dx,y:p.y,z:p.z-fallsRegion.dz})};
  const [tx,ty,tz]=trail.telescope.eye;
  const lookout={...trail.telescope,eye:[tx+fallsRegion.dx,ty,tz+fallsRegion.dz]};
  const overlooks=[...seats,forest.telescope,lookout,forest.bench,forest.bed,
    {label:'Falls panorama',eye:[fallsRegion.dx-216,-5.62,fallsRegion.dz-4.95],yaw:Math.PI,pitch:-.24,fov:108,panorama:true},
    {label:'Sit by the falls',eye:[fallsRegion.dx-160,-6.46,fallsRegion.dz-20.86],yaw:-Math.PI+.1,pitch:.02}];
  for(const sign of [-1,1])for(const offset of [2.45,5.87]){
    overlooks.push({label:'Sit by the rink',eye:[-16+sign*offset-(sign>0&&offset>5?.56:0),1.1,26.96],yaw:0,pitch:.08});
  }
  const traffic=shuttle(api,west.section);
  const airport=buildAirport({...api,barriers});
  if(hasWuhan){
    airport.gate=field.point(-54.24,-50.64);
    airport.beacon=flightBeacon(api,airport.gate[0],.09,airport.gate[1],'Pearson');
    airport.beacon.scale.setScalar(.8);
    sign('PEARSON',field.dx-54,3.63,field.dz-47.7,3.15);
  }
  const {plane}=tour;
  paving(T,slabs,lanterns,water,animate);
  const rink=skaters(T,scene,animate,tracks);
  scene.userData.lanterns=lanterns;
  const player=explorer({...s,T});
  s.finish();
  player.body.traverse(o=>o.castShadow=false);
  // The sun map is cached. A mobile car should not leave a parked shadow.
  traffic.vehicle.traverse(o=>o.castShadow=false);
  car.traverse(o=>o.castShadow=false);
  west.train.v.traverse(o=>o.castShadow=false);
  tram.v.traverse(o=>o.castShadow=false);
  ferry.v.traverse(o=>o.castShadow=false);
  plane.traverse(o=>o.castShadow=false);
  helicopter.v.traverse(o=>o.castShadow=false);
  const chargers=[charger,fallsRegion.point(-152.45,-10.85)];
  function updateCar(travel,braking,station,time){
    lead.visible=station!==chargers[0];
    west.lead.visible=station!==chargers[1];
    car.userData.updateVehicle(travel,braking,station,time);
  }
  return {bridgeHeight,helicopter,ice,rink,chargers,updateCar,overlooks,tour,traffic,car,detail:s.detail,falls,west,forest,ferry,sightline:s.sightline,cameraBlocked:s.cameraBlocked,airport,tram,park,aquarium,game,city,york,tower,ground,road,navigable,actions,plane,player,water,obstructed:(x,z,y)=>barriers.some(test=>test(x,z,y)),update(t,p,waterTime=t){
    water.clock.value=waterTime;
    for(const tick of animate) tick(t,p);
  }};
}
