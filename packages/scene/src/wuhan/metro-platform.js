import {doors} from './metro-train.js';
import {metro} from './streets.js';
import {label} from './shop-sign.js';

const {PI}=Math;
export function platform(kit,g){
  const {T,box,group}=kit;
  const root=group(0,-8,0,g);
  const frame=0x364953,gold=0xffac21;
  const glass=new T.MeshBasicMaterial({color:0x88cdc9,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});
  const windows=new T.InstancedMesh(new T.BoxGeometry(),glass,13);
  const m=new T.Matrix4();
  let n=0;
  function pane(x,w,z){
    windows.setMatrixAt(n++,m.makeScale(w,1.59,.024).setPosition(x,1.18,z));
  }
  root.add(windows);
  const wings=[-1,1].map(()=>group(0,0,0,root));
  let last=-7.91;
  for(const u of [...doors,19.82]){
    const w=u-.91-last,b=last+w/2;
    pane(b,w,-2.98);
    box(frame,b,.19,-2.98,w,.38,.082,root);
    box(0x167577,b,1.16,-2.98,w,.098,.066,root);
    if(u>19)break;
    for(const [j,s] of [-1,1].entries()){
      const h=wings[j],x=u+s*.451;
      box(frame,u+s*.934,1.22,-2.98,.082,2.44,.103,root);
      box(frame,x+s*.41,1.05,-2.875,.065,2.1,.06,h);
      box(frame,x-s*.41,1.05,-2.875,.065,2.1,.06,h);
      box(gold,x,1.18,-2.875,.85,.062,.045,h);
      box(frame,x,.14,-2.875,.86,.28,.055,h);
      for(const a of [-1,1])box(gold,u+s*1.1+a*.09,.031,-1.84,.046,.012,.271,root).rotation.y=a*.61;
      box(gold,u+s*.87,.024,-1.52,.053,.009,1.67,root);
    }
    last=u+.91;
  }
  // Moving panes share the same instance buffer as the fixed panels.
  const fixed=n;
  box(frame,5.5,2.23,-2.98,26.9,.49,.156,root);
  box('!#cdfaff',5.5,2.06,-2.888,26.9,.031,.02,root);
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=80;
  const c=canvas.getContext('2d'),sign=kit.placard(canvas,2.45,2.745,-2.773,5.43,root);
  const other=sign.clone();other.position.x=15.58;other.position.y=3.356;root.add(other);
  let previous='';
  let slide=-1;
  const update=(open,dir,caption,warning=false)=>{
    if(slide!==open){
      slide=open;
      for(const [j,s] of [-1,1].entries())wings[j].position.x=s*open*.9;
      n=fixed;
      for(const u of doors)for(const s of [-1,1])pane(u+s*(.451+open*.9),.81,-2.875);
      windows.instanceMatrix.needsUpdate=true;
    }
    const text=(dir>0?'→ ':'← ')+'往 '+metro[dir>0?2:0].name+'    '+caption;
    if(previous===text)return;
    previous=text;
    c.fillStyle='#081820';c.fillRect(0,0,768,80);
    c.font='bold 47px sans-serif';c.textAlign='center';c.fillStyle=warning?'#ff8066':open>.95?'#7cffb1':'#ffbf45';
    c.fillText(text,384,57,730);sign.material.map.needsUpdate=true;
  };
  return {root,update};
}

// Only the side facing the player needs detail. The second track is
// scenic, so it doesn't allocate another set of doors, maps or riders.
function opposingTrain(kit,parent){
  const {box,group,rock}=kit;
  const car=group(0,0,-4.62,parent);
  car.name='Opposing metro';
  const trim=0x172c3c,silver=0xd7e1de,green=0x09958e;
  const lamps=[-1,1].map(()=>group(0,0,0,car));
  box(trim,0,1.26,0,.24,2.56,2.32,car);
  for(const s of [-1,1]){
    const center=s*5.48;
    box(silver,center,1.33,0,10.74,2.79,2.36,car);
    box(trim,center,1.57,1.192,10.72,1.17,.046,car);
    for(const y of [.608,.858])box(green,center,y,1.193,10.74,.114,.046,car);
    for(const u of [-2.68,2.68]){
      for(const k of [-1,1]){
        const x=center+u+k*.427;
        box(0xa4b4bc,x,1.12,1.23,.828,2.24,.046,car);
        box(trim,x,1.49,1.26,.716,.982,.035,car);
        box('!#ffce88',x,1.49,1.282,.578,.866,.02,car);
        for(const y of [.608,.858])box(green,x,y,1.263,.828,.114,.027,car);
      }
      box('!#fbb843',center+u,2.36,1.21,.51,.058,.048,car);
    }
    for(const [j,u] of [-4.43,-.856,.856,4.43].entries()){
      const x=center+u;
      box('!#ffdea2',x,1.57,1.225,1.539,1.01,.032,car);
      box('!#fff3cc',x,1.989,1.251,1.486,.071,.021,car);
      box(0x946a4b,x-.48,1.56,1.257,.039,.967,.027,car);
      if(j===1&&s<0)continue;
      const standing=(j===2)===(s>0),h=standing?1.716:1.476;
      const a=x+s*(j%2?.29:-.16);
      box(j%2?0x435475:0x794236,a,(h+.97)/2,1.295,.462,h-1.15,.095,car);
      rock(0xad7151,a,h,1.299,.172,.209,.094,car);
      rock(trim,a-.048*s,h+.086,1.31,.199,.157,.108,car);
    }
    // Raked cab ends with a swept side pane and reversible lights.
    const x=s*11.51;
    box(silver,x,.48,0,1.31,1.02,2.33,car);
    box(trim,x-s*.112,1.738,0,1.321,1.59,2.29,car).rotation.z=s*.159;
    box(0x48738a,x-s*.14,1.632,1.156,.968,.94,.028,car).rotation.z=s*.159;
    box(silver,x-s*.246,2.611,0,.941,.165,2.21,car);
    for(const y of [.608,.858])box(green,x,y,1.184,1.31,.114,.059,car);
    for(const [i,lights] of lamps.entries()){
      const leading=s===(i?1:-1);
      box(leading?'!#fffad1':'!#ed3727',x+s*.563,.486,1.148,.237,.147,.17,lights);
      box(leading?'!#ffd378':'!#ff3322',x+s*.307,2.305,1.155,.216,.076,.059,lights);
    }
  }
  return (dir,f,reduced)=>{
    car.position.x=dir*(.5-f)*76;
    car.visible=!reduced&&Math.abs(car.position.x)<33;
    lamps[0].visible=dir>0;
    lamps[1].visible=dir<0;
  };
}

// One backlit frieze opposite the passing track. Viewed from -Z, the
// Wuchang end is on the left and Guishan is on the right.
function riverMural(kit,wall){
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=112;
  const c=canvas.getContext('2d');
  function rect(color,x,y,w,h){
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  const amber='#ffd98a',ice='#90e8ed',blue='#246483';
  rect('#0a3552',0,0,1536,112);
  rect('#09668b',0,84,1536,28);
  for(let i=0;i<96;i++){
    const x=i*16,h=13+(i*37%27);
    rect(blue,x,84-h,14,h);
    rect(ice,x+3,88+i*17%21,9+i%7,2);
  }
  // Yellow Crane Tower and the television mast at the two approaches.
  for(let j=0;j<5;j++){
    const r=15+j*5,y=16+j*12;
    rect(amber,128-r,y,2*r,4);
    for(const s of [-1,1]){
      rect(amber,128+s*r-2,y-4,4,7);
      rect(ice,128+s*(r-7)-2,y+4,4,9);
    }
  }
  rect(amber,126,5,4,12);
  rect(ice,1404,34,8,47);rect(amber,1406,5,4,31);
  for(const [y,r] of [[26,10],[31,16],[36,13]])rect(amber,1408-r,y,r*2,4);
  for(let j=0;j<=9;j++){
    const x=228+j*120;
    rect(ice,x-7,57,14,32);
    rect(amber,x-9,90,18,3);
    if(j===0||j===9){
      rect(amber,x-12,23,24,45);rect(amber,x-16,17,32,5);
      rect(blue,x-6,29,12,16);
    }
    if(j===9)continue;
    c.strokeStyle=ice;c.lineWidth=3;
    c.beginPath();c.moveTo(x,59);
    for(let k=1;k<=8;k++)c.lineTo(x+k*15,k%2?42:59);
    c.stroke();
  }
  rect(ice,228,59,1080,3);rect(amber,228,39,1080,4);
  for(let x=258;x<1308;x+=30)rect(amber,x,32,4,6);
  const panel=kit.placard(canvas,0,1.551,1.636,14.4,wall);
  panel.rotation.y=Math.PI;
}

export function tunnels(kit,scene){
  const {box,group}=kit;
  const t=group(0,0,0,scene);
  // One shared crossing bay fits the 57 m gap between station platforms.
  const bay=group(0,0,0,t),water=group(0,0,0,bay);
  water.name='Yangtze tunnel';
  riverMural(kit,water);
  const pass=opposingTrain(kit,bay);
  const bores=[];
  for(const k of [-1,1]){
    const half=group(5.5+k*42,0,0,t);
    bores.push(half);
    box(0x202937,0,3.25,0,57,.24,4.1,half);
    box(0x1d2935,0,-.43,0,57,.18,4.1,half);
    box(0x344451,0,1.39,2,57,3.65,.15,half);
    for(const s of [-1,1]){
      box(0x687077,0,-.12,s*1.66,57,.116,.429,half);
      box(0x344451,s*23.75,1.39,-2,9.5,3.65,.15,half);
      for(const y of [.4,.57,2.38])box(0x141e29,0,y,s*1.84,57,.071,.085,half);
      for(let j=-12;j<=12;j++){
        const x=j*2.28;
        if(s<0&&Math.abs(j)<9)continue;
        box(0x59616c,x,1.41,s*1.89,.148,3.3,.086,half);
        if(j%3===0)box('!#ffd698',x,1.807,s*1.798,.73,.101,.089,half);
        box(0x566779,x,2.859,s*1.603,.148,.093,.852,half).rotation.x=-s*.75;
      }
    }
    // A closed wall when looking down either tunnel from the platform.
    const cover=group(0,0,0,half);
    box(0x253347,0,1.39,-2,38,3.65,.15,cover);
    half.userData.cover=cover;
  }
  box(0x172331,0,1.39,-6.62,57,3.65,.17,bay);
  box(0x1b2636,0,3.25,-4.34,57,.24,4.58,bay);
  box(0x182231,0,-.43,-4.34,57,.18,4.58,bay);
  for(const s of [-1,1]){
    box(0x546476,0,-.228,-4.62+s*.753,57,.16,.122,bay);
    box(0x101923,s*28.46,1.385,-4.337,.08,3.51,4.55,bay);
    box(0x465b70,s*19.06,1.39,-2.46,.28,3.49,1.17,bay);
  }
  for(let j=-8;j<=8;j++){
    const x=j*2.28;
    box(0x3a5062,x,1.39,-6.474,.142,3.45,.167,bay);
    if(j%3===0)box('!#ffdaa0',x,1.77,-6.33,1.17,.092,.096,bay);
    if(j%4===0){
      box(0x364657,x,1.39,-2.408,.272,3.45,.487,bay);
      for(const y of [.74,.92,2.15])box(0xd9a746,x,y,-2.401,.29,.092,.545,bay);
    }
  }
  // Fixed enamel bands on the lining trace a river wave at seated eye level.
  for(const s of [-1,1]){
    const z=s>0?1.737:-6.2;
    box(0x0b4665,0,1.456,z,56,.552,.069,water);
    box('!#26a3ca',0,1.228,z-s*.054,56,.054,.041,water);
    for(let j=-28;j<28;j++){
      const h=i=>.136*Math.sin(i*Math.PI/6);
      const a=h(j),b=h(j+1);
      box('!#77e5e9',j+.5,1.49+(a+b)/2,z-s*.064,Math.hypot(1,b-a),.072,.025,water).rotation.z=Math.atan(b-a);
    }
    for(const k of [-1,1]){
      const sign=label(kit,water,k<0?'汉口  ·  长江隧道':'武昌  ·  长江隧道',k*(s>0?22.8:13.68),1.533,z-s*.098,4.36,'#073457','#b7f7ff',91);
      if(s>0)sign.rotation.y=Math.PI;
    }
  }
  return {t,update(station,dir,run,f,reduced){
    const far=run&&f>=.5,side=far?-dir:dir;
    for(const [i,bore] of bores.entries()){
      bore.visible=!run||side===(i?1:-1);
      bore.userData.cover.visible=!run;
    }
    bay.visible=run;
    if(!run)return;
    bay.position.x=5.5+side*42;
    water.visible=2*station+dir===3;
    pass(dir,f,reduced);
  }};
}
