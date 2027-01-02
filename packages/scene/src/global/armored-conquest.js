import {match,spawn,leave} from './rules.js'
import {roundStep} from './round.js'
import {addVehicle,board,destroy} from './vehicles.js'
import {conquest,ticketWinner} from './conquest.js'
import {dist} from './config.js'
import {crewService,resetCrew} from './crew-service.js'
import {crewThink,orders} from './armored-plan.js'

export function seatsFor(pads){
  return pads.flatMap((p,index)=>p.jobs.map((job,seat)=>({
    id:index+'-'+seat,index,type:p.type,seat,route:p.route,label:p.label+' · '+job,
    brief:p.type==='tank'?seat?'HMG · Hold R to repair or put out fire · F1 drive':'WASD drive · LMB cannon · F2 gunner / repair':
      seat?'1 AP Autocannon · 2 TOW · Aim and hold your line':'W/S throttle · Arrow keys steer · X flares · Return to HQ to rearm'
  })))
}

function occupy(m,a){
  const {hull:v,station:i}=a
  if(!v.hp||v.seats[i])return false
  spawn(m,a,v)
  board(a,v,i)
  a.yaw=v.yaw
  return true
}
function assign(a,v,seat){
  a.hull=v;a.station=seat
}
function enlist(m,a,id){
  const option=m.field.choices.find(o=>o.id===id)
  if(!option)return false
  const v=m.vehicles.find(v=>v.model===a.team&&v.number===option.index)
  if(!v.hp)return false
  const b=v.seats[option.seat]
  if(b){
    leave(b);assign(b,a.hull,a.station)
    b.hp=0;b.dead=m.t
    occupy(m,b)
  }
  assign(a,v,option.seat)
  return occupy(m,a)
}
export function armoredMatch({team=0,level=1,random,ride,reverseOrder},spec){
  const {bases,pads,choices,sites,tickets,limit,bleed}=spec
  const m=match(team,0,false,level,random,{sites,tickets})
  m.tactics={flanks:0,arrivals:0,cover:0,breaks:0,escortTicks:0,sideTicks:0,detours:0}
  m.spots=new Map()
  m.takeoffs=[0,0];m.wrecks=[];m.vehicleLoss=[0,0]
  const home=i=>[bases[i]]
  const vehicle=(side,option)=>m.vehicles.find(v=>v.model===side&&v.number===option?.index)
  m.field={...spec.field,...crewService(m,bases),tickets,limit,choices,bases,objectives:[...bases,...m.flags],
    slide(v,r){
      spec.field.slide(v,r,m.t)
      if(!v.crewKit)return
      for(const b of m.vehicles){
        if(b===v||!b.hp||b.air||Math.abs(b.x-v.x)>=5.2||Math.abs(b.y-v.y)>=5.2||Math.abs(b.z-v.z)>3)continue
        const d=dist(v,b)
        if(d>=5.2||!d)continue
        v.x+=(v.x-b.x)*(5.2/d-1)
        v.y+=(v.y-b.y)*(5.2/d-1)
        spec.field.slide(v,r,m.t)
      }
    },
    routeGoal:(m,a,v)=>v?.goal??m.flags.find(p=>p.id===v?.route)??m.flags[v?.mission?.patrol??2],
    teamLabel:i=>bases[i].name,spawnSites:home,available:home,brief:()=>spec.brief,death(){},
    spot(v){
      if(v.seats)m.spots.set(v.id,{x:v.x,y:v.y,until:m.t+5})
    },
    reportStats(){
      const a=m.me
      return [['Vehicles destroyed',m.report.destroyed],['Air kills',a.airKills||0],['Crew assists',a.crewAssists||0],
        ['Captures',m.report.captures],['Time in zone',Math.round(a.inZone||0)+' s'],['Repaired',Math.floor(a.repaired||0)+' HP'],
        ['Fires put out',a.fires||0],...m.vehicleLoss.map((loss,i)=>[bases[i].name+' losses · vehicles / flags',loss+' / '+Math.round(tickets-m.tickets[i]-loss)])]
    },
    redeploymentOptions:()=>choices,
    previousSeat:()=>m.me.hull.number+'-'+m.me.station,
    seatReady(id){
      const v=vehicle(team,choices.find(o=>o.id===id))
      return v&&!v.hp?v.ready:0
    },
    seatInfo(side,o){
      const v=vehicle(side,o)
      if(!v)return ''
      const partner=v.seats[1-o.seat]
      const time=!v.hp?'Replacement in '+Math.max(0,Math.ceil(v.ready-m.t))+'s':
        v.departAt>m.t?'Launch in '+Math.ceil(v.departAt-m.t)+'s':Math.ceil(v.hp)+' HP'
      return [v.route?m.flags.find(p=>p.id===v.route).name:'Air support',time,
        v.seats.length>1?'Crew · '+(m.t&&partner&&!partner.human?partner.name:'Bot'):null].filter(Boolean).join('   /   ')
    },
    deploy:(a,site,id)=>enlist(m,a,id),
    selectPad(v){
      v.pad=[v.primaryPad,...v.backup].find(p=>!m.vehicles.some(b=>b.hp&&dist(p,b)<8))??v.primaryPad
    },
    scoring:{
      inside:(a,p)=>a.v?.type==='tank'&&a===a.v.seats.find(Boolean)&&dist(a.v,p)<=p.r,
      rewardInside:(a,p)=>a.v?.type==='tank'&&dist(a.v,p)<=p.r,
      reward:p=>p.owner==null?0:100,
      capture:[0,18,12,9],roundOff:1e-6,winner:ticketWinner,
      afterFlags(m,n){m.held=n},
      loss:(m,i,count)=>bleed[Math.max(0,count-m.held[i])]
    }
  }
  for(const base of bases){
    const s=base.team?-1:1
    const fleet=pads.map((p,i)=>{
      const v=addVehicle(m,base,p.type,s*p.x,p.y,{yaw:p.runway?0:s*Math.PI/2,route:p.route})
      Object.assign(v,{closed:true,number:i,primaryPad:v.pad,departAt:p.depart,respawn:p.respawn,
        serviceOnly:true,crewKit:!v.air,mission:p,backup:[-1,1].map(k=>({...v.pad,x:base.x-s*35,y:k*127}))})
      if(v.type==='jet'){
        v.weapons=[['Gatling','AAM','Bomb']]
        v.carryBomb=p.carryBomb
      }
      resetCrew(v)
      return v
    })
    const crew=m.units.filter(a=>a.team===base.team)
    const first=choices.find(o=>o.id===ride)??choices[0]
    const seats=base.team===team?[first,...choices.filter(o=>o!==first)]:choices
    seats.forEach((o,i)=>{assign(crew[i],fleet[o.index],o.seat);occupy(m,crew[i])})
  }
  // Live rounds draw the processing order independently of the player's
  // faction. Seeded scenarios keep a repeatable order unless specified.
  m.reverseOrder=reverseOrder??(random==null&&m.random()<.5)
  if(m.reverseOrder)m.units.reverse()
  // Hull separation is sequential. Alternate which paired hull gets to move
  // first without changing the canonical vehicle IDs or deployment list.
  m.pairedDrive=[m.vehicles,m.vehicles.slice(pads.length).concat(m.vehicles.slice(0,pads.length))]
  m.driveIndex=Number(m.reverseOrder)
  m.vehicleEvent=(v,event,cause,k)=>{
    if(event==='spawned'){resetCrew(v);v.zone=v.out=v.breakUntil=v.scanAt=v.searchAt=0
      v.exposedAt=null
      v.goal=v.flank=v.detour=v.sighting=v.shelter=v.requested=null
      return}
    if(event!=='destroyed')return
    const cost=v.air?4:3
    m.tickets[v.model]-=cost;m.vehicleLoss[v.model]+=cost
    m.wrecks.push({t:m.t,team:v.model,type:v.type,cause,weapon:k&&v.lastWeapon})
    for(const [i,a] of v.seats.entries())if(a)assign(a,v,i)
    if(k&&k.team!==v.model){
      if(v.air)k.airKills=(k.airKills||0)+1
      for(const b of k.v?.seats||[])if(b&&b!==k){
        b.score+=100;b.crewAssists=(b.crewAssists||0)+1
      }
    }
  }
  return m
}
const policy={
  driveOrder(m){m.driveIndex^=1;return m.pairedDrive[m.driveIndex]},
  prepare(m){
    if(!(m.nextPlan>m.t)){orders(m);m.nextPlan=m.t+8}
  },
  think:crewThink,nextThink:(m,a)=>m.t+(a.v.air?.12:.24)-.0001,respawn:occupy,
  control(m,dt){
    const {view,bases,scoring}=m.field
    for(const v of m.vehicles)if(v.hp){
      const distance=dist(v,bases[1-v.model])
      v.warning=distance<250
      const zone=distance<180
      const out=Math.abs(v.x-view.x)>(v.air?2400:1200)||Math.abs(v.y-view.y)>(v.air?1800:800)
      v.out=out?(v.out||0)+dt:0;v.zone=zone?(v.zone||0)+dt:0
      if(v.out>=10||v.zone>=5)destroy(m,v,null,'boundary')
    }
    for(const [id,mark] of m.spots)if(mark.until<=m.t)m.spots.delete(id)
    const a=m.me
    if(a.v&&!a.v.air&&m.flags.some(p=>dist(a.v,p)<p.r))a.inZone=(a.inZone||0)+dt
    conquest(m,dt,scoring)
  }
}
export function armoredStep(m,dt,input={}){
  roundStep(m,dt,input,policy)
}
