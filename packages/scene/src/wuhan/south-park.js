import {point,line} from './layout.js';
import {station,elevation} from './ring.js';
import {bike,neighbour} from './liuduqiao.js';
import {label} from './shop-sign.js';

const iron=0x295358,wood=0xbc6e3b,cream=0xffedc7;
const {PI,sin,cos,hypot}=Math;

// Build each strip from shared transverse rows. Sample the ground under
// both edges so the paint follows the bank down from the hairpin.
function paving({T},root){
  const vertices=[],colors=[],indices=[];
  function band(path,a,b,tint,rise){
    const color=new T.Color(tint);
    for(const [i,[x,z]] of path.entries()){
      const [u,v]=path[i-1]??path[i],[p,q]=path[i+1]??path[i];
      const len=hypot(p-u,q-v),n=vertices.length/3;
      for(const d of [a,b]){
        const X=x+d*(q-v)/len,Z=z-d*(p-u)/len;
        vertices.push(X,elevation(X,Z)+rise,Z);
        colors.push(color.r,color.g,color.b);
      }
      if(i){
        if(a<b)indices.push(n-2,n,n-1,n,n+1,n-1);
        else indices.push(n-2,n-1,n,n,n-1,n+1);
      }
    }
  }
  function curve(points){
    const spline=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
    return spline.getSpacedPoints(Math.ceil(spline.getLength()/.19)).map(p=>[p.x,p.z]);
  }
  const turn=station(215,3.32);
  const trail=curve([[turn.x,turn.z],...line('1215,515 1200,535 1188,550 1181,572 1163,608 1160,633 1140,659')]);
  for(const s of [-1,1])band(trail.slice(4,-5),s*.94,s*1.59,0x8cbd6a,.09);
  band(trail,-.88,0,0xc55943,.139);
  band(trail,0,.88,0xc55943,.139);
  for(const s of [-1,1])band(trail,s*.88,s*.94,cream,.139);
  for(let i=15;i<trail.length-16;i+=9)band(trail.slice(i,i+4),-.026,.026,cream,.153);
  const walk=curve(line('1200,535 1219,533 1237,533 1253,541'));
  band(walk,-.73,.73,0xe3c397,.106);
  const garden=curve(line('1301,547 1325,521 1334,492 1331,460 1323,441 1306,426 1293,428'));
  for(const side of [-1,1])band(garden,side*.68,side*.78,cream,.082);
  band(garden,-.68,.68,0xe0bb89,.082);
  band(curve(line('1334,490 1326,491 1319,493')),-.58,.58,0xdcb98d,.091);
  band(curve(line('1331,461 1342,462 1352,468')),-.58,.58,0xe0bb89,.094);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true}));
  mesh.receiveShadow=true;
  root.add(mesh);
  return trail;
}

function shelter(kit,walls){
  const {group,box,rod}=kit;
  const [x,z]=point([1255,529]),floor=elevation(x,z)+.117;
  const p=group(x,floor,z);
  p.name='W07 pergola';
  p.rotation.y=-PI/2;
  box(0xc6b79e,0,-.24,0,5.92,.48,2.62,p);
  for(const dx of [-2.62,0,2.62]){
    box(iron,dx,1.28,-.94,.14,2.56,.14,p);
    rod(iron,[dx,1.64,-.94],[dx,2.56,.62],.059,p);
    box(iron,dx,2.57,0,.145,.14,2.97,p);
    box('!#ffdf9e',dx,2.49,.92,.091,.036,.7,p);
    walls.push([x+.94,z+dx,.07,.07,floor+2.64]);
  }
  for(const d of [-1.12,1.12])box(wood,0,2.71,d,6.22,.18,.12,p);
  for(let i=-14;i<=14;i++){
    const u=i*.22;
    box(i%3?0xe5a05c:0xf5bf75,u,2.81,.13*cos(u*1.8),.151,.113,3.37+.57*cos(u*1.8),p);
  }
  for(const u of [-1.3,1.3]){
    for(const d of [-.83,.83])box(iron,u+d,.21,-.46,.13,.42,.51,p);
    for(let j=0;j<4;j++){
      box(wood,u,.46,-.7+j*.16,2.21,.082,.146,p);
      box(wood,u,.6+j*.145,-.797,2.21,.13,.082,p);
    }
    walls.push([x+.46,z+u,.35,1.12,floor+1.07]);
  }
  neighbour(kit,p,-1.63,-.45,0,0x428d91,true,true);
  neighbour(kit,p,-.91,-.46,.27,0xea774c,true);
}

function waterfrontGarden(kit,root,walls){
  const {rock,box,tree}=kit;
  // Curved ribbons of flowers follow the contour below the bridge ramp.
  const beds=[
    [1298,455,2.08,3.32,6.12,0xf57582],
    [1345,477,1.24,.23,2.03,0xffc859],
    [1303,506,1.81,-.54,1.52,0xee7161],
    [1334,543,1.54,3.44,5.83,0xb98ddf],
    [1311,465,1.34,3.14,5.51,0xffda70]
  ];
  for(const [u,v,r,start,end,tint] of beds){
    const [cx,cz]=point([u,v]),n=Math.ceil(r*(end-start)/.47);
    for(let j=0;j<=n;j++){
      const a=start+(end-start)*j/n,x=cx+r*cos(a),z=cz+r*sin(a),y=elevation(x,z);
      for(const side of [-1,1]){
        const X=x+side*.48*cos(a),Z=z+side*.48*sin(a);
        box(0xe1c49a,X,elevation(X,Z)+.068,Z,.115,.32,(r+side*.48)*(end-start)/n+.014,root).rotation.y=-a;
      }
      rock(j%2?0x42743a:0x629536,x,y+.21,z,.52,.37,.504,root);
      for(let k=-1;k<=1;k++){
        const X=x+.22*k*cos(a),Z=z+.22*k*sin(a);
        rock((j+k)%5?tint:0xfff3d6,X,y+.55+.058*cos(j*3+k),Z,.148,.129,.154,root);
      }
      if(j%2===0)walls.push([x,z,.338,.338,y+.54]);
    }
  }
  for(const [i,[u,v]] of [[1322,414],[1333,432],[1344,451],[1346,499],[1336,524],[1310,547],[1290,455]].entries()){
    const [x,z]=point([u,v]),y=elevation(x,z);
    tree(x,z,.87+i%3*.11,false,y,false,i%2?[0x30735a,0x61964a,0x9cb957]:[0xc35067,0xf48d99,0xffcbca]);
    walls.push([x,z,.12,.12,y+2.28]);
  }
  for(const [u,v] of [[1314,448],[1323,478],[1321,505]]){
    const [x,z]=point([u,v]),y=elevation(x,z);
    for(const d of [-.77,.77])box(iron,x,y+.248,z+d,.58,.47,.103,root);
    for(let j=0;j<4;j++){
      box(wood,x-.24+j*.16,y+.49,z,.148,.079,2.12,root);
      box(wood,x-.33,y+.61+j*.139,z,.082,.122,2.12,root);
    }
    walls.push([x,z,.32,1.05,y+1.08]);
  }
}

export function southPark(kit,walls){
  const {box,group,rock,cyl,tree,rod}=kit;
  const root=group();
  root.name='W07 south landing';
  const trail=paving(kit,root);
  shelter(kit,walls);
  waterfrontGarden(kit,root,walls);
  function at(u,v){
    const [x,z]=point([u,v]);
    return [x,elevation(x,z),z];
  }
  // Two white bicycle stencils flush with the slope at either approach.
  for(const [i,dir] of [[9,1],[trail.length-11,-1]]){
    const [x,z]=trail[i],[u,v]=trail[i+dir];
    const mark=group(x,elevation(x,z)+.172,z,root);
    mark.rotation.set(Math.atan2(elevation(u,v)-elevation(x,z),hypot(u-x,v-z)),Math.atan2(x-u,z-v),0,'YXZ');
    for(const a of [-.32,.32])kit.part('ring',cream,a,0,0,.175,.175,.44,mark).rotation.x=PI/2;
    for(const [a,b,c,d] of [[-.32,0,-.15,-.28],[-.32,0,0,0],[-.15,-.28,0,0],[0,0,.21,-.19],[-.13,-.21,.21,-.19],[.32,0,.18,-.31],[.18,-.31,.29,-.31],[-.21,-.28,-.1,-.28]])
      rod(cream,[a,0,b],[c,0,d],.018,mark);
  }
  // The west side of the footpath stays open for through riders.
  const [x,y,z]=at(1218,546);
  box(0xadb2a5,x,y-.14,z,2.59,.45,2.06,root);
  walls.push([x,z,1.23,.86,y+1.18]);
  for(let i=-1;i<=1;i++){
    const d=x+i*.716;
    for(const side of [-1,1])cyl(iron,d,y+.42,z+.5*side,.034,.74,.034,root);
    rod(iron,[d,y+.79,z-.5],[d,y+.79,z+.5],.036,root);
    if(i!==0){
      const rack=group(d+.14,y+.086,z);
      rack.rotation.y=PI/2;
      bike(kit,rack,false,i===1);
    }
  }
  for(const [u,v,text,back,a] of [
    [1225,521,'东湖 ↗','长江二桥 ↑',PI],
    [1253,557,'磨山 ↗','桥头公园 ↑',-PI/2],
    [1160,653,'长江二桥 ↑','环湖路 ↔',0]
  ]){
    const [x,y,z]=at(u,v),post=group(x,y,z);
    post.rotation.y=a;
    cyl(iron,0,.97,0,.056,2.07,.056,post);
    box(iron,0,1.8,0,1.88,.56,.103,post);
    for(const side of [1,-1]){
      const sign=label(kit,post,side===1?text:back,0,1.8,side*.061,1.84,'#17685d','#fff5cd',144);
      if(side<0)sign.rotation.y=PI;
    }
    walls.push([x,z,.074,.074,y+2.1]);
  }
  const grove=[[1188,530],[1175,541],[1169,559],[1198,560],[1268,496],[1246,506],
    [1267,513],[1269,535],[1268,551],[1230,583],[1207,590],[1187,603],[1178,623],
    [1174,643],[1164,662],[1146,620],[1145,632],[1192,626],[1211,606]];
  for(const [i,[u,v]] of grove.entries()){
    const [a,h,b]=at(u,v);
    tree(a,b,.81+i%4*.116,false,h,false,i%5===0?[0xbd5666,0xf49497,0xffc9bc]:null);
    walls.push([a,b,.119,.119,h+1.88]);
    for(let j=0;j<5;j++){
      const t=i+j*2.4,r=.51+.14*(j%3),X=a+r*cos(t),Z=b+r*sin(t);
      rock(j%2?0x719f3d:0x409460,X,elevation(X,Z)+.18,Z,.39,.34,.365,root);
    }
  }
  for(const [u,v] of [[1205,554],[1168,572],[1190,591],[1150,616],[1174,634],[1138,644]]){
    const [a,h,b]=at(u,v);
    cyl(iron,a,h+.363,b,.088,.761,.088,root);
    cyl('!#ffe4a0',a,h+.82,b,.092,.145,.092,root);
    cyl(iron,a,h+.91,b,.115,.061,.115,root);
    walls.push([a,b,.09,.09,h+.94]);
  }
  return {trail,at};
}
