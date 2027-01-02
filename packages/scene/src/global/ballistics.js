import {clamp} from './config.js'
import {altitude,terrainHeight} from './elevation.js'
import {mountOf,originOf} from './mounts.js'
import {obstruction} from './terrain.js'

// Local seat offsets correspond to the six actual places in the RIB.
export function boatSeat(i){
  return {x:i<2?0:(i%2?1:-1)*(i<4?.68:1.08),y:i===0?-2.01:i===1?1.89:i<4?.67:-.63}
}
export const boatEye=i=>i===1?1.98:i>=4?2.1:1.79
export function seatPosition(a){
  if(!a.v&&a.lean)return {x:a.x+.5*a.lean*Math.cos(a.yaw),y:a.y-.5*a.lean*Math.sin(a.yaw)}
  const mount=mountOf(a)
  if(mount)return originOf(a.v,mount)
  if(a.v?.type!=='boat')return a
  const v=a.v,{x,y}=boatSeat(a.seat),s=Math.sin(v.yaw),c=Math.cos(v.yaw)
  return {x:v.x+x*c+y*s,y:v.y+y*c-x*s}
}
export function eye(a){
  if(a.v?.type==='ifv')return altitude(a)+(mountOf(a)?.z??1.92)
  if(a.v?.type==='aa')return altitude(a)+2.42
  if(a.v?.type==='tank')return altitude(a)+(a.seat?3.13:2.138)
  if(a.v?.type==='jeep'&&a.seat===1)return altitude(a)+3.25
  return altitude(a)+(a.v?.type==='boat'?boatEye(a.seat):a.v?2:a.swim?.45:a.prone?.55:a.low?1:1.58)
}
// Gameplay velocities in m/s, sight zero in metres and bore below sight in m.
// This frame stays stable through recoil, camera lag and zoom animations.
const rifle=[540,75,.05],smg=[340,35,.045],support=[580,75,.05]
const sniper=[650,100,.065],pistol=[295,25,.035],mounted=[710,100,.06]
const rounds={
  M4A1:rifle,'QBZ-97':rifle,MP5:smg,'QCW-05':smg,M249:support,'QBB-95':support,
  M24:sniper,'Type 88':sniper,M9:pistol,'QSZ-92':pistol,
  'Suppressed M9':pistol,'Suppressed QSZ-92':pistol,
  'Window LMG':mounted,HMG:mounted,GPMG:mounted,Coax:mounted,Minigun:mounted,
  Autocannon:[760,150,.06],Gatling:[850,200,.06],CIWS:[920,200,.06]
}
const gravity=9.81,reach=850
export function gunPath(a,name,yaw,pitch){
  const [speed,zero,bore]=rounds[name]??rifle
  const pos=seatPosition(a),from={x:pos.x,y:pos.y,z:eye(a)-bore}
  const distance=reach*Math.max(.001,Math.cos(pitch)),duration=reach/speed
  const drop=.5*gravity*duration**2
  const lift=bore/zero+.5*gravity*zero/(speed*speed)
  const dx=Math.sin(yaw),dy=Math.cos(yaw)
  const end={x:from.x+dx*distance,y:from.y+dy*distance,z:from.z+reach*Math.sin(pitch)+lift*distance}
  return {from,end,distance,duration,drop,dx,dy,length:reach}
}

// Solve time of intercept using observed motion, including vertical speed.
// Invert the same sight height, zero and drop used in gunPath.
export function leadGun(a,name,b,v,miss){
  const [speed,zero,bore]=rounds[name]??rifle
  const origin=seatPosition(a),dx=b.x-origin.x,dy=b.y-origin.y
  const dz=altitude(b)+(b.air?2:b.seats?1.1:.9)-eye(a)+bore
  const lift=bore/zero+.5*gravity*zero/(speed*speed)
  let t=Math.hypot(dx,dy,dz)/speed
  for(let i=0;i<3;i++){
    const x=dx+v.x*t,y=dy+v.y*t,r=Math.hypot(x,y)
    const z=dz+v.z*t+.5*gravity*t*t-lift*r
    if(i===2){
      a.yaw=Math.atan2(x,y)+Math.atan2(miss,r)
      a.pitch=Math.atan2(z,r)
    }else t=Math.hypot(r,z)/speed
  }
}

// Unguided ordnance uses the same elevation and gravity in prediction and
// the live simulation. Powered rockets have less effective fall in flight.
const ordnance={Cannon:[510,150,gravity],gl:[78,50,gravity],at:[155,75,4.5],Rockets:[210,100,3.2]}
export function launch(a,kind,lock,start){
  const thrown=kind==='frag'||kind==='smoke',bomb=kind==='Bomb'
  const release=bomb&&a.v?.type==='jet'&&(a.human||a.v.carryBomb)
  const levelDrop=release&&!a.human
  const profile=ordnance[kind]
  const speed=profile?profile[0]:thrown?22:release?a.v.speed:bomb?0:kind==='TOW'?170:190
  const g=profile?profile[2]:thrown||bomb?10:0
  const lift=profile ? .5*Math.asin(g*profile[1]/(speed*speed)) : thrown?.32:0
  const pitch=levelDrop?0:a.pitch+lift,origin=seatPosition(a),horizontal=speed*Math.cos(pitch)
  return {a,kind,airframe:a.v,x:origin.x,y:origin.y,z:eye(a),
    vx:Math.sin(levelDrop?a.v.yaw:a.yaw)*horizontal,vy:Math.cos(levelDrop?a.v.yaw:a.yaw)*horizontal,vz:Math.sin(pitch)*speed,
    g,armed:start+(kind==='gl'?10/speed:0),end:start+(thrown?3.5:release?25:7),thrown,lock,start}
}
// Compare first contact along a segment, including steep dives and shots
// crossing several metres per tick. Keep the contact and damage centre distinct.
export function collision(m,p,from,to){
  const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z
  const length2=dx*dx+dy*dy+dz*dz
  let f=obstruction(from,to,from.z,to.z,[],0,{},m.field),vehicle
  if(f===1&&to.z<=terrainHeight(to.x,to.y)){
    let lo=0
    for(let i=0;i<10;i++){
      const u=(lo+f)*.5
      if(from.z+u*dz<=terrainHeight(from.x+dx*u,from.y+dy*u))f=u
      else lo=u
    }
  }
  for(const v of m.vehicles){
    if(!v.hp||v===p.airframe||v===p.a.v)continue
    const r=v.air?4:2.3
    const x=from.x-v.x,y=from.y-v.y
    if(Math.abs(x)>Math.abs(dx)+r||Math.abs(y)>Math.abs(dy)+r)continue
    const z=from.z-altitude(v)-1
    const b=x*dx+y*dy+z*dz,c=x*x+y*y+z*z-r*r
    const disc=b*b-length2*c
    if(disc<0||c>0&&b>=0)continue
    const u=c<=0?0:(-b-Math.sqrt(disc))/length2
    if(u>=0&&u<=f){f=u;vehicle=v}
  }
  const contact=m.field?.intersection?.(from,to,f)
  if(contact)return contact
  if(!vehicle&&f===1&&to.z>terrainHeight(to.x,to.y))return null
  return {x:from.x+dx*f,y:from.y+dy*f,z:from.z+dz*f,vehicle}
}
// Use the same release velocity, time limit, gravity and geometry as live
// rounds. Match the live 60 Hz segments for flat, grazing impacts.
export function landingPoint(m,p){
  const duration=p.end-p.start
  let from=p
  for(let i=1;;i++){
    const t=p.g?Math.min(duration,i/(p.kind==='Bomb'?10:60)):duration
    const to={x:p.x+p.vx*t,y:p.y+p.vy*t,z:p.z+p.vz*t-.5*p.g*t*t}
    const hit=collision(m,p,from,to)
    if(hit||t===duration)return hit||to
    from=to
  }
}
// A distance fraction also represents elapsed time along this parabola.
// Cut the same curve at the first obstruction, even when a target is in line.
export function lineOfFire(m,path,hit,segment=false){
  const {from,end,distance,duration,drop}=path
  const limit=hit?hit.d/distance:1
  const to=hit?{x:from.x+(end.x-from.x)*limit,y:from.y+(end.y-from.y)*limit,z:from.z+(end.z-from.z)*limit}:end
  const contact=path.contact??{}
  // Smoke screens sight and seekers, but rounds and tracers stop only at solids.
  const fraction=obstruction(from,to,from.z,to.z,[],drop*limit*limit,contact,m.field)
  if(segment&&!hit&&fraction===1)return
  const u=limit*fraction
  const point={x:from.x+(end.x-from.x)*u,y:from.y+(end.y-from.y)*u,z:from.z+(end.z-from.z)*u-drop*u*u}
  return {start:from,point,contact,hit:fraction<1?null:hit,impact:!!hit||fraction<1,
    duration:duration*u,length:(path.length??reach)*u,drop:drop*u*u}
}
export function traceShot(m,a,line){
  if(!m.traces||line.length<.02)return
  if(m.traces.length>=128)m.traces.shift()
  const {start,point,duration,length,drop,impact,hit,contact}=line
  const trace={start,point,time:m.t,duration:Math.max(.055,duration),length,drop,impact,
    tankHmg:a.v?.type==='tank'&&a.seat===1,
    heavy:a.v?.type==='ifv'?!a.seat:!!a.v&&a.seat<2,player:a.human,source:a}
  m.traces.push(trace)
  if(impact)m.fx?.trace(trace,hit?.b,contact,m.field?.surface)
  return trace
}
function streak(p,from,to,r,color,viewer){
  const x=to.x-from.x,y=to.y-from.y,z=to.z-from.z,d=Math.hypot(x,y,z)
  if(d<.01)return
  // A remote tracer can cross the near plane. Limit only its visible
  // thickness, using the closest point along this segment in map axes.
  if(viewer){
    const dx=viewer.x-from.x,dy=-viewer.z-from.y,dz=viewer.y-from.z
    const k=clamp((dx*x+dy*y+dz*z)/(d*d),0,1)
    const near=Math.hypot(dx-x*k,dy-y*k,dz-z*k)
    r=Math.min(r,(.09+near)*.006)
  }
  const yaw=Math.atan2(x,y),pitch=Math.atan2(z,Math.hypot(x,y))
  const cx=from.x+x/2,cy=from.y+y/2,cz=from.z+z/2
  p.streak(cx,cy,cz,r,d,r,color,yaw,pitch)
  p.glow(cx,cy,cz,r*4,d*1.06,r*4,color,yaw,pitch)
}
function sample(s,t,a=s.start){
  const b=s.point
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t+s.drop*t*(1-t)}
}
// Keep the render-only bore offset out of hit detection and replay snapshots.
const tracerOrigins=new WeakMap()
export function trails(p,m,muzzles,cameraPosition){
  for(const s of m.traces||[]){
    const age=m.t-s.time,f=age/s.duration
    if(f>=1){
      if(!m.fx&&s.impact&&age<s.duration+.072){
        const {x,y,z}=s.point
        p.glow(x,y,z+.09,.55,.55,.68,0xffc252)
      }
      continue
    }
    // Keep the muzzle flash connected on the launch frame only.
    const head=age===0?Math.min(.5,(s.heavy?12:2)/s.length):clamp(f,0,1)
    const tail=Math.max(0,head-(s.heavy?19:9)/s.length)
    const width=(s.heavy?.057:.032)+Math.min(.13,head*s.length*.00035)
    const color=s.player?0xffed98:s.heavy?0xff9e45:0xffcc6f
    const viewer=s.player?null:cameraPosition
    // Only connect the latest shot to a live muzzle. A turn, recoil or a
    // second shot must never drag an older projectile away from its path.
    const tip=age<.055&&s.source?.fired===s.time&&muzzles.get(s.source)
    if(s.tankHmg){
      // The commander sits off-axis. Draw a single chord from the barrel
      // toward the actual impact, instead of bending back at nine metres.
      if(tip)tracerOrigins.set(s,tip)
      const origin=tracerOrigins.get(s)
      if(origin){
        const b=s.point,a=s.start
        if((b.x-origin.x)*(b.x-a.x)+(b.y-origin.y)*(b.y-a.y)+(b.z-origin.z)*(b.z-a.z)<=0)continue
        const from=tip?origin:sample(s,tail,origin)
        streak(p,from,sample(s,head,origin),width,color,cameraPosition)
        continue
      }
    }
    if(tip){
      const split=Math.max(tail,Math.min(head,(s.heavy?9:4)/s.length))
      const joint=sample(s,split)
      streak(p,tip,joint,s.player?.0028:.013,color,viewer)
      if(head>split)streak(p,joint,sample(s,head),width,color,viewer)
    }else{
      const start=Math.max(tail,Math.min(head*.8,(s.player?2:.7)/s.length))
      streak(p,sample(s,start),sample(s,head),width,color,viewer)
    }
  }
  for(const shot of m.shots){
    const path=shot.trail
    if(!path||shot.thrown)continue
    const color=shot.kind==='Bomb'?0xc8d1c6:0xffb95b
    const tip=shot.a?.fired===shot.start&&m.t-shot.start<.083&&muzzles.get(shot.a)
    let from=tip||path[0]
    for(let i=0;i<path.length;i++){
      const to=path[i+1]||shot
      // Skip trail samples that are still inside a long barrel.
      if(from===tip&&(to.x-tip.x)*shot.vx+(to.y-tip.y)*shot.vy+(to.z-tip.z)*shot.vz<=0)continue
      const r=.016+.091*(i+1)/path.length
      streak(p,from,to,r,color)
      from=to
    }
  }
}
