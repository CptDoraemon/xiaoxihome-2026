import {lossCamera,wreckDuration} from './wreck-motion.js'
import {angle,clamp,dist} from './config.js'
import {ground,altitude} from './elevation.js'
import {eye} from './ballistics.js'

// A four-second circular buffer, sampled on the simulation clock. Record only
// poses used by rendering. Never rewind the live match or re-run Bot decisions.
const count=49
const pose=['x','y','z','yaw','pitch','roll','speed','strafe','travel']
function frame(m){
  const units=m.units.map(a=>({name:a.name,team:a.team,i:a.i,human:a.human,input:{}}))
  const vehicles=m.vehicles.map(v=>({id:v.id,type:v.type,air:v.air,ropeAt:v.ropeAt,seats:Array(v.seats.length),ammo:{},
    mounts:v.type==='tank'?[[{fired:null}]]:null}))
  return {t:0,team:m.team,units,vehicles,ids:new Map(units.map((a,i)=>[a,i])),
    flags:m.flags.map(p=>({...p,targets:p.targets?.map(q=>({...q,operator:null}))})),shots:[],items:[],traces:[]}
}
function position(b,a){
  b.x=a.x;b.y=a.y;b.z=a.z;b.yaw=a.yaw;b.pitch=a.pitch;b.hp=a.hp
}
function copy(out,m,ids){
  out.t=m.t
  if(m.field?.passage)out.passage={open:!!m.field.passage.plug.gone,seals:m.field.passage.seals}
  else if(m.passage)out.passage=m.passage
  const salvo=m.field?.barrage?.salvo
  out.salvo=salvo?{...salvo,hit:null,targets:salvo.targets.slice()}:m.salvo
  // Save only mutable panel state. Replaying an earlier shot must not
  // reveal an opening created later or mutate the live collision boxes.
  if(m.field?.panels||m.field?.structures){
    const panels=m.field.panels??[]
    out.field??={panels:panels.map(o=>({...o})),support:m.field.support,floor:m.field.floor}
    // Impact history is replaced, never mutated, when a blast is stamped.
    if(m.field.scars)out.field.scars=m.field.scars
    if(m.field.assaultRoutes){
      out.field.assaultRoutes??=m.field.assaultRoutes.map(({x,y,z,yaw,pane,exit})=>({x,y,z,yaw,pane,exit}))
      m.field.assaultRoutes.forEach((r,i)=>out.field.assaultRoutes[i].built=r.built)
    }
    if(m.field.structures){
      out.field.structures??=m.field.structures.map(o=>({...o}))
      for(const [i,o] of m.field.structures.entries()){
        const {gone,hits,crackedAt,brokenAt,skin}=o
        Object.assign(out.field.structures[i],{gone,hits,crackedAt,brokenAt,skin})
      }
    }
    if(m.field.props){
      out.field.props??=m.field.props.map(()=>({}))
      for(const [i,{stage,hits,point,changed}] of m.field.props.entries())
        Object.assign(out.field.props[i],{stage,hits,point,changed})
    }
    for(let i=0;i<panels.length;i++){
      const {open,gone,hits,top,z,h,material,openedAt,brokenAt}=panels[i]
      const panel=out.field.panels[i]
      Object.assign(panel,{open,gone,hits,top,z,h,material,openedAt,brokenAt})
      if(panel.kind==='platform'){
        panel.motion=panels[i].motion;panel.obstructed=panels[i].obstructed;panel.arrivedAt=panels[i].arrivedAt
      }
    }
  }
  const unit=a=>out.units[ids.get(a)]
  for(let i=0;i<m.units.length;i++){
    const a=m.units[i],b=out.units[i]
    position(b,a)
    b.climbing=a.climbing?{...a.climbing}:null;b.erecting=a.erecting
    b.rappel=a.rappel;b.brace=a.brace
    b.cabinYaw=a.cabinYaw;b.cabinPitch=a.cabinPitch;b.cabinRoll=a.cabinRoll
    b.cabinSide=a.cabinSide;b.rollout=a.rollout
    b.dead=a.dead;b.down=a.down;b.prone=a.prone;b.low=a.low;b.swim=a.swim;b.hit=a.hit
    b.fired=a.fired;b.firedWeapon=a.firedWeapon;b.firedSlot=a.firedSlot
    b.role=a.role;b.slot=a.slot;b.mount=a.mount;b.seat=a.seat;b.reload=a.reload;b.lean=a.lean
    b.ammo=a.ammo
    b.v=a.v?out.vehicles[a.v.id]:null
    b.input.f=a.input?.f;b.input.r=a.input?.r;b.input.run=a.input?.run
    b.drop=a.drop?{...a.drop}:null
  }
  for(let i=0;i<m.vehicles.length;i++){
    const v=m.vehicles[i],b=out.vehicles[i]
    position(b,v)
    b.roll=v.roll;b.speed=v.speed;b.strafe=v.strafe;b.travel=v.travel
    if(v.armorScars)b.armorScars=v.armorScars
    if(v.coverGunner){
      const {yaw,pitch,fired,firedWeapon}=v.coverGunner
      b.coverGunner={yaw,pitch,fired,firedWeapon}
    }
    b.destroyedAt=v.destroyedAt
    if(v.automatic){
      const {yaw,pitch,fired,firedWeapon}=v.automatic
      b.automatic={yaw,pitch,fired,firedWeapon}
    }
    b.model=v.model;b.throttle=v.throttle;b.climb=v.climb;b.chaseRoll=v.chaseRoll
    b.vent=v.vent;b.ciwsHeat=v.ciwsHeat
    b.decoy=v.decoy?{...v.decoy}:null
    b.ride=v.ride?{...v.ride}:null
    if(b.mounts)b.mounts[0][0].fired=v.mounts?.[0]?.[0]?.fired
    Object.assign(b.ammo,v.ammo)
    for(let j=0;j<v.seats.length;j++)b.seats[j]=unit(v.seats[j])||null
  }
  for(let i=0;i<m.flags.length;i++){
    out.flags[i].owner=m.flags[i].owner
    if(m.rush||m.flags[i].targets)for(const [j,q] of m.flags[i].targets.entries()){
      const {armedAt,detonate,destroyed,elapsed,owner}=q
      Object.assign(out.flags[i].targets[j],{armedAt,detonate,destroyed,elapsed,owner})
    }
    out.flags[i].securedAt=m.flags[i].securedAt
  }
  out.me=unit(m.me)
  out.traces=m.traces?.map(s=>({...s,source:unit(s.source)}))||[]
  out.shots=m.shots.map(s=>({...s,a:unit(s.a)}))
  out.items=m.items.map(s=>({...s,a:unit(s.a)}))
}
export function recorder(m){
  const ids=new Map(m.units.map((a,i)=>[a,i])),ring=[]
  // Keep the pre-hit ring intact. Only a vehicle loss needs post-hit
  // samples, limited to the short third-person sequence.
  const tail=[]
  let next=0,n=0,last=-1,finished=false,killer,view,loss
  function record(){
    if(finished&&m.me.hp)reset()
    if(finished){
      if(!loss||m.t>=loss.time+wreckDuration(loss)||m.t-last<1/12-1e-7)return
      const dst=frame(m)
      copy(dst,m,ids)
      dst.blasts=m.fx.events.filter(e=>e.kind==='blast')
      tail.push(dst);last=m.t
      return
    }
    if(m.me.hp&&m.t-last<1/12-1e-7)return
    const dst=ring[next]??=frame(m)
    copy(dst,m,ids)
    next=(next+1)%count;n=Math.min(n+1,count);last=m.t
    if(!m.me.hp){
      finished=true;killer=ids.get(m.me.killer)
      loss=m.me.loss
      if(loss)dst.blasts=m.fx.events.filter(e=>e.kind==='blast')
    }
  }
  const at=i=>i>=n?tail[i-n]:ring[(next+count-n+i)%count]
  function duration(){return finished&&n+tail.length>1?last-at(0).t:0}
  function reset(){tail.length=0;loss=null;next=n=0;last=-1;finished=false;killer=null}
  function sample(time){
    const durationSeconds=duration()
    if(!durationSeconds)return
    const t=at(0).t+clamp(time,0,durationSeconds)
    let i=0
    while(i+2<n+tail.length&&at(i+1).t<t)i++
    const a=at(i),b=at(i+1),f=clamp((t-a.t)/Math.max(.00001,b.t-a.t),0,1)
    const src=loss&&a.t<loss.time&&b.t>=loss.time?(t<loss.time?a:b):f<.5?a:b
    view??=frame(m)
    copy(view,src,src.ids);view.t=t
    for(const group of ['units','vehicles'])for(let j=0;j<view[group].length;j++){
      const u=a[group][j],v=b[group][j],w=view[group][j]
      if(!u.hp||!v.hp||dist(u,v)>16)continue
      for(const prop of pose)if(Number.isFinite(u[prop])&&Number.isFinite(v[prop]))
        w[prop]=u[prop]+(prop==='yaw'?angle(v[prop]-u[prop]):v[prop]-u[prop])*f
    }
    const victim=view.me,source=view.units[killer]
    const target=source&&source!==victim?source:victim
    view.lossFx=victim.loss=null
    if(loss&&t>=loss.time){
      victim.loss=loss
      const camera=lossCamera(view)
      if(camera){
        view.lossFx={wrecks:[loss],events:src.blasts??[]}
        return {match:view,name:target.name,team:target.team,range:Math.round(dist(victim,target)),
          camera:{...camera,replay:true}}
      }
    }
    const actor=target.v||target
    const yaw=target===victim?target.yaw+Math.PI*.6:Math.atan2(victim.x-actor.x,victim.y-actor.y)
    const back=target.v?target.v.air?14:8:2.75
    const x=actor.x-Math.sin(yaw)*back+Math.cos(yaw)*.72
    const y=actor.y-Math.cos(yaw)*back-Math.sin(yaw)*.72
    const z=Math.max(ground(x,y)+.7,eye(target)+(target.v?2.15:.73))
    const d=Math.max(.5,Math.hypot(victim.x-x,victim.y-y))
    return {match:view,name:target.name,team:target.team,range:Math.round(dist(victim,target)),
      camera:{x,y,z,yaw:Math.atan2(victim.x-x,victim.y-y),pitch:Math.atan2(altitude(victim)+.98-z,d),fov:62,roll:0,replay:true}}
  }
  return {record,duration,sample,reset}
}

export function photoCamera(camera){
  return {x:camera.position.x,y:-camera.position.z,z:camera.position.y,yaw:-camera.rotation.y,
    pitch:camera.rotation.x,roll:camera.rotation.z,fov:clamp(camera.fov,15,110)}
}
export function flyCamera(c,keys,dt){
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  const step=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?62:12)
  const f=axis('KeyW','KeyS')*step,r=axis('KeyD','KeyA')*step
  c.yaw+=axis('ArrowRight','ArrowLeft')*dt
  c.pitch=clamp(c.pitch+axis('ArrowUp','ArrowDown')*dt,-1.54,1.54)
  c.x+=Math.sin(c.yaw)*f*Math.cos(c.pitch)+Math.cos(c.yaw)*r
  c.y+=Math.cos(c.yaw)*f*Math.cos(c.pitch)-Math.sin(c.yaw)*r
  c.z=clamp(c.z+Math.sin(c.pitch)*f+axis('Space','ControlLeft')*step,ground(c.x,c.y)+.24,950)
  c.roll+=axis('KeyG','KeyH')*dt
}
