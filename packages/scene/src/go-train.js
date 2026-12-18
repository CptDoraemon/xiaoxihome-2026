import {fallsRegion,tunnelEnd} from './regions.js';
import {cream,steel,white,gold} from './palette.js';
const {PI,atan2,hypot}=Math;

export function goTrain({group,box,cyl,sign,animate,actions},section){
  const v=group(),green=0x148951,doors=[];
  box(steel,0,.24,0,9.5,.24,2.32,v);
  box(cream,0,.37,0,9.6,.12,2.42,v);
  box(white,0,3.92,0,9.66,.18,2.5,v);
  box(green,0,4.03,0,8.72,.1,2.18,v);
  box(cream,1,2.14,0,7.6,.12,2.4,v);
  // Offset the stair so the west-facing seat has a solid landing beside it.
  box(cream,-3.8,2.14,.39,2,.12,1.62,v);
  for(let i=0;i<9;i++)box(0x74635e,-2.9-i*.19,.49+i*.095,-.79,.2,.2+i*.19,.72,v);
  for(const k of [-1,1]){
    cyl(steel,k*3.2,.22,0,.18,2,.18,v).rotation.x=PI/2;
    // Both ends lead on alternate legs. Leave a full-width upper window
    // with a recessed sill, side jambs and a seat facing out over the rails.
    box(white,k*4.77,1.39,0,.1,2.31,2.42,v);
    box(green,k*4.77,2.59,0,.1,.09,2.42,v);
    box(steel,k*4.75,2.64,0,.14,.055,2.25,v);
    box(white,k*4.77,3.755,0,.1,.15,2.42,v);
    for(const side of [-1,1])box(white,k*4.77,3.15,side*1.14,.1,1.04,.14,v);
    box(0x238492,k*4,2.45,0,.55,.16,.72,v);
    box(0x146777,k*3.71,2.77,0,.13,.58,.72,v);
    box(cream,k*3.71,3.08,0,.14,.09,.73,v);
    box(steel,k*4.84,1.55,0,.08,1,2.1,v);
    box(green,k*4.84,.74,0,.08,.56,2.4,v);
    box(gold,k*4.91,.83,.79,.05,.19,.25,v);
    box(gold,k*4.91,.83,-.79,.05,.19,.25,v);
    for(let level=0;level<2;level++){
      const y=level*1.76;
      box(gold,level?0:1,y+2.035,k*.55,level?8.96:7.42,.042,.15,v);
      for(let i=-3;i<=3;i++){
        const x=i*1.34;
        if(k<0&&!level&&Math.abs(i)===2){
          const door=group(x,0,-1.14,v);
          doors.push(door);
          box(green,0,1.21,0,1.32,1.66,.07,door);
          box(steel,0,1.42,-.05,.82,.84,.04,door);
          continue;
        }
        box(green,x,.66+y,k*1.19,1.35,.57,.1,v);
        box(white,x,1.96+y,k*1.19,1.35,.27,.1,v);
        box(white,x-.63,1.38+y,k*1.19,.105,.95,.1,v);
      }
      for(let j=-2;j<=2;j++){
        const x=j*.94;
        box(0x238492,x,.69+y,k*.79,.55,.16,.67,v);
        box(0x146777,x+.29,1.01+y,k*.79,.13,.58,.67,v);
        box(cream,x+.29,1.32+y,k*.79,.14,.09,.68,v);
      }
    }
    sign('GO',0,.66,k*1.254,1.75,v).rotation.y=k>0?0:PI;
  }
  // Parameterize by travelled distance so the speed is independent of bend.
  const samples=[];
  let length=0;
  for(let i=0;i<=(-39-tunnelEnd)*10;i++){
    const p=section(-45-i/10).point(-3);
    if(i)length+=hypot(...p.map((n,j)=>n-samples[i-1].p[j]));
    samples.push({p,length});
  }
  const stops=[[-45,9.5],fallsRegion.point(-146,-25.5)];
  const run=Math.ceil(length/10)+2,legTime=18+run;
  const train={v,legTime,
    seat(out){return out.set(4*this.front,2.2,0).applyQuaternion(v.quaternion).add(v.position)},
    eye(out){return out.set(4.06*this.front,3.15,0).applyQuaternion(v.quaternion).add(v.position)},
    label:'GO train',points:[],ready:false};
  function update(t){
    const leg=t%(2*legTime),back=leg>=legTime,time=leg%legTime;
    const u=Math.max(0,time-18);
    const progress=(u<2?u*u/4:u>run-2?run-2-(run-u)**2/4:u-1)/(run-2);
    const d=length*(back?1-progress:progress);
    let lo=0,hi=samples.length-1;
    while(hi-lo>1){
      const mid=(lo+hi)>>1;
      if(samples[mid].length<d)lo=mid;else hi=mid;
    }
    const a=samples[lo],b=samples[hi],f=(d-a.length)/(b.length-a.length);
    const [x,y,z]=a.p.map((n,i)=>n+f*(b.p[i]-n));
    v.position.set(x,y,z);
    const [dx,dy,dz]=a.p.map((n,i)=>n-b.p[i]);
    v.rotation.set(0,-atan2(dz,dx),atan2(dy,hypot(dx,dz)),'YXZ');
    const open=Math.max(0,Math.min(1,time*2,(18-time)*2));
    for(const door of doors)door.position.x=Math.sign(door.position.x)*(2.68+open*1.32);
    train.ready=open===1;
    train.stop=back?1:0;
    train.front=back?1:-1;
    train.label='GO · '+(back?'Mimico':'Niagara');
  }
  for(const [index,[x,z]] of stops.entries()){
    for(const side of [-1,1]){
      const point=[x+side*2.68,z];
      train.points.push(point);
      actions.push({v,label:'Board GO',points:[point],go:train,
        available:(a,b)=>train.ready&&train.stop===index&&hypot(a-point[0],b-z)<1.2,
        landing:[point[0],index?-7.19:.31,z]});
    }
  }
  update(1);
  animate.push(update);
  return train;
}
