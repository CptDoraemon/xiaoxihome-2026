import {clamp} from './config.js'
import {ground} from './elevation.js'

function ease(t){
  t=clamp(t,0,1)
  return t*t*(3-2*t)
}

// Same YXZ rotation and 1.8 m pivot as the rendered helicopter. Keep
// passengers on the footboard even when the aircraft is banked.
export function cabinPoint(v,right,forward,height){
  const cos=Math.cos(v.yaw),sin=Math.sin(v.yaw)
  const cr=Math.cos(v.roll),sr=Math.sin(v.roll),cp=Math.cos(v.pitch),sp=Math.sin(v.pitch)
  const across=right*cr+(height-1.8)*sr,up=(height-1.8)*cr-right*sr
  const along=forward*cp-up*sp
  return {x:v.x+across*cos+along*sin,y:v.y-across*sin+along*cos,
    z:ground(v.x,v.y)+v.z+1.8+up*cp+forward*sp}
}

// Sample each pilot once. The flight is then a function of the match clock,
// including while scrubbing the insertion, independent of render cadence.
export function transportFlight(lanes,seed){
  let state=seed*4294967296>>>0
  const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
  const pilots=lanes.map(({side,distance,height,release=0})=>({
    side,length:distance+random()*6,drop:height+random()*2.2,
    turn:.39+.13*random(),sweep:10+4.5*random(),phase:random()*Math.PI*2,
    radius:.85+.36*random(),delay:release+random()*.16
  }))
  return (v,i,t,depart)=>{
    const {side,length,drop,turn,sweep,phase,radius,delay}=pilots[i]
    const p=clamp(t/v.ropeAt,0,1),u=Math.max(0,(p-turn)/(1-turn))
    // Constant-speed final approach, then linearly decelerate along the
    // ship's axis. The lateral arc has zero velocity at both joins.
    const scale=(1+turn)/2
    const remain=p<turn?1-p/scale:(1-turn)*(1-u)**2/(2*scale)
    const bank=Math.sin(Math.PI*u)**2
    const heading=Math.atan2(6*sweep*scale*u,(1-turn)*length)
    const flare=ease((u-.48)/.39)
    // Round off the turn with a tightening orbit. Stop drifting before
    // the first pair reaches deck level, leaving only a little heave.
    const age=t-v.ropeAt,arc=4.92*ease((age+1.55)/3.7)
    const r=radius*(1-ease((age+.16)/2.31))
    const bob=Math.sin(1.85*t+phase)
    const away=clamp((t-depart-delay)/10,0,1),bend=ease(away*2.3)
    const distance=240*away*away
    const base=ground(v.pad.x,v.pad.y)+12
    v.x=v.pad.x+side*(sweep*(1-ease(u))+r*Math.cos(arc)+distance*Math.sin(bend*1.29))
    v.y=v.pad.y-length*remain-r*Math.sin(arc)+distance*Math.cos(bend*1.29)
    v.z=base+drop*remain+.16*bob+distance*.32-ground(v.x,v.y)
    v.yaw=side*(-(heading+.27*bank)*(1-flare)+bend*1.29)
    // Ground-relative velocity in body axes lets rotor wash trail the
    // aircraft. Differentiate the main path, ignoring hover-scale drift.
    const headingOut=bend*1.29
    const turnRate=away<1/2.3?1.29*6*away*2.3*(1-away*2.3)*.23:0
    const dx=side*(-6*sweep*u*(1-u)/(v.ropeAt*(1-turn))+
      48*away*Math.sin(headingOut)+distance*turnRate*Math.cos(headingOut))
    const dy=length*(1-u)/(v.ropeAt*scale)+48*away*Math.cos(headingOut)-distance*turnRate*Math.sin(headingOut)
    v.speed=dx*Math.sin(v.yaw)+dy*Math.cos(v.yaw)
    v.strafe=dx*Math.cos(v.yaw)-dy*Math.sin(v.yaw)
    v.roll=side*(-.32*bank+.115*flare*(1-ease((age+.4)/1.5))+.23*Math.sin(Math.PI*bend))+.021*bob
    v.pitch=-.09*(1-ease(u))+.19*Math.sin(Math.PI*ease((u-.27)/.73))-.09*bend+.014*bob
  }
}
