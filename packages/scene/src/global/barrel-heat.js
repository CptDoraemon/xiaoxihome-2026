import {clamp} from './config.js'

export const passiveHeat=(timer,t)=>timer?.heat?Math.max(0,timer.heat-(t-timer.updated)*.32):0

// Read the gun itself, including an empty seat or an unselected coax.
// The timer stores heat at the last shot, not at render time.
export function barrelHeat(v,seat,t,index=0){
  if(v.type==='aa'&&index===1)return v.ciwsHeat||0
  if(v.crewKit&&seat===1)return v.heat||0
  return clamp(passiveHeat(v.mounts?.[seat]?.[index],t),0,1)
}

// The bore turns deep crimson first. At peak temperature the exposed
// steel goes orange-red while the heavier collars remain darker.
export function hotSteel(base,heat){
  if(heat<=.32)return base
  const u=Math.min(1,(heat-.32)/.68),red=u*(2-u),orange=u**4
  const r=Math.round((base>>16)*(1-red)+255*red)
  const g=Math.round((base>>8&255)*(1-u)+12*u+65*orange)
  const b=Math.round((base&255)*(1-u)+6*u)
  return r<<16|g<<8|b
}

export function hotTube(p,x,y,z,diameter,length,metal,heat){
  p.tube(x,y,z,diameter,diameter,length,hotSteel(metal,heat),0,Math.PI/2)
  if(heat<=.58)return
  // A narrow additive core keeps the metal luminous in shadow. Use
  // existing instanced geometry, without a point light or a new pass.
  const glow=((heat-.58)/.42)**2
  const width=diameter*(1.12+.7*glow)
  p.glow(x,y,z,width,length*.92,width,Math.round(239*glow)<<16|Math.round(48*glow)<<8)
}
