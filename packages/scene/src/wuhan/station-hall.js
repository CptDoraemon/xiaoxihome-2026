import {streetView} from './metro-mouth.js';
import {amenities} from './metro-life.js';
import {stationArt} from './metro-art.js';
import {platform} from './metro-platform.js';
import {metro} from './streets.js';
import {label} from './shop-sign.js';

const {cos,sin,PI}=Math;
const cream=0xece1c8,steel=0x486673,brass=0xd39b4a,brick=0xa34f3a,jade=0x12868a;
const lit='!#fff6d8',night=0x162637;
const themes=[
  ['#185a78',0x267b92,'武胜路  ·  过早街','汉水便利店'],
  ['#923f29',brick,'江汉路  ·  步行街','江城印记'],
  ['#196652',0x24795d,'螃蟹岬  ·  东湖','湖光']
];

export function stationHall(kit,i,scene){
  const {box,rod,cyl,rock,group}=kit,{name,x,z}=metro[i];
  const g=group(x,-9,z,scene),[bg,accent,exit,shop]=themes[i];
  g.userData.outside=streetView(kit,g,i);
  g.name=name+'站';
  const escalators=[],lifts=[];
  g.userData.access={escalators,lifts};
  function panel(text,u,y,v,w,angle=0){
    label(kit,g,text,u,y,v,w,bg).rotation.y=angle;
  }
  function rail(x,y,z,length,a){
    const r=group(x,y,z,g);r.rotation.y=a;
    box(brass,0,.95,0,length,.069,.068,r);
    box(steel,0,.27,0,length,.053,.046,r);
    for(let k=0;k<=6;k++)box(steel,length*(k/6-.5),.49,0,.04,.98,.04,r);
  }
  // The gallery and gate hall share a void. Each stair occupies a
  // two-unit strip along the outside of the landing below it.
  for(const y of [0,-4,-8]){
    for(const side of [-1,1]){
      if(y!==-8)box(cream,side*8,y+1.94,0,.18,4,12,g);
      if(y!==-8)box(accent,side*7.88,y+.47,0,.1,.48,12,g);
      if(y===-8){
        box(cream,side<0?-8:19,y+1.88,1.56,.18,3.76,8.86,g);
        box(0xcabca4,5.5,y+1.88,side*6,27,3.76,.18,g);
      }else if(y===0&&side===1){
        for(const k of [-1,1])box(0xcabca4,k*4.66,1.88,6,6.68,3.76,.18,g);
        box(0x33404d,0,3.374,6,2.64,.773,.18,g);
      }else box(0xcabca4,0,y+1.88,side*6,16,3.76,.18,g);
      for(const u of [-6,-3,0,3,6])box(lit,u,y+3.77,side*4.45,2.55,.055,.16,g);
      if(y!==-8||side>0)box(0xd5c6ae,0,y-.115,side*4.5,16,.23,3,g);
      if(y!==-8||side>0)box(brass,0,y+.012,side*3.39,15.64,.018,.082,g);
      if(y!==-8||side>0)for(let j=-7;j<=7;j++)box(0xb3a288,j,y+.006,side*4.5,.014,.008,2.94,g);
      if(y!==-8&&side===1){
        const sx=y===0?6.85:-6.85,run=y===0?6:4.14;
        const belt=group(sx,y,3,g);
        const steps=y===0?24:20;
        const duration=Math.hypot(run,4)/2.85;
        escalators.push({belt,run,sx,steps,duration});
        for(const sign of [-1,1]){
          const x=sx+sign*.971;
          const casing=group(x,y-1.615,3-run/2,g);
          casing.rotation.x=-Math.atan2(4,run);
          const length=Math.hypot(4,run);
          box(steel,0,0,0,.116,.677,length,casing);
          box(accent,0,.083,0,.126,.226,length,casing);
          box(lit,0,.322,0,.132,.028,length,casing);
          rod(night,[x,y+.87,3],[x,y-3.13,3-run],.063,g);
          for(const end of [0,1]){
            const h=y-4*end,v=3-run*end,d=end?-1:1;
            box(steel,x,h+.378,v+d*.147,.148,.748,.334,g);
            rod(night,[x,h+.87,v],[x,h+.87,v+d*.277],.063,g);
            rod(night,[x,h+.87,v+d*.277],[x,h+.715,v+d*.336],.063,g);
            box('!#58ffc3',x,h+.584,v+d*.324,.102,.079,.024,g);
          }
        }
        // A recessed skirt covers the return gap under the upper comb.
        box(steel,sx,y-.121,2.881,1.823,.209,.246,g);
        for(let j=0;j<steps;j++){
          const v=-(j+.5)*run/steps;
          box(0x475766,0,-4*j/steps-.122,v,1.802,.244,run/steps,belt);
          box(0xffbb37,0,-4*j/steps+.005,v-.41*run/steps,1.78,.011,.026,belt);
        }
        for(const end of [0,1]){
          const v=3-run*end+(end?-.197:.197);
          box(steel,sx,y-4*end+.015,v,1.804,.028,.402,g);
          for(let j=-8;j<=8;j++)box(night,sx+j*.101,y-4*end+.033,v,.012,.009,.327,g);
        }
      }
    }
    const lift=group(-4.85,y,5.715,g);
    box(steel,0,1.32,0,1.98,2.64,.28,lift);
    const leaves=[];
    box(night,0,1.109,-.15,1.594,2.216,.031,lift);
    for(const side of [-1,1]){
      const leaf=group(.397*side,1.104,-.196,lift);
      leaves.push(leaf);
      box(0xc2cdd0,0,0,0,.779,2.21,.045,leaf);
      box(steel,-side*.357,0,-.026,.029,2.204,.014,leaf);
      box(brass,.823*side,1.104,-.173,.042,2.24,.05,lift);
    }
    const display=group(0,2.417,-.16,lift);
    display.rotation.y=PI;
    const stops=y===0?'B3  ·  B2':y===-4?'B3  ·  B1':'B2  ·  B1';
    label(kit,display,'电梯  B'+(1-y/4),0,0,0,1.34,bg);
    label(kit,display,stops,0,-.365,.099,1.414,bg);
    for(const side of [-1,1])box(brass,side*.895,1.314,-.201,.041,.344,.053,lift);
    const lamp=group(.914,1.18,-.168,lift);
    box('!#59ffb0',0,0,0,.08,.11,.06,lamp);
    lifts.push({lamp,open(amount){
      for(const [i,leaf] of leaves.entries()){
        leaf.scale.x=1-.98*amount;
        leaf.position.x=(i?1:-1)*(.397+.382*amount);
      }
    }});
    if(y===0){
      for(const s of [-1,1]){
        box(cream,s*4.4,-.115,0,2.8,.23,6,g);
        rail(s*3,0,0,6,PI/2);
        rail(0,0,s*3,6,0);
      }
      box(cream,-6.9,-.115,0,2.2,.23,6,g);
      rail(5.84,0,0,6,PI/2);
    }else{
      box(cream,y===-4?1.1:0,y-.115,0,y===-4?13.8:16,.23,6,g);
      if(y===-4)rail(-5.84,-4,0,6,PI/2);
    }
  }
  box(0x4c433a,0,4.05,0,16,.15,12,g);
  box(i===1?'!#75c2f4':'!#a5dbe2',0,3.938,0,11,.05,7.5,g);
  if(i!==1)for(let j=0;j<11;j++)rock('!#ecf8fa',4*sin(j*7),3.89,2.46*cos(j*4),.65+.44*sin(j),.054,.4,g);
  for(let j=-3;j<=3;j++)box(cream,j*1.77,3.8,0,.067,.074,7.58,g);
  for(const s of [-1,1]){
    panel(s===1?'A 出口  '+exit:'B1  '+name+'站',0,s>0?3.34:2.6,5.78*s,s>0?2.94:4.15,s>0?PI:0);
    for(const u of [-4.55,4.55]){
      cyl(accent,u,-.17,s*2.83,.223,7.65,.223,g);
      for(const h of [-3.8,-.51,.17,3.49])cyl(brass,u,h,s*2.83,.306,.193,.306,g);
    }
  }
  panel('B2  ↓  乘车',6.63,2.19,2.96,2.19);
  panel('B3  ↓  站台',-6.63,-1.81,2.96,2.19);
  panel('B2  ↑  出口',-6.63,-6,-1.14,2.19,PI);
  panel('B1  ↑  出口',6.63,-2,-3.03,2.19,PI);

  // Street-specific motifs continue around the side walls at eye level.
  for(const side of [-1,1]){
    const mural=group(7.79*side,1.82,0,g);
    mural.rotation.y=-side*PI/2;
    box(accent,0,0,0,7.92,1.86,.055,mural);
    for(let j=-9;j<=9;j++){
      const u=j*.39;
      if(i===0){
        box(cream,u,-.4,.058,.19,.67,.056,mural);
        box(brass,u,.21,.071,.087,1.26,.055,mural).rotation.z=j%2?.66:-.66;
      }else if(i===1){
        const h=.57+.37*sin(j*5);
        box(cream,u,-.75+h/2,.071,.34,h,.078,mural);
        for(let k=0;k<2;k++)box(brass,u,-.65+h*k*.42,.124,.13,.095,.041,mural);
      }else{
        for(const k of [-1,0,1])box(k?0x72b7a4:cream,u,k*.32+.21*cos(j*.76),.071,.43,.077,.049,mural).rotation.z=-.36*sin(j*.76);
      }
    }
    label(kit,mural,['汉水桥影','百年街市','东湖碧波'][i],0,.32,.15,2.56,bg);
  }

  // Ticket machines and a counter of souvenirs behind the upper balcony.
  for(let j=0;j<3;j++){
    const u=-5.82+j*.95;
    box(steel,u,.96,-5.4,.84,1.92,.74,g);
    box('!#b1edf5',u,1.36,-5.01,.65,.53,.04,g);
    box(night,u,.83,-4.99,.38,.085,.061,g);
    box(brass,u+.22,.55,-4.98,.137,.12,.05,g);
  }
  panel('自动售票',-4.87,2.32,-5.01,2.67);
  box(accent,3.99,1.4,-5.72,4.4,2.8,.22,g);
  panel(shop,4,2.52,-5.32,3.16);
  for(let k=0;k<2;k++){
    box(brass,4,1.09+k*.58,-5.27,4,.077,.58,g);
    for(let j=0;j<8;j++)box([0xabe6de,0xf7d297,0xe88b66][(j+k)%3],2.34+j*.47,1.34+k*.58,-5.35,.35,.4,.079,g);
  }
  box(0x835436,4,.41,-4.85,4.45,.82,.57,g);
  box(cream,4,.86,-4.85,4.57,.13,.67,g);
  for(let k=0;k<3;k++){
    const u=2.66+k*1.31;
    box(jade,u,1,-4.85,.87,.16,.26,g);
    box(cream,u,1.15,-4.85,.69,.15,.22,g);
    for(let j=-2;j<=2;j++)box(night,u+j*.122,1.16,-4.73,.076,.076,.031,g);
  }

  // Miniature river and a skyline under the skylight.
  cyl(accent,0,-3.64,0,2.11,.72,2.11,g);
  cyl(0x52b1c7,0,-3.251,0,2.05,.061,2.05,g);
  if(i!==2)for(const side of [-1,1]){
    for(let k=-3;k<=3;k++){
      if(i===1&&k===0)continue;
      const h=.36+Math.abs(sin(k*11+i+side));
      box(k%2?0xcb9264:0xe4cf9e,k*.38,-3.22+h/2,side*1.16,.32,h,.45,g);
    }
    for(let k=-2;k<=2;k++)box(steel,k*.67,-3.05,side*.21,.11,.38,.061,g);
  }
  if(i!==2){
    box(brick,0,-2.83,0,3.72,.106,.58,g);
    cyl(cream,-1.53,-2.12,.64,.069,2.22,.069,g);
    cyl(steel,-1.53,-1.41,.64,.218,.223,.218,g);
    for(let k=0;k<4;k++)kit.cone(brass,1.57,-3.04+k*.32,-.72,.51-k*.05,.44,.51-k*.05,g);
  }
  for(let k=-2;k<=2;k++){
    box(steel,k*1.3,-3.58,3.96,.31,.85,1.18,g);
    box('!#52edb8',k*1.3,-3.128,4.32,.2,.061,.31,g);
    box(0x98714a,k*1.83,-2.48,-5.78,1.76,2.72,.19,g);
    for(let j=-3;j<=3;j++){
      const h=1+.67*sin(k*4+j);
      box(0xe7bf84,k*1.83+j*.23,-3.61+h/2,-5.6,.205,h,.21,g);
    }
  }
  panel('B2  '+name+'  ·  乘车 →',0,-1.026,3.55,3.86);
  for(let j=-2;j<=2;j++){
    const u=j*2.72;
    box(accent,u,-7,5.64,.49,2,.42,g);
    if(j<2)for(let k=0;k<13;k++){
      const a=(k+.5)*PI/13;
      box(i===1?brick:accent,u+1.36+1.36*cos(a),-6+1.36*sin(a),5.64,.46,.323,.442,g).rotation.z=a;
    }
    if(j<2)for(let k=0;k<7;k++){
      const h=.43+1.1*Math.abs(sin(j+k*.6+i));
      box(k%2?0xd88b5d:brass,u+.49+k*.29,-7.81+h/2,5.79,.26,h,.063,g);
    }
  }
  panel('B3   '+name+'站',0,-5.33,5.37,3.62,PI);
  box(0xffba35,0,-7.977,-2.58,15.88,.028,.223,g);
  // A single platform extends east for the second coach.
  box(cream,13.5,-8.115,1.5,11,.23,9,g);
  box(cream,13.5,-4.115,0,11,.23,12,g);
  box(0xffba35,13.5,-7.977,-2.58,11,.028,.223,g);
  box(0x292f39,5.5,-8.59,-4.48,27,.22,2.96,g);
  for(const z of [-5.12,-3.68])box(steel,5.5,-8.29,z,27,.142,.089,g);
  for(let j=-7;j<=18;j++)box(0x655546,j,-8.424,-4.4,.21,.119,2.3,g);
  g.userData.life=amenities(kit,g,i);
  const art=group(0,0,0,g);
  g.userData.art=art;
  stationArt(kit,art,i);
  g.userData.platform=platform(kit,g);
  return g;
}
