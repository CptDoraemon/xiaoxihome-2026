// Two independent, mirrored trunks protect the bridge. Absolute elevations
// and openings are shared by physics, the renderer, and the route survey.
const flights=[[-53,-48,16,21,8],[-45,-40,21,26,3]]
const gates=[[-56,16],[-40,26]]
export const liftStops=[[12.56,23.86,16],[12.56,27.85,9]]
export function indicator(flags,pad){
  if(flags[1].owner!==0||!pad)return 'off'
  if(pad.obstructed)return 'blocked'
  if(pad.motion)return pad.motion>0?'up':'down'
  return pad.top===16?'upper':'lower'
}
export const platform={x:17,y:26,w:8,d:8}
export const upRoute=[[21,-58],[21,-54.5],[16,-54.5],[16,-46.5],[21,-46.5],[21,-38]]
export const downRoute=[[21,-38],[21,-46.5],[16,-46.5],[16,-54.5],[11,-54.5],[7,-49],[7,-17],[7,-8],[7,23]]
const gray=0x788993,trim=0x293945,white=0xbac9c8,amber=0xfbb43b,blue=0x226575
export function trunkLayout(box,ceilings){
  // Solid full-height infill between the two cut-outs in each bulkhead.
  const span=(y,d,z,h,offset,halfWidth)=>{
    box('bulkhead',24,y,2*(offset-halfWidth),d,h,z)
    for(const s of [-1,1]){
      const width=11-offset-halfWidth
      box('bulkhead',24+s*(11-width/2),y,width,d,h,z)
    }
  }
  for(const [y,z] of gates){
    span(y,.48,z,y===-56?5:4.8,3,1.04)
    ceilings.push([13,35,y-.24,y+.24,z+2.38,z+5])
  }
  for(const [start,end,lo,hi,offset] of flights){
    span((start+end)/2,end-start,lo-.3,hi-lo+3.7,offset,1.22)
    for(let i=start;i<end;i++)ceilings.push([13,35,i,i+1,lo+i-start+3.44,lo+i-start+3.76])
  }
  for(const [y,z] of [[-54.5,16],[-46.5,21]]){
    ceilings.push([13,35,y-1.5,y+1.5,z+3.12,z+3.44])
  }
  // Inboard exit from the bottom landing to the open deck.
  for(const y of [-55.77,-53.23])box('bulkhead',13,y,.41,.46,3.2,16)
  ceilings.push([12.8,13.2,-55.54,-53.46,18.38,19.2])
  box('bulkhead',24,-12,22,.55,5,26)
  // Deck passage and lower return. The upper path is on the other side of
  // the coaming. A real support slab continues over the hangar to the lift.
  box('bulkhead',9,3,.25,38,8.08,9)
  box('bulkhead',5,-12,.23,8,8,9)
  box('bulkhead',2,-8,6,.44,6.6,9)
  box('bulkhead',-1,7,.44,30,6.6,9)
  box('bulkhead',-10.5,22,31,.45,6.6,9)
  box('bulkhead',17.5,22,17,.45,6.6,9)
  for(const y of [-9,22])ceilings.push([5,9,y-.2,y+.2,11.68,15.65])
  ceilings.push([5,9,-11,-8,15.6,16],[-1,9,-8,22,15.6,16])
  Object.assign(box('landingDeck',11,26,4,8,.4,15.6),{deck:true,raised:true})
  for(const [x,y,w,d] of [[9,26,.18,8],[21,26,.18,8],[15,30,12,.18],[17,22,8,.18]]){
    Object.assign(box('coaming',x,y,w,d,1.28,16),{raised:true})
  }
}

export function trunkFittings(g,X){
  const box=(x,...args)=>g.box(X+x,...args)
  for(const [y,z] of gates){
    box(24,y,z+3.64,22,.49,2.52,gray)
    for(const s of [-1,1]){
      const x=24+s*3
      for(const k of [-1,1]){
        box(x+k*1.05,y,z+1.19,.16,.67,2.38,trim)
        box(x+k*1.03,y,z+.51,.15,.72,.86,amber)
        box(x+k*.96,y,z+2.29,.16,.7,.34,trim,0,0,k*.78)
        for(let j=0;j<3;j++)box(x+k*1.23,y-.28,z+.48+j*.69,.25,.16,.105,white)
      }
      box(x,y,z+2.4,2.3,.67,.16,trim)
      box(x,y,z+.039,1.99,.59,.078,amber)
      box(x,y,z+2.74,.78,.72,.31,trim)
      if(y===-40)box(x,y,z+2.74,.5,.76,.14,0x67e3ad)
    }
  }
  for(const [lo,,z,,offset] of flights){
    for(const side of [-1,1]){
      const x=24+side*offset
      for(let j=0;j<20;j++){
        const y=lo+(j+.5)*.25
        box(x,y,z+j*.25-.06,2.45,.252,.43,0x485969)
        box(x,y-.089,z+j*.25+.164,2.44,.062,.03,j%5?white:amber)
      }
      for(let i=0;i<5;i++)box(x,lo+i+.5,z+i+3.6,2.45,1,.32,trim)
      for(const k of [-1,1]){
        box(x+k*1.08,lo+2.5,z+3.5,.086,7.06,.09,amber,0,Math.PI/4)
        box(x+k*1.18,lo+2.5,z+4.52,.114,7.06,.12,blue,0,Math.PI/4)
        for(let i=0;i<5;i++){
          box(x+k*1.14,lo+i+.5,z+i+1.42,.18,.086,.11,trim)
          box(x+k*1.19,lo+i+.5,z+i+1.08,.085,.26,.09,white)
        }
      }
      for(const j of [1,3])box(x,lo+j+.5,z+j+3.39,1.24,.32,.09,0xfff2cf)
    }
  }
  for(const [y,z] of [[-54.5,16],[-46.5,21]]){
    box(24,y,z+3.28,22,3,.32,trim)
    for(const s of [-1,1]){
      box(24+s*5.5,y,z+3.05,4,.32,.1,white)
      box(24+s*5.5,y,z+.027,7.4,.11,.035,amber)
      for(const d of [-1,1])box(24+s*5.5,y+d*1.12,z+2.93,10,.13,.14,d<0?gray:blue)
    }
  }
  // Match the coaming and corner clips on the side exit.
  box(13,-54.5,18.78,.5,2.14,.8,gray)
  box(13,-54.5,18.4,.6,2.21,.15,trim)
  box(13,-54.5,16.052,.6,2.12,.1,amber)
  for(const side of [-1,1]){
    box(13,-54.5+side*1.06,17.17,.57,.14,2.36,trim)
    box(13,-54.5+side*1.06,16.54,.59,.16,.87,amber)
    box(13,-54.5+side*.97,18.27,.57,.16,.34,trim,0,side*.78)
    for(const [y,z] of [[-54.5,16],[-46.5,21]]){
      // Contrasting turning stripes and a recessed lamp over each corner.
      const x=24+side*(y===-54.5?8:3)
      box(x,y,z+3.04,1.34,.5,.15,gray)
      box(x,y,z+2.955,1.12,.32,.052,0xfff3c9)
      for(const s of [-1,1])box(x+s*.265,y,z+.045,.718,.118,.042,amber,s*.62)
    }
  }
  // The return stair drops under the flight deck alongside the island.
  for(let i=0;i<28;i++){
    box(7,-15.875+i*.25,15.66-i*.25,4,.251,.44,gray)
    box(7,-15.79+i*.25,15.9-i*.25,3.95,.06,.04,i%4?white:amber)
  }
  for(const s of [-1,1]){
    box(7+s*1.78,-12.5,13.54,.102,9.91,.102,amber,0,-Math.PI/4)
    box(7+s*1.82,-12.5,13.03,.105,9.91,.09,trim,0,-Math.PI/4)
    for(let i=0;i<7;i++)box(7+s*1.82,-15.5+i,16-i,.11,.11,1.08,trim)
    box(4+s*4.64,7,10.12,.16,29,.13,amber)
    box(4+s*3.47,7,14.82,.3,29,.27,blue)
  }
  box(7,-8.5,8.8,4,1,.4,trim)
  box(4,7,8.8,10,30,.4,0x57697a)
  for(const y of [-9,22])box(7,y,13.66,4,.42,3.96,gray)
  for(let y=-6;y<=21;y+=4){
    box(4,y,15.24,10,.34,.52,trim)
    box(4,y,14.94,3,.32,.089,white)
    box(7,y,9.03,.14,1.82,.05,amber)
  }
  // Upper landing rails. The lower call box stays on the hangar side.
  for(const [x,y,w,d] of [[9,26,.09,8],[21,26,.09,8],[15,30,12,.09],[17,22,8,.09]]){
    for(const h of [16.53,17.21])box(x,y,h,w,d,.095,amber)
    for(let u=-Math.max(w,d)/2;u<=Math.max(w,d)/2;u+=2)
      box(x+(w>d?u:0),y+(w>d?0:u),16.61,.1,.1,1.22,trim)
  }
  for(const [x,y,z] of liftStops){
    box(x,y,z+.64,.25,.26,1.27,trim)
    box(x,y,z+1.21,.39,.39,.5,amber)
    box(x,y,z+1.66,.7,.26,.46,trim)
    for(const s of [-1,1])box(x,y+s*.21,z+1.21,.26,.065,.22,trim)
  }
}

// Paired steel leaves fold back against the exterior bulkhead. All
// animation derives from the replayable sector clock.
export function hatch(g,X,m){
  const p=m.flags[0],age=p.owner?0:p.securedAt==null?1:Math.min(1,Math.max(0,(m.t-p.securedAt)/1.05))
  const a=age*age*(3-2*age)*Math.PI
  for(const s of [-1,1]){
    const x=X+24+4.05*s
    const plate=(u,v,h,w,d,l,c,roll=0)=>{
      const turn=-s*a
      g.box(x-s*u*Math.cos(turn)+v*Math.sin(turn),-56.39+s*u*Math.sin(turn)+v*Math.cos(turn),16+h,w,d,l,c,turn,0,roll)
    }
    plate(1,0,1.18,2,.18,2.32,gray)
    for(const k of [-1,1]){
      plate(1,k*.11,1.2,1.72,.08,1.99,trim)
      plate(1,k*.16,1.2,1.56,.046,1.82,gray)
      for(let j=0;j<8;j++){
        const t=j*Math.PI/4
        plate(1+.345*Math.sin(t),k*.26,1.09+.345*Math.cos(t),.31,.064,.068,amber,t*s)
      }
      plate(1,k*.22,1.09,.72,.08,.062,amber)
      plate(1,k*.22,1.09,.062,.08,.72,amber)
      plate(1,k*.19,1.83,.43,.06,.31,0x142a36)
    }
    for(const h of [.39,1.17,1.95])plate(.01,0,h,.22,.37,.33,white)
    g.glow(X+24+3*s,-56.42,18.74,.45,.21,.21,age?0x49efa8:0xff562b)
  }
}
