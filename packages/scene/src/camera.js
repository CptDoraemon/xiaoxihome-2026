import {insideCar,carScale} from './driving.js';
import {inValley,fallsRegion,woods,field,aquariumSite} from './regions.js';
import {guards,guardianRise} from './valley-trails.js';

const {abs,hypot,min,sin,cos,max}=Math;
const smooth=t=>{t=min(1,max(0,t));return t*t*(3-2*t)};
// The lake sits at -0.68. Leave 24 cm of air below the lens.
export const lakePitch=(height,range)=>Math.asin(max(-1,min(1,(-.44-height)/range)));
// Keep low orbits outside solid roofs when the lens crosses a shoreline.
export function orbitFloor(map,x,z){
  // Ease up over the last few metres before the lens crosses a roof.
  const clearance=(gap,top)=>-.44+(top+.44)*smooth(1-gap/4);
  const box=(cx,cz,w,d,h)=>clearance(max(abs(x-cx)-w,abs(z-cz)-d),h);
  const ground=map.ground(x,z);
  return max(ground!==null||map.obstructed(x,z,.1)?(ground??0)+.42:-.44,
    box(woods.dx+7,woods.dz-63,3.9,3.6,5.6),
    box(aquariumSite.dx+9,aquariumSite.dz+14.1,4.35,6.35,6.2),
    box(field.dx-54,field.dz-50.45,4.8,2.55,5.5),
    box(-16,-18,11.2,3.7,map.york.roof+3),
    box(-16,10.15,8.8,4.8,11.6),
    clearance(hypot(x-map.park.home[0],z-15)-7,8),
    clearance(hypot(x-16,z+16)-5.4,3.8));
}
const portal=-79;
const lumiX=fallsRegion.dx+guards.lumi[0],lumiZ=fallsRegion.dz+guards.lumi[1];
const crown=(x,z)=>hypot(x-lumiX,z-lumiZ)<3.76;
const stairs=(x,z)=>abs(x-lumiX)<2.2&&abs(z-lumiZ)<3.6;
const chamber=(x,z)=>hypot(x+16,z-10.75)<2.78;

// Player volumes, independent of the lighting regions and collision map.
export function indoorWalk(map,city,tower,{x,y,z}){
  if(city.active)return city.moving||city.level==='Lobby'||city.level==='Terrace'&&chamber(x,z);
  if(tower.active)return tower.moving||tower.label!=='CN Tower patio';
  if(inValley(x,z))return y<17.27+guardianRise&&stairs(x,z);
  if(x<portal&&map.west.near(x,z))return true;
  if(map.york.indoors(x,z))return y<map.york.roof-.075||abs(x+16)<6.1;
  if(hypot(x-map.park.home[0],z-15)<6.9)return map.park.opening<.95;
  return map.forest.indoors(x,z)||map.aquarium.indoors(x,z)||map.airport.indoors(x,z);
}

// Test elevated decks against their actual structures. The ground-floor
// barriers extend upwards indefinitely and would swallow a rooftop camera.
function walkBlock(map,zone,x,y,z){
  switch(zone){
    case 'threshold':
      return map.cameraBlocked(x,y,z)||y<.24;
    case 'valley':{
      const heli=map.helicopter.v.position;
      if(y<heli.y+2.84&&y>heli.y-.2&&
        (hypot(x-heli.x,z-heli.z)<1.84||abs(x-heli.x)<.57&&z>heli.z&&z<heli.z+5.7))return true;
      const deck=map.falls.surface(x,z,y);
      if(deck!=null&&y<deck+.34)return true;
      return !inValley(x,z)||stairs(x,z)&&y<15.3+guardianRise||
        crown(x,z)&&y<15.99+guardianRise||hypot(x-lumiX,z-lumiZ)<1.9&&y<17.5+guardianRise||map.falls.height(x,z,true)>y-.24;
    }
    case 'cut':
      return y<map.west.section(x).y+.24||abs(z-14.5)>5.28&&y<.75||
        x<portal&&(abs(z-14.5)>5||y> -3.6);
    case 'patio':
      return y<25.06||hypot(x-16,z+16)<.85||map.cameraBlocked(x,y,z);
    case 'hall':{
      const u=abs(x+16),r=hypot(u,z-11);
      return y<3.62||chamber(x,z)&&y<6.35||
        r>5.63&&r<8.42&&Math.atan2(z-11,u)<.55&&y<(x<-16?8.26:11.26)||map.cameraBlocked(x,y,z);
    }
    case 'roof':
      return y<map.york.roof+.2||abs(x+16)<6.22&&abs(z+18)<3.63&&y<map.york.roof+2.8;
  }
  return false;
}

function zoneAt(map,city,tower,{x,y,z}){
  if(tower.active)return tower.label==='CN Tower lobby'?'threshold':'patio';
  if(city.active)return 'hall';
  if(inValley(x,z))return 'valley';
  if(x<-50&&map.west.near(x,z))return 'cut';
  if(map.york.indoors(x,z)&&y>=map.york.roof-.075)return 'roof';
  return '';
}

export function walkCamera(map,city,tower){
  const body=map.player.body;
  // Studio materials are shared with buildings and NPCs. Only the local
  // character gets a translucent variant when the lens is against a wall.
  const parts=[],copies=new Map();
  body.traverse(m=>{
    if(!m.isMesh||m.material.transparent)return;
    if(!copies.has(m.material)){
      const copy=m.material.clone();
      copy.transparent=true;
      copies.set(m.material,copy);
    }
    parts.push([m,m.material,copies.get(m.material)]);
  });
  let faded=false;
  function fade(alpha){
    const blend=alpha>0&&alpha<1;
    if(blend!==faded)for(const [part,solid,soft] of parts)part.material=blend?soft:solid;
    if(blend)for(const material of copies.values())material.opacity=alpha;
    faded=blend;
  }
  let mix=null,range=Infinity,lift=0,lastExit=null;
  const enclosed=(x,z)=>map.forest.indoors(x,z)||map.aquarium.indoors(x,z)||map.airport.indoors(x,z);
  function reset(){
    fade(1);
    mix=null;range=Infinity;lift=0;lastExit=null;
  }
  function update(p,focus,yaw,pitch,requested,dt,reduced){
    let inside=indoorWalk(map,city,tower,p);
    // Enter promptly. Hold the eye view through the first 30 cm outside,
    // so small steps across a threshold don't keep reversing the blend.
    if(inside)lastExit=null;
    else if(mix===1&&!reduced){
      lastExit??={point:p.clone(),elapsed:0};
      inside=lastExit.point.distanceToSquared(p)<.09&&lastExit.elapsed<.16;
      lastExit.elapsed+=dt;
    }
    const target=inside?1:0;
    if(mix===null||reduced||city.moving||tower.moving)mix=target;
    else mix+=Math.sign(target-mix)*min(abs(target-mix),dt/.4);
    const t=smooth(mix);
    // During entry the first probe is already inside the building footprint.
    // Use physical obstructions until the eye reaches the doorway.
    const area=zoneAt(map,city,tower,p);
    const zone=inside&&(!area||area==='hall')?'threshold':area;
    const goal=requested*(1-t)+.085*t;
    focus.y+=.085*t;
    // Blend with the deck rise on all four ramps. Preserve deliberate high and low views.
    const deck=map.bridgeHeight(p.x,p.z);
    if(deck!==null)pitch+=.12*smooth(deck/1.35)*smooth((pitch+.2)/.25)*smooth((.8-pitch)/.3);
    const probe=a=>chaseDistance(map,focus,yaw,a,goal,enclosed,false,zone);
    let d=goal;
    if(t<1){
      const base=probe(pitch);
      // Only lift the chase arm if that clears an obstacle. Never rotate
      // the movement heading or change the user's stored drag angles.
      let want=0;
      // On steep trails a lift can turn an intentional look up at a
      // guardian into a view of the boards underfoot.
      if(!inside&&!(area==='valley'&&pitch<-.2)&&base<min(goal-.15,2.3)){
        let best=base;
        for(const step of [.14,.34,.56]){
          const up=min(step,.88-pitch);
          if(up<=0)break;
          const available=probe(pitch+up);
          if(available>best+.28){want=up;best=available}
          if(best>=min(goal,2.45)||up<step)break;
        }
      }
      lift=reduced||range===Infinity?want:lift+(want-lift)*(1-Math.exp(-10*dt));
      if(lift<.002)lift=0;
      d=lift?probe(pitch+lift):base;
      if(d<base-.3){lift=0;d=base}
      if(d>range&&!reduced&&d-range>.002)d=range+(d-range)*(1-Math.exp(-12*dt));
    }else lift=0;
    range=d;
    const alpha=smooth((d-1.05)/1.08);
    body.visible=alpha>0;
    fade(alpha);
    return {distance:d,pitch:pitch+lift,fov:52+26*t};
  }
  return {update,reset,dispose(){reset();for(const m of copies.values())m.dispose()}};
}


// Local probes cover the eye and near plane. Instant contraction avoids
// seeing through a wall while turning, even with a long zoom distance.
export function chaseDistance(map,focus,yaw,pitch,distance,enclosed,boat=false,zone=''){
  const dx=sin(yaw)*cos(pitch),dz=cos(yaw)*cos(pitch),dy=sin(pitch);
  for(let s=.14;s<distance+.14;s+=.14){
    const x=focus.x+dx*s,y=focus.y+dy*s,z=focus.z+dz*s;
    if(map.airport?.beacon&&y<3.4&&map.airport.occupied(x,z))return max(.08,s-.32);
    if(zone){
      if(walkBlock(map,zone,x,y,z))return max(.08,s-.28);
      continue;
    }
    if(boat&&map.tram.spans(x,z)&&map.tram.underpass(x,z)&&
       y>-.46&&y<map.tram.level(x,z)-.59)continue;
    const parked=map.car&&y<map.car.position.y+1.48*carScale&&insideCar(map.car,x,z)&&
      !insideCar(map.car,focus.x,focus.z);
    // Both cantilevered York porches extend beyond the indoor boundary.
    const porch=abs(x+16)<1.76&&y>2.21&&y<3.07&&
      (z>-14.53&&z<-13.36||z<-21.47&&z>-22.37);
    if(y<-.46||porch||parked||map.cameraBlocked(x,y,z)||enclosed(x,z)||map.york.indoors(x,z)||
      map.obstructed(x,z,y)||map.tram.occupied(x,z)||map.traffic.occupied(x,z,.16)||
      (map.ground(x,z)??-Infinity)>y-.21)return max(.08,s-.28);
  }
  return distance;
}
