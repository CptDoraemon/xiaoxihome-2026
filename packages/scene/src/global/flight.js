import {angle,clamp,coast,deck} from './config.js'
import {leave} from './rules.js'
import {slide,floorBelow} from './terrain.js'
import {surface} from './elevation.js'

// Only the human pilot uses these controls. The bot navigation still issues
// heading, speed and altitude targets independently.
export function flightInput(keys,stickX=0,stickY=0){
  const axis=(plus,minus)=>Number(keys.has(plus))-Number(keys.has(minus))
  return {f:clamp(axis('KeyW','KeyS')+stickY,-1,1),r:clamp(axis('KeyD','KeyA')+stickX,-1,1),
    pitch:axis('ArrowDown','ArrowUp'),roll:axis('ArrowRight','ArrowLeft'),fire:keys.has('Space')}
}

// A centred cyclic levels the rotor and brakes drift. With neutral collective
// the pilot holds sea-level altitude, including over the edge of the deck.
export function flyHelicopter(v,input,dt,max){
  const {f=0,r=0,pitch=0,roll=0}=input
  const pilot=v.seats[0],level=1-Math.exp(-5*dt),response=1-Math.exp(-2.9*dt)
  v.yaw+=r*1.55*dt
  const height=v.z
  v.climb+=(f*22-v.climb)*(1-Math.exp(-9*dt))
  v.z=clamp(height+v.climb*dt,0,500)
  v.climb=(v.z-height)/dt
  const authority=Math.min(1,v.z/2.5)
  v.pitch+=(pitch*.44*authority-v.pitch)*level
  v.roll+=(roll*.52*authority-v.roll)*level
  v.chaseRoll+=(v.roll*.6-v.chaseRoll)*level
  const forward=-v.pitch/.44,side=v.roll/.52*.68
  const scale=max/Math.max(1,Math.hypot(forward,side))
  v.speed+=(forward*scale-v.speed)*response
  v.strafe+=(side*scale-v.strafe)*response
  if(!v.z)v.speed=v.strafe=v.pitch=v.roll=v.chaseRoll=0
  pilot.yaw=v.yaw;pilot.pitch=v.pitch
  return v.speed
}

// Rotate about the aircraft's own axes. Retain all three axes through a
// vertical climb or inverted turn, then read out the map yaw and elevation.
function rotate(v,pitch,yaw,roll){
  const sy=Math.sin(v.yaw),cy=Math.cos(v.yaw),sp=Math.sin(v.pitch),cp=Math.cos(v.pitch)
  const sr=Math.sin(v.roll),cr=Math.cos(v.roll)
  const f=[sy*cp,cy*cp,sp]
  const r=[cy*cr+sy*sp*sr,-sy*cr+cy*sp*sr,-cp*sr]
  const u=[cy*sr-sy*sp*cr,-sy*sr-cy*sp*cr,cp*cr]
  function turn(a,b,radians){
    if(!radians)return
    const c=Math.cos(radians),s=Math.sin(radians)
    for(let i=0;i<3;i++){
      const x=a[i],y=b[i]
      a[i]=c*x+s*y;b[i]=c*y-s*x
    }
  }
  turn(u,r,roll)
  turn(f,u,pitch)
  turn(f,r,yaw)
  v.yaw=Math.atan2(f[0],f[1])
  v.pitch=Math.atan2(f[2],Math.hypot(f[0],f[1]))
  v.roll=Math.atan2(-r[2],u[2])
}
export function flyJet(v,input,dt,max){
  const {f=0,r=0,pitch=0,roll=0}=input
  const lag=angle(v.chaseRoll-v.roll)
  v.throttle=clamp(v.throttle+f*dt,0,1)
  v.speed+=clamp(max*v.throttle-v.speed,-max*dt,max*.7*dt)
  const airborne=v.z>0||v.speed>34
  // Apparent normal acceleration in the pilot's seat, in g. A bank
  // rotates the gravity vector. The pitch command acts about local right.
  const load=airborne?Math.cos(v.pitch)*Math.cos(v.roll)+v.speed*pitch*1.12/9.81:1
  v.gLoad=load+((v.gLoad??1)-load)*Math.exp(-dt*5)
  if(airborne){
    rotate(v,pitch*1.12*dt,r*.91*dt,roll*2.28*dt)
    // Automatic rotation on the runway. Once airborne, the pilot can
    // descend below 45 m, including a deliberate approach at low throttle.
    // A short deck ends before rotation finishes. Hold the target in world space.
    const remaining=45+(v.launchHeight??0)-surface(v)-v.z
    if(pitch||remaining<=0||v.speed<=34)v.autoClimb=false
    const lift=v.autoClimb?Math.min(23,remaining/dt):0
    const sink=Math.max(0,1-v.speed/34)*13
    v.climb=Math.sin(v.pitch)*v.speed+lift-sink
    v.z=clamp(v.z+v.climb*dt,0,500)
    if(v.z===500&&v.climb>0)v.climb=0
  }else v.yaw+=r*dt
  if(!v.z){
    v.pitch=v.roll=v.climb=0
    v.launchHeight=surface(v)
    v.autoClimb=v.speed<=34
  }
  // Lag only the pilot's roll command. Crossing vertical flips Euler yaw
  // and roll together and must never trigger an extra camera half-turn.
  v.chaseRoll=airborne?angle(v.roll+(lag-roll*2.28*dt)*Math.exp(-5*dt)):0
  const a=v.seats[0]
  a.pitch=v.pitch;a.yaw=v.yaw
  return v.speed*Math.cos(v.pitch)
}

export function exitVehicle(a){
  const v=a.v
  if(!v)return
  leave(a)
  a.swim=v.type==='boat'
  const s=Math.sin(v.yaw),c=Math.cos(v.yaw)
  a.x+=c*2.8;a.y-=s*2.8
  a.tracking=null;a.lock=0
  if(!v.air||v.z<=0)return
  const speed=v.type==='jet'?v.speed*Math.cos(v.pitch):v.speed
  a.z=Math.max(0,v.z+surface(v)-surface(a))
  a.drop={vx:s*speed+c*v.strafe,vy:c*speed-s*v.strafe,open:false,inflation:0}
  a.vz=v.climb||0
  a.pitch=-.28;a.prone=a.swim=a.low=false
}
export function deployChute(a){
  if(!a.hp||!a.drop||a.drop.open||a.z<=0)return false
  a.drop.open=true
  return true
}
export function descend(a,input,dt){
  const d=a.drop
  const f=clamp(input.f||0,-1,1),r=clamp(input.r||0,-1,1)
  if(d.open)d.inflation=Math.min(1,d.inflation+dt*1.8)
  const k=d.inflation
  const speed=3+8*k,forward=f*speed+4*k,side=r*speed
  const s=Math.sin(a.yaw),c=Math.cos(a.yaw)
  const drag=1-Math.exp(-dt*(.72+k*3))
  d.vx+=(s*forward+c*side-d.vx)*drag
  d.vy+=(c*forward-s*side-d.vy)*drag
  const floor=surface(a),previous=floor+a.z
  a.x+=d.vx*dt;a.y+=d.vy*dt
  a.vz=Math.max(-54,a.vz-9.81*(1-k)*dt)
  a.vz+=(-4.4-a.vz)*(1-Math.exp(-k*7*dt))
  a.z=Math.max(0,a.z+a.vz*dt+floor-surface(a))
  const landing=floorBelow(a,previous)-surface(a)
  if(a.z<=landing){
    a.z=landing
    a.drop=null;a.vz=0
    a.swim=!surface(a)&&!deck(a)&&coast(a)>78
    slide(a,.42)
  }
}
