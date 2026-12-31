import {point} from './layout.js';
import {label} from './shop-sign.js';
import {flagstone,neighbour} from './liuduqiao.js';

const [x,z]=point([400,310]);
const {cos,sin,PI,abs,hypot}=Math;
const ink=0x222a33,cream=0xffefcf,stone=0xb5b3a6,iron=0x205d60,red=0xd74337,gold=0xfcb33e;
const bulbs='!#fff3ae',paint=[red,0x1fa3ad,gold,0x5881d6];
const site=(u,v,h=0)=>[x+u,.12+h,z+v];
const arch=u=>.86*Math.max(0,1-u*u/12.96);

function lake(kit,g){
  const {box,ball,cyl,rock,rod,group}=kit;
  cyl(0x36969a,0,.064,0,3.39,.092,3.89,g);
  for(let j=0;j<54;j++){
    const a=j*PI/27;
    if(abs(sin(a))<.32)continue;
    rock(j%3?0x908d79:0xb6b49a,3.31*cos(a),.129,3.78*sin(a),.297,.177+(j%3)*.045,.324,g);
    if(j%3===0)for(let i=-1;i<=1;i++)
      rod(0x69832b,[3.19*cos(a),.14,3.65*sin(a)],[3.19*cos(a)+i*.15,.49+.12*cos(j+i),3.65*sin(a)],.036,g);
  }
  for(let i=0;i<25;i++){
    const a=i*2.4,u=2.49*cos(a),v=2.87*sin(a);
    if(abs(v)<1.5)continue;
    cyl(0x7caa46,u,.119,v,.184,.014,.174,g);
    if(i%3===0)for(let j=0;j<5;j++)
      ball(0xff9aa8,u+.067*cos(j*1.257),.18,v+.069*sin(j*1.257),.045,.083,.047,g);
  }
  for(let i=0;i<24;i++){
    const a=i*.3-3.6,b=a+.3,h=arch(a),k=arch(b);
    const plank=box(i%2?cream:0xe0d4bc,(a+b)/2,.026+(h+k)/2,0,hypot(.3,h-k)+.006,.19,2.89,g);
    plank.rotation.z=Math.atan2(k-h,.3);
    for(const s of [-1,1]){
      rod(cream,[a,.856+h,s*1.396],[b,.856+k,s*1.396],.066,g);
      rod(stone,[a,.437+h,s*1.396],[b,.437+k,s*1.396],.052,g);
      if(i%2===0)box(cream,a,.462+h,s*1.396,.098,.745,.098,g);
      if(i%4===0||i===23){
        const t=i===23?b:a;
        box(stone,t,.512+arch(t),s*1.396,.166,.88,.166,g);
        ball(cream,t,1.014+arch(t),s*1.396,.111,.127,.111,g);
      }
    }
  }
  const ducks=group(0,.115,2.12,g);
  for(let i=0;i<3;i++){
    const u=i*.589,v=i===1?.38:0,f=i?.689:1;
    ball(cream,u,.127*f,v,.256*f,.148*f,.151*f,ducks);
    ball(i?gold:iron,u-.161*f,.297*f,v,.114*f,.119*f,.113*f,ducks);
    box(0xfc882f,u-.288*f,.288*f,v,.126*f,.046*f,.087*f,ducks);
    for(const s of [-1,1])ball(0x202324,u-.199*f,.329*f,v+s*.099*f,.018,.018,.018,ducks);
  }
  return ducks;
}

const wheelX=15.64,wheelZ=2.57,radius=4.65,hub=6.73;
const carouselX=7.42,carouselZ=-4;
const seatY=-1.39,seatZ=-.305;

function cabin(kit,car,color){
  const {box,ball}=kit;
  // Keep the footwell open between the bench and the low front panel.
  box(color,0,-1.695,0,1.39,.09,1.34,car);
  box(0xb57b4a,0,-1.637,0,1.26,.03,1.19,car);
  box(color,0,-.12,0,1.48,.16,1.46,car);
  box(cream,0,-.216,0,1.42,.04,1.4,car);
  for(const s of [-1,1]){
    box(color,0,-1.48,s*.636,1.39,.35,.068,car);
    box(color,s*.66,-1.48,0,.07,.35,1.204,car);
    box(cream,0,-1.29,s*.636,1.41,.043,.09,car);
    box(cream,s*.66,-1.29,0,.09,.043,1.182,car);
    box(gold,0,-1.055,s*.606,1.22,.046,.05,car);
    box(gold,s*.635,-1.055,0,.05,.046,1.16,car);
    for(const end of [-1,1])box(cream,s*.635,-.759,end*.606,.074,1.09,.074,car);
    ball(bulbs,0,-.123,s*.734,.083,.063,.047,car);
    box(iron,s*.43,-1.54,seatZ,.073,.18,.3,car);
  }
  box(iron,0,seatY-.079,seatZ,1.12,.066,.42,car);
  box(0x227775,0,seatY-.03,seatZ,1.1,.06,.415,car);
  box(0x24605d,0,seatY+.193,-.544,1.1,.41,.073,car);
  box(0x62b9a2,0,seatY+.41,-.544,1.115,.047,.081,car);
}

function wheelService(avatar,rotor,cars,spacing,front){
  const {body}=avatar,p=body.position;
  const [cx,,cz]=site(wheelX,wheelZ);
  const speed=2*PI/32;
  let trip,outside=false;
  function reset(){
    if(!trip)return;
    trip=null;
    front.visible=true;
    p.set(cx,.12,cz-2.87);
    body.rotation.y=0;
    body.visible=true;
    avatar.reset();
  }
  function update(dt,reduced){
    // Wait for the next cabin at the platform. Only explicit boarding moves
    // a reduced-motion visitor to the stationary summit view.
    if(reduced&&trip&&trip.angle<0){rotor.rotation.z=PI;trip.angle=PI}
    if(!reduced)rotor.rotation.z=(rotor.rotation.z+dt*speed)%(2*PI);
    for(const car of cars)car.rotation.z=-rotor.rotation.z;
    if(!trip)return;
    if(!reduced)trip.angle+=dt*speed;
    if(trip.angle>=2*PI-1e-8)return reset();
    if(trip.angle<0)return;
    p.set(cx+radius*sin(trip.angle),.12+hub-radius*cos(trip.angle)+seatY,cz+seatZ);
    body.rotation.y=0;
    avatar.pose(0,true);
  }
  return {reset,update,
    get active(){return !!trip},
    action(){
      if(trip)return trip.angle<0?'取消候车':'下摩天轮';
      return abs(p.x-cx)<1.95&&p.z<cz&&cz-p.z<4.1&&p.y<.6?'乘坐摩天轮':'';
    },
    interact(reduced){
      if(trip){reset();return PI}
      outside=false;
      const phase=rotor.rotation.z;
      trip={angle:phase-Math.ceil(phase/spacing)*spacing};
      update(0,reduced);
      return PI;
    },
    hint(){
      if(!trip)return '';
      if(trip.angle<0)return '等候座舱 · '+Math.ceil(-trip.angle/speed)+' 秒';
      return outside?'摩天轮 · C 回到座舱':'摩天轮 · 拖动环顾 · C 切换视角';
    },
    switchView(){outside=!outside},
    frame(camera){
      if(!trip||trip.angle<0)return;
      // The near hoop crosses the window at eye level twice a revolution.
      front.visible=body.visible=outside;
      if(outside){
        camera.position.set(cx-3.6,p.y+3.2,cz-6.4);
        camera.lookAt(p.x,p.y+.52,p.z);
      }else{
        camera.position.copy(p);
        camera.position.y+=.66;
      }
    }
  };
}

function rides(kit,g,avatar){
  const {box,cyl,ball,group,rod,cone}=kit;
  const frame=group(wheelX,.12,wheelZ,g);
  const rotor=group(0,hub,0,frame),cars=[];
  const front=group(0,0,0,rotor);
  const count=10,spacing=2*PI/count;
  const rim=(a,d)=>[radius*cos(a),radius*sin(a),d];
  for(const s of [-1,1]){
    for(const k of [-1,1])rod(iron,[k*2.52,0,s*1.32],[0,hub,s*1.22],.124,frame);
    const hoop=s>0?front:rotor;
    for(let j=0;j<count*3;j++){
      const a=j*spacing/3-PI/2,p=rim(a,s*.87);
      rod(cream,p,rim(a+spacing/3,s*.87),.071,hoop);
      if(j%3===0)rod(gold,[0,0,s*.87],p,.049,hoop);
      ball(bulbs,p[0],p[1],s*.965,.063,.063,.063,hoop);
    }
    ball(red,0,hub,s*1.32,.43,.43,.113,frame);
    ball(gold,0,hub,s*1.44,.26,.26,.057,frame);
  }
  rod(iron,[0,hub,-1.34],[0,hub,1.34],.19,frame);
  // Suspended cabins stay vertical. Open windows give the rider a clear view.
  for(let i=0;i<count;i++){
    const a=i*spacing-PI/2,car=group(...rim(a,0),rotor);
    cars.push(car);
    cabin(kit,car,paint[i%4]);
  }
  const wheel=wheelService(avatar,rotor,cars,spacing,front);
  box(iron,0,.1,-1.15,3.51,.2,.8,frame);
  box(cream,0,.22,-1.15,3.55,.056,.82,frame);
  for(const side of [-1,1]){
    box(iron,side*1.64,.72,-1.27,.102,1.07,.102,frame);
    ball(bulbs,side*1.64,1.31,-1.27,.12,.12,.12,frame);
    rod(gold,[side*1.64,.96,-1.27],[side*.74,.96,-1.27],.048,frame);
  }
  const turn=group(carouselX,.12,carouselZ,g),horses=[];
  cyl(red,0,.121,0,2.04,.24,2.04,turn);
  cyl(cream,0,.256,0,1.99,.061,1.99,turn);
  cyl(iron,0,1.37,0,.398,2.33,.398,turn);
  cone(red,0,2.984,0,2.26,1.14,2.26,turn);
  ball(gold,0,3.62,0,.159,.178,.159,turn);
  for(let i=0;i<16;i++){
    const a=i*PI/8;
    const panel=box(i%2?cream:red,2.077*sin(a),2.387,2.077*cos(a),.848,.297,.082,turn);
    panel.rotation.y=a;
    rod(gold,[0,3.58,0],[2.19*sin(a),2.486,2.19*cos(a)],.036,turn);
    ball(bulbs,2.129*sin(a),2.39,2.129*cos(a),.074,.074,.074,turn);
    if(i%2)continue;
    const u=1.46*sin(a),v=1.46*cos(a),horse=group(u,1,v,turn);
    horse.rotation.y=a;horses.push(horse);
    cyl(gold,u,1.349,v,.036,2.16,.036,turn);
    const coat=i%4?0xf6dfb1:0xfff8ea;
    ball(coat,0,0,0,.376,.18,.142,horse);
    box(paint[i/2%4],0,.145,0,.272,.082,.297,horse);
    rod(coat,[.211,0,0],[.336,.31,0],.117,horse);
    ball(coat,.39,.318,0,.166,.105,.103,horse);
    cone(coat,.327,.464,0,.053,.155,.062,horse);
    rod(0x99552f,[-.28,.04,0],[-.443,-.188,0],.059,horse);
    for(const s of [-1,1]){
      ball(ink,.407,.352,s*.091,.022,.022,.022,horse);
      for(const k of [-1,1])rod(coat,[k*.211,0,s*.075],[k*.311,-.32,s*.088],.049,horse);
    }
  }
  return {rotor,cars,turn,wheel,advance(t){
    turn.rotation.y=t*.412;
    horses.forEach((horse,i)=>horse.position.y=1.041+.228*sin(t*2.17+i*PI));
  }};
}

// One level promenade on each side of the arched bridge. The bevel forms
// a continuous pale stone edge without laying strips over the walking surface.
function promenade({T},g){
  const west=new T.Shape();
  west.moveTo(-7.18,.08);
  west.quadraticCurveTo(-5.7,-.83,-3.42,-1.32);
  west.lineTo(-3.42,1.32);
  west.quadraticCurveTo(-5.1,1.39,-7.18,2.26);
  west.closePath();

  const east=new T.Shape();
  east.moveTo(3.42,-1.32);
  east.quadraticCurveTo(4.94,-1.34,4.94,carouselZ);
  east.absarc(carouselX,carouselZ,2.48,PI,2*PI,false);
  east.quadraticCurveTo(9.9,-3.32,11.7,-3.32);
  east.lineTo(22.16,-3.32);
  east.lineTo(22.16,-1.72);
  east.lineTo(19.83,-1.72);
  east.bezierCurveTo(17.45,-1.72,18.26,1.15,19.02,2.09);
  east.quadraticCurveTo(20.58,4.91,17.32,4.91);
  east.lineTo(13.65,4.91);
  east.bezierCurveTo(11.23,4.91,11.69,2.22,9.64,2.22);
  east.lineTo(7.82,2.22);
  east.quadraticCurveTo(5.77,2.22,5.77,4.36);
  east.lineTo(5.77,6.61);
  east.lineTo(4.03,6.61);
  east.lineTo(4.03,2.28);
  east.quadraticCurveTo(4.03,1.32,3.42,1.32);
  east.closePath();

  const geometry=new T.ExtrudeGeometry([west,east],{
    depth:.069,bevelSize:.112,bevelThickness:.009,bevelSegments:1,curveSegments:10
  });
  geometry.rotateX(PI/2);
  // Use local plan coordinates for continuous joints, even at the south fork.
  const {position,uv}=geometry.attributes;
  const colors=new T.BufferAttribute(new Float32Array(position.count*3),3);
  const paving=new T.Color(0xeccb9f),edge=new T.Color(0xffefcd);
  for(const {start,count,materialIndex} of geometry.groups){
    const tint=materialIndex===0?paving:edge;
    for(let i=start;i<start+count;i++){
      colors.setXYZ(i,tint.r,tint.g,tint.b);
      uv.setXY(i,position.getX(i)/3.2,position.getZ(i)/3.2);
    }
  }
  geometry.clearGroups();
  geometry.setAttribute('color',colors);
  const path=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,map:flagstone(T,232)}));
  path.name='中山公园园路';
  path.position.y=.087;
  path.receiveShadow=true;
  g.add(path);
}

export function zhongshan(kit,walls,avatar){
  const {group,box,cyl,ball,rock,tree}=kit;
  const g=group(x,0,z);
  const ducks=lake(kit,g),fun=rides(kit,g,avatar);
  function solid(u,v,w,d,h){walls.push([x+u,z+v,w/2,d/2,h])}
  promenade(kit,g);
  for(const [u,v,s] of [[-4.55,-2.734,1.19],[-4.95,4.84,1.04],[1.84,-5.28,1.34],[4.52,-4.96,1.12],[12.53,-5.23,1.19],[16.44,-5.11,1.46],[19.36,-4.9,1.24],[20.15,.36,1.42],[20,4.75,1.17],[-.8,5.38,.79]]){
    tree(x+u,z+v,s,false,.07);
    solid(u,v,.21,.21,1.9);
    for(let j=-1;j<=1;j++)rock(0x549249,u+j*.38,.29,v+.16,.383,.32,.48,g);
  }
  for(const s of [-1,1]){
    const u=-5.865,v=.726+s*1.77;
    solid(u,v,.48,.52,3.51);
    box(0xc69d73,u,1.703,v,.48,3.23,.52,g);
    for(const h of [.29,2.58,3.286])box(cream,u,h,v,.642,.182,.674,g);
    ball(bulbs,u,3.59,v,.199,.226,.199,g);
    for(let j=0;j<5;j++){
      const d=v+s*(.483+j*.385);
      box(iron,u,.737,d,.064,1.37,.062,g);
      if(j%2===0)ball(gold,u,1.459,d,.068,.095,.068,g);
    }
    box(iron,u,1.245,v+s*1.15,.095,.084,1.837,g);
    solid(u,v+s*1.15,.12,1.83,1.44);
    const post=4.9+s*1.25;
    box(0xd9b48a,post,.883,5.449,.363,1.64,.363,g);
    ball(bulbs,post,1.851,5.449,.168,.168,.168,g);
    solid(post,5.449,.365,.365,1.97);
  }
  box(cream,-5.865,2.956,.726,.465,.808,3.44,g);
  box(iron,-5.865,3.392,.726,.642,.111,3.49,g);
  label(kit,g,'中山公园',-6.12,2.956,.726,2.967,'#155649','#ffebaf',117).rotation.y=-PI/2;
  for(const [u,v] of [[-2.4,-3.846],[1.6,4.422],[8.66,4.42],[16.27,-4.448]]){
    const s=v>0?-1:1;
    for(let i=0;i<3;i++)box(0xb96331,u,.53,v+i*s*.146,1.881,.082,.135,g);
    for(let i=0;i<2;i++)box(0xcb7c42,u,.804+i*.179,v-s*.063,1.88,.139,.069,g);
    for(const k of [-1,1])box(iron,u+k*.68,.331,v+.14*s,.095,.489,.422,g);
    solid(u,v+s*.13,1.89,.459,1.061);
  }
  neighbour(kit,group(0,.091,0,g),1.82,4.25,PI,0x994373,true,true);
  neighbour(kit,group(0,.091,0,g),8.28,4.27,PI,0x4472af,true);
  for(const [u,v] of [[-4.19,2.38],[4.31,-2.74],[11.87,1.32],[18.77,-.14]]){
    cyl(iron,u,1.32,v,.047,2.51,.047,g);
    ball(bulbs,u,2.64,v,.176,.207,.176,g);
    solid(u,v,.097,.097,2.84);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      rock(0x46823f,u+.37*cos(a),.21,v+.37*sin(a),.188,.171,.191,g);
      ball(i%2?0xf297a4:gold,u+.37*cos(a),.371,v+.37*sin(a),.079,.09,.082,g);
    }
  }
  // Bedding plants between the promenade and the southern pavement.
  for(const [a,b] of [[-4.1,-1.71],[7.1,11.15],[13.18,18.46]]){
    const n=Math.ceil((b-a)/.42);
    for(let i=0;i<=n;i++){
      const u=a+(b-a)*i/n;
      rock(i%2?0x65973c:0x55863a,u,.231,5.664,.313,.254,.305,g);
      for(const s of [-1,1])ball(i%3?0xff827d:gold,u+s*.104,.461,5.671+s*.077,.083,.072,.083,g);
    }
    solid((a+b)/2,5.66,b-a,.417,.541);
  }
  solid(wheelX,wheelZ,7.46,3.16,hub+radius+.15);
  return {site,fun,clear(a,b){
    const u=a-x,v=b-z;
    if(abs(u)>21.4||abs(v)>6.7)return true;
    if(abs(u)<3.76&&abs(v)<1.64)return abs(v)<1.16;
    return (u/3.65)**2+(v/4.11)**2>1&&hypot(u-carouselX,v-carouselZ)>2.37;
  },grade(a,b,base){
    return abs(b-z)<1.45&&abs(a-x)<3.6?arch(a-x):base;
  },animate(t){
    fun.advance(t);
    ducks.position.x=.83*cos(t*.48)-.53;
    ducks.position.z=2.12+.187*sin(t*.79);
    ducks.rotation.y=.26*sin(t*.54);
  }};
}
