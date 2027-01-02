import {altitude} from './elevation.js'

// A moving horizontal deck uses the same support, clipping and bin footprint
// as a landing. Carry riders by the frame delta and stop above bystanders.
export function platformLift(m,platform,{rise,speed=1.6,parkedHigh=false,call,onArrival}){
  const bottom=platform.top,top=bottom+rise
  let target=parkedHigh?top:bottom,held=false
  if(parkedHigh){platform.top=top;platform.z=top-platform.h}
  Object.assign(platform,{motion:0,obstructed:false,arrivedAt:null})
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
    if(platform.obstructed)return {text:'LIFT BLOCKED BELOW'}
    if(target!==platform.top)return {text:target===top?'LIFT ASCENDING':'LIFT DESCENDING'}
    if(inside(a))return {action:true,text:target===top?'LOWER LIFT':'RAISE LIFT'}
    return target===landing(a)?{text:'STEP ONTO LIFT'}:{action:true,text:'CALL LIFT'}
  }
  let manualUntil=0
  // Bot requests have to originate from a real landing or a rider.
  // They cannot reverse a live trip or take the controls from a player.
  function request(a,high){
    if(a.human||!available(a)||target!==platform.top||m.t<manualUntil)return false
    const dest=high?top:bottom
    if(!inside(a)&&dest!==landing(a))return false
    if(m.me.human&&inside(m.me)&&available(m.me))return false
    target=dest
    return true
  }
  function update(dt,use){
    if(use&&!held&&available(m.me)){
      manualUntil=m.t+1.2
      if(!inside(m.me))target=landing(m.me)
      else target=target===bottom?top:bottom
    }
    held=use
    const h=platform.top
    platform.obstructed=false
    platform.motion=Math.sign(target-h)
    if(!platform.motion)return
    const next=Math.abs(target-h)<=speed*dt?target:h+platform.motion*speed*dt
    const riders=[]
    for(const a of m.units){
      if(!a.hp||a.v||!inside(a))continue
      const z=altitude(a)
      if(z<h-platform.h&&z+1.8>next-platform.h&&next<h){
        platform.obstructed=true
        platform.motion=0
        return
      }
      if(Math.abs(z-h)<.12&&!a.vz)riders.push(a)
    }
    for(const a of riders)a.z+=next-h
    platform.top=next
    platform.z=next-platform.h
    if(next===target){
      platform.motion=0
      platform.arrivedAt=m.t
      onArrival?.(platform,target===top)
    }
  }
  return {update,available,prompt,request,inside,top,bottom,platform,get moving(){return !!platform.motion}}
}
