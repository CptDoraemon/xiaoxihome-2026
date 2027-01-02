import {altitude} from './elevation.js'
import {eye,gunPath,lineOfFire,traceShot} from './ballistics.js'
import {crew} from './vehicles.js'

// Sample once per tick, shared by every shot and the next bot decision.
// Keep simulation state independent of the bounded, optional tracer list.
const motion=new WeakMap()
function sample(b,time){
  let p=motion.get(b)
  if(!p){p={};motion.set(b,p)}
  const dt=time-p.time,z=altitude(b)
  let dx=b.x-p.x,dy=b.y-p.y,dz=z-p.z
  // Never sweep a respawn or a seat change across the battlefield.
  if(!(dt>0)||!p.live||p.mount!==b.v||dx*dx+dy*dy+dz*dz>(2+dt*(b.air?250:60))**2)
    dx=dy=dz=0
  p.dx=dx;p.dy=dy;p.dz=dz
  p.x=b.x;p.y=b.y;p.z=z;p.time=time;p.dt=dt||1;p.live=b.hp;p.mount=b.v
  return p
}
export function exposed(b){
  const v=b.v
  return !v||!v.closed&&v.type!=='ifv'&&
    (v.type==='boat'||v.type==='jeep'||v.type==='aa'||b.seat&&v.type!=='tank'||v.type==='tank'&&b.seat===1)
}

export function fireBullet(m,a,name,yaw,pitch,slot,splash,g){
  const path=gunPath(a,name,yaw,pitch)
  const trace=m.traces&&traceShot(m,a,{start:path.from,point:{...path.end,z:path.end.z-path.drop},
    duration:path.duration,length:path.length,drop:path.drop,impact:false})
  const bullets=m.bullets??=[]
  bullets.push({a,name,path,slot,splash,g,trace,time:m.t,u:0,vehicle:a.v,seat:a.seat,role:a.role,segment:{from:{},end:{},contact:{}}})
}

// Work in each target's frame over just this tick. Test the nearest
// crossing against live cover, including walls destroyed during flight.
function sweep(m,q,u,targets){
  const {path:p,u:t}=q,span=u-t
  const dx=p.end.x-p.from.x,dy=p.end.y-p.from.y,dz=p.end.z-p.from.z
  const {from,end:to}=q.segment
  from.x=p.from.x+dx*t;from.y=p.from.y+dy*t;from.z=p.from.z+t*(dz-p.drop*t)
  to.x=p.from.x+dx*u;to.y=p.from.y+dy*u;to.z=from.z+span*(dz-2*p.drop*t)
  const drop=p.drop*span*span,distance=p.distance*span
  const minX=Math.min(from.x,to.x),maxX=Math.max(from.x,to.x)
  const minY=Math.min(from.y,to.y),maxY=Math.max(from.y,to.y)
  let limit=1,hit
  for(const s of targets){
    if(s.team===q.a.team||s.b===q.vehicle||!s.b.hp||
      s.right<minX||s.left>maxX||s.top<minY||s.bottom>maxY)continue
    const fraction=Math.min(1,p.duration*span/s.dt)
    const x=s.x-s.dx-from.x,y=s.y-s.dy-from.y
    const vx=dx*span-s.dx*fraction,vy=dy*span-s.dy*fraction
    const f=(x*vx+y*vy)/(vx*vx+vy*vy)
    if(!(f>=0&&f<=limit)||(x-vx*f)**2+(y-vy*f)**2>s.r*s.r)continue
    const z=from.z+(to.z-from.z)*f-drop*f*f-(s.z-s.dz+s.dz*f*fraction)
    if(z<0||z>s.h)continue
    limit=f;hit={b:s.b,z,d:distance*f}
  }
  const plate=m.field?.intersection?.(from,to,limit,drop)
  if(plate)hit={b:plate.b,d:Math.hypot(plate.x-from.x,plate.y-from.y),offset:plate.offset}
  const segment=q.segment
  segment.distance=distance;segment.drop=drop
  segment.duration=p.duration*span;segment.length=p.length*span
  const line=lineOfFire(m,segment,hit,true)
  q.u=u
  if(!line)return
  const f=t+line.duration/p.duration
  line.start=p.from;line.length=p.length*f;line.duration=p.duration*f;line.drop=p.drop*f*f
  if(line.hit)line.hit.d=p.distance*f
  return line
}
export function advanceBullets(m,impact){
  const bullets=m.bullets,targets=m.bulletTargets??=[]
  targets.length=0
  function track(b,vehicle){
    const s=sample(b,m.t)
    if(!bullets?.length||!b.hp||!vehicle&&!exposed(b))return
    s.b=b;s.team=vehicle?crew(b):b.team
    s.r=vehicle?b.air?4:1.9:.48
    s.h=vehicle?b.air?5:2.3:eye(b)-s.z+.35
    s.left=Math.min(s.x,s.x-s.dx)-s.r;s.right=Math.max(s.x,s.x-s.dx)+s.r
    s.bottom=Math.min(s.y,s.y-s.dy)-s.r;s.top=Math.max(s.y,s.y-s.dy)+s.r
    targets.push(s)
  }
  for(const b of m.units)track(b,false)
  for(const v of m.vehicles??[])track(v,true)
  if(!bullets)return
  let count=0
  for(const q of bullets){
    const u=Math.min(1,(m.t-q.time)/q.path.duration)
    const line=u>q.u&&sweep(m,q,u,targets)
    if(line){
      if(q.trace){
        const {point,length,duration,drop}=line
        Object.assign(q.trace,{point,length,duration,drop,impact:true})
        m.fx?.trace(q.trace,line.hit?.b,line.contact,m.field?.surface)
      }
      impact(m,q,line)
    }else if(u<1)bullets[count++]=q
  }
  bullets.length=count
}
export function observedVelocity(b){
  const p=motion.get(b)
  return p?{x:p.dx/p.dt,y:p.dy/p.dt,z:p.dz/p.dt}:{x:0,y:0,z:0}
}
