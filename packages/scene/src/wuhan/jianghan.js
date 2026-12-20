import {islands} from './layout.js';
import {elevation,sea,halfRoad} from './ring.js';

// Local -Z runs from Hankou to Hanyang. The ring supplies the graded road
// and sidewalks above this slab, including the stripes across both joins.
export function jianghan(kit,deck,length,width){
  const {box,rod,cyl,scene,sign}=kit;
  const {sin,cos,PI,hypot,atan2}=Math;
  const cream=0xf3e8cc,stone=0xc4b69e,steel=0x334858,edge=0x70848a;
  const bay=length/2,water=sea-deck.position.y;
  deck.name='江汉一桥';
  const block=(color,x,y,z,w,h,d)=>box(color,x,y,z,w,h,d,deck);
  // The outer Hanyang bank meets the bridge at an angle. Carry the
  // outside walkway and parapet to the start of the curved river rail.
  // Short slab sections also bound the swept clearance test locally
  // as the bus begins to pitch up on the far bank.
  const sections=Math.ceil(length/.72);
  for(let i=0;i<sections;i++)block(stone,0,-.124,-(i+.5)*length/sections,width,.29,length/sections);
  block(stone,2.72,-.08,-length-.4,1.36,.32,.82);
  block(cream,3.31,.18,-length-.4,.16,.14,.82);
  block(cream,3.31,.86,-length-.4,.115,.089,.82);
  for(let j=1;j<=4;j++)block(edge,3.31,.53,-length-j*.16,.04,.6,.045);
  // Cap the existing vertical bank faces with masonry at the abutments.
  // Sample along the actual shoreline, without moving the island boundaries.
  const bank=kit.group();
  const {x:cx,z:cz}=deck.position,a=deck.rotation.y;
  for(const {rim} of islands.slice(0,2)){
    for(const [i,[x,z]] of rim.entries()){
      const [u,v]=rim[(i+1)%rim.length],dx=u-x,dz=v-z;
      const len=hypot(dx,dz),n=Math.ceil(len/.78),yaw=-atan2(dz,dx);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,px=x+t*dx,pz=z+t*dz;
        const d=-(px-cx)*sin(a)-(pz-cz)*cos(a),side=(px-cx)*cos(a)-(pz-cz)*sin(a);
        if(Math.min(Math.abs(d),Math.abs(d-length))>4.2||Math.abs(side)>9)continue;
        const top=elevation(px,pz),h=top-sea;
        for(let k=0;k<9;k++){
          const tint=k===0?0x657977:(i+j+k)%3?0x9b9d90:0xada99a;
          box(tint,px,sea+(k+.5)*h/9,pz,len/n-.013,h/9-.021,.32,bank).rotation.y=yaw;
        }
        if(Math.abs(side)<3.95)continue;
        kit.rock(j%3?0x487549:0x708f49,px,top-.15,pz,.56,.29+j%4*.21,.48,bank);
        kit.rock(0x687572,px,sea+.06,pz,.74,.45+j%3*.11,.73,bank);
      }
    }
  }
  // Full-width end bearings and a common central pier with rounded noses.
  for(const i of [0,1,2]){
    const z=-i*bay,foot=water-.28,top=-1.28;
    const w=width-.96,d=i===1?.62:.83;
    block(stone,0,(foot+top)/2,z,w,top-foot,d);
    for(const side of [-1,1]){
      cyl(stone,side*w/2,(foot+top)/2,z,d/2,top-foot,d/2,deck);
      block(cream,side*(w/2-.26),-.82,z,.46,.94,.42);
    }
    block(cream,0,top,z,w+.79,.23,d+.16);
    block(steel,0,top+.14,z,w+.5,.065,d);
    block(stone,0,-.72,z,w+.34,.85,.39);
    block(0x807e73,0,water+.17,z,w+.72,.48,d+.22);
    for(let y=top-.68;y>water+.5;y-=.61)block(0xa09585,0,y,z,w+.01,.023,d+.014);
  }
  // Paired flanges along each dark, shallow parabolic haunch. The transverse
  // beams tie the ribs together below the carriageway, leaving both bays open.
  for(let span=0;span<2;span++){
    const height=t=>-.36-.78*(2*t-1)**2;
    for(let j=0;j<10;j++){
      const a=j/10,b=(j+1)/10,z=-(span+(a+b)/2)*bay;
      const y=(height(a)+height(b))/2,dy=height(b)-height(a);
      for(const x of [-2.94,-1.83,-.61,.61,1.83,2.94]){
        const pitch=atan2(dy,bay/10),len=hypot(dy,bay/10)+.016;
        block(steel,x,y,z,.122,.17,len).rotation.x=pitch;
        block(edge,x,y-.083,z,.19,.039,len).rotation.x=pitch;
        if(y<-.51)block(steel,x,(y-.22)/2,z,.085,-y-.2,.06);
      }
    }
    for(const t of [.2,.5,.8])block(steel,0,height(t),-(span+t)*bay,5.9,.09,.085);
  }
  for(const side of [-1,1]){
    const x=side*(width/2-.085);
    for(let j=0;j<6;j++){
      const z=-length*(j+.5)/6,len=length/6;
      block(cream,x,-.09,z,.19,.38,len);
      block(edge,x,-.286,z,.19,.045,len);
      block(cream,x,.18,z,.16,.14,len);
      block(cream,x,.86,z,.115,.089,len);
      block(edge,x,.914,z,.107,.027,len);
      block(cream,side*halfRoad,.156,z,.087,.08,len);
    }
    for(let i=0;i<=108;i++){
      const z=-i*length/108;
      if(i%6){
        block(edge,x,.53,z,.04,.6,.045);
        continue;
      }
      block(cream,x,.56,z,.14,.75,.126);
      block(stone,x,.954,z,.16,.054,.16);
      block(0xb6a991,side*2.7,.131,z,1.04,.008,.018);
      block(stone,x-side*.08,-.29,z,.26,.18,.115);
    }
    const plaque=sign('江汉一桥',side*(width/2+.022),-.074,-bay,1.52,deck);
    plaque.rotation.y=side*PI/2;
    for(const z of [-bay*.5,-bay*1.5]){
      cyl(edge,x,1.76,z,.043,3.26,.043,deck);
      cyl(steel,x,.57,z,.078,.89,.078,deck);
      for(const dir of [-1,1]){
        const end=z+dir*.61;
        rod(edge,[x,3.06,z],[x,3.32,z+dir*.19],.032,deck);
        rod(edge,[x,3.32,z+dir*.19],[x,3.4,end],.032,deck);
        block(cream,x,3.416,end,.16,.065,.37);
        block('!#ffe5aa',x,3.377,end,.135,.038,.33);
        const a=deck.rotation.y,p=deck.position;
        scene.userData.lanterns.push(p.x+x*cos(a)+end*sin(a),p.y+3.36,p.z-x*sin(a)+end*cos(a));
      }
    }
  }
}
