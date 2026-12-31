import {paintHankou,streetGardens} from './hankou-streets.js';
import {wusheng} from './wusheng.js';
import {atAirport,point,parcels,islands} from './layout.js';
import {elevation,sea,hikes,surveyHikes,station,route} from './ring.js';

const {hypot,cos,sin,atan2,PI}=Math;
const doors=new Map(parcels.map(p=>[p.id,p.entry.slice(0,2)]));
// Use the actual bank tangent, travelling opposite the island winding.
export const docks=[
  ['H19','武汉关',0,690,561],
  ['W04','中华路',2,675,769]
].map(([id,name,island,u,v])=>{
  const {rim}=islands[island],a=point([u,v]);
  const i=rim.findIndex(([x,z])=>x===a[0]&&z===a[1]);
  if(i<0)throw Error('Missing quay edge '+id);
  const b=rim.at(i-1),span=hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/span,dz=(b[1]-a[1])/span;
  const width=2.5,offset=width/2+.15,length=span-2.2;
  const along=(d,h)=>[a[0]+d*dx-h*dz,a[1]+d*dz+h*dx];
  const inset=1.45,bank=along(1.6,-inset),[x,z]=along(1.6,offset);
  doors.set(id+'-bank',bank);
  const yaw=atan2(-dx,-dz),end=along(1.6+length,offset);
  const access={x:bank[0],z:bank[1],length:offset+inset,width:2.65,yaw:yaw-PI/2};
  const top=elevation(...bank);
  const grade=top-elevation(bank[0]-dx,bank[1]-dz);
  return {id,name,x,z,yaw,length,width,end,bank,access,top,grade};
});
const dockHeight=(dock,d)=>dock.top+(sea+.67-dock.top)*Math.max(0,Math.min(1,(d-2)/(dock.length-4.4)));
const path=s=>s.split(' ').map(key=>doors.get(key)??point(key.split(',').map(Number)));
// Coordinates and public entrances share the 06C sheet. Only the slate
// streets carry traffic. Paths through the old town are pedestrian only.
const styles={
  street:[2.6,0x627386,.104],lane:[1.65,0xd3ae86,.048],
  walk:[2.55,0xc68d70,.085],trail:[1.32,0xe2bd79,.102],
  lake:[1.65,0x72b7ac,.045],access:[1.8,0xc4ad94,.062]
};
const hankouStreets=[
  ['street','340,260 340,322 340,367 340,497 340,558 340,618 340,683 340,733'],
  ['street','567,238 567,292 567,367 567,497 567,554'],
  ['street','895,238 895,367 895,390'],
  ['street','136,367 340,367 435,367 567,367 669,367 780,367 830,367 895,367'],
  ['street','105,497 167,497 223,497 340,497 455,497 567,497 680,497'],
  ['street','108,618 167,618 223,618 340,618'],
  ['street','223,497 223,557 223,618 223,683 223,742'],
  ['access','340,260 396,238 411,219 H01'],
  ['access','H01 H02 H03'],
  ['access','H04 340,322 H05'],
  ['access','H06 669,367 H10'],
  ['walk','H16 167,683 167,618 H12 167,497 H08'],
  ['lane','108,683 128,705 167,705 H16'],
  ['lane','167,683 223,683 H17 340,683 360,683 395,679 395,625'],
  ['lane','340,618 359,601 367,625 395,625 479,625 545,625 549,557 567,554'],
  ['lane','395,679 432,675 479,675 479,625'],
  ['access','223,557 H13'],
  ['walk','H09 455,497 H14'],
  ['lane','340,558 410,558 455,558 H14'],
  ['lane','455,558 488,566 540,558 567,554 H15 567,497'],
  ['lane','455,558 487,579 479,593 479,625'],
  ['walk','680,497 710,483 768,483 780,462 H11 780,367 780,263'],
  ['walk','710,483 H19 H19-bank'],
  ['lane','H11 830,414 865,414 895,390 H07 947,366 960,320 1003,321 1020,330'],
  ['lane','830,263 830,367 830,414 822,474'],
  ['lane','865,414 870,449 H20 968,388 1049,316'],
  ['lane','H07 H20'],
  ['lane','780,462 822,474 870,449'],
  ['lane','567,497 626,488 680,497'],
  ['lane','H14 420,514 369,514 359,558 359,601'],
  ['lane','455,558 464,540 461,514 H14'],
  ['lane','340,322 382,310 445,310 485,292 544,292 567,292'],
  ['lane','H09 455,430 435,404 435,367'],
];
const wuchangStreets={
  hill:['access','589,953 605,989 625,1001 W01'],
  transfer:['access','658,827 W02 728,892 773,883 W08'],
  snacks:['walk','822,744 W03 786,806 788,842 773,883'],
  quay:['walk','822,744 810,728 798,708 770,719 736,741 714,756 W04 W04-bank'],
  metro:['access','W05 981,689 1011,685 1077,646 W06 1116,595 1087,582 1075,568'],
  garden:['access','W06 1188,578 W07 1229,473'],
  bund:['access','798,708 847,680 902,649 946,625 958,645 970,664 W05'],
  lake:['lake','W08 855,906 897,901 W09 965,861 1003,865 1072,855 1126,826 1179,773 1161,733 1174,695 1140,659 1085,667 1010,705 934,734 890,789 869,844 870,888 855,906'],
};
const cityStreets=[...hankouStreets,...Object.values(wuchangStreets)];
function network(trails,...airport){
  const roads=[...cityStreets,...airport].map(([kind,s])=>({kind,points:path(s),width:styles[kind][0]}));
  for(const trail of trails)roads.push({kind:'trail',points:trail.map(([x,z])=>[x,z]),width:styles.trail[0]});
  return roads;
}
// A4.7 surveyed the temporary airport service road. The finished hall
// replaces it with a pedestrian forecourt on the same bridge landing.
export const surveyStreets=()=>network(surveyHikes.slice(0,4),['street','277,195 265,207 253,215 239,216 201,216'],['access','239,216 232,207']);
export const streets=network(hikes);
export const hankouRoads=streets.slice(0,hankouStreets.length).filter(r=>r.kind==='street');
// Paving, route maps and the controller use the same points.
export const wuchangWalks=Object.fromEntries(Object.keys(wuchangStreets).map((name,i)=>
  [name,streets[hankouStreets.length+i].points]));
const loop=wuchangWalks.lake;
loop.splice(8,1,point([1164,796]),point([1173,742]));
export const crossingsOnLake=[
  [loop[8],loop[9],0,2.18],[hikes[1][2],hikes[1][3],7,1.98],[hikes[0][10],hikes[0][11],4,2.05]
];
wuchangWalks.landing=path('1229,473 1243,481 1261,476 1284,486');
streets.push({kind:'access',points:wuchangWalks.landing,width:styles.access[0]});
const painted=new Set(Object.values(wuchangWalks));
streets.push({kind:'access',points:path('277,195 265,194 256,201').map(atAirport),width:styles.access[0]});

export const metro=[
  ['武胜路',191,651],['江汉路',851,385],['螃蟹岬',997,664]
].map(([name,u,v])=>{
  const [x,z]=point([u,v]);
  // The west entrance connects laterally to the existing underground reservation.
  const [doorX,doorZ]=name==='江汉路'?point([806,394]):[x,z];
  return {name,x:doorX,z:doorZ,levels:[-9,-13,-17].map(y=>({x,y,z,width:12,depth:7,height:3.4}))};
});
export const shelters=[
  ['武胜路',141,634],['小学',204,479],['公寓',248,587],
  ['六渡桥',531,515],['中学',735,348],['阅马场',702,849],['螃蟹岬',964,696]
].map(([name,u,v])=>({name,at:point([u,v])}));

export function surface(x,z,terrain=elevation){
  for(const dock of docks){
    const dx=x-dock.x,dz=z-dock.z,c=cos(dock.yaw),s=sin(dock.yaw);
    const d=-dx*s-dz*c;
    const lateral=dx*c-dz*s;
    if(Math.abs(d)<1.33&&lateral>=-dock.access.length&&lateral<=dock.width/2){
      return dock.top+dock.grade*(lateral<-dock.width/2?d:Math.min(0,d));
    }
    if(d>=0&&d<=dock.length+.01&&Math.abs(lateral)<=dock.width/2)return dockHeight(dock,d);
  }
  return terrain(x,z);
}

const gardenStart=station(195,3.31);
export const gardenWalk=[[gardenStart.x,gardenStart.z],...path('1116,595 W06 1110,641 1112.5,663')];

export function buildStreets(kit,flat,solid,walls,links){
  const {box,group,sign,scene}=kit;
  const stone=0xe5ded0,ink=0x304d64,teal=0x037c85,amber=0xfab34e;
  // Drape both shoulders over the same samples as the walk controller.
  const positions=[],colors=[];
  // Dip the local street and its paint under the ring at feeder mouths.
  // Only cache route samples bordering the north and west city grid.
  const mouths=route.filter(p=>p.z<15&&(p.z< -35||p.x< -70));
  function height(x,z,y){
    const h=elevation(x,z)+y;
    if(y<.104||z>=15||z> -34&&x> -69)return h;
    let d=25;
    for(const p of mouths)d=Math.min(d,(x-p.x)**2+(z-p.z)**2);
    return h-.059*Math.min(1,Math.max(0,4.47-Math.sqrt(d)));
  }
  function segment([x,z],[u,v],w,color,y){
    const dx=u-x,dz=v-z,d=hypot(dx,dz);
    if(d<.001)return;
    const rows=Math.ceil(d/.42),c=new kit.T.Color(color);
    const columns=w>1.3&&x>12?[-.5,-.25,0,.25,.5]:[-.5,0,.5];
    function row(i){
      const a=x+dx*i/rows,b=z+dz*i/rows;
      return columns.map(f=>{
        const px=a+f*w*dz/d,pz=b-f*w*dx/d;
        return [px,height(px,pz,y),pz];
      });
    }
    let prev=row(0);
    for(let i=1;i<=rows;i++){
      const next=row(i);
      for(let j=0;j<prev.length-1;j++){
        for(const p of [prev[j],next[j],prev[j+1],prev[j+1],next[j],next[j+1]]){
          positions.push(...p);colors.push(c.r,c.g,c.b);
        }
      }
      prev=next;
    }
  }
  function cap(x,z,r,tint,y){
    const c=new kit.T.Color(tint);
    for(let j=0;j<16;j++){
      for(const angle of [null,(j+1)*PI/8,j*PI/8]){
        const u=x+(angle===null?0:r*cos(angle));
        const v=z+(angle===null?0:r*sin(angle));
        positions.push(u,height(u,v,y),v);
        colors.push(c.r,c.g,c.b);
      }
    }
  }
  // Sample across the flight as well as along it. A level box on a
  // cross-slope buries one edge and leaves the other suspended. Neighbouring
  // treads share one riser, with open space at the switchback landings.
  function flight([x,z],[u,v],width,trail){
    const len=hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len;
    const start=elevation(x,z)===17?1.36:.66;
    const end=len-(elevation(u,v)===17?1.36:.66);
    const rise=Math.abs(elevation(u,v)-elevation(x,z));
    const count=Math.ceil(rise/.115);
    if(end<=start||rise<.16*len)return;
    const step=(end-start)/count;
    const stone=new kit.T.Color(trail?0xcfb899:0xd7c2a1);
    const edge=new kit.T.Color(0xe5d2af),side=new kit.T.Color(0x99816b);
    function face(a,b,c,d,color){
      for(const p of [a,b,c,a,c,d]){
        positions.push(...p);
        colors.push(color.r,color.g,color.b);
      }
    }
    function row(d){
      return [-.5,-.25,0,.25,.5].map(t=>{
        const a=x+dx*d+dz*t*width,b=z+dz*d-dx*t*width;
        return [a,elevation(a,b),b];
      });
    }
    const lower=([x,y,z])=>[x,y-.17,z];
    let a=row(start),prev=a.map(lower);
    for(let j=0;j<count;j++){
      const b=row(start+(j+1)*step);
      const heights=a.map((p,k)=>Math.max((p[1]+b[k][1])/2+.116,Math.max(p[1],b[k][1])+.058));
      const level=([x,,z],k)=>[x,heights[k],z];
      const front=a.map(level),back=b.map(level);
      for(let i=0;i<4;i++){
        face(front[i],back[i],back[i+1],front[i+1],j%5?stone:edge);
        face(prev[i],front[i],front[i+1],prev[i+1],side);
        if(j===count-1)face(back[i],lower(b[i]),lower(b[i+1]),back[i+1],side);
      }
      for(const k of [0,4])face(front[k],back[k],lower(b[k]),lower(a[k]),side);
      prev=back;
      a=b;
    }
  }
  const [marketX,marketZ]=point([340,683]);
  for(const [index,{points,kind,width}] of streets.entries()){
    // Preserve the survey for navigation. Hankou's paths and shoulders
    // are in the island material, including the park and market approaches.
    const hankou=index<hankouStreets.length;
    if(hankou&&kind!=='street')continue;
    const [,tint,y]=styles[kind];
    // The west ridge supplies its own stair flights. Elsewhere only real
    // treads rise above the painted walks, including the uphill approaches.
    if(kind==='trail'&&points[0][0]===hikes[3][0][0]&&points[0][1]===hikes[3][0][1])continue;
    if(painted.has(points)||kind==='trail'){
      if(kind==='trail'||points===wuchangWalks.hill){
        for(let i=1;i<points.length;i++){
          const a=points[i-1],b=points[i];
          if(crossingsOnLake.some(([p,q])=>p[0]===a[0]&&p[1]===a[1]&&q[0]===b[0]&&q[1]===b[1]))continue;
          flight(a,b,width,kind==='trail');
        }
      }
      continue;
    }
    for(const [i,[x,z]] of points.entries()){
      const prev=points[i-1];
      // Qingchuan Avenue owns the last block.
      if(kind==='street'&&x===marketX&&z>marketZ)continue;
      if(i)segment(prev,[x,z],width,tint,y);
      // A horizontal end cap would cut across the sloped zebra stripes.
      if(kind==='street'&&x===marketX&&z===marketZ)continue;
      cap(x,z,width/2,tint,y);
    }
  }
  paintHankou(segment);
  const geometry=new kit.T.BufferGeometry();
  geometry.setAttribute('position',new kit.T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new kit.T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const pavement=new kit.T.Mesh(geometry,new kit.T.MeshStandardMaterial({vertexColors:true,side:kit.T.DoubleSide}));
  pavement.receiveShadow=true;
  flat.add(pavement);
  streetGardens(kit,walls);
  wusheng(kit,walls,metro[0],shelters[0]);
  for(const {name,at:[x,z]} of shelters.slice(1)){
    if(name==='六渡桥'||name==='阅马场'||name==='螃蟹岬')continue;
    const h=elevation(x,z);
    box(ink,x,h+.9,z,3.1,1.8,.12,solid);
    box(amber,x,h+1.88,z+.48,3.38,.16,1.17,solid);
    box(stone,x,h+.34,z+.28,2.38,.18,.52,solid);
    sign(name,x,h+1.35,z+.08,2,scene);
    sign(name,x,h+1.35,z-.08,2,scene).rotation.y=PI;
    walls.push([x,z+.2,1.55,.35,1.96+h]);
  }
  for(const [u,v] of [[801,913],[917,888]]){
    const [x,z]=point([u,v]);
    for(let i=-2;i<=2;i++){
      box(teal,x+i*.46,.28,z,.065,.56,.92,solid);
      box(amber,x+i*.46,.58,z,.08,.05,.92,solid);
    }
  }
  for(const dock of docks){
    const {x,z,length:l,yaw,width:w,name,access,top,grade}=dock;
    // Overlap the walkable entrance with the landing across the full turn.
    links.push(dock,{...access,length:access.length+w/2-.45});
    const pier=group(x,0,z);pier.rotation.y=yaw;
    // Follow the approach grade beside Snake Hill, easing onto a level head.
    const apron=access.length-w/2;
    box(0xb88457,-(w+apron)/2,top-.04,0,apron,.28,access.width*hypot(1,grade),pier).rotation.x=atan2(grade,1);
    box(0xb88457,0,top-.04-.68*grade,.68,w,.28,1.36*hypot(1,grade),pier).rotation.x=atan2(grade,1);
    for(const [a,b] of [[0,2],[2,l-2.4],[l-2.4,l]]){
      const low=dockHeight(dock,a),high=dockHeight(dock,b),slope=atan2(high-low,b-a);
      const len=hypot(b-a,high-low);
      box(0xb88457,0,(high+low)/2-.04,-(a+b)/2,w,.28,len+.03,pier).rotation.x=slope;
      for(const side of [-1,1]){
        if(side<0&&a===0)continue;
        if(side>0&&b===l)continue;
        box(stone,side*(w/2-.08),(high+low)/2+.78,-(a+b)/2,.09,.1,len+.03,pier).rotation.x=slope;
        for(const t of [a,b])box(ink,side*(w/2-.08),dockHeight(dock,t)+.39,-t,.12,.82,.12,pier);
      }
    }
    // Leave a continuous ramp on the river side and add stair treads
    // along the seawall on the steep reach down to the pontoon.
    const count=Math.ceil((top-sea-.67)/.17),run=(l-4.4)/count;
    for(let i=0;i<count;i++){
      const d=2+(i+.5)*run;
      box(i%2?0xe5bc80:0xd6a96d,-.54,dockHeight(dock,d)-.012,-d,1.14,.31,run+.008,pier);
    }
    box(ink,0,dockHeight(dock,l)-.23,-l+1.2,w,.45,2.4,pier);
    if(dock.id==='W04')continue;
    box(teal,0,top+2.28,-.28,w+.3,.18,3.35,pier);
    for(const side of [-1,1])for(const t of [-1.2,1.78]){
      const drop=-Math.min(0,t)*grade;
      box(ink,side*1.2,top+1.14-drop/2,-t,.11,2.28+drop,.11,pier);
    }
    sign(name+'码头',-1.34,top+1.95,-.28,2.8,pier).rotation.y=-PI/2;
  }
}
