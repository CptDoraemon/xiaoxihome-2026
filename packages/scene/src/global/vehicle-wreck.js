import {clamp,angle} from './config.js'
import {ground} from './elevation.js'
import {rupture,wreckPosition} from './wreck-motion.js'
import {carrierModel} from './ifv.js'
import {tankWreck} from './tank-wreck.js'

const iron=0x303439,soot=0x22282b,steel=0x474a48,paint=0x554e42,glass=0x193339
const amber=0xffb439,foam=0xe1f6ff,half=Math.PI/2,sides=[-1,1]
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
const arc=(t,d)=>4.905*t*Math.max(0,d-t)

// Local fracture points and nozzle angles follow each moving hull.
// Mirror only the lateral offset and yaw for left/right damage.
const outlets={
  roll:[1.22,1.49,.66,half,.42], hood:[0,1.6,1.54,0,1.04],
  track:[1.54,0,.97,half,.37], hatches:[0,-2,2,Math.PI,1.23],
  rack:[1.04,0,0,half,.53], radar:[0,-1.29,.71,Math.PI,.94],
  capsize:[1.41,-1.42,.72,2.1,.72], stern:[.71,-3.36,.84,Math.PI,.69],
  wing:[1.22,-1.68,1.61,2.37,.12], tail:[1.16,-4.89,1.93,2.94,.31],
  rotor:[0,0,4.17,half,.26], boom:[0,-3.56,2.19,Math.PI,.17]
}
function fracture(p,w,age,close,reduced){
  const flying=w.land&&age<w.land-w.time,boat=w.type==='boat'
  const wet=w.sea&&!flying
  const heat=wet?(boat?1-ease((age-.24)/.29):0):clamp((w.end-w.time-age-1)/5,0,1)
  if(!heat||age<=0)return
  const [offset,y,z,turn,pitch]=outlets[w.variant]
  const x=offset*w.side,yaw=turn*w.side
  const scale=w.air?1.36:(w.type==='jeep'||boat) ? .78 : 1
  const time=reduced?1.2:age
  // Fire spreads from a torn wheel or tread into the exposed engine bay.
  const spread=w.variant==='roll'||w.variant==='track'?ease((age-.31)/.7):0
  const bx=x*(1-spread),bz=z+(1.7-z)*spread
  if(close&&!reduced){
    if(age<1.22){
      for(const side of sides){
        const a=yaw+side*.29
        p.sparks(x,y,z,30*scale,.56,heat*1.16,{time,seed:5+side,kind:0},a,pitch)
        if(age<rupture)p.plume(x,y,z,.93*scale,2*scale,heat,{time,seed:3+side,kind:0},a,pitch)
      }
    }
    const burst=age-.22
    if(burst>=0&&burst<1.06)p.sparks(x,y,z,27*scale,1.55,heat,{time:burst,seed:13,kind:1},yaw,pitch)
    if(!wet&&age>.22)p.sparks(bx,y,bz,(flying?23:11)*scale,1.22,heat,
      {time:burst,seed:9,kind:flying?2:3},Math.PI,flying?.08:half)
  }
  if(wet||age<.13)return
  const size=scale*(1+.45*Math.exp(-Math.abs(age-.25)*6))
  for(let i=0;i<(close?3:1);i++){
    const lateral=i===0?0:i===1?.4:-.4
    const length=(i===0?3.62:2.44)*size*(.92+.12*Math.sin(time*9+i*2))
    p.plume(bx+lateral,y,bz,2.57*size,length,heat*.92,
      {time,seed:16+i*3.27,kind:flying?1:2},Math.PI+lateral,flying?.18:half)
  }
}

// Loose parts have their own ballistic path. Keep the launch transform
// independent of the falling/rolling parent and stop at the local floor.
function fragment(p,w,age,x,y,z,dx,dy,up,draw){
  const c=Math.cos(w.yaw),s=Math.sin(w.yaw)
  const launch=wreckPosition(w,w.time+.22)
  const duration=Math.min(3,(up+Math.sqrt(up**2+19.62*Math.max(0,launch.z+z-ground(launch.x,launch.y))))/9.81)
  const t=clamp(age-.22,0,duration)
  x+=dx*t;y+=dy*t
  const px=launch.x+c*x+s*y,py=launch.y-s*x+c*y
  const floor=ground(px,py)+.18
  const height=Math.max(floor,launch.z+z+t*(up-4.905*t))
  if(age>3.3||height===floor&&w.sea)return
  p.pose({x:px,y:py,z:height-3*ease((age-2.85)/.45),yaw:w.yaw+t*w.side*2.6},3*t,5*t*w.side)
  draw(p)
  p.pose(null)
}

function jetWing(p,s){
  p.hull(0,0,0,4.88,2.97,.213,steel,s*.47)
  p.box(s*2.13,-1.11,.06,.41,1.76,.17,soot)
  p.tube(s*.76,-.22,-.35,.31,.31,2.38,soot,0,half)
}
function boom(p){
  p.hull(0,0,0,.81,5.96,.86,steel,0,-.1)
  p.box(0,-2.4,.88,.28,1.68,2.41,paint,0,.35)
  p.box(0,-1.84,.26,3.64,.87,.13,soot)
  p.tube(.29,-2.53,.98,.39,.39,.57,soot,0,0,half)
}
function airframe(p,w,t,age,loc,reduced,close){
  const jet=w.type==='jet',attack=w.type==='gunship',s=w.side
  const d=Math.max(0,age-.22),phase=ease(d/.94)
  const atRest=w.land?t-w.land:age-.34
  const settle=reduced?1:ease(atRest/.44)
  const turn=reduced?0:Math.min(age,(w.land??w.time+.52)-w.time)
  const spin=w.variant==='wing'||w.variant==='boom'
  const yaw=w.yaw+s*turn*(jet?.28:spin?2.69:.67)
  const bankAtHit=w.roll+s*turn*(jet&&spin?3.67:.75)
  const bank=reduced?0:bankAtHit+angle(s*.34-bankAtHit)*settle
  const pitch=reduced?0:(w.pitch-(spin?.44:1.16)*phase)*(1-settle)-.12*settle
  const broken=d>0||reduced
  const clearance=(jet?6.2:4.2)*Math.abs(Math.sin(pitch))+(jet?3.6:1.5)*Math.abs(Math.sin(bank))
  const base=w.sea?loc.z:Math.max(loc.z,ground(loc.x,loc.y)+(clearance-1.65)*(1-settle))
  p.pose({...loc,yaw},pitch,bank,1.6,base+(atRest>0?arc(atRest,.49):0))
  if(jet){
    p.oval(0,1.64,1.56,2.43,11.96,1.78,steel)
    p.glazing(0,2.71,2.34,1.42,3.56,1.36,glass)
    p.tube(0,-2.63,1.46,1.82,1.82,5.72,paint,0,half)
    for(const side of sides){
      if(!broken||side!==s||!spin)
        p.joint(side*3.41,-1.68,1.61,0,0,0,()=>jetWing(p,side))
      if(!broken||spin||side!==s)p.box(side*1.16,-4.89,2.61,.26,2.61,2.89,soot,0,.4,-side*.27)
    }
    p.tube(0,-5.89,1.46,1.44,1.44,2.11,soot,0,half)
    p.tube(0,-6.97,1.46,1.24,1.24,.11,atRest<0?amber:soot,0,half)
    for(const side of sides)p.hull(side*1.55,-5.24,1.67,2.7,1.58,.14,paint,side*.43)
  }else{
    p.cabin(0,0,1.82,attack?2.01:3.04,7.23,2.62,paint)
    p.glazing(0,2.57,2.24,attack?1.79:2.81,3.75,1.74,glass)
    for(const side of sides){
      p.tube(side*.89,-1.2,3.12,.98,.98,3.62,soot,0,half)
      if(attack)p.hull(side*1.83,.52,1.43,2.32,1.52,.23,steel)
      else p.box(side*1.54,-.76,1.82,.09,2.57,1.97,soot)
      p.tube(side*1.23,.14,.26,.19,.19,5.15,steel,0,half)
    }
    if(!broken||!spin)p.joint(0,-5.61,2.19,0,0,0,()=>boom(p))
    p.tube(0,0,3.77,.4,.4,1.16,steel)
    p.tube(0,0,4.17,.92,.92,.21,soot)
    if(attack)p.tube(0,4.52,.93,.19,.19,2.88,iron,0,half)
    else for(const side of sides){
      p.box(1.56*side,-.74,2.22,.13,1.82,.81,glass)
      p.tube(1.45*side,-1.48,.54,.87,.87,.43,soot,0,0,half)
    }
    for(let i=0;i<4;i++){
      if(broken&&!spin&&i%2)continue
      const angle=turn*8.6+i*half
      p.joint(0,0,4.23,angle,0,0,()=>p.box(0,3.86,0,.41,7.7,.094,soot,0,-.14*settle))
    }
  }
  fracture(p,w,age,close,reduced)
  p.pose(null)
  if(!broken||reduced||age>3.3)return
  const speed=w.land?w.dy*Math.cos(w.yaw)+w.dx*Math.sin(w.yaw):0
  const forward=speed/Math.max(.5,(w.land??w.time)-w.time)
  if(jet&&spin)fragment(p,w,age,s*3.41,-1.68,1.61,s*5.4,forward-3,4,q=>jetWing(q,s))
  else if(jet)fragment(p,w,age,s*1.16,-4.89,2.61,s*3.4,forward-4,5,q=>q.box(0,0,0,.26,2.61,2.89,steel))
  else if(spin)fragment(p,w,age,0,-5.61,2.19,s*2,forward-4,2,boom)
  else for(const side of sides)fragment(p,w,age,side*3.86,0,4.23,side*6,forward,4,q=>q.box(0,0,0,7.7,.41,.094,steel))
}

function boat(p,w,age,loc,reduced,close){
  const roll=w.variant==='capsize',u=ease(age/1.69),s=w.side
  p.pose(w,reduced?0:roll?.18*u:1.04*u,reduced?0:s*(roll?2.92:.53)*u,.46,
    loc.z+(reduced?0:arc(age,.64))-(w.sea?4.6*ease(age/4):0))
  p.armour(0,.19,.075,3.47,7.16,1.056,steel,0,0,Math.PI)
  p.box(0,-.026,.525,2.85,5.993,.169,soot)
  p.hull(0,-1.117,.868,1.12,.563,.608,paint)
  p.tube(0,2.35,1.05,.17,.17,1.1,iron)
  for(const side of sides){
    p.tube(side*1.54,-.38,.343,.748,1.125,6.68,soot,0,half)
    p.tube(side*.855,3.298,.613,.75,.75,1.818,soot,-side*1.056,half+.125)
    if(roll||side!==s||age<.22)p.box(side*.71,-3.51,.43,.68,.89,1.33,steel)
  }
  fracture(p,w,age,close,reduced)
  p.pose(null)
  if(!roll&&!reduced&&age>=.22)fragment(p,w,age,s*.71,-3.51,.43,3*s,-2,5,q=>q.box(0,0,0,.68,.89,1.33,steel))
}

function landVehicle(p,w,age,loc,reduced,close){
  const s=w.side,d=Math.max(0,age-.22),u=ease(d/.86)
  const roll=w.variant==='roll',track=w.variant==='track'
  const hop=reduced?0:arc(d,roll?1.14:track?.85:.61)
  const bank=reduced?0:s*(roll?1.6*u:track?.44*u:.15*hop)
  p.pose(w,w.slope+(reduced?0:hop*.18),w.bank+bank,1.28,loc.z+hop-(track?.31*u:0))
  if(w.type==='ifv'){
    carrierModel(p,w,paint,soot,false,0,0,null,age,true)
    if(!track)for(const side of sides)
      p.box(side*(.56+u*.46),-2.04,2+u*.5,1.07,1.55,.11,steel,0,0,side*1.43*u)
  }else if(w.type==='aa'){
    p.tube(0,0,.49,4.21,4.21,.91,soot)
    for(let j=0;j<4;j++)p.joint(0,0,0,j*half+.78,0,0,()=>{
      p.box(0,1.88,.38,.5,1.94,.41,steel)
      p.tube(0,2.65,.26,.74,.74,.52,iron)
    })
    p.tube(0,0,1.6,1.42,1.42,1.77,steel)
    p.joint(0,0,2.42,w.turn+s*u*.88,-.69*u,s*.4*u,()=>{
      p.box(0,0,0,1.53,2.25,1.37,paint)
      p.tube(0,1.84,0,.46,.46,2.57,soot,0,half)
      for(const side of sides)if(w.variant!=='rack'||side!==s||!d)
        p.tube(side*1.38,0,0,.75,.75,4,steel,0,half)
      fracture(p,w,age,close,reduced)
      if(w.variant!=='radar'||!d)p.oval(0,-1.29,1.1,1.48,1.48,1.04,iron)
    })
  }else{
    p.hull(0,0,1.09,2.59,4.85,.86,paint)
    p.box(0,-.51,1.89,2.24,2.84,1.07,glass)
    p.box(0,-.52,2.46,2.49,3.03,.2,steel)
    p.tube(0,0,2.6,1.24,1.24,.23,soot)
    for(const side of sides){
      for(const y of [-1.84,-.45,.84])p.box(side*1.12,y,1.95,.1,.12,.93,steel)
      p.box(side*1.18,-.51,1.54,.18,2.91,.37,paint)
      p.box(side*.99,-2.33,1.08,.38,.16,.24,0x922923)
      p.box(side*1.22,1.53,1.17,.51,1.54,.18,steel)
    }
    p.box(0,-2.43,.67,2.74,.23,.24,soot)
    p.box(0,2.31,.84,2.68,.21,.27,soot)
    p.box(0,.68,2.83,.24,1.89,.25,iron)
    if(roll||!d)p.hull(0,1.53,1.43,2.27,1.59,.3,steel)
    for(const side of sides)for(const j of sides){
      if(roll&&d&&side===s&&j===1)continue
      p.tube(side*1.17,j*1.49,.493,1.061,1.061,.43,soot,0,0,half)
      p.tube(side*1.38,j*1.49,.493,.63,.63,.06,steel,0,0,half)
    }
  }
  if(w.type!=='aa')fracture(p,w,age,close,reduced)
  p.pose(null)
  if(reduced||!d||age>3.3)return
  switch(w.variant){
    case 'hood':fragment(p,w,age,0,1.53,1.43,s*3,3,7,q=>q.hull(0,0,0,2.27,1.59,.3,steel));break
    case 'roll':fragment(p,w,age,s*1.17,1.49,.49,s*5,1,5,q=>q.tube(0,0,0,1,1,.43,soot,0,0,half));break
    case 'track':for(let i=0;i<8;i++)fragment(p,w,age,s*1.48,i*.65-2.3,.68,s*(i%3+2),Math.sin(i*3)*4,3+i*.6,
      q=>q.box(0,0,0,.69,.31,.13,iron));break
    case 'rack':fragment(p,w,age,s*1.38,0,2.42,s*3,2,7,q=>q.tube(0,0,0,.75,.75,4,steel,0,half));break
    case 'radar':fragment(p,w,age,0,-1.29,3.52,s*2,-3,8,q=>q.oval(0,0,0,1.48,1.48,1.04,iron));break
  }
}

export function drawWreck(p,w,t,close,reduced){
  if(w.type==='tank')return tankWreck(p,w,t,close,reduced)
  const age=t-w.time,loc=wreckPosition(w,t),sea=w.sea&&loc.fall===1
  const fade=clamp((w.end-t)/2,0,1)
  if(w.type!=='boat')loc.z-=sea?(4-w.end+t)*1.18:(1-fade)*4.8
  if(w.air)airframe(p,w,t,age,loc,reduced,close)
  else if(w.type==='boat')boat(p,w,age,loc,reduced,close)
  else landVehicle(p,w,age,loc,reduced,close)
  const {x,y,z}=loc
  if(sea){
    p.ripple(x,y,.094,10,10,fade*.57,foam)
    if(!reduced&&age<2)for(let i=0;i<12;i++){
      const a=i*2.4,u=(i*.71+age*1.24)%1,d=1.2+u*3
      p.puff(x+Math.cos(a)*d,y+Math.sin(a)*d,.18+2.1*u*(1-u),1.6,(1-u)*(1-age*.5),1.8,foam)
    }
    return
  }
  if(loc.fall===1)p.shade(x,y,z+.09,w.air?9:5,w.air?13:7,1,0,w.yaw)
  const smoke=close&&w.land?30:close?14:7
  for(let i=0;i<smoke;i++){
    const u=(age*.42+i/smoke)%1,r=(w.land?2.82:1.22)+u*4.31
    if(u>age*.42)continue
    const trail=w.land?wreckPosition(w,t-u/.42):loc
    p.puff(trail.x+u*3.73+.58*Math.cos(i*7),trail.y+.58*Math.sin(i*6.9),
      trail.z+1.62+u*6.8,r,(1-u)*fade*.81,r*1.19,soot)
  }
}
