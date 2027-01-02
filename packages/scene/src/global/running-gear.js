import {clamp} from './config.js'
import {ground} from './elevation.js'

// Signed displacement from the tilted hull reference plane. Keep collision
// and turret aim independent of the individual wheels' suspension travel.
export function wheelOffset(v,x,y,pitch,roll,sample=ground){
  const s=Math.sin(v.yaw),c=Math.cos(v.yaw)
  const lift=sample(v.x+c*x+s*y,v.y+c*y-s*x)-sample(v.x,v.y)
  const normal=Math.max(.55,Math.cos(roll)*Math.cos(pitch))
  return clamp((lift-y*Math.sin(pitch)+x*Math.sin(roll)*Math.cos(pitch))/normal,-.22,.208)
}

// The road wheels, idlers and individual track pads sample the same rail.
export function rail(v,x,pitch,roll,sample){
  const h=new Float32Array(13)
  for(let i=0;i<h.length;i++)h[i]=wheelOffset(v,x,i*.5-3,pitch,roll,sample)
  return y=>{
    const q=clamp((y+3)*2,0,12),i=Math.min(11,q|0)
    return h[i]+(h[i+1]-h[i])*(q-i)
  }
}

const ramp=(t,start,end)=>{
  const u=clamp((t-start)/(end-start),0,1)
  return u*u*(3-2*u)
}
export function cannonCycle(driver,t,vehicle=driver?.v){
  const fired=vehicle?.mounts?.[0]?.[0]?.fired??(driver?.firedWeapon==='Cannon'?driver.fired:null)
  const age=fired==null?5:Math.max(0,t-fired)
  return {
    age,
    kick:1-ramp(age,.026,.51),
    open:ramp(age,.35,.83)-ramp(age,3.38,3.77),
    feed:ramp(age,1.03,1.85)-ramp(age,3.18,3.53),
    push:ramp(age,1.91,2.72)-ramp(age,2.8,3.36),
    shell:age>1.02&&age<2.72
  }
}
