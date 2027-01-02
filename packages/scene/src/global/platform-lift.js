import {altitude} from './elevation.js'

// A moving horizontal deck uses the same support, clipping and bin footprint
// as a landing. Carry riders by the frame delta and stop above bystanders.
export function platformLift(m,platform,{rise,speed=1.6,parkedHigh=false,call}){
  const bottom=platform.top,top=bottom+rise
  let target=parkedHigh?top:bottom,held=false
  if(parkedHigh){platform.top=top;platform.z=top-platform.h}
  const inside=a=>a.x>=platform.l&&a.x<=platform.r&&a.y>=platform.s&&a.y<=platform.n
  function available(a){
    if(!a.hp||a.v||a.vault)return false
    const z=altitude(a)
    if(inside(a)&&Math.abs(z-platform.top)<.12)return true
    if(call)return !inside(a)&&call(a,z)!=null
    // Call from either landing, without standing in the shaft.
    return Math.abs(a.y-platform.y)<1.7&&(
      a.x<platform.l&&a.x>platform.l-2&&Math.abs(z-bottom)<.2||
      a.x>platform.r&&a.x<platform.r+2&&Math.abs(z-top)<.2)
  }
  function landing(a){
    return (call?call(a,altitude(a)):a.x>=platform.l)?top:bottom
  }
  function prompt(a){
    if(target!==platform.top)return {text:'LIFT IN MOTION'}
    if(inside(a))return {action:true,text:target===top?'LOWER LIFT':'RAISE LIFT'}
    return target===landing(a)?{text:'STEP ONTO LIFT'}:{action:true,text:'CALL LIFT'}
  }
  function update(dt,use){
    if(use&&!held&&available(m.me)){
      if(!inside(m.me))target=landing(m.me)
      else target=target===bottom?top:bottom
    }
    held=use
    const h=platform.top
    if(h===target)return
    const next=h+Math.sign(target-h)*Math.min(speed*dt,Math.abs(target-h))
    const riders=[]
    for(const a of m.units){
      if(!a.hp||a.v||!inside(a))continue
      const z=altitude(a)
      if(z<h-platform.h&&z+1.8>next-platform.h&&next<h)return
      if(Math.abs(z-h)<.12&&!a.vz)riders.push(a)
    }
    for(const a of riders)a.z+=next-h
    platform.top=next
    platform.z=next-platform.h
  }
  return {update,available,prompt,get moving(){return target!==platform.top}}
}
