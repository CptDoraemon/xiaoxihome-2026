import {corridor} from './lift-route.js';
import {elevation} from './ring.js';
import {streets} from './streets.js';
import {land} from './ground.js';
import {parcels,contains,moshanWoods} from './layout.js';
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
  // Keep crowns off the paths and roots inside the shoreline coping.
  const planted=[];
  for(const [zone,loop] of moshanWoods.entries()){
    const xs=loop.map(p=>p[0]),zs=loop.map(p=>p[1]);
    const left=Math.min(...xs),north=Math.min(...zs);
    const width=Math.max(...xs)-left,depth=Math.max(...zs)-north;
    for(let i=0;i<width*depth*1.5;i++){
      const x=left+rnd()*width,z=north+rnd()*depth;
      if(!contains(loop,x,z)||!land(x,z)||!land(x,z+.86)||!land(x-.72,z+.58))continue;
      if(x>40&&x<48&&z<56||x>43&&x<56&&z>65&&z<75)continue;
      if(segments.some(s=>{
        const a=x-s.x,b=z-s.z,t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)*s.inv));
        return Math.hypot(a-t*s.dx,b-t*s.dz)<s.r+1.42;
      }))continue;
      if(planted.some(([a,b])=>(a-x)**2+(b-z)**2<4.8))continue;
      planted.push([x,z]);
      const y=elevation(x,z),h=1.48+rnd()*1.24;
      box(0x68442d,x,y+.34*h,z,.174,h+.48,.174,root);
      walls.push([x,z,.105,.105,y+h]);
      if(zone===3&&rnd()<.69){
        for(let k=0;k<2;k++){
          const w=h*(.54-k*.13);
          part('fir',k?0x64944e:0x2e7052,x,y+(.74+k*.42)*h,z,w,h,w,root);
        }
      }else{
        const tint=[0x39774d,0x598f43,0x809d47,0x336946,0x6c963e][i%5];
        const r=.49*h;
        rock(tint,x,y+.92*h,z,r,.98*r,r,root).rotation.y=i;
        rock(i%2?0x8eaa51:0x669944,x+.44*Math.cos(i),y+1.18*h,z+.44*Math.sin(i),r*.76,r*.69,r*.76,root);
      }
    }
  }
  for(const [x,z,a,line,next] of [[108.9,26.5,2.7,'东岭森林','栈道 · 西岭'],[102.35,29.49,2.5,'栈道 ↘','西岭 ↙'],[94.63,31.24,-1.29,'东岭 ↑','← 环湖']]){
    const p=group(x,elevation(x,z),z,root);
    p.rotation.y=a;
    box(0x694832,0,.43,0,.14,2.5,.14,p);
    for(const [i,text] of [line,next].entries()){
      box(0x986440,0,1.57-i*.45,0,1.77,.44,.13,p);
      label(kit,p,text,0,1.57-i*.45,.078,1.68,i?'#754624':'#1e5246');
    }
  }
}
