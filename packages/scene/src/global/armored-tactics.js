import {angle,bearing,dist} from './config.js'
import {blocked} from './terrain.js'
import {altitude,ground} from './elevation.js'

// Orders use flag reports, not enemy coordinates. Keep the reserve together
// and commit it only after continuous resistance, never on a single sighting.
export function dispatch(m){
  const f=m.field
  for(const p of m.flags){
    if(p.count.every(Boolean)){p.standoff??=m.t;p.lastContest=m.t}
    else if(m.t-p.lastContest>8)p.standoff=null
  }
  for(const team of [0,1]){
    const tanks=m.vehicles.filter(v=>v.model===team&&!v.air)
    const load=new Map()
    const assign=(v,p)=>{v.goal=p;load.set(p,(load.get(p)||0)+1)}
    const opening=v=>m.flags.find(p=>p.id===v.route)
    const reserve=tanks.filter(v=>v.hp&&v.mission.reserve&&!v.seats[0]?.human)
    const contested=m.flags.filter(p=>p.standoff!=null&&m.t-p.standoff>=30)
      .sort((a,b)=>a.standoff-b.standoff)[0]
    if(contested&&reserve.length>=2&&!tanks.some(v=>v.hp&&v.flank?.until>m.t)){
      const ready=reserve.filter(v=>v.hp>=45&&dist(v,contested)>contested.r)
        .sort((a,b)=>dist(a,contested)-dist(b,contested))
      if(ready.length>=2){
        for(const [i,v] of ready.slice(0,2).entries()){
          const offset=f.bypass[contested.i],sign=Math.sign(v.base.x-contested.x)
          v.flank={p:contested,until:m.t+55,x:contested.x+sign*(55+i*30),y:contested.y+offset}
        }
        m.tactics.flanks++
      }
    }
    for(const v of tanks){
      if(v.flank&&(v.flank.until<=m.t||!v.hp||v.flank.p.owner===team&&!v.flank.p.count[1-team]))v.flank=null
      if(v.flank)assign(v,v.flank.p)
    }
    for(const v of tanks)if(!v.flank){
      const lane=opening(v)
      let goal=lane
      if(m.t>80&&(v.mission.reserve||lane.owner===team&&!lane.count[1-team]||(load.get(lane)||0)>=7)){
        let best=Infinity
        for(const p of m.flags){
          const sent=load.get(p)||0
          if(sent>=7)continue
          const safe=p.owner===team&&!p.count[1-team]
          const score=dist(v,p)+sent*145-(p===v.goal?140:0)+(safe?1400:p.owner===team?-230:0)
          if(score<best){goal=p;best=score}
        }
      }
      assign(v,goal)
    }
  }
}

// Test a short, driveable path behind the hull. A candidate is useful only
// if the terrain or a solid wall hides the turret from the observed contact.
function shelter(m,v,threat){
  for(const turn of [0,.48,-.48,.92,-.92]){
    const yaw=v.yaw+(v.model?-turn:turn)
    for(let d=4;d<=36;d+=4){
      const x=v.x-Math.sin(yaw)*d,y=v.y-Math.cos(yaw)*d
      if(!m.field.clear(x,y,3))break
      if(d>=8&&blocked(threat,{x,y},[],threat.z,ground(x,y)+2.1,m.field))return {x,y}
    }
  }
}
export function tacticalDrive(m,v,b){
  const now=m.t,repair=v.hp<100&&v.seats[1]?.input.repair
  if(b)v.sighting={x:b.x,y:b.y,z:altitude(b)+2,until:now+5}
  if(v.sighting?.until<now)v.sighting=null
  if(!repair)v.requested=null
  else v.requested??=now
  if(repair&&(v.hp<20||now-v.requested>=2.4||v.task==='Repairing'))return {}
  const next=v.mounts[0][0].next
  const loading=next-now>1.4&&b&&dist(v,b)>110
  if((repair||loading)&&v.sighting&&!v.z){
    if(!(v.searchAt>now)){
      v.searchAt=now+3
      v.shelter=shelter(m,v,v.sighting)
      if(v.shelter)m.tactics.cover++
    }
    if(v.shelter){
      if(dist(v,v.shelter)<4)return {}
      const turn=angle(bearing(v,v.shelter)-v.yaw-Math.PI)
      return {f:Math.abs(turn)<1?-.72:0,r:Math.max(-1,Math.min(1,turn*2))}
    }
  }
  if(repair)return {}
  return null
}

// Incoming fire is inferred from actual visible muzzle flashes and bearings.
// A pilot breaks away from overlapping fire, then resumes its assigned lane.
export function evade(m,v){
  if(v.breakUntil>m.t)return true
  if(v.scanAt>m.t)return false
  v.scanAt=m.t+.38
  let guns=0
  for(const b of m.vehicles){
    const gun=b.seats[1]
    if(!b.hp||b.air||b.model===v.model||!gun||m.t-gun.fired>.55||dist(b,v)>540)continue
    if(Math.abs(angle(bearing(b,v)-gun.yaw))>.23||
        blocked(b,v,m.items,altitude(b)+3,altitude(v)+2,m.field))continue
    if(++guns>=2){
      // Reject a brief crossing burst. Sustained crossfire forces a break.
      v.exposedAt??=m.t
      if(m.t-v.exposedAt<.7)return false
      v.exposedAt=null
      v.breakUntil=m.t+3.5;m.tactics.breaks++
      return true
    }
  }
  v.exposedAt=null
  return false
}
