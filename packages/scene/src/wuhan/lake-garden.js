import {point} from './layout.js';
import {elevation} from './ring.js';
import {neighbour} from './liuduqiao.js';

const cream=0xf6e8d0,stone=0xaba599,rail=0x344e59;
const {sin,cos,PI}=Math;
export const gardenBeds=[[1080,629],[1096,652],[1104,654],[1146,621],
    [1084,655],[1128,599],[1139,560],[1154,569],[1152,585],[1077,606],[1090,603],[1101,613],[1133,576],[1142,581],[1136,591],[1162,555],[1171,546]];
function chess(kit,root,walls){
  const {group,cyl,box,ball}=kit;
  const [x,z]=point([1129,638]),p=group(x,.086,z,root);
  cyl(0xd3bc98,0,-.071,0,1.99,.142,1.99,p);
  cyl(stone,0,.363,0,.186,.725,.292,p);
  cyl(cream,0,.775,0,.672,.102,.672,p);
  box(0xe7af65,0,.843,0,.795,.03,.729,p);
  for(let i=0;i<10;i++){
    box(0x734331,(i-4.5)*.076,.861,0,.006,.005,.61,p);
    if(i<9)for(const side of [-1,1])box(0x734331,side*.19,.861,(i-4)*.076,.304,.005,.006,p);
  }
  for(const side of [-1,1]){
    cyl(stone,side*1.055,.235,0,.238,.47,.28,p);
    neighbour(kit,p,side*1.055,0,-side*PI/2,side===1?0xdf7544:0x588c8c,true,true);
    for(const [i,j] of [[0,0],[0,3],[1,-1],[2,2],[3,-3],[4,1]]){
      const a=side*(4.5-i)*.076,b=side*j*.076;
      cyl(0xffe7b6,a,.881,b,.035,.036,.035,p);
      cyl(side===1?0xb52f25:0x253747,a,.901,b,.021,.006,.021,p);
    }
  }
  const watcher=neighbour(kit,p,.06,-1.21,0,0x5f759e);
  watcher.rotation.x=.066;
  walls.push([x,z,1.33,.42,1.73],[x,z-1.21,.29,.24,2]);
  for(let i=0;i<2;i++){
    cyl(0xf4edcc,.13+i*.16,.918,.456,.058,.18,.053,p);
    ball(0x745637,.13+i*.16,1.009,.456,.046,.009,.046,p);
  }
}

export function lakeGarden(kit,walls){
  const {group,box,tree,rock,cyl}=kit;
  const root=group();
  root.name='W06 lakeside garden';
  chess(kit,root,walls);
  for(const [i,[u,v]] of gardenBeds.entries()){
    const [x,z]=point([u,v]),y=elevation(x,z);
    tree(x,z,i%4===0?1.18:.87,false,y,false,i%3===0?[0xcc6873,0xff9e9b,0xffd1b9]:[0x397851,0x609a4b,0xa8c95e]);
    walls.push([x,z,.11,.11,y+2]);
    for(let j=0;j<7;j++){
      const a=j*2.4+i,r=.42+j*.069,X=x+r*cos(a),Z=z+r*sin(a),h=elevation(X,Z);
      rock(j%2?0x62a15a:0x448349,X,h+.18,Z,.378,.35,.341,root);
      if(j%2)rock(i%2?0xffbe49:0xf88987,X,h+.495,Z,.125,.098,.115,root);
    }
  }
  for(const [u,v] of [[1106,615],[1099,646],[1121,652]]){
    const [x,z]=point([u,v]),y=elevation(x,z);
    cyl(rail,x,y+.388,z,.086,.78,.086,root);
    box('!#ffdf97',x,y+.876,z,.162,.199,.162,root);
    box(rail,x,y+.991,z,.21,.055,.21,root);
    walls.push([x,z,.102,.102,y+1.038]);
  }

}
