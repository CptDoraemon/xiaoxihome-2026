import {dist,rules} from './config.js'
import {match,kill} from './rules.js'
import {act,effects} from './combat.js'
import {walk} from './terrain.js'
import {configure} from './metro-rules.js'
import {navigation,infantry,strategy} from './metro-nav.js'
import {tactics} from './metro-tactics.js'
import {X,floor} from './metro-layout.js'
import {plan,status,cameras,metroScale,levelArrow} from './metro-chart.js'
import {terrain} from './metro-art.js'
import {surface,impact,markings,indoorBlast} from './metro-effects.js'
import {roomMix,transmission} from './metro-audio.js'

export function start(team=0,role=0,aa=false,level=1,base,random=Math.random,size=32){
  const m=match(team,role,false,level,random)
  m.units=m.units.filter(a=>a.i<size)
  const field=configure(m,size)
  Object.assign(field,{plan,status,cameras,levelArrow,surface,impact,markings,indoorBlast,roomMix,
    transmission:(listener,source,step)=>transmission(field,listener,source,step),
    scale:metroScale,x:X,terrain:terrain(field,team),flank:size/4-2})
  field.nav=navigation(field)
  field.tactics=tactics(m)
  m.orders=[0,1].map(()=>Array.from({length:size/4},()=>({})))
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
export function step(m,dt,input={}){
  if(m.winner!=null)return
  m.t+=dt
  const field=m.metro
  if(m.command){
    const o=m.command
    if(o.until<=m.t||o.helper&&(!o.helper.hp||m.me.dead))m.command=null
    else if(o.helper||o.code==='rally'){o.x=m.me.x;o.y=m.me.y}
  }
  if(!(field.strategy>m.t)){strategy(m);field.strategy=m.t+2}
  m.attackers=0
  for(const a of m.units)if(a.hp&&a.target===m.me)m.attackers++
  for(const a of m.units){
    // Like a human holding Space, bots can give up when no medic is near.
    if(a.down&&(a.down<=m.t||!a.human&&a.down-m.t<=rules.down-field.squads.wait&&
      !m.units.some(b=>b.team===a.team&&b.hp&&b.role===0&&dist(a,b)<12)))kill(m,a,a.killer)
    if(a.dead&&!a.human&&m.t>=a.dead)respawn(m,a)
    if(!a.hp)continue
    if(a.human)a.input=input
    else if(a.think<=m.t){
      a.think=m.t+.132
      a.input=infantry(m,a)
    }
    const x=a.x,y=a.y
    walk(a,a.input,dt,field)
    field.enter(a,dt)
    if(!a.hp)continue
    act(m,a,a.input,dt)
    if(m.fx&&!a.z&&!(a.stepAt>m.t)&&dist(a,m.me)<30&&Math.hypot(a.x-x,a.y-y)>dt*.5){
      a.stepAt=m.t+(a.prone||a.low?.56:a.input.run?.28:.4)
      const level=floor(a.x,a.y)-floor(m.me.x,m.me.y)
      const sound=a.x-X>28?'grate':Math.abs(a.y)>20&&Math.abs(a.y)<46?'stair':'tile'
      m.fx.tool({x:a.x,y:a.y,z:floor(a.x,a.y)},m.t,sound+(level>1.5?'Up':level< -1.5?'Down':''),a.human)
    }
  }
  effects(m,dt)
  field.control(dt)
}
