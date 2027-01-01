import {bearing,dist,clamp,nearest} from './config.js'
import {altitude} from './elevation.js'
import {blocked} from './terrain.js'
import {eye} from './ballistics.js'

export const reviveTime=.5
const available=a=>a.hp&&a.role===0&&!a.v&&!a.drop&&a.ammo?.[5]?.left>0
const distance=(a,b)=>Math.hypot(dist(a,b),altitude(a)-altitude(b))

function charging(a,b){
  const job=a.rescuing
  return job?.patient===b&&b.down&&b.down===job.down&&a.slot===5&&available(a)
}
function reachable(m,a,b){
  return b?.down>m.t&&a.team===b.team&&distance(a,b)<3.5&&
    !blocked(a,b,[],eye(a),altitude(b)+.55,m.field)
}
export function needsMedic(m,b,travel=0){
  return b.down>m.t+travel+reviveTime&&!m.units.some(k=>charging(k,b))
}
export function rescueTarget(m,a){
  return nearest(a,m.units,b=>reachable(m,a,b)&&needsMedic(m,b),3.5)
}

// A tap starts the charge. Both HUDs read the same simulation clock.
// Recheck the patient, line of sight and map-specific Bot safety policy
// before consuming a charge. A later casualty is a separate rescue.
export function defibrillate(m,a,selected){
  const job=a.rescuing
  const b=job?.patient??selected??rescueTarget(m,a)
  if(!b||!available(a)||!reachable(m,a,b)||job&&!charging(a,b)){
    a.rescuing=null
    return
  }
  if(job&&m.t+1e-8<job.start+reviveTime)return
  a.rescuing=null
  if(!a.human&&m.field?.tactics?.canReach?.(a,b)===false)return
  if(job)return b
  if(!needsMedic(m,b))return
  a.rescuing={patient:b,down:b.down,start:m.t}
  if(!a.human){
    a.yaw=bearing(a,b)
    a.think=m.t+reviveTime+.01
  }
}

function progress(m,a){
  return clamp((m.t-a.rescuing.start)/reviveTime,0,1)
}

export function rescueInfo(m,a){
  if(!a.down){
    if(a.rescuing&&charging(a,a.rescuing.patient))
      return {text:'Reviving '+a.rescuing.patient.name,progress:progress(m,a)}
    if(a.slot!==5||!available(a))return
    const b=rescueTarget(m,a)
    if(b)return {text:'Revive '+b.name+'  ·  '+Math.ceil(distance(a,b))+' m'}
    return
  }
  let medic,range=Infinity,inbound=false
  for(const k of m.units){
    if(k.team!==a.team||!available(k))continue
    if(charging(k,a))return {text:k.name+' is reviving you',progress:progress(m,k)}
    if(k.rescuing)continue
    const coming=!k.human&&(k.input?.rescueTarget===a||k.input?.patient===a)
    const d=distance(a,k)
    if(d>50||inbound&&!coming||coming===inbound&&d>=range)continue
    medic=k;range=d;inbound=coming
  }
  if(!medic)return {text:'No medic within 50 m'}
  const dz=altitude(medic)-altitude(a)
  const level=m.field?.levelArrow?.(a,medic)??(dz>2?'↑':dz< -2?'↓':'')
  const where=level==='↑'?'Above':level==='↓'?'Below':'Same level'
  return {text:(inbound?'Medic en route':'Medic nearby')+'  ·  '+Math.ceil(range)+' m  ·  '+where,inbound}
}
