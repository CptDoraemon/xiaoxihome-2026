import {sea} from './ring.js';

// Local -Z runs from Guishan to Sheshan. All structure is measured from
// the frozen road datum. Keep the lower track envelope open through the ends.
export const spans=9;
const steel=0x365365,flange=0x638090,edge=0x9fb3b7,shadow=0x243c4b;
const stone=0xd4c4ab,cap=0xf4e4c7,course=0xad9c88,plinth=0x827e76;
const tile=0x246760,gold=0xe7ae57,red=0x99452d,glass=0x274254;

// Two sweeps of flared eaves, with four long faces and clipped corners.
// Share the same faceted roof across all four pavilions.
function roofGeometry(T){
  const points=[],colors=[];
  const rim=[[-1,-.68],[-.68,-1],[0,-1],[.68,-1],[1,-.68],[1,0],
    [1,.68],[.68,1],[0,1],[-.68,1],[-1,.68],[-1,0]];
  function sweep(rows){
    let previous;
    for(const [r,y,lip,tint] of rows){
      const loop=rim.map(([x,z])=>[x*r,y+(x&&z?lip:0),z*r]);
      if(previous){
        const c=new T.Color(tint);
        for(let i=0;i<rim.length;i++){
          const j=(i+1)%rim.length;
          for(const p of [previous[i],loop[i],loop[j],previous[i],loop[j],previous[j]]){
            points.push(...p);colors.push(c.r,c.g,c.b);
          }
        }
      }
      previous=loop;
    }
  }
  sweep([[.86,3.04,0],[1.43,3.12,.09,red],[1.43,3.18,.09,gold],
    [1.04,3.32,0,tile],[.78,3.52,0,0x3b8171]]);
  sweep([[.71,3.66,0],[1.18,3.72,.08,red],[1.18,3.79,.08,gold],
    [.75,3.98,0,tile],[.36,4.22,0,0x32796a],[.04,4.58,0,tile]]);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals();
  return g;
}

export function yangtze(kit,deck,length,width){
  const {T,box,ball,cyl}=kit;
  deck.name='Yangtze main span';
  const bay=length/spans,base=sea-deck.position.y;
  const block=(color,x,y,z,w,h,d)=>box(color,x,y,z,w,h,d,deck);
  const roofs=new T.InstancedMesh(roofGeometry(T),new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.73
  }),4);
  roofs.castShadow=roofs.receiveShadow=true;
  deck.add(roofs);
  let roofIndex=0;
  function tower(x,z){
    const side=Math.sign(x);
    block(plinth,x,base+.25,z,2.46,1.08,2.74);
    block(stone,x,(base+1.86)/2,z,2.12,1.86-base,2.38);
    for(const y of [base+.85,-3.48,-.27,1.67]){
      block(course,x,y,z,2.25,.16,2.51);
      block(cap,x,y+.12,z,2.38,.12,2.62);
    }
    for(const k of [-1,1]){
      for(const dz of [-.91,.91])block(cap,x+k*1.06,-.74,z+dz,.12,4.77,.19);
      for(const dx of [-.77,.77])block(cap,x+dx,-.74,z+k*1.19,.2,4.77,.12);
      for(const y of [-2,-1.16,.8]){
        const h=y<0 ? .68 : 1.08;
        const sill=y-h/2;
        for(const face of [-1,1]){
          block(cap,x+face*1.1,sill,z+k*.37,.14,.075,.5);
          block(cap,x+k*.34,sill,z+face*1.23,.49,.075,.14);
          block(course,x+face*1.095,y+h*.18,z+k*.37,.05,.044,.37);
          block(course,x+k*.34,y+h*.18,z+face*1.229,.36,.044,.05);
        }
        block(glass,x+side*1.065,y,z+k*.37,.05,h,.37);
        block(glass,x+k*.34,y,z+side*1.194,.36,h,.05);
        block(glass,x+k*.34,y,z-side*1.194,.36,h,.05);
        block(glass,x-side*1.065,y,z+k*.37,.05,h,.37);
      }
      block(cap,x+side*1.06,-5.85,z+k*.74,.15,4.22,.17);
    }
    for(const y of [-7.17,-6.3,-5.43,-4.56]){
      block(course,x,y,z,2.143,.045,2.4);
    }
    block(cap,x,1.98,z,2.54,.2,2.74);
    block(glass,x,2.54,z,1.61,.97,1.61);
    for(const dx of [-.9,0,.9])for(const dz of [-.9,0,.9]){
      if(dx||dz)block(red,x+dx,2.6,z+dz,.14,1.08,.14);
    }
    for(const k of [-1,1]){
      block(gold,x+k*.93,2.93,z,.09,.08,1.87);
      block(gold,x,2.93,z+k*.93,1.87,.08,.09);
    }
    block(red,x,3.59,z,1.58,.34,1.58);
    block(gold,x,3.65,z,1.62,.055,1.62);
    roofs.setMatrixAt(roofIndex++,new T.Matrix4().makeTranslation(x,0,z));
    cyl(gold,x,4.55,z,.1,.3,.1,deck);
    ball(0xc4412a,x,4.79,z,.19,.19,.19,deck);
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
