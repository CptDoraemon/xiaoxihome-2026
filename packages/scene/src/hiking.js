import {cabinYard} from './cabin-yard.js';
import {woods} from './regions.js';
import {cream,steel,wood,gold,tau} from './palette.js';
const {abs,sin,cos,hypot,PI}=Math;
const pine=0x603722,cedar=0xda9153;

// East is +X. One closed centreline drives the trail, planting setbacks and route checks.
export function hiking(s){
  const {T,scene,paths,barriers,box,cyl,cone,rock,tree,block,lanterns,reflection}=s;
  const loop=new T.CatmullRomCurve3([
    [11.65,-63],[11.57,-66],[9.1,-68.95],[4,-70],[-1,-68],[-6,-67],[-9.5,-64],
    [-10,-58],[-7,-52],[-2,-50],[5,-51],[9,-54],[11.55,-58]
  ].map(([x,z])=>new T.Vector3(x,0,z)),true);
  const points=loop.getSpacedPoints(180);
  function margin(x,z){
    let d=Infinity;
    for(const p of points)d=Math.min(d,(x-p.x)**2+(z-p.z)**2);
    return Math.sqrt(d);
  }
  const shore=(x,z)=>(x**4+(z+60)**4)**.25;
  const pond=(x,z)=>hypot((x+2)/4.35,(z+58)/3.55);
  const ridge=(x,z)=>.025+3.35*T.MathUtils.smoothstep(11.4-hypot(x+6,(z+67)*1.06),0,10)
    *T.MathUtils.smoothstep(13-shore(x,z),0,5.15)
    *T.MathUtils.smoothstep(pond(x,z),1.02,1.96)
    *T.MathUtils.smoothstep(4-x,0,3);
  const pos=[],colors=[],index=[];
  const n=104;
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const x=i/4-13,z=j/4-73,k=j*(n+1)+i;
    pos.push(x,ridge(x,z),z);
    const c=new T.Color(0x80aa3c).lerp(new T.Color(0xb6c94a),.5+.5*sin(x*1.7)*cos(z*1.2));
    const sand=Math.max(T.MathUtils.smoothstep(shore(x,z)+.27*sin(3*x+z),11.25,12.62),
      T.MathUtils.smoothstep(x,9.4,11.8)*T.MathUtils.smoothstep(-z,63,66));
    c.lerp(new T.Color(0xf5d59e),sand);
    c.lerp(new T.Color(0xeeb671),1-T.MathUtils.smoothstep(margin(x,z),.59,.83));
    colors.push(c.r,c.g,c.b);
    if(i*j&&shore(x-.125,z-.125)<12.88)index.push(k-n-2,k-1,k,k-n-2,k,k-n-1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const hill=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true}));
  hill.name='Pine ridge';
  hill.receiveShadow=true;
  scene.add(hill);
  paths.push((x,z)=>z < -47&&z > -73&&shore(x,z)<12.8?ridge(x,z):null);
  barriers.push((x,z)=>pond(x,z)<1.12);
  cyl(0x198799,-2,.049,-58,4.39,.085,3.59);
  cyl(0x146f86,-2,.092,-58,3.69,.01,2.93);
  for(let i=0;i<49;i++){
    const a=i*tau/49,x=-2+4.32*cos(a),z=-58+3.53*sin(a);
    rock(i%3?0x978675:0xe7b883,x,.13,z,.45,.16+.18*sin(i)**2,.36);
    if(!(i%4))for(let k=0;k<5;k++)cone(0x89a336,x-.3*cos(a)+k*.06,.33,z-.3*sin(a),.05,.46+.37*sin(k)**2,.06);
    if(i%2)box('!#74d8cf',-2+3.26*cos(a),.103,-58+2.54*sin(a),.19+.43*sin(i)**2,.01,.027);
  }
  function lamp(x,y,z){
    box(pine,x,y+.28,z,.16,.56,.16);
    box(gold,x,y+.66,z,.17,.26,.17);
    box(steel,x,y+.81,z,.23,.055,.23);
    lanterns.push(x,y+.66,z);
    block(x,z,.16,.16);
  }
  for(let i=4;i<180;i+=12){
    const p=points[i],t=loop.getTangentAt(i/180);
    const x=p.x-t.z*.98,z=p.z+t.x*.98;
    if(shore(x,z)<12.55&&abs(z+63)>1.4)lamp(x,ridge(x,z),z);
  }
  let seed=726;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const trunks=[];
  for(let i=0;i<680;i++){
    const x=rand()*25-12.5,z=rand()*25-72.5;
    // Keep a wedge open toward Toronto from the crest.
    const along=-(x+6)*.36+(z+67)*.93;
    if(along>0&&abs((x+6)*.93+(z+67)*.36)<1.6+along*.52)continue;
    if(shore(x,z)>12.42||margin(x,z)<1.28||pond(x,z)<1.2||
      (x>2.9&&abs(z+63)<5.5)||(x>8&&z< -66)||hypot(x+6,z+67)<2.3||
      (x>3&&abs(z+51)<1.6)||trunks.some(([u,v])=>hypot(x-u,z-v)<1.29))continue;
    const y=ridge(x,z),h=.48+rand()*.5;
    trunks.push([x,z]);
    tree(x,z,h,false,y,i%4!==0);
    block(x,z,.32,.32);
    rock(0x567d31,x,y+.07,z,.64,.28,.58);
    for(let k=0;k<4;k++)rock(k%2?cream:0xffb539,x+.3*sin(k),y+.32,z+.29*cos(k),.083,.095,.079);
  }
  // Bench looks down over the pond.
  const y=ridge(-6,-68);
  for(const x of [-6.74,-5.26])box(steel,x,y+.43,-68,.09,.9,.13);
  for(let j=0;j<3;j++)box(wood,-6,y+.43,-68+j*.15,1.9,.075,.137);
  box(wood,-6,y+.78,-68,1.9,.23,.07);
  block(-6,-67.87,1.9,.44);
  function dock(a,b,z,w){
    const n=Math.ceil((b-a)*4);
    for(let i=0;i<n;i++)box(i%3?wood:cedar,a+(i+.5)*(b-a)/n,.055,z,(b-a)/n-.007,.18,w);
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const x=a+.25+(b-a-.5)*i/2,v=z+side*(w/2-.12);
      box(pine,x,-.36,v,.18,1,.18);
      lamp(x,.145,v);
      reflection(x,v);
    }
    s.floor((a+b)/2,z,b-a,w-.22,.145);
  }
  dock(12.15,19,-63,2.25);
  dock(5,12,-51,2.3);
  dock(12,16,-51,2.3);
  cabin(s);
  cabinYard(s);
  const peak=woods.point(-6,-67);
  const view=Math.atan2(...peak);
  // Stand just off the direct skyline sightline so walking to the
  // summit still gives the full panorama without using the telescope.
  const tx=-7.08,tz=-67.14,ty=ridge(tx,tz);
  const scope=s.group(tx,ty,tz);
  scope.rotation.y=view;
  cyl(steel,0,.055,0,.19,.09,.22,scope);
  cyl(steel,0,.55,0,.065,1,.065,scope);
  box(gold,0,.89,0,.18,.27,.14,scope);
  for(const [z,r,d,c] of [[0,.124,.58,steel],[-.285,.15,.105,gold],[-.353,.113,.032,0x34788b],[.32,.072,.1,steel]]){
    cyl(c,0,1.124,z,r,d,r,scope).rotation.x=PI/2;
  }
  block(tx,tz,.15,.15);
  const [u,v]=woods.point(tx,tz);
  const telescope={label:'View Toronto',eye:[u,ty+1.13,v],yaw:view+.062,pitch:-.19,fov:40};
  const bench={label:'Sit on ridge',eye:[peak[0]+.51,y+.99,peak[1]-.79],yaw:view,pitch:-.145};
  const bed={label:'Rest in cabin',eye:[woods.dx+5.56,1.025,woods.dz-61.38],yaw:-PI/2+.32,pitch:-.054,rest:true};
  return {loop,peak,telescope,bench,bed,indoors:woods.query((x,z)=>x>3.9&&x<10.68&&abs(z+63)<3.46),
    destinations:woods.stops({'Pine ridge':[-6,-67,view],'Forest dock':[15,-51,PI/2]})};
}

function cabin({T,scene,box,cyl,cone,rock,block,floor,barriers,lanterns}){
  const z=-63,front=10;
  floor(8.1,z,8.2,6.64,.19);
  for(let i=0;i<33;i++)box(i%4?wood:cedar,4.025+i*.25,.104,z,.247,.172,6.8);
  const slope=Math.atan2(5.4,3.4);
  for(const k of [-1,1]){
    const v=z+k*1.7;
    box(0x343851,7,2.89,v,6.86,.18,6.44).rotation.x=k*slope;
    box(cedar,7,2.76,v,6.75,.108,6.44).rotation.x=k*slope;
    for(let i=0;i<=8;i++){
      const x=3.61+i*.85;
      box(0x202438,x,2.98,v+k*.07,.055,.07,6.44).rotation.x=k*slope;
      if(!(i%2))box(pine,x,2.64,v,.15,.16,6.4).rotation.x=k*slope;
    }
    block(7,z+k*2.55,6.72,1.84);
    block(front,z+k*2, .15,2.34);
    for(const d of [.83,1.76,2.64]){
      const h=(3.38-d)*1.55;
      box(steel,front,.19+h/2,z+k*d,.1,h,.075);
    }
    box(pine,10.64,.4,z+k*2.84,.46,.46,.46);
    for(let i=0;i<7;i++)rock(i%2?0xff7391:0x538a34,10.64+.19*sin(i),.69+.12*(i%2),z+k*2.84+.19*cos(i),.176,.175,.17);
    block(10.64,z+k*2.84,.49,.49);
  }
  for(let i=0;i<23;i++)box(i%2?wood:cedar,4,.3+i*.23,z,.14,.227,6.64-i*.29);
  block(4,z,.18,6.68);
  for(const h of [2.25,3.34,4.32])box(steel,front,h,z,.1,.085,(5.56-h)*1.26);
  const shape=new T.Shape();
  shape.moveTo(-3.3,0);
  for(const [a,b] of [[0,5.24],[3.3,0],[.83,0],[.83,2.06],[-.83,2.06],[-.83,0]])shape.lineTo(a,b);
  const glass=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({
    color:0x83e6ff,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false}));
  glass.rotation.y=PI/2;
  glass.position.set(front,.19,z);
  glass.name='Cabin glazing';
  scene.add(glass);
  cyl(pine,7,4.16,z,.024,2.65,.024);
  cone(0xeb8322,7,2.87,z,.4,.42,.4);
  cyl(gold,7,2.66,z,.36,.04,.36);
  lanterns.push(7,2.57,z);
  for(let i=0;i<6;i++)cyl(i%2?0xbc3928:0xd85734,7,.204+i*.004,z,.94-i*.115,.02,.94-i*.115);
  // North wall, left when looking out to the lake.
  box(pine,6.12,1.02,z-2.05,2.76,1.66,.32);
  for(let j=0;j<4;j++){
    const y=.32+j*.38;
    box(cedar,6.12,y,z-1.96,2.8,.07,.47);
    for(let i=0;i<19;i++)box([cream,0xb9432f,0x29716a,0xe9942e][(j*3+i)%4],
      4.93+i*.132,y+.18,z-1.79,.115,.22+.08*sin(i*j)**2,.16);
  }
  block(6.12,z-1.95,2.8,.48);
  box(steel,8.37,.72,z-1.66,1.13,1.03,.76);
  cyl(steel,8.37,2.6,z-1.68,.14,3.1,.14);
  cyl(steel,8.37,4.15,z-1.68,.23,.09,.23);
  box('!#f65412',8.37,.73,z-1.27,.88,.6,.04);
  for(let i=0;i<5;i++)cone(gold,8.05+i*.16,.67,z-1.23,.12,.33+.34*sin(i)**2,.08);
  lanterns.push(8.37,.77,z-1.18);
  block(8.37,z-1.64,1.15,.82);
  // Single bed and coding desk.
  box(pine,6.22,.37,z+1.69,2.42,.36,1.27);
  box(cream,6.22,.61,z+1.69,2.36,.23,1.24);
  box(0x226769,6.47,.677,z+1.69,1.88,.2,1.26);
  box(0xeb602c,7.04,.73,z+1.69,.45,.18,1.29);
  rock(cream,5.35,.79,z+1.69,.37,.17,.57);
  block(6.22,z+1.69,2.42,1.27);
  box(cedar,8.74,.96,z+1.93,1.74,.13,.81);
  for(const x of [7.98,9.5])box(wood,x,.56,z+1.93,.14,.75,.76);
  box(steel,8.74,1.35,z+2,1.04,.62,.095);
  box('!#163952',8.74,1.36,z+1.94,.95,.5,.015);
  for(let i=0;i<8;i++)box(i%3?'!#84d8cc':gold,8.62,1.55-.056*i,z+1.92,.25+.41*cos(i)**2,.016,.012);
  box(steel,8.74,1.04,z+1.65,.65,.043,.19);
  box(pine,8.74,.57,z+1.31,.48,.75,.42);
  block(8.74,z+1.78,1.74,1.33);
  barriers.push((x,v)=>x>4&&x<10&&abs(v-z)>1.46&&abs(v-z)<3.44);
}
