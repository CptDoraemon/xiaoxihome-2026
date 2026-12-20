import {angle,length,local,summit,world} from './lift-route.js';
import {elevation} from './ring.js';
import {label} from './shop-sign.js';

const {PI,sin,cos}=Math;
const steel=0x294856,cream=0xfce4ac,wood=0x995737,red=0xc1472c,green=0x196260;
const radius=1.14,ride=55,turn=6,period=2*(ride+turn);
const wheels=[[0,2.56],[2.43,2.59],[10,8.6],[25,14.65],[33,15.4],[47.9,17.84],[length,summit+2.56]];
const clamp=n=>Math.max(0,Math.min(1,n));

function rope(d){
  let i=1;
  while(i<wheels.length-1&&d>wheels[i][0])i++;
  const [a,y]=wheels[i-1],[b,h]=wheels[i],t=clamp((d-a)/(b-a));
  return y+(h-y)*t-.008*(b-a)**2*t*(1-t);
}

function line(kit,p,walls){
  const {box,cyl,rod}=kit;
  for(let i=1;i<wheels.length;i++){
    const start=wheels[i-1][0],end=wheels[i][0];
    const n=Math.ceil(end-start);
    for(let j=0;j<n;j++){
      const a=start+(end-start)*j/n,b=start+(end-start)*(j+1)/n;
      for(const x of [-radius,radius])rod(steel,[x,rope(a),a],[x,rope(b),b],.032,p);
    }
    if(i===1||i===wheels.length-1)continue;
    const at=world(0,end),base=elevation(...at);
    const h=rope(end);
    walls.push([...at,.212,.212,h]);
    function wheel(x,z){
      cyl(steel,x,h-.116,z,.12,.093,.12,p).rotation.z=PI/2;
    }
    // The crosshead carries both sheave sets above the hanger clamps.
    cyl(steel,0,(base+h)/2,end,.134,h-base+.56,.216,p);
    box(0xada595,0,base+.15,end,.61,.68,.61,p);
    box(green,0,h+.31,end,2.87,.16,.226,p);
    for(const s of [-1,1]){
      rod(steel,[0,h-.66,end],[s*.85,h+.26,end],.068,p);
      for(const z of [end-.18,end+.18])wheel(s*radius,z);
      box(cream,s*radius,h+.159,end,.124,.21,.58,p);
    }
  }
}

function terminal(kit,p,upper){
  const {box,group,cyl,rod}=kit;
  const g=group(0,upper?summit:0,upper?length:0,p);
  g.rotation.y=upper?PI:0;
  const tone=upper?green:red;
  box(0x706e65,0,-.25,.66,5.48,.61,3.34,g);
  for(let j=0;j<14;j++)box(j%2?0xcea478:0xd8b281,0,.086,-.9+j*.238,5.48,.062,.232,g);
  box(steel,0,1.46,0,.34,2.9,.38,g);
  cyl(steel,0,2.56,0,radius,.114,radius,g);
  cyl(cream,0,2.48,0,radius-.1,.071,radius-.1,g);
  for(const s of [-1,1]){
    box(steel,2.58*s,1.57,1.93,.144,3.08,.144,g);
    box(cream,s*1.12,.125,1.31,1.19,.017,.074,g);
    for(let i=0;i<5;i++)box(cream,s*1.86,.126,-.616+i*.32,.088,.021,.204,g);
    for(let j=0;j<4;j++){
      const t=j*PI/8,u=t+PI/8;
      rod(cream,[s*radius*cos(t),2.58,-radius*sin(t)],[s*radius*cos(u),2.58,-radius*sin(u)],.032,g);
    }
    box('!#fff3bf',s*1.59,2.934,.098,1.4,.042,.159,g);
  }
  const center=upper?.42:.04,trim=upper?.76:0;
  box(steel,0,3.028,center,5.79,.144,4.32-trim,g);
  box(tone,0,3.205,center,5.94,.25,4.49-trim,g);
  for(let i=-8;i<=8;i++)box(wood,i*.341,3.349,center,.058,.046,4.41-trim,g);
  for(const side of upper?[1]:[-1,1]){
    const sign=group(0,3.21,.04+side*2.26,g);
    sign.rotation.y=side===1?0:PI;
    label(kit,sign,upper?'磨山索道 · 主峰站':'磨山索道 · 二桥南口',0,0,.013,3.44,'#19474a','#ffedba',144);
  }
  if(!upper){
    // Covered waiting area opens onto the walk from the bus stop.
    for(let i=0;i<7;i++){
      box(i%2?0xc9b494:0xd7c2a2,-3.46,.009,-1.68+i*.603,1.41,.099,.592,g);
    }
    for(const side of [-1,1]){
      const z=side*2.72;
      box(wood,-3.31,.19,z,1.82,.44,.66,g);
      for(let j=0;j<5;j++){
        const u=-4+j*.34;
        kit.rock(j%2?0x57994f:0x34765a,u,.51,z,.315,.293,.326,g);
        kit.ball(j%2?0xffce64:0xec826a,u,.74,z,.114,.105,.114,g);
      }
    }
  }else{
    box(0xd9c6a8,-.78,17-summit-.08,-3.15,2.16,.32,1.34,g);
    for(let i=0;i<13;i++){
      const h=(17-summit)*(i+1)/13;
      box(i%2?0xd9c6a8:0xb6a58b,-.78,h-.097,-1.01-(i+.5)*1.47/13,2.16,.356,.113,g);
    }
  }
}

function chair(kit,p,i){
  const {group,box,rod}=kit;
  const g=group(0,0,0,p),bar=group(0,-1.65,-.167,g);
  const paint=i%2?green:red;
  // Origin at the cable clamp. The passenger faces local +Z.
  box(steel,0,-.003,0,.107,.1,.184,g);
  rod(steel,[0,0,0],[0,-.38,-.317],.038,g);
  for(const s of [-1,1]){
    rod(steel,[0,-.38,-.317],[s*.639,-.61,-.317],.033,g);
    rod(steel,[s*.639,-.61,-.317],[s*.639,-2.054,-.193],.032,g);
    box(steel,s*.634,-1.824,.019,.046,.047,.415,g);
    box(paint,s*.306,-1.973,.008,.598,.099,.469,g);
    box(paint,s*.306,-1.739,-.218,.598,.374,.078,g);
    rod(cream,[s*.621,0,0],[s*.621,-.057,.462],.029,bar);
  }
  box(steel,0,-2.052,0,1.35,.074,.508,g);
  box(cream,0,-1.647,-.265,1.235,.048,.028,g);
  box(steel,0,-.057,.47,1.318,.068,.068,bar);
  return {g,bar};
}

export function chairlift(kit,avatar,walls){
  const {body}=avatar,pos=body.position;
  const focus=new kit.T.Vector3(),dir=new kit.T.Vector3();
  let firstPerson=false;
  const [x,z]=world(0,0),p=kit.group(x,0,z);
  p.name='磨山索道';
  p.rotation.y=angle;
  terminal(kit,p,false);terminal(kit,p,true);
  line(kit,p,walls);
  for(const d of [0,length])walls.push([...world(0,d),.163,.163,rope(d)]);
  const cars=Array.from({length:14},(_,i)=>chair(kit,p,i));
  const spacing=period/cars.length;
  let clock=0,trip=null;
  const lower=world(-2.14,.82),upper=world(-2.14,length-.82);
  const wrap=t=>(t%period+period)%period;

  function station(){
    if(pos.x<90||pos.z>49||pos.z< -9)return;
    const [u,d]=local(pos.x,pos.z);
    if(Math.abs(u)>2.91)return;
    if(d>=-1.05&&d<=2.4&&pos.y<1)return 0;
    if(d>=length-2.4&&d<=length+1.09&&Math.abs(pos.y-summit)<1)return 1;
  }
  function draw(car,time){
    const downhill=time>=ride+turn,dir=downhill?-1:1;
    const t=downhill?time-ride-turn:time;
    let u,d,heading=downhill?PI:0;
    if(t<=ride){
      // The terminal chain moves at about half of line speed.
      const f=t/ride,r=.09;
      const ramp=v=>v<r?v*.5+v*v/(4*r):v-r*.25;
      const q=(f<.5?ramp(f):1-r*.5-ramp(1-f))/(1-r*.5);
      d=length*(downhill?1-q:q);
      u=-dir*radius;
    }else{
      const a=PI*(t-ride)/turn;
      u=-dir*radius*cos(a);
      d=(downhill?0:length)+dir*radius*sin(a);
      heading+=a;
    }
    car.g.position.set(u,rope(d),d);
    car.g.rotation.y=heading;
    const open=clamp(1-Math.min(t,ride-t)/1.65);
    car.bar.rotation.x=-1.82*open;
  }
  function arrive(at){
    const [x,z]=at?upper:lower;
    pos.set(x,(at?summit:0)+.12,z);
    body.rotation.y=angle+(at?0:PI);
    firstPerson=false;
    avatar.reset();
    trip=null;
  }
  function update(dt,reduced){
    if(dt&&!reduced){
      clock=wrap(clock+dt);
      for(let i=0;i<cars.length;i++)draw(cars[i],wrap(clock+i*spacing));
    }
    if(!trip)return;
    trip.elapsed+=dt;
    if(reduced||trip.elapsed>=ride){arrive(1-trip.from);return}
    if(trip.elapsed<0)return;
    const g=cars[trip.id].g;
    const [x,z]=world(g.position.x+.28*cos(g.rotation.y),g.position.z);
    pos.set(x,g.position.y-1.927,z);
    body.rotation.y=angle+g.rotation.y;
    avatar.pose(0,true);
    for(const {knee,s} of avatar.legs)knee.rotation.x+=.1*sin(3.2*trip.elapsed+s*.82);
  }
  cars.forEach((car,i)=>draw(car,i*spacing));
  return {
    lower,upper,
    get active(){return !!trip},
    get riding(){return !!trip&&trip.elapsed>=0},
    action(){
      if(trip)return trip.elapsed<0?'取消候车':'';
      const s=station();
      return s===undefined?'':s?'乘索道下山':'乘索道上山';
    },
    hint(){
      if(!trip)return '';
      if(trip.elapsed<0)return '等待吊椅 · '+Math.ceil(-trip.elapsed)+' 秒';
      return '磨山索道 · '+(trip.from?'二桥南口':'主峰站')+' · '+Math.ceil(ride-trip.elapsed)+' 秒';
    },
    interact(reduced){
      if(trip){if(trip.elapsed<0)trip=null;return}
      const from=station();
      if(from===undefined)return;
      if(reduced)arrive(1-from);
      else{
        const start=from*(ride+turn);
        let id=0,wait=period;
        for(let i=0;i<cars.length;i++){
          const t=wrap(start-clock-i*spacing);
          if(t<wait){id=i;wait=t}
        }
        trip={id,from,elapsed:-wait};
        update(0,false);
      }
      return angle+(from?0:PI);
    },
    update,
    reset(){if(trip)arrive(trip.from)},
    switchView(){if(trip&&trip.elapsed>=0)firstPerson=!firstPerson},
    frame(camera){
      if(!trip)return;
      if(trip.elapsed<0||firstPerson){
        body.visible=false;
        camera.position.copy(pos);
        camera.position.y+=trip.elapsed<0?1.28:.82;
        return;
      }
      focus.copy(pos);focus.y+=.56;
      camera.getWorldDirection(dir);
      const near=Math.min(trip.elapsed,ride-trip.elapsed);
      camera.position.copy(focus).addScaledVector(dir,-(1.8+2.4*clamp(near/6)));
      camera.lookAt(focus);
      return true;
    }
  };
}
