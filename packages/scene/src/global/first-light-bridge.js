import {liftStops} from './first-light-trunk.js'
import {surfaceAtlas} from './surface-atlas.js'

const navy=0x182630,trim=0x465660,ivory=0xc5ccc8,brass=0xd3a354,seat=0x253038
const indicators={upper:'02',lower:'01',up:'UP',down:'DN',blocked:'!!',off:'--'}
const desks=[[19,-31],[29,-31],[18,-21],[30,-21]]
const overhead=[[19.5,-35],[28.5,-35],[19.5,-17],[28.5,-17]]

function paint(tile){
  function line(c,coords,color,width=2){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath()
    for(const [x,y] of coords)c.lineTo(x,y)
    c.stroke()
  }
  function grid(c){
    c.fillStyle='#071d27';c.fillRect(0,0,384,384)
    for(let i=0;i<384;i+=32){
      line(c,[[i,0],[i,384]],'#164153',1)
      line(c,[[0,i],[384,i]],'#164153',1)
    }
  }
  function label(c,text,x,y,size=22,color='#9ae8dc'){
    c.font='bold '+size+'px monospace';c.fillStyle=color;c.fillText(text,x,y)
  }
  tile('radar',c=>{
    grid(c)
    for(let i=1;i<6;i++){
      c.strokeStyle='#498e84';c.beginPath();c.arc(192,192,32*i,0,Math.PI*2);c.stroke()
    }
    for(let i=0;i<72;i++){
      const a=i*Math.PI/36,x=Math.sin(a),y=Math.cos(a),r=i%3?154:147
      line(c,[[192+r*x,192+r*y],[192+162*x,192+162*y]],'#88bebb')
    }
    line(c,[[192,192],[304,99]],'#86ffca',4)
    for(const [x,y] of [[90,149],[143,228],[231,101],[298,260],[312,133]]){
      line(c,[[x,y],[x-15,y+14]],'#66b19e',3);c.fillStyle='#ffce75';c.fillRect(x,y,10,10)
    }
    label(c,'SURFACE',16,34);label(c,'12 NM',288,364)
  })
  tile('plot',c=>{
    grid(c)
    for(const s of [-1,1]){
      const coast=Array.from({length:32},(_,i)=>[192+s*(122+34*Math.sin(i*.2+s)+13*Math.cos(i*2.6)),i*13])
      line(c,coast,'#439ba9',4)
      c.lineTo(192+s*200,400);c.lineTo(192+s*200,0);c.fillStyle='#285868';c.fill()
    }
    const route=[[129,380],[172,268],[187,193],[256,123],[238,0]]
    line(c,route,'#ffe194',4)
    for(const [x,y] of route)c.strokeRect(x-5,y-5,10,10)
    line(c,[[172,194],[187,167],[194,198],[172,194]],'#aaffed',6)
    label(c,'NAV   05',18,38);label(c,'034°',286,357)
  })
  tile('heading',c=>{
    grid(c)
    c.scale(1,1.6)
    label(c,'GYRO    01',24,41,24)
    label(c,'034°',25,132,98,'#fff3cb')
    for(let i=0;i<32;i++)c.fillRect(22+i*11,156,3,i%4?13:25)
    label(c,'SOG   26.4 KN',24,216,29)
  })
  for(const [mode,text] of Object.entries(indicators)){
    tile(mode,c=>{
      const moving=mode==='up'||mode==='down'
      const color=moving?'#ffba45':mode==='blocked'||mode==='off'?'#fa6341':'#77fdd5'
      c.fillStyle='#0c1922';c.fillRect(0,0,384,384)
      c.scale(1,1.48)
      label(c,text,moving?28:82,194,175,color)
      if(moving){
        const d=mode==='up'?1:-1
        for(const y of [95,165])line(c,[[277,y+18*d],[309,y-12*d],[341,y+18*d]],color,15)
      }
    })
  }
  tile('power',c=>{
    grid(c)
    label(c,'PROPULSION',18,43,32)
    for(let i=0;i<4;i++){
      c.fillStyle='#244556';c.fillRect(36+i*85,72,55,232)
      c.fillStyle=i===2?'#f2ba58':'#5cd9c3'
      for(let j=0;j<12+i%3;j++)c.fillRect(36+i*85,287-15*j,55,10)
      label(c,'0'+(i+1),42+i*85,349,32)
    }
  })
}

export function bridgeDisplays(T,deck,X,lighting){
  if(typeof document==='undefined')return
  const live=m=>m.flags[1].owner!==0
  const powered=(x,y)=>m=>live(m)&&m.power(X+x,y)>=.56
  return surfaceAtlas(T,deck,X,paint,panel=>{
    for(const [x,y,z] of liftStops)for(const s of [-1,1])for(const key of Object.keys(indicators))
      panel(key,x,y+s*.134,z+1.66,.62,.395,s<0?0:Math.PI,false,m=>m.indicator===key)
    panel('plot',24,-26,27.633,3.55,2.52,0,true,live)
    for(const [x,y] of desks)for(const k of [-1,0,1])
      panel(['radar','heading','plot'][k+1],x+k*.89,y+.144,27.41,.795,.56,0,false,powered(x,y))
    for(const [x,y] of overhead)for(const k of [-1,0,1])
      panel(['power','radar','heading'][k+1],x+k*1.18,y-.19,29.82,1.08,.78,0,false,powered(x,y))
  },{...lighting,unlit:true},256)
}

// All seats and controls sit within their existing console footprint.
export function pilothouse(g,X){
  const box=(x,...args)=>g.box(X+x,...args)
  const tube=(x,...args)=>g.tube(X+x,...args)
  const half=Math.PI/2
  // Outboard framing and ladder landings on the flight-deck face.
  for(const y of [-39,-32,-24,-18,-14]){
    box(12.64,y,21.4,.16,.36,10.68,trim)
    for(const z of [17.2,24.8])box(12.53,y,z,.14,.48,.41,ivory)
  }
  for(const y of [-35,-27,-21]){
    box(12.63,y,26.82,.24,2,.23,brass)
    for(const s of [-1,1]){
      box(12.59,y+s*.83,27.4,.12,.1,1.1,brass)
      box(10.4,y+s*.81,16.1,2.27,.11,.055,brass)
    }
    box(9.28,y,16.1,.11,1.73,.055,brass)
  }
  for(const [x,y] of desks){
    box(x,y+.28,26.58,2.96,1.36,1.15,trim)
    box(x,y+.06,27.05,3,1.69,.16,navy)
    box(x,y+.26,27.4,2.77,.19,.73,navy)
    box(x,y+.18,27.8,2.89,.54,.096,trim)
    for(const k of [-1,1])box(x+k*.445,y+.154,27.4,.05,.08,.68,trim)
    for(let j=0;j<9;j++)box(x-1.16+j*.28,y-.16,27.16,.195,.21,.07,[brass,ivory,0x499d98][j%3])
    for(const s of [-1,1]){
      tube(x+s*1.15,y-.5,27.25,.045,.045,.34,ivory,0,s*.35)
      g.oval(X+x+s*1.15,y-.5-s*.056,27.43,.15,.14,.14,s===1?0xde552a:navy)
    }
    // Raised watch chair, pedestal, foot rest and twin armrests.
    tube(x,y-.82,26.39,.22,.22,.75,navy)
    tube(x,y-.82,26.12,.69,.69,.17,trim)
    box(x,y-.83,26.78,.82,.56,.17,seat)
    box(x,y-1,27.23,.79,.18,.89,seat,0,.09)
    box(x,y-1.06,27.76,.54,.19,.26,seat)
    for(const s of [-1,1])box(x+s*.42,y-.82,27.04,.095,.43,.11,trim)
  }
  // Centreline chart station. Leave both aisles clear.
  box(24,-26,26.74,3.72,2.72,1.46,trim)
  box(24,-26,27.51,4,3,.22,navy)
  for(const s of [-1,1]){
    box(24,-26+s*1.39,27.64,3.92,.09,.075,brass)
    box(24+s*1.89,-26,27.64,.09,2.76,.075,brass)
    for(let i=-2;i<=2;i++){
      box(24+i*.69,-26+s*1.38,26.77,.62,.075,.92,navy)
      box(24+i*.69,-26+s*1.43,27.09,.22,.052,.045,ivory)
    }
  }
  for(const [x,y] of overhead){
    box(x,y,29.82,3.71,.35,1.01,navy)
    for(const s of [-1,1])tube(x+s*1.52,y,30.59,.09,.09,.63,ivory)
    box(x,y-.19,30.28,3.64,.12,.053,brass)
  }
  for(const s of [-1,1]){
    const x=24+s*10.62
    // Continuous sill, overhead cable trays, handholds and wiper motors.
    box(x,-26,26.99,.52,27.8,.11,trim)
    box(x,-26,30.19,.7,27.9,.52,ivory)
    box(24+s*7,-26,30.54,.64,27.85,.22,trim)
    for(let j=s<0?0:7;j<14;j++){
      const y=-39+j*2
      box(x,y,30.02,.3,.55,.28,navy)
      box(x,y+.28,29.5,.07,.062,1.02,navy,0,.59)
      box(x,y+.54,29.18,.07,.78,.055,navy)
    }
    for(const y of [-38,-30,-22,-14]){
      box(24+s*3,y,30.37,3.69,.37,.12,ivory)
      tube(24+s*9,y,30.05,.095,.095,3.2,brass,0,half)
    }
  }
}
