import {coast,offset} from './starfall-fort.js'

// Non-playable west coast. All markers sit outside the ditch, so landmarks
// never hide a soldier or suggest that the player can leave the rampart.
export function shore(g,X){
  const box=(x,...args)=>g.box(X+x,...args)
  const tube=(x,...args)=>g.tube(X+x,...args)
  const rock=(x,...args)=>g.rock(X+x,...args)
  let seed=614
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const chalk=0xe6d7b9,clay=0xb15239,iron=0x2c4649,wood=0x795339,bronze=0xcb9750
  g.boxGroup='shore'
  g.region='shore'
  const beach=offset(coast,-6)
  for(let i=0;i<17;i++){
    const [x,y]=beach[i],[u,v]=beach[i+1]
    const length=Math.hypot(u-x,v-y)
    const nx=(y-v)/length,ny=(u-x)/length
    // Small groups of angular boulders break the otherwise straight shoreline.
    for(let j=0;j<length/4;j++){
      const t=j*4/length,q=rand()*6-2
      const a=x+(u-x)*t+nx*q,b=y+(v-y)*t+ny*q
      const r=1.4+rand()*4.6
      rock(a,b,.24,r*1.6,r,1+r*.56,[0x746f63,0x877c6f,0x9c9480][j%3],rand()*3,rand()*.5)
      if(j%3===0)rock(a+nx*4,b+ny*4,.16,3.8,2.6,1.3,0x615f59,j)
    }
  }

  // Small fittings share the ordinary static batches. Only the rocks
  // and dock need their own spatial groups.
  g.region=null
  // Low signal light on the headland with the keeper's cottage and a slip.
  const x=-159,y=209
  tube(x,y,4.1,16,16,1.4,0x88755f)
  tube(x,y,4.9,15.7,15.7,.32,chalk)
  for(const [z,w,d,color] of [[5.6,10,1.3,iron],[9.6,9,7,chalk],[14,8.3,2.4,clay],
    [17.8,7.8,5.4,chalk],[20.9,9.3,.52,iron],[21.3,10.2,.36,chalk],
    [21.62,7.8,.36,iron],[23.2,5.45,3.12,0xffc673],[24.89,6.6,.33,iron]]){
    tube(x,y,z,w,w,d,color)
  }
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6,dx=Math.sin(a),dy=Math.cos(a)
    box(x+dx*2.79,y+dy*2.79,23.27,.29,.29,3.17,iron,a)
    box(x+dx*4.67,y+dy*4.67,22.07,.15,.15,1.4,iron,a)
    box(x+dx*4.67,y+dy*4.67,22.75,2.56,.16,.14,iron,a)
    if(j%3===0)for(const z of [10.3,17.92]){
      const r=z>12?3.8:4.42
      box(x+dx*r,y+dy*r,z,1.15,.26,2.11,iron,a)
      box(x+dx*r,y+dy*r,z-1.11,1.55,.61,.22,bronze,a)
    }
  }
  g.cone(X+x,y,26.1,7.5,7.5,2.24,0x3e706d)
  tube(x,y,28.08,.21,.21,2.28,iron)
  g.glow(X+x+2.7,y,23.2,6,6,6,0xffb457)
  box(-151,191,6.35,11,16,5.7,chalk)
  for(const s of [-1,1]){
    box(-151+s*2.85,191,10.13,6.58,17.6,.44,clay,0,0,-s*.34)
    for(const v of [185,197])box(-151+s*5.51,v,6.54,.16,1.97,2.27,iron)
  }
  box(-151,191,11.16,.48,17.81,.4,0x834337)
  box(-153,195,10.4,1.4,1.8,3.72,0x998774)
  box(-156.65,192,5.11,.24,2.34,3.24,wood)
  box(-156.83,192,6.83,.61,2.82,.25,chalk)
  box(-157.11,192,3.74,1.82,3.27,.47,0xb3a281)
  for(const s of [-1,1]){
    for(const y of [185,197]){
      for(const t of [-1,1])box(-151+s*5.62,y+t*1.36,6.51,.2,.69,2.32,0x396865)
      box(-151+s*5.75,y,5.43,.43,2.51,.21,chalk)
    }
    for(let j=0;j<8;j++){
      const t=(j+.5)/8
      box(-151+s*5.5*t,191,10.94-1.86*t,.81,17.7,.18,0xc36a48)
    }
  }
  for(const [u,v,w,d] of [[x,y,23,22],[-151,191,20,23],[-169,199,7,8]])
    g.shade(X+u,v,3.555,w,d,1,0)
  // Short cedar fence, stacked supply crates and rain barrels on the lawn.
  for(let i=0;i<8;i++)box(-169+i*3.75,178,4.34,.31,.31,1.94,wood)
  for(const h of [4.24,4.93])box(-155.85,178,h,26.6,.21,.21,0x9c7956)
  for(const [u,v] of [[-169,198],[-167.5,199],[-169.4,200],[-156,182]]){
    tube(u,v,4.24,1.55,1.55,1.45,wood)
    for(const h of [3.8,4.68])tube(u,v,h,1.61,1.61,.13,iron)
  }
  for(let i=0;i<7;i++)box(-160+(i%3)*2.1,183+Math.floor(i/3)*1.78,4.19,2,1.6,1.34,0xa47546)
  // The dock is solid at a distance. Boards and cleats share a near batch.
  box(-190,196,2.79,34,5.83,.65,wood)
  for(let i=0;i<9;i++)box(-172.94-i*.91,196,3.59-.048*i,.9,5.93,.22,i%2?0x946f49:0x876141)
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const u=-175-i*6,v=196+s*2.72
    box(u,v,1.86,.66,.66,4.9,0x69452f)
    box(u,v,4.1,.72,.72,.34,chalk)
  }
  // A moored launch. Narrower courses at both ends give it a raised prow
  // without another hull material or per-frame transform.
  const berth=-199
  for(let j=-7;j<=7;j++){
    const f=Math.abs(j/8),w=4.54*(1-f*f),u=berth+j*1.07
    box(u,202.28,.4,1.09,w,1.33,iron)
    box(u,202.28,.99,1.09,w-.24,.31,wood)
    for(const s of [-1,1]){
      box(u,202.28+s*w*.5,1.16,1.11,.28,.53+f*f,0x34716b)
      box(u,202.28+s*w*.5,1.48+f*f*.5,1.12,.36,.17,chalk)
    }
    if(j%4===0)box(u,202.28,1.38,.76,w,.28,0xc89159)
  }
  tube(berth-2,202.28,4.42,.18,.18,6.66,wood)
  box(berth-.74,202.28,7.06,2.53,.08,.98,clay)
  for(const s of [-1,1])box(berth+s*5.76,199.76,2.59,.1,4.13,.11,0xd4b68b,0,-.58)
  g.detail=125
  for(let i=0;i<31;i++)box(-181.4-i*.82,196,3.19,.78,5.9,.18,i%3?0x997253:0x8b6040)
  g.detail=0
  g.region=null
  g.boxGroup=0
}
