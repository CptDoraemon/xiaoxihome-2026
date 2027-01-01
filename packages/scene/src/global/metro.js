import {dist} from './config.js'
import {match} from './rules.js'
import {roundStep,canGiveUp} from './round.js'
import {spec} from './metro-data.js'
import {configure} from './metro-rules.js'
import {stationAI,strategy} from './metro-nav.js'
import {gridNavigation} from './navigation.js'
import {squads} from './squads.js'
import {tactics} from './metro-tactics.js'
import {X,floor} from './metro-layout.js'
import {plan,status,cameras,metroScale,levelArrow} from './metro-chart.js'
import {terrain} from './metro-art.js'
import {surface,impact,markings,indoorBlast} from './metro-effects.js'
import {roomMix,transmission} from './metro-audio.js'

export function create({team,role,aa,level,base,random}){
  return start(team,role,aa,level,base,random)
}
export function start(team=0,role=0,aa=false,level=1,base,random=Math.random,size=32){
  const m=match(team,role,false,level,random,{size})
  const field=configure(m,size)
  Object.assign(field,{plan,status,cameras,levelArrow,surface,impact,markings,indoorBlast,roomMix,
    transmission:(listener,source,step)=>transmission(field,listener,source,step),
    scale:metroScale,x:X,terrain:terrain(field,team),flank:size/4-2})
  field.view={x:X,y:0,halfWidth:spec.halfWidth,halfLength:spec.halfLength,scale:metroScale,miniScale:w=>w/108}
  field.spawnSites=i=>[field.bases[i]]
  field.teamLabel=i=>field.bases[i].name
  field.brief=()=>'Hold two flags. Use East Service to bypass B.'
  field.reportStat=()=>['B longest hold',Math.round(field.stats.longest)+' s']
  field.markers={distance:95,height:3.8,unit:46,medic:24,showAction:true}
  field.objectives=m.flags
  field.boundaryWarning='Leave enemy HQ'
  field.ai=stationAI
  field.traceAll=true
  field.clipThrows=true
  field.shieldBlast=true
  field.nav=gridNavigation({...field.view,clear:field.clear,floor})
  field.tactics=tactics(m)
  m.orders=squads(m)
  for(const a of m.units)field.deploy(a,field.bases[a.team])
  strategy(m)
  return m
}
function respawn(m,a){
  const field=m.metro,goal=m.orders[a.team][a.squad].p
  const options=m.flags.filter(p=>p.owner===a.team&&!p.count[1-a.team]&&p.i!==2-a.team*2)
  options.sort((a,b)=>dist(a,goal)-dist(b,goal))
  for(const p of options)if(field.deploy(a,p))return
  field.deploy(a,field.bases[a.team])
}
const policy={
  prepare(m){
    const field=m.field
    if(!(field.strategy>m.t)){strategy(m);field.strategy=m.t+2}
  },
  giveUp:(m,a)=>canGiveUp(m,a,m.field.squads.wait,12),
  nextThink:m=>m.t+.132,respawn,
  control:(m,dt)=>m.field.control(dt),
  footstep(m,a){
    const level=floor(a.x,a.y)-floor(m.me.x,m.me.y)
    const sound=a.x-X>28?'grate':Math.abs(a.y)>20&&Math.abs(a.y)<46?'stair':'tile'
    m.fx.tool({x:a.x,y:a.y,z:floor(a.x,a.y)},m.t,sound+(level>1.5?'Up':level< -1.5?'Down':''),a.human)
  }
}
export function step(m,dt,input={}){
  roundStep(m,dt,input,policy)
}
