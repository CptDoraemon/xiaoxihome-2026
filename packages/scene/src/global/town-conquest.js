import {dist} from './config.js'
import {match,spawn,kill} from './rules.js'
import {roundStep,canGiveUp} from './round.js'
import {conquest,ticketWinner} from './conquest.js'
import {spawnPads} from './deployment.js'
import {squads,assignObjectives} from './squads.js'
import {gridNavigation} from './navigation.js'
import {supportAdvance} from './infantry-plan.js'
import {coveredRescues,aimSmoke} from './bot-cover.js'
import {equip} from './bots.js'
import {motorPool} from './motor-pool.js'
import {boxNormal} from './surfaces.js'
import {materialEffects} from './material-effects.js'
import {acousticPath} from './acoustics.js'
import {destruction} from './destruction.js'
import {urbanTactics} from './urban-tactics.js'

// Data-driven Conquest for rectangular ground objectives and two fixed HQs.
// Module state is immutable. Actor reserves, navigation and orders are per match.
export function townMatch({team=0,role=0,level=1,random=Math.random,ride},spec){
  const {floor,sites,bases,view,layout,homes,opening,vehicles,tickets,limit,bleed}=spec
  const m=match(team,role,false,level,random,{sites,tickets})
  const field=m.field=layout()
  const stats={deaths:0,respawns:0,early:0,changes:[],coveredRevives:0}
  const pads=spawnPads(m,field,{bases,floor,near:15,sight:50,teammates:true})
  const inside=(a,p)=>!a.v&&!a.down&&Math.abs(a.x-p.x)<=p.width/2&&Math.abs(a.y-p.y)<=p.length/2&&
    Math.abs(floor(a.x,a.y)+a.z-p.floor)<2
  function deploy(a,site){
    const p=pads.choose(site,a.team,a.i+a.deaths*3)
    if(!p)return false
    const respawned=!!a.dead
    if(respawned){stats.respawns++;m.tickets[a.team]=Math.max(0,m.tickets[a.team]-1)}
    a.aa=false
    spawn(m,a,p)
    field.urban?.reset(a)
    Object.assign(a,{yaw:bases[a.team].yaw,born:m.t,respawned,memory:null,stuckAt:null,stalled:0,divert:null})
    return true
  }
  function death(a){
    field.urban?.release(a)
    stats.deaths++
    if(a.respawned&&m.t-a.born<=5)stats.early++
    const s=m.orders[a.team][a.squad]
    s.losses=s.losses.filter(t=>t>m.t-12)
    s.losses.push(m.t)
    if(s.losses.length>=3){s.reroute=m.t+16;s.losses=[]}
  }
  const policy={inside,capture:24,cap:4,roundOff:1e-7,winner:ticketWinner,
    loss:(m,side,count)=>bleed[count],
    changed(m,p,old){
      p.since=m.t
      stats.changes.push({time:m.t,flag:p.id,old,owner:p.owner})
    }}
  function enter(a,dt){
    a.outside=spec.baseAt(a)===1-a.team?a.outside+dt:0
    if(a.outside>=spec.grace-1e-7)kill(m,a,null,'Enemy headquarters')
  }
  function surface(p,o){
    const type=o?.material??'stone'
    if(!o)return {...p,nx:0,ny:0,nz:1,type,mark:Math.abs(floor(p.x,p.y)-p.z)<.12}
    const {nx,ny,nz}=boxNormal(p,o)
    return {x:p.x+nx*.03,y:p.y+ny*.03,z:p.z+nz*.03,nx,ny,nz,type,mark:true,panel:o.breakable?o:undefined}
  }
  if(spec.damage){
    const targets=field.boxes.filter(o=>o.breakable)
    field.panels=targets.filter(o=>o.structure==null)
    const structures=targets.filter(o=>o.structure!=null)
    if(structures.length)field.structures=structures
    Object.assign(field,destruction(m,field,{targets,types:spec.damage}))
  }
  const surfaces=materialEffects({floor,ceiling:field.ceiling,support:field.support})
  Object.assign(field,pads,surfaces,{floor,view,bases,tickets,limit,inside,deploy,death,enter,stats,
    grace:spec.grace,boundaryWarning:'Leave enemy HQ',atBase:a=>spec.baseAt(a)===a.team,
    brief:()=>spec.brief,teamLabel:i=>bases[i].name,spawnSites:i=>[bases[i]],objectives:[...bases,...m.flags],
    markers:{distance:98,height:4.2,unit:48,medic:24,showAction:true},
    levelArrow:(a,p)=>{const h=floor(p.x,p.y)-floor(a.x,a.y)-(a.z||0);return Math.abs(h)<3?'':h>0?'↑':'↓'},
    surface,transmission:acousticPath(field,{floor}),traceAll:true,clipThrows:true,shieldBlast:true,
    ai:{vision:92,plan,reloadBelow:9,stanceSight:!!spec.sectors},nav:gridNavigation({...view,floor,clear:field.clear}),
    control:dt=>conquest(m,dt,policy),homes,center:spec.center,reportStat:()=>['Flag changes',stats.changes.length]})
  field.tactics=coveredRescues(m,{floor},stats)
  if(spec.sectors)field.urban=urbanTactics(m,spec.sectors,spec.damage)
  for(const p of m.flags){
    p.floor=floor(p.x,p.y);p.since=0
    p.pads=p.offsets.map(([x,y])=>({x:p.x+x,y:p.y+y}))
    for(const q of p.pads)if(!field.clear(q.x,q.y,.6))throw Error('Blocked pad '+p.id+' '+(q.x-p.x)+','+(q.y-p.y))
  }
  m.orders=squads(m,(team,i)=>({p:m.flags[opening[team][i]],losses:[]}))
  for(const a of m.units)deploy(a,bases[a.team])
  if(vehicles){
    field.motor=motorPool(m,{...vehicles,bases})
    field.boardAtSpawn(m.me,ride)
    field.motor.prepare()
  }
  return m
}

function strategy(m){
  for(const t of [0,1]){
    const home=m.flags[m.field.homes[t]],orders=m.orders[t]
    const outer=m.flags.filter(p=>p!==home&&p!==m.flags[m.field.homes[1-t]]&&p.i!==m.field.center)
    const enemyCenter=m.flags[m.field.center]?.owner===1-t
    const needsFlank=enemyCenter&&m.flags.filter(p=>p.owner===t).length<3
    let relief
    if(home.count[1-t]||home.owner!==t){
      let d=Infinity
      for(const a of m.units)if(a.hp&&a.team===t&&!a.v&&a.squad&&dist(a,home)<d){
        d=dist(a,home);relief=orders[a.squad]
      }
    }
    assignObjectives(m,t,{limit:3,duration:14,
      pinned:s=>s===orders[0]||s===relief?home:null,
      keep:s=>s.until>m.t&&s.p.owner===s.owner&&!(s.reroute>m.t),
      score(s,p,a,counts){
        const threat=p.count[1-t]>0
        // Keep an outer garrison when the other side holds the hub.
        // Otherwise the entire winning flank abandons its last flag.
        if(enemyCenter&&outer.includes(p)&&p.owner===t&&!counts[p.i])return 150-dist(a,p)*.5
        return (p.owner===t?threat?108:15:p.owner==null?102:95)
          +(needsFlank&&outer.includes(p)?49:0)-dist(a,p)*.27-counts[p.i]*21-(p===s.p&&s.reroute>m.t?85:0)
      }})
  }
}
function plan(m,a,flag,order,input){
  const field=m.field
  const task=field.urban?.plan(a,flag,order,input)
  if(task)return task
  if(a.v)return field.motor.plan(a,input)
  let goal=order||flag
  if(!order){
    const d=dist(a,flag)
    if(a.role===3&&!a.target&&flag.owner!==a.team&&d>17&&d<30&&!a.reload&&a.ammo[3].left&&
      a.next<=m.t&&!(flag.screen>m.t)&&aimSmoke(m,a,flag,field.floor)){
      flag.screen=m.t+10;equip(a,3);return {fire:true}
    }
    if(d<16||flag.owner===a.team){
      const pads=flag.pads
      const index=(a.i*3+a.deaths)%pads.length
      goal=pads[flag.paired&&a.team?index^1:index]
    }
  }
  return supportAdvance(m,a,goal,order,input)
}
const policy={
  prepare(m){
    const f=m.field
    if(!(f.next>m.t)){
      f.next=m.t+1
      f.motor?.prepare()
      if(m.t>=36)strategy(m)
    }
  },
  nextThink:m=>m.t+.132,
  giveUp:(m,a)=>canGiveUp(m,a,4,12),
  respawn(m,a){
    const f=m.field,goal=m.orders[a.team][a.squad].p
    if(f.motor?.reinforce(a))return
    const options=m.flags.filter(p=>p.owner===a.team&&!p.count[1-a.team])
    options.sort((a,b)=>dist(a,goal)-dist(b,goal))
    for(const p of options)if(f.deploy(a,p))return
    f.deploy(a,f.bases[a.team])
  },
  control:(m,dt)=>m.field.control(dt),
  footstep(m,a){
    const z=m.field.floor(a.x,a.y)+a.z
    m.fx.tool({x:a.x,y:a.y,z},m.t,'tile',a.human)
  }
}
export function townStep(m,dt,input={}){roundStep(m,dt,input,policy)}
