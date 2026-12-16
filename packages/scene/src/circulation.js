import {landings} from './city-hall.js';
const {PI,abs,hypot}=Math;

// Movement is constrained to a single occupied level. All stops, including
// both moving lift cabins, use exterior world coordinates.
export function circulation(city,p){
  const {entrance,cabin,lifts,gauge,steps}=city;
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>clamp(t)**2*(3-2*clamp(t));
  const mix=(a,b,t)=>a+(b-a)*t;
  const slide=(pair,x,span,t)=>pair.forEach((g,i)=>g.position.x=x+(i?1:-1)*span*(.5+t));
  let level=null,trip=null;
  function clear(){
    trip=level=null;
    cabin.visible=false;
    steps.position.set(0,0,0);
    slide(entrance,-14,.94,0);
    for(const lift of Object.values(lifts))for(const pair of lift.doors)slide(pair,lift.x,.66,0);
  }
  function teleport(name){
    clear();
    const [floor,x,y,z,yaw]=landings[name];
    level=floor;
    p.set(x,y,z);
    return yaw;
  }
  function start(label,duration,destination,pose){
    return {label,run(){
      trip={label,duration,destination,pose,time:0};
    }};
  }
  function prompt(){
    if(trip)return null;
    const {x,z}=p;
    if(!level||level==='Lobby'){
      const entering=!level;
      if(abs(x+14)<1.48&&abs(z-14.56)<1.54){
        return start(entering?'Enter City Hall':'Exit City Hall',1.45,entering?'Lobby':null,t=>{
          slide(entrance,-14,.94,Math.min(ease(t*4),ease((1-t)*4)));
          const a=ease((t-.16)/.66);
          p.set(mix(x,-14,ease(t*3)),0,mix(z,entering?13.36:15.83,a));
          return [entering?.47*ease(a):PI,.08];
        });
      }
    }
    const up=level==='Lobby';
    if((up||level==='Terrace')&&hypot(x-(up?-19.33:-12.68),z-6.8)<1.44){
      return start(up?'Escalator to council terrace':'Escalator to lobby',4.9,up?'Terrace':'Lobby',t=>{
        const progress=up?t:1-t;
        const f=clamp((progress-.11)/.78);
        const phase=(f*20)%1;
        steps.position.set(.28*phase,.17*phase,0);
        p.set(mix(x,-19.39+6.78*progress,ease(t/.11)),3.4*f,mix(z,6.8,ease(t/.11)));
        const turn=ease((t-.81)/.19);
        return [up?-PI/2-1.42*turn:PI/2+1.37*turn,mix(up?-.12:.52,.1,turn)];
      });
    }
    for(const [name,lift] of Object.entries(lifts)){
      if(!up&&level!==name)continue;
      if(abs(x-lift.x)>1.34||z<11.19||z>13.81)continue;
      return start(up?'Lift to '+name:'Lift to lobby',5.6,up?name:'Lobby',t=>{
        const f=ease((t-.31)/.38),y=lift.h*(up?f:1-f);
        const doors=v=>Math.min(ease(v/.09),ease((.31-v)/.09));
        slide(lift.doors[up?0:1],lift.x,.66,doors(t));
        slide(lift.doors[up?1:0],lift.x,.66,doors(1-t));
        const board=ease((t-.09)/.13),leave=ease((t-.78)/.13);
        p.set(mix(x,lift.x,ease(t/.09)),y,mix(z,10.2,board)+2.13*leave);
        cabin.visible=t>=.31&&t<=.69;
        cabin.position.set(lift.x,y,10.2);
        gauge.scale.x=.05+.95*y/lift.h;
        const faceCity=(lift.x<-16?1:-1)*ease((t-.81)/.19);
        return [PI*ease((t-.19)/.11)+faceCity*(up?1.14:1.55),up?.23:.12];
      });
    }
    return null;
  }
  function advance(dt,reduced){
    const t=trip;
    t.time+=dt;
    const fraction=reduced?1:clamp(t.time/t.duration);
    const pose=t.pose(fraction);
    if(fraction===1){
      level=t.destination;
      trip=null;
      steps.position.set(0,0,0);
    }
    return pose;
  }
  return {clear,teleport,prompt,advance,
    surface:(x,z)=>city.surface(x,z,level),
    get active(){return !!(level||trip)},get moving(){return !!trip},
    get label(){
      if(!trip&&level==='Terrace'&&hypot(p.x+16,p.z-10.75)<2.78)return 'Council chamber';
      return trip?.label||level||'';
    },get level(){return level}};
}
