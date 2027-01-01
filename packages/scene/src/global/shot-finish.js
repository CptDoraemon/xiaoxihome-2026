import {clamp,deck} from './config.js'
import {altitude} from './elevation.js'
import {floorBelow} from './terrain.js'
import {eye} from './ballistics.js'

// All effects are presentation-only. Never consume the simulation's RNG.
const rifle={ports:5,scale:1,light:1,heat:.121}
const pistol={ports:4,scale:.9,light:.59,heat:.098}
const quiet={ports:0,scale:.32,light:.075,heat:.136}
const support={ports:6,scale:1.08,light:1.14,heat:.146}
const marksman={ports:3,scale:1.12,light:1.25,heat:.158}
const sub={ports:4,scale:.8,light:.68,heat:.106}
const profiles={
  M4A1:rifle,'QBZ-97':{...rifle,ports:3},MP5:sub,'QCW-05':quiet,M249:support,'QBB-95':{...support,ports:4},
  M24:marksman,'Type 88':{...marksman,ports:5},M9:pistol,'QSZ-92':pistol,'Suppressed M9':quiet,'Suppressed QSZ-92':quiet
}
export const shotFinish=name=>profiles[name]??rifle
export function shooterFinish(a){
  if(a.v&&!((a.v.type==='boat'||a.v.type==='jeep')&&a.seat>=2))return rifle
  return shotFinish(a.ammo?.[a.firedSlot??a.slot]?.name)
}

const gravity=9.81
// Casing motion is evaluated directly from elapsed time. Capture the initial
// floor and handedness at ejection so turning the camera cannot drag brass.
function throwCase(a,time){
  const v=Math.sin(time*831.2+a.yaw*33),side=a.slot===1
  const yaw=a.yaw+.18+.23*v
  const x=a.x+.22*Math.cos(yaw),y=a.y-.22*Math.sin(yaw)
  const speed=1.63+.41*v
  return {x,y,z:eye(a)-.094,vx:Math.cos(yaw)*speed,vy:-Math.sin(yaw)*speed,
    vz:1.05+.37*v,ground:altitude(a),short:side,spin:18+v*12,
    time}
}
function prepare(e,field){
  const hitTime=floor=>(e.vz+Math.sqrt(e.vz**2+2*gravity*Math.max(0,e.z-floor)))/gravity
  const dt=hitTime(e.ground)
  const point={x:e.x+dt*e.vx,y:e.y+dt*e.vy,z:e.ground}
  if(field?.clip){
    const ratio=field.clip(e,point,e.z,e.z,0)
    if(ratio<1){
      e.vx*=ratio*.82;e.vy*=ratio*.82
      point.x=e.x+dt*e.vx;point.y=e.y+dt*e.vy
    }
  }
  const floor=field?.support?.(point.x,point.y,e.z)??field?.floor?.(point.x,point.y)??floorBelow(point,e.z)
  point.z=floor
  const surface=field?.surface?.(point,null)?.type
  const material=deck(point)?'metal':surface??(floor>0?'sand':'water')
  const hard=material==='metal'||material==='ceramic'||material==='stone'
  e.floor=floor+.012
  e.hit=hitTime(e.floor)
  e.bounce=hard?.226:material==='water'?0:.078
  e.end=e.time+e.hit+e.bounce*1.55+(e.bounce?1.02:0)
  e.sample=material==='metal'?'brassMetal':hard?'brassTile':material==='water'?null:'brassSoil'
}
export function casePose(e,t){
  const u=t-e.time
  if(u<0||!e.hit||t>=e.end)return
  const fall=Math.min(e.hit,u),after=Math.max(0,u-e.hit)
  const hop=after<e.bounce?after:Math.min(after-e.bounce,e.bounce*.55)
  const rise=after<e.bounce?e.bounce:e.bounce*.55
  const slide=Math.min(e.bounce*1.55,after)
  const drift=fall+.41*slide
  return {x:e.x+e.vx*drift,y:e.y+e.vy*drift,
    z:after?e.floor+.5*gravity*hop*(rise-hop):e.z+e.vz*fall-.5*gravity*fall*fall,
    turn:drift*e.spin,pitch:Math.PI/2+Math.sin((fall+slide)*e.spin)*.92*(1-clamp(after/(e.bounce||1),0,1))}
}

export function shotEffects(){
  const warmth=new WeakMap(),brass=[]
  const heat=(w,t)=>{
    const last=warmth.get(w)
    return last&&t>=last.t?Math.max(0,last.value-(t-last.t)*.51):0
  }
  let lastSound=-1
  function eject(a,t){
    if(a.v)return
    if(brass.length>=24)brass.shift()
    brass.push(throwCase(a,t))
  }
  return {brass,heat,eject,fire(a,name,t){
    const w=a.ammo?.[a.slot]
    if(!w?.gun||!profiles[name])return
    warmth.set(w,{value:Math.min(1,heat(w,t)+shotFinish(name).heat),t})
    // A manual action can be interrupted. Wait for the existing bolt cue.
    if(name!=='M24')eject(a,t+.016)
  },update(t,field,sound){
    for(let i=brass.length-1;i>=0;i--){
      const e=brass[i]
      if(t<e.time)continue
      if(!e.hit)prepare(e,field)
      if(t>=e.end){brass.splice(i,1);continue}
      const elapsed=t-e.time-e.hit
      if(elapsed<0||!e.sample)continue
      const second=e.bounce>.1&&elapsed>=e.bounce
      if(!e.landed||second&&!e.skipped){
        e.landed=true
        if(second)e.skipped=true
        if(t-lastSound<.061||elapsed-(second?e.bounce:0)>.055)continue
        lastSound=t
        sound(e.sample,casePose(e,t),t,false,second?'skip':undefined)
      }
    }
  }}
}
