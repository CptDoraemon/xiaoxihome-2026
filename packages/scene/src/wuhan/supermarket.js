import {point} from './layout.js';
import {elevation} from './ring.js';
import {label} from './shop-sign.js';
import {neighbour} from './liuduqiao.js';

const [x,z]=point([281,683]),floor=.35;
const blue=0x164492,red=0xd52734,white=0xfff4df,steel=0x657785,ink=0x233b50;
const glow='!#fff6d9',green=0x398060;
const site=(u,v,h=0)=>[x+u,floor+h,z+v];
const steps=9;
function grade(a,b,base){
  const u=Math.abs(a-x),v=Math.abs(b-z);
  if(v>5.4||u>6.8)return base;
  if(u<=5)return floor-.12;
  if(v>1.48)return base;
  const t=Math.ceil((u-5)*steps/1.8)/steps;
  return floor-.12+(base+.12-floor)*t;
}

export function supermarket(kit,walls){
  const {box,group,ball,rod}=kit;
  const g=group(x,floor,z),stock=group(0,0,0,g);
  const block=(color,u,h,v,w,y,d,parent=g)=>box(color,u,h,v,w,y,d,parent);
  function solid(u,v,w,d,h){
    walls.push([x+u,z+v,w/2,d/2,floor+h]);
  }
  block(0xb7b5ae,0,-.68,0,10,1.32,10.8);
  for(let i=-4;i<=4;i++)for(let j=-5;j<=5;j++)
    block((i+j)%2?0xe6ddcc:0xf4ead7,i*1.1,-.01,j*.97,1.095,.02,.966);
  for(const s of [-1,1]){
    block(white,0,1.88,s*5.29,10,3.76,.22);
    solid(0,s*5.29,10,.22,4.3);
    for(let i=-4;i<=4;i++)block(0xbed0d4,i,1.91,s*5.415,.046,3.78,.06);
    block(blue,0,3.19,s*5.46,10,.63,.14);
    block(red,0,2.78,s*5.46,10,.11,.14);
    const face=group(s*4.9,0,0,g);
    face.rotation.y=s*Math.PI/2;
    for(const side of [-1,1]){
      solid(s*4.9,side*3.44,.2,3.92,4.3);
      block(0x376382,side*3.44,1.24,0,3.92,2.48,.18,face);
      for(let j=0;j<4;j++){
        block(0x6392a9,side*(1.97+j*.98),1.37,0,.89,1.94,.216,face);
        block(white,side*(1.52+j*.98),1.34,0,.056,2.31,.25,face);
      }
      block(red,side*3.44,1.01,0,3.92,.081,.25,face);
      block(white,side*1.48,1.28,0,.09,2.56,.32,face);
    }
    block(white,0,3.24,0,10.13,1.54,.44,face);
    block(blue,0,3.95,.23,10.16,.17,.11,face);
    block(red,0,2.58,.23,10.16,.105,.13,face);
    label(kit,face,'家乐福',.62,3.31,.247,3.22,'#fff8ea','#114099',159);
    // Faceted red and blue arrows around the white C.
    for(const k of [-1,1])block(k<0?red:blue,-1.61+k*.244,3.29,.267,.637,.637,.059,face).rotation.z=Math.PI/4;
    ball(white,-1.61,3.29,.309,.272,.436,.022,face);
    ball(blue,-1.454,3.29,.338,.135,.14,.017,face);
    block(blue,0,2.419,.61,5.54,.11,1.32,face);
    block(glow,0,2.341,.99,4.96,.027,.075,face);
    label(kit,face,s<0?'入口':'出口',0,2.215,1.272,1.1,'#144393','#ffffff',168);
    for(let i=0;i<steps;i++){
      const d=5.1+i*.2,h=grade(x+s*d,z,elevation(x+s*d,z))+.12-floor;
      block(0xc5b8a3,s*d,h-.62,0,.202,1.24,2.96);
    }
    for(const v of [-1.46,1.46]){
      const h=elevation(x+6.39*s,z)+.12-floor;
      for(const [u,y] of [[5,0],[6.39,h]])block(steel,s*u,y+.43,v,.05,.86,.05);
      rod(steel,[5*s,.86,v],[6.39*s,h+.86,v],.036,g);
      solid(5.695*s,v,1.39,.05,.87);
    }
  }
  block(0xe1e4dd,0,3.84,0,10.07,.22,10.87);
  for(const v of [-4,-2,0,2,4]){
    block(steel,0,3.67,v,9.72,.12,.084);
    for(const u of [-3,0,3])block(glow,u,3.58,v,2.33,.067,.173);
  }
  for(const u of [-3.6,-2.3,2.8]){
    block(steel,u,4.16,3.8,1.11,.48,1.16);
    for(let i=-3;i<=3;i++)block(ink,u,4.41,3.8+i*.13,.91,.022,.054);
  }
  const products=[0xec522b,0xf1a514,0x83ba43,0x416f39,0xfece39,0xb34454];
  for(const s of [-1,1]){
    // Low produce tables leave a sightline to the opposite door.
    const v=s*1.94;
    solid(-2,v,2.76,1.26,.94);
    block(green,-2,.356,v,2.76,.712,1.26);
    for(let i=0;i<3;i++){
      const u=-2.91+i*.91,color=products[i+(s>0?3:0)];
      block(0xc88947,u,.743,v,.896,.155,1.22);
      for(let a=-1;a<=1;a++)for(let b=-2;b<=2;b++){
        const top=a===0&&Math.abs(b)<2;
        ball(color,u+a*.244,.889+(top?.112:0),v+b*.216,.131,.124,.127,stock);
        if(top)ball(0x418535,u+.056,1.122,v+b*.216,.056,.027,.035,stock);
      }
      block(0xffdf57,u,.671,v-s*.659,.49,.172,.035);
      label(kit,stock,['2.98','3.50','1.99','1.68','2.50','3.98'][i+(s>0?3:0)],u,.69,v-s*.686,.445,'#ffdf57','#b91418',160).rotation.y=s>0?Math.PI:0;
    }
    const sign=group(-2,2.81,v,g);
    sign.rotation.y=-Math.PI/2;
    label(kit,sign,s>0?'新鲜蔬菜':'时令水果',0,0,0,1.75,'#227558');
    for(const k of [-1,1])block(steel,-2,3.375,v+k*.69,.02,.718,.02);
    // Wall shelves and a shorter gondola for drinks and groceries.
    for(const [u,v0,w,levels] of [[0,4.84*s,8.86,4],[.61,2.39*s,.94,3]]){
      solid(u,v0,w,.64,levels*.48+.22);
      block(white,u,levels*.24,v0+s*.284,w,levels*.48,.09);
      for(let j=0;j<levels;j++){
        const h=.17+j*.476;
        block(steel,u,h,v0,w,.07,.64);
        block(j%2?red:blue,u,h,v0-s*.331,w,.075,.021);
        const n=Math.floor(w/.302);
        for(let i=0;i<n;i++){
          const a=u+(i-(n-1)/2)*.302,color=[red,blue,green,0xf5b728,0x67c4ce,0xf0743a][(Math.floor(i/4)+j+(s>0?1:0))%6];
          if(s<0&&j>0){
            kit.cyl(j===1?0x873527:color,a,h+.167,v0,.112,.256,.112,stock);
            kit.cyl(red,a,h+.348,v0,.062,.105,.062,stock);
            kit.cyl(j===1?red:white,a,h+.176,v0,.117,.117,.117,stock);
            continue;
          }
          block(color,a,h+.214,v0,.258,.354,.36,stock);
          block(white,a,h+.24,v0-s*.187,.198,.11,.017,stock);
        }
      }
    }
    label(kit,g,s>0?'休闲食品':'酒水饮料',0,2.493,s*5.137,2.39).rotation.y=s>0?Math.PI:0;
    const lane=group(2.52,0,s*1.62,g);
    solid(2.52,s*1.62,2.19,.72,1.37);
    block(blue,0,.43,0,2.19,.86,.72,lane);
    block(ink,0,.883,0,2.21,.064,.74,lane);
    block(steel,.27,1.032,0,.084,.302,.074,lane);
    block(ink,.27,1.274,0,.52,.37,.106,lane);
    block(0x76d8ca,.27,1.276,-s*.057,.426,.25,.02,lane);
    block(0xffc53a,-.68,1.058,0,.23,.28,.29,lane);
    block(red,-.338,1.093,0,.22,.36,.217,lane);
    neighbour(kit,g,2.64,s*2.36,s>0?Math.PI:0,red);
    solid(2.64,s*2.36,.44,.42,1.78);
    block(blue,3.39,1.73,s*1.62,.068,1.81,.068);
    label(kit,g,s>0?'02 收银':'01 收银',3.33,2.59,s*1.62,1.46).rotation.y=-Math.PI/2;
  }
  neighbour(kit,g,-2.24,3.49,Math.PI+.3,0x9465a7);
  solid(-2.24,3.49,.44,.42,1.78);
  // Nested wire trolleys beside the entrance, outside the through aisle.
  for(let j=0;j<3;j++){
    const cart=group(-4.16,0,2.21+j*.47,stock);
    for(const k of [-1,1]){
      for(const end of [-1,1])ball(ink,k*.208,.087,end*.296,.038,.087,.087,cart);
      rod(steel,[k*.213,.13,-.34],[k*.213,.13,.34],.023,cart);
      rod(steel,[k*.213,.13,-.34],[k*.213,.97,-.48],.023,cart);
      for(let n=0;n<5;n++)rod(steel,[k*.21,.46,n*.164-.393],[k*.243,.819,n*.19-.427],.013,cart);
      for(const h of [.46,.635,.817])block(steel,k*.224,h,-.06,.027,.023,.753,cart);
      block(steel,0,.811,k*.38-.06,.498,.023,.026,cart);
    }
    block(steel,0,.458,-.061,.449,.028,.677,cart);
    block(red,0,.974,-.48,.522,.061,.067,cart);
  }
  solid(-4.16,2.63,.49,1.83,1);
  return {site,grade,overhead(p){
    const u=Math.abs(p.x-x),v=Math.abs(p.z-z);
    return u<5.12&&v<5.46&&p.y>floor+3.42||
      u>=4.96&&u<6.24&&v<2.78&&p.y>floor+2.06&&p.y<floor+2.56;
  },detail(camera){
    stock.visible=Math.abs(camera.x-x)<15&&Math.abs(camera.z-z)<15&&camera.y<9;
  }};
}
