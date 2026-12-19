import {point,unit,parcels,crossings} from './layout.js';

import {elevation,summits,sea,roadDistance} from './ring.js';
import {buildStreets,streets} from './streets.js';
import {arterial} from './arterial.js';

// Axis-aligned study volumes in sheet coordinates. Leave each public frontage
// and the space between its volumes open until the street pass.
const masses={
 H01:[[426,177,32,43,37],[484,145,42,40,65],[553,158,38,45,43],[525,193,49,22,12]],
 H03:[[942,134,35,63,57],[1027,112,43,50,44],[1053,180,30,42,32],[992,175,41,25,18]],
 H04:[[260,320,79,14,15],[251,341,112,19,13],[208,329,16,14,12]],
 H05:[[398,281,29,13,4],[516,327,18,15,5]],
 H06:[[603,305,29,70,12],[823,279,77,21,15],[813,338,103,16,9]],
 H07:[[933,299,27,64,11],[992,279,49,20,13],[977,346,21,28,9],[1016,303,35,12,8]],
 H08:[[206,404,97,20,8],[295,423,32,65,10],[226,458,64,21,6]],
 H09:[[392,430,52,75,11],[504,410,65,32,13],[510,456,59,27,7]],
 H10:[[617,419,43,51,6],[707,410,36,21,7],[649,462,88,15,9]],
 H11:[[819,396,37,14,8],[827,437,44,18,11]],
 H12:[[144,559,18,68,4],[192,550,18,54,5]],
 H13:[[278,530,61,20,24],[294,576,33,30,18]],
 H14:[[393,535,26,25,6],[426,537,31,22,5],[501,530,49,19,5],[408,584,77,18,7],[511,545,30,8,6]],
 H15:[[614,522,47,16,16],[594,540,17,12,15]],
 H16:[[143,670,21,38,12],[192,711,21,36,8]],
 H17:[[284,659,63,28,9],[284,709,60,23,10]],
 H18:[[376,661,21,17,4],[419,642,30,10,4]],
 W02:[[676,907,30,19,11],[740,842,22,29,8]],
 W03:[[820,804,23,22,6],[855,763,22,22,7]],
 W05:[[935,706,25,16,9],[1029,648,27,12,14]],
 W06:[[1094,607,14,17,33],[1135,578,22,25,45]],
 W08:[[841,882,25,16,5]]
};
export function buildStudy(T,kit){
  const {scene,box,cyl,group,sign,cone,rock}=kit;
  const solid=group(),flat=group(),labels=new T.Scene(),walls=[],links=[],lanterns=[];
  scene.userData.lanterns=lanterns;
  const white=0xf3efe3,slate=0x52667a,gold=0xffc351,roof=0x7298a8;
  function volume(u,v,w,d,h,color=white){
    const [x,z]=point([u,v]);
    const base=elevation(x,z);
    h=base+2+h*.2;
    box(color,x,h/2,z,w*unit,h,d*unit,solid);
    box(roof,x,h,z,w*unit+.08,.12,d*unit+.08,solid);
    walls.push([x,z,w*unit/2,d*unit/2,h]);
  }
  for(const list of Object.values(masses))for(const m of list)volume(...m);
  // Paired facades make the two school crossings readable from street level.
  for(const [label,u,v,w,angle] of [
    ['中学',669,349,4.4,0],['小学',167,472,3.6,0],['粒粒香炒饭',669,394,4.6,Math.PI],
    ['网吧',455,473,3.5,0],['六渡桥',455,519,3.5,Math.PI],
    ['家乐福',329,683,3.5,Math.PI/2],['民众乐园',586,529,3.7,-Math.PI/2]
  ]){
    const [x,z]=point([u,v]),gate=group(x,0,z);
    gate.rotation.y=angle;
    for(const side of [-1,1])box(white,side*(w/2-.08),1.2,0,.14,2.4,.24,gate);
    box(roof,0,2.38,0,w+.23,.19,.64,gate);
    sign(label,0,2.04,.15,w,gate);
  }
  // The running track and the paired lakes are orientation cues.
  for(const [size,color,y] of [[1,0xc86144,.049],[.8,0x80b678,.064]]){
    const [x,z]=point([697,301]);
    cyl(color,x,y,z,48*unit*size,.015,34*unit*size,flat);
  }
  function grove(u,v,size=1){
    const [x,z]=point([u,v]);
    if(roadDistance(x,z)<3.6||streets.some(({points,width})=>points.some(([u,v],i)=>{
      if(!i)return false;
      const [a,b]=points[i-1],dx=u-a,dz=v-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      return Math.hypot(x-a-t*dx,z-b-t*dz)<width/2+.7;
    })))return;
    size*=.5;
    cyl(0x75634a,x,size,z,.22*size,2*size,.22*size,solid);
    rock(0x529c70,x,2.9*size,z,1.68*size,2*size,1.68*size,solid);
  }
  for(const {use,outline} of parcels){
    if(use!=='park'&&use!=='ridge')continue;
    for(const [x,z] of outline)grove(701+x/unit,561+z/unit,1.4);
  }
  for(let i=0;i<9;i++){
    grove(372+i*20,337,1.6);
    grove(605+i*35,126,1.2);
  }
  // Ridge envelopes only. Walkable elevations come in the terrain pass.
  for(const [u,v,w,height] of [[791,996,64,24],[883,1016,49,29],[1217,816,47,43],[1244,671,41,32],[1320,762,23,24]]){
    const [x,z]=point([u,v]),r=w*unit,h=height*.22;
    cone(0x588e69,x,h/2,z,r,h,r,solid);
    cone(0x92bb70,x,h*.846,z,r*.35,h*.35,r*.35,solid);
    walls.push([x,z,r,r,h,true]);
  }
  function tower(u,v,w,h){
    const [x,z]=point([u,v]);
    const base=elevation(x,z);
    cyl(white,x,base+h/2,z,w,h,w,solid);
    cyl(slate,x,base+h,z,w*2,h*.14,w*2,solid);
    cyl(white,x,base+h*1.2,z,.12,h*.4,.12,solid);
    walls.push([x,z,w,w,base+h*1.4]);
  }
  tower(121,813,.62,13);
  tower(744,454,1.35,7);
  volume(743,508,16,18,23);
  volume(743,508,12,14,30);
  const [tx,tz]=summits[1],base=elevation(tx,tz);
  for(let i=0;i<5;i++){
    const w=4.8-i*.4;
    box(white,tx,base+i*1.7+.85,tz,w,1.7,w,solid);
    box(0xca7542,tx,base+i*1.7+1.7,tz,w+1,.24,w+1,solid);
  }
  walls.push([tx,tz,2.4,2.4,base+8.5]);
  for(const [i,[x,z]] of summits.entries()){
    for(let j=0;j<26;j++){
      const a=j*2.4,r=4+j%5*.72,u=x+r*Math.sin(a),v=z+r*Math.cos(a);
      if(i===0?(v>z+4||u<x-4||u>x+4):(u<x-3||v>z+5))continue;
      const y=elevation(u,v);
      if(y>5&&u<x+3.7&&v>z-4.6&&roadDistance(u,v)>4.5)rock(j%2?0x418358:0x68a249,u,y+.42,v,1.22,1.12,1.22,solid);
    }
  }
  const drive=arterial(kit,flat);
  buildStreets(kit,flat,solid,walls,links);
  for(const b of crossings){
    const {x,z,length:l,yaw,width:w}=b;
    links.push(b);
    const main=b===crossings[0],airport=b===crossings[3],h=main?6.5:0;
    const deck=group(x,h,z);deck.rotation.y=yaw;
    box(0xb2bbc3,0,-.25,-l/2,w,.62,l,deck);
    if(airport)box(slate,0,.089,-(l-1.2)/2,w-2.8,.022,l-1.2,deck);
    const spans=main?6:Math.max(1,Math.round(l/10)),bay=l/spans;
    for(let i=1;i<spans;i++){
      const top=main?-3:0,bottom=sea-h-.4;
      box(0x96a5aa,0,(top+bottom)/2,-i*bay,w*.7,top-bottom,1.05,deck);
      box(white,0,top-.35,-i*bay,w*.82,.54,1.35,deck);
    }
    if(main){
      box(slate,0,-3.09,-l/2,w-.62,.36,l,deck);
      for(const s of [-1,1]){
        const u=s*(w/2-.48);
        box(0x364e5b,s*.64,-2.86,-l/2,.1,.13,l,deck);
        for(let i=0;i<spans*4;i++){
          const a=-i*bay/4,y=i%2?-2.94:-.42;
          kit.rod(0x395769,[u,y,a],[u,-3.36-y,a-bay/4],.14,deck);
        }
        for(const v of [-1.5,1.5-l]){
          box(0xb9936d,s*3.62,.96,v,.85,2.52,1.45,deck);
          box(white,s*3.62,2.36,v,1.15,.32,1.75,deck);
        }
      }
    }
    for(const s of [-1,1]){
      const guard=airport?l-6:l,mid=airport?-guard/2-1.5:-guard/2;
      box(white,s*(w/2-.12),.52,mid,.2,.86,guard,deck);
      if(airport)box(gold,s*(w/2-1.4),.115,mid,.15,.018,guard,deck);
      for(let i=3;i<guard;i+=12){
        const offset=s*(w/2-.19);
        box(slate,offset,2,-i,.14,4,.14,deck);
        box('!#ffe297',offset,4,-i,.36,.36,.36,deck);
        lanterns.push(x+offset*Math.cos(yaw)-i*Math.sin(yaw),4+h,z-offset*Math.sin(yaw)-i*Math.cos(yaw));
      }
    }
  }
  const [rx,rz]=point([220,136]),yaw=2.18;
  const field=group(rx,0,rz);field.rotation.y=yaw;
  box(slate,0,.04,0,5.2,.05,36,field);
  for(let i=-16;i<=16;i+=4)box(white,0,.08,i,.2,.015,2,field);
  volume(228,192,40,18,6);
  const gate=point([240,212]);
  // Taxiway on the apron side, clear of the public terminal approach.
  box(slate,-3.75,.042,5,2.5,.05,14,field);
  for(const z of [-1,11])box(slate,-2.64,.043,z,2.2,.05,2,field);
  box(gold,-3.75,.077,5,.075,.01,12,field);
  const runway={origin:[rx,.08,rz],yaw,boardingYaw:yaw};
  // Temporary entry flags are separate from the aerial survey layer.
  for(const {id,name,entry:[x,z,a],center:[cx,cz]} of parcels){
    if(!['H06','H08','H09','H10','H14','H15','H16','H17','H19','W04'].includes(id)){
      let dx=1.45*Math.cos(a),dz=-1.45*Math.sin(a);
      if(roadDistance(x+dx,z+dz)<3.5){
        dx-=1.4*Math.sin(a);dz-=1.4*Math.cos(a);
      }
      const level=elevation(x+dx,z+dz);
      box(slate,x+dx,level+1.1,z+dz,.08,2.2,.08,solid);
      sign(id+' '+name,x+dx,level+2.1,z+dz,2.3,scene).rotation.y=a;
    }
    box(gold,x,elevation(x,z)+.14,z,1.8,.018,.65,flat).rotation.y=a;
    const canvas=document.createElement('canvas');
    canvas.width=160;canvas.height=80;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#13334a';
    ctx.fillRect(0,0,160,80);
    ctx.fillStyle='#ffffff';
    ctx.textAlign='center';
    ctx.font='bold 58px sans-serif';
    ctx.fillText(id,80,61);
    const marker=kit.placard(canvas,cx,.6,cz,8.6,labels);
    marker.material.depthTest=false;
    marker.material.depthWrite=false;
  }
  return {gate,runway,labels,flat,walls,links,drive};
}
