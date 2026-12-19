import {point} from './layout.js';
import {elevation} from './ring.js';

const {PI,cos,sin}=Math;
const iron=0x244357,stone=0xe5d5b9,cream=0xffefcb,jade=0x107980;
const glass=0x436879,wood=0xbb6530,red=0xc23629,brass=0xf4aa38;

function entrance(kit,parent){
  const {T,box,rod,sign}=kit;
  // The station mouth opens west onto the pedestrian spine. Keep the level
  // landing outside the station footprint for the later underground transfer.
  parent.name='武胜路地铁口';
  box(iron,0,.033,0,3.7,.19,1.96,parent);
  box(0x152e43,0,.139,0,3.55,.033,1.72,parent);
  for(let j=0;j<6;j++)box(0x849597,-1.78+j*.22,.16,0,.022,.014,1.66,parent);
  for(const s of [-1,1]){
    box(stone,0,.35,s*.925,3.7,.81,.136,parent);
    box(iron,0,.78,s*.925,3.74,.07,.16,parent);
    rod(brass,[-1.88,.87,s*.78],[.24,.32,s*.78],.036,parent);
    for(const x of [-1.45,-.52,.41,1.34])box('!#ffdc80',x,.48,s*.85,.21,.09,.03,parent);
  }
  box(stone,1.8,.36,0,.13,.8,1.9,parent);
  const cover=new T.Mesh(new T.CylinderGeometry(1,1,3.86,14,1,true,-PI/2,PI),
    new T.MeshStandardMaterial({color:0x22bad0,transparent:true,opacity:.53,depthWrite:false,side:T.DoubleSide}));
  cover.rotation.z=PI/2;
  cover.rotation.x=-PI/2;
  cover.scale.set(1,1,.67);
  cover.position.y=1.76;
  parent.add(cover);
  for(let j=0;j<=5;j++){
    const x=-1.91+j*.764;
    for(const s of [-1,1])box(jade,x,1.24,s*.967,.068,1.12,.066,parent);
    const arch=a=>[x,1.76+.67*sin(a),cos(a)];
    for(let k=0;k<14;k++)rod(jade,arch(k*PI/14),arch((k+1)*PI/14),.034,parent);
  }
  for(const a of [0,PI/4,PI/2,3*PI/4,PI])box(jade,0,1.76+.67*sin(a),cos(a),3.91,.055,.065,parent);
  box(iron,-1.92,2,0,.09,.38,1.55,parent);
  sign('武 胜 路',-1.975,2,0,1.52,parent).rotation.y=-PI/2;
  box(iron,-1.77,1.63,.97,.069,3.06,.065,parent);
  box(0x1542a0,-1.77,2.94,.97,.59,.59,.59,parent);
  for(const a of [0,-PI/2,PI/2,PI]){
    const label=sign('M',-1.77+.3*sin(a),2.94,.97+.3*cos(a),.56,parent,'#ffffff');
    label.rotation.y=a;
  }
  for(const s of [-1,1]){
    sign('武 胜 路',0,1.56,s*1.012,2,parent).rotation.y=s<0?PI:0;
  }
}

function shelter(kit,parent){
  const {box,sign,rod}=kit;
  parent.name='武胜路公交站';
  for(const x of [-1.44,1.44]){
    box(iron,x,1.07,0,.088,2.14,.09,parent);
    rod(iron,[x,1.61,0],[x,2.1,.7],.037,parent);
    box(iron,x,2.1,.24,.11,.12,1.47,parent);
  }
  box(iron,0,2.17,.28,3.42,.13,1.52,parent);
  box(0x53948a,0,2.26,.28,3.47,.064,1.55,parent);
  box('!#ffdda1',0,2.102,.89,2.85,.025,.044,parent);
  for(const s of [-1,1]){
    box(iron,s*.78,2.05,0,.038,.18,.04,parent);
    sign('武 胜 路',0,1.87,s*.068,2.12,parent).rotation.y=s===1?0:PI;
    box(iron,s*.63,.33,.31,.09,.52,.45,parent);
  }
  for(let i=0;i<4;i++){
    box(wood,0,.55,.15+i*.105,1.96,.056,.09,parent);
    box(wood,0,.69+i*.105,.095,1.96,.09,.045,parent);
  }
  box(cream,-1.17,1.18,.04,.43,1.4,.086,parent);
  for(const [j,n] of ['1','64'].entries()){
    const y=1.63-j*.54;
    sign(n,-1.17,y,.093,n.length===1?.23:.38,parent,'#ffffff').scale.y=n.length===1?1:2.8;
    for(let k=0;k<4;k++)box(k?iron:red,-1.17,y-.17-k*.05,.092,.29,.018,.015,parent);
  }
  box(0xfce4ad,1.18,1.19,0,.37,.91,.08,parent);
  for(let i=0;i<7;i++)box(i?glass:red,1.18,1.49-i*.09,.05,.26,.037,.012,parent);
  // A commuter reading the paper, seated clear of the boarding strip.
  const skin=0xe3aa79,coat=0x5577a1;
  box(coat,.43,.9,.32,.39,.57,.26,parent);
  kit.ball(skin,.43,1.35,.36,.18,.21,.178,parent);
  kit.rock(0x292737,.43,1.45,.34,.203,.16,.205,parent);
  for(const s of [-1,1]){
    kit.ball(0x28283b,.43+s*.067,1.334,.52,.014,.022,.013,parent);
    kit.ball(skin,.43+s*.24,1,.791,.061,.051,.052,parent);
    const x=.43+s*.112;
    box(iron,x,.68,.52,.18,.16,.46,parent);
    box(iron,x,.41,.69,.156,.51,.16,parent);
    box(0x392e2b,x,.183,.73,.168,.105,.28,parent);
    rod(coat,[.43+s*.21,1.08,.34],[.43+s*.24,.86,.55],.076,parent);
    rod(skin,[.43+s*.24,.86,.55],[.43+s*.25,1,.79],.054,parent);
    box(cream,x,1.06,.79,.23,.32,.018,parent).rotation.x=.36;
    for(let j=0;j<4;j++)box(j?glass:red,x,1.16-j*.05,.841-j*.019,.18,.019,.012,parent);
  }
}

function parking(kit,parent){
  const {box,rod,part}=kit;
  parent.name='武胜路自行车停放区';
  box(iron,0,.12,-.2,3.26,.065,.09,parent);
  for(let i=-2;i<=2;i++){
    const x=i*.69;
    for(const s of [-1,1])rod(iron,[x+s*.087,.1,-.32],[x+s*.087,.52,-.32],.024,parent);
    box(brass,x,.526,-.32,.23,.05,.06,parent);
    if(i===1||i===-2)continue;
    const paint=i===0?0x7dc939:i<0?red:0x3879ac;
    for(const s of [-1,1]){
      part('ring',0x1c2c38,x,.36,s*.37,.24,.24,.55,parent).rotation.y=PI/2;
      for(let j=0;j<5;j++)box(0xa3b4bb,x,.36,s*.37,.011,.45,.009,parent).rotation.x=j*PI/5;
      rod(paint,[x,.36,s*.37],[x,.34,0],.023,parent);
      rod(paint,[x,.36,s*.37],[x,.685,s*.24],.02,parent);
    }
    rod(paint,[x,.34,0],[x,.72,.15],.024,parent);
    rod(paint,[x,.34,0],[x,.69,-.26],.028,parent);
    rod(paint,[x,.64,.18],[x,.7,-.26],.023,parent);
    rod(iron,[x,.66,-.26],[x,.87,-.31],.022,parent);
    box(iron,x,.88,-.31,.42,.04,.04,parent);
    box(iron,x,.744,.16,.15,.058,.21,parent);
    box(iron,x,.68,-.48,.31,.022,.24,parent);
    for(const h of [.73,.82])box(iron,x,h,-.59,.31,.017,.017,parent);
    for(const s of [-1,1]){
      box(iron,x+s*.15,.82,-.48,.018,.019,.24,parent);
      box(iron,x+s*.15,.75,-.59,.018,.16,.018,parent);
    }
    if(!i){
      kit.rock(red,x,.837,-.47,.155,.2,.12,parent);
      box(0xeb5037,x,.854,-.57,.19,.14,.045,parent);
    }
  }
}

// Upper floors face the walking route, with a narrow shop below each bay.
function frontage(kit,parent,side){
  const {box,sign,rock}=kit;
  parent.rotation.y=side*PI/2;
  box(side>0?0xe2bd8e:0xdbcdb4,0,3.13,0,4.94,6.96,2.62,parent);
  box(iron,0,6.66,0,5.11,.14,2.78,parent);
  box(stone,0,6.75,0,4.94,.09,2.61,parent);
  box(0xb28968,.88,7,-.38,1.47,.64,1.28,parent);
  box(cream,.88,7.37,-.38,1.59,.12,1.4,parent);
  for(const s of [-1,1]){
    box(iron,s*2.49,3.31,-1.11,.064,6.66,.068,parent);
    for(let i=0;i<4;i++){
      const h=1.18+i*1.42;
      for(const k of [-1,1]){
        box(cream,1.16*s,h,-1.35,1.68,1.07,.09,parent);
        box(glass,1.16*s+k*.38,h,-1.412,.71,.9,.04,parent);
        box(glass,s*2.49,h,k*.34,.08,.82,.58,parent);
      }
      box(stone,s*2.53,h-.45,0,.2,.065,1.49,parent);
    }
  }
  for(const s of [-1,1]){
    const x=s*1.21;
    box(iron,x,.97,1.32,2.28,1.94,.05,parent);
    for(let i=-1;i<=1;i++){
      box(i?glass:0x62808c,x+i*.71,.96,1.36,.66,1.68,.045,parent);
      box('!#ffdc91',x+i*.71,1.61,1.39,.64,.28,.02,parent);
    }
    box(s>0?jade:red,x,2.1,1.36,2.38,.48,.13,parent);
    sign((side>0?['报刊杂志','照相冲印']:['五金水暖','烟酒副食'])[s>0?1:0],x,2.1,1.44,2.12,parent);
    for(let i=-5;i<=5;i++)box(i%2?cream:s>0?jade:red,x+i*.21,1.8,1.62,.21,.056,.57,parent).rotation.x=.33;
    // Narrow stacks and prints in the shop windows, below the awnings.
    for(let row=0;row<3;row++){
      const h=.32+row*.32;
      box(wood,x-.31,h,1.445,1.43,.044,.17,parent);
      for(let j=0;j<6;j++){
        const c=[cream,red,0x70b8cc,brass,0x609078][(j+row*2)%5];
        const u=x-.88+j*.225;
        box(c,u,h+.15,1.475,.203,.24,.047,parent);
        box(cream,u,h+.19,1.503,.15,.032,.014,parent);
        box(iron,u,h+.098,1.503,.092,.048,.014,parent);
      }
    }
    box(brass,x+.79,.96,1.43,.038,.29,.042,parent);
    for(let i=0;i<3;i++){
      const h=2.53+i*1.35;
      box(cream,x,h+.63,1.34,1.57,1.04,.08,parent);
      for(const j of [-1,1])box((s+i)%3===0?'!#ffe1a2':glass,x+j*.36,h+.63,1.39,.67,.91,.03,parent);
      box(cream,x,h,1.54,1.93,.09,.54,parent);
      for(let j=-4;j<=4;j++)box(iron,x+j*.21,h+.24,1.79,.024,.45,.027,parent);
      box(iron,x,h+.48,1.79,1.79,.035,.042,parent);
      if((i+s*side)%2){
        box(wood,x,h+.11,1.67,.79,.16,.21,parent);
        for(let j=-2;j<=2;j++)rock(j%2?0x5c9046:0xe25963,x+j*.15,h+.26,1.69,.14,.13,.14,parent);
      }else{
        box(iron,x,h+.9,1.73,1.82,.018,.018,parent);
        for(let j=-1;j<=1;j++)box([cream,0x4687b4,0xce5044][j+1],x+j*.46,h+.7,1.73,.32,.43,.034,parent);
      }
      box(cream,x+.94,h+.62,1.46,.39,.31,.28,parent);
      kit.cyl(iron,x+.94,h+.62,1.607,.12,.025,.12,parent).rotation.x=PI/2;
    }
  }
}

export function wusheng(kit,walls,station,stop){
  const {box,group,rock,rod}=kit;
  const [cx,cz]=point([167,651]);
  const local=(x,z)=>group(x,elevation(x,z),z);
  const {x,z}=station,[u,v]=stop.at;
  entrance(kit,local(x,z));
  walls.push([x,z,1.85,.98,elevation(x,z)+2.42]);
  shelter(kit,local(u,v));
  walls.push([u,v+.2,1.55,.35,elevation(u,v)+2.3]);
  const rack=local(x,cz+2.58);
  rack.rotation.z=Math.atan((elevation(x+1,rack.position.z)-elevation(x-1,rack.position.z))/2);
  rack.position.y-=.035;
  parking(kit,rack);
  walls.push([x,cz+2.58,1.66,.63,elevation(x,cz+2.58)+1.04]);
  for(const [a,b,s] of [[143,670,1],[192,711,-1]]){
    const [px,pz]=point([a,b]);
    frontage(kit,local(px,pz),s);
    walls.push([px,pz,1.39,2.47,elevation(px,pz)+6.75]);
  }
  const square=group(cx,0,cz);
  square.name='武胜路站前';
  // Follow the local slope without flattening the surveyed street or lane.
  for(let i=-10;i<=11;i++)for(let j=-6;j<22;j++){
    const a=i*.5,b=j*.5;
    if(Math.abs(a)<1.5||a<0&&b>9.25+.29*a)continue;
    const h=elevation(cx+a,cz+b);
    const p=box((i+j)%3?0xd8c9af:0xcabda7,a,h+.01,b,.497,.113,.497,square);
    p.rotation.z=elevation(cx+a+.5,cz+b)-elevation(cx+a-.5,cz+b);
    p.rotation.x=elevation(cx+a,cz+b-.5)-elevation(cx+a,cz+b+.5);
  }
  // A strip of ribbed yellow tiles leads north to the crossing.
  for(let j=0;j<23;j++){
    const a=-.86,b=5.85-j*.39,h=elevation(cx+a,cz+b);
    for(const dx of [-.09,0,.09]){
      const tile=box(0xe7b454,a+dx,h+.099,b,.069,.02,.36,square);
      tile.rotation.x=(elevation(cx+a,cz+b-.2)-elevation(cx+a,cz+b+.2))/.4;
    }
  }
  for(const [a,b] of [[-1.69,-2.22],[5.45,-2.19],[5.5,2.52],[-1.79,9.36],[1.69,11.42],[-4.48,9.19]]){
    const h=elevation(cx+a,cz+b);
    box(stone,a,h+.12,b,.69,.23,.69,square);
    box(0x6a553a,a,h+.24,b,.57,.05,.57,square);
    rod(0x947450,[a,h,b],[a,h+2.54,b],.124,square);
    for(let j=0;j<5;j++){
      const angle=j*2.4+a,dx=cos(angle),dz=sin(angle),y=h+2.9+j*.24;
      rod(0x977453,[a,h+1.98,b],[a+dx,y,b+dz],.069,square);
      rock([0x4f8c48,0x83ae3d,0x709e46,0x96ba53,0xc0bd45][j],a+dx*.89,y,b+dz*.89,1.1,.91,1.07,square);
    }
    for(let j=0;j<8;j++){
      const t=j*PI/4;
      rock(j%3?0x41804a:0xf07458,a+.23*cos(t),h+.33,b+.23*sin(t),.14,.13,.14,square);
    }
    walls.push([cx+a,cz+b,.135,.135,h+2.54]);
  }
  // H12's south frontage is visible from the exit. Stall service follows in C05.
  for(const side of [-1,1]){
    const stall=local(cx+side*2.97,cz-7.65);
    stall.name='早点街红棚';
    for(const s of [-1,1])box(iron,s*1.21,1,0,.058,2.04,.058,stall);
    for(let i=-6;i<=6;i++){
      const tint=Math.abs(i)===5?cream:red;
      box(tint,i*.207,2.04,0,.207,.078,1.38,stall).rotation.x=.23;
      box(tint,i*.207,1.82,.66,.207,.17,.06,stall);
    }
    box(wood,0,.47,0,2.43,.87,.71,stall);
    box(stone,0,.92,0,2.52,.07,.76,stall);
    kit.sign(side<0?'热干面':'烧卖',0,1.65,.06,1.66,stall);
    walls.push([stall.position.x,stall.position.z,1.22,.36,stall.position.y+2.2]);
  }
}
