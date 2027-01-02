import {dist,rules} from './config.js'
import {kill} from './rules.js'
import {walk} from './terrain.js'
import {act,effects} from './combat.js'
import {descend} from './flight.js'
import {drive} from './vehicles.js'
import {think} from './bots.js'

// Keep the order deterministic. Each actor moves and fires before the
// next actor thinks. Vehicles, projectiles and flag counts follow all actors.
export function roundStep(m,dt,input,policy){
  if(m.winner!=null)return
  m.t+=dt
  const order=m.command
  if(order){
    if(order.until<=m.t||order.helper&&(!order.helper.hp||m.me.dead))m.command=null
    else if(order.helper&&!order.fixed||order.code==='rally'){order.x=m.me.x;order.y=m.me.y}
  }
  policy.prepare(m)
  m.attackers=0
  for(const a of m.units)if(a.hp&&a.target===m.me)m.attackers++
  for(const a of m.units){
    if(a.down&&(a.down<=m.t||!a.human&&policy.giveUp?.(m,a)))kill(m,a,a.killer)
    if(a.dead&&!a.human&&m.t>=a.dead)policy.respawn(m,a)
    if(!a.hp){
      if(a.drop)descend(a,{},dt)
      continue
    }
    if(a.human)a.input=input
    else if(a.think<=m.t){
      a.think=policy.nextThink(m,a)
      a.input=policy.think?.(m,a)??think(m,a)
    }
    if(policy.outside){
      a.outside=policy.outside(a)?a.outside+dt:0
      if(a.outside>=policy.grace){kill(m,a);continue}
    }
    if(a.drop){descend(a,a.input,dt);continue}
    const x=a.x,y=a.y
    if(!a.v&&!a.climbing)walk(a,a.input,dt,m.field?.slide?m.field:undefined)
    m.field?.enter?.(a,dt)
    if(!a.hp)continue
    act(m,a,a.input,dt)
    if(policy.footstep&&m.fx&&(!a.z||m.field?.support&&!a.vz)&&!(a.stepAt>m.t)&&dist(a,m.me)<30&&Math.hypot(a.x-x,a.y-y)>dt*.5){
      a.stepAt=m.t+(a.prone||a.low?.56:a.input.run?.28:.4)
      policy.footstep(m,a)
    }
  }
  for(const v of policy.driveOrder?.(m)??m.vehicles)drive(m,v,v.seats[0]?.input,dt)
  effects(m,dt)
  policy.control(m,dt)
}

export function canGiveUp(m,a,wait,radius){
  return a.down-m.t<=rules.down-wait&&
    !m.units.some(b=>b.team===a.team&&b.hp&&b.role===0&&dist(a,b)<radius)
}
