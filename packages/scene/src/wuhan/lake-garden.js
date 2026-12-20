import {lakeSuite} from './lake-suite.js';
import {point} from './layout.js';
import {elevation} from './ring.js';
import {neighbour} from './liuduqiao.js';

const cream=0xf6e8d0,stone=0xaba599,rail=0x344e59,glass=0x40647b;
const {sin,cos,PI}=Math;
function tower(kit,walls,root,night,u,v,levels,accent){
  const {box,group,rock}=kit;
  const [x,z]=point([u,v]),y=elevation(x,z)+.14;
  const p=group(x,y,z,root),height=2.13+levels*1.57;
  const scale=levels===7?.89:1;
  p.scale.set(scale,1,scale);
  walls.push([x,z,1.62*scale,1.41*scale,y+height+.65]);
  box(stone,0,.84,0,3.24,2.52,2.82,p);
  box(cream,0,(height+2.1)/2,0,3.21,height-2.1,2.8,p);
  box(accent,0,height/2+.53,-1.36,1.16,height-.6,.47,p);
  box(accent,0,height+.11,0,3.47,.22,3.06,p);
  if(levels===7){
    box(cream,0,height+.44,-.52,1.54,.72,1.23,p);
    box(rail,0,height+.86,-.52,1.76,.12,1.39,p);
  }
  for(const s of [-1,1]){
    box(accent,s*1.494,height/2,1.38,.224,height,.19,p);
    box(rail,s*.338,.96,1.428,.645,1.92,.061,p);
    box(glass,s*.338,1.02,1.47,.56,1.52,.033,p);
    box(cream,s*.081,.94,1.5,.033,.42,.045,p);
    box('!#ffdb94',s*.911,1.45,1.46,.113,.29,.115,p);
  }
  box(rail,0,2.04,1.64,2.43,.141,.94,p);
  box(cream,0,.024,1.65,2.18,.113,.52,p);
  for(let i=0;i<levels;i++){
    const h=2.95+i*1.57;
    for(const s of [-1,1]){
      const a=s*.69;
      box(glass,a,h,1.419,1.03,1.01,.062,p);
      box(glass,s*1.091,h,-1.42,.88,.82,.057,p);
      for(const d of [-.76,.76])box(glass,s*1.62,h,d,.062,.88,.675,p);
      if((i*7+s*3+levels)%5<2){
        box('!#ffd698',x+a*scale,y+h,z+1.46*scale,.996*scale,.975,.02,night);
        box('!#ffe5ae',x+s*1.66*scale,y+h,z-.76*scale,.02,.85,.645*scale,night);
      }
      box(cream,a,h,1.484,.053,1.02,.035,p);
      box(cream,s*1.68,h,-.76,.03,.91,.041,p);
      if((i%2?1:-1)===s){
        box(cream,a,h-.547,1.63,1.352,.115,.612,p);
        for(const d of [-.62,.62])box(rail,a+d,h-.216,1.91,.05,.619,.05,p);
        box(0x78a7a6,a,h-.31,1.903,1.21,.361,.048,p);
        box(rail,a,h+.074,1.912,1.32,.062,.08,p);
        if(i%3!==1){
          box(0xb46237,a,h-.053,1.93,.78,.19,.18,p);
          for(let j=-1;j<=1;j++)rock(j?0x629448:0xf58b79,a+j*.25,h+.098,1.939,.161,.141,.124,p);
        }
      }else box(accent,a,h-.55,1.469,1.13,.103,.186,p);
    }
  }
  return p;
}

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

export function lakeGarden(kit,walls,body){
  const {group,box,tree,rock,cyl}=kit;
  const root=group(),night=group(0,0,0,root);
  root.name='W06 lakeside garden';
  tower(kit,walls,root,night,1092,610,7,0xb66549);
  const suite=lakeSuite(kit,body,tower(kit,walls,root,night,1136,578,8,0x457879));
  chess(kit,root,walls);
  const beds=[[1080,629],[1096,652],[1104,654],[1146,621],
    [1084,655],[1128,599],[1139,560],[1154,569],[1152,585],[1077,606]];
  for(const [i,[u,v]] of beds.entries()){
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
  return {suite,night,light(sun){night.visible=sun<.86}};
}
