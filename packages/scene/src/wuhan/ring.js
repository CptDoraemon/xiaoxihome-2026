import {point,crossings} from './layout.js';

// The sheet is north-up. Turn left around the two tight bends,
// keeping the right-hand traffic lane on the outside of the city loop.
const {hypot,cos,sin,atan2,abs,min,max,ceil}=Math;
const nodes=[
  [149,889,8],[611,977.935,4.65],[585,896,5],[625,854,9],[715,780,10],
  [858,701,12],[964,641,10],[1054,585,10],[1192,477,8],[1322,460,5],
  [1075,238,5],[396,238,9],[339,260,7],[208,285,9],[160,319,8],
  [136,367,10],[105,497,11],[108,626,10],[100,708,7],[41,833,5],[41,889,5]
].map(([u,v,r])=>[...point([u,v]),r]);
const arcs=nodes.map(([x,z,r],i)=>{
  const [a,b]=nodes.at(i-1),[c,d]=nodes[(i+1)%nodes.length];
  const start=atan2(z-b,x-a),end=atan2(d-z,c-x);
  const turn=atan2(sin(end-start),cos(end-start)),cut=r*Math.tan(abs(turn)/2);
  return {start,turn,r,x:x-cut*cos(start),z:z-cut*sin(start),u:x+cut*cos(end),v:z+cut*sin(end)};
});
const samples=[];
let distance=0;
function add(x,z,a){
  const last=samples.at(-1);
  if(last)distance+=hypot(x-last.x,z-last.z);
  samples.push({x,z,a,s:distance});
}
for(const [i,{x,z,start,turn,r}] of arcs.entries()){
  const {u,v}=arcs.at(i-1),n=ceil(hypot(x-u,z-v)/.55);
  if((x-u)*cos(start)+(z-v)*sin(start)<0)throw Error('Overlapping bends '+i);
  for(let j=0;j<n;j++)add(u+(x-u)*j/n,v+(z-v)*j/n,start);
  const steps=ceil(abs(turn)*r/.32),radius=Math.sign(turn)*r;
  for(let j=0;j<steps;j++){
    const a=start+turn*j/steps;
    add(x+radius*(sin(a)-sin(start)),z-radius*(cos(a)-cos(start)),a);
  }
}
add(samples[0].x,samples[0].z,samples[0].a);
export const circuit=distance;
export const lane=.98,halfRoad=2.12,halfDeck=3.4;
export const sea=-2.38;
export const summits=[point([121,813]),point([650,967])];
export const circle=point([41+5/.14,889-5/.14]);
const clamp=t=>min(1,max(0,t));
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
// Use a short vertical easement at each end of a constant grade.
function ramp(t){
  t=clamp(t);
  return (t<.1?5*t*t:t>.9?.9-5*(1-t)**2:t-.05)/.9;
}
const bridge=crossings[0],start=bridge.x-samples[0].x,end=start+bridge.length;
for(const p of samples){
  const s=p.s>circuit-38?p.s-circuit:p.s;
  // The western ramp spans the south shore and the turn, the eastern
  // ramp continues through the bend to the first urban crosswalk.
  const west=2.35*ramp((s+20)/13)+4.15*ramp((s+2.5)/(start+2.5));
  p.y=west*ramp((end+38-s)/24);
}
export const route=samples;
export function station(s,offset=0){
  s=(s%circuit+circuit)%circuit;
  let lo=0,hi=samples.length-1;
  while(hi-lo>1){
    const m=(lo+hi)>>1;
    if(samples[m].s<=s)lo=m;else hi=m;
  }
  const p=samples[lo],q=samples[hi],t=(s-p.s)/(q.s-p.s);
  const a=p.a+t*atan2(sin(q.a-p.a),cos(q.a-p.a));
  return {x:p.x+t*(q.x-p.x)-offset*sin(a),z:p.z+t*(q.z-p.z)+offset*cos(a),y:p.y+t*(q.y-p.y),a};
}

// Only the southwest approaches need height samples in this milestone.
const cells=new Map(),key=(x,z)=>Math.floor(x/4)*256+Math.floor(z/4);
for(let i=0;i<samples.length-1;i++){
  const p=samples[i],q=samples[i+1];
  if(p.z<14||p.x>24)continue;
  const dx=q.x-p.x,dz=q.z-p.z,seg={p,q,dx,dz,inv:1/(dx*dx+dz*dz)};
  for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
    const k=key(p.x,p.z)+256*u+v;
    if(!cells.has(k))cells.set(k,[]);
    cells.get(k).push(seg);
  }
}
export function elevation(x,z){
  if(z<27||x>9)return 0;
  const local=cells.get(key(x,z));
  if(!local)return 0;
  let best=225,y=0;
  for(const {p,q,dx,dz,inv} of local){
    const u=x-p.x,v=z-p.z,t=clamp((u*dx+v*dz)*inv);
    const d=(u-t*dx)**2+(v-t*dz)**2;
    if(d<best){best=d;y=p.y+t*(q.y-p.y)}
  }
  const d=Math.sqrt(best);
  const [a,b]=summits[x<-49?0:1];
  const peak=x<-49?11.5:10.5;
  const hill=peak*smooth((13-hypot(x-a,z-b))/9.5);
  const ground=y+(hill-y)*smooth((d-3.55)/4.2);
  if(x<-80){
    const r=hypot(x-circle[0],z-circle[1]);
    if(r<6.65){
      const dx=x-circle[0],dz=z-circle[1];
      const inside=2.35+.21*max(0,dx+.7)-.14*max(0,-dz);
      const blend=smooth((r-4.53)/(2.12-.96*smooth(dz/5)));
      return 2.35+(inside-2.35)*(1-blend)*smooth((r-2.1)/1.35)+(ground-2.35)*blend;
    }
  }
  return ground;
}
export function roadDistance(x,z){
  let d=Infinity;
  for(const p of samples)d=min(d,(x-p.x)**2+(z-p.z)**2);
  return Math.sqrt(d);
}
export const vehicle={length:4.5,width:1.28,height:2.7};
export function busPose(s){
  const p=station(s,lane),f=station(s+1.4,lane),b=station(s-1.4,lane);
  const dx=f.x-b.x,dz=f.z-b.z;
  const front=elevation(f.x,f.z),back=elevation(b.x,b.z);
  return {...p,y:(front+back)/2,yaw:atan2(-dx,-dz),pitch:atan2(front-back,hypot(dx,dz))};
}
