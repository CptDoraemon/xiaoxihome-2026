import {pitch,doors} from './metro-train.js';
import {metro} from './streets.js';
import {label} from './shop-sign.js';
const {PI,abs,sin}=Math;
const ink=0x203042,steel=0x728590,teal=0x207876,amber=0xffac33,lit='!#fff4c1';
const shirts=[0xc4513b,0x448c83,0x486398,0xf4c661,0xf3debf,0x86577e];

function commuter(kit,parent,x,z,a,i,sitting=false,mobile=false){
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
    if(mobile)continue;
    const knee=sitting?.365:.044;
    rod(ink,[k*.108,y-.206,0],[k*.123,.475,knee],.086,p);
    box(ink,k*.123,.285,knee,.149,.407,.154,p);
    box(0x392935,k*.123,.077,knee+.046,.17,.126,.234,p);
  }
  box(ink,0,y+.087,.349,.119,.186,.024,p).rotation.x=-.51;
  box('!#b1efff',0,y+.098,.332,.092,.134,.014,p).rotation.x=-.51;
  return p;
}

// Three rotating roles at each middle door. Everyone stays attached to the
// train, with the train offset cancelled for walkers on the platform.
function exchange(kit,root,index){
  const door=doors[index],side=index===1?1:-1;
  const seat=door+side*1.215,bench=index===1?4.31:11.25;
  const queue=door-.99,delay=index===1?0:.24;
  const actors=[];
  for(let j=0;j<3;j++){
    const body=commuter(kit,root,0,0,0,j+3*(index-1),false,true);
    body.name='Commuter '+index+'-'+j;
    const legs=[];
    for(const k of [-1,1]){
      const thigh=kit.group(k*.113,.801,0,body);
      kit.box(ink,0,-.169,0,.155,.365,.159,thigh);
      const shin=kit.group(0,-.337,0,thigh);
      kit.box(ink,0,-.189,0,.152,.406,.153,shin);
      kit.box(0x392935,0,-.389,.046,.17,.126,.234,shin);
      legs.push({thigh,shin,k});
    }
    actors.push({body,legs});
  }
  const blend=(a,b,f)=>a+(b-a)*f;
  const ramp=(t,a,b)=>kit.T.MathUtils.smoothstep(t,a,b);
  function pose(actor,x,z,yaw,sit,stride,still){
    const {body,legs}=actor;
    body.visible=true;
    const benchSit=z>7?sit:0;
    body.position.set(x,-.099*sit-.097*benchSit+(still?0:.032*abs(stride)),z);
    body.rotation.y=yaw;
    for(const {thigh,shin,k} of legs){
      thigh.rotation.x=-1.53*sit+(still?0:k*stride*.42);
      shin.scale.y=1+.51*sit-.21*benchSit;
      shin.rotation.x=1.53*sit+(still?0:Math.max(0,-k*stride)*.28);
    }
  }
  return (cycle,phase,time,offset,still)=>{
    const off=actors[cycle],on=actors[(cycle+1)%3],waiting=actors[(cycle+2)%3];
    const moving=phase==='depart'||phase==='run'||phase==='closing';
    const t=moving?8:phase==='boarding'?time-delay:0;
    const step=(a,b)=>sin(11*(t-a))*ramp(t,a,a+.25)*(1-ramp(t,b-.25,b));
    // Leave the seat, turn down the aisle, then pass straight through the open door.
    off.body.visible=waiting.body.visible=phase!=='run';
    if(phase!=='run'){
      const rise=ramp(t,.12,.54),aisle=ramp(t,.4,1.35),exit=ramp(t,1.25,5.42);
      const turn=ramp(t,3.22,5.46),rest=ramp(t,5.46,5.98);
      pose(off,blend(seat,door,aisle)+(bench-door)*turn-(moving?offset:0),
        -.953+.96*rise+7.8*exit+.393*rest,
        -side*1.42*(ramp(t,.26,.68)-ramp(t,1,1.55))+.59*ramp(t,3,3.8)+(PI-.59)*ramp(t,5,5.53),
        1-rise+rest,step(.26,5.48),still);
      // Walk around the queue along the back of the platform.
      const up=ramp(t,0,.5),across=ramp(t,.55,3.54),forward=ramp(t,3.42,6.31);
      pose(waiting,blend(bench,queue,across)-offset,8.2-1.44*up-4.18*forward,
        PI+1.46*(ramp(t,.35,.97)-ramp(t,3.08,3.78)),1-up,step(.14,6.31),still);
    }
    const enter=ramp(t,2.73,3.55),walk=ramp(t,3.38,5.12),along=ramp(t,5,5.98);
    const sit=ramp(t,6.21,6.77);
    pose(on,blend(queue,door,enter)+(seat-door)*along-(moving?0:offset),
      2.58*(1-walk)-.953*ramp(t,6,6.77),
      PI-.92*(ramp(t,2.7,3.04)-ramp(t,3.21,3.63))-side*PI*.5*(ramp(t,4.76,5.32)+ramp(t,5.76,6.21)),
      sit,step(2.73,6.22),still);
  };
}

export function riders(kit,car){
  const {group}=kit;
  const inside=group(0,0,0,car);
  const seated=group(0,0,0,inside);
  seated.userData.crowd=true;
  for(const x of [0,pitch]){
    for(const [i,u] of [-3.91,-.82,.51,3.98].entries()){
      if(i===(x?0:3))continue; // Reserved for the moving riders.
      commuter(kit,seated,x+u,-.953,0,i+(x?1:0),true);
    }
  }
  const flows=[1,2].map(i=>exchange(kit,inside,i));
  return {root:inside,update(cycle,phase,time,offset,still){
    for(const flow of flows)flow(cycle,phase,time,offset,still);
  }};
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
  commuter(kit,details,4.9,-4.091,PI,1);
  commuter(kit,details,3.681,-3.807,PI-.26,4);
  for(const [i,station] of metro.entries()){
    const x=7.59+2.96*i;
    label(kit,level,station.name,x,2.84,-2.86,2.58,station.name===stop?palette:'#37485b');
    if(i<2)box(lit,x+1.48,2.84,-2.897,.323,.068,.045,level);
  }
  const gatePos=[0,0,0,0];
  return {tickets,level,update(u,v,depth,phase,dt,still){
    details.visible=depth===1;
    spot.visible=depth===3&&phase!=='run';
    for(const [j,wing] of gates.entries()){
      const near=depth===2&&abs(u-wing.position.x-.49)<.788&&abs(v-3.92)<1.39;
      const a=gatePos[j]=still?+near:Math.min(1,Math.max(0,gatePos[j]+(near?6:-4)*dt));
      wing.scale.x=1-.98*a;
    }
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
