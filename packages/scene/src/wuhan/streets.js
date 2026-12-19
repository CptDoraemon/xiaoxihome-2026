import {point,parcels} from './layout.js';
import {elevation,sea} from './ring.js';

const {hypot,cos,sin,atan2,PI}=Math;
const doors=new Map(parcels.map(p=>[p.id,p.entry.slice(0,2)]));
const path=s=>s.split(' ').map(key=>doors.get(key)??point(key.split(',').map(Number)));
// Coordinates and public entrances share the 06C sheet. Only the slate
// streets carry traffic. Paths through the old town are pedestrian only.
const styles={
  street:[2.6,0x627386,.074],lane:[1.65,0xd3ae86,.083],
  walk:[2.55,0xc68d70,.088],trail:[1.32,0xe2bd79,.081],
  lake:[1.65,0x72b7ac,.086],access:[1.8,0xc4ad94,.079]
};
export const streets=[
  ['street','340,260 340,322 340,367 340,497 340,558 340,618 340,683 340,733'],
  ['street','567,238 567,292 567,367 567,497 567,554'],
  ['street','895,238 895,367 895,390'],
  ['street','136,367 340,367 435,367 567,367 669,367 780,367 895,367'],
  ['street','105,497 167,497 223,497 340,497 455,497 567,497 680,497'],
  ['street','108,618 167,618 223,618 340,618 395,618 470,618'],
  ['street','223,497 223,557 223,618 223,683 223,742'],
  ['access','340,260 396,238 411,219 H01'],
  ['access','H01 H02 H03'],
  ['access','H04 340,322 H05'],
  ['access','H06 669,367 H10'],
  ['walk','H16 167,683 167,618 H12 167,497 H08'],
  ['lane','108,683 128,705 167,705 H16'],
  ['lane','167,683 223,683 H17 340,683 360,683 395,679 H18 395,618'],
  ['access','223,557 H13'],
  ['walk','H09 455,497 H14'],
  ['lane','340,558 410,558 455,558 H14'],
  ['lane','455,558 488,566 540,558 567,554 H15 567,497'],
  ['lane','455,558 487,579 490,593 470,618'],
  ['walk','680,497 710,483 768,483 780,462 H11 780,367'],
  ['walk','710,483 H19 724,537'],
  ['lane','H11 865,414 895,390 H07 947,366 960,320 1003,321 1020,330'],
  ['lane','865,414 870,449 H20 968,388 1049,316'],
  ['lane','H07 H20'],
  ['lane','780,462 822,474 870,449'],
  ['lane','567,497 626,488 680,497'],
  ['lane','H14 420,514 369,514 359,558 359,601 395,618'],
  ['lane','455,558 464,540 461,514 H14'],
  ['lane','340,322 382,310 445,310 485,292 544,292 567,292'],
  ['lane','H09 455,430 435,404 435,367'],
  ['access','589,953 605,989 625,1001 W01'],
  ['access','658,827 W02 728,892 773,883 W08'],
  ['walk','822,744 W03 786,806 788,842 773,883'],
  ['walk','822,744 810,728 798,708 847,680 902,649 946,625 W04 973,609'],
  ['access','W05 981,689 1011,685 1077,646 W06 1116,595 1087,582 1075,568'],
  ['access','W06 1188,578 W07 1229,473'],
  ['access','946,625 958,645 970,664 W05'],
  ['lake','W08 855,906 897,901 W09 965,861 1003,865 1072,855 1126,826 1179,773 1161,733 1174,695 1140,659 1085,667 1010,705 934,734 890,789 869,844 870,888 855,906'],
  ['trail','W08 W10 903,935 977,974 1051,962 1104,923 W11 1272,882 1339,818 1360,756 1346,708 W12 1308,634 1267,590 W07'],
  ['trail','W12 1287,742 1259,771 1282,824 1272,882'],
  ['trail','W11 1136,856 1126,826'],
  ['street','277,195 265,207 253,215 239,216 201,216'],
  ['access','239,216 232,207'],
].map(([kind,s])=>({kind,points:path(s),width:styles[kind][0]}));

export const metro=[
  ['武胜路',191,651],['江汉路',851,385],['螃蟹岬',997,664]
].map(([name,u,v])=>{
  const [x,z]=point([u,v]);
  return {name,x,z,levels:[-5,-9,-13].map(y=>({x,y,z,width:12,depth:7,height:3.4}))};
});
export const shelters=[
  ['武胜路',141,634],['小学',204,479],['街坊住宅',248,587],
  ['六渡桥',531,515],['中学',735,348],['阅马场',702,849],['螃蟹岬',964,696]
].map(([name,u,v])=>({name,at:point([u,v])}));

// Both landings run from the bank to a low floating platform. Reserve the
// open water between them for the later ferry, never a walkable river span.
export const docks=[
  ['H19','武汉关',724,537,742,601],['W04','中华路',973,609,953,546]
].map(([id,name,u,v,a,b])=>{
  const [x,z]=point([u,v]),[endX,endZ]=point([a,b]);
  const length=hypot(endX-x,endZ-z),yaw=atan2(x-endX,z-endZ);
  return {id,name,x,z,length,yaw,width:2.75,end:[endX,endZ]};
});
const dockHeight=(dock,d)=> (sea+.67)*Math.max(0,Math.min(1,(d-2)/(dock.length-4.4)));
export function surface(x,z){
  for(const dock of docks){
    const dx=x-dock.x,dz=z-dock.z,c=cos(dock.yaw),s=sin(dock.yaw);
    const d=-dx*s-dz*c;
    if(d>=0&&d<=dock.length+.01&&Math.abs(dx*c-dz*s)<=dock.width/2)return dockHeight(dock,d);
  }
  return elevation(x,z);
}

export function buildStreets(kit,flat,solid,walls,links){
  const {box,cyl,group,sign,scene}=kit;
  const stone=0xe5ded0,ink=0x304d64,teal=0x037c85,amber=0xfab34e;
  function segment([x,z],[u,v],w,color,y){
    const h=elevation(x,z),dy=elevation(u,v)-h,d=hypot(u-x,v-z);
    if(d<.001)return;
    if(d>.55&&(h||dy||elevation((x+u)/2,(z+v)/2))){
      const mid=[(x+u)/2,(z+v)/2];
      segment([x,z],mid,w,color,y);segment(mid,[u,v],w,color,y);
      return;
    }
    box(color,(x+u)/2,h+dy/2+y-.022,(z+v)/2,hypot(d,dy)+.035,.044,w,flat)
      .rotation.set(0,-atan2(v-z,u-x),atan2(dy,d),'YXZ');
  }
  for(const {points,kind,width} of streets){
    const [,tint,y]=styles[kind];
    for(const [i,[x,z]] of points.entries()){
      const prev=points[i-1];
      if(i&&kind==='street')segment(prev,[x,z],width+1.55,stone,.058);
      if(i)segment(prev,[x,z],width,tint,y);
      cyl(tint,x,elevation(x,z)+y-.012,z,width/2,.021,width/2,flat);
    }
  }
  for(const [u,v,angle] of [[167,497,0],[167,618,0],[455,497,0],[669,367,0],[340,322,PI/2],[223,683,PI/2],[340,683,PI/2],[780,367,0]]){
    const [x,z]=point([u,v]),cross=group(x,.098,z,flat);
    cross.rotation.y=angle;
    for(let i=-3;i<=3;i++)box(0xfff7df,i*.31,0,0,.16,.012,2.45,cross);
  }
  for(const {x,z,name} of metro){
    box(ink,x,.09,z,3.7,.18,1.95,solid);
    for(const side of [-1,1]){
      box(0x8ec2cf,x,.49,z+side*.91,3.7,.8,.13,solid);
      for(const dx of [-1.72,1.72])box(ink,x+dx,1,z+side*.91,.11,2,.11,solid);
    }
    box(teal,x,2.02,z,4,.23,2.14,solid);
    sign('M  '+name,x,1.86,z+1.09,3,scene);
    sign('M  '+name,x,1.86,z-1.09,3,scene).rotation.y=PI;
    walls.push([x,z,1.85,.98,2.14]);
  }
  for(const {name,at:[x,z]} of shelters){
    const h=elevation(x,z);
    box(ink,x,h+.9,z,3.1,1.8,.12,solid);
    box(amber,x,h+1.88,z+.48,3.38,.16,1.17,solid);
    box(stone,x,h+.34,z+.28,2.38,.18,.52,solid);
    sign(name,x,h+1.35,z+.08,2,scene);
    sign(name,x,h+1.35,z-.08,2,scene).rotation.y=PI;
    walls.push([x,z+.2,1.55,.35,1.96+h]);
  }
  for(const [u,v] of [[640,343],[801,913],[917,888]]){
    const [x,z]=point([u,v]);
    for(let i=-2;i<=2;i++){
      box(teal,x+i*.46,.28,z,.065,.56,.92,solid);
      box(amber,x+i*.46,.58,z,.08,.05,.92,solid);
    }
  }
  for(const dock of docks){
    const {x,z,length:l,yaw,width:w,name}=dock;
    links.push(dock);
    const pier=group(x,0,z);pier.rotation.y=yaw;
    for(const [a,b] of [[0,2],[2,l-2.4],[l-2.4,l]]){
      const low=dockHeight(dock,a),high=dockHeight(dock,b),slope=atan2(high-low,b-a);
      const len=hypot(b-a,high-low);
      box(0xb88457,0,(high+low)/2-.04,-(a+b)/2,w,.28,len+.03,pier).rotation.x=slope;
      for(const side of [-1,1]){
        box(stone,side*(w/2-.08),(high+low)/2+.78,-(a+b)/2,.09,.1,len+.03,pier).rotation.x=slope;
        for(const t of [a,b])box(ink,side*(w/2-.08),dockHeight(dock,t)+.39,-t,.12,.82,.12,pier);
      }
    }
    box(teal,0,2.02,-1.1,w+.3,.18,1.5,pier);
    for(const side of [-1,1])box(ink,side*1.26,1,-1.1,.13,2,.13,pier);
    sign(name+'码头',0,1.8,-.3,2.25,pier);
    box(ink,0,dockHeight(dock,l)-.23,-l+1.2,w,.45,2.4,pier);
  }
}
