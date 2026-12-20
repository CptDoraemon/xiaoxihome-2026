import {vehicle} from './ring.js';
import {label} from './shop-sign.js';

const {PI,sin,cos}=Math;
const rubber=0x202a34,glass=0x24384c,sky=0x486782,silver=0xbcc4c3;
const gold=0xffb72e,cream=0xffedce,red=0xc9372d,aqua=0x11999b;
const lamp='!#fff0be',tail='!#ff4936';

export function coachBody(kit,loop){
  const {box,cyl,rod,group}=kit,p=group();
  p.name=loop?'Route 64':'Route 1';
  const h=loop?vehicle.height:1.7,paint=loop?red:aqua;
  const deck=loop?[1.04,2.135]:[1.087];
  const id=loop?'64':'1';
  box(paint,0,(h+.128)/2,0,1.28,h-.316,4.5,p);
  box(cream,0,h-.054,0,1.29,.108,4.515,p);
  box(rubber,0,.237,0,1.235,.102,4.518,p);
  for(const s of [-1,1]){
    const front=s<0;
    for(const y of deck){
      box(rubber,0,y,s*2.254,1.205,.816,.044,p);
      box(glass,0,y,s*2.281,1.128,.733,.026,p);
      box(sky,0,y+.235,s*2.298,1.109,.181,.012,p);
      if(!front)box(rubber,0,y,s*2.312,.038,.757,.021,p);
      box(rubber,s*.639,y,0,.033,.811,4.39,p);
      for(let j=-2;j<=2;j++){
        const z=j*.871;
        box(glass,s*.662,y,z,.022,.721,.816,p);
        box(sky,s*.676,y+.226,z,.012,.168,.796,p);
        box(rubber,s*.682,y+.116,z,.009,.027,.812,p);
        for(const k of [-1,1])box(0x385787,s*.681,y-.241,z+.19*k,.014,.184,.29,p);
        box(lamp,s*.682,y+.329,z,.012,.018,.487,p);
      }
    }
    if(!front){
      for(let i=0;i<4;i++)box(rubber,0,.465+i*.044,2.295,.496,.018,.025,p);
      for(const k of [-1,1])box(tail,k*.568,.59,2.304,.062,.123,.024,p);
    }
    const level=loop?1.59:1.57;
    box(rubber,0,level,s*2.266,1.189,.238,.042,p);
    label(kit,p,id,0,level,s*2.296,.426,'#191f25','#ffbb44',248).rotation.y=front?PI:0;
    box(silver,0,.292,s*2.274,1.262,.088,.073,p);
    box(0xffb133,0,.369,s*2.289,.239,.09,.03,p);
    for(const k of [-1,1]){
      box(rubber,k*.47,.461,s*2.274,.263,.165,.064,p);
      box(front?lamp:tail,k*.44,.467,s*2.315,.156,.099,.03,p);
      box('!#ff9929',k*.557,.465,s*2.32,.049,.109,.028,p);
    }
    if(front)for(let j=0;j<3;j++)box(rubber,0,.47+j*.05,s*2.27,.46,.022,.035,p);
    for(const d of [-1.38,1.42]){
      for(const [x,r,tint] of [[.64,.289,rubber],[.695,.18,silver],[.708,.117,0x566170],[.72,.073,silver]]){
        cyl(tint,x*s,.29,d,r,x===.64?.098:.018,r,p).rotation.z=PI/2;
      }
      for(let j=0;j<8;j++){
        const a=j*PI/8,b=a+PI/8;
        rod(loop?0xb02f25:cream,[s*.655,.29+.316*sin(a),d+.316*cos(a)],[s*.655,.29+.316*sin(b),d+.316*cos(b)],.021,p);
      }
    }
    // Swept cream stripe, split around the door wells.
    for(let j=0;j<15;j++){
      const z=-1.05+j*.139;
      if(s>0&&Math.abs(z-.31)<.43)continue;
      box(cream,s*.649,.51+.113*sin(z*1.82),z,.029,.089,.138,p).rotation.x=-.204*cos(z*1.82);
    }
    for(let j=0;j<5;j++)box(rubber,s*.657,.389+.05*j,1.972,.023,.021,.39,p);
    rod(rubber,[s*.57,1.415,-2.22],[s*.737,1.405,-2.35],.024,p);
    box(rubber,s*.731,1.282,-2.347,.105,.261,.104,p);
    box(sky,s*.732,1.285,-2.287,.078,.218,.022,p);
    rod(rubber,[s*.114,.706,-2.322],[s*.387,1.006,-2.322],.014,p);
    rod(rubber,[s*.24,.851,-2.329],[s*.485,1.152,-2.329],.017,p);
  }
  for(const z of [-1.897,.31]){
    box(rubber,.691,.872,z,.024,1.28,.633,p);
    for(const k of [-1,1]){
      const d=z+k*.15;
      box(silver,.708,.872,d,.023,1.207,.275,p);
      box(glass,.726,.902,d,.021,1.099,.224,p);
      rod(gold,[.742,.72,d-.096],[.742,.991,d+.096],.013,p);
    }
  }
  if(!loop){
    box(cream,0,.603,-2.263,1.274,.121,.043,p);
    for(const z of [-1.48,1.18]){
      box(0xe7e4d9,0,1.77,z,.951,.164,.79,p);
      for(let j=-3;j<=3;j++)box(0x495360,0,1.856,z+j*.087,.632,.014,.042,p);
    }
    for(const s of [-1,1]){
      box(rubber,s*.21,1.765,-.41,.167,.14,.338,p);
      rod(0x35414d,[s*.21,1.812,-.41],[s*.289,3.29,2.22],.026,p);
      box(rubber,s*.289,3.28,2.22,.055,.051,.23,p);
    }
  }
  return p;
}

// Hide the street shell on board. Open window bays let passengers look out
// without transparent panes sorting against bridges or the lake.
export function passengerCab(kit,loop){
  const {group,box,cyl,rod,part}=kit,p=group();
  p.name=loop?'64 路二楼前排':'电车前窗';
  p.visible=false;
  const paint=loop?red:aqua;
  function deck(base,top,upper){
    const g=group(0,base,0,p),height=top-base;
    const low=upper?.275:.37,high=height-.174;
    box(0x566271,0,-.037,0,1.28,.074,4.45,g);
    if(upper||!loop)box(cream,0,height+.028,0,1.29,.056,4.49,g);
    for(const side of [-1,1]){
      const x=.61*side;
      box(0xa5b9b9,x,low/2,0,.052,low,4.44,g);
      box(cream,x,height-.069,0,.067,.138,4.46,g);
      box(rubber,x,low,0,.068,.042,4.42,g);
      for(let i=-2;i<=2;i++){
        box(slateBlue,x,height*.5,i*.86,.063,height,.051,g);
        box(lamp,side*.379,height-.018,i*.852,.071,.032,.696,g);
      }
      box(0x344555,0,low/2,side*2.193,1.219,low,.086,g);
      box(paint,0,low-.035,side*2.14,1.18,.048,.032,g);
      box(cream,0,height-.082,side*2.187,1.24,.164,.123,g);
      box(rubber,0,high,side*2.188,1.22,.034,.084,g);
      for(const z of [-2.156,2.156]){
        box(paint,side*.571,height/2,z,.095,height,.137,g);
        box(rubber,side*.517,height/2,z,.031,height,.092,g);
      }
      for(const z of [-1.03,-.455,.12,.695,1.27,1.845]){
        if(!upper&&((side===1&&z===.12)||(loop&&side<0&&z>.6)))continue;
        const u=side*.398,blue=upper?0x2657a5:0x235491;
        box(slateBlue,u,.135,z,.082,.27,.183,g);
        box(blue,u,.288,z,.344,.092,.332,g);
        box(blue,u,.479,z+.154,.346,.376,.075,g).rotation.x=.105;
        for(const offset of [-.113,0,.113]){
          box(0x638cc8,u+offset,.498,z+.107,.029,.063,.012,g).rotation.z=.46;
          box(0xf2bd52,u+offset,.399,z+.099,.025,.027,.013,g);
        }
        for(let k=-1;k<=1;k++){
          box(0x5283c5,u+k*.092,.53,z+.202,.031,.076,.014,g).rotation.z=-.48;
          box(0xe8c360,u+k*.092,.457,z+.194,.034,.021,.014,g).rotation.z=.38;
        }
        box(gold,u,.714,z+.176,.274,.029,.034,g);
        for(const offset of [-.119,.119])box(gold,u+offset,.672,z+.176,.022,.091,.028,g);
      }
      if(upper)continue;
      const rail=side*.224;
      rod(gold,[rail,height-.106,-1.488],[rail,height-.106,2.021],.017,g);
      for(const z of [-1.316,-.163,.987,1.996])box(gold,rail,height/2,z,.031,height,.031,g);
      for(let i=0;i<6;i++){
        const z=-1.045+i*.557;
        box(rubber,rail,height-.147,z,.026,.092,.032,g);
        for(const k of [-1,1])rod(gold,[rail,height-.192,z],[rail,height-.292,z+k*.058],.011,g);
        box(gold,rail,height-.292,z,.023,.023,.132,g);
      }
    }
    if(upper){
      box(gold,0,.362,-2.024,1.154,.036,.038,g);
      for(const s of [-1,1])box(gold,s*.478,.236,-2.024,.031,.252,.032,g);
      label(kit,g,'64 路 · 内环线',0,height-.081,-2.118,.477,'#9e3024','#ffeed2',125);
      return;
    }
    box(0x304258,-.186,.392,-2.025,.738,.122,.238,g);
    box(rubber,-.29,.468,-1.976,.36,.063,.107,g);
    for(let i=-1;i<=1;i++)cyl(lamp,-.285+i*.092,.474,-1.914,.031,.019,.031,g).rotation.x=PI/2;
    part('ring',rubber,-.294,.542,-1.801,.144,.144,.273,g).rotation.x=-.52;
    rod(rubber,[-.294,.394,-1.953],[-.294,.542,-1.801],.022,g);
    box(0x394a51,.122,.27,-1.707,.101,.54,.114,g);
    box(0x469b9d,.122,.573,-1.707,.158,.184,.158,g);
    box(lamp,.122,.595,-1.623,.117,.071,.014,g);
    label(kit,g,loop?'64 路 · 内环线':'1 路 · 六渡桥 — 阅马场',0,height-.079,-2.119,.76,'#173746','#ffca63',85);
    for(const z of [-1.817,.129]){
      for(const s of [-1,1]){
        box(silver,.557,height/2,z+s*.154,.039,height,.03,g);
        rod(gold,[.535,.421,z+s*.145],[.535,.741,z],.016,g);
      }
    }
    if(loop){
      for(let i=0;i<7;i++){
        const h=.152*(i+1),z=.61+.183*i;
        box(0x8a8180,-.394,h/2,z,.36,h,.183,g);
        box(gold,-.394,h,z-.075,.357,.022,.031,g);
      }
      rod(gold,[-.212,.49,.49],[-.212,1.15,1.28],.022,g);
    }
  }
  const slateBlue=0x324957;
  deck(.304,loop?1.548:1.684,false);
  if(loop)deck(1.585,2.645,true);
  return p;
}
