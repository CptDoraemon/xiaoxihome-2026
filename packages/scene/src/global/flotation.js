import {clamp,coast} from './config.js'
import {steer} from './jeep.js'
import {landscapeAt} from './landscapes.js'

// Same two wave components and shallow-water falloff as the Wake mesh.
// The range has a flat water plane. Coordinates are east, north, up.
export function swell(x,y,t){
  if(landscapeAt(x))return 0
  const u=clamp((coast({x,y})-82)/17,0,1)
  return u*u*(3-2*u)*(.118*Math.sin(.32*x+.71*y+1.64*t)+.064*Math.sin(-.69*x+.48*y+1.27*t))
}

const states=new WeakMap()
const level={heave:0,pitch:0,bank:0,impact:0}
function spring(q,key,value,h,stiffness,damping){
  const rate=key+'Rate'
  q[rate]+=(stiffness*(value-q[key])-damping*q[rate])*h
  q[key]+=q[rate]*h
}

// Six buoyancy samples around the waterline. Integrate only the visual
// vertical and angular degrees of freedom. The planar solver owns steering,
// grounding and the original weapon origins for every passenger.
export function flotation(v,t,reduced=false){
  if(reduced)return level
  let q=states.get(v)
  const fresh=!q||t<q.time||t-q.time>.25||Math.hypot(v.x-q.x,v.y-q.y)>11
  if(!fresh&&t===q.time)return q
  const c=Math.cos(v.yaw),s=Math.sin(v.yaw)
  const sample=(x,y)=>swell(v.x+c*x+s*y,v.y-s*x+c*y,t)
  const bowL=sample(-.94,2.59),bowR=sample(.94,2.59)
  const midL=sample(-1.52,0),midR=sample(1.52,0)
  const aftL=sample(-1.37,-2.66),aftR=sample(1.37,-2.66)
  const front=(bowR+bowL)*.5,back=(aftR+aftL)*.5
  const power=clamp(Math.abs(v.speed)/24,0,1)
  const lift=(front+back+midL+midR)*.25+.095*power*power
  const pitch=Math.atan2(front-back,5.25)+.041*power*Math.sign(v.speed)
  const bank=Math.atan2(bowL-bowR+midL-midR+aftL-aftR,7.66)+steer(v,t)*power*.092
  if(fresh){
    q={heave:lift,pitch,bank,heaveRate:0,pitchRate:0,bankRate:0,impact:0}
    states.set(v,q)
  }else{
    const elapsed=t-q.time,n=Math.max(1,Math.ceil(elapsed*120))
    for(let i=0;i<n;i++){
      spring(q,'heave',lift,elapsed/n,182,17)
      spring(q,'pitch',pitch,elapsed/n,118,14)
      spring(q,'bank',bank,elapsed/n,152,16)
    }
  }
  q.impact=clamp((front-q.heave-2.59*q.pitch+.11*power)*4,0,1)*power
  q.time=t;q.x=v.x;q.y=v.y
  return q
}
