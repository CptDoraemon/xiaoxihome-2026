import {frame} from './geometry.js'

const white=0xe9e5cf,amber=0xf5b52f,steel=0x718595,ink=0x1e303d,pale=0xaabbc1
const half=Math.PI/2

// The ship carries its fictional map number, not an operational hull number.
function numeral(draw,scale){
  for(const [i,bits] of ['1110111','1101011'].entries()){
    const x=(i-.5)*3.1
    for(const [j,[u,v,w,h]] of [[0,2,2.34,.5],[-1,1,.5,2],[1,1,.5,2],[0,0,2.34,.5],[-1,-1,.5,2],[1,-1,.5,2],[0,-2,2.34,.5]].entries())
      if(bits[j]==='1')draw((x+u)*scale,v*scale,w*scale,h*scale)
  }
}

export function markings(g,X){
  function line(x,y,u,v,w,c,h=.04){
    g.box(X+(x+u)/2,(y+v)/2,16+h,w,Math.hypot(u-x,v-y),.022,c,Math.atan2(u-x,v-y))
  }
  const axis=y=>8-(y+166)*.158
  const stripe=(dx,y,v,w,color,h)=>line(axis(y)+dx,y,axis(v)+dx,v,w,color,h)
  stripe(0,-165,68,24.4,0x404953,.017)
  for(const side of [-1,1]){
    stripe(side*12,-165,68,.44,white)
    stripe(side*11.43,-165,68,.14,amber)
    for(let y=-163;y<67;y+=5)stripe(side*12.6,y,y+2,.19,white)
    for(let i=0;i<10;i++)stripe(side*(i+1)*1.09,-164,-158,.59,white)
    for(let i=0;i<10;i++)stripe(side*(i+1)*1.09,61,67,.58,white)
  }
  stripe(0,-165,68,.28,amber)
  for(let y=-156;y<60;y+=7)stripe(0,y,y+3,.56,white,.066)
  for(const y of [-142,-136,-130]){
    line(axis(y)-20,y-3.16,axis(y)+20,y+3.16,.13,ink,.094)
    for(const s of [-1,1])g.box(X+axis(y)+s*20,y+s*3.16,16.12,.94,1,.25,amber,-.156)
  }
  for(const [x,y,u,v] of [[-5,66,-13,165],[6,47,11,157],[-14,-40,-40,58],[-25,-46,-51,50]]){
    line(x,y,u,v,1.28,ink,.08)
    line(x,y,u,v,.47,steel,.112)
    line(x,y,u,v,.105,white,.14)
    for(const s of [-1,1])line(x+s*2.7,y,u+s*2.7,v,.13,white,.074)
    for(let i=0;i<4;i++)line(x-4,y-i,x+4,y-i,.38,amber,.09)
    g.box(X+x,y-6,16.1,11,4,.16,steel,Math.atan2(u-x,v-y))
  }
  for(let y=-150;y<143;y+=6)for(let x=-24;x<26;x+=6)if(y>=22||y<-12||x<0)
    g.tube(X+x,y,16.035,.29,.29,.08,0x202d3a)
  for(const s of [-1,1])for(let y=-159;y<-65;y+=5){
    line(35*s,y,35*s,y+2.3,.28,white)
    g.box(X+s*36.8,y,16.29,.4,1.64,.57,amber)
  }
  for(let y=24;y<84;y+=5)line(14,y,14,y+3.5,.21,amber)
  numeral((x,y,w,d)=>g.box(X+x,151+y,16.13,w,d,.04,white),2.75)
}

export function island(g,X){
  const {box,tube,oval}=frame(g,{x:X+24,y:-26,z:16,yaw:0})
  const gray=0x88979f,trim=0x556674,shade=0x394955,porcelain=0xc5cccb
  function rail(x,y,z,length,turn=0){
    const c=Math.cos(turn),s=Math.sin(turn),count=Math.ceil(length/1.85)
    for(const dz of [.48,1])box(x,y,z+dz,length,.052,.055,trim,turn)
    for(let j=0;j<=count;j++){
      const u=length*(j/count-.5)
      box(x+c*u,y-s*u,z+.52,.066,.066,1.04,gray)
    }
  }
  function dome(x,y,z,d){
    tube(x,y,z+d*.17,d*.71,d*.71,d*.34,trim)
    tube(x,y,z+d*.38,d*.86,d*.86,d*.3,gray)
    oval(x,y,z+d*.62,d,d,d*.93,porcelain)
    tube(x,y,z+d*.615,d*1.055,d*1.055,.074,pale)
  }
  // A flush light-grey array, raked back against each planar facet.
  function array(x,y,z,yaw,size,tilt=.21){
    const at=(offset,w,h,depth,color)=>{
      box(x+Math.sin(yaw)*offset,y+Math.cos(yaw)*offset,z,w,depth,h,color,yaw,tilt)
    }
    at(0,size+.8,size+.8,.48,pale)
    at(.26,size+.15,size+.15,.09,trim)
    at(.32,size,size,.09,0x93a5ad)
    at(.38,size-.51,size-.51,.07,0xa1b2ba)
  }
  // A tall uninterrupted number panel on the seaward face. The opposite
  // bulkhead stays clear for the three deployed assault ladders.
  for(const s of [-1,1]){
    const u=s>0?-7: -10,k=s>0?2.16:1.45
    for(const shadow of [true,false]){
      const stroke=(y,z,w,h,turn=0)=>box(s*(shadow?11.39:11.54),u+s*y*k+(shadow?.22:0),
        (s>0?7.93:5.72)+z*k-(shadow?.22:0),.135,w*k,h*k,shadow?shade:white,0,turn*s)
      // Stencil with chamfered corners and dropped shadow.
      for(const d of [-1,1]){
        stroke(-1.46+d*.98,0,.45,3.23)
        stroke(-1.46,d*1.98,1.26,.45)
        for(const j of [-1,1])stroke(-1.46+j*.8,d*1.8,.45,.72,d*j*.785)
      }
      stroke(1.45,1.98,2.39,.45)
      stroke(.49,1,.47,2.05)
      stroke(1.27,.12,2,.45)
      stroke(2.22,-.08,.45,.72,.785)
      stroke(2.41,-.91,.45,1.53)
      stroke(2.22,-1.8,.45,.72,-.785)
      stroke(1.31,-1.98,1.95,.45)
    }
    for(const y of [-18,-14,-.3,13.67]){
      const h=y< -14?13.9:10.73
      box(11.35*s,y,h/2,.09,.12,h,trim)
      for(let z=1;z<h;z+=3)box(11.42*s,y,z,.12,.28,.13,pale)
    }
    // The roof of the protected stair trunk doubles as a small service flat.
    box(7*s,-23,9.46,8.8,5.95,.21,gray)
    rail(7*s,-25.88,9.56,8.72)
    rail(11.27*s,-23,9.56,5.7,half)
    for(let j=0;j<6;j++)box(s*6,-26.27,6.34+j*.31,6.37,.25,.17,trim)
    if(s<0)for(const x of [13.9,20.4,27.6,34.1]){
      box(x-24,-26,2.44,1.4,.57,4.88,gray)
      box(x-24,-26.32,2.25,.16,.12,3.6,amber)
    }
    box(s*11.39,-22.7,2.43,.25,2.32,4.86,shade)
    box(s*11.55,-22.7,2.21,.13,1.96,4.26,gray)
    box(s*11.66,-22.7,3.34,.08,1.24,1.07,ink)
    box(s*11.75,-22.7,2.04,.14,1.28,.13,pale)
    // Set a second bank of radars on the upper, smaller pyramid.
    array(s*7.84,-3,26.8,s*half,4.21,.229)
    array(s*7.53,-13.47,19.38,s*2.356,6.24,.15)
    array(s*4.72,7.99,26.78,s*.785,3.86,.16)
    for(const z of [15.25,20.3]){
      box(s*10.3,-6.46,z,3.76,6.9,.31,gray)
      rail(s*12.1,-6.45,z+.16,6.78,half)
    }
    // Wing catwalk, angled returns and running lights.
    rail(s*12.75,6,16.6,15.32,half)
    rail(s*10.63,15.75,16.6,5.93,s*.785)
    box(s*12.83,13.6,17.63,.34,.38,.22,s>0?0x50d99f:0xe04b32)
    for(let i=0;i<6;i++)box(s*12.81,2+i*2.1,16.14,.24,.13,.41,trim)
    box(s*8.76,9.9,21,4.21,4.87,.42,gray)
    rail(s*10.78,9.9,21.2,4.69,half)
    dome(s*8.8,10,21.19,s>0?3.12:2.3)
    dome(s*6.64,7.8,30.27,s>0?3.72:2.44)
    box(s*6.62,7.74,30.14,4.46,4.66,.42,gray)
    rail(s*8.74,7.74,30.32,4.5,half)
    // Cable trunks, waveguides and yardarm stays.
    for(let j=0;j<3;j++)tube(s*(1.31+j*.21),1,35.05,.15,.15,9.52,trim)
    for(const [z,span] of [[33.4,6.3],[37.74,4.8],[40.96,9.4]]){
      box(s*span/2,1,z,span,2.31,.27,gray)
      const reach=span-2
      box(s*(1.3+reach/2),1,z-1.37,Math.hypot(reach,2.64),.34,.32,trim,0,0,s*Math.atan2(2.64,reach))
      rail(s*span*.72,-.1,z+.13,span*.54)
      for(let i=0;i<3;i++)tube(s*(span-i*.74),1,z+.94,.098,.098,i===1?2.61:1.73,trim)
    }
    for(let i=0;i<4;i++)tube(s*(3.8+i*.87),-8.21,31.4,.092,.092,2.35+i*.26,trim)
    // Forward air-intake banks, inspection catwalk and conduit runs.
    box(s*7,19.22,12.3,5.8,.22,3.35,shade)
    for(let j=0;j<8;j++)box(s*7,19.4,10.94+.39*j,5.91,.36,.17,gray,0,.38)
    box(s*8,22.04,9.91,5.52,5.94,.24,trim)
    rail(s*8,24.91,10.05,5.37)
    rail(s*10.66,22,10.05,5.74,half)
    for(const x of [1.8,2.13,8.8,9.16]){
      tube(s*x,25.3,6.55,.17,.17,6.16,trim)
      for(const z of [4.38,7.59,9.38])box(s*x,25.39,z,.31,.19,.12,pale)
    }
    box(s*5.4,25.23,6.47,3.25,.26,4.1,trim)
    box(s*5.4,25.4,6.47,2.9,.12,3.92,gray)
    box(s*5.4,25.48,7.3,1.6,.08,1.1,ink)
    box(s*5.4,25.59,6.05,.91,.18,.12,pale)
    for(const y of [16.21,21.93]){
      const h=y<19?14:9
      box(s*11.34,y,h/2,.18,.31,h,trim)
      box(s*11.38,y-1.12,3.11,.22,1.66,2.94,gray)
      for(let j=0;j<5;j++)box(s*11.52,y-1.12,3.52+.19*j,.14,1.41,.075,shade)
    }
  }
  // Outboard utility recess, well below the destructible glass.
  box(11.45,6.5,3.88,.37,10.63,2.56,shade)
  for(let i=0;i<8;i++)box(11.67,6.5,2.82+i*.3,.32,10.57,.12,gray,0,0,-.32)
  for(const y of [1.26,4.73,8.23,11.73])box(11.79,y,3.91,.16,.15,2.78,pale)
  for(const z of [5.68,6.11])box(11.45,6.51,z,.21,13.52,.19,trim)
  for(const y of [1,5,9,13])box(11.65,y,5.93,.19,.16,.81,pale)
  for(const s of [-1,1])box(s*1.22,-20.2,12.13,.23,.36,5.85,trim)
  for(let j=0;j<12;j++)box(0,-20.27,9.62+j*.44,2.38,.25,.11,gray)
  array(0,-16.11,19.45,Math.PI,5.86)
  rail(0,17.93,16.6,16.9)
  rail(0,-11.93,30.26,9.24)
  array(0,11.32,26.78,0,4.21,.229)
  array(0,-12.6,26.74,Math.PI,4.4,.229)
  // Asymmetric outboard equipment tree and aft handling boom.
  for(const [y,z,d] of [[-17,9.83,3.68],[-7,20.5,2.63]]){
    box(11.85,y,z,5.52,4.63,.33,gray)
    rail(14.53,y,z+.16,4.5,half)
    dome(12.56,y,z+.17,d)
    for(const s of [-1,1])box(12.08,y+s*1.66,z-1.66,5.36,.27,.33,trim,0,0,.69)
  }
  tube(6.84,-22.45,11.27,1.92,1.92,3.71,gray)
  box(6.84,-25.8,12.12,.76,7.55,.6,pale,0,.24)
  box(6.84,-25.8,12.73,.16,7.53,.14,shade,0,.38)
  tube(6.84,-29.4,9.93,.09,.09,2.68,ink)
  oval(6.84,-29.4,8.6,.5,.5,.61,amber)
  dome(-2.87,-6.63,30.27,4.81)
  dome(3.32,-4.76,30.27,2.22)
  tube(0,1,35.34,3.46,3.46,10.41,gray)
  for(const z of [32.7,35.64,38.64,39.11])tube(0,1,z,4.5,4.5,.26,trim)
  dome(0,1,43.1,5.39)
  tube(-4,1,44,.32,.32,6.2,pale)
  tube(-4,1,47.46,1.82,1.82,.16,gray)
  tube(-4,1,48.44,.14,.14,2.1,ink)
  oval(-4,1,49.5,.29,.29,.32,0xff5931)
}

export function sweep(g,X,t){
  g.box(X+20,-25,64,2.64,.38,.32,pale,t)
}

// Parked aircraft use the engine's baked fighter silhouette. They never
// enter the vehicle pool or become additional seats, air targets or spawns.
export function airPark(g,X){
  function jet(x,y,yaw,stripe){
    const {box,tube,oval,hull}=frame(g,{x:X+x,y,z:16.03,yaw})
    g.wing(X+x,y,16.03,1,1,1,pale,yaw)
    oval(0,-.4,.056,5.7,11,.045,0x2f3a45)
    oval(0,2.6,2.55,1.5,3.7,1.1,0x17364c)
    tube(0,-5.95,1.51,1.46,1.46,2,ink,0,half)
    for(const s of [-1,1]){
      hull(s*1.55,-5.53,1.73,3,1.56,.17,pale,s*.47)
      box(s*1.26,-4.72,2.67,.19,2.4,2.9,pale,-s*.06,.35,-s*.36)
      box(s*1.72,-5.18,3.92,.22,2.36,.36,stripe,-s*.06,.35,-s*.36)
      box(s*5.51,-3.56,1.69,.54,1.6,.25,stripe)
    }
    for(const s of [-1,0,1]){
      const y=s?-1.54:3
      tube(s,y,.94,.18,.18,1.24,steel)
      tube(s,y,.34,.69,.69,.28,ink,0,0,half)
    }
  }
  for(let i=0;i<5;i++)jet(31-i*.72,10+i*12.5,-1.26,amber)
  for(let i=0;i<3;i++)jet(21,78+i*14,-1.54,0x27659e)
  for(let i=0;i<4;i++)jet(-41-i*2.7,6+i*14,1.86,0xb4412b)
  for(let i=0;i<3;i++)jet(-31-i*2.7,-51+i*14,1.47,amber)
  jet(-4,-45,-.26,0x27659e)
  jet(-5,-26,-.26,0x27659e)
  jet(-3,-8,-.26,0x27659e)
}
