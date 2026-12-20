import {sea} from './ring.js';

// Local -Z runs from Guishan to Sheshan. All structure is measured from
// the frozen road datum. Keep the lower track envelope open through the ends.
export const spans=9;
const steel=0x365365,flange=0x638090,edge=0x9fb3b7,shadow=0x243c4b;
const stone=0xd4c4ab,cap=0xf4e4c7,course=0xad9c88,plinth=0x827e76;
const ashlar=0xc7c6bd,limestone=0xe6e4d9,granite=0x858987,recess=0x565d60;

export function yangtze(kit,deck,length,width){
  const {box,cyl}=kit;
  deck.name='Yangtze main span';
  const bay=length/spans,base=sea-deck.position.y;
  const block=(color,x,y,z,w,h,d)=>box(color,x,y,z,w,h,d,deck);
  function tower(x,z){
    const side=Math.sign(x);
    block(plinth,x,base+.25,z,2.46,1.08,2.74);
    block(ashlar,x,(base+.39)/2,z,2.12,.39-base,2.38);
    for(const y of [base+.85,-3.48,-.27]){
      block(granite,x,y,z,2.25,.16,2.51);
      block(limestone,x,y+.12,z,2.38,.12,2.62);
    }
    for(const k of [-1,1]){
      for(const dz of [-.91,.91])block(limestone,x+k*1.06,-1.39,z+dz,.12,3.46,.19);
      for(const dx of [-.77,.77])block(limestone,x+dx,-1.39,z+k*1.19,.2,3.46,.12);
      for(const y of [-2,-1.16]){
        const h=.68;
        const sill=y-h/2;
        for(const face of [-1,1]){
          block(limestone,x+face*1.1,sill,z+k*.37,.14,.075,.5);
          block(limestone,x+k*.34,sill,z+face*1.23,.49,.075,.14);
          block(granite,x+face*1.095,y+h*.18,z+k*.37,.05,.044,.37);
          block(granite,x+k*.34,y+h*.18,z+face*1.229,.36,.044,.05);
        }
        block(recess,x+side*1.065,y,z+k*.37,.05,h,.37);
        block(recess,x+k*.34,y,z+side*1.194,.36,h,.05);
        block(recess,x+k*.34,y,z-side*1.194,.36,h,.05);
        block(recess,x-side*1.065,y,z+k*.37,.05,h,.37);
      }
      block(limestone,x+side*1.06,-5.85,z+k*.74,.15,4.22,.17);
    }
    for(const y of [-7.17,-6.3,-5.43,-4.56]){
      block(granite,x,y,z,2.143,.045,2.4);
    }
    // Open gallery with a shallow stepped threshold and three river windows.
    block(limestone,x,.354,z,2.24,.13,2.48);
    block(granite,x-side*1.28,.186,z,.38,.105,1.5);
    block(ashlar,x-side*1.16,.277,z,.27,.109,1.5);
    block(ashlar,x,2.597,z,2.33,.11,2.59);
    block(limestone,x,2.531,z,1.24,.045,1.24);
    block(limestone,x,2.49,z,.96,.065,.96);
    for(const k of [-1,1]){
      for(const f of [-1,1]){
        const X=x+f*.94,Z=z+k*1.04;
        block(ashlar,X,1.49,Z,.32,2.15,.33);
        for(const h of [.51,2.39])block(limestone,X,h,Z,.398,.18,.409);
        block(granite,X+f*.16,1.45,Z,.035,1.63,.124);
      }
      block(ashlar,x,.68,z+k*1.13,1.68,.53,.15);
      block(limestone,x,.96,z+k*1.13,1.69,.09,.26);
      block(ashlar,x,2.23,z+k*1.13,1.68,.106,.123);
      block(limestone,x,1.13,z+k*1.11,1.68,.088,.094);
      block(ashlar,x+side*.995,1.77,z+k*.58,.098,1.54,.105);
      block(ashlar,x-side*.99,1.46,z+k*.745,.166,2.04,.117);
      for(const j of [-1,1])block(ashlar,x+k*.39,2.38,z+j*1.13,.047,.29,.066);
    }
    block(ashlar,x+side,.68,z,.15,.53,1.92);
    block(limestone,x+side,.96,z,.264,.09,1.92);
    for(const h of [1.13,2.23])block(limestone,x+side,h,z,.1,.089,1.92);
    block(ashlar,x-side,2.4,z,.23,.28,1.6);
    block(limestone,x-side*1.123,2.4,z,.04,.055,1.35);
    block(limestone,x,2.74,z,2.54,.2,2.74);
    // Inlaid stone courses pick up the muted river blue of the trusses.
    const slate=0x396577,ochre=0xb68556;
    // Echo the steel lattice on the inner window aprons.
    for(const k of [-1,1]){
      block(slate,x,.694,z+k*1.046,1.53,.34,.044);
      for(let i=0;i<8;i++){
        block(ochre,x-.665+i*.19,.692,z+k*1.013,.032,.327,.033).rotation.z=(i%2?1:-1)*.61;
      }
      for(const h of [.548,.838])block(limestone,x,h,z+k*1.01,1.53,.034,.037);
      for(const f of [-1,1]){
        const X=x+f*.77,Z=z+k*.963;
        block(slate,X,1.91,Z,.092,.461,.164);
        block('!#ffe4a7',X-f*.05,1.91,Z,.087,.304,.133);
        for(const h of [1.741,2.079])block(ochre,X-f*.042,h,Z,.121,.046,.181);
      }
      block(slate,x,.425,z+k*.785,1.5,.016,.043);
      block(slate,x+k*.73,.425,z,.042,.016,1.55);
      block(slate,x,2.443,z+k*.469,1,.052,.07);
      block(slate,x+k*.469,2.443,z,.07,.052,.91);
    }
    block(ochre,x,.43,z,.861,.012,.861).rotation.y=Math.PI/4;
    block(slate,x,.439,z,.773,.012,.773).rotation.y=Math.PI/4;
    block(limestone,x,.447,z,.42,.01,.42);
    block('!#ffedbf',x,2.444,z,.738,.058,.738);
    block(slate,x+side*.908,.688,z,.047,.341,1.72);
    kit.sign('武汉长江大桥',x+side*.875,.69,z,1.52,deck).rotation.y=-side*Math.PI/2;
    block(slate,x,2.826,z,2.39,.054,2.58);
    block(ochre,x,2.638,z,2.42,.033,2.63);
    block(slate,x,3.514,z,2.26,.052,2.45);
    block(slate,x,.306,z,2.268,.059,2.493);
    for(const face of [-1,1]){
      for(const k of [-1,1]){
        block(slate,x+face*1.124,1.49,z+k*1.04,.019,1.64,.063);
        block(slate,x+face*.94,1.49,z+k*1.211,.069,1.64,.019);
      }
      block(slate,x,3.235,z+face*1.177,.27,.27,.051).rotation.z=Math.PI/4;
      block(ochre,x,3.235,z+face*1.21,.134,.134,.028).rotation.z=Math.PI/4;
      block(slate,x+face*1.09,3.235,z,.051,.27,.27).rotation.x=Math.PI/4;
      block(ochre,x+face*1.123,3.235,z,.028,.134,.134).rotation.x=Math.PI/4;
    }
    // Recessed stone flutes between two continuous coping courses.
    block(granite,x,2.89,z,2.26,.12,2.44);
    block(ashlar,x,3.24,z,2.13,.6,2.31);
    for(const face of [-1,1]){
      for(let i=-3;i<=3;i++){
        block(granite,x+face*1.067,3.23,z+i*.246,.028,.37,.113);
        block(granite,x+i*.246,3.23,z+face*1.158,.113,.37,.028);
      }
      for(const k of [-1,1])block(limestone,x+face*.968,3.24,z+k*1.044,.26,.61,.273);
    }
    block(limestone,x,3.6,z,2.31,.15,2.49);
    block(ashlar,x,3.76,z,2.018,.18,2.203);
  }
  // Three continuous units of three openings. Stepped cutwaters, cap
  // courses and paired steel bearings break up the waterline.
  for(let i=1;i<spans;i++){
    const z=-i*bay,d=i%3===0?1.32:1.12;
    block(plinth,0,base+.21,z,5.9,1.02,d+.36);
    block(stone,0,(base-3.47)/2,z,5.55,-3.47-base,d);
    for(const side of [-1,1]){
      cyl(stone,side*2.77,(base-3.47)/2,z,d/2,-3.47-base,d/2,deck);
      cyl(plinth,side*2.95,base+.21,z,d/2+.18,1.02,d/2+.18,deck);
      block(shadow,side*2.68,-3.36,z,.48,.24,.8);
    }
    block(course,0,-3.81,z,6.5,.32,d+.18);
    block(cap,0,-3.57,z,6.86,.24,d+.38);
    block(course,0,base+.81,z,6.8,.2,d+.22);
  }
  block(0x909b9c,0,-.25,-length/2,width,.62,length);
  // Transverse floor beams support the rail deck. Longitudinal stringers
  // leave a clear lane through each bay for the water-level view.
  for(let i=0;i<spans*2;i++){
    block(steel,0,-3.35,-(i+.5)*bay/2,width-.84,.16,.22);
  }
  for(const offset of [-2,-.87,.87,2])block(flange,offset,-3.38,-length/2,.17,.24,length);
  block(shadow,0,-3.09,-length/2,width-.62,.36,length);
  for(const s of [-1,1]){
    const x=s*(width/2-.48);
    block(cap,s*(width/2-.06),-.12,-length/2,.16,.34,length);
    block(steel,x,-.48,-length/2,.32,.29,length);
    block(flange,x,-3.04,-length/2,.36,.39,length);
    for(const y of [-.62,-2.87])block(edge,x,y,-length/2,.4,.075,length);
    block(0x8a9392,s*.64,-2.86,-length/2,.1,.13,length);
    const step=bay/2;
    for(let j=0;j<spans*2;j++){
      const z=-(j+.5)*step;
      for(const k of [-1,1]){
        const bar=block(k===1?flange:steel,x+s*k*.056,-1.745,z,.125,.155,Math.hypot(step,2.35));
        bar.rotation.x=k*Math.atan2(2.35,step);
      }
      block(edge,x+s*.16,-1.745,z,.105,.29,.29).rotation.x=Math.PI/4;
      block(steel,x,-1.75,z+step/2,.22,2.35,j%2 ? .105 : .2);
      for(const y of [-.73,-2.77])block(flange,x+s*.1,y,z+step/2,.15,.31,.43);
    }
    for(const z of [-1.38,1.38-length]){
      tower(s*(width/2+1),z);
      block(stone,s*2.72,(base-3.34)/2,z,1.4,-3.34-base,2.56);
      block(cap,s*2.74,-3.37,z,1.65,.24,2.71);
    }
  }
}
