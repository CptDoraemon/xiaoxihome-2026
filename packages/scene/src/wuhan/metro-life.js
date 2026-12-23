import {pitch} from './metro-train.js';
import {metro} from './streets.js';
import {label} from './shop-sign.js';
const {PI,abs,sin}=Math;
const ink=0x203042,steel=0x728590,teal=0x207876,amber=0xffac33,lit='!#fff4c1';
const shirts=[0xc4513b,0x448c83,0x486398,0xf4c661,0xf3debf,0x86577e];

function commuter(kit,parent,x,z,a,i,sitting=false){
  const {group,box,rock,rod}=kit,p=group(x,0,z,parent);
  const y=sitting?.856:1.02,c=shirts[i%6],skin=0xe5aa7e;
  p.rotation.y=a;
  box(c,0,y,0,.429,.569,.288,p);
  rock(skin,0,y+.502,.034,.207,.244,.203,p);
  rock(i%2?ink:0x513025,0,y+.617,-.037,.229,.17,.226,p);
  if(i%2)rock(ink,0,y+.533,-.221,.109,.133,.129,p);
  for(const k of [-1,1]){
    box(ink,k*.082,y+.511,.217,.025,.033,.026,p);
    rod(c,[k*.201,y+.19,0],[k*.258,y-.08,.121],.073,p);
    rod(skin,[k*.258,y-.08,.121],[k*.075,y+.043,.324],.055,p);
    const knee=sitting?.365:.044;
    rod(ink,[k*.108,y-.206,0],[k*.123,.475,knee],.086,p);
    box(ink,k*.123,.285,knee,.149,.407,.154,p);
    box(0x392935,k*.123,.077,knee+.046,.17,.126,.234,p);
  }
  box(ink,0,y+.087,.349,.119,.186,.024,p).rotation.x=-.51;
  box('!#b1efff',0,y+.098,.332,.092,.134,.014,p).rotation.x=-.51;
  return p;
}

export function riders(kit,car){
  const {group}=kit;
  const inside=group(0,0,0,car);
  inside.userData.crowd=true;
  for(const x of [0,pitch]){
    for(const [i,u] of [-3.91,-.82,.51,3.98].entries()){
      commuter(kit,inside,x+u,-.953,0,i+(x?1:0),true);
    }
  }
  return inside;
}

export function amenities(kit,hall,i){
  const {box,group}=kit,level=group(0,-8,0,hall);
  level.name='Platform amenities';
  const spot=group(0,0,0,level);
  const bench=group(0,0,0,spot);
  bench.userData.crowd=true;
  const details=group(0,0,0,hall);
  details.userData.crowd=true;
  const stop=metro[i].name;
  const palette=['#185a78','#923f29','#196652'][i];
  // The accessible path is kept open between the benches and the yellow strip.
  for(const x of [-2.4,3.76,10.7,16.67]){
    box(steel,x,.451,3.84,2.49,.115,.539,level);
    for(const s of [-1,1])box(ink,x+s*.97,.204,3.84,.079,.41,.42,level);
    box(teal,x,.758,4.092,2.49,.411,.082,level);
    for(let j=-2;j<=2;j++)box(ink,x+j*.469,.518,3.84,.015,.023,.501,level);
    commuter(kit,bench,x-.55,3.81,PI,Math.floor(x+6),true);
    for(const s of [-1,1]){
      const tint=s>0?0x499374:0x357599;
      box(tint,x+1.686+.137*s,.391,3.79,.252,.774,.406,level);
      box(ink,x+1.686+.137*s,.635,3.578,.179,.119,.026,level);
    }
  }
  for(const x of [-5.17,4.88,10.79,16.49]){
    box(0xb32721,x,.657,5.584,.841,1.314,.271,level);
    box(ink,x,.767,5.437,.678,.803,.031,level);
    label(kit,level,'消火栓',x,1.197,5.401,.701,'#a32a1f').rotation.y=PI;
  }
  for(let j=0;j<6;j++){
    const x=-4.7+j*4.15;
    box(lit,x,3.641,-.56,3.922,.048,.115,level);
    box(steel,x,3.643,.617,3.922,.042,.369,level);
    for(let k=-2;k<=2;k++)box(ink,x,3.61,.617+k*.068,3.74,.025,.02,level);
    box(amber,x,.017,-.669,4.143,.026,.25,level);
    for(let k=-6;k<=6;k++)box(0xd2801b,x+k*.308,.036,-.669,.227,.012,.031,level);
  }
  for(const [j,txt] of ['长江夜游','汉口  ·  过早','东湖绿道'].entries()){
    const x=7.738+j*4.19;
    box(ink,x,2.15,5.706,3.57,1.892,.21,level);
    box(lit,x,2.15,5.579,3.42,1.787,.076,level);
    label(kit,level,txt,x,2.15,5.52,3.29,['#135180','#a4351a','#197159'][j],'#fff7bf',246).rotation.y=PI;
  }
  label(kit,level,'← B2 出口    '+stop+'站',11.32,2.738,2.847,4.52,palette,undefined,90).rotation.y=PI;
  label(kit,level,'← 电梯   B1 / B2',-.55,2.734,3.28,3.24,palette,undefined,90).rotation.y=PI;
  const gates=[];
  for(let j=0;j<4;j++){
    const wing=group(-2.6+j*1.3+.15,-3.488,3.92,hall);
    box(0x21b5ac,.467,0,0,.943,.538,.066,wing);
    box(lit,.475,.244,0,.871,.029,.072,wing);
    gates.push(wing);
  }
  const tickets=[];
  for(let j=0;j<3;j++){
    const x=-5.82+j*.95;
    label(kit,hall,i===j?'本站':metro[j].name,x,1.384,-4.971,.628,palette,undefined,226);
    const stub=group(x,.819,-4.954,hall);
    box(0xffffff,0,0,0,.283,.018,.207,stub);
    box(0x267290,0,.012,.06,.274,.013,.037,stub);
    stub.visible=false;tickets.push(stub);
  }
  // Two shoppers take opposite paths through different doors.
  const queue=commuter(kit,spot,-1.71,-1.83,PI,2);
  const leaving=commuter(kit,spot,8.28,-4.39,0,3);
  commuter(kit,details,4.9,-4.091,PI,1);
  commuter(kit,details,3.681,-3.807,PI-.26,4);
  for(const [i,station] of metro.entries()){
    const x=7.59+2.96*i;
    label(kit,level,station.name,x,2.84,-2.86,2.58,station.name===stop?palette:'#37485b');
    if(i<2)box(lit,x+1.48,2.84,-2.897,.323,.068,.045,level);
  }
  const gatePos=[0,0,0,0];
  return {tickets,level,update(u,v,depth,phase,t,dt,still){
    details.visible=depth===1;
    spot.visible=depth===3&&phase!=='run';
    for(const [j,wing] of gates.entries()){
      const near=depth===2&&abs(u-wing.position.x-.49)<.788&&abs(v-3.92)<1.39;
      const a=gatePos[j]=still?+near:Math.min(1,Math.max(0,gatePos[j]+(near?6:-4)*dt));
      wing.scale.x=1-.98*a;
    }
    if(!spot.visible)return;
    const f=phase==='boarding'?kit.T.MathUtils.smoothstep(t,.5,3):phase==='closing'||phase==='depart'?1:0;
    const h=phase==='boarding'?kit.T.MathUtils.smoothstep(t,0,2.65):0;
    leaving.visible=phase==='boarding'&&h<1;
    queue.visible=f<1;
    queue.position.set(-1.71-.97*Math.min(1,f*2),still?0:.033*abs(sin(f*17)),-1.83-2.56*f*f);
    leaving.position.set(8.28+2.7*h*h*h,still?0:.031*abs(sin(h*22)),-4.39+7.84*h);
  }};
}

export function liftCab(kit,scene){
  const {group,box}=kit;
  const cab=group(0,0,0,scene);
  cab.visible=false;
  for(const k of [-1,1]){
    box(steel,k*1.117,1.281,0,.096,2.64,2.478,cab);
    box(ink,k*1.047,.916,0,.061,.061,2.24,cab);
    box(0xb6c9c9,k*.531,1.126,1.123,1.048,2.26,.105,cab);
    box(lit,k*.963,1.244,1.045,.038,2.334,.061,cab);
    box(ink,0,k>0?2.604:-.056,0,2.328,.106,2.46,cab);
  }
  box(steel,0,1.263,-1.18,2.184,2.67,.121,cab);
  box(lit,0,2.532,0,1.614,.044,1.51,cab);
  box(ink,0,2.39,1.127,2.136,.282,.141,cab);
  box(ink,.758,1.36,1.007,.241,.79,.096,cab);
  const indicators=[];
  for(let i=0;i<3;i++){
    label(kit,cab,'B'+(i+1),.758,1.588-i*.236,.943,.175,'#142c35','#ffffff',426).rotation.y=PI;
    const lamp=group(.571,1.588-i*.236,.964,cab);
    box('!#69ffbe',0,0,0,.082,.092,.036,lamp);
    indicators.push(lamp);
  }
  return (trip,p)=>{
    cab.visible=!!trip?.lift&&trip.time>=trip.duration*.16&&trip.time<trip.duration*.84;
    if(!cab.visible)return false;
    cab.position.copy(p);
    indicators.forEach((o,i)=>o.visible=i===Math.round((-p.y-9)/4));
    return true;
  };
}
