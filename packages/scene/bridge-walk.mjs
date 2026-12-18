import {gaits} from './src/locomotion.js';

// A single continuous walk covers every directed pairing exactly once.
// Distances use the same exterior stride as live W/A/S/D. No position
// changes or camera access are needed after starting at Equinox.
export const terminals=[
  ['City Hall',0,-7.25,6.72],
  ['Aquarium',.315,7.75,7.15],
  ['York University',.685,-7.75,-7.15],
  ['CN Tower',1,7.25,-6.72]
];

export function* bridgeWalk(){
  let x=0,z=0,t=.5;
  const speed=gaits.Run.speed;
  function* segment(u,v){
    const dx=u-x,dz=v-z;
    const steps=Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/(speed*.05));
    for(let i=0;i<steps;i++){
      if(Math.abs(dx)>1e-6)yield {key:dx>0?'KeyD':'KeyA',dt:Math.abs(dx)/steps/speed};
      if(Math.abs(dz)>1e-6)yield {key:dz>0?'KeyS':'KeyW',dt:Math.abs(dz)/steps/speed};
    }
    x=u;z=v;
  }
  function* spine(end){
    const n=Math.ceil(Math.abs(end-t)*64);
    for(let i=1;i<=n;i++){
      const f=t+(end-t)*i/n,arc=Math.sin(f*2*Math.PI);
      yield* segment(12*f-6+4.18*arc,7-14*f+3.575*arc);
    }
    t=end;
  }
  let previous;
  for(const index of [0,1,2,3,0,2,1,3,2,0,3,1,0]){
    const [name,end,u,v]=terminals[index];
    yield* spine(end);
    const a=x,b=z;
    if(index===1||index===2){
      const sign=index===1?1:-1;
      yield* segment(7*sign,7*sign);
    }
    yield* segment(u,v);
    yield {name,previous,x,z};
    previous=name;
    if(index===1||index===2){
      const sign=index===1?1:-1;
      yield* segment(7*sign,7*sign);
    }
    yield* segment(a,b);
  }
}
