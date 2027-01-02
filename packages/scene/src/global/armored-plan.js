import {angle,bearing,dist,clamp} from './config.js'
import {blocked} from './terrain.js'
import {eye} from './ballistics.js'
import {altitude} from './elevation.js'

import {dispatch,tacticalDrive,evade} from './armored-tactics.js'

export {dispatch as orders}
function acquire(m,a,air,range,escort){
  let target,score=Infinity
  for(const b of m.vehicles){
    if(!b.hp||b.model===a.team||b.air!==air||Math.abs(a.x-b.x)>range)continue
    const d=dist(a,b)
    if(d>range)continue
    let cost=d
    if(escort)cost+=.85*dist(b,escort)
    if(air&&a.v.crewKit){
      if(b.type==='gunship')cost-=115
      if(b.seats.some(g=>g&&m.t-g.fired<1.5&&g.target?.team===a.team))cost-=90
    }
    if(!air&&a.v.air){
      // Favour an exposed, slow target that can be finished in one pass.
      cost+=Math.abs(b.speed)*3-Math.max(0,100-b.hp)*.95
    }
    if(!air&&!a.v.air){
      const facing=Math.cos(bearing(b,a)-b.yaw)
      cost+=facing*78
      if(b.seats[0]?.target?.v===a.v&&m.t-b.seats[0].fired<5)cost-=115
    }
    if(cost>=score||m.field.protected(b)||blocked(a,b,m.items,eye(a),altitude(b)+1.6,m.field))continue
    score=cost;target=b
  }
  return target
}
function aimAt(m,a,b,speed,g=0,zero=0){
  const d=dist(a,b),t=d/speed
  const x=b.x+Math.sin(b.yaw)*b.speed*t,y=b.y+Math.cos(b.yaw)*b.speed*t
  const r=Math.hypot(x-a.x,y-a.y)
  const error=(b.air?.010:a.v.air?.011:.019)-.003*m.level
  const turn=angle(bearing(a,{x,y})-a.yaw)
  a.yaw+=clamp(turn,-.64,.64)+(m.random()-.5)*error
  a.pitch=Math.atan2(altitude(b)+(b.air?2:1.35)-eye(a),r)+g*(r-zero)/(2*speed*speed)+(m.random()-.5)*error
  a.target=b.seats[0]
  return Math.abs(turn)<.66
}
function pilot(m,a,v){
  const jet=v.type==='jet',ammo=v.ammo
  const reload=jet?!ammo.Bomb&&(!v.mission.escort||ammo.AAM<2):!ammo.Rockets&&!ammo.TOW
  const retreat=!reload&&!jet&&evade(m,v)
  const escort=jet&&v.mission.escort&&m.vehicles.find(b=>b.type==='gunship'&&b.model===v.model&&b.hp&&b.z>5)
  const patrol=m.flags[v.mission.patrol]
  const attack=jet&&!v.mission.escort&&ammo.Bomb&&!reload&&acquire(m,a,false,700,patrol)
  const b=!reload&&!retreat&&(attack||(jet&&acquire(m,a,true,770,escort))||
    (!escort&&(!jet||ammo.Bomb)&&acquire(m,a,false,700,!jet&&patrol)))
  const goal=reload||retreat?v.base:b||escort||patrol
  const d=dist(v,goal)
  let yaw=bearing(v,goal)
  if(jet&&d<125&&!reload)yaw=v.yaw
  const r=clamp(angle(yaw-v.yaw)*2,-1,1)
  let fire=false
  if(b){
    a.mount=jet?b.air?ammo.AAM?1:0:2:0
    const lined=aimAt(m,a,b,jet?850:210,jet?0:3.2,100)
    if(jet&&!b.air&&v.carryBomb){
      // Lead by the flight time of a level drop, then wait for the
      // aircraft's actual velocity vector to cross the release window.
      const fall=Math.sqrt(Math.max(0,eye(a)-altitude(b)-1.35)/5)
      const dx=b.x+Math.sin(b.yaw)*b.speed*fall-v.x
      const dy=b.y+Math.cos(b.yaw)*b.speed*fall-v.y
      const heading=Math.atan2(dx,dy)
      const miss=Math.hypot(dx-Math.sin(v.yaw)*v.speed*fall,dy-Math.cos(v.yaw)*v.speed*fall)
      fire=v.speed>34&&miss<13
      if(d>125)return {r:clamp(angle(heading-v.yaw)*3,-1,1),f:.95,alt:105,fire,flare:v.threat>m.t}
    }else fire=lined&&(jet?b.air||d<16:d<440&&d>45)
  }else{a.yaw=v.yaw;a.pitch=0}
  if(escort&&!reload)m.tactics.escortTicks++
  const stable=!jet&&b&&d>=185&&d<315&&v.seats[1]?.human
  const alt=reload&&d<270?14:jet?105:retreat?24:b?52:26
  return {r:stable?0:r,f:jet?.95:stable?0:!reload&&!retreat&&d<245?-.18:.84,alt,fire,flare:v.threat>m.t}
}
function steer(m,v){
  const goal=v.goal||m.flags.find(p=>p.id===v.route)
  const side=v.model?-1:1
  const offset=v.mission.offset
  let point={x:goal.x+side*offset*.53,y:goal.y+offset}
  if((v.x-v.base.x)*side<420&&goal.id===v.route){
    point={x:v.base.x+side*440,y:(v.mission.approach??goal.y*.78)+offset}
  }
  if(v.mission.approach&&goal.id===v.route&&(v.x-v.base.x)*side>=420&&Math.abs(v.x-goal.x)>190){
    point={x:goal.x-side*165,y:v.mission.approach+offset*.8}
  }
  if(v.flank&&!v.flank.arrived){
    if(dist(v,v.flank)<20){v.flank.arrived=true;m.tactics.arrivals++}
    else point=v.flank
  }
  if(v.detour?.until>m.t)point=v.detour
  point=m.field.routeAround?.(v,point)??point
  let delta=angle(bearing(v,point)-v.yaw)
  for(const other of m.vehicles){
    if(!other.hp||other.air||other===v||Math.abs(other.x-v.x)>22)continue
    const d=dist(v,other)
    if(d>22)continue
    const rel=angle(bearing(v,other)-v.yaw)
    if(Math.abs(rel)<.7)delta+=(Math.abs(rel)<1e-5?side:rel>0?-1:1)*(1-d/24)*1.6
  }
  const turn=clamp(delta*2,-1,1)
  if(v.stuck>1){
    v.reverse=m.t+1.7;v.stuck=0
    if(v.lastReverse>m.t-9){
      v.detour={x:v.x-side*14,y:v.y+(v.number%2?45:-45),until:m.t+7}
      m.tactics.detours++
    }
    v.lastReverse=m.t
  }
  if(v.reverse>m.t)return {r:side*(v.number%2?.8:-.8),f:-.75}
  if(v.hp<100&&v.seats[1]?.input.repair||dist(v,point)<10)return {}
  return {r:turn,f:Math.abs(delta)>1.1?0:m.t<60?.72:1}
}
export function crewThink(m,a){
  const v=a.v
  if(!v||m.t<v.departAt)return {}
  if(v.air&&!a.seat)return pilot(m,a,v)
  if(v.crewKit&&a.seat){
    const b=acquire(m,a,true,540)
    if(v.hp<20||!b&&v.hp<65&&m.t>=v.repairAt&&m.t-v.hitAt>=4)return {repair:true}
    return {fire:b&&aimAt(m,a,b,710,9.81,100)}
  }
  const b=acquire(m,a,false,v.air?480:555)
  if(v.air){
    a.mount=1
    return {fire:b&&aimAt(m,a,b,170)}
  }
  a.mount=0
  const drive=tacticalDrive(m,v,b)??steer(m,v)
  if(b){
    drive.fire=aimAt(m,a,b,510,9.81,150)
    if(Math.cos(bearing(b,a)-b.yaw)<.65&&drive.fire)m.tactics.sideTicks++
  }
  else{a.yaw=v.yaw;a.pitch=0;a.target=null}
  return drive
}
