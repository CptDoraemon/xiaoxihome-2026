import {corridor} from './lift-route.js';
import {elevation} from './ring.js';
import {streets} from './streets.js';
import {land} from './ground.js';
import {parcels,contains} from './layout.js';
import {label} from './shop-sign.js';

export function eastForest(kit,walls){
  const {group,rock,box,part}=kit,root=group();
  root.name='东岭森林';
  const outline=parcels.find(p=>p.id==='W12').outline;
  const segments=streets.flatMap(({points,width})=>points.slice(1).map(([u,v],i)=>{
    const [x,z]=points[i],dx=u-x,dz=v-z;
    return {x,z,dx,dz,r:width/2,inv:1/(dx*dx+dz*dz)};
  }));
  let seed=128;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<550;i++){
    const x=95+26*rnd(),z=8+45*rnd();
    if(corridor(x,z)||!land(x,z)||!contains(outline,x,z)||x>111&&z>39&&z<43)continue;
    let gap=Infinity;
    for(const s of segments){
      const a=x-s.x,b=z-s.z,t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)*s.inv));
      gap=Math.min(gap,Math.hypot(a-t*s.dx,b-t*s.dz)-s.r);
    }
    if(gap<.68)continue;
    const y=elevation(x,z),h=1+rnd()*1.7;
    if(i%4===0||gap<1.25){
      rock(i%2?0x84917a:0x699347,x,y+.05,z,.54,.32*h,.46,root);
      continue;
    }
    box(0x704633,x,y+.12*h,z,.17,1.92*h,.17,root);
    walls.push([x,z,.17,.17,y+h]);
    if(x<107&&z<39){
      for(let k=0;k<3;k++)rock([0xc6674a,0xe6a043,0xb44933][k],x+.37*Math.cos(2*k),y+h+.24*k,z+.38*Math.sin(2*k),.73,.61,.7,root);
    }else for(let j=0;j<3;j++){
      const w=(.51-.10*j)*h;
      part('fir',[0x19564a,0x337557,0x64984c][j],x,y+(.8+j*.36)*h,z,w,h,w,root).rotation.y=i+j;
    }
  }
  // Extend woodland from the main peak down the southern apron.
  for(let i=0;i<238;i++){
    const x=63+rnd()*54,z=49+rnd()*31;
    if(!land(x,z)||elevation(x,z)<.24)continue;
    if(segments.some(s=>{
      const a=x-s.x,b=z-s.z,t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)*s.inv));
      return Math.hypot(a-t*s.dx,b-t*s.dz)<s.r+1.16;
    }))continue;
    const y=elevation(x,z),h=1.08+1.24*rnd();
    box(0x765438,x,y+.35*h,z,.15,h,.15,root);
    walls.push([x,z,.094,.094,y+1.5*h]);
    for(let k=0;k<2;k++)part('fir',[0x2f7254,0x639151][k],x,y+(.74+k*.42)*h,z,h*(.53-k*.13),h,h*(.53-k*.13),root);
  }
  for(const [x,z,a,line,next] of [[108.9,26.5,2.7,'东岭森林','栈道 · 西岭'],[102.6,30.1,2.5,'栈道 ↘','西岭 ↙'],[95.35,33.65,-.8,'东岭 ↑','← 环湖']]){
    const p=group(x,elevation(x,z),z,root);
    p.rotation.y=a;
    box(0x694832,0,.43,0,.14,2.5,.14,p);
    for(const [i,text] of [line,next].entries()){
      box(0x986440,0,1.57-i*.45,0,1.77,.44,.13,p);
      label(kit,p,text,0,1.57-i*.45,.078,1.68,i?'#754624':'#1e5246');
    }
  }
}
