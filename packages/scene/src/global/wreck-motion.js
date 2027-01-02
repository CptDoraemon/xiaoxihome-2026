import {clamp,angle} from './config.js'
import {ground,groundPitch} from './elevation.js'
import {obstruction} from './terrain.js'

const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
export const rupture=.74
export const wreckDuration=w=>w.land?clamp(w.land-w.time+.65,2.4,3.6):w.landing?3.32:2.68

const failures={
  tank:['turret','engine'],jeep:['roll','hood'],ifv:['hatches','track'],
  aa:['rack','radar'],boat:['capsize','stern'],jet:['wing','tail'],
  lift:['rotor','boom'],gunship:['rotor','boom']
}

// Mix the destruction tick, vehicle and position once. Never draw from
// Math.random, which is also the default generator for live bot decisions.
export function wreckRoll(w,v){
  const n=Math.sin(w.x*12.9898+w.y*78.233+w.time*93.741+(v.id||0)*31.19)*43758.5453
  return n-Math.floor(n)
}

// Snapshot both axes before kill() unseats the crew. One cosmetic draw
// chooses the failure and the side, independent of the match's random stream.
export function prepareWreck(w,v,roll){
  const driver=v.seats?.[0],heading=driver?.yaw??w.yaw
  w.variant=failures[v.type][roll<.5?0:1]
  w.side=roll%.5<.25?-1:1
  w.model=v.model
  w.turn=angle(heading-w.yaw)
  w.pitch=v.pitch||0
  w.speed=v.speed||0
  w.air=v.air||v.type==='jet'||v.type==='lift'||v.type==='gunship'
  if(w.air||v.type==='boat')return
  w.seats=[{yaw:heading,pitch:driver?.pitch??0,fired:-10}]
  w.slope=groundPitch(w.x,w.y,w.yaw,5)
  w.bank=-groundPitch(w.x,w.y,w.yaw+Math.PI/2,3)
  const s=Math.sin(w.yaw),c=Math.cos(w.yaw)
  w.rear={x:w.x-s*2.86,y:w.y-c*2.86,z:w.z+1.6}
  if(w.variant!=='turret'||w.sea)return
  const x=w.x+7.4*c*w.side-1.8*s,y=w.y-7.4*s*w.side-1.8*c
  const floor=ground(x,y)
  w.landing={x,y,floor,yaw:Math.atan2(x-w.x,y-w.y)+.26*w.side}
}

// World-space pivot at the turret centre. Solve the vertical impulse from
// the two elevations, then allow one small, damped rebound after contact.
export const flightTime=2.08
export function turretPose(w,age){
  const d=w.landing,elapsed=Math.max(0,age-rupture)
  const u=Math.min(1,elapsed/flightTime),air=Math.sin(Math.PI*u)
  const bounce=Math.max(0,elapsed-flightTime),hop=4.905*bounce*Math.max(0,.34-bounce)
  const z0=w.z+2.1,z1=d.floor+.89
  const spin=angle(d.yaw-w.seats[0].yaw)+w.side*Math.PI*2
  return {
    x:w.x+(d.x-w.x)*u,y:w.y+(d.y-w.y)*u,
    z:z0+(z1-z0)*u+4.905*flightTime**2*u*(1-u)+hop,
    yaw:w.seats[0].yaw+spin*u,
    pitch:w.slope*(1-u)+.28*Math.sin(u*Math.PI*2)+.09*u,
    roll:w.bank*(1-u)+w.side*(Math.PI*2*u+.16*u+.32*air+hop)
  }
}

// Follow the same falling airframe used by the renderer.
export function wreckPosition(w,t){
  const fall=w.land?clamp((t-w.time)/(w.land-w.time),0,1):1
  return {x:w.x+(w.dx||0)*fall,y:w.y+(w.dy||0)*fall,
    z:w.z+((w.floor??w.z)-w.z)*fall*fall,fall}
}

function cameraArm(w,m){
  const length=w.air?24:w.type==='tank'?14:w.type==='jeep'?9:12
  const rear=w.landing ? .48 : w.air ? 1.18 : .94
  const side=w.landing?w.side:-w.side
  let best
  for(const offset of [rear*side,-rear*side,1.57,-1.57,Math.PI]){
    const yaw=w.yaw+offset
    const x=w.x-length*Math.sin(yaw),y=w.y-length*Math.cos(yaw)
    const height=Math.max(w.z+6,ground(x,y)+1.5)
    const f=obstruction(w,{x,y},w.z+2.1,height,[],0,{},m.field)
    if(!best||f>best.f)best={yaw,f,length}
    if(f>=1)break
  }
  return best
}

export function lossCamera(m,reduced=false){
  const a=m.me,w=a.loss
  if(!a.dead||!w||reduced||m.t<w.time||m.t>=w.time+wreckDuration(w))return
  const age=m.t-w.time,arm=w.arm??=cameraArm(w,m)
  const pos=wreckPosition(w,m.t),pan=ease(age/wreckDuration(w))
  const turret=w.landing&&turretPose(w,age)
  const follow=turret ? .45 : 0
  const x=pos.x+((turret?.x??pos.x)-pos.x)*follow
  const y=pos.y+((turret?.y??pos.y)-pos.y)*follow
  const z=pos.z+(w.air?3.4:w.type==='aa'?2.75:1.6)+(turret?Math.max(0,turret.z-pos.z-1.6)*.47:0)
  const yaw=arm.yaw+(w.side||1)*(.13*pan-.045)
  const back=arm.length*(.88+.12*pan)
  const dx=-back*Math.sin(yaw),dy=-back*Math.cos(yaw)
  const top=Math.max(pos.z+5.8+pan*1.7,ground(x+dx,y+dy)+1.2)
  const f=obstruction({x,y},{x:x+dx,y:y+dy},z,top,[],0,{},m.field)
  const k=f<1?Math.max(.1,f-.06):1
  const cx=x+dx*k,cy=y+dy*k,cz=Math.max(ground(cx,cy)+.65,z+(top-z)*k)
  const pulse=Math.max(0,age-(w.type==='tank'?rupture:.23))
  const shake=pulse>0?.018*Math.sin(pulse*39)*Math.exp(-pulse*6):0
  return {x:cx,y:cy,z:cz,yaw,pitch:Math.atan2(z-cz,back*k)+shake*.5,
    roll:shake,fov:54+6*pan,minHorizontalFov:76,subject:a,loss:true}
}
