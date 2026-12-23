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

export function tunnels(kit,scene){
  const {box,group}=kit;
  const t=group(0,0,0,scene),water=group(0,0,0,t),passing=group(0,0,0,t);
  // The same 57m bore fits exactly between consecutive 27m platforms.
  const bores=[];
  for(const k of [-1,1]){
    const half=group(5.5+k*42,0,0,t);
    bores.push(half);
    box(0x202937,0,3.25,0,57,.24,4.1,half);
    box(0x1d2935,0,-.43,0,57,.18,4.1,half);
    for(const s of [-1,1]){
      box(0x344451,0,1.39,s*2,57,3.65,.15,half);
      for(const y of [.4,.57,2.38])box(0x141e29,0,y,s*1.84,57,.071,.085,half);
      box(0x687077,0,-.12,s*1.66,57,.116,.429,half);
      for(let j=-12;j<=12;j++){
        box(0x59616c,j*2.28,1.41,s*1.89,.148,3.3,.086,half);
        box('!#ffce86',j*2.28,1.668,s*1.83,.21,.145,.1,half);
        box('!#15c8fd',j*2.28,.98,s*1.818,2.27,.105,.062,water).position.x+=5.5+k*42;
      }
    }
    label(kit,water,'长 江  ·  过 江 隧 道',5.5+k*29,1.48,1.763,3.6,'#08436a').rotation.y=PI;
  }
  // Lit windows passing on the far side of the car.
  for(let j=-6;j<=6;j++){
    box(0x246379,j*1.2,1.34,-1.708,1.2,1.86,.076,passing);
    box('!#fee4a6',j*1.2,1.52,-1.656,.958,.864,.032,passing);
    box(0x345469,j*1.2,1.46,-1.623,.186,.628,.033,passing);
  }
  return {t,water,passing,bores};
}
