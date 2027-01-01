import {scoring,carrier,defenderBase,points} from './wake-data.js'
import {rules,dist,nearest} from './config.js'
import {backdrop,routeGoal} from './wake-chart.js'
import {terrain} from './wake-scene.js'
import {weatherAt} from './weather.js'
import './wake-layout.js'
import {conquest} from './conquest.js'
import {match,spawn,available} from './rules.js'
import {pads,airService} from './wake-vehicles.js'
import {board,canBoard} from './vehicles.js'
import {roundStep} from './round.js'
import {opening,assign,islandAI,islandNavigation} from './wake-bots.js'
import {coordinate} from './airfield.js'

// Each deployment references an actual pad. Never clone a full vehicle.
const deploymentsForAir=id=>({id,label:'Pilot · '+({jet:'Fighter',gunship:'Attack helicopter',lift:'Transport helicopter'})[id],type:id,seat:0})
export const deployments=[
  [
    {id:'ride',label:'Ride · Landing boat → F Beach',type:'boat',route:'F',seat:5},
    {id:'boat',label:'Drive · Landing boat → F Beach',type:'boat',route:'F',seat:0},
    {id:'rideA',label:'Ride · Landing boat → A Village',type:'boat',route:'A',seat:5},
    {id:'boatA',label:'Drive · Landing boat → A Village',type:'boat',route:'A',seat:0},
    ...['jet','gunship','lift'].map(id=>deploymentsForAir(id)),
    {id:'foot',label:'On foot · Carrier'}
  ],[
    {id:'foot',label:'On foot · D Airfield'},
    ...['jet','gunship','lift'].map(id=>deploymentsForAir(id)),
    {id:'rideC',label:'Ride · Jeep → C Harbor',type:'jeep',route:'C',seat:2},
    {id:'rideB',label:'Ride · Jeep → B North Base',type:'jeep',route:'B',seat:2},
    {id:'jeepC',label:'Drive · Jeep → C Harbor',type:'jeep',route:'C',seat:0},
    {id:'jeepB',label:'Drive · Jeep → B North Base',type:'jeep',route:'B',seat:0},
    {id:'tank',label:'Drive · Tank → C Harbor',type:'tank',route:'C',seat:0},
    {id:'gunner',label:'Gunner · Tank → C Harbor',type:'tank',route:'C',seat:1}
  ]
]
export function create({team,role,aa,level,base,ride,random}){
  return start(team,role,aa,level,base,random,ride)
}
function formation(m,a,p){
  // Spread the whole garrison around the barracks, clear of the motor pool.
  const garrison=p.id===defenderBase&&a.team&&m.t===0
  const theta=garrison?-.55-Math.PI*(a.i%16)/16:a.i*Math.PI/2+Math.PI/4
  const radius=garrison?18+8*(a.i>>4):12
  return {x:p.x+Math.sin(theta)*radius,y:p.y+Math.cos(theta)*radius,
    yaw:garrison?-1.33:a.team?Math.PI:p===carrier?2.33:0}
}

const islandRules={
  capture:scoring.capture,
  changed(m,p){
    for(const v of m.vehicles)if(v.base===p&&!v.hp){v.ready=m.t+30;v.blocked=false}
  },
  loss:(m,i,count)=>!i&&m.t<scoring.grace?0:scoring.bleed[1-i][count],
  winner(m,n){
    if(m.tickets[0]<=0)return 1
    if(m.tickets[1]<=0||(!n[1]&&!m.units.some(a=>a.team&&(a.hp||a.down))))return 0
    if(m.t>=rules.time)return Number(m.tickets[1]>=m.tickets[0])
  }
}
export function control(m,dt){
  conquest(m,dt,islandRules)
}

const sites=points.map(p=>({...p,owner:p.id===defenderBase?1:null}))
export function islandMatch(team,role,aa,level,random){
  const m=match(team,role,aa,level,random,{sites})
  m.field={
    airService,terrain,backdrop,routeGoal,weatherAt,ai:islandAI,nav:islandNavigation(),
    spawnPose:(a,p)=>formation(m,a,p),objectives:[carrier,...m.flags],
    spawnSites:()=>[carrier],teamLabel:i=>i?'Defend':'Attack',
    view:{x:0,y:0,halfWidth:1200,halfLength:1200,homeX:-125,homeY:98},
    brief:team=>team?(m.flags[3].owner===1?'Hold D Airfield. Secure the bridges.':'Retake D to launch aircraft.'):'Land on the island. Capture the flags.'
  }
  return m
}
export function start(team,role,aa,level,base,random,choice='foot'){
  const m=islandMatch(team,role,aa,level,random)
  m.takeoffs=[0,0];m.strategy=5
  const starts=[available(m,0),available(m,1)]
  for(const a of m.units){
    const sites=starts[a.team]
    const selected=a.human&&sites.find(p=>p.id===base?.id)
    spawn(m,a,selected||sites[0])
  }
  pads(m)
  // Seat the player before the bot crew. Leave the default boat's usual
  // passenger slot free until boarding if no deployment was requested.
  embark(m,choice)
  opening(m)
  return m
}
export function embark(m,choice){
  const a=m.me
  const option=deployments[a.team].find(o=>o.id===choice)
  if(!option?.type)return
  const v=nearest(a,m.vehicles,v=>v.type===option.type&&canBoard(a,v)&&
    (!option.route||v.route===option.route),a.team?245:160)
  if(!v)return
  board(a,v,option.seat)
  a.yaw=v.yaw
  if(v.type==='boat')a.landing=m.flags.find(p=>p.id===v.route)
  return a.v
}
function redeploy(m,a){
  const sites=available(m,a.team)
  if(!sites.length)return
  const target=m.orders[a.team][a.squad].p
  // Only use the carrier reinforcement slot when a ride is actually available.
  // Otherwise the squad would spend several minutes swimming behind its boat.
  const ride=!a.team&&m.random()<.3&&nearest(carrier,m.vehicles,v=>
    v.base===carrier&&v.type!=='aa'&&!v.seats[0]&&canBoard(a,v)&&!v.landed&&
    !(m.me.hp&&!m.me.v&&dist(v,m.me)<10),155)
  const site=ride?carrier:nearest(target,sites)
  const team=m.units.filter(b=>b!==a&&b.team===a.team)
  const index=[12,8,6,6].findIndex((n,i)=>team.filter(b=>b.role===i).length<n)
  if(index>=0)a.role=index
  const aa=m.vehicles.filter(v=>v.hp&&v.air&&v.model!==a.team).length>=3?4:3
  a.aa=a.role===1&&team.filter(b=>b.role===1&&b.aa).length<aa
  spawn(m,a,site)
  if(ride)board(a,ride)
}
const policy={
  prepare(m){
    const changed=coordinate(m)
    if(m.t>=m.strategy){assign(m);m.strategy=m.t+5}
    else if(changed)assign(m,true)
  },
  respawn:redeploy,control,grace:10,
  nextThink(m,a){
    const d=dist(a,m.me)
    return m.t+(d<150?.1:d<400?.2:.5)-.0001
  },
  outside(a){
    const limit=a.v?.air||a.drop?2000:1200
    return Math.abs(a.x)>limit||Math.abs(a.y)>limit||a.team&&dist(a,carrier)<350
  }
}
export function step(m,dt,keys={}){
  roundStep(m,dt,keys,policy)
}
