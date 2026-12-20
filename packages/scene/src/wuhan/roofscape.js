// Keep all fittings in the host building's static batches.
export function roofscape(kit,parent,x,y,z,w,d,type){
  const {box,cyl,rod,rock}=kit;
  const trim=type==='school'?0x599494:0x686362,stone=0xdacbbb,iron=0x374859;
  function slab(c,u,h,v,a,b,e){return box(c,x+u,y+h,z+v,a,b,e,parent)}
  for(const k of [-1,1]){
    slab(trim,0,.156,k*(d/2-.09),w,.32,.154);
    slab(stone,k*(w/2-.09),.154,0,.153,.31,d-.34);
  }
  if(type==='lane'){
    if(w<4)return;
    for(let j=0;j<3;j++){
      slab(0x457390,(j-1)*.82,.48,0,.76,.1,1.32).rotation.x=.42;
      slab(iron,(j-1)*.82,.39,-.53,.054,.79,.064);
    }
    cyl(stone,x,y+.86,z-.61,.286,2.62,.286,parent).rotation.z=Math.PI/2;
    return;
  }
  const u=-w*.279,v=-d*.21;
  slab(stone,u,.68,v,2.37,1.36,1.82);
  slab(trim,u,1.39,v,2.59,.13,2.03);
  slab(iron,u+.37,.525,v+.936,.73,1.05,.079);
  for(let j=0;j<4;j++)slab(trim,u-.61,.93-j*.136,v+.96,.72,.077,.103);
  if(type==='school'){
    for(const k of [-1,1]){
      slab(stone,k*2,.25,1.72,2.86,.5,.78);
      for(let j=-2;j<=2;j++)rock(j%2?0x578549:0x82a34b,x+k*2+j*.51,y+.62,z+1.72,.38,.37,.38,parent);
    }
    rod(iron,[x+2,y,z-1],[x+2,y+2.41,z-1],.042,parent);
    for(const s of [-1,1])kit.cone(stone,x+2+s*.29,y+2,z-1,.26,.61,.26,parent).rotation.z=s*Math.PI/2;
  }else{
    for(let j=0;j<3;j++){
      const a=w*.27;
      slab(0xb2b5aa,a,.409,j*1.69-2,1.72,.818,1.36);
      cyl(iron,x+a,y+.847,z+j*1.69-2,.539,.067,.539,parent);
      for(let k=-2;k<=2;k++)slab(stone,a+k*.18,.89,j*1.69-2,.052,.049,.87);
    }
    slab(trim,0,.157,-2,w*.47,.28,.41);
    slab(trim,0,.166,-.24,.39,.32,3.13);
    if(w>12){
      cyl(0x939da0,x+u,y+.934,z+2,.92,1.83,.92,parent);
      for(const h of [.18,1.56,1.87])cyl(iron,x+u,y+h,z+2,.955,.092,.955,parent);
    }
  }
}
