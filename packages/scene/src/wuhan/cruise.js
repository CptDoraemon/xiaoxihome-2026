import {sea} from './ring.js';

// Parallel to the diagonal Liuduqiao bank. Local +X points downstream.
export function cruise(kit){
  const {T,group,box,rod,cyl,ball,sign}=kit;
  const boat=group(-29,sea,24);
  boat.name='两江游船';
  boat.rotation.y=.57;
  const night=group(0,0,0,boat);
  const white=0xf6f2e7,blue=0x193646,glass=0x255068,deck=0xc69163,steel=0x8095a0;
  const pink='!#ff649c',gold='!#ffcc79';
  const slab=(c,x,y,z,w,h,d)=>box(c,x,y,z,w,h,d,boat);
  // Flared bow, narrow waterline and a flat stern.
  const outline=[[-9,1.68],[-8.3,2.07],[5.8,2.07],[7.65,1.78],[9.26,.98],[10,0]];
  const rim=outline.concat(outline.slice(0,-1).reverse().map(([x,z])=>[x,-z]));
  const xyz=[],colors=[];
  function face(tint,...vertices){
    const color=new T.Color(tint);
    for(const p of vertices){xyz.push(...p);colors.push(color.r,color.g,color.b)}
  }
  const bands=[[-.56,.85],[.29,.94,blue],[1.11,1,white],[1.23,1,blue],[1.31,1,white]];
  for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length];
    const at=([x,z],[y,k])=>[x*k,y,z*k];
    for(let j=1;j<bands.length;j++){
      const p=at(a,bands[j-1]),q=at(b,bands[j-1]),u=at(b,bands[j]),v=at(a,bands[j]);
      face(bands[j][2],p,q,u,p,u,v);
    }
    const p=at(a,bands.at(-1)),q=at(b,bands.at(-1));
    face(deck,[0,1.31,0],p,q);
    const up=([x,,z])=>[x,1.93,z];
    rod(white,p,up(p),.032,boat);
    rod(white,up(p),up(q),.037,boat);
    rod(pink,[p[0],1.34,p[2]],[q[0],1.34,q[2]],.042,night);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  boat.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})));
  slab(glass,-.83,2.13,0,14.42,1.64,3.23);
  slab(white,-.76,3.02,0,15.62,.18,3.98);
  slab(blue,-.88,3.14,0,15.27,.08,3.85);
  slab(deck,-.88,3.21,0,15.23,.07,3.78);
  slab(glass,4.75,3.92,0,2.47,1.37,2.72);
  slab(white,4.75,4.65,0,2.89,.15,3.06);
  slab(white,-1.39,4.99,0,10.91,.15,3.58);
  slab(blue,-1.4,5.08,0,10.65,.064,3.48);
  for(const k of [-1,1]){
    const line=(color,a,b,r=.032,part=boat)=>rod(color,[a[0],a[1],a[2]*k],[b[0],b[1],b[2]*k],r,part);
    for(let i=0;i<14;i++){
      const x=-7.8+i*1.08;
      slab(i%2?steel:white,x,2.13,k*1.64,.072,1.63,.092);
      if(i%2&&x<3.5)slab(blue,x,.72,2.02*k,.72,.225,.105);
      if(i<13){
        const pane=x+.54;
        box(i%3?'!#c8824e':'!#f4bc79',pane,2.1,k*1.626,.956,1.11,.024,night);
        slab(blue,pane,1.84,k*1.65,1,.058,.038);
        slab(blue,pane,2.55,k*1.65,1,.048,.038);
        if(i%3!==0){
          box(blue,pane-.17,1.69,k*1.665,.32,.27,.04,night);
          ball(blue,pane-.17,1.93,k*1.665,.108,.125,.044,night);
        }
      }
      if(x> -6.6&&x<3.56){
        slab(blue,x,4.08,k*1.59,.068,1.7,.073);
        box(gold,x,4.84,k*1.43,.54,.072,.21,night);
        slab(deck,x,3.62,k*.92,.61,.085,.62);
        cyl(steel,x,3.42,k*.92,.038,.41,.038,boat);
      }
      slab(steel,x,3.58,k*1.85,.038,.73,.04);
      box(gold,x,2.82,k*1.696,.95,.055,.049,night);
      if(i<11)ball(gold,x+1.02,5.19,k*1.66,.057,.073,.057,night);
    }
    for(const h of [3.54,3.94])slab(white,-.9,h,k*1.85,14.88,.047,.057);
    line(white,[-8.34,1.4,1.85],[-6.76,3,1.85],.135);
    line(white,[5.67,1.42,1.85],[6.75,2.95,1.85],.109);
    line(white,[-7.73,3.27,1.68],[-5.92,4.99,1.68],.094);
    line(pink,[-8.53,3.04,2],[7.01,3.04,2],.046,night);
    line(gold,[-6.83,4.92,1.82],[4.04,4.92,1.82],.052,night);
    line(pink,[-6.83,5.06,1.82],[4.04,5.06,1.82],.036,night);
    for(const x of [-6,-3.1,.1,3,5.41,7.13])slab(white,x,1.62,k*(x>6?1.85:2.04),.044,.64,.05);
    for(const x of [-5.6,-1.24,3.1])cyl(blue,x,.98,2.1*k,.144,.675,.144,boat);
    sign('两江游览',4.92,.81,2.087*k,2.35,boat).rotation.y=k>0?0:Math.PI;
  }
  cyl(steel,3,5.67,0,.046,1.18,.046,boat);
  slab(white,3,6.01,0,.87,.119,.14);
  ball('!#fa563f',3,6.32,0,.089,.089,.089,boat);
  for(const x of [-6,5]){
    rod(0x745643,[x,1.41,-1.95],[x,2.23,-4.04],.038,boat);
    rod(0x745643,[x,2.23,-4.04],[x,3.83,-6.84],.038,boat);
  }
  return sun=>{night.visible=sun<.88};
}
