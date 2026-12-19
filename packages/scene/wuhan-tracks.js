import {route,circuit,station} from './src/wuhan/ring.js';
import {parcels} from './src/wuhan/layout.js';

// Start by Wusheng Road and wrap through station zero on the Hanyang bend.
function nearest(id){
  const [x,z]=parcels.find(p=>p.id===id).entry;
  const distance=p=>Math.hypot(p.x-x,p.z-z);
  return route.reduce((a,b)=>distance(a)<distance(b)?a:b).s;
}
export const start=nearest('H16');
export const finish=circuit+nearest('W02');
export const sidewalk=s=>station(s,2.68);
