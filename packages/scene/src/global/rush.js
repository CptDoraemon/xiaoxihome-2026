import {match,spawn,leave,kill} from './rules.js'
import {rules,dist} from './config.js'
import {objectives,demolition,drawTargets} from './rush-targets.js'
import {think} from './bots.js'
import {roundStep,canGiveUp} from './round.js'
import {squads} from './squads.js'
import {supportAdvance} from './infantry-plan.js'
import {rescueTarget} from './rescue.js'
import {rushTactics} from './rush-tactics.js'
import {altitude} from './elevation.js'

// Stages supply paired objectives, deployment groups and a movement boundary.
// No timers outside simulation time. Resolve objective changes before reinforcements.
export function rush({team=0,role=0,level=1,random,base},field,stages,options={}){
  const {intro=0,tickets=120,bonus=70,cap=150,seconds=300,extra=240,maxTime=360,
    waves=[8,10],briefing=0,attackClearance=0}=options
  if(!Number.isFinite(briefing)||briefing<0||briefing>intro)throw Error('Invalid Rush briefing window')
  if(!stages.length)throw Error('Rush requires at least one stage')
  const ids=new Set()
  for(const p of stages){
    if(!p.id||ids.has(p.id)||!p.name||![p.x,p.y,p.floor,p.w,p.d].every(Number.isFinite)||p.w<=0||p.d<=0)
      throw Error('Invalid Rush objective '+p.id)
    ids.add(p.id)
    if(!p.posts?.length)throw Error('Missing Rush Bot posts for '+p.id)
    for(const team of [0,1]){
      const group=p.sites?.[team]
      if(!group?.length||group.some(s=>s.team!==team||!s.pads?.length))
        throw Error('Missing Rush deployment pads for '+p.id+' team '+team)
    }
  }
  const m=match(team,role,false,level,random,{tickets,sites:stages.map(p=>({...p,targets:objectives(p),owner:1,r:p.w/2}))})
  m.field=field
  const r=m.rush={index:0,time:seconds,until:intro,progress:0,secured:0,overtime:false}
  const tactics=rushTactics(m)
  field.rushStats=tactics.stats
  if(options.squadRadio)field.squadRadio={issue:tactics.issue,smokeRange:tactics.smokeRange}
  const charges=demolition(m,options)
  field.rushTarget=charges.nearby
  if(field.terrain){
    const draw=field.terrain.draw
    field.terrain={...field.terrain,draw(g,state,camera,culling,visible,time){
      draw?.(g,state,camera,culling,visible,time)
      drawTargets(g,state,time)
    }}
  }
  m.orders=squads(m)
  const current=()=>m.flags[r.index]
  function inside(a,p){
    return p===current()&&!a.v&&!a.drop&&Math.abs(a.x-p.x)<=p.w/2&&Math.abs(a.y-p.y)<=p.d/2&&
      Math.abs(altitude(a)-p.floor)<2
  }
  const sites=side=>current().sites[side]
  function available(side){
    return !side&&(r.overtime||!m.tickets[0])?[]:sites(side)
  }
  function position(a,site){
    const clearance=!a.team&&a.dead?attackClearance:0
    const limit=Math.max(16,clearance)
    let best=-Infinity,point,chosen
    function consider(group){
      const pads=group.pads
      for(let i=0;i<pads.length;i++){
        const p=pads[(a.i+a.deaths+i)%pads.length]
        let score=limit
        for(const b of m.units)if(b!==a&&b.hp){
          const d=dist(b,p)
          if(d<1){score=-1;break}
          if(a.team!==b.team&&d<score)score=d
        }
        if(score>best){best=score;point=p;chosen=group}
        if(best===limit)break
      }
    }
    consider(site)
    // Survivors can still hold the previous defensive line. Prefer the
    // selected flank, then its neighbour, then the closest cleared sector.
    if(clearance&&best<clearance){
      for(let i=r.index;i>=0&&best<clearance;i--){
        for(const group of m.flags[i].sites[0])if(group!==site)consider(group)
      }
      if(a.human&&chosen!==site)field.notice={source:'RUSH',text:'Front contested · Deployed at '+
        chosen.name,until:m.t+4}
    }
    return {...point,yaw:a.team?Math.PI:0}
  }
  function deploy(a,site){
    if(!available(a.team).includes(site)||a.dead>m.t+1e-7)return false
    leave(a)
    a.aa=false;a.rushSite=null
    spawn(m,a,position(a,site))
    a.stuckAt=a.memory=a.overboard=null
    return true
  }
  function group(a){
    const list=sites(a.team)
    const preferred=field.assignSite?.(a,current(),list)
    if(preferred&&list.includes(preferred))return preferred
    return list[(a.i+a.deaths)%list.length]
  }
  function orders(){
    field.objectives=[current()]
    tactics.prepare(current())
    // Hold approaches on the same side as the device, not the sector centre.
    for(const q of current().targets){
      q.guards=[...current().posts].sort((a,b)=>dist(a,q)-dist(b,q)).slice(0,4)
    }
    for(const team of m.orders)for(const s of team)s.p=current()
  }
  function death(a){
    if(!a.team){
      m.tickets[0]=Math.max(0,m.tickets[0]-1)
      if(!m.tickets[0]&&m.winner==null)m.winner=1
    }
    const wave=waves[a.team]
    a.dead=Math.ceil((m.t+rules.respawn)/wave)*wave
    if(a.team)a.rushSite=group(a)
  }
  function capture(p){
    p.owner=0;p.bar=-1;p.securedAt=m.t;r.secured++
    if(!m.team&&inside(m.me,p)&&m.me.hp&&m.report)m.report.captures++
    field.captured?.(p)
    if(m.command?.sector===p)m.command=null
    if(r.secured===m.flags.length){m.winner=0;return}
    // The next sector may have its own reserve. Only apply it after the capture.
    const next=m.flags[r.index+1]
    m.tickets[0]=Math.min(next.reserveCap??cap,m.tickets[0]+(next.reinforcements??bonus))
    Object.assign(r,{index:r.index+1,until:m.t,time:Math.min(maxTime,r.time+extra),
      progress:0,overtime:false})
    // A sector change only advances orders and deployment choices. Keep the
    // live world, wounded soldiers, projectiles and in-progress actions intact.
    orders()
    field.history?.log(p.name+' secured',p,'capture')
    for(const a of m.units)if(a.team&&a.dead){
      a.rushSite=group(a)
      Object.assign(a,position(a,a.rushSite),{z:0,vz:0})
    }
    field.notice={source:'RUSH',text:p.name+' secured · '+(m.team?'Defend ':'Take ')+current().name,until:m.t+4,
      ...field.captureNotice?.(p,current())}
  }
  function control(dt){
    if(!m.tickets[0]){m.winner=1;return}
    const p=current(),n=p.count
    n[0]=n[1]=0
    for(const a of m.units)if(a.hp&&inside(a,p))n[a.team]++
    const complete=charges.update(dt)
    if(m.command?.q?.destroyed)m.command=null
    p.bar=1-2*r.progress
    r.time=Math.max(0,r.time-dt)
    if(complete)capture(p)
    else if(r.time<1e-7){
      r.overtime=p.targets.some(q=>q.armedAt!=null)
      if(!r.overtime)m.winner=1
    }
  }
  const ai={vision:85,stanceSight:true,plan(m,a,p,order,input){
    const near=charges.nearby(a)
    if(near&&tactics.operator(a,near)&&(!near.operator||near.operator===a))return {use:true,crouch:true}
    const lane=p.via?.length?(a.i+a.deaths)%p.via.length:0
    const via=field.approach?field.approach(a,p,lane):!a.team&&a.y<p.via?.[lane]?.y-1?p.via[lane]:null
    const {goal,action}=order&&!order.sector?{goal:order}:tactics.plan(a,p,via,input,order)
    return action??(goal?supportAdvance(m,a,goal,order,input):undefined)
  }}
  // When landing positions have settled, plan the first orders over the
  // remaining countdown. No movement, weapon action or ticket time is advanced.
  let planned=0
  function brief(){
    const n=m.units.length
    const due=Math.min(n,Math.floor((1-(intro-m.t)/briefing)*n+1e-6))
    while(planned<due){
      const a=m.units[planned++]
      if(a.human||!a.hp||a.think>m.t)continue
      a.input=think(m,a)
      if(a.target){
        a.react+=intro-m.t
        if(a.target===m.me)m.attackers++
      }
      // Both teams start together, with subsequent decisions distributed
      // across one think interval rather than synchronized on a single tick.
      a.think=intro+.14*(1+a.i%8)/8
    }
  }
  const policy={prepare(){},footstep:field.footstep,control:(m,dt)=>control(dt),nextThink:m=>m.t+.14,
    respawn:(m,a)=>deploy(a,a.rushSite??group(a)),giveUp:(m,a)=>canGiveUp(m,a,5,12)}
  Object.assign(field,{inside,available,spawnSites:sites,deploy,death,ai,startTickets:tickets,tickets:cap,limit:maxTime,
    enter:a=>field.constrain?.(a,current()),traceAll:true,clipThrows:true,shieldBlast:true,
    tactics:{rescue(a){
      if(a.role===0){
        const patient=rescueTarget(m,a)
        if(patient)return {ready:true,patient}
      }
    },...field.tactics},
    teamLabel:i=>i?'Defend':'Attack',reportStat:()=>['Sectors secured',r.secured+' / '+m.flags.length],
    advance(dt,input){
      if(m.winner!=null)return
      if(!m.tickets[0]){
        m.winner=1
        field.history?.log('Attackers out of tickets',current(),'end')
        return
      }
      const staging=m.t+1e-7<r.until
      if(staging){
        m.t+=dt
        for(const a of m.units)if(a.down&&a.down<=m.t)kill(m,a,a.killer)
        field.insert?.(m)
        if(briefing&&m.t>=intro-briefing)brief()
      }else roundStep(m,dt,input,policy)
      field.afterStep?.(m,dt,staging,input)
      if(m.winner!=null)field.history?.log(!m.winner?current().name+' secured':
        m.tickets[0]?'Defenders held the line':'Attackers out of tickets',current(),'end')
    }})
  orders()
  if(briefing)m.attackers=0
  for(const a of m.units)deploy(a,a.human&&sites(a.team).find(p=>p.id===base?.id)||group(a))
  return m
}

export function step(m,dt,input={}){
  m.field.advance(dt,input)
}
