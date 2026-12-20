import {halfRoad} from './ring.js';

const cream=0xf5e5c7,stone=0xd2c4ac,iron=0x264357,bronze=0xae713a;
const {sin,cos,PI,hypot}=Math;

export function bridgeWalk(kit,deck,l,w){
  const {box,cyl,ball,group,scene}=kit;
  const mid=-l/2,n=36,pitch=l/n;
  const lamps=group(0,0,0,deck);
  lamps.name='Yangtze streetlights';
  const poles=[];
  const block=(c,x,y,z,a,b,d)=>box(c,x,y,z,a,b,d,deck);
  for(const side of [-1,1]){
    const x=side*(w/2-.085),curb=side*halfRoad;
    // Solid double center marking and a white edge stripe on the span.
    block(0xffc14d,side*.088,.13,mid,.078,.012,l-.8);
    block(0xfff7e5,side*2.01,.138,mid,.107,.012,l-.6);
    // Slab joints and a narrow kerb separate the walk and the traffic deck.
    block(stone,curb,.161,mid,.12,.105,l);
    block(cream,curb,.226,mid,.125,.028,l);
    block(cream,x,.233,mid,.17,.214,l-5.04);
    block(iron,x,.414,mid,.076,.063,l-5.04);
    block(iron,x,.877,mid,.085,.075,l-5.04);
    block(cream,x,.967,mid,.162,.11,l-5.04);
    block(bronze,x,1.032,mid,.138,.036,l-5.04);
    // Low crash rail on the road side. Leave the approaches open.
    for(const h of [.411,.532])block(0x8fa7af,curb,h,mid,.084,.084,l-5.6);
    for(let i=0;i<n;i++){
      const z=-pitch*(i+.5);
      block(0xb0a99a,side*2.709,.133,z,1.02,.012,.023);
      if(i>=2&&i<n-2)block(iron,curb,.368,z,.082,.407,.103);
      if(!i||i===n-1)continue;
      for(const sign of [-1,1]){
        for(const a of [-.58,-.38])block(iron,x,.646,z+sign*a,.048,.462,.041);
        block(iron,x,.646,z+sign*.267,.045,.039,.679).rotation.x=sign*.706;
        block(iron,x,.646,z+sign*.267,.044,.039,.679).rotation.x=-sign*.706;
      }
      block(bronze,x,.646,z,.078,.22,.22).rotation.x=PI/4;
      block(cream,x-side*.049,.646,z,.036,.124,.124).rotation.x=PI/4;
    }
    for(let i=1;i<n;i++){
      const z=-i*pitch;
      block(stone,x,.611,z,.15,.93,.135);
      block(cream,x,1.058,z,.191,.094,.19);
      if(i%6!==3)continue;
      // Post-2005 steel poles with an oval fixture and curved outreach.
      const arm=x-side*.94;
      box(iron,x,.655,z,.214,1.07,.233,lamps);
      cyl(bronze,x,1.186,z,.117,.092,.117,lamps);
      cyl(iron,x,2.519,z,.055,2.65,.055,lamps);
      kit.rod(iron,[x,3.73,z],[x-side*.23,4.01,z],.05,lamps);
      kit.rod(iron,[x-side*.23,4.01,z],[arm,4.104,z],.05,lamps);
      ball(iron,arm,4.1,z,.356,.111,.152,lamps);
      ball('!#fff0bc',arm,4.046,z,.315,.093,.14,lamps);
      scene.userData.lanterns.push(deck.position.x+arm*cos(deck.rotation.y)+z*sin(deck.rotation.y),
        4.04+deck.position.y,deck.position.z-arm*sin(deck.rotation.y)+z*cos(deck.rotation.y));
      poles.push({x,z,hidden:false,parts:[]});
    }
  }
  // Cache per-post instance rows after studio.finish(). If a lamp crosses
  // the sightline, hide just that post without moving the chase camera.
  let indexed=false;
  return function frame(eye,focus,walk){
    if(!indexed){
      for(const mesh of lamps.children){
        const m=mesh.instanceMatrix;
        for(let j=0;j<mesh.count;j++){
          const i=j*16+13;
          const pole=poles.find(p=>Math.sign(m.array[i-1])===Math.sign(p.x)&&Math.abs(m.array[i+1]-p.z)<.01);
          pole.parts.push([m,i,m.array[i]]);
        }
      }
      indexed=true;
    }
    const c=cos(deck.rotation.y),s=sin(deck.rotation.y);
    const dx=eye.x-focus.x,dz=eye.z-focus.z;
    for(const p of poles){
      const u=deck.position.x+p.x*c+p.z*s-focus.x,v=deck.position.z-p.x*s+p.z*c-focus.z;
      const t=(u*dx+v*dz)/(dx*dx+dz*dz||1);
      const y=focus.y+t*(eye.y-focus.y)-deck.position.y;
      const hide=walk&&t>0&&t<1.03&&y>0&&y<4.32&&hypot(u-dx*t,v-dz*t)<(p.hidden ? .44 : .34);
      if(hide===p.hidden)continue;
      p.hidden=hide;
      for(const [m,i,h] of p.parts){m.array[i]=hide?-50:h;m.needsUpdate=true}
    }
  };
}
