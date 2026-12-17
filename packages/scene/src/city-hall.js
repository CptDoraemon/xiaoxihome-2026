import {cream,steel,white,gold,wood} from './palette.js';
import {lobby} from './lobby.js';
import {chamber} from './chamber.js';
const {abs,cos,sin,hypot,atan2,PI}=Math;
export const landings={
  'City Hall lobby':['Lobby',-16,0,14.11,0],
  'Council terrace':['Terrace',-12.32,3.4,7.95,PI],
  'Council chamber':['Terrace',-11.54,3.4,10.75,PI/2],
  'West roof':['West roof',-22.47,8.08,13.68,-1.15],
  'East roof':['East roof',-9.53,11.08,13.68,1.15]
};

export function cityHall(s){
  const {T,scene,box,rod,rock,sign,group,lanterns,block}=s;
  const obstacles=lobby(s)||[];
  const terrace=chamber(s);
  const glass=new T.MeshStandardMaterial({color:0x85caff,transparent:true,opacity:.14,
    roughness:.19,depthWrite:false,side:T.DoubleSide});
  glass.forceSinglePass=true;
  const panes=[];
  function pane(x,y,z,w,h,a=0){
    const m=new T.Object3D();
    m.position.set(x,y,z);m.rotation.y=a;m.scale.set(w,h,1);m.updateMatrix();
    panes.push(m.matrix);
  }

  // Front curtain wall and open threshold.
  block(-16,10.15,17,8.7);
  for(let i=-8;i<=8;i++){
    const x=-16+i;
    if(i!==2)box(cream,x,1.6,14.55,.108,3.2,.18);
    if(i<8 && i!==1 && i!==2){
      pane(x+.5,1.57,14.51,.98,3.14);
      box(steel,x+.5,2.44,14.51,.99,.064,.095);
      box(steel,x+.5,1.25,14.51,.043,2.46,.085);
    }
  }
  for(const x of [-24.28,-7.72])box(cream,x,1.6,14.5,.55,3.2,.23);
  box(wood,-14,2.63,14.82,3.05,.16,1.16);
  box(gold,-14,2.52,15.34,2.96,.065,.055);
  sign('CITY HALL',-14,2.96,14.72,2.12);
  sign('EXIT',-14,2.29,14.39,1.24).rotation.y=PI;
  const entrance=[];
  for(const k of [-1,1]){
    const door=group(-14+k*.47,0,14.57);
    box(0x2e6583,0,1.23,0,.94,2.46,.079,door);
    box(gold,-k*.36,1.2,.067,.04,.62,.045,door);
    entrance.push(door);
  }

  for(const k of [-1,1]){
    pane(-16+k*8.42,1.66,10.15,8.5,2.65,PI/2);
  }
  // The terrace slab leaves the full headroom of the escalator unobstructed.
  for(const [x,z,w,d] of [[-16,11.125,17.6,7.15],[-16,5.8,17.6,.4],[-21.8,6.775,6,1.55],[-10.2,6.775,6,1.55]]){
    box(0xf2d2af,x,3.3,z,w,.2,d);
  }
  for(let i=0;i<17;i++){
    const x=-24+i;
    box(0xc69d82,x,3.402,11.13,.015,.005,7.11);
    if(abs(i-8)>2)box(0xc69d82,x,3.402,6.58,.015,.005,1.93);
  }
  for(let j=0;j<8;j++)box(0xc69d82,-16,3.402,7.59+j,17.55,.005,.015);
  box(gold,-16,3.21,14.71,17.58,.053,.04);
  for(const k of [-1,1]){
    const z=6.8+k*.65;
    for(const [offset,c,r] of [[0,steel,.102],[.75,steel,.066],[.67,gold,.023]]){
      rod(c,[-18.8,offset,z],[-13.2,offset+3.4,z],r);
    }
    for(let i=0;i<=14;i++){
      const x=-18.8+i*.4,y=3.4*i/14;
      box(steel,x,y+.37,z,.038,.74,.038);
    }
  }
  const steps=group();

  for(let i=0;i<20;i++){
    const x=-18.66+.28*i,y=.17*i;
    box(steel,x,y-.095,6.8,.29,.19,1.2,steps);
    box(gold,x-.125,y+.004,6.8,.026,.014,1.17,steps);
  }
  sign('COUNCIL CHAMBER  ↑',-16,2.91,7.72,2.33);
  for(const k of [-1,1])box(steel,-16+k,3.13,7.68,.04,.36,.04);
  // Avoid a horizontal bar through the arrival at the top.
  box(steel,-16,3.86,7.57,5.64,.066,.075);
  for(const x of [-18.8,-16,-13.2])box(steel,x,3.63,7.57,.064,.46,.064);

  const lifts={};
  for(const side of [-1,1]){
    const name=side<0?'West roof':'East roof',h=side<0?8:11,x=-16+side*7;
    const doors=[];
    for(let i=0;i<30;i++){
      const a=-1.32+(i+.5)*1.78/30;
      function bay(c,r,y,d,height,w){
        box(c,-16+side*r*cos(a),y,11+r*sin(a),d,height,w).rotation.y=-side*a;
      }
      // The wing starts above the occupied lobby. Leave a shaft through
      // the middle, with continuous outer and inner facade bands.
      // Both wings cantilever over the rear promenade at terrace level.
      const base=3.4;
      if(11+7*sin(a)<6.25)bay(cream,7,3.34,2.06,.12,.43);
      for(const r of [5.97,8.03])bay(cream,r,(base+h)/2,.29,h-base,r*.062);
      // A full landing under each cabin keeps the roof surface continuous.
      for(let j=0;j<4;j++){
        const r=5.69+.7*j;
        bay((i+j)%2?0xe6c6ae:0xf2d3b5,r,h+.025,.697,.11,(r+.34)*.0595);
      }
      for(const r of [5.34,8.16]){
        bay(white,r,h+.14,.11,.17,r*.061);
        bay(steel,r,h+.97,.063,.061,r*.062);
        bay(steel,r,h+.55,.036,.87,.044);
        pane(-16+side*r*cos(a),h+.55,11+r*sin(a),r*.061,.8,PI/2-side*a);
      }
      for(let f=4;f<h;f++){
        const lit=(i*13+f*7+side*3+f*i)%17;
        bay(lit===0||lit===6?gold:[0x226a92,0x328bb1,0x194e76][(f+i%2)%3],5.79,f+.36,.067,.81,.328);
        bay(0xd5c6ae,5.764,f-.078,.16,.087,.36);
      }
      if(i===0||i===29){
        bay(cream,7,(base+h)/2,2.26,h-base,.21);
        bay(steel,6.75,h+.97,2.82,.063,.07);
        pane(-16+side*6.75*cos(a),h+.55,11+6.75*sin(a),2.82,.83,-side*a);
      }
      if(i===5||i===13||i===28){
        for(let k=-1;k<=1;k++){
          const r=7.69+.15*k;
          bay(cream,r,h+.27,.24,.36,.39);
          bay(0x578134,r,h+.51,.24,.23,.38);
          bay(k?0xff749e:0xffcc4a,r,h+.65,.19,.16,.27);
        }
      }
      if(i>=8&&i<=11){
        bay(cream,7.8,h+.5,.46,.14,.48);
        if(i===8||i===11)bay(steel,7.8,h+.27,.36,.39,.12);
      }
    }

    // Roof lighting, lift canopy and side windows.
    for(const k of [-1,1]){
      box(steel,x+k*.842,h+1.26,10.14,.07,1.78,1.28);
      box(0x4982a1,x+k*.884,h+1.26,10.14,.034,1.66,1.19);
      for(const offset of [-.33,.33])box(cream,x+k*.907,h+1.26,10.14+offset,.043,1.67,.04);
      box(steel,x+k*.779,h+1.54,11.083,.169,.62,.076);
      box(gold,x+k*.779,h+1.54,11.14,.112,.5,.046);
      box(0xd9b493,x+k*.81,h+.25,11.33,.34,.32,.34);
      for(let i=0;i<6;i++){
        rock(0x668b29,x+k*.81+.11*cos(i),h+.48,11.33+.11*sin(i),.129,.124,.122);
        rock(i%2?0xff82ae:0xffc2d6,x+k*.81+.13*cos(i),h+.58,11.33+.12*sin(i),.09,.075,.083);
      }
    }
    box(steel,x,h+2.65,10.46,2.19,.087,2.49);
    box(white,x,h+2.72,10.46,2.23,.104,2.54);
    box(gold,x,h+2.55,11.48,1.84,.045,.082);
    box(cream,x,h+.015,10.22,1.74,.124,1.67);
    for(const y of [0,h+.08]){
      box(cream,x,y+1.18,9.37,1.71,2.36,.14);
      box(white,x,y+2.46,10.23,2.05,.19,2.08);
      box(gold,x,y+2.35,10.25,1.38,.035,1.43);
      sign(y?name.toUpperCase():name.toUpperCase()+'  ↑',x,y+2.18,11.12,1.61);
      const leaves=[];
      for(const k of [-1,1]){
        box(cream,x+k*.815,y+1.19,10.18,.18,2.38,1.73);
        box(steel,x+k*.703,y+1.02,11,.105,2.04,.15);
        box(gold,x+k*.788,y+1.52,11.062,.079,.46,.079);
        const leaf=group(x+k*.33,y,11);
        box(0x67778b,0,1.03,0,.661,2.06,.061,leaf);
        box(0xd3ae70,-k*.29,1.02,.04,.026,2,.019,leaf);
        leaves.push(leaf);
      }
      doors.push(leaves);
      lanterns.push(x,y+2.16,11.19);
    }
    lifts[name]={x,h:h+.08,doors};
  }
  const glazing=new T.InstancedMesh(new T.PlaneGeometry(),glass,panes.length);
  panes.forEach((m,i)=>glazing.setMatrixAt(i,m));
  scene.add(glazing);
  // One shared cabin. Only one lift can be occupied at any instant.
  const cabin=group();
  cabin.visible=false;
  for(const k of [-1,1]){
    box(wood,k*.716,1.11,0,.078,2.22,1.49,cabin);
    box(steel,0,1.11,k*.716,1.48,2.22,.069,cabin);
    box(gold,0,1.97,k*.664,1.35,.035,.02,cabin);
    box(cream,0,k>0?2.19:.01,0,1.43,.074,1.44,cabin);
    box(gold,k*.53,1.19,.666,.022,1.53,.022,cabin);
  }
  for(const k of [-1,1]){
    box(0x9f7850,k*.52,1.11,.669,.32,2.2,.015,cabin);
    box(gold,k*.347,1.11,.654,.018,2.2,.014,cabin);
    box(cream,k*.48,1.013,.63,.28,.04,.047,cabin);
  }
  box(0x111d31,0,1.45,.65,.616,.49,.027,cabin);
  box(0xb78b48,0,1.29,.631,.519,.068,.014,cabin);
  const gauge=group(0,0,0,cabin);
  box(gold,0,1.29,.613,.5,.041,.021,gauge);
  sign('CITY HALL',0,1.53,.625,.56,cabin).rotation.y=PI;

  function surface(x,z,level){
    const u=abs(x+16);
    if(level==='Lobby'){
      if(u>8.23||z<6.1||z>14.18||((x+16)/1.91)**2+((z-10.15)/1.08)**2<1)return null;
      if(abs(u-7)<1.08&&z>9.13&&z<11.26)return null;
      if(abs(u-4.86)<.4&&z<7.08)return null;
      if(x>-19&&x<-13&&z<7.7)return null;
      return obstacles.some(([a,b,w,d])=>abs(x-a)<w/2+.18&&abs(z-b)<d/2+.18)?null:0;
    }
    if(level==='Terrace'){
      if(u>8.55||z<5.86||z>14.45||!terrace(x,z))return null;
      if(x>-19.02&&x<-12.98&&z<7.76)return null;
      const r=hypot(u,z-11);
      if(u>0&&r>5.49&&r<8.48&&atan2(z-11,u)<.51)return null;
      return 3.4;
    }
    if(!lifts[level])return null;
    const {x:cx,h}=lifts[level],r=hypot(u,z-11),a=atan2(z-11,u);
    if((x+16)*(cx+16)<0||r<5.56||r>7.96||a< -1.273||a>.413)return null;
    if(abs(abs(x-cx)-.81)<.31&&abs(z-11.33)<.34)return null;
    if(abs(x-cx)<1.06&&z>9.14&&z<11.23)return null;
    if(a>-.87&&a<-.58&&r>7.34)return null;
    if([5,13,28].some(i=>abs(a-(-1.32+(i+.5)*1.78/30))<.06&&r>7.28))return null;
    return h;
  }
  return {surface,lifts,cabin,entrance,steps,gauge};
}
