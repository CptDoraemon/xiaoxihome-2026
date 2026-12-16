import {field} from './regions.js';
const {sin,cos,abs}=Math;

export function outskirts(s){
  const {rock,island,random}=s;
  island(...field.point(-54,-42),12,true);
  for(let i=0;i<12;i++){
    const x=random()*400-200,z=-189-random()*62;
    for(let k=-2;k<=2;k++) rock(0xffebe4,x+2*k,9+sin(i)*4+sin(k*13+i),z+cos(k+i),3,2.4-.65*abs(k),2.3);
  }
}
