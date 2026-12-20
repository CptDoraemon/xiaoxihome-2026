import {hubY} from './roundabout.js';

const clamp=t=>Math.max(0,Math.min(1,t));
function ease(t){t=clamp(t);return t*t*(3-2*t)}
export const gateX=-63.41,gateZ=50;
export const tunnel=-4.54;
export function roadLevel(x,z){
  // Keep the crossfall flat under the railway. Rise along the river,
  // then level out before the south give-way line.
  if(x< -86)return hubY;
  if(z<=63.5){
    // Start the descent on the skew abutment, then ease into the gate axis.
    const skew=Math.max(-2.72,Math.min(2.72,x+61))*10.46/16.7;
    const run=z-42.1-skew*(1-ease((z-43.8)/4.2));
    return -.86+(tunnel+.86)*clamp(Math.min(z-40,run)/14.1);
  }
  const start=-70.61;
  const d=x>start?7.2*Math.atan2(z-63.5,x-start):7.2*Math.PI/2+start-x;
  return tunnel+(hubY-tunnel)*clamp((d-.4)/25.6);
}

// Terrain and pedestrian surfaces are distinct from the upper road deck.
// The bridge passes above a dry shore for its first two bays.
export function southBank(x,z,base){
  if(z<37||x< -96||x> -47)return base;
  if(x< -77&&z<=63.5)return base;
  if(Math.abs(x-gateX)<3.51&&z>=42)return roadLevel(x,z);
  const west=ease((-x-67.1)/2.5);
  const hill=base+(1.05-base)*ease((x+77)/2.6)*ease((z-43)/5);
  if(z<54){
    const meadow=-.86+west*1.91;
    const terrace=meadow+(hill-meadow)*ease((-x-73.6)/3.2);
    const pavement=roadLevel(x,z);
    const slope=ease((Math.abs(x-gateX)-3.42)/4.7);
    const y=pavement+(terrace-pavement)*slope;
    return base+(y-base)*ease((x+77)/2.5);
  }
  const road=roadLevel(x,z);
  const skirt=ease((x+77)/5);
  const shoulder=ease((z-63.5)/3.6);

  const upper=base+(1.05-base)*ease((x+77)/2.6);
  const apron=upper+(tunnel-upper)*skirt;
  const level=apron+(road-apron)*(skirt+(1-skirt)*shoulder);
  if(z<56.5){
    const entry=southBank(x,53.999,base);
    return entry+(level-entry)*ease((z-54)/2.5);
  }
  return level;
}

// A graded bench under each flight keeps the cross slope out of the steps.
// Endpoints are shared by the path mesh, collision surface and forest mask.
const flights=[
  [[-72,44,1.05],[-77.8,47.5,6.96],[-78.4,49.6,7],[-78.4,52.12,6.96],[-82,52.3,6.6],[-85.4,53.9,1.56]],
  [[-78.4,49.6,7],[-73.91,50,1.05]],
  [[-72,44,1.05],[-73.91,47,1.05],[-73.91,50,1.05],[-75.45,53,2.24],[-81,54.8,2.32]]
];
export const trails=[
  [[-65.7,43.2],[-67.7,43.1],...flights[0],[-86.3,54.8]],
  [[-58.4,43],[-56,42.7],[-53.6,41.8],[-52.6,40.8]],
  flights[1],[...flights[2],[-81,56.7]]
];
const grades=flights.flatMap(points=>points.slice(1).map(([u,v,h],i)=>{
  const [x,z,y]=points[i],dx=u-x,dz=v-z;
  return {x,z,y,dx,dz,dy:h-y,inv:1/(dx*dx+dz*dz)};
}));
export function hillside(x,z,base){
  if(x< -86||x> -70||z<42||z>56.1)return base;
  let best=3.24,level=base;
  for(const g of grades){
    const a=x-g.x,b=z-g.z,t=clamp((a*g.dx+b*g.dz)*g.inv);
    const dist=(a-t*g.dx)**2+(b-t*g.dz)**2;
    if(dist<best){best=dist;level=g.y+t*g.dy}
  }
  const weight=ease((1.68-Math.sqrt(best))/.68)*ease((-x-70)/1.1)*ease((x+86)/1.24)*ease((56.1-z)/1.2);
  return base+(level-base)*weight;
}
