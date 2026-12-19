import {cream,red,white,steel,wood,gold,tau} from './palette.js';
import {twinProp} from './twin-prop.js';

const {abs,cos,sin,hypot,PI}=Math;
const harbour=-24,centre=0,channel=41,half=1.5;
// The causeway fills the wedge between its curved edge and the last board.
export const cityLanding={x:harbour,width:2.8,boards:12};
cityLanding.z=channel-half-cityLanding.boards*.2+.002;

// Project the elliptical hull onto the two axes of the ferry. Use the
// same clearance whether the ferry or the speedboat moves first.
export function ferryConflict(x,z,yaw,left=harbour,right=centre){
  const dx=4.35+hypot(2.15*sin(yaw),cos(yaw));
  const dz=1.54+hypot(2.15*cos(yaw),sin(yaw));
  return abs(z-channel)<dz&&x>left-dx&&x<right+dx;
}

function pier(s,x,side){
  const {box,cyl,lamp,group}=s;
  const z=channel+side*half;

  const city=side<0;
  // Stop under the raised stone coping at z=44.9, before the flat island.
  for(let i=0;i<(city?cityLanding.boards:12);i++){
    box(i%3?wood:0xad6337,x,-.095,z+side*(i+.5)*.2,city?cityLanding.width:2.8,.19,.196);
  }
  for(const k of [-1,1]){
    const u=x+k*1.32;
    const middle=city?1.22:1.2;
    for(const d of [.17,middle,2*middle-.17]){
      cyl(wood,u,-.17,z+side*d,.104,1.74,.104);
      cyl(cream,u,.72,z+side*d,.117,.12,.117);
    }
    box(wood,u,.58,z+side*middle,.09,.09,2*middle-.25);
    lamp(u,z+side*.88);
  }
  const gate=group(x,0,z);
  for(const y of [.37,.74])box(red,0,y,0,2.62,.07,.065,gate);
  return gate;
}

function vessel({group,box,cyl,ball,part}){
  const v=group(harbour,0,channel);
  v.name='Island ferry';
  box(red,0,-.38,0,6.4,.62,2.94,v);
  box(wood,0,-.06,0,6.44,.12,3,v);
  box(white,0,1.93,0,6.55,.17,3,v);
  box(red,0,2.04,0,6.56,.06,3.01,v);
  const gates=[];
  for(const k of [-1,1]){
    cyl(red,k*3.16,-.38,0,1.08,.62,1.47,v);
    cyl(white,k*3.16,-.084,0,1.1,.14,1.48,v);
    cyl(white,k*2.55,2.32,0,.68,.52,.68,v);
    cyl(steel,k*2.55,2.87,0,.73,.6,.73,v);
    cyl(white,k*2.55,3.21,0,.82,.12,.82,v);
    cyl(steel,k*2.55,3.54,0,.032,.63,.032,v);
    for(let i=0;i<10;i++){
      const a=i*tau/10;
      cyl(cream,k*2.55+.73*sin(a),2.87,.73*cos(a),.031,.6,.031,v);
      const b=(i-4.5)*PI/10;
      cyl(white,k*(3.14+cos(b)),.33,1.37*sin(b),.033,.72,.033,v);
      box(white,k*(3.14+cos(b)),.7,1.37*sin(b),.38,.06,.075,v).rotation.y=b-k*PI/2;
    }
    box(white,k*3.12,.92,0,.1,1.84,2.88,v);
    box(steel,k*3.18,1.19,0,.04,.75,2.39,v);
    const gate=group(0,0,k*1.45,v);
    gates.push(gate);
    for(const y of [.34,.7])box(white,0,y,0,1.86,.056,.07,gate);
    for(let i=-4;i<=4;i++){
      const x=i*.76;
      cyl(white,x,2.43,k*1.36,.029,.78,.029,v);
      if(i)box(white,Math.sign(i)*(.34+abs(i)*.69),.92,k*1.43,.085,1.84,.1,v);
    }
    for(const y of [2.38,2.8])box(white,0,y,k*1.36,6.14,.05,.05,v);
    for(const j of [-1,1]){
      box(white,j*2,.34,k*1.43,2.11,.68,.1,v);
      box(red,j*1.99,.39,k*1.11,1.74,.14,.43,v);
      box(red,j*1.99,.63,k*1.3,1.74,.54,.1,v);
      part('letter',red,j*2.56,.58,k*1.51,.29,.29,.29,v);
      box(gold,j*1.8,1.81,k*.77,1.65,.045,.12,v);
    }
  }
  cyl(steel,0,2.99,0,.042,1.92,.042,v);
  box(white,.48,3.59,0,.93,.5,.03,v);
  for(const x of [.14,.82])box(red,x,3.59,0,.23,.51,.04,v);
  ball(red,.48,3.59,0,.117,.146,.035,v);
  return {v,gates};
}

export function ferryRoute(s){
  const {v,gates}=vessel(s);
  const docks=[pier(s,harbour,-1),pier(s,centre,1)];
  let berth=0,remaining=8;
  const eta=[0,20];
  for(const [i,x] of [harbour,centre].entries()){
    s.paths.push((u,z)=>{
      const d=(z-channel)*(i?1:-1)-half;
      if(abs(u-x)>1.17||d<0||d>3.6)return null;
      return d>.43||berth===i&&abs(u-x)<.74?0:null;
    });
  }
  // The two piers own their exact seam. Moving feet stay in deck space
  // until they cross that seam through an open gate.
  function aboard({x,z}){
    return abs(z-channel)<half&&abs(x-v.position.x)<3.2;
  }
  function deck(x,z){
    const u=abs(x-v.position.x),d=z-channel;
    if(u>2.82||abs(d)>=half)return null;
    if(u<.74&&(abs(d)<1.18||berth===(d<0?0:1)))return 0;
    return abs(d)<.66?0:null;
  }
  s.paths.push(deck);
  let delay=0,last=0,waiting=false;
  function update(time,p,boat){
    if(time<last)delay=0;
    const t=time-delay;
    const outbound=t%40<20,phase=t%20;
    const u=(1-cos(PI*Math.max(0,phase-8)/12))/2;
    const x=outbound?harbour+24*u:centre-24*u;
    waiting=!!boat&&x!==v.position.x&&ferryConflict(boat.position.x,boat.position.z,boat.rotation.y,x,x);
    if(waiting)delay+=time-last;
    last=time;
    if(waiting)return;
    if(p&&berth!==-1&&phase>=8&&abs(p.x-v.position.x)<1.2){
      const side=berth?1:-1;
      const d=(p.z-channel)*side;
      if(d>=half&&d<half+.44)p.z=channel+side*(half+.44);
    }
    if(p&&aboard(p)){
      p.x+=x-v.position.x;
      if(phase>=8)p.z=channel+Math.max(-1.16,Math.min(1.16,p.z-channel));
    }
    v.position.x=x;
    berth=phase<8?Number(!outbound):-1;
    remaining=Math.ceil(phase<8?8-phase:20-phase);
    for(let i=0;i<2;i++){
      gates[i].visible=docks[i].visible=berth!==i;
      eta[i]=Math.ceil((40+20*i-t%40)%40);
    }
  }
  update(0);
  function hint(p){
    if(waiting&&aboard(p))return 'On the ferry · Waiting for boat to pass';
    if(aboard(p))return 'On the ferry · '+(berth<0?'Arriving in '+remaining+' s':(berth?'Centre Island':'City pier')+' · Walk ashore');
    for(const [i,x] of [harbour,centre].entries()){
      if(waiting&&abs(p.x-x)<1.3&&abs(p.z-channel)<4.6)return 'Ferry waiting for boat to pass';
      if(abs(p.x-x)<1.3&&(p.z-channel)*(i?1:-1)>=half&&abs(p.z-channel)<4.6)return berth===i?'Walk aboard · Departs in '+remaining+' s':'Ferry arrives in '+eta[i]+' s';
    }
    return '';
  }
  // Store a seat in vessel coordinates so standing up always leads to
  // the aisle, even when the ferry has changed berths.
  function seat(p){
    if(!aboard(p)||p.y!==0)return null;
    const x=p.x-v.position.x,z=p.z-channel;
    if(abs(x)<1.1||abs(x)>2.82||abs(z)>.66)return null;
    const u=Math.sign(x)*Math.min(2.53,Math.max(1.45,abs(x)));
    const side=z<0?-1:1;
    return {
      yaw:side<0?PI:0,
      sit(){p.set(v.position.x+u,.46,channel+side*.99)},
      stand(){p.set(v.position.x+u,0,channel+side*.24)}
    };
  }
  return {v,update,aboard,hint,seat,destinations:{
    'City ferry pier':[-24,37.6,PI],'Island ferry pier':[0,44.7,0],
    Lighthouse:[4,59,0],'Island airstrip':[3,66,-PI/2],'Airstrip return':[0,63.36,-2.29]
  }};
}

export function centreIsland(s){
  const {island,box,cyl,cone,rock,block,tree,lamp,paths,floor,rod}=s;
  island(0,53,8);
  for(const k of [-1,1]){
    box(0x91b743,k*3.98,.018,53,5.52,.04,12.72);
    for(const z of [48,57])lamp(k*1.38,z);
    for(const z of [48.8,52,56.2]){
      if(k===1&&z>54)continue;
      tree(k*5.45,z,1.16);
      block(k*5.45,z,.4,.4);
      for(let i=0;i<9;i++){
        const x=k*(4.8+.58*cos(i*2.4)),b=z+.63*sin(i*2.4);
        rock(0x528637,x,.19,b,.37,.28,.36);
        rock([0xff7178,cream,0xffcc36][i%3],x,.44,b,.14,.16,.14);
      }
    }
    block(k*3,53,.63,2.28);
    s.seats.push({label:'Sit on Centre Island',eye:[k*3,1.09,53],yaw:k*PI/2,pitch:.04});
    for(const z of [52.23,53.77])box(steel,k*3,.24,z,.47,.46,.1);
    for(let i=-1;i<=1;i++){
      box(wood,k*3+i*.19,.46,53,.17,.08,2.24);
      box(wood,k*3.28,.8+i*.17,53,.08,.145,2.24);
    }
  }
  for(const [r,y,c] of [[3.6,.046,cream],[3.45,.052,0xd3aa86],[3.39,.059,0xf1d4ad],[1.48,.064,wood],[1.4,.069,cream]])
    cyl(c,0,y/2,53,r,y,r);
  // Stone courses and lantern gallery.
  const x=4,z=56.6;
  block(x,z,2.51,2.51);
  cyl(0xc9b49a,x,.18,z,1.45,.36,1.45);
  for(let j=0;j<10;j++){
    const r=1.22-j*.045;
    cyl(j%2?0xffefd4:0xf6e0c2,x,.6+j*.5,z,r,.506,r);
    if(j===4||j===7)for(let i=0;i<6;i++){
      const a=i*PI/3;
      box(steel,x+r*sin(a),.6+j*.5,z+r*cos(a),.27,.47,.084).rotation.y=a;
      box(gold,x+(r+.05)*sin(a),.6+j*.5,z+(r+.05)*cos(a),.16,.36,.029).rotation.y=a;
    }
  }
  box(steel,x,.98,z+1.15,.85,1.84,.12);
  box(red,x,.93,z+1.23,.68,1.72,.08);
  cyl(steel,x,5.43,z,1.19,.19,1.19);
  cyl(gold,x,6.16,z,.68,1.29,.68);
  for(let i=0;i<16;i++){
    const a=i*tau/16;
    cyl(steel,x+1.1*sin(a),5.88,z+1.1*cos(a),.031,.74,.031);
    box(steel,x+1.1*sin(a),6.25,z+1.1*cos(a),.45,.061,.061).rotation.y=a;
    if(i%2===0)cyl(red,x+.68*sin(a),6.16,z+.68*cos(a),.048,1.29,.048);
  }
  cone(red,x,7.19,z,.98,.86,.98);
  cyl(gold,x,7.72,z,.09,.27,.09);

  // Separate trestle and circular apron beyond the south shore.
  floor(0,62,1.85,4);
  // The opposite shore ends at 61. The coping covers the first board
  // without overlapping the terrain or the airstrip at deck height.
  const start=61.1,span=64-start,step=span/12;
  for(let i=0;i<12;i++)box(wood,0,-.08,start+(i+.5)*step,2.32,.16,step-.006);
  for(const k of [-1,1]){
    for(let j=0;j<=3;j++)cyl(cream,k*1.1,-.12,start+j*span/3,.077,1.62,.077);
    box(wood,k*1.1,.59,start+span/2,.09,.09,span);
  }
  floor(-2,66,20,4);
  paths.push((a,b)=>hypot(a-8,b-66)<3.54?0:null);
  box(cream,-2,-.24,66,20.08,.43,4.34);
  box(steel,-2,-.07,66,20,.14,4);
  cyl(cream,8,-.25,66,3.89,.44,3.89);
  cyl(0xffc137,8,-.079,66,3.71,.145,3.71);
  cyl(steel,8,-.063,66,3.6,.14,3.6);
  for(let j=-11;j<=5;j+=2){
    cyl(steel,j,-.69,66,.28,.65,.28);
    if(j>-10)box(white,j,.012,66,1.12,.019,.093);
    for(const k of [-1,1]){
      if(k<0&&abs(j)<2)continue;
      cyl(red,j,.085,66+k*2,.099,.17,.099);
      cyl(gold,j,.23,66+k*2,.075,.12,.075);
    }
  }
  for(let i=-2;i<=2;i++)box(white,-11,.012,66+i*.57,1.24,.018,.29);
  cyl(steel,9.5,1.29,62.68,.05,2.58,.05);
  for(let i=0;i<6;i++){
    const tip=j=>[9.5+j*.24,2.58-j*.047,62.68];
    rod(i%2?cream:red,tip(i),tip(i+1),.22-.023*i);
  }
  return islandTour(s);
}

// The strip runs east-west. Join the apron to the same heading on both
// ends of the tour so repeated flights never snap around at touchdown.
function islandTour(s){
  const {T,group,animate,scene}=s;
  const beacon=flightBeacon(s,3,.042,66,'Centre Island');
  const plane=group(),exterior=twinProp(s,0,0,0,0,.91,plane,true);
  return islandFlight({T,animate,scene,plane,exterior,beacon});
}

export function flightBeacon({T,group,box,animate,scene},x,y,z,name,pulse=scene.userData.lake.clock){
  const beacon=group(x,y,z);
  beacon.name=name+' flight beacon';
  const light=new T.ShaderMaterial({
    uniforms:{pulse},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;
      uniform float pulse;
      void main(){
        float fade=pow(1.-st.y,1.65);
        float band=1.-smoothstep(.0,.045,abs(st.y-fract(pulse*.62)));
        vec3 tint=mix(vec3(1.,.009,.29),vec3(1.,.2,.67),st.y+band*.34);
        gl_FragColor=vec4(tint,fade*(.38+.075*sin(pulse*4.)+.44*band));
        #include <colorspace_fragment>
      }`
  });
  light.forceSinglePass=true;
  const column=new T.Mesh(new T.CylinderGeometry(1.2,1.2,2.48,32,1,true),light);
  column.position.y=1.24;
  beacon.add(column);
  const ring=new T.Mesh(new T.RingGeometry(1.1,1.22,40),new T.MeshBasicMaterial({color:0xff4fbd,side:T.DoubleSide}));
  ring.rotation.x=-PI/2;
  beacon.add(ring);
  const marker=group(0,2.23,0,beacon);
  for(const k of [-1,1]){
    box('!#ff5da9',k*.156,0,0,.442,.115,.115,marker).rotation.z=k*.72;
    box('!#fff1fd',k*.156,.15,0,.442,.07,.07,marker).rotation.z=k*.72;
  }
  animate.push(()=>{
    const waterTime=pulse.value;
    marker.position.y=2.21+.14*sin(waterTime*3.4);
    marker.rotation.y=waterTime*.93;
  });
  return beacon;
}

function islandFlight({T,animate,scene,plane,exterior,beacon}){
  plane.name='Centre Island sightseeing flight';
  const {props,gear}=exterior.userData;
  Object.assign(plane.userData,{exterior,gear,eye:[0,1.275,.061]});
  const path=new T.CatmullRomCurve3([
    [8,.01,66],[3,.01,66],[-3,.01,66],[-8,.39,66],[-15,3.3,66],
    [-36,13,57],[-49,17,28],[-47,20,-13],[-27,25,-42],
    [8,29,-47],[38,25,-32],[50,20,1],[45,15,38],[35,9,60],
    [25,4.2,66],[21,3,66],[15,1.24,66],[11,.15,66],[10,.01,66],[8,.01,66]
  ].map(v=>new T.Vector3(...v)));
  path.arcLengthDivisions=1600;
  const length=path.getLength(),speed=8,roll=1.65;
  const duration=length/speed+roll,cycle=duration+8;
  const tangent=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
  const shade=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({
    color:0x352435,transparent:true,opacity:.25,depthWrite:false
  }));
  shade.rotation.x=-PI/2;
  shade.scale.set(1.46,.59,1);
  scene.add(shade);
  let last=0,start=0;
  function update(t){
    last=t;
    const u=Math.max(0,(t-start)%cycle-8);
    const d=u<roll?speed*u*u/(2*roll):u>duration-roll?
      length-speed*(duration-u)**2/(2*roll):speed*(u-roll/2);
    const f=Math.min(1,d/length);
    path.getPointAt(f,plane.position);
    plane.position.y=Math.max(.01,plane.position.y);
    path.getTangentAt(f,tangent);
    path.getTangentAt(Math.max(0,f-.012),a);
    path.getTangentAt(Math.min(1,f+.012),b);
    const bank=T.MathUtils.clamp((a.z*b.x-a.x*b.z)*.95,-.42,.42);
    const lift=T.MathUtils.smoothstep(plane.position.y,.01,.7);
    plane.rotation.set(-Math.asin(tangent.y)*lift,Math.atan2(tangent.x,tangent.z),bank*lift,'YXZ');
    gear.visible=plane.position.y<3;
    props.forEach((rotor,i)=>rotor.rotation.z=(i?1:-1)*t*28);
    shade.visible=lift<1;
    shade.material.opacity=.27*(1-lift);
    shade.position.set(plane.position.x,.029,plane.position.z);
  }
  update(0);
  animate.push(update);
  function occupied(x,z){
    if(plane.position.y>1.4)return false;
    const dx=x-plane.position.x,dz=z-plane.position.z;
    return abs(dx)<2.17&&abs(dz)<.65||abs(dx)<.69&&abs(dz)<2.91;
  }
  return {plane,beacon,cycle,occupied,depart(){start=last-6;update(last)}};
}
