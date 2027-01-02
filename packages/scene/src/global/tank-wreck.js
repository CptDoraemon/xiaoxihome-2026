import {clamp} from './config.js'
import {ground} from './elevation.js'
import {wreckTurret} from './armor.js'
import {rupture,flightTime,turretPose} from './wreck-motion.js'

const iron=0x363838,ash=0x222628,gold=0xffb33c
const half=Math.PI/2,sides=[-1,1]
const hash=i=>.5+.5*Math.sin(i*71.41+1.9)

// Flame jets vent radially through the turret race or aft through the
// engine grilles. Bright cores grow inside a broader, softer plume.
function vents(p,w,age,dt){
  const rear=!w.landing,pressure=Math.sin(Math.PI*clamp(age/rupture,0,1))**.6
  const n=rear?5:8
  for(let i=0;i<n;i++){
    const a=i*Math.PI/4,seed=1+i*1.37
    const x=rear?(i-2)*.42:1.72*Math.cos(a),y=rear?-2.86:1.72*Math.sin(a)
    const yaw=rear?Math.PI-x*.63:Math.atan2(Math.cos(a),Math.sin(a))
    const pitch=(rear?.88:.29)+.16*Math.sin(i*12.79)
    if(dt<0){
      const span=pressure*(rear?2.7:1.82)*(.94+.12*Math.sin(51*age+i*7))
      p.plume(x,y,1.72,span*.61,span,pressure*.8,{time:age,seed,kind:0},yaw,pitch)
      p.glow(x,y,1.72,pressure,pressure,pressure*.68,gold)
    }
    p.sparks(x,y,1.75,rear?36:33,.48,1.2,{time:age,seed,kind:0},yaw,pitch)
  }
}

function burn(p,w,dt,heat,close,reduced){
  const rear=!w.landing,y=rear?-2.76:0
  if(close&&!reduced&&dt<1.1){
    for(let i=0;i<6;i++){
      p.sparks(0,y,1.81,31,.96,1,{time:dt,seed:14+i*2.21,kind:1},i*1.047,.64)
    }
  }
  const flare=1+.44*Math.exp(-dt*5)
  const time=reduced?1.2:dt
  const count=close?5:2
  for(let i=0;i<count;i++){
    const a=i*2.4,r=i===0?0:.87
    const height=(i===0?4.8:3.35)*flare*(.9+.13*Math.sin(time*10+i*6.88))
    p.plume(Math.cos(a)*r,y+Math.sin(a)*r*.66,1.62,i===0?3.15:2.24,height,heat*.86,
      {time,seed:33+i*2.72,kind:1},a,half-.11-.08*i)
  }
  if(close&&!reduced)p.sparks(0,y,1.86,13,1.46,heat,{time:dt,seed:9.73,kind:2},1,1.37)
}

function impact(p,x,y,z,t,scale){
  if(t<0||t>.57)return
  const f=t/.57,r=scale*(.55+Math.sqrt(f)*3)
  p.ripple(x,y,z+.08,r*2,r*2,.6*(1-f),0xd6ab73)
  for(let i=0;i<9;i++){
    const a=i*2.4,d=r*(.64+.25*hash(i)),s=scale*(.45+1.32*f)
    p.puff(x+Math.sin(a)*d,y+Math.cos(a)*d,z+.22+f*.75,s,.66*(1-f),s*.79,0xbba78c)
  }
}

// Ejected track shoes, vent covers and incandescent fragments. Pieces
// settle at the sampled surface instead of falling through sloped ground.
function debris(p,w,time){
  if(time<0||time>3.2)return
  const c=Math.cos(w.yaw),s=Math.sin(w.yaw)
  for(let i=0;i<12;i++){
    const side=i%2?1:-1,track=!w.landing&&i<10
    const speed=2.2+hash(i+71)*5.4,up=2.1+hash(i)*6.2
    const vx=side*speed,vy=(hash(i+11)-.52)*9
    const z0=w.z+(track?.79:1.77)
    const fall=(up+Math.sqrt(up*up+19.62*(z0-w.z)))/9.81
    const t=Math.min(time,fall),dx=side*(track?1.83:.73)+vx*t
    const dy=(track?-2.74+i*.43:w.landing?0:-2.8)+vy*t
    const x=w.x+c*dx+s*dy,y=w.y-s*dx+c*dy
    const floor=ground(x,y)+.07,z=Math.max(floor,z0+up*t-4.905*t*t)
    const rest=clamp((time-fall)*5,0,1)
    const spin=1-rest,size=1-clamp((time-2.65)/.55,0,1)
    const turn=w.yaw+side*t*5
    p.box(x,y,z+(floor-z)*rest,(track?.78:.4)*size,(track?.29:.54)*size,.12*size,
      i%2?iron:ash,turn,t*7*spin,side*t*4*spin)
  }
}

export function tankWreck(p,w,t,close,reduced){
  const age=t-w.time,dt=age-rupture,launch=!!w.landing
  const fade=clamp((w.end-t)/2,0,1),sink=w.sea?age*.86:(1-fade)*3.5
  const heave=!launch&&!reduced&&!w.sea&&dt>0?
    Math.max(0,dt*(.93-dt)*4.905)+Math.max(0,(dt-.93)*(1.2-dt)*4.905):0
  const pitch=w.slope-heave*.28,bank=w.bank+w.side*heave*.062
  const z=w.z+heave-sink
  p.shade(w.x,w.y,w.z+.08,5.6,8.3,1,0,w.yaw,w.slope,w.bank)
  p.pose(w,pitch,bank,0,z)
  const paint=w.model===1?0x42493d:0x685c49
  p.armour(0,-.11,1.138,3.83,7.251,.932,paint)
  p.box(0,-.287,.872,2.92,5.932,.995,ash)
  p.box(0,2.927,1.182,2.64,1.038,.42,iron,0,-.315)
  for(const side of sides){
    const broken=!launch&&dt>=0&&side===w.side
    p.box(side*1.56,0,1.326,.966,6.78,.266,paint)
    if(close){
      p.box(side*.76,-3.57,1.14,1.16,.12,.54,ash)
      for(let j=0;j<5;j++)p.box(side*.76,-3.65,.94+j*.096,1.12,.07,.04,iron)
      for(let j=0;j<7;j++)p.box(side*1.56,j*.92-2.78,1.476,.77,.07,.056,iron)
    }
    if(!broken)p.box(side*1.51,0,.61,.78,5.48,1.08,ash)
    for(let i=-3;i<=3;i++){
      const drop=broken&&i<0?.17:0
      p.tube(side*1.58,i*.89,.54-drop,.95,.95,.77,iron,0,0,half)
      if(close)p.tube(side*1.98,i*.89,.54-drop,.52,.52,.075,ash,0,0,half)
      if(!broken||i>0)p.box(side*2.01,i*.87,1.16,.14,.83,.51,paint)
    }
    const lid=!launch&&dt>0?side*1.26*clamp(dt*5,0,1):0
    p.joint(side*(.74+Math.abs(lid)*.39),-2.825,1.65+Math.abs(lid)*.39,0,0,lid,()=>{
      p.box(0,0,0,1.13,1.17,.09,ash)
      if(close)for(let j=-3;j<=3;j++)p.box(0,j*.14,.053,1.04,.052,.031,iron)
    })
  }
  p.tube(0,0,1.623,2.92,2.92,.1,iron)
  p.tube(0,0,1.686,2.58,2.58,.035,dt>=0&&dt<1.2?0xc44312:ash)
  const heat=clamp((w.end-t-2)/6,0,1)
  if(close&&!reduced&&!w.sea&&age>.02&&dt<.48)vents(p,w,age,dt)
  if(!w.sea&&dt>=0&&heat>0)burn(p,w,dt,heat,close,reduced)
  if(!launch||dt<=0){
    const lift=launch&&!reduced?.12*(age/rupture)**3:0
    p.joint(0,0,lift,w.turn,0,0,()=>wreckTurret(p,w,t,close,0))
  }
  p.pose(null)
  if(w.sea){p.ripple(w.x,w.y,.094,10,10,.55*fade,0xe1f6ff);return}
  if(launch&&dt>0){
    const pose=turretPose(w,reduced?4:age)
    p.pose(pose,pose.pitch,pose.roll,2.1,pose.z-2.1-sink)
    wreckTurret(p,w,t,close,Math.min(1,dt*1.5))
    p.tube(0,0,1.32,1.96,1.96,.25,ash)
    p.pose(null)
    if(close){
      const floor=ground(pose.x,pose.y)
      p.shade(pose.x,pose.y,floor+.08,4.4,4.6,1,0,pose.yaw)
      if(!reduced)impact(p,pose.x,pose.y,floor,dt-flightTime,1.18)
    }
  }
  if(close&&!reduced){
    debris(p,w,dt)
    if(!launch)impact(p,w.x,w.y,w.z,dt-.93,1.85)
  }
  const fire=launch?w:w.rear
  for(let i=0;i<(close?13:6);i++){
    const u=(age*.4+i*.618)%1
    if(u>dt*.4)continue
    const r=1.22+u*4.2
    p.puff(fire.x+u*3.9+.76*Math.cos(i*7),fire.y+Math.sin(i*6.9),w.z+2.12+u*10.5,
      r,(1-u)*fade*.83,r*1.22,i%2?ash:iron)
  }
}
