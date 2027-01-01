import {carrier,dist,nearest,rules} from './config.js'
import {match,spawn,available,kill,control} from './rules.js'
import {pads,drive,board,canBoard} from './vehicles.js'
import {walk} from './terrain.js'
import {act,effects} from './combat.js'
import {opening,assign,think} from './bots.js'
import {coordinate} from './airfield.js'
import {descend} from './flight.js'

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
export function start(team,role,aa,level,base,random,choice='foot'){
  const m=match(team,role,aa,level,random)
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
export function step(m,dt,keys={}){
  if(m.winner!=null)return
  m.t+=dt
  if(m.command){
    const order=m.command
    if(order.until<=m.t||order.helper&&(!order.helper.hp||m.me.dead))m.command=null
    else if(order.helper||order.code==='rally'){order.x=m.me.x;order.y=m.me.y}
  }
  const changed=coordinate(m)
  if(m.t>=m.strategy){assign(m);m.strategy=m.t+5}
  else if(changed)assign(m,true)
  m.attackers=0
  for(const a of m.units)if(a.hp&&a.target===m.me)m.attackers++
  for(const a of m.units){
    if(a.down&&a.down<=m.t)kill(m,a,a.killer)
    if(a.dead&&!a.human&&m.t>=a.dead)redeploy(m,a)
    if(a.drop&&!a.hp)descend(a,{},dt)
    if(!a.hp)continue
    if(a.human)a.input=keys
    else if(a.think<=m.t){
      const d=dist(a,m.me)
      a.think=m.t+(d<150?.1:d<400?.2:.5)-.0001
      a.input=think(m,a)
    }
    const limit=a.v?.air||a.drop?2000:1200
    const outside=Math.abs(a.x)>limit||Math.abs(a.y)>limit||a.team&&dist(a,carrier)<350
    a.outside=outside?a.outside+dt:0
    if(a.outside>=10){kill(m,a);continue}
    if(a.drop){descend(a,a.input,dt);continue}
    if(!a.v)walk(a,a.input,dt)
    act(m,a,a.input,dt)
  }
  for(const v of m.vehicles)drive(m,v,v.seats[0]?.input,dt)
  effects(m,dt);control(m,dt)
}
