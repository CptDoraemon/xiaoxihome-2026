import {terrace} from './lift-route.js';
import {southBank,hillside} from './hanyang-ground.js';
import {roundRoute,hubY} from './roundabout.js';
import {point,crossings as spans,bankShift,southShift,baySection} from './layout.js';

// The sheet is north-up. Turn left around the two tight bends,
// keeping the right-hand traffic lane on the outside of the city loop.
const {hypot,cos,sin,atan2,abs,min,max,ceil}=Math;
export const lane=.98,halfRoad=2.12,halfDeck=3.4;
// Absolute scene zero is the level airport apron. Plan heights use river datum.
export const sea=-6.88;
export const deckHeight=[2,1.1,.95,0,-.86];
export const lakeLevels=[4,5];
export const ridges=[[855,997,14,12,13],[1185,867,17,14,24],[1296,704,12,16,17]]
  .map(([u,v,w,d,h])=>[...point([u,v]),w,d,h]);
const clamp=t=>min(1,max(0,t));
function smooth(t){t=clamp(t);return t*t*(3-2*t)}
// Surveyed trail landings [sheet x, sheet z, rise above the lake plain].
export const surveyHikes=[
  [[824,898,0],[842,937,0],[903,935,1],[977,974,2],[1051,962,3],[1104,923,6],[1153,919,11.5],[1185,867,17],
   [1272,882,8],[1339,818,5],[1360,756,4],[1346,708,6],[1296,704,10],[1308,634,4],[1267,590,1],[1240,559,0]],
  [[1296,704,10],[1287,742,8],[1259,771,6],[1282,824,7],[1272,882,8]],
  [[1185,867,17],[1154,849,13.8],[1133,863,10.8],[1154,887,7.7],[1121,898,4.8],[1098,886,2],[1107,862,0],[1126,826,0]],
  [[842,937,0],[807,962,2.7],[855,997,6],[910,974,4],[903,935,1]],
  [[1259,771,6],[1229,755,4],[1207,780,2],[1179,773,0]]
].map(path=>path.map(([u,v,h])=>[...point([u,v]),h]));
const trail=points=>points.map(([u,v,h])=>[...point([u,v]),h]);
export const hikes=[
  [...surveyHikes[0].slice(0,9),...trail([[1339,842,5],[1347,822,4],[1347,772,4]]),...surveyHikes[0].slice(10)],
  trail([[1296,704,10],[1287,742,8],[1281,752,7],[1281,839,7],[1272,882,8]]),
  surveyHikes[2],surveyHikes[3],
  trail([[1281,752,7],[1240,724,4],[1198,733,2],[1173,742,0]])
];
const benches=paths=>paths.flatMap(path=>path.slice(1).map(([u,v,h],i)=>{
  const [x,z,y]=path[i],dx=u-x,dz=v-z;
  const landing=1.25/hypot(dx,dz);
  return {x,z,y,dx,dz,dy:h-y,from:y===17?landing:0,to:h===17?1-landing:1,inv:1/(dx*dx+dz*dz)};
}));
function relief(x,z,base,cuts,shift){
  if(x<12||z< -3||z>66+bankShift[1])return base;
  // Cut a bench into the slopes, fading into natural ground past the trail.
  let best=16,sum=0,weights=0;
  for(const p of cuts){
    const u=x-p.x,v=z-p.z,t=clamp((u*p.dx+v*p.dz)*p.inv);
    const d=(u-t*p.dx)**2+(v-t*p.dz)**2;
    if(d>=9)continue;
    const weight=((9-d)/(.01+d))**2;
    sum+=(p.y+p.dy*clamp((t-p.from)/(p.to-p.from)))*weight;
    weights+=weight;
    best=min(best,d);
  }
  const gap=Math.sqrt(best);
  let graded=weights?base+(sum/weights-base)*smooth((3-gap)/2.15):base;
  // Roll the top of the ravine down towards the water, while leaving
  // a full-width bench beneath the switchbacks and bridge abutments.
  if(shift&&gap>.9&&x>94&&x<121&&z>27&&z<46){
    const [north,south]=baySection(x);
    const setback=max(north-z,z-south,0);
    const taper=smooth((x-94)/4)*smooth((121-x)/3);
    const fall=smooth(1-setback/3)*smooth((gap-.9)/1.2)*taper;
    graded-=.42*(graded-sea-lakeLevels[1])*fall;
  }
  const [px,pz,,,top]=ridges[1];
  return graded+(top-7-graded)*smooth((1.35-hypot(x-px,z-pz))/.5);
}


export function buildRing(crossings,shift){
  const cuts=benches(shift?[...hikes,[[...point([1164,796]),0],[...point([1173,742]),0]]]:surveyHikes);
  const nodes=[
    [149,889,8],[611,977.935,4.65],[585,896,5],[625,854,9],[715,780,10],
    [858,701,12],[964,641,10],[1054,585,10],[1192,477,8],[1322,460,5],
    [1075,238,5],[396,238,9],[339,260,7],[208,285,9],[160,319,8],
    [136,367,10],[105,497,11],[108,626,10],[100,708,7],[41,833,5],[41,889,5]
  ].map(([u,v,r])=>[...point([u,v]),r]);
  if(shift){
    // Intersect the new deck axis with the existing Wuchang approach.
    const span=crossings[0],slope=cos(span.yaw)/sin(span.yaw);
    const [x,z]=nodes[1],[u,v]=nodes[2],grade=(v-z)/(u-x);
    const east=(span.z-z+x*grade-span.x*slope)/(grade-slope);
    nodes[0][1]+=shift;
    nodes[1]=[east,z+grade*(east-x),4.65];
    const han=crossings[1],at=z=>han.x+(z-han.z)*Math.tan(han.yaw);
    nodes.splice(-3,3,[at(20.58),20.58,7],[at(46.5),46.5,5],[-94.2424,53,5],[-94.2424,span.z,5]);
  }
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
    samples.push({x,z,a,s:distance,index:samples.length,c:cos(a),t:sin(a)});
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
  const bridgeOrigin=samples[0].x;
  const circuit=shift?roundRoute(samples):distance;
  const summits=[[-81.2,35.28+shift],point([650,967])];
  // Use a short vertical easement at each end of a constant grade.
  function ramp(t){
    t=clamp(t);
    return (t<.1?5*t*t:t>.9?.9-5*(1-t)**2:t-.05)/.9;
  }
  const bridge=crossings[0],start=bridge.x-bridgeOrigin,end=start+bridge.length;
  const bridgeStart=start;
  const extraSpan=hypot(...bankShift);
  const second=crossings[2];
  const north=samples.reduce((a,p)=>hypot(p.x-second.x,p.z-second.z)<hypot(a.x-second.x,a.z-second.z)?p:a).s;
  for(const p of samples){
    const s=p.s>circuit-85?p.s-circuit:p.s;
    // Keep every span level. Distribute climbs over both banks with a pause
    // at the tight hairpin on the Wuchang side.
    const west=shift&&p.x< -76&&p.z>=43.8?junctionGrade(p.x,p.z):
      deckHeight[1]*ramp((s+63+shift+circuit-distance)/32)+(shift&&s<0?0:(deckHeight[0]-deckHeight[1])*ramp((s+18)/(start+17)));
    p.y=west*ramp((end+64-s)/49)
      +deckHeight[2]*ramp((s-155-extraSpan)/26)*ramp((north+35-s)/27);
  }
  const route=samples;
  function station(s,offset=0){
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

  // Bin sloping road segments, including their transition to the terrain.
  const cells=new Map(),key=(x,z)=>Math.floor(x/4)*256+Math.floor(z/4);
  for(let i=0;i<samples.length-1;i++){
    const p=samples[i],q=samples[i+1];
    if(p.z< -32&&p.x<12)continue;
    const dx=q.x-p.x,dz=q.z-p.z,seg={p,q,dx,dz,inv:1/(dx*dx+dz*dz)};
    for(let u=-5;u<=5;u++)for(let v=-5;v<=5;v++){
      const k=key(p.x,p.z)+256*u+v;
      if(!cells.has(k))cells.set(k,[]);
      cells.get(k).push(seg);
    }
  }
  function junctionGrade(x,z){
    return 1.1+(hubY-1.1)*clamp((z-43.8)/10)+(2-hubY)*clamp((x+86.65)/9.37)*smooth((z-54)/2);
  }
  function elevation(x,z){
    let y=terrain(x,z);
    if(shift&&x>87&&z>36)y=terrace(x,z,y);
    if(shift&&x>=-77&&x< -47&&z>=37){
      if(z>=56.45&&z<=64.3)return 2;
      return hillside(x,z,southBank(x,z,y));
    }
    if(shift&&x< -76&&z>=38){
      const approach=smooth((-x-83)/2)*smooth((z-38)/4);
      const blend=max(approach,smooth((z-54)/2.15));
      return hillside(x,z,southBank(x,z,y+(junctionGrade(x,z)-y)*blend));
    }
    if(!shift||x< -74||x> -46||z<21||z>57)return y;
    const q=crossings[4];
    if(q&&Math.abs(x-q.x)<5&&z<29){
      const along=(z-q.z)*(-cos(q.yaw))-(x-q.x)*sin(q.yaw);
      const apron=smooth((along+2)/1.8)*smooth((5-Math.abs(x-q.x))/1.65);
      y+=(deckHeight[4]-y)*apron;
    }
    // Flat bridge seats and a raised east terrace. Blend both to the
    // surveyed slope before reaching the arterial or the old town.
    const bank=smooth((z-25)/8);
    const mix=smooth((x+55+20*bank)/(1.2+4.8*bank))*smooth((-46-x)/2)*smooth((z-24)/.7);
    return y+(deckHeight[4]-y)*mix;
  }
  function terrain(x,z){
    const eastBank=z+.6*x>15;
    const u=eastBank?x-bankShift[0]:x,v=eastBank?z-bankShift[1]:z;
    let mountain=0;
    if(u>12&&v>1){
      // A low saddle joins the ridges. Keep the lakeside circuit level.
      const edge=smooth((v-50+.42*(u-32))/7);
      const east=smooth((u-67)/9);
      let h=0;
      for(const [u,v,w,d,peak] of ridges){
        const r=hypot((x-u)/w,(z-v)/d);
        h=max(h,(peak-7)*smooth((1.35-r)/1.1));
      }
      if(shift&&x>55){
        // Stretch the south face from its existing summit, without a second maximum.
        const [px,pz]=ridges[1], [ex,ez]=ridges[2];
        if(z>pz)h=max(h,17*smooth(1-hypot((x-px)/36,(z-pz)/34)));
        if(x>ex)h=max(h,10*smooth(1-hypot((x-ex)/18,(z-ez)/25)));
      }
      mountain=h*max(edge,east)*smooth((v-1)/8)*smooth((u-12)/6);
    }
    // Old town slopes to the waterfront. Leave the campus and airport level.
    const plain=-1.65*smooth((v+29)/36)*smooth((u+68)/34)*smooth((37-v)/11)*smooth((26-u)/34);
    const local=cells.get(key(x,z));
    if(!local)return relief(x,z,plain+mountain,cuts,shift);
    let best=400,y=0,closest;
    for(const {p,q,dx,dz,inv} of local){
      const u=x-p.x,v=z-p.z,t=clamp((u*dx+v*dz)*inv);
      const d=(u-t*dx)**2+(v-t*dz)**2;
      if(d<best){best=d;y=p.y+t*(q.y-p.y);closest=p;}
    }
    const d=Math.sqrt(best);
    // Intersect the section planes of the same two road rows used by the
    // renderer. Nearest-segment projection alone jumps on the inside of arcs.
    if(d<4.5&&closest){
      const row=closest.index;
      for(let i=max(0,row-2);i<=min(samples.length-2,row+2);i++){
        const a=samples[i],b=samples[i+1];
        const u=(x-a.x)*a.c+(z-a.z)*a.t,v=(x-b.x)*b.c+(z-b.z)*b.t;
        if(u>=0&&v<=0){
          y+=((a.y+(b.y-a.y)*u/(u-v))-y)*smooth((4.5-d)/.95);
          break;
        }
      }
    }
    let base=y+(plain-y)*smooth((d-3.55)/(6+10*smooth((-x-46)/18)*smooth((26-z)/5)));
    if(x< -54&&z<35){
      // Blend to the low city across a full block, avoiding the discontinuity
      // where the nearest ring segment switches from the west to north leg.
      const west=deckHeight[1]*ramp((z+12.4)/32);
      const fade=smooth((d-3.55)/5)*smooth((-x-54)/6)*smooth((35-z)/8);
      const boulevard=west+(plain-west)*smooth((x+79)/19);
      base+=(boulevard-base)*fade;
    }
    if(v<22||u>8)return relief(x,z,base+mountain,cuts,shift);
    const [a,b]=summits[x<-49?0:1];
    const peak=x<-49?7:6;
    const hill=smooth((13-hypot(x-a,z-b))/9.5)*smooth((v-23)/6);
    return relief(x,z,base+(peak-base)*hill*smooth((d-3.55)/4.2),cuts,shift);
  }
  function roadDistance(x,z){
    let d=Infinity;
    for(const p of samples)d=min(d,(x-p.x)**2+(z-p.z)**2);
    return Math.sqrt(d);
  }
  return {route,station,elevation,circuit,summits,roadDistance,bridgeStart,extraSpan};
}
export const {route,station,elevation,circuit,summits,roadDistance,bridgeStart,extraSpan}=buildRing(spans,southShift);
export const vehicle={length:4.5,width:1.28,height:2.7};
export function busPose(s){
  const p=station(s,lane),f=station(s+1.4,lane),b=station(s-1.4,lane);
  const dx=f.x-b.x,dz=f.z-b.z;
  const front=elevation(f.x,f.z),back=elevation(b.x,b.z);
  return {...p,y:(front+back)/2,yaw:atan2(-dx,-dz),pitch:atan2(front-back,hypot(dx,dz))};
}

// From the Yangtze heading back to Jianghan Bridge, take the first exit.
// Mirroring the longer outbound arc would send riders through the flowerbed.
export function returnLane(s,offset){
  const d=((s+30)%circuit+circuit)%circuit-30;
  if(d< -19||d>6)return station(s,offset);
  const p=station(-19,offset),q=station(6,offset);
  const t=(d+19)/25,u=1-t;
  const along=(a,b,k)=>a*u**3+3*(a+k)*u*u*t+3*(b-4)*u*t*t+b*t**3;
  return {x:along(p.x,q.x,3.3*cos(p.a)),
    z:p.z*u**3+3*(p.z+3.3*sin(p.a))*u*u*t+q.z*(3*u*t*t+t**3)};
}
