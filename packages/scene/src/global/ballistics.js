import {clamp} from './config.js'
import {altitude,surface} from './elevation.js'
import {obstruction} from './terrain.js'

// Local seat offsets correspond to the six actual places in the RIB.
export function boatSeat(i){
  return {x:i<2?0:(i%2?1:-1)*(i<4?.68:1.08),y:i===0?-2.01:i===1?1.89:i<4?.67:-.63}
}
export const boatEye=i=>i===1?1.98:i>=4?2.1:1.79
export function seatPosition(a){
  if(a.v?.type!=='boat')return a
  const v=a.v,{x,y}=boatSeat(a.seat),s=Math.sin(v.yaw),c=Math.cos(v.yaw)
  return {x:v.x+x*c+y*s,y:v.y+y*c-x*s}
}
export function eye(a){
  if(a.v?.type==='aa')return altitude(a)+2.42
  if(a.v?.type==='tank')return altitude(a)+(a.seat?3.13:2.138)
  if(a.v?.type==='jeep'&&a.seat===1)return altitude(a)+3.25
  return altitude(a)+(a.v?.type==='boat'?boatEye(a.seat):a.v?2:a.swim?.45:a.prone?.55:a.low?1:1.58)
}
export function launch(a,kind,lock,start){
  const thrown=kind==='frag'||kind==='smoke',bomb=kind==='Bomb'
  const release=bomb&&a.human&&a.v?.type==='jet'
  const speed=thrown?22:release?a.v.speed:bomb?0:kind==='at'?120:kind==='TOW'?170:190
  const pitch=a.pitch+(thrown?.32:0),origin=seatPosition(a),horizontal=speed*Math.cos(pitch)
  return {a,kind,airframe:a.v,x:origin.x,y:origin.y,z:eye(a),
    vx:Math.sin(a.yaw)*horizontal,vy:Math.cos(a.yaw)*horizontal,vz:Math.sin(pitch)*speed,
    g:thrown||bomb?10:0,end:start+(thrown?3.5:release?25:7),thrown,lock,start}
}
// Compare first contact along a segment, including steep dives and shots
// crossing several metres per tick. Keep the contact and damage centre distinct.
export function collision(m,p,from,to){
  const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z
  const length2=dx*dx+dy*dy+dz*dz
  let f=obstruction(from,to,from.z,to.z,[],0,{},m.range),vehicle
  if(f===1&&to.z<=surface(to)){
    let lo=0
    for(let i=0;i<10;i++){
      const u=(lo+f)*.5
      if(from.z+u*dz<=surface({x:from.x+dx*u,y:from.y+dy*u}))f=u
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
  if(m.range){
    const plate=m.range.intersection(from,to,f)
    if(plate)return plate
  }
  if(!vehicle&&f===1&&to.z>surface(to))return null
  return {x:from.x+dx*f,y:from.y+dy*f,z:from.z+dz*f,vehicle}
}
// Use the same release velocity, time limit, gravity and geometry as live
// rounds. The closed form matches the 60 Hz semi-implicit gravity step.
export function landingPoint(m,p){
  const duration=p.end-p.start
  let from=p
  for(let i=1;;i++){
    const t=p.g?Math.min(duration,i/10):duration
    const to={x:p.x+p.vx*t,y:p.y+p.vy*t,z:p.z+p.vz*t-.5*p.g*t*(t+1/60)}
    const hit=collision(m,p,from,to)
    if(hit||t===duration)return hit||to
    from=to
  }
}
export function muzzle(a){
  if(a.v?.type==='aa'){
    const d=3.09*Math.cos(a.pitch)
    return {x:a.x+d*Math.sin(a.yaw),y:a.y+d*Math.cos(a.yaw),z:eye(a)+3.09*Math.sin(a.pitch)}
  }
  const gunner=a.v?.type==='boat'&&a.seat===1
  const seat=seatPosition(a),s=Math.sin(a.yaw),c=Math.cos(a.yaw)
  const tank=a.v?.type==='tank',jeep=a.v?.type==='jeep'&&a.seat===1
  const length=gunner?1.52:tank?a.seat?1.54:2.74:jeep?1.8:a.v?.type==='boat'?.95:a.v?.type==='jet'?6.8:.89
  const side=gunner||jeep?0:tank?a.seat?.65:-.328:a.v?.type==='jet'?-.61:.15
  const advance=length*Math.cos(a.pitch)
  return {x:seat.x+advance*s+side*c,y:seat.y+advance*c-side*s,
    z:eye(a)+length*Math.sin(a.pitch)-(gunner?.27:tank||jeep?0:.15)}
}
// Cosmetic only. The same scatter and intersection as the shot determine
// the end of the streak. Never advance the simulation's random stream here.
export function lineOfFire(m,a,yaw,pitch,hit,sniper){
  const seat=seatPosition(a)
  const flight=hit?hit.d/Math.max(.001,Math.cos(pitch)):850
  const horizontal=flight*Math.cos(pitch),drop=sniper?4.9*(horizontal/650)**2:0
  const end={x:seat.x+Math.sin(yaw)*horizontal,y:seat.y+Math.cos(yaw)*horizontal,z:eye(a)+flight*Math.sin(pitch)}
  const contact={}
  const fraction=hit?1:obstruction(seat,end,eye(a),end.z,m.items,drop,contact,m.range)
  const point={x:seat.x+(end.x-seat.x)*fraction,y:seat.y+(end.y-seat.y)*fraction,
    z:eye(a)+(end.z-eye(a))*fraction-drop*fraction*fraction}
  return {point,contact,fraction,drop}
}
export function traceShot(m,a,yaw,pitch,hit,sniper){
  if(!m.traces)return
  const start=muzzle(a)
  const {point,contact,fraction,drop}=lineOfFire(m,a,yaw,pitch,hit,sniper)
  const length=Math.hypot(point.x-start.x,point.y-start.y,point.z-start.z)
  if(length<.3||fraction<=0)return
  if(m.traces.length>=128)m.traces.shift()
  const speed=sniper?650:a.v?920:760
  const trace={start,point,time:m.t,duration:Math.max(.055,length/speed),length,
    drop:drop*fraction*fraction,impact:!!hit||fraction<1,heavy:!!a.v&&a.seat<2,player:a.human}
  m.traces.push(trace)
  m.fx?.trace(trace,hit?.b,contact)
}
function streak(p,from,to,r,color){
  const x=to.x-from.x,y=to.y-from.y,z=to.z-from.z,d=Math.hypot(x,y,z)
  if(d<.01)return
  const yaw=Math.atan2(x,y),pitch=Math.atan2(z,Math.hypot(x,y))
  const cx=from.x+x/2,cy=from.y+y/2,cz=from.z+z/2
  p.streak(cx,cy,cz,r,d,r,color,yaw,pitch)
  p.glow(cx,cy,cz,r*4,d*1.06,r*4,color,yaw,pitch)
}
function sample(s,t){
  const a=s.start,b=s.point
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t+s.drop*t*(1-t)}
}
export function trails(p,m,barrel){
  for(const s of m.traces||[]){
    const age=m.t-s.time,f=age/s.duration
    if(f>=1){
      if(!m.fx&&s.impact&&age<s.duration+.072){
        const {x,y,z}=s.point
        p.glow(x,y,z+.09,.55,.55,.68,0xffc252)
      }
      continue
    }
    const head=clamp(f+Math.min(.05,2/s.length),0,1)
    const tail=Math.max(0,head-Math.min(.85,(s.heavy?19:9)/s.length))
    const width=(s.heavy?.057:.032)+Math.min(.13,head*s.length*.00035)
    // On a moving boat the original muzzle can already be behind the eye.
    // Anchor only the brief near-field glow to the rendered view model.
    if(barrel&&s.player&&age<.055&&tail>0)
      streak(p,barrel,sample(s,tail),.006*(1-age/.055),0xffba52)
    streak(p,sample(s,tail),sample(s,head),width,s.player?0xffed98:s.heavy?0xff9e45:0xffcc6f)
  }
  for(const shot of m.shots){
    const path=shot.trail
    if(!path||shot.thrown)continue
    const color=shot.kind==='Bomb'?0xc8d1c6:0xffb95b
    for(let i=0;i<path.length;i++){
      const r=.016+.091*(i+1)/path.length
      streak(p,path[i],path[i+1]||shot,r,color)
    }
  }
}
