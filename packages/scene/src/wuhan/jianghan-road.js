import {bookstore} from './xinhua.js';
import {restaurant} from './mcdonalds.js';
import {point} from './layout.js';
import {elevation} from './ring.js';
import {label} from './shop-sign.js';
import {metro} from './streets.js';
import {neighbour} from './liuduqiao.js';

const {PI,sin,cos,abs}=Math;
const [ox,oz]=point([830,367]);
const base=(x,z)=>elevation(ox+x,oz+z)+.124;
const cream=0xffe7bd,stone=0xdcb68b,brick=0xb45139,iron=0x29303b,red=0xcd2431;
const gold=0xe9ad47,glow='!#ffe096',teal=0x21646a,blue=0x254978;
const landing=1.94,foot=5.39,deck=3.19;
const halfWidth=.87,walkLimit=halfWidth-.25;
const rise=z=>Math.min(1,Math.max(0,(foot-abs(z))/(foot-landing)));

function footbridge(kit,parent){
  const {box,rod,group,ball}=kit;
  const p=group(0,0,0,parent);
  p.name='江汉路人行天桥';
  box(0x486479,0,deck-.174,0,2*halfWidth+.102,.337,landing*2,p);
  box(0xc9d5d1,0,deck-.014,0,2*halfWidth+.118,.028,landing*2,p);
  for(const s of [-1,1]){
    const start=base(0,s*foot),step=(foot-landing)/21;
    for(let j=0;j<21;j++){
      const z=foot-(j+.5)*step,y=start+(deck-start)*(j+1)/21;
      box(0x9baaaa,0,y-.147,s*z,2*halfWidth,.294,step+.002,p);
      box(cream,0,y-.024,s*(z+.073),2*halfWidth+.015,.052,.057,p);
    }
    for(const a of [-1,1]){
      const x=a*halfWidth;
      box(0x416175,x,1.529,s*1.856,.195,2.979,.281,p);
      for(let j=0;j<14;j++){
        const k=j/14,z=landing+(foot-landing)*k,y=deck+(start-deck)*k;
        box(iron,x,y+.374,s*z,.041,.937,.041,p);
      }
      for(const h of [.17,.817,.869])
        rod(h===.817?glow:iron,[x,deck+h,s*landing],[x,start+h,s*foot],.037,p);
      rod(0x426274,[x,deck-.124,s*landing],[x,start-.124,s*foot],.106,p);
      const support=(deck+start)/2-.19;
      box(0x416175,x,support/2,s*(foot+landing)/2,.151,support,.216,p);
      rod(0x486479,[x,deck-.227,s*landing],[x,start-.15,s*foot],.112,p);
    }
    const x=s*halfWidth;
    for(let j=-8;j<=8;j++)box(iron,x,deck+.409,j*.24,.047,.854,.047,p);
    for(const h of [.17,.817,.869])rod(h===.817?glow:iron,[x,deck+h,-landing],[x,deck+h,landing],.038,p);
    const panel=group(s*(halfWidth+.069),deck-.14,0,p);
    panel.rotation.y=s*PI/2;
    label(kit,panel,'江 汉 路 步 行 街',0,-.028,.012,2.846,'#15485a','#ffe6a2',65);
    for(const a of [-1,1]){
      box(teal,x,deck+.462,a*1.454,.204,.974,.196,p);
      ball(glow,x,deck+1.026,a*1.454,.127,.127,.127,p);
    }
  }
}

// Keep the road and deck separate even at the same plan coordinates.
function bridgeWalk(){
  let onDeck=false;
  return {
    reset(){onDeck=false},
    clear(x,z,survey){
      const a=abs(x-ox),b=abs(z-oz);
      if(b>foot+.06)return true;
      if(!survey&&onDeck)return a<walkLimit;
      if(b<1.42)return true;
      if(a>halfWidth+.34)return true;
      // Survey the paved width, then allow shoulder clearance during play.
      return survey?a<halfWidth-.1:a<walkLimit&&b>foot-.38;
    },
    floor(x,z,ground){
      const u=x-ox,v=z-oz;
      if(abs(v)>=foot||abs(u)>=walkLimit)onDeck=false;
      else if(abs(v)>foot-.38)onDeck=true;
      return onDeck?ground+(deck-.12-ground)*rise(v):ground;
    },
    frame(camera,body){
      const {x,y,z}=body.position;
      if(abs(x-ox)>1.64||abs(z-oz)>foot+.29)return false;
      camera.position.set(x,y+1.295,z);
      camera.rotateX(.105);
      body.visible=false;
      return true;
    }
  };
}

function pave(kit,p){
  const {box}=kit;
  for(const s of [-1,1]){
    const end=s===1?14.91:14.56;
    const rows=Math.ceil((end-1.32)/.44),dz=(end-1.32)/rows;
    for(let j=0;j<rows;j++){
      const z=s*(1.32+(j+.5)*dz);
      for(let k=-5;k<=5;k++){
        const x=k*.576;
        const c=abs(k)===4?0x936856:[0xccc0ab,0xc4b9a8,0xc8b9a2,0xbbb2aa][(j*7+k*3+20)%4];
        const tile=box(c,x,base(x,z)-.026,z,.573,.049,dz-.003,p);
        tile.rotation.x=(base(x,z-dz/2)-base(x,z+dz/2))/dz;
        tile.rotation.z=(base(x+.288,z)-base(x-.288,z))/.576;
      }
    }
  }
}

function entrance(kit,root,walls){
  const {box,group,rod,T}=kit;
  const {x,z}=metro[1],y=elevation(x,z)+.134;
  const p=group(x-ox,y,z-oz,root);
  p.name='江汉路地铁口';
  walls.push([x,z,.92,1.186,y+2.38]);
  const glass=new T.Mesh(new T.CylinderGeometry(.94,.94,2.48,14,1,true,-PI/2,PI),
    new T.MeshBasicMaterial({color:0x27cad6,transparent:true,opacity:.52,side:T.DoubleSide,depthWrite:false}));
  glass.rotation.x=-PI/2;
  glass.position.y=1.429;
  p.add(glass);
  box(0x415368,0,.039,0,1.846,.077,2.421,p);
  for(let j=0;j<5;j++){
    const d=1.215-j*.608;
    for(const a of [-1,1])box(teal,a*.941,.748,d,.057,1.509,.061,p);
    for(let k=0;k<14;k++){
      const at=i=>[.94*cos(i*PI/14),1.429+.94*sin(i*PI/14),d];
      rod(teal,at(k),at(k+1),.033,p);
    }
  }
  for(const s of [-1,1]){
    box(stone,s*.86,.32,0,.159,.64,2.427,p);
    box(cream,s*.86,.633,0,.189,.055,2.476,p);
    rod(iron,[s*.752,.806,-1.12],[s*.752,.33,.611],.037,p);
    label(kit,p,'M  江汉路',0,1.823,s*1.249,1.48,'#124098','#ffffff',142).rotation.y=s>0?0:PI;
  }
  for(let i=0;i<6;i++)box(glow,0,.084,-1.078+i*.223,1.422,.016,.029,p);
  box(iron,.92,1.25,.096,.066,2.51,.074,p);
  const badge=group(.948,2.455,.096,p);
  badge.rotation.y=PI/2;
  label(kit,badge,'M',0,0,0,.516,'#174db1','#ffffff',512);
}
function facade(kit,p,width,levels,name,i){
  const {box,ball,rod,cyl,group}=kit;
  const cafe=name==='麦当劳',books=name==='新华书店';
  const tint=cafe||books?red:[teal,blue,0x8c3742,0x33514d,0x814138][i%5];
  const top=2.55+levels*1.79;
  const n=Math.max(2,Math.floor(width/1.16)),step=width/n;
  if(!cafe&&!books)box(iron,0,1.101,.015,width-.204,2.165,.097,p);
  for(let j=0;j<n;j++){
    const x=(j+.5)*step-width/2;
    if(!cafe&&!books){
      box(j===1?0x604339:'!#ffbf66',x,1.053,.076,step-.088,1.863,.033,p);
      if(j!==1){
        for(let k=0;k<3;k++){
          const y=.33+k*.393;
          box(iron,x,y,.147,step-.09,.053,.157,p);
          for(let l=0;l<5;l++){
            const a=x+(l-2)*step*.153,c=[red,teal,cream,gold,blue][(j+l+k)%5];
            if(i%3===1){
              box(c,a,y+.14,.142,.134,.189+.062*sin(l),.117,p);
              box(cream,a,y+.114,.203,.119,.02,.018,p);
            }else{
              box(c,a,y+.101,.146,.135,.132,.137,p);
              box(gold,a,y+.172,.146,.066,.035,.032,p);
            }
          }
        }
      }else{
        for(const s of [-1,1]){
          box(0x366174,x+s*.214*step,1.068,.112,.384*step,1.631,.047,p);
          box(gold,x+s*.068,.91,.15,.034,.371,.04,p);
        }
      }
      ball(glow,x,1.789,.153,.101,.096,.101,p);
    }
    for(let k=0;k<levels;k++){
      const y=3.337+k*1.79,w=step*.596,r=w/2;
      box(iron,x,y,.049,w,.949,.074,p);
      const color=(k+j+i)%4===0?0x3f5264:'!#ffcc84';
      box(color,x,y,.091,w-.08,.87,.027,p);
      const arch=y+.451;
      cyl(color,x,arch,.066,r,.055,r,p).rotation.x=PI/2;
      for(let a=0;a<8;a++){
        const t=(a+.5)*PI/8;
        box(cream,x+(r+.026)*cos(t),arch+(r+.026)*sin(t),.104,.109,.278*w,.173,p).rotation.z=t;
      }
      for(const s of [-1,1])box(cream,x+s*(r+.042),y,.107,.094,.956,.171,p);
      box(iron,x,arch,.134,w,.043,.039,p);
      box(iron,x,y+r*.414,.131,.037,.926+r,.042,p);
      box(cream,x,y-.489,.135,w+.262,.089,.24,p);
      if((k+i+j)%3===0){
        box(teal,x,y-.397,.267,w,.165,.16,p);
        for(let m=-2;m<=2;m++){
          kit.rock(0x477845,x+m*w*.163,y-.28,.267,.114,.106,.109,p);
          kit.rock(m%2?0xfa7393:cream,x+m*w*.16,y-.196,.282,.066,.065,.063,p);
        }
      }
    }
  }
  for(const s of [-1,1]){
    box(stone,s*(width*.5-.083),top/2,.076,.151,top,.17,p);
    box(cream,s*(width*.5-.102),1.05,.154,.187,2.121,.206,p);
  }
  box(tint,0,2.279,.172,width-.137,.49,.344,p);
  label(kit,p,name,0,2.283,.361,Math.min(width-.394,name.length*.461),cafe?'#bc1223':books?'#ab1d29':'#233443','#ffedbe',132);
  for(let j=0;j<14;j++){
    const x=(j-6.5)*(width-.163)/14,c=j%2&&!cafe?cream:tint;
    box(c,x,1.949,.398,(width-.16)/14,.062,.689,p).rotation.x=.297;
    box(c,x,1.792,.722,(width-.16)/14,.159,.041,p);
  }
  for(let k=0;k<=levels;k++){
    const y=2.584+k*1.79;
    box(cream,0,y,.134,width+.016,k===levels?.185:.093,.28,p);
    box(gold,0,y-.057,.253,width,.043,.092,p);
  }
  if(i%2===0){
    for(let j=0;j<=3;j++)box(cream,0,top+.136+.09*j,.069,width*(.809-.176*j),.092,.245,p);
    box(cream,0,top+.178,.042,width*.619,.223,.27,p);
  }
  if(cafe||books){
    const badge=group(-width*.323,3.927,.82,p);
    badge.rotation.y=PI/2;
    for(const h of [-.624,.624])rod(iron,[0,h,0],[.792,h,0],.04,badge);
    box(red,0,0,0,cafe?1.19:.694,cafe?1.21:2.257,.152,badge);
    if(books){
      const sign=label(kit,badge,'新|华|书|店',0,0,.09,.656,'#ad1222','#ffeda7',1680);
      const back=sign.clone();
      back.rotation.y=PI;
      back.position.z=-.09;
      badge.add(back);
    }
    else for(const s of [-1,1]){
      const at=j=>[s*(.211+.211*cos(j*PI/12)),-.374+.797*sin(j*PI/12),0];
      for(let j=0;j<12;j++)rod('!#ffcf18',at(j),at(j+1),.108,badge);
    }
  }
}

function shopReturn(kit,p,w,levels){
  const n=Math.max(1,Math.floor(w/1.04)),d=w/n;
  const {box}=kit;
  for(let j=0;j<n;j++){
    const x=(j+.5)*d-w/2;
    for(let k=0;k<=levels;k++){
      const y=k?1.594+1.79*k:1.11,h=k?1.08:1.65,b=d*(k?.57:.75);
      box(cream,x,y,.022,b+.12,h+.121,.06,p);
      box(k&&(j+k)%3?0x394858:'!#ffbf75',x,y,.057,b,h,.04,p);
      box(iron,x,y+.22,.093,b,.043,.045,p);
      box(iron,x,y,.094,.04,h,.046,p);
      box(stone,x,y-h/2-.063,.067,b+.19,.09,.138,p);
    }
  }
  for(let k=0;k<=levels;k++)box(cream,0,2.584+k*1.79,.046,w,.105,.111,p);
  box(teal,0,2.25,.048,w,.32,.116,p);
}

function streetLights(kit,p){
  const {box,rod,ball,cyl,rock}=kit;
  cyl(iron,0,.21,0,.121,.43,.121,p);
  cyl(iron,0,1.52,0,.048,2.464,.048,p);
  for(const y of [.411,1.975,2.727])cyl(gold,0,y,0,.081,.058,.081,p);
  for(const s of [-1,1]){
    rod(iron,[0,2.102,0],[s*.323,2.28,0],.032,p);
    rod(iron,[s*.323,2.28,0],[s*.323,2.402,0],.032,p);
    cyl(gold,s*.323,2.395,0,.078,.063,.078,p);
    ball(glow,s*.323,2.538,0,.121,.133,.121,p);
    rod(iron,[0,1.922,0],[s*.216,1.922,0],.022,p);
    box(teal,s*.211,1.821,0,.256,.128,.21,p);
    for(let j=0;j<6;j++){
      rock(0x397547,s*.223+.111*sin(j*2.4),1.905,.109*cos(j*2.4),.126,.132,.108,p);
      rock(j%2?cream:0xff669d,s*.221+.122*sin(j*2.4),2.011,.126*cos(j*2.4),.072,.07,.078,p);
    }
  }
  ball(glow,0,2.877,0,.169,.181,.169,p);
}

export function jianghanRoad(kit,walls,body){
  let diner,store;
  const {box,group,rod,rock}=kit;
  const root=group(ox,0,oz),near=group(0,0,0,root);
  root.name='江汉路步行街';
  const at=(x,z,yaw=0,parent=near)=>{
    const g=group(x,base(x,z),z,parent);
    g.rotation.y=yaw;
    return g;
  };
  const block=(x,z,w,d,h)=>walls.push([ox+x,oz+z,w/2,d/2,base(x,z)+h]);
  pave(kit,root);
  footbridge(kit,root);
  // Keep a pedestrian gap between the bridge piers and the first granite ball.
  for(const side of [-1,1])for(const end of [-1,1]){
    const z=end*1.785;
    for(const offset of [2.14,3.33,4.52]){
      const x=side*offset,y=base(x,z)-(offset>3.16?.056:0);
      kit.cyl(0x85878a,x,y+.038,z,.232,.086,.232,root);
      kit.cyl(0xb6b6b1,x,y+.093,z,.193,.043,.193,root);
      kit.ball(0xa2a4a6,x,y+.291,z,.203,.203,.203,root);
      walls.push([ox+x,oz+z,.232,.232,y+.494,true]);
    }
  }
  entrance(kit,root,walls);
  // Southbound, the east storefronts read left-to-right toward the river.
  const shops=[
    [1,-14.32,-9.96,'麦当劳',3,3.61],
    [1,-9.94,-5.79,'新华书店',2,3.61],
    [1,-5.77,-2.15,'江城照相馆',3,3.61],
    [-1,-14.29,-10.81,'钟表店',2,1.83],
    [-1,-10.79,-6.35,'汉口百货',3,1.83],
    [-1,-6.33,-2.21,'眼镜行',2,1.83],
    [1,2.19,4.78,'精益眼镜',2,2.106],
    [-1,7.72,10.61,'鞋 帽',2,1.04],
    [-1,10.63,12.932,'副 食',3,1.04],
    [1,7.89,10.95,'丝 绸',2,.862]
  ];
  for(const [i,[s,a,b,name,levels,depth]] of shops.entries()){
    const x=s*3.092,z=(a+b)/2,w=b-a,h=2.55+levels*1.79;
    const p=at(x,z,-s*PI/2,root);
    p.name='江汉路 · '+name;
    const bottom=i<2?2.15:-.304;
    box([brick,0xba7654,0x8f4939,0xd0a582][i%4],0,(h+bottom)/2,-depth/2,w,h-bottom,depth,p);
    box(iron,0,h,-depth/2,w+.038,.122,depth+.14,p);
    if(i===0)diner=restaurant(kit,p,walls,body,[ox+x,p.position.y,oz+z]);
    else if(i===1)store=bookstore(kit,p,walls,body,[ox+x,p.position.y,oz+z]);
    else block(x+s*depth/2,z,depth,w,h);
    facade(kit,p,w,levels,name,i);
    const rear=group(0,0,-depth,p);
    rear.rotation.y=PI;
    shopReturn(kit,rear,w,levels);
    for(const t of [-1,1]){
      if(shops.some(([side,start,end])=>side===s&&Math.abs(t>0?start-b:end-a)<.05))continue;
      const side=group(t*s*w/2,0,-depth/2,p);
      side.rotation.y=t*s*PI/2;
      shopReturn(kit,side,depth,levels);
    }
  }
  for(const [x,z] of [[2.19,-13.83],[-2.21,-11.08],[2.204,-9.88],[-2.208,-5.243],[2.29,2.472],[-2.221,8.401],[2.186,10.924]]){
    streetLights(kit,at(x,z));
    block(x,z,.234,.234,2.94);
  }
  for(const [x,z] of [[-2.324,-13.802],[2.281,-5.659],[-2.256,-8.14],[2.339,5.155],[-2.46,12.717]]){
    const g=at(x,z);
    box(stone,0,.228,0,.748,.452,.745,g);
    box(cream,0,.438,0,.791,.064,.799,g);
    rod(0x67412e,[0,.412,0],[0,2.81,0],.096,g);
    for(let j=0;j<9;j++)rock([0x50834c,0x789835,0x397b56][j%3],.579*cos(j*2.4),2.799+.183*(j%4),.55*sin(j*2.4),.74,.744,.672,g);
    block(x,z,.742,.743,2.91);
  }
  const motion=[];
  for(const [i,[x,a,b]] of [[-.86,-13.6,-6.4],[.643,-12.1,-6.2],[1.64,-9.4,-2.22],[-1.62,-10.12,-2.35],[1.619,2.31,9.61],[-1.57,4.292,11.01],[.437,6.58,13.54]].entries()){
    const visitor=group(0,0,0,near);
    const figure=neighbour(kit,visitor,0,0,0,[red,cream,blue,0xdd915a,teal,0xcb80a2,0x9baddb][i],false,false,true);
    const legs=[-1,1].map(s=>{
      const hip=group(s*.112,.821,0,figure);
      rod(iron,[0,0,0],[0,-.728,0],.089,hip);
      box(cream,0,-.759,.039,.16,.117,.225,hip);
      return hip;
    });
    box(i%2?teal:0xb04736,.31,.615,.335,.265,.34,.165,figure);
    motion.push(t=>{
      const length=b-a,v=(t*(.626+i*.032)+i*3.7)%(2*length);
      const z=a+length-abs(v-length);
      visitor.position.set(x,base(x,z),z);
      visitor.rotation.y=v<length?0:PI;
      legs[0].rotation.x=.321*sin(v*7.34);
      legs[1].rotation.x=-legs[0].rotation.x;
    });
  }
  return {...bridgeWalk(),diner,store,detail(eye,t){
    diner.detail(eye);
    store.detail(eye);
    near.visible=eye.distanceToSquared(root.position)<42*42;
    if(near.visible)for(const move of motion)move(t);
  }};
}
