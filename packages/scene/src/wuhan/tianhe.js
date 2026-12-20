import {atAirport,point} from './layout.js';
import {neighbour} from './liuduqiao.js';
import {signFont} from './shop-sign.js';

const pearl=0xe2e6de,steel=0x637d91,blue=0x225479,glass=0x508ba8,light='!#fff1bd';

export function airportBridge({box,rod},deck,l,w,sea){
  box(steel,0,-.39,-l/2,w-.72,.53,l,deck);
  box(pearl,0,-.1,-l/2,w,.31,l,deck);
  box(0x526072,0,.073,-l/2,w-2.66,.025,l,deck);
  for(let d=.55;d<l-5.4;d+=1.32)box(0xffcf60,0,.094,-d,.066,.01,.71,deck);
  for(const z of [-l/3,-2*l/3]){
    box(0x9aadb8,0,(sea-1)/2,z,1.34,-sea,1.18,deck);
    box(pearl,0,-.84,z,w-.95,.42,1.31,deck);
    for(const side of [-1,1])rod(0x9aadb8,[0,-2.54,z],[side*1.74,-.93,z],.34,deck);
  }
  for(const side of [-1,1]){
    const x=side*(w/2-.12);
    const sidewalk=l-4.42;
    box(0xc2cccd,side*(w/2-.66),.094,-sidewalk/2,1.32,.073,sidewalk,deck);
    box(pearl,side*(w/2-1.41),.094,-sidewalk/2,.05,.01,sidewalk,deck);
    const span=l-6,mid=-1.5-span/2,posts=Math.ceil(span/.87);
    for(const y of [.31,.58,.88])box(y===.88?pearl:0x268da0,x,y,mid,.091,.077,span,deck);
    for(let i=0;i<=posts;i++)box(blue,x,.49,-1.5-span*i/posts,.086,.82,.09,deck);
    for(const z of [-1.5,mid,-1.5-span]){
      rod(steel,[x,.1,z],[x,3.23,z],.065,deck);
      rod(steel,[x,3.21,z],[x*.77,3.49,z],.056,deck);
      box(blue,x*.73,3.5,z,.53,.12,.23,deck);
      box(light,x*.73,3.42,z,.43,.053,.18,deck);
    }
  }
}

export function tianhe(kit){
  const {group,box,cyl,rod,ball,placard}=kit;
  const gate=atAirport(point([240,212])),yaw=2.18,c=Math.cos(yaw),s=Math.sin(yaw);
  const world=(u,v)=>[gate[0]+u*c+v*s,gate[1]-u*s+v*c];
  const [rx,rz]=atAirport(point([220,136])),field=group(rx,0,rz);
  field.rotation.y=yaw;
  const slate=0x4e5969;
  box(slate,0,.04,0,5.2,.05,36,field);
  // The mobile stairs meet the shoulder on the boarding side.
  box(0x879498,3.38,.037,1.75,1.56,.052,4.1,field);
  box(slate,-3.75,.042,5,2.5,.05,14,field);
  box(0xffc351,-3.75,.077,5,.075,.01,12,field);
  for(let z=-12;z<=12;z+=3)box(pearl,0,.08,z,.14,.015,1.6,field);
  for(const side of [-1,1]){
    box(pearl,side*2.43,.08,0,.064,.015,35.65,field);
    for(let z=-17;z<=17;z+=2)box('!#c1faff',side*2.56,.103,z,.09,.072,.1,field);
    box(pearl,side*.96,.08,side*13.65,.43,.015,1.93,field);
    for(let i=-4;i<=4;i++)box(pearl,i*.48,.08,side*16.49,.23,.015,1.92,field);
  }

  const hall=group(gate[0],.1,gate[1]);hall.rotation.y=yaw;
  const solids=[];
  function block(x,z,w,d,h=4.6){solids.push([x,z,w/2+.28,d/2+.28,h])}
  function clear(x,z,y=0){
    const u=(x-gate[0])*c-(z-gate[1])*s,v=(x-gate[0])*s+(z-gate[1])*c;
    if(Math.abs(u-1)>5||Math.abs(v)>14)return true;
    if(y>3.35&&y<5.46&&Math.abs(u-1)<3.4&&Math.abs(v+1)<4)return false;
    return !solids.some(([a,b,w,d,h])=>y<h&&Math.abs(u-a)<w&&Math.abs(v-b)<d);
  }
  // The central strip stays open from the arrivals canopy to the bridge.
  box(0xd4ccba,1,-.054,-.9,6,.104,6.62,hall);
  box(0xb3bfbe,.76,-.053,4.89,5.08,.1,5.04,hall);
  for(let i=-3;i<=2;i++)box(0xb3aea4,1,.001,i,6,.006,.023,hall);
  for(const x of [-1.15,1.15])box(0xb88641,x,.009,-.9,.052,.012,6.6,hall);
  for(const x of [-1.91,3.91]){
    block(x,-.9,.14,6.6);
    box(blue,x,.27,-.9,.16,.54,6.6,hall);
    box(glass,x,3.17,-.9,.08,.86,6.6,hall);
    for(let i=0;i<=6;i++)cyl(pearl,x,1.85,-4.2+i*1.1,.081,3.7,.081,hall);
    for(const y of [.92,2.7,3.56])box(steel,x,y,-.9,.15,.084,6.6,hall);
  }
  for(const z of [-4.2,2.4]){
    for(const [x,w] of [[-1.59,.65],[2.58,2.68]]){
      block(x,z,w,.15);
      for(const dx of [-w/2,w/2])box(pearl,x+dx,1.8,z,.13,3.6,.15,hall);
      for(const y of [.22,1.03,2.45])box(steel,x,y,z,w,.089,.09,hall);
      box(glass,x,.11,z,w,.21,.09,hall);
    }
    box(pearl,1,2.54,z,6,.17,.19,hall);
  }
  // Folded barrel roof with a continuous central skylight.
  const arch=x=>4.92-.118*x*x;
  for(let i=-5;i<5;i++){
    const x=i*.68,a=arch(x),b=arch(x+.68);
    box(i===-1||i===0?0x84c8db:pearl,1+x+.34,(a+b)/2,-1.28,Math.hypot(.68,b-a)+.012,.105,8.43,hall).rotation.z=Math.atan2(b-a,.68);
    for(const z of [-5.48,-4.2,-2,0,2.4,2.92])
      rod(steel,[1+x,a-.102,z],[1+x+.68,b-.102,z],.082,hall);
  }
  for(const x of [-1.5,3.5]){
    box(steel,x,3.81,-.9,.22,.13,6.6,hall);
    box(light,x,3.73,-.9,.14,.056,6.46,hall);
  }
  const board=document.createElement('canvas');board.width=768;board.height=174;
  const ctx=board.getContext('2d');
  ctx.fillStyle='#113c81';ctx.fillRect(0,0,768,174);
  ctx.textAlign='center';ctx.fillStyle='#ffffff';signFont(ctx,86);
  ctx.fillText('武汉天河机场',384,98,732);
  signFont(ctx,35);ctx.fillText('WUHAN TIANHE AIRPORT',384,149,732);
  for(const [z,angle] of [[2.63,0],[-4.43,Math.PI]]){
    const frame=group(.68,3.24,z,hall);frame.rotation.y=angle;
    box(steel,0,0,0,4.37,1.04,.107,frame);
    placard(board,0,0,.062,4.28,frame);
    for(const x of [-1.49,1.49])rod(steel,[x,.51,0],[x,1.39,0],.032,frame);
  }

  // Airside seating, with a free path along the arrivals axis.
  block(3.42,.13,.78,3.28,1.12);
  for(let i=0;i<4;i++){
    const z=-1.07+i*.8;
    box(blue,3.44,.48,z,.68,.12,.74,hall);
    box(blue,3.74,.79,z,.113,.61,.74,hall).rotation.z=-.15;
    box(steel,3.42,.23,z,.12,.46,.34,hall);
    box(pearl,3.45,.68,z-.37,.59,.064,.045,hall);
  }
  neighbour(kit,hall,2.72,-2.94,-.62,blue);
  block(2.44,-2.82,1.34,.81,1.92);
  box(0xc83226,2.04,.44,-2.77,.48,.72,.36,hall);
  for(const x of [1.91,2.17]){
    cyl(steel,x,.988,-2.77,.024,.46,.024,hall);
    ball(slate,x,.075,-2.77,.075,.075,.075,hall);
  }
  box(slate,2.04,1.22,-2.77,.34,.057,.068,hall);

  const sock=group(2.26,0,-7.6,hall);
  block(2.26,-7.6,.16,.16,3.2);
  cyl(steel,0,1.55,0,.044,3.1,.044,sock);
  for(let i=0;i<5;i++)
    cyl(i%2?pearl:0xe34428,0,3.11-.063*i,-.24*i,.216-.021*i,.26,.237-.021*i,sock).rotation.x=-1.82;
  const tower=group(2.28,0,11.6,hall);
  block(2.28,11.6,1.58,1.58,8.9);
  cyl(pearl,0,3,0,.51,6,.83,tower);
  for(const [y,r,h,tone,base] of [[5.88,1.39,.65,steel,.56],[6.29,1.51,.19,pearl],[6.85,1.44,.96,blue,1.09],[7.43,1.58,.22,pearl],[7.66,.81,.26,steel],[8.28,.058,1.12,pearl],[8.89,.095,.14,'!#ff453a']])
    cyl(tone,0,y,0,r,h,base??r,tower);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5;
    rod(pearl,[1.1*Math.cos(a),6.36,1.1*Math.sin(a)],[1.46*Math.cos(a),7.34,1.46*Math.sin(a)],.037,tower);
  }
  return {gate,runway:{origin:[rx,.08,rz],yaw,boardingYaw:yaw},terminal:{world,clear}};
}
