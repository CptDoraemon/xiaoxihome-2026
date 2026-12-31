import {hubX,hubZ,hubY} from './roundabout.js';
import {gateX,roadLevel} from './hanyang-ground.js';
import {elevation} from './ring.js';
import {crossings} from './layout.js';
const {PI,cos,sin,hypot,atan2}=Math;
const asphalt=0x45586c,curb=0xdddbca,cream=0xffefbd,iron=0x304451;

export const avenue=[];
function point(x,z,a){
  const prev=avenue.at(-1);
  const d=prev?prev.d+hypot(x-prev.x,z-prev.z):0;
  avenue.push({x,z,a,d});
}
function line(x,z,u,v){
  const steps=Math.ceil(hypot(x-u,z-v)/.28);
  for(let j=0;j<steps;j++)point(x+(u-x)*j/steps,z+(v-z)*j/steps,atan2(v-z,u-x));
}
function curve(x,z,r,start,end){
  for(let j=0;j<44;j++){
    const a=start+(end-start)*j/44;
    point(x+r*cos(a),z+r*sin(a),a+PI/2);
  }
}
const q=crossings[4];
line(q.x,q.z,-61,42);
for(let j=0;j<32;j++){
  const t=j/32,k=1-t;
  point(-61*k*k*k-62.5*3*k*k*t+gateX*(3*k*t*t+t*t*t),42*k*k*k+44.4*3*k*k*t+46*3*k*t*t+48*t*t*t,
    t===0?1.5*PI-q.yaw:atan2(2.4*k*k+2*1.6*k*t+2*t*t,-1.5*k*k+2*(gateX+62.5)*k*t));
}
line(gateX,48,gateX,63.5);
curve(-70.61,63.5,7.2,0,PI/2);
line(-70.61,70.7,-85.7,70.7);
curve(-85.7,64.4,6.3,PI/2,PI);
line(hubX,64.4,hubX,hubZ);

export function southRoad(kit,root){
  const {T,box,rod,cyl,rock,ball}=kit;
  const pos=[],colors=[],idx=[];
  const strip=(rows,left,right,h,tint,grade)=>{
    const c=new T.Color(tint);
    for(let i=0;i<rows.length;i++){
      const {x,z,a}=rows[i],n=pos.length/3;
      for(const edge of [left,right]){
        const side=typeof edge==="function"?edge(z):edge;
        const u=x-side*sin(a),v=z+side*cos(a);
        pos.push(u,grade(u,v)+(typeof h==='function'?h(z):h),v);
        colors.push(c.r,c.g,c.b);
      }
      if(i)idx.push(n-2,n-1,n,n,n-1,n+1);
    }
  };
  const approach=[],bend=-5.8*Math.tan(q.yaw);
  for(let j=0;j<28;j++){
    const t=j/27,u=1-t;
    approach.push({x:q.x+bend*t*t*u,z:19.5+5.8*t,a:atan2(5.8,bend*(2*t-3*t*t))});
  }
  const deck=avenue.filter(p=>p.z>=42&&p.d<avenue.at(-1).d-3.3);
  const tail=deck.filter(p=>hypot(p.x-hubX,p.z-hubZ)>5.6);
  const join=(h,edge)=>z=>h+(edge-h)*Math.max(0,1-(z-42)/2);
  for(const side of [-1,1]){
    for(let j=0;j<4;j++){
      const o=side<0?-3.2+j*.27:2.12+j*.27;
      strip(tail,o,o+.27,join(.135,.113),curb,roadLevel);
    }
    strip(tail,side*2-.043,side*2+.043,join(.128,.1445),0xf7c967,roadLevel);
  }
  for(let j=0;j<16;j++)strip(deck,-2.12+j*.265,-2.12+(j+1)*.265,join(.106,.1235),asphalt,roadLevel);
  for(let i=0;i<deck.length-10;i+=9)strip(deck.slice(i,i+4),-.045,.045,.134,cream,roadLevel);
  const north=[];
  for(let j=0;j<26;j++)north.push({x:q.x,z:17.1+j*(19.5-17.1)/26,a:PI/2});
  const entry=north.concat(approach);
  // Ease the two-lane bridge into the narrower street beside the market.
  const width=z=>1.3+.82*Math.min(1,Math.max(0,(z-17.1)/4.8));
  const taper=(a,b,c)=>z=>a+(b-a)*Math.min(1,(z-17.1)/2)+(c-b)*Math.max(0,(z-19.5)/5.8);
  const verge=taper(.775,.71,1.08);
  for(const side of [-1,1]){
    const edge=z=>side*width(z);
    strip(entry,z=>edge(z)+(side<0?-verge(z):0),z=>edge(z)+(side>0?verge(z):0),taper(.071,.143,.113),curb,elevation);
    strip(entry,z=>edge(z)-side*.11-.035,z=>edge(z)-side*.11+.035,taper(.149,.185,.1445),cream,elevation);
  }
  for(let i=0;i<10;i++)strip(entry,z=>width(z)*(i/5-1),z=>width(z)*((i+1)/5-1),taper(.125,.166,.1235),asphalt,elevation);
  for(let i=0;i<entry.length-5;i+=12)strip(entry.slice(i,i+5),-.04,.04,taper(.149,.194,.15),0xeac26a,elevation);
  // Annular strips conform to the slight rise on the east exit.
  const hub=[];
  for(let j=0;j<=80;j++){
    const t=j*PI/40;
    hub.push({x:hubX+4.7*cos(t),z:hubZ+4.7*sin(t),a:t+PI/2});
  }
  strip(hub,-2.53,2.25,.046,curb,elevation);
  for(let i=0;i<8;i++)strip(hub,-1.59+i*.44,-1.59+(i+1)*.44,.159,asphalt,elevation);
  strip(hub,1.57,2.25,.191,0xd5a979,elevation);
  // Fill the tangent necks where the shared strip gives way to the circle.
  for(const [x,z,a] of [[hubX,hubZ,0],[hubX,hubZ,-1.17]]){
    const rows=Array.from({length:32},(_,j)=>({x:x+cos(a)*j*.267,z:z+sin(a)*j*.267,a}));
    strip(rows,-2.12,2.12,.094,asphalt,elevation);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  const road=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true}));
  road.receiveShadow=true;road.name='晴川大道';kit.scene.add(road);
  cyl(0xe9dfbf,hubX,hubY+.12,hubZ,2.74,.3,2.74,root);
  cyl(0x608446,hubX,hubY+.27,hubZ,2.58,.13,2.58,root);
  const paint=kit.group();
  for(let j=0;j<32;j++){
    const t=j*PI/16,x=hubX+2.12*cos(t),z=hubZ+2.12*sin(t);
    rock(0x527c45,x,hubY+.41,z,.41,.29,.41,root);
    ball(j%4<2?0xffb835:0xff785b,x,hubY+.69,z,.17,.115,.17,root);
    if(j%8)continue;
    const arrow=kit.group(hubX+4.68*cos(t),hubY+.19,hubZ+4.68*sin(t),paint);
    arrow.rotation.y=-t;
    box(cream,0,0,0,.114,.014,1.42,arrow);
    for(const s of [-1,1])box(cream,s*.19,0,-.45,.122,.016,.65,arrow).rotation.y=s*.68;
  }

  // Set the pedestrian crossings back from the circulating lane.
  for(const [x,z,a] of [[-90.85,51.55,.41],[-83.83,59.92,PI/2],[-90.59,68.4,-.71]]){
    for(let i=-4;i<=4;i++){
      const u=x+.442*i*cos(a),v=z+.442*i*sin(a);
      const y=z>65?roadLevel(u,v):elevation(u,v);
      box(cream,u,y+.155,v,.25,.016,.89,paint).rotation.y=-a;
    }
  }
  for(const side of [-1,1]){
    let prev;
    for(let i=0;i<tail.length;i+=3){
      const {x,z,a}=tail[i],u=x-side*3.09*sin(a),v=z+side*3.09*cos(a);
      const y=roadLevel(u,v)+.13;
      if(v<45||Math.abs(v-50)<2.2){prev=null;continue}
      if(prev){
        for(const h of [.24,.71])rod(iron,[prev.u,prev.y+h,prev.v],[u,y+h,v],.038,root);
      }
      box(iron,u,y+.38,v,.071,.76,.071,root);
      if(i%30===0){
        box(0xe7d3a5,u,y+.52,v,.19,1.04,.19,root);
        box('!#fff1b6',u,y+1.18,v,.211,.28,.211,root);
        box(iron,u,y+1.35,v,.302,.081,.302,root);
      }
      prev={u,v,y};
    }
  }
  for(const [x,z,a] of [[-91.25,52.86,.44],[-84.95,59.95,PI/2],[-91.29,67.05,-.44]]){
    const y=elevation(x,z);
    box(0xf4d788,x,y+.186,z,.29,.063,1.04,paint).rotation.y=-a;
    for(const s of [-1,1])ball(cream,x+s*.434*sin(a),y+.222,z+s*.434*cos(a),.142,.054,.142,paint);
  }
  for(const [x,z] of [[-96,69],[-92.7,72.1],[-87,74],[-83,74],[-78,73.8],[-73.7,73.9],[-70,74],[-97.3,51],[-86.4,50.6],[-56.75,48]]){
    const y=elevation(x,z);
    cyl(0x734934,x,y+.76,z,.105,1.54,.105,root);
    rock(x< -80?0x719645:0x598544,x,y+1.91,z,.91,1.09,.85,root);
    rock(0x89a94e,x+.32,y+1.72,z-.17,.74,.78,.76,root);
  }
  for(const [x,z] of [[-98,65],[-97,54],[-87,54],[-85,66],[-80,66],[-76,66],[-71,66]]){
    const y=elevation(x,z);
    cyl(iron,x,y+1.48,z,.065,2.96,.069,root);
    ball('!#ffecb5',x,y+3,z,.24,.21,.24,root);
    kit.scene.userData.lanterns.push(x,y+3,z);
  }
}

// Turn back on the cross street north of Carrefour. The older route
// through the south entrance crossed the raised building and its steps.
export function shoreTraffic(kit,car,player){
  const {T}=kit,points=[];
  function add(x,z){
    const y=z>40?roadLevel(x,z):z>24.6?-.86:elevation(x,z);
    points.push(new T.Vector3(x,y+.14,z));
  }
  const span=avenue.filter(({x})=>x>=-86);
  const lane=(p,side)=>add(p.x-side*sin(p.a),p.z+side*cos(p.a));
  add(-51.15,19);add(-51.17,22);add(-51.27,24.45);
  for(const p of span)lane(p,.96);
  add(-88.35,69.14);add(-89.94,67.76);add(-90.8,65.98);
  for(let i=0;i<=28;i++){
    const a=PI*(.34-i*1.68/28);
    add(hubX+4.72*cos(a),hubZ+4.72*sin(a));
  }
  add(-93.14,65.86);add(-92.21,68.54);add(-89.86,70.43);add(-87.82,71.32);
  for(const p of span.reverse())lane(p,-.96);
  add(-49.66,24.4);add(-49.9,21);add(-49.9,16);add(-49.9,11);
  add(-50.11,9.07);add(-51.54,7.77);add(-54,7.37);add(-63,7.37);
  add(-65.4,7.24);
  for(let j=0;j<=12;j++){
    const a=-PI*(.5+j/12);
    add(-66.56+1.12*cos(a),7.98+1.12*sin(a));
  }
  add(-65.4,8.72);add(-63,8.59);add(-54,8.59);
  add(-52.44,8.83);add(-51.35,10.09);add(-51.17,12.11);add(-51.17,16);
  const curve=new T.CatmullRomCurve3(points,true);
  curve.arcLengthDivisions=3600;
  const length=curve.getLength(),samples=curve.getSpacedPoints(Math.ceil(length*7));
  const n=samples.length-1,step=length/n;
  const stop=samples.findIndex(v=>v.x< -87&&v.z>67);
  const exit=samples.findIndex((v,i)=>i>stop&&v.x> -86&&v.z>69);
  const pose=(i)=>samples[(i+n)%n];
  let index=0;
  const front=new T.Vector3(),back=new T.Vector3();
  return (dt,busy=false,walking=true)=>{
    const i=Math.floor(index),at=pose(i),gap=(stop-i)*step;
    const near=walking&&at.distanceToSquared(player)<12&&pose(i+6).distanceToSquared(player)<at.distanceToSquared(player);
    const wait=gap>=0&&gap<4&&busy;
    const speed=near?0:wait?Math.min(3,Math.max(0,gap-.2)*1.8):at.x< -85||at.z<19?3:4.1;
    index=(index+dt*speed/step)%n;
    const j=Math.floor(index),t=index-j;
    car.position.lerpVectors(pose(j),pose(j+1),t);
    front.lerpVectors(pose(j+5),pose(j+6),t);
    back.lerpVectors(pose(j-5),pose(j-4),t);
    front.sub(back);
    car.rotation.set(atan2(front.y,hypot(front.x,front.z)),atan2(-front.x,-front.z),0,'YXZ');
    return index>=stop&&index<exit;
  };
}
