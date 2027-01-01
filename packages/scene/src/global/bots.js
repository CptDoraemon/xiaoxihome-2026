import {rules,carrier,defenderBase,road,bearing,angle,dist,nearest,clamp,deck,coast,bridges,airport} from './config.js'
import {blocked,cover} from './terrain.js'
import {leave} from './rules.js'
import {board,canBoard,crew,guns} from './vehicles.js'
import {eye,reload} from './combat.js'
import {needsMedic} from './rescue.js'
import {altitude} from './elevation.js'
import {availablePassenger,defending,mustHold,station} from './airfield.js'

// Destinations, never spawn points. Send one jeep down each arm from D.
const defenderStart=[2,2,4,1,3,0,1,2],attackerStart=[5,5,0,0,2,2,5,0]
const harbor=road.find(p=>p.id==='C')
const harborCover=cover.filter(o=>o.x>harbor.x&&dist(harbor,o)<70)
function needsRelief(m){
  const c=m.flags[2]
  // Count casualties in the two forward squads, not the whole faction.
  const losses=m.orders[1].slice(0,2).reduce((n,s)=>n+s.members.filter(b=>!b.hp).length,0)
  return c.count[0]>c.count[1]||losses>=2||c.owner===0||
    (m.t>=35&&c.owner!==1&&!c.count[1])
}
export function assign(m,defendersOnly=false){
  for(const team of defendersOnly?[1]:[0,1]){
    const count=Array(6).fill(0),owned=m.flags.filter(p=>team===p.owner).length
    const squads=m.orders[team]
    const duty=team&&m.airfield
    if(duty)for(const s of [duty.guard,duty.relief])if(s){
      s.p=m.flags[3];s.owner=1;s.until=m.t+20;count[3]++
    }
    // Reserve all still-valid orders first, including those late in the array.
    const free=[]
    for(const s of squads){
      if(duty&&(s===duty.guard||s===duty.relief))continue
      if((m.t<20||s.until>m.t&&s.p.owner===s.owner)&&count[s.p.i]<3)count[s.p.i]++
      else free.push(s)
    }
    const relief=team&&needsRelief(m)
    const coastHeld=!team&&m.flags[0].owner===0&&m.flags[5].owner===0
    // Settle the reserve before general scoring can fill all three places.
    if(team&&free.at(-1)===squads[7])free.unshift(free.pop())
    for(const s of free){
      const a=s.members.find(b=>b.hp)||s.members[0]
      let best=-Infinity,next=s.p
      for(const p of m.flags){
        if(count[p.i]>=3)continue
        const defense=p.owner===team,under=defense&&p.count[1-team]
        const reserve=team&&s===squads[7]
        const reinforce=reserve&&p.i===(relief?2:1)
        const value=[1,1,1.5,1.2,1,1][p.i]+(under?.8:0)+(!defense&&owned>=3?.5:0)
          -.6*dist(a,p)/1200-.4*p.count[1-team]/8-.5*count[p.i]
          +(team&&p.i===3&&!defense?1.8:0)+(!defense?.65:0)
          +(!team&&owned<2&&[0,5].includes(p.i)&&!defense?1.8:0)
          +(reinforce?2:0)+(coastHeld&&p.i===2&&!defense&&count[2]<2?1:0)
          +(team&&p.i===2&&s===squads[1]&&!defense?1:0)
        if(value>best){best=value;next=p}
      }
      s.p=next;s.owner=next.owner;s.until=m.t+20;count[next.i]++
    }
  }
}
function seat(m,a,v){
  if(!v||!canBoard(a,v))return
  if(!v.seats[0]&&a.team===m.me.team&&m.me.hp&&!m.me.v&&dist(v,m.me)<10)return
  board(a,v)
}
export function opening(m){
  m.orders=[attackerStart,defenderStart].map((list,team)=>list.map((i,squad)=>({
    p:m.flags[i],owner:m.flags[i].owner,until:55,members:m.units.filter(a=>a.team===team&&a.squad===squad)
  })))
  const pool=m.vehicles.filter(v=>v.base.id===defenderBase)
  const jets=pool.filter(v=>v.type==='jet'),gunship=pool.find(v=>v.type==='gunship')
  const transport=pool.find(v=>v.type==='lift')
  const jeep=route=>pool.find(v=>v.type==='jeep'&&v.route===route)
  const tank=pool.find(v=>v.type==='tank')
  if(m.me.v!==tank)m.orders[1][7].until=20
  for(const v of pool)if(v.route){
    const dest=m.flags.find(p=>p.id===v.route)
    v.yaw=bearing(v,dest)
    if(m.me.v===v)m.me.yaw=v.yaw
  }
  const boats=m.vehicles.filter(v=>v.type==='boat')
  for(const a of m.units)if(!a.human){
    const i=a.i
    let v
    if(!a.team){
      if(i<16)v=boats[a.squad]
      else if(i<20)v=m.vehicles[3]
      else if(i<24)v=m.vehicles[Math.min(2,i-20)]
      else v=boats[Math.floor((i-24)/2)]
      // A player on a different vessel frees one seat in the first squad.
      if(!v.seats.includes(null))v=boats.find(b=>b.seats.includes(null))
    }else if(i===8||i===9)v=jets[i-8]
    else if(i===10||i===11)v=gunship
    else if(a.squad===6)v=transport
    else if(a.squad===1)v=jeep('C')
    else if(a.squad===3)v=jeep('B')
    else if(i===28||i===29)v=tank
    seat(m,a,v)
  }
}
// Keep the jeep on the road. The walking fire team approaches north of
// the road and spreads along the actual warehouse and barricade footprints.
function harborApproach(a,p){
  if(a.x>p.x+115)return {x:p.x+80,y:p.y+(a.squad===0?24:-37)}
  if(a.squad!==0)return null
  const o=harborCover[a.i%harborCover.length]
  if(!o)return null
  return {x:o.x+o.r+1.2,y:o.y+(a.i%2?1:-1)*o.r}
}
// Pull wide flank routes into the bridge before the beach, then steer
// through the far abutment. Keep right in opposite directions.
function crossing(a,p){
  for(const b of bridges){
    const s=b.along(a.x,a.y)
    if(Math.abs(s)>b.half+102||Math.abs(b.side(a.x,a.y))>106)continue
    const target=b.along(p.x,p.y)
    if(Math.abs(target)<=b.half&&Math.abs(b.side(p.x,p.y))<10)return p
    const index=road.findIndex(q=>q.id===p.id)
    const direction=index<0?Math.sign(target):index>b.index+1?1:-1
    if(s*direction>b.half+8)continue
    const lane=a.seats?2.36:3.35+(a.i%3)*.57
    const entry=s*direction< -b.half-16
    return b.at(lane*direction,direction*(entry?-b.half-9:b.half+16))
  }
}
function route(a,p){
  if(dist(a,p)<90)return p
  const n=nearest(a,road),index=road.indexOf(n),end=road.findIndex(b=>b.i===p.i)
  if(index===end)return p
  const next=road[index+Math.sign(end-index)]
  const waypoint=dist(a,n)>30&&dist(a,next)>dist(n,next)?n:next
  if(a.seats||a.team||a.role===2)return waypoint
  // Split the landing squads between the road and the two beach approaches.
  // Offset the whole segment so troops do not merge into one column.
  const yaw=bearing(n,next),lane=(a.squad%3-1)*43
  return {x:waypoint.x+Math.cos(yaw)*lane,y:waypoint.y-Math.sin(yaw)*lane}
}
export function perceive(m,a){
  const [min,max,accuracy,sight]=rules.difficulty[m.level]
  const range=a.v?.air||a.v?.type==='aa'?550:sight+(a.role===3?150:0)
  let target,score=Infinity
  for(const b of m.units){
    if(!b.hp||b.team===a.team||b.v&&b.v.seats.find(Boolean)!==b)continue
    if(b.human&&m.attackers>=(m.level===2?6:4)&&a.target!==b)continue
    const d=dist(a,b)
    if(d>range&&b.mark<m.t&&!(b.v?.mark>m.t))continue
    // Cover the first convoy against enemy aircraft before hunting surface targets.
    if((a.v?.type==='aa'||a.team&&a.v?.type==='jet'&&m.t<35)&&!b.v?.air)continue
    const value=d*(b.v&&(a.role===1||a.v?.type==='gunship')?.45:1)
    if(value>=score||d>(m.field?.vision??Infinity)||blocked(a,b,m.items,undefined,undefined,m.field))continue
    target=b;score=value
  }
  if(target!==a.target){
    a.target=target;a.react=m.t+min+m.random()*(max-min)
  }
  if(target)a.memory={x:target.x,y:target.y,end:m.t+8}
  else {
    const noise=nearest(a,m.units,b=>b.team!==a.team&&b.noise>m.t,100)
    if(noise)a.memory={x:noise.x,y:noise.y,end:m.t+8}
  }
  a.chance=accuracy
}
function steer(a,p,speed=1){
  const yaw=bearing(a,p)
  return {f:Math.cos(yaw-a.yaw)*speed,r:Math.sin(yaw-a.yaw)*speed,run:true}
}
function pilot(m,a,p,input){
  const v=a.v,type=v.type,jet=type==='jet',lift=type==='lift',boat=type==='boat'
  let to=p,f=1
  if(v.air){
    input.flare=v.lock>m.t||v.threat>m.t
    const base=v.base
    if(v.hp<35||jet&&!v.ammo.Gatling||type==='gunship'&&!v.ammo.Rockets)v.home=true
    if(lift&&!v.seats.slice(1).some(Boolean))v.home=true
    if(lift&&!v.home){
      to={x:p.x-68,y:p.y+10}
      if(dist(v,to)<24&&v.z<5){
        for(const b of v.seats.slice(1))if(b&&!b.human)leave(b)
        v.home=true
      }
    }else if(!v.home&&a.target&&(!a.team||dist(a.target,carrier)>430))to=a.target
    if(v.home){
      to=a.team?v.pad:base
      if(dist(v,to)<32&&v.z===0&&Math.abs(v.speed)<1&&v.hp>85){
        if(lift&&!v.seats.slice(1).some(Boolean)){
          const passenger=nearest(v,m.units,b=>b.hp&&!b.v&&!b.human&&b.team===a.team&&availablePassenger(m,b),48)
          if(!passenger){input.alt=0;return input}
          board(passenger,v)
        }
        v.home=false;v.sortie=m.t
      }
    }
    // Leave D along the runway, towards open sea, before turning inland.
    if(a.team&&!lift&&!v.home&&(!v.flight||m.t-v.flight.start<3)){
      to=airport.at(jet?48:16,-390)
    }
    const d=dist(v,to)
    input.alt=v.home||lift?clamp((d-20)*.32,0,55):jet?85:50
    if(v.home&&d<32){f=0;input.alt=0}
    else if(v.home||lift)f=clamp(d/90,0,1)
    else if(jet&&d<120){to={x:to.x+210*Math.sin(m.t*.32),y:to.y+210*Math.cos(m.t*.32)}}
    else if(!jet&&d<110)f=.12
    if(jet&&m.t<1.5){input.f=1;input.alt=m.t>.65?55:0;return}
  }else if(boat){
    to=m.flags.find(b=>b.id===v.route)
    // Keep separation along each beach. Reinforcements use the same
    // approach when a flag changes hands while they are under way.
    const lane=v.id%2?27:-27
    to=v.route==='A'?{x:to.x,y:to.y+lane}:{x:to.x+lane,y:to.y}
    if(v.landed||coast(v)<80){
      v.landed=true
      for(const b of v.seats.slice())if(b&&!b.human){
        leave(b)
        // Stow the boat gun and step clear of the hull before using launchers.
        b.input={};b.next=Math.max(b.next,m.t+1.6)
      }
      return
    }
  }else{
    to=route(v,p)
    if(type==='tank'){
      if(v.hp<40)to=nearest(v,m.flags,b=>b.owner===a.team)||p
      else if(dist(v,p)<(defending(m,a)?p.r*.7:65)){f=0;to=a.target||p}
    }else if(dist(v,p)<16){
      for(const b of v.seats.slice())if(b&&!b.human)leave(b)
      return
    }
    to=crossing(v,p)||to
    if(v.stuck>5)f=-.65
  }
  const turn=angle(bearing(v,to)-v.yaw)
  input.r=clamp(turn*3,-1,1)
  input.f=Math.abs(turn)>1&&!jet?0:f
}
function equip(a,slot){
  if(a.slot===slot||!a.ammo[slot])return
  a.slot=slot;a.reload=0
}
function support(m,a,input,perimeter){
  const local=b=>!perimeter||dist(b,perimeter)<perimeter.r-5
  if(a.role===0){
    const b=nearest(a,m.units,b=>b.team===a.team&&b.down&&local(b)&&needsMedic(m,b,Math.max(0,dist(a,b)-2.8)/8),20)
    if(b&&a.ammo[5].left&&(!a.target||dist(a,a.target)>20)){
      input.patient=b
      if(dist(a,b)>2.8)Object.assign(input,steer(a,b))
      else {equip(a,5);input.fire=true;input.crouch=true}
      return true
    }
  }
  if(a.role===1&&!a.target){
    const v=nearest(a,m.vehicles,v=>v.hp&&v.hp<90&&(crew(v)??v.model)===a.team&&local(v),12)
    if(v){
      if(dist(a,v)>5)Object.assign(input,steer(a,v))
      else {equip(a,5);input.fire=true}
      return true
    }
  }
  const w=a.ammo[4]
  if(w.ready<=m.t&&w.left){
    const need=a.role===0||a.role===2?m.units.some(b=>b.team===a.team&&b.hp&&dist(a,b)<3&&(a.role===0?b.hp<50:b.ammo[0].reserve<=b.ammo[0].max)):
      a.role===1?coast(a)<6&&m.random()<.008:a.target?.v&&dist(a,a.target)<5
    if(need){equip(a,4);input.fire=true;return true}
  }
  if(a.role===2&&!a.target&&a.ammo[5].left&&m.random()<.002){equip(a,5);input.fire=true;return true}
  if(a.role===3&&m.items.some(p=>p.a===a&&p.kind==='C4'&&dist(p,a)>5))input.trigger=true
}
export function think(m,a){
  const p=m.orders[a.team][a.squad].p
  perceive(m,a)
  const b=a.target,input={}
  const flight=a.team&&m.airfield?.pilots.get(a)
  const order=m.command
  const directed=order?.until>m.t&&a.team===m.team&&!flight&&
    (order.helper?order.helper===a:a.squad===m.me.squad)
  if(!a.v&&!directed&&m.t>a.inv-1.5){
    if(flight){
      if(flight.hp&&!flight.seats[0]&&dist(a,flight)<10&&!mustHold(m,a)){
        seat(m,a,flight)
        if(a.v)m.airfield.pilots.delete(a)
      }
    }else if(defending(m,a)){
      // An engineer can operate the on-site SAM without leaving the circle.
      if(a.role===1)seat(m,a,nearest(a,m.vehicles,v=>v.type==='aa'&&v.base===p&&v.hp&&!v.seats[0],10))
    }else if(deck(a)||dist(a,p)>100){
      const v=nearest(a,m.vehicles,v=>v.hp&&(v.base!==carrier||v.type!=='aa')&&canBoard(a,v)&&!v.seats[0]&&
        (!a.team||!m.airfield||!v.air)&&!v.landed,deck(a)?170:14)
      seat(m,a,v)
    }
  }
  if(a.v){
    if(!a.seat)pilot(m,a,p,input)
    if(!a.v||guns(a)?.length===0)return input
  }else{
    if(directed&&(!b||dist(a,b)>24)){
      const supply=order.helper===a
      const goal=supply||order.code==='rally'?m.me:order
      if(dist(a,goal)>(supply?3:5)){
        a.prone=false;equip(a,0)
        return steer(a,goal)
      }
      if(supply){
        equip(a,4)
        if(a.next<=m.t&&!a.reload&&a.ammo[4].ready<=m.t){
          m.command=null
          m.call={text:order.code==='med'?'Medical supplies dropped.':'Ammo dropped.',until:m.t+4}
          return {fire:true}
        }
        return {}
      }
      if(!b){equip(a,0);return {crouch:order.code==='hold'}}
    }
    const post=station(m,a)
    const span=crossing(a,post||p)
    if(!span&&!flight&&support(m,a,input,post?m.flags[3]:null))return input
    const flank=span||post||(a.team&&p.id==='C'&&(a.squad===0||a.squad===7)&&dist(a,p)<460&&a.x>p.x-40?
      harborApproach(a,p):null)
    let goal=flank||route(a,p)
    if(!flank&&a.role===3&&dist(a,p)>100&&dist(a,p)<280&&b)goal=a
    if(!flank&&!b&&a.memory?.end>m.t&&dist(a,a.memory)<45)goal=a.memory
    const d=dist(a,p)
    if((flank?dist(a,goal)>2:d>p.r*.62)&&goal!==a){
      a.prone=false
      let yaw=bearing(a,goal)
      if(!a.last||m.t>a.last.t+1){
        if(a.last&&dist(a,a.last)<1.5)a.avoid=m.t+1.4
        a.last={x:a.x,y:a.y,t:m.t}
      }
      if(!span&&a.avoid>m.t)yaw+=a.i%2?1.15:-1.15
      a.yaw=yaw;input.f=1;input.run=true
    }else if(flank)input.crouch=!b
    else if(a.role===2)a.prone=true
    if(!b){equip(a,0);if(a.ammo[0].left<10)reload(m,a);return input}
  }
  if(!b)return input
  return engage(m,a,b,input)
}
export function engage(m,a,b,input){
  const d=dist(a,b),mounted=guns(a)
  let lock=false
  if(mounted){
    if(a.v.type==='jet')a.mount=b.v?.air&&a.v.ammo.AAM?1:d<45&&a.v.ammo.Bomb?2:0
    if(a.v.type==='tank'&&!a.seat)a.mount=b.v&&a.v.ammo.Cannon?0:1
    if(a.v.type==='gunship'&&a.seat)a.mount=b.v&&a.v.ammo.TOW?1:0
    lock=mounted[a.mount]?.match(/AAM|SAM/)&&a.v.type!=='gunship'
  }else{
    const special=a.ammo[2]
    lock=a.role===1&&a.aa&&b.v?.air&&special.left
    equip(a,lock||a.role===1&&!a.aa&&b.v&&special.left||a.role===0&&d>15&&special.left&&m.random()<.04*(m.level+1)?2:
      a.role===3&&d<15||!a.ammo[0].left&&!a.ammo[0].reserve?1:0)
    if(a.role===3&&a.ammo[5].ready<=m.t&&b.mark<m.t)equip(a,5)
    if(input.f){
      const heading=a.yaw-bearing(a,b)
      input.f=Math.cos(heading);input.r=Math.sin(heading)
      if(m.field?.suppressProne!==false&&!a.team&&d<85&&a.role===2){
        input.f=input.r=0;a.prone=true
      }
    }
  }
  const hit=lock||m.random()<a.chance*clamp(50/d,.5,3)*(a.suppressed>m.t?.6:1)
  const miss=hit?0:(m.random()<.5?-1:1)*(b.v?5:1.2)
  a.yaw=bearing(a,b)+Math.atan2(miss,d)
  a.pitch=Math.atan2(altitude(b)+(b.v?1.1:.9)-eye(a),d)
  input.fire=m.t>=a.react
  return input
}
