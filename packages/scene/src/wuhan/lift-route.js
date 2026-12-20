import {point} from './layout.js';

const [x,z]=point([1300,487]),[a,b]=point([1184,848]);
export const length=Math.hypot(a-x,b-z)-1.42,angle=Math.atan2(a-x,b-z);
const c=Math.cos(angle),s=Math.sin(angle);
export const summit=14.86;
export const world=(u,d)=>[x+c*u+s*d,z+c*d-s*u];
export const local=(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c];

// The upper bullwheel sits on a shoulder. The last flight meets the
// existing summit path just south of the unloading apron.
export function terrace(X,Z,h){
  if(Math.abs(X-a)>7||Math.abs(Z-b)>8)return h;
  const [u,d]=local(X,Z);
  const v=d-length;
  const k=Math.max(0,Math.min(1,(v-.99)/1.47));
  // Ease the station into a narrow landing by the original summit path.
  const width=Math.max(0,Math.min(1,(v-1)/1.4));
  const fade=Math.max(0,Math.min(1,(4.47-2.06*width-Math.abs(u))/(1.65-1.07*width),(v+4.9)/2.1,(4.34-v)/.45));
  return h+(summit+(17-summit)*k-h)*fade;
}
export function corridor(X,Z){
  const [u,d]=local(X,Z);
  return Math.abs(u)<3.65&&d>=-4&&d<=length+2.2;
}
