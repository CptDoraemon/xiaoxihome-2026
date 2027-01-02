import {altitude} from './elevation.js'
import {dist} from './config.js'
import {advanceOnFoot} from './navigation.js'

// Map routes describe walkable approach and exit points on either side
// of an elevator. The ordinary Bot combat and reload decisions still run.
export function liftPatrol(m,lift,routes){
  const {field}=m,normal=field.ai.plan,jobs=new Map(),used=new Set()
  const pad=lift.platform
  let next=0,release=0
  const live=a=>a.hp&&!a.human&&!a.dead&&!a.down&&!a.v&&!a.climbing
  const at=high=>pad.top===(high?lift.top:lift.bottom)
  const aboard=a=>lift.inside(a)&&Math.abs(altitude(a)-pad.top)<.18
  const move=(job,phase,seconds)=>{
    job.phase=phase;job.i=0;job.until=m.t+seconds
  }
  function exit(job,high){
    job.path=high?job.route.upperExit:job.route.lowerExit
    move(job,'exit',23)
  }
  function recruit(){
    for(const route of routes){
      if(!route.active()||m.t<route.next&&m.t>route.joinUntil)continue
      // The first survivor may reach the fork a few seconds before the
      // rest of their squad. Keep empty slots open for the same wave.
      const slots=new Set()
      for(const j of jobs.values())if(j.route===route)slots.add(j.slot)
      if(slots.size>=route.size)continue
      for(const a of m.units){
        if(!live(a)||used.has(a)||jobs.has(a)||!route.eligible(a))continue
        if(m.t>=route.next){
          route.next=m.t+route.interval
          route.joinUntil=m.t+3
        }
        let slot=0
        while(slots.has(slot))slot++
        slots.add(slot)
        const job={route,path:route.approach,slot}
        move(job,'approach',28)
        jobs.set(a,job);used.add(a)
        a.think=m.t
        if(slots.size===route.size)break
      }
    }
  }
  field.ai.plan=(game,a,p,order,input)=>{
    const job=jobs.get(a)
    if(!job||!live(a))return normal(game,a,p,order,input)
    const {route,phase,path}=job
    if(order&&phase==='approach'){jobs.delete(a);return normal(game,a,p,order,input)}
    if(phase==='ride'||phase==='wait'){
      if(!a.target)a.yaw=route.watch
      return
    }
    const goal=phase==='board'?route.spots[job.slot]:path[job.i]
    if(!goal)return
    if(dist(a,goal)<(goal.near??.67)){
      if(phase==='board')move(job,'ride',12)
      else if(++job.i===path.length){
        if(phase==='approach')move(job,'wait',11)
        else jobs.delete(a)
      }
      return
    }
    advanceOnFoot(m,a,input,goal,.48,!goal.nav)
  }
  function update(){
    if(m.t>=next){next=m.t+.4;recruit()}
    if(!jobs.size)return
    let waiting,inside,ready,loading=false
    for(const [a,j] of jobs){
      if(!live(a)){jobs.delete(a);continue}
      const from=j.route.fromHigh
      if(j.phase!=='exit'&&at(!from)&&aboard(a)){
        exit(j,!from);j.route.trips++;a.think=m.t
      }
      if(m.t>j.until||!j.route.active()&&j.phase!=='exit'){
        if(j.phase==='exit'||j.phase==='approach'&&!j.i){jobs.delete(a);continue}
        if(aboard(a)&&!at(true)&&!at(false))continue
        exit(j,altitude(a)>=(lift.top+lift.bottom)/2)
      }
      if(j.phase==='exit'){
        if(aboard(a))inside=true
        continue
      }
      if(j.phase==='ride'){
        if(!aboard(a)){exit(j,altitude(a)>=(lift.top+lift.bottom)/2);continue}
        ready??=a
      }
      if(j.phase==='board'){
        if(!at(from)&&!aboard(a))move(j,'wait',8)
        else loading=true
      }
      if(j.phase==='wait'&&lift.available(a)){
        if(!waiting||at(from))waiting=a
      }
    }
    if(inside||pad.motion||pad.obstructed)return
    if(ready){
      if(!loading||m.t>=release){
        lift.request(ready,!jobs.get(ready).route.fromHigh)
      }
      return
    }
    if(loading||!waiting)return
    const from=jobs.get(waiting).route.fromHigh
    if(!at(from)){lift.request(waiting,from);return}
    release=m.t+2.3
    for(const [a,j] of jobs)if(j.phase==='wait'&&j.route.fromHigh===from&&lift.available(a)){
      move(j,'board',4);a.think=m.t
    }
  }
  for(const r of routes){r.trips=0;r.next=r.joinUntil=0}
  return {update,jobs,routes}
}
