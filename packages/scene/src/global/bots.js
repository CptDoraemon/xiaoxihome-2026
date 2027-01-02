import {rules,bearing,dist,nearest,clamp} from './config.js'
import {blocked} from './terrain.js'
import {guns} from './vehicles.js'
import {eye,reload} from './combat.js'
import {altitude} from './elevation.js'
import {mountOf,covers,originOf} from './mounts.js'
import {commandFor} from './squads.js'
import {advanceOnFoot} from './navigation.js'

export function perceive(m,a){
  const [min,max,accuracy,sight]=rules.difficulty[m.level]
  const range=a.v?.air||a.v?.type==='aa'?550:sight+(a.role===3?150:0)
  const target=chooseTarget(m,a,range)
  if(target!==a.target){
    a.target=target;a.react=m.t+min+m.random()*(max-min)
  }
  if(target)a.memory={x:target.x,y:target.y,end:m.t+8}
  else {
    const noise=nearest(a,m.units,b=>b.team!==a.team&&b.noise>m.t,100)
    if(noise)a.memory={x:noise.x,y:noise.y,end:m.t+8}
  }
  a.chance=accuracy
}

export function chooseTarget(m,a,range){
  const ai=m.field?.ai,mount=mountOf(a),origin=mount?originOf(a.v,mount):a
  let target,score=Infinity
  for(const b of m.units){
    if(!b.hp||b.team===a.team||b.v&&b.v.seats.find(Boolean)!==b)continue
    if(b.human&&m.attackers>=(m.level===2?6:4)&&a.target!==b)continue
    const d=dist(a,b)
    if(d>range&&b.mark<m.t&&!(b.v?.mark>m.t))continue
    if(a.v?.type==='aa'&&!b.v?.air||ai?.allowTarget&&!ai.allowTarget(m,a,b))continue
    if(mount&&(!covers(a,b,mount)||b.v&&!mount.splash))continue
    const value=d*(b.v&&(a.role===1||a.v?.type==='gunship'||mount?.splash)?.45:1)
    if(value>=score||d>(ai?.vision??Infinity)||blocked(origin,b,m.items,
      mount||ai?.stanceSight?eye(a):undefined,ai?.stanceSight?eye(b):undefined,m.field))continue
    target=b;score=value
  }
  return target
}

export function equip(a,slot){
  if(a.slot===slot||!a.ammo[slot])return
  a.slot=slot;a.reload=0
}

export function steer(a,p,speed=1){
  const yaw=bearing(a,p)
  return {f:Math.cos(yaw-a.yaw)*speed,r:Math.sin(yaw-a.yaw)*speed,run:true}
}

// Decisions run at the cadence set by roundStep. A map can finish a
// specific action early (boarding, flares, supplies or a breach), or
// hand its movement intent back to the common combat and reload logic.
export function think(m,a){
  perceive(m,a)
  const ai=m.field.ai,order=commandFor(m,a)
  const objective=m.orders[a.team][a.squad].p
  const input={}
  if(ai?.plan){
    const action=ai.plan(m,a,objective,order,input)
    if(action)return action
  }else if(!a.v&&(order||objective)){
    advanceOnFoot(m,a,input,order||objective,order?2:.75)
  }
  if(a.target)return engage(m,a,a.target,input)
  if(!a.v){
    equip(a,0)
    if(a.ammo[0].left<(ai?.reloadBelow??10))reload(m,a)
  }
  return input
}

export function engage(m,a,b,input){
  const station=mountOf(a),origin=station?originOf(a.v,station):a
  const d=dist(origin,b),mounted=guns(a)
  let lock=false
  if(mounted){
    if(a.v.type==='jet')a.mount=b.v?.air&&a.v.ammo.AAM?1:d<45&&a.v.ammo.Bomb?2:0
    if(a.v.type==='tank'&&!a.seat)a.mount=b.v&&a.v.ammo.Cannon?0:1
    if(a.v.type==='gunship'&&a.seat)a.mount=b.v&&a.v.ammo.TOW?1:0
    lock=mounted[a.mount]?.match(/AAM|SAM/)&&a.v.type!=='gunship'
  }else{
    const special=a.ammo[2]
    lock=a.role===1&&a.aa&&b.v?.air&&special.left
    equip(a,lock||a.role===1&&!a.aa&&b.v&&special.left||a.role===0&&d>15&&special.left&&m.random()<.04*(m.level+1)?2:
      a.role===3&&d<15||!a.ammo[0].left&&!a.ammo[0].reserve?1:0)
    if(a.role===3&&a.ammo[5].ready<=m.t&&b.mark<m.t)equip(a,5)
    if(input.f){
      const heading=a.yaw-bearing(a,b)
      input.f=Math.cos(heading);input.r=Math.sin(heading)
      if(m.field?.ai?.takeCover?.(a,d)){
        input.f=input.r=0;a.prone=true
      }
    }
  }
  const hit=lock||m.random()<a.chance*clamp(50/d,.5,3)*(a.suppressed>m.t?.6:1)
  const miss=hit?0:(m.random()<.5?-1:1)*(b.v?5:1.2)
  a.yaw=bearing(origin,b)+Math.atan2(miss,d)
  a.pitch=Math.atan2(altitude(b)+(b.v?1.1:.9)-eye(a),d)
  if(!lock){input.gunTarget=b;input.miss=miss}
  input.fire=m.t>=a.react&&(!station||a.pitch>=station.min&&a.pitch<=station.max)
  return input
}
