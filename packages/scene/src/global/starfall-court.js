// The arcade, bell tower and fountain share the original collision footprints.
// All lengths here are plan units except heights, which stay in world metres.
const limestone=0xe4d7ba,ashlar=0xbcb29b,ivory=0xffefc9,metal=0x334345
const copper=0x38756e,patina=0x56938a,gold=0xe9b862,bronze=0xb07d40

export function courtyard(g,X,boxes){
  const box=(x,...args)=>g.box(X+x,...args)
  const tube=(x,...args)=>g.tube(X+x,...args)
  const shade=(x,y,w,d,z=4.036)=>g.shade(X+x,y,z,w,d,1,0)
  // Face local +Y down the colonnade or across the clock tower.
  function arch(x,y,z,r,rise,yaw,depth){
    for(let j=0;j<9;j++){
      const a=j*Math.PI/9,b=(j+1)*Math.PI/9
      const u=r*Math.cos(a),v=r*Math.cos(b),h=rise*Math.sin(a),k=rise*Math.sin(b)
      const t=(u+v)*.5
      box(x+t*Math.cos(yaw),y-t*Math.sin(yaw),z+(h+k)*.5,
        Math.hypot(u-v,h-k)+.08,depth+(j===4?.19:0),j===4?.55:.39,
        j===4?ivory:j%2?ashlar:limestone,yaw,0,Math.atan2(h-k,u-v))
    }
  }
  function lantern(x,y,z){
    box(x,y,z,.5,.5,.64,0xffc56c)
    for(const sign of [-1,1]){
      box(x,y,z+.36*sign,.69,.69,.12,metal)
      for(const t of [-1,1])box(x+sign*.24,y+t*.24,z,.055,.055,.68,bronze)
    }
    g.cone(X+x,y,z+.54,.83,.83,.29,copper)
    g.glow(X+x,y,z,1.68,1.68,1.6,0xffae49)
  }
  const tower=boxes.find(b=>b.kind==='tower'),y=tower.y,z=tower.z
  g.boxGroup=5
  shade(0,y,13,14)
  for(const [h,w,c] of [[8.66,8.45,ashlar],[8.96,8.8,limestone],[10.52,8.75,metal],
    [10.82,9.35,ivory],[11.05,9.6,copper],[14.94,9.1,limestone],[15.24,9.85,metal],[15.41,10.2,patina]])
    box(0,y,z+h,w,w,.23,c)
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const x=3.54*s,v=y+3.54*t
      box(x,v,z+4.43,1.05,1.05,8.86,limestone)
      box(x,v,z+12.95,1.01,1.01,3.78,ashlar)
      for(const h of [.4,8.33,11.42,13.42,14.64])
        box(x,v,z+h,1.36,1.36,h===.4?.8:.3,ivory)
      for(let j=0;j<7;j++)box(x,v,z+1.13+j*1.06,1.18,1.18,.48,0xd4c4a7)
    }
    // Sills stop at the door jambs so the entrance stays open visually.
    for(const t of [-1,1])box(t*3.12,y+s*4.05,z+.44,2.22,.46,.88,ashlar)
    box(4.04*s,y,z+.44,.46,8,.88,ashlar)
    arch(0,y+s*3.56,z+13.32,3.35,1.52,0,1.04)
    arch(s*3.56,y,z+13.32,3.35,1.52,Math.PI/2,1.04)
    box(s*2.45,y-4.2,z+3.2,.18,.98,.17,metal)
    lantern(s*2.45,y-4.64,z+2.48)
    for(let j=-3;j<=3;j++){
      box(s*4.18,y+j,z+9.78,.32,.37,1.14,limestone)
      box(j,y+s*4.18,z+9.78,.37,.32,1.14,limestone)
    }
  }
  // The flared lip, waist and yoke remain visible against the sky.
  box(0,y,z+14.66,1,7.17,.36,0x643f2e)
  tube(0,y,z+14.22,.48,.48,.92,metal)
  g.cone(X,y,z+13.25,2.21,2.21,1.42,bronze)
  g.cone(X,y,z+12.27,3.22,3.22,.65,0xc89247)
  for(const [h,r,c] of [[13.94,1.09,gold],[12.6,2.24,bronze],[12.48,2.36,gold],[11.94,3.37,gold]])
    tube(0,y,z+h,r,r,.14,c)
  g.oval(X,y,z+11.72,.59,.59,.65,metal)
  // Stepped verdigris cap, brass ball and arrow vane.
  g.cone(X,y,z+16.03,9.12,9.12,1.13,copper)
  g.oval(X,y,z+16.48,5.46,5.46,2.51,patina)
  tube(0,y,z+16.48,5.57,5.57,.16,metal)
  tube(0,y,z+18.46,.19,.19,2.55,metal)
  g.oval(X,y,z+17.83,.77,.77,.62,gold)
  box(0,y,z+19.05,5.49,.15,.13,gold)
  for(const s of [-1,1]){
    box(2.43,y,z+19.05+s*.2,1,.13,.12,gold,0,0,-s*.44)
    box(-2.14,y,z+19.05+s*.22,1.04,.14,.36,copper,0,0,-s*.21)
  }

  const basin=boxes.find(b=>b.kind==='fountain'),v=basin.y,h=basin.z
  shade(0,v,7.4,7.4,4.073)
  for(const [r,a,d,c] of [[5.32,.09,.18,ashlar],[4.86,.38,.52,0xb6a78d],[5.04,.56,.12,bronze],
    [5.28,.7,.19,ivory],[4.63,.8,.04,0x245a61],[4.25,.83,.03,0x478c8b],
    [1.39,.91,.23,bronze],[1.13,1.04,.12,gold]])
    tube(0,v,h+a,r,r,d,c)
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5
    box(2.46*Math.sin(a),v+2.46*Math.cos(a),h+.8,.043,.55,.021,0x796853,a)
    box(1.27*Math.sin(a),v+1.27*Math.cos(a),h+.854,.53,.05,.018,0x9ed1b9,a)
  }
  for(const s of [-1,1]){
    const x=s*21
    // The arcade follows the existing nine pillars on each side.
    for(let j=0;j<8;j++)arch(x,219+j*6,7.21,2.83,1.28,Math.PI/2,1.22)
    box(x,239,8.95,1.68,48.26,.33,limestone)
    box(x,239,9.19,1.86,48.44,.17,copper)
    for(const w of [215,263])box(s*33,w,12.72,12.5,.61,.39,limestone)
    for(let i=0;i<9;i++){
      const p=216+i*6
      shade(x,p,3.9,3.9,4.043)
      box(x,p,7.24,1.53,1.55,.23,limestone)
      box(x,p,4.63,1.38,1.37,.17,ashlar)
      if(i%4===2){
        box(x-s*.83,p,7.8,1.18,.19,.15,metal)
        lantern(x-s*1.32,p,7.07)
      }
    }
    for(const p of [221,248]){
      const u=16*s
      shade(u,p,7,6)
      tube(u,p,4.65,3.45,3.45,.2,ivory)
      tube(u,p,4.77,2.92,2.92,.13,0x514131)
      for(let i=0;i<9;i++){
        const a=i*Math.PI*2/9
        g.rock(X+u+.98*Math.cos(a),p+.98*Math.sin(a),4.88,1.04,.96,.67,i%2?0x79964b:0x476c46,a)
      }
    }
  }
  g.boxGroup=0
}
