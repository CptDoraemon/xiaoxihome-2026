import {bearing,angle,dist,clamp} from './config.js'
import {altitude} from './elevation.js'
import {eye,gunPath} from './ballistics.js'
import {blocked} from './terrain.js'

// Relative bearings are measured clockwise from the nose, independent of the
// camera. Prefer a live inbound missile over the radar still tracking us.
export function warning(m,v){
  let source,range=Infinity,count=0
  for(const p of m.shots)if(p.lock===v){
    const d=Math.hypot(dist(p,v),p.z-altitude(v)-1)
    if(d<range){range=d;source=p}
    count++
  }
  if(!source){
    if(!(v.lock>m.t)||!v.emitter)return null
    source=v.emitter
    range=Math.hypot(dist(source,v),altitude(source)-altitude(v))
  }
  const az=angle(bearing(v,source)-v.yaw)
  const level=count?range<180?3:2:1
  return {az,range,count,level,clock:(Math.round(az*6/Math.PI)+12)%12||12,
    period:count?clamp(range/850,.135,.57):.88}
}

export function velocity(v){
  if(v.vector)return v.vector
  const f=v.type==='jet'?v.speed*Math.cos(v.pitch):v.speed
  const s=Math.sin(v.yaw),c=Math.cos(v.yaw)
  return {x:f*s+v.strafe*c,y:f*c-v.strafe*s,z:v.climb}
}

// Project the aircraft through the same trigger-time arc used for damage.
// Work in the moving target's frame, with u a fraction of total flight time.
export function gunContact(path,b){
  const vel=velocity(b),{from,end,duration,drop}=path
  const x=end.x-from.x-vel.x*duration,y=end.y-from.y-vel.y*duration,z=end.z-from.z-vel.z*duration
  const dx=b.x-from.x,dy=b.y-from.y,dz=altitude(b)+2-from.z
  const u=(dx*x+dy*y+dz*z)/(x*x+y*y+z*z)
  if(u<=0||u>1||Math.hypot(x*u-dx,y*u-dy,z*u-drop*u*u-dz)>3.7)return
  return u*path.distance
}

export function airTrack(m,a){
  const v=a.v,f=Math.cos(a.pitch),sx=Math.sin(a.yaw)*f,sy=Math.cos(a.yaw)*f,sz=Math.sin(a.pitch)
  let best,score=.76
  for(const b of m.vehicles){
    if(b===v||!b.hp||!b.air||!b.targetDrone&&b.seats.find(Boolean)?.team!==1-a.team)continue
    const z=altitude(b)+2,dx=b.x-a.x,dy=b.y-a.y,dz=z-eye(a),d=Math.hypot(dx,dy,dz)
    if(d<5||d>850)continue
    const dot=(dx*sx+dy*sy+dz*sz)/d
    if(dot<(a.tracking===b ? .76 : score)||blocked(a,b,m.items,eye(a),z,m.range))continue
    score=dot;best={b,d,z,dx,dy,dz}
    if(a.tracking===b)break
  }
  if(!best)return
  const {b,d,dx,dy,dz}=best,them=velocity(b),us=velocity(v)
  best.closing=((us.x-them.x)*dx+(us.y-them.y)*dy+(us.z-them.z)*dz)/d
  if(v.type==='jet'&&!a.mount){
    const path=gunPath(a,'Gatling',0,0),lift=(path.end.z-path.from.z)/path.distance
    let u=d/path.distance
    for(let i=0;i<4;i++){
      const t=u*path.duration,x=dx+them.x*t,y=dy+them.y*t
      const z=best.z+them.z*t+path.drop*u*u-lift*Math.hypot(x,y)
      u=Math.hypot(x,y,z-path.from.z)/path.distance
      if(u<=1)best.lead={x:a.x+x,y:a.y+y,z,length:path.distance*u,height:path.from.z}
      else best.lead=null
    }
  }
  return best
}
