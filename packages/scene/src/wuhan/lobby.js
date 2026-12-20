import {label} from './shop-sign.js';

const {PI,sin,cos}=Math;
const green=0x126260,navy=0x203654,brass=0xd5a454,white=0xfff1ce,black=0x242335;
const rose=0xa04462,plum=0x542547,light='!#fff0b4';
export const trim=[green,navy,rose,plum];
export const tile=[0xe0deca,0x98b8c7,0xe1b9c4,0x893953];
const accents=[0x57c2ac,0x49b4de,0xff92a3,0xe6ab55];

// Keep both the stair landings and the narrow northern gallery open.
function amenities(kit,p,level,blocks){
  const {box,rock,cyl,rod}=kit;
  function pot(x,d,size,tall){
    const z=-d,r=.197*size,h=.394*size;
    blocks.push([x-r,x+r,d-r,d+r]);
    cyl(trim[level],x,h*.52,z,r,h,r,p);
    cyl(brass,x,h*.117,z,r*1.02,h*.088,r*1.02,p);
    cyl(white,x,h,z,r*1.113,h*.151,r*1.113,p);
    cyl(0x462d23,x,h*1.079,z,r*.97,.012,r*.97,p);
    const leaves=[0x437c45,0x8aba54,0x2a7048,0x609445];
    for(let j=0;j<13;j++){
      const a=j*2.4+x,k=j/13,bend=.17+.93*k;
      const length=size*(tall?.81:.466)*(1-k*.29);
      const dx=sin(a)*sin(bend),dz=cos(a)*sin(bend);
      const y=h+length*.72*cos(bend);
      const u=x+dx*length*.49,v=z+dz*length*.49;
      rod(0x467d43,[x,h,z],[u,y,v],.009*size,p);
      rock(leaves[j%4],u,y,v,.076*size,length*.391,.043*size,p).rotation.set(bend,a,0,'YXZ');
    }
  }
  function bin(x,d){
    blocks.push([x-.194,x+.194,d-.176,d+.176]);
    box(black,x,.352,-d,.376,.661,.346,p);
    box(trim[level],x,.288,-d,.388,.477,.355,p);
    box(brass,x,.069,-d,.396,.031,.36,p);
    box(brass,x,.663,-d,.403,.049,.361,p);
    for(const s of [-1,1]){
      box(0x111820,x,.578,-d+s*.175,.291,.074,.013,p);
      box(white,x,.323,-d+s*.181,.091,.092,.011,p);
      box(white,x,.389,-d+s*.181,.118,.017,.011,p);
      for(let j=-1;j<=1;j++)box(trim[level],x+.023*j,.327,-d+s*.19,.009,.068,.008,p);
    }
  }
  pot(1.862,1.976,.96,level!==2);
  if(!level){
    pot(-1.462,1.896,1.06,true);
    pot(1.784,9.941,.884,false);
    pot(-1.718,3.665,.92,false);
    bin(-1.743,7.716);
    bin(3.52,9.95);
  }else{
    pot(-1.374,1.745,.82,false);
    pot(5.329,8.07,1.03,true);
    bin(4.124,9.688);
  }
}

// Inside faces follow the same tapered outline as the street facade.
export function galleries(kit,hall,outline,levels,fixtures){
  const {box,group,cyl,rod,ball}=kit;
  for(const [i,y] of levels.entries()){
    const band=trim[i],accent=accents[i],h=(levels[i+1]??9.24)-y-.125;
    const floor=group(0,y,0,hall);
    amenities(kit,floor,i,fixtures[i]);
    floor.name=['一楼门厅','二楼音乐回廊','三楼时装回廊','四楼影院回廊'][i];
    for(const [j,[u,d]] of outline.entries()){
      const [v,e]=outline[(j+1)%outline.length];
      if((!i&&d===.566&&e===d)||d===11.5&&e===d)continue;
      const a=Math.atan2(e-d,v-u),w=Math.hypot(v-u,e-d);
      // Inset cladding and picture rails, batched by floor.
      const panel=(c,x,b,z,width,height,depth)=>{
        const px=(u+v)/2+x*cos(a)-z*sin(a),pz=-(d+e)/2-x*sin(a)-z*cos(a);
        box(c,px,b,pz,width,height,depth,floor).rotation.y=a;
      };
      panel([0xffe6c5,0x98c4d4,0xffd7c7,0x734163][i],0,h/2,.118,w-.036,h,.024);
      panel(band,0,.356,.139,w-.057,.711,.028);
      for(const b of [.087,.716,h-.084])panel(brass,0,b,.158,w-.043,.034,.022);
      for(let k=-2;k<=2;k++)panel(accent,k*w*.177,.394,.161,.027,.43,.022);
      if(u>3.8&&v>3.8){
        panel(band,0,1.296,.151,w*.656,.801,.043);
        for(const s of [-1,1]){
          panel(brass,s*w*.28,1.296,.18,.022,.751,.018);
          panel(light,s*w*.238,1.296,.18,.026,.52,.018);
        }
        for(let t=-3;t<=3;t++)panel(t%2?accent:brass,t*.079,1.296,.181,.051,.51-.094*Math.abs(t),.021);
      }
    }
    // A coloured cornice above the stair landing and two vertical wall lights.
    for(const x of [2.279,3.148]){
      box(band,x,1.129,-1.736,.286,1.551,.089,floor);
      for(const s of [-1,1])box(brass,x+s*.118,1.129,-1.796,.016,1.476,.028,floor);
      box(light,x,1.214,-1.805,.079,.811,.041,floor);
      box(accent,x,.631,-1.81,.124,.124,.042,floor).rotation.z=PI/4;
    }
    box(band,3.053,h-.176,-1.741,2.208,.156,.092,floor);
    box(brass,3.053,h-.24,-1.796,2.208,.026,.031,floor);
    // A themed medallion at the west end of each upper gallery.
    if(!i)continue;
    const emblem=group(0,1.058,-.783,floor);
    emblem.rotation.y=PI;
    box(band,0,0,0,1.693,1.409,.051,emblem);
    for(const s of [-1,1]){
      box(brass,s*.805,0,.038,.029,1.354,.021,emblem);
      box(brass,0,s*.657,.038,1.621,.029,.021,emblem);
      for(let j=-2;j<=2;j++)box(accent,s*(.61-.027*Math.abs(j)),j*.088,.047,.244-.056*Math.abs(j),.031,.024,emblem);
    }
    if(i===2){
      rod(brass,[0,.112,.073],[0,.238,.073],.021,emblem);
      for(const s of [-1,1])rod(brass,[0,.112,.073],[s*.273,-.041,.073],.019,emblem);
      kit.part('ring',brass,.048,.278,.073,.059,.061,.25,emblem);
      box(white,0,-.129,.085,.411,.413,.074,emblem);
      for(const s of [-1,1])box(rose,s*.236,-.045,.085,.134,.23,.088,emblem).rotation.z=s*.5;
      for(let j=0;j<3;j++)box(rose,0,-.241+.069*j,.129,.408,.031,.015,emblem);
    }else{
      const disk=(c,x,b,z,r)=>{cyl(c,x,b,z,r,.03,r,emblem).rotation.x=PI/2};
      disk(i===1?black:brass,0,0,.051,.448);
      disk(i===1?accent:black,0,0,.076,.138);
      disk(white,0,0,.096,.037);
      if(i===1){
        for(const r of [.23,.32,.393])kit.part('ring',0x405574,0,0,.073,r,r,.182,emblem);
      }else for(let j=0;j<6;j++)disk(plum,.292*sin(j*PI/3),.292*cos(j*PI/3),.077,.101);
    }
    for(const side of [-1,1]){
      const u=side<0?-.814:1.565;
      for(const d of [3.47,5.674,7.88]){
        box(band,u,.414,-d,.085,.827,.088,floor);
        ball(light,u,.847,-d,.064,.064,.064,floor);
      }
      for(const d of [4.54,6.8]){
        box(band,u,-.119,-d,.141,.214,2.214,floor);
        box(accent,u,-.121,-d,.151,.067,2.195,floor);
        for(let j=-2;j<=2;j++)box(brass,u,-.119,-d+j*.328,.156,.089,.089,floor).rotation.x=PI/4;
      }
    }
  }
}

function mosaic({box,cyl,rock,group},hall){
  const p=group(.492,0,-5.684,hall);
  p.name='中庭拼花石地';
  for(const [j,r] of [1.256,1.182,1.107,.868,.787,.244].entries()){
    cyl([green,brass,navy,white,green,brass][j],0,.017+.0016*j,0,r,.01,r,p);
  }
  for(let j=0;j<24;j++){
    const a=j*PI/12;
    box(j%2?brass:white,.983*cos(a),.029,.983*sin(a),.098,.012,.098,p).rotation.y=PI/4-a;
    if(j%2)continue;
    rock(j%4===0?white:brass,.504*cos(a),.033,.504*sin(a),.274,.009,.094,p).rotation.y=-a;
  }
  for(const side of [-1,1]){
    box(green,side*1.399,.012,0,.069,.012,7.49,p);
    box(brass,side*1.458,.012,0,.021,.012,7.49,p);
  }
}

export function lobby(kit,hall,fixtures){
  const {box,rod,ball,rock,cyl,group}=kit;
  mosaic(kit,hall);
  const p=group(.36,0,-11.201,hall);
  p.name='民众乐园店面';
  fixtures.push([-2.11,3.907,10.243,11.53]);
  box(green,.523,1.354,0,5.873,2.708,.16,p);
  box(brass,.52,2.594,.146,5.79,.081,.124,p);
  box(light,.52,2.532,.13,5.77,.027,.064,p);
  for(let j=0;j<19;j++){
    const x=-1.13+j*.164;
    box(j%2?0x288579:0x1d716d,x,1.226,.118,.149,2.43,.059,p);
  }
  for(const x of [-1.163,1.864,3.286])box(brass,x,1.246,.168,.057,2.492,.107,p);
  label(kit,p,'民 众 乐 园',.331,1.793,.211,2.225,'#0c444c','#ffe6a9',96);
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)box(brass,.33+s*(.693-.076*j),2.321-j*.077,.168,.697-.162*j,.035,.039,p);
    ball(light,.329+s*1.296,1.74,.315,.103,.136,.103,p);
    cyl(brass,.329+s*1.296,1.573,.316,.072,.089,.072,p);
  }
  const dial=group(.33,2.224,.213,p);
  for(const [r,z,c] of [[.283,0,brass],[.251,.035,white]])cyl(c,0,0,z,r,.042,r,dial).rotation.x=PI/2;
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    box(navy,.208*sin(a),.208*cos(a),.062,.018,.049,.017,dial).rotation.z=-a;
  }
  rod(navy,[0,0,.081],[.157,.093,.081],.011,dial);
  rod(navy,[0,0,.081],[-.111,.067,.081],.016,dial);
  ball(brass,0,0,.093,.029,.029,.018,dial);

  box(navy,.33,.389,.621,2.667,.778,.507,p);
  for(let j=-10;j<=10;j++)box(0x238678,.33+j*.126,.391,.879,.104,.612,.023,p);
  box(brass,.33,.758,.647,2.694,.055,.586,p);
  box(white,.33,.821,.647,2.742,.082,.618,p);
  label(kit,p,'服 务 台',.33,.439,.906,1.032,'#124959','#ffe4a7',157);
  const staff=group(.288,0,.391,p);
  box(navy,0,1,0,.361,.486,.263,staff);
  box(white,0,1.16,.14,.15,.149,.017,staff);
  rock(0xffc08c,0,1.389,.02,.17,.192,.159,staff);
  rock(black,0,1.495,-.016,.185,.127,.167,staff);
  ball(black,-.136,1.521,-.073,.089,.091,.089,staff);
  for(const s of [-1,1]){
    ball(black,s*.065,1.393,.156,.014,.019,.016,staff);
    box(rose,s*.043,1.193,.156,.078,.055,.027,staff).rotation.z=s*.34;
    rod(white,[s*.188,1.177,.038],[s*.258,.91,.219],.061,staff);
    rock(0xffc08c,s*.254,.901,.251,.063,.052,.071,staff);
  }
  box(white,-.417,1.064,.66,.486,.372,.262,p);
  box(black,-.415,1.084,.795,.326,.132,.014,p);
  for(let j=0;j<8;j++)box(0x738082,-.55+.038*j,1.087,.805,.014,.096,.012,p);
  for(let j=0;j<4;j++)box(j%2?rose:white,.853,.879+j*.019,.748,.25,.017,.257,p).rotation.y=.24;
  cyl(navy,1.389,.981,.632,.098,.24,.098,p);
  for(let j=0;j<7;j++){
    const a=j*2.4;
    rod(green,[1.389,1.031,.632],[1.389+.109*cos(a),1.234+.078*sin(a),.632+.09*sin(a)],.009,p);
    rock(j%2?0xf76a6e:white,1.389+.109*cos(a),1.239+.078*sin(a),.632+.09*sin(a),.072,.078,.067,p);
  }
  // Two inset lines of warm light pick up the border of the floor medallion.
  for(const x of [-.924,1.902])for(const d of [2.378,9.147]){
    box(green,x,2.72,-d,.153,.06,2.041,hall);
    box(light,x,2.686,-d,.046,.019,1.978,hall);
  }
  const directory=group(2.577,0,.151,p);
  box(navy,0,1.315,0,1.228,1.941,.078,directory);
  for(const [i,line] of ['1F　中庭舞台','2F　音乐天地','3F　时尚衣橱','4F　环艺影城'].entries()){
    label(kit,directory,line,0,.732+i*.375,.056,1.107,['#16514c','#193764','#a64762','#672137'][i],'#fff1ba',138);
  }
  label(kit,directory,'楼 层 导 览',0,2.095,.071,1.096,'#1d2734','#ffca71',119);
}
