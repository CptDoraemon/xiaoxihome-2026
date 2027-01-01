import {dist,rules} from './src/global/config.js'
import {pendingPad} from './src/global/vehicles.js'

// Node-only observer. Do not consume the game RNG, issue orders or retain
// references in a trace. Per-step changes are stamped with simulation ticks.
// Keep historical JSON keys compatible with saved Wake Island reports.
// Red denotes ID 0 (Alliance) and blue ID 1 (Horde), independent of the viewer.
const seconds=n=>Math.round(n*100)/100
const sides=()=>[0,0]
export function observe(m,hz,log){
  const stats={
    first:null,blueAirfield:m.flags[3].owner===1?0:null,blueTakeoff:null,
    blueLaunchWait:{noBase:0,refresh:0,blocked:0,noPilot:0,launching:0},
    lifts:sides(),landings:sides(),aborts:sides(),crashes:sides(),launchCrashes:sides(),
    earlyCombatLosses:sides(),padBlocks:0,losses:{},flags:{}
  }
  const runs=m.flags.map(p=>{
    stats.flags[p.id]={firstEntry:[null,null],peak:sides(),reinforcements:sides(),changes:[]}
    return {owner:p.owner,red:0,blue:0}
  })
  const orders=m.orders.flat().map((s,i)=>({s,team:i>>3,id:i%8,p:null,since:0,arrived:false}))
  const planes=m.vehicles.filter(v=>v.air&&v.teamLock===1)
  const previous=m.vehicles.map(()=>({state:'',since:0}))
  let tick=0,lastPhase,phaseStart=0,lastGuard,lastRelief
  function emit(event,data){log?.({tick,event,...data})}
  m.vehicleEvent=(v,event,cause,attacker)=>{
    const team=v.model
    if(event==='lift')stats.lifts[team]++
    if(event==='landed')stats.landings[team]++
    if(event==='aborted')stats.aborts[team]++
    if(event==='blocked')stats.padBlocks++
    if(event==='departed'&&team===1&&stats.blueTakeoff===null)stats.blueTakeoff=seconds(m.t)
    if(event==='destroyed'){
      stats.losses[cause]=(stats.losses[cause]||0)+1
      if(v.air&&v.flight){
        const early=m.t-v.flight.start<=10
        if(cause==='sea-crash'){
          stats.crashes[team]++
          if(early)stats.launchCrashes[team]++
        }else if(early&&attacker)stats.earlyCombatLosses[team]++
      }
    }
    if(log)emit(event,{pad:v.id,base:v.base.id,type:v.type,team,driver:v.seats[0]?.name,
      cause,attacker:attacker?.name,x:Math.round(v.x),y:Math.round(v.y),z:Math.round(v.z)})
  }
  function phase(next){
    if(next===lastPhase)return
    if(lastPhase)stats.blueLaunchWait[lastPhase]+=m.t-phaseStart
    if(log)emit('airfield',{state:next})
    phaseStart=m.t;lastPhase=next
  }
  function sample(){
    for(const p of m.flags){
      const r=runs[p.i],record=stats.flags[p.id]
      if(r.red===p.count[0]&&r.blue===p.count[1]&&r.owner===p.owner)continue
      for(const team of [0,1]){
        if(p.count[team])record.firstEntry[team]??=seconds(m.t)
        record.peak[team]=Math.max(record.peak[team],p.count[team])
      }
      if(p.owner!==r.owner){
        record.changes.push([seconds(m.t),p.owner])
        if(p.owner===0)stats.first??=seconds(m.t)
        if(p.id==='D'&&p.owner===1)stats.blueAirfield??=seconds(m.t)
      }
      r.red=p.count[0];r.blue=p.count[1];r.owner=p.owner
      if(log)emit('flag',{flag:p.id,...r,progress:seconds(p.bar)})
    }
    for(const o of orders){
      const p=o.s.p
      if(o.p!==p){
        o.since=m.t;o.arrived=false;o.p=p
        if(log)emit('order',{team:o.team,squad:o.id,flag:p.id})
      }
      if(o.arrived||!p.count[o.team])continue
      for(const a of o.s.members){
        if(!a.hp||a.v?.air||a.v?.type==='boat'||dist(a,p)>p.r)continue
        o.arrived=true
        if(m.t>o.since)stats.flags[p.id].reinforcements[o.team]++
        if(log)emit('arrival',{team:o.team,squad:o.id,flag:p.id,travel:seconds(m.t-o.since)})
        break
      }
    }
    if(stats.blueTakeoff===null){
      phase(planes.some(v=>v.hp&&v.seats[0])?'launching':
        planes.some(v=>v.hp)?'noPilot':m.flags[3].owner!==1?'noBase':
        planes.some(v=>v.blocked)?'blocked':'refresh')
    }else if(lastPhase)phase(null)
    if(!log)return
    const duty=m.airfield
    if(duty?.guard!==lastGuard||duty?.relief!==lastRelief){
      const squad=s=>s?m.orders[1].indexOf(s):null
      emit('defense',{guard:squad(duty?.guard),relief:squad(duty?.relief),
        departed:duty?m.takeoffs[1]>duty.departures:false})
      lastGuard=duty?.guard;lastRelief=duty?.relief
    }
    for(const v of m.vehicles){
      const info=previous[v.id]
      const state=!v.hp?(!pendingPad(v)?'locked':v.blocked?'blocked':'refresh'):
        !v.seats[0]?'empty':v.stuck>=5?'stuck':v.home?'returning':'crewed'
      if(info.state!==state){
        emit('vehicle',{pad:v.id,state,previous:info.state,elapsed:seconds(m.t-info.since)})
        info.state=state;info.since=m.t
      }
    }
    if(tick%(hz*5)===0){
      emit('positions',{squads:orders.map(o=>o.s.members.map(a=>a.hp?
        [Math.round(a.x),Math.round(a.y),a.v?.id??null]:null)),tickets:m.tickets.map(seconds)})
    }
  }
  sample()
  return {
    beforeStep(){tick++},
    sample,
    finish(){
      if(lastPhase)phase(null)
      for(const k of Object.keys(stats.blueLaunchWait))stats.blueLaunchWait[k]=seconds(stats.blueLaunchWait[k])
      return {...stats,winner:m.winner,duration:seconds(m.t),tickets:m.tickets.map(seconds),
        takeoffs:[...m.takeoffs],deaths:[0,1].map(team=>m.units.reduce((n,a)=>n+(a.team===team?a.deaths:0),0))}
    }
  }
}

export function summarize(rounds){
  const mean=list=>list.length?seconds(list.reduce((n,b)=>n+b,0)/list.length):null
  function group(list){
    const wins=list.filter(r=>r.winner===0).length
    const durations=list.map(r=>r.duration)
    return {games:list.length,redWins:wins,blueWins:list.length-wins,avgSeconds:mean(durations),
      redWinPct:list.length?seconds(100*wins/list.length):null}
  }
  const sum=(key,team)=>rounds.reduce((n,r)=>n+r[key][team],0)
  const byTeam=[0,1].map(team=>{
    const lifts=sum('lifts',team),crashes=sum('launchCrashes',team)
    return {lifts,departures:sum('takeoffs',team),landings:sum('landings',team),
      launchCrashes:crashes,launchCrashPct:lifts?seconds(100*crashes/lifts):null,
      earlyCombatLosses:sum('earlyCombatLosses',team)}
  })
  return {...group(rounds),idleRed:group(rounds.filter(r=>!r.team)),idleBlue:group(rounds.filter(r=>r.team)),
    firstWithin300:rounds.filter(r=>r.first!==null&&r.first<=300).length,
    blueCapturedC:rounds.filter(r=>r.flags.C.changes.some(([,owner])=>owner===1)).length,
    fiveDeparturesEach:rounds.filter(r=>r.takeoffs.every(n=>n>=5)).length,
    timedOut:rounds.filter(r=>r.duration>=rules.time).length,byTeam}
}
