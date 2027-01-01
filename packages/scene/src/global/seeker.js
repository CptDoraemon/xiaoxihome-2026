import {altitude} from './elevation.js'
import {seatPosition,eye} from './ballistics.js'
import {blocked} from './terrain.js'
import {crew} from './vehicles.js'

// Only human-operated ground launchers get the wider aiming window.
// A short excursion holds progress but never authorizes a blind shot.
export function trackAircraft(m,a,dt){
  const hand=a.v?.type!=='aa'
  const duration=hand?.7:1.1,acquire=hand?8:6,hold=hand?13:10
  const pos=seatPosition(a),z=eye(a)
  const fx=Math.sin(a.yaw)*Math.cos(a.pitch),fy=Math.cos(a.yaw)*Math.cos(a.pitch),fz=Math.sin(a.pitch)
  let best,score=-1,keep=false
  for(const v of m.vehicles){
    if(!v.air||!v.hp||v===a.v||(!v.targetDrone&&(crew(v)==null||crew(v)===a.team)))continue
    const dx=v.x-pos.x,dy=v.y-pos.y,top=altitude(v)+1.55,dz=top-z
    const d=Math.hypot(dx,dy,dz)
    if(d>(hand?500:550)||!d)continue
    const cos=(fx*dx+fy*dy+fz*dz)/d
    const same=a.tracking===v
    if(same)keep=true
    if(cos<Math.cos((same?hold:acquire)*Math.PI/180)||blocked(pos,v,m.items,z,top,m.range))continue
    if(same){best=v;break}
    if(cos>score){best=v;score=cos}
  }
  if(!best&&keep&&m.t<a.graceUntil){
    a.lock+=dt
    a.reacquiring=true
    return
  }
  a.reacquiring=false
  if(best!==a.tracking){
    a.tracking=best
    a.lock=best?m.t+duration:0
    a.lockDuration=duration
  }
  if(!best)return
  a.graceUntil=m.t+.28
  best.lock=m.t+.35;best.emitter=a
  return best
}
