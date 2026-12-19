import {point,unit,line,parcels,crossings} from './layout.js';

// Axis-aligned study volumes in sheet coordinates. Leave each public frontage
// and the space between its volumes open until the street pass.
const masses={
 H01:[[426,177,32,43,37],[484,145,42,40,65],[553,158,38,45,43],[525,193,49,22,12]],
 H03:[[942,134,35,63,57],[1027,112,43,50,44],[1053,180,30,42,32],[992,175,41,25,18]],
 H04:[[252,301,87,18,15],[240,336,115,23,13],[206,321,19,19,12]],
 H05:[[398,274,29,13,4],[516,327,18,15,5]],
 H06:[[603,305,29,70,12],[823,279,77,21,15],[813,338,103,16,9]],
 H07:[[933,299,27,64,11],[992,279,49,20,13],[962,343,23,35,9],[1016,305,35,14,8]],
 H08:[[206,404,97,20,8],[295,423,32,65,10],[226,458,64,21,6]],
 H09:[[392,430,52,75,11],[504,410,65,32,13],[510,456,59,27,7]],
 H10:[[617,419,43,51,6],[699,408,47,21,7],[649,462,88,15,9]],
 H11:[[836,397,62,16,8],[827,430,44,22,11]],
 H12:[[139,559,19,68,4],[192,550,18,54,5]],
 H13:[[278,530,61,20,24],[294,576,33,30,18]],
 H14:[[399,535,67,27,6],[501,530,72,19,5],[426,583,110,19,7]],
 H15:[[614,522,47,16,16],[594,540,17,12,15]],
 H16:[[143,669,21,53,12],[192,711,21,36,8]],
 H17:[[284,659,63,28,9],[284,709,60,23,10]],
 H18:[[376,661,21,17,4],[419,642,30,10,4]],
 W02:[[676,907,30,19,11],[740,842,22,29,8]],
 W03:[[813,802,26,23,6],[855,763,22,22,7]],
 W05:[[935,700,28,20,9],[1026,652,37,13,14]],
 W06:[[1101,605,20,22,33],[1135,578,22,25,45]],
 W08:[[849,886,33,19,5]]
};
export function buildStudy(T,kit){
  const {scene,box,cyl,group,sign,cone,rock}=kit;
  const solid=group(),flat=group(),labels=new T.Scene(),walls=[],links=[],lanterns=[];
  scene.userData.lanterns=lanterns;
  const white=0xf3efe3,slate=0x52667a,gold=0xffc351,roof=0x7298a8;
  function volume(u,v,w,d,h,color=white){
    const [x,z]=point([u,v]);
    h=2+h*.2;
    box(color,x,h/2,z,w*unit,h,d*unit,solid);
    box(roof,x,h,z,w*unit+.08,.12,d*unit+.08,solid);
    walls.push([x,z,w*unit/2,d*unit/2,h]);
  }
  for(const list of Object.values(masses))for(const m of list)volume(...m);
  // The running track and the paired lakes are orientation cues.
  for(const [size,color,y] of [[1,0xc86144,.049],[.8,0x80b678,.064]]){
    const [x,z]=point([697,301]);
    cyl(color,x,y,z,48*unit*size,.015,34*unit*size,flat);
  }
  function grove(u,v,size=1){
    const [x,z]=point([u,v]);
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
  for(const [u,v,w,height] of [[791,996,64,24],[883,1016,49,29],[1217,816,47,43],[1253,679,47,32],[1317,757,32,24],[110,824,36,18]]){
    const [x,z]=point([u,v]),r=w*unit,h=height*.22;
    cone(0x588e69,x,h/2,z,r,h,r,solid);
    cone(0x92bb70,x,h*.846,z,r*.35,h*.35,r*.35,solid);
    walls.push([x,z,r,r,h,true]);
  }
  function tower(u,v,w,h){
    const [x,z]=point([u,v]);
    cyl(white,x,h/2,z,w,h,w,solid);
    cyl(slate,x,h,z,w*2,h*.14,w*2,solid);
    cyl(white,x,h*1.2,z,.12,h*.4,.12,solid);
    walls.push([x,z,w,w,h*1.4]);
  }
  tower(110,824,.62,16);
  tower(744,454,1.35,7);
  volume(743,508,16,18,23);
  volume(743,508,12,14,30);
  for(let i=0;i<5;i++){
    const [x,z]=point([605,939]),w=4.8-i*.4;
    box(white,x,i*1.7+.85,z,w,1.7,w,solid);
    box(0xca7542,x,i*1.7+1.7,z,w+1,.24,w+1,solid);
  }
  walls.push([...point([605,939]),2.4,2.4,8.5]);
  // Temporary walking links. Local -Z is the direction of travel.
  function strip(a,b,width,color,y=.05,walkable=false){
    const [x,z]=a,dx=b[0]-x,dz=b[1]-z,len=Math.hypot(dx,dz);
    const yaw=Math.atan2(-dx,-dz);
    box(color,x+dx/2,y-.04,z+dz/2,width,.08,len+.14,flat).rotation.y=yaw;
    if(walkable)links.push({x,z,width,yaw,length:len});
  }
  function path(coords,w=2.2){
    const points=line(coords);
    points.forEach((p,i)=>{
      if(i)strip(points[i-1],p,w,slate);
      cyl(slate,p[0],.04,p[1],w/2,.02,w/2,flat);
    });
  }
  path('94,721 108,626 105,497 136,367 160,319 208,285 339,260 396,238 1081,238 1093,254',3.5);
  path('69,774 42,821 40,889 149,889',3.5);
  path('549,966 572,920 625,854 715,780 858,701 964,641 1054,585 1192,465 1288,419',3.5);
  path('340,264 340,738');
  path('567,238 567,584');
  path('895,238 895,432');
  path('136,367 895,367');
  path('105,497 698,497');
  path('108,618 487,618');
  path('223,497 223,749');
  path('780,367 780,484',1.8);
  for(const [u,v] of [[40,889],[340,497],[567,367]]){
    const [x,z]=point([u,v]);
    cyl(slate,x,.05,z,2.55,.025,2.55,flat);
    cyl(0x97bd76,x,.07,z,1,.02,1,flat);
  }
  for(const b of crossings){
    const {x,z,length:l,yaw,width:w}=b;
    links.push(b);
    const deck=group(x,0,z);deck.rotation.y=yaw;
    box(0xb2bbc3,0,-.22,-l/2,w,.6,l,deck);
    box(slate,0,.09,-l/2,w-2.8,.028,l,deck);
    for(let i=2;i<l-1;i+=6)box(white,0,.115,-i,.18,.024,2.5,deck);
    for(let i=5;i<l-2;i+=10)box(0x91a4b5,0,-1,-i,w*.68,1.6,.85,deck);
    for(const s of [-1,1]){
      box(white,s*(w/2-.12),.52,-l/2,.2,.86,l,deck);
      box(gold,s*(w/2-1.4),.115,-l/2,.15,.018,l,deck);
      for(let i=3;i<l;i+=12){
        const offset=s*(w/2-.19);
        box(slate,offset,2,-i,.14,4,.14,deck);
        box('!#ffe297',offset,4,-i,.36,.36,.36,deck);
        lanterns.push(x+offset*Math.cos(yaw)-i*Math.sin(yaw),4,z-offset*Math.sin(yaw)-i*Math.cos(yaw));
      }
    }
  }
  for(const coords of ['724,524 724,582','810,750 790,717'])strip(...line(coords),2.2,0xbe9463,.07,true);
  const [rx,rz]=point([238,147]),yaw=2.18;
  const field=group(rx,0,rz);field.rotation.y=yaw;
  box(slate,0,.04,0,5.2,.05,36,field);
  for(let i=-16;i<=16;i+=4)box(white,0,.08,i,.2,.015,2,field);
  volume(237,197,44,21,6);
  const gate=point([240,219]);
  const runway={origin:[rx,.08,rz],yaw,boardingYaw:yaw};
  // Temporary entry flags are separate from the aerial survey layer.
  for(const {id,name,entry:[x,z,a],center:[cx,cz]} of parcels){
    const dx=1.45*Math.cos(a),dz=-1.45*Math.sin(a);
    box(slate,x+dx,1.1,z+dz,.08,2.2,.08,solid);
    sign(id+' '+name,x+dx,2.1,z+dz,2.3,scene).rotation.y=a;
    box(gold,x,.093,z,1.8,.018,.65,flat).rotation.y=a;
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
  return {gate,runway,labels,flat,walls,links};
}
