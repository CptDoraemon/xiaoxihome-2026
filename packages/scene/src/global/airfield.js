import {dist} from './config.js'

// Only count bots that can hold the circle. An aircraft crew, a dead squad
// or a player choosing their own route cannot take over a defensive post.
const ground=a=>a.hp&&!a.human&&!a.v?.air&&a.v?.type!=='boat'
const inside=(a,c)=>ground(a)&&dist(a,c)<=c.r
const strength=(s,c)=>s.members.filter(a=>inside(a,c)).length
const posts=[[-18,9],[-14,-12],[15,9],[2,-12]]

export function defending(m,a){
  if(!a.team||!m.airfield||a.human)return false
  const squad=m.orders[1][a.squad]
  return squad===m.airfield.guard||squad===m.airfield.relief
}
export function mustHold(m,a){
  const c=m.flags[2]
  return inside(a,c)&&c.count[1]<=c.count[0]+1
}
export function station(m,a){
  if(!a.team||!m.airfield)return
  const v=m.airfield.pilots.get(a)
  if(v&&!mustHold(m,a)){
    // Wait off the spawn footprint, within normal boarding distance.
    const pad=v.hp?v:v.pad
    return {x:pad.x+6,y:pad.y}
  }
  const c=m.flags[2]
  if(!v&&(!defending(m,a)||dist(a,c)>100))return
  const [x,y]=posts[a.i%4]
  const sign=m.orders[1][a.squad]===m.airfield.guard?1:-1
  return {x:c.x+x*sign,y:c.y+y*sign}
}
export function availablePassenger(m,a){
  if(!a.team||!m.airfield)return true
  return !defending(m,a)&&!m.airfield.pilots.has(a)&&!inside(a,m.flags[2])
}
function closest(s,c){
  let d=Infinity
  for(const a of s.members)if(ground(a)&&(a.v?.type!=='aa'||inside(a,c)))d=Math.min(d,dist(a,c))
  return d
}
function reinforcement(m,c,guard){
  // Prefer a squad already approaching the runway, then the mobile reserve.
  let best,score=Infinity
  for(const s of m.orders[1]){
    if(s===guard)continue
    const d=closest(s,c)+(s.p===c?0:s===m.orders[1][7]?60:200)
    if(d<score){score=d;best=s}
  }
  return best
}
function readySoon(m,v){
  return !v.seats[0]&&(v.hp?v.model===1&&v.z===0&&!v.flight:v.ready<=m.t+20)
}
function dispatch(m,c,state){
  const {guard,relief,pilots}=state
  for(const [a,v] of pilots){
    if(!a.hp||a.v||!readySoon(m,v)||dist(a,v.hp?v:v.pad)>230)pilots.delete(a)
  }
  // Keep two relief infantry available to reach the circle. Pilots on foot
  // remain combatants and use the same movement and collision as everyone else.
  const remaining=s=>s.members.filter(a=>ground(a)&&!pilots.has(a)).length
  let spare=relief?remaining(relief)-2:0
  let posted=guard.members.filter(a=>inside(a,c)&&!pilots.has(a)).length
  let inCircle=c.count[1]
  for(const a of pilots.keys())if(inside(a,c))inCircle--
  for(const v of state.pads){
    if(pilots.size>=2)break
    if(!readySoon(m,v)||[...pilots.values()].includes(v))continue
    const pad=v.hp?v:v.pad
    let best,score=Infinity
    for(const a of m.units){
      if(!a.team||a.human||!a.hp||a.v||pilots.has(a))continue
      const backup=relief?.members.includes(a),onPost=guard.members.includes(a)
      const local=inside(a,c)
      // The helicopter pad is inside the flag. A spare defender can wait
      // there while still holding C. Never send the guard out to the jets.
      if(onPost&&(!local||posted<3||v.type!=='gunship'))continue
      if(backup&&spare<=0&&!(v.type==='gunship'&&posted>=2))continue
      if(local&&inCircle<=Math.max(2,c.count[0]+1))continue
      const d=dist(a,pad)
      if(d>210)continue
      const value=d+(local?50:0)+(backup?30:0)+(onPost?45:0)
      if(value<score){score=value;best=a}
    }
    if(best){
      pilots.set(best,v)
      if(guard.members.includes(best))posted--
      if(relief?.members.includes(best))spare--
      if(inside(best,c))inCircle--
    }
  }
}
// Reconsider personnel once per second, immediately on a flag transition.
// Squad orders are re-scored only when the duty roster actually changes.
export function coordinate(m){
  const c=m.flags[2],squads=m.orders[1]
  let state=m.airfield
  if(c.owner!==1){
    if(state){m.airfield=null;return true}
    return
  }
  if(state&&m.t<state.next)return
  if(!state){
    const pads=m.vehicles.filter(v=>v.base===c&&v.air)
    // The attack helicopter is inside the perimeter, the fighters are
    // farther west on the enemy approach. Staff the protected pad first.
    const priority=v=>v.type==='jet'?dist(v.pad,c):v.type==='gunship'?0:120
    pads.sort((a,b)=>priority(a)-priority(b))
    state=m.airfield={pads,pilots:new Map(),departures:m.takeoffs[1]}
  }
  state.next=m.t+1
  const old=state.guard,backup=state.relief
  if(!old){
    state.guard=squads.reduce((best,s)=>strength(s,c)>strength(best,c)?s:best,
      reinforcement(m,c)||squads[1])
  }
  const launched=m.takeoffs[1]>state.departures
  const under=c.count[0]>0
  // Arrival requires boots on the ground, not an order or an ETA. Keep the
  // original squad through the first departure even if relief arrives early.
  if(backup&&launched&&!under&&
    backup.members.filter(a=>inside(a,c)&&!state.pilots.has(a)).length>=2){
    state.guard=backup
    state.relief=null
    old.until=0
  }
  if(!launched||under||strength(state.guard,c)<2){
    if(!state.relief||closest(state.relief,c)===Infinity){
      state.relief=reinforcement(m,c,state.guard)
    }
  }
  dispatch(m,c,state)
  return old!==state.guard||backup!==state.relief
}
