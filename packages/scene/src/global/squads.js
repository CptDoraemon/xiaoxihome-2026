import {dist} from './config.js'

export function squads(m,initial){
  const orders=[[],[]]
  for(const a of m.units){
    const team=orders[a.team]
    const squad=team[a.squad]??={members:[],...initial?.(a.team,a.squad)}
    squad.members.push(a)
  }
  return orders
}

// Reserve existing commitments before scoring open objectives. Scores
// are evaluated in stable flag order, with updated counts after each pick.
export function assignObjectives(m,team,{pinned,keep,priority,limit=Infinity,duration=20,score}){
  const counts=Array(m.flags.length).fill(0),free=[]
  function commit(s,p){
    s.p=p;s.owner=p.owner;s.until=m.t+duration;counts[p.i]++
  }
  for(const s of m.orders[team]){
    const forced=pinned?.(s)
    if(forced)commit(s,forced)
    else free.push(s)
  }
  const open=[]
  for(const s of free){
    if(s.p&&keep?.(s)&&counts[s.p.i]<limit)counts[s.p.i]++
    else open.push(s)
  }
  const index=priority?open.indexOf(priority):-1
  if(index>0)open.unshift(open.splice(index,1)[0])
  for(const s of open){
    const leader=s.members.find(a=>a.hp)||s.members[0]
    let best=-Infinity,next
    for(const p of m.flags){
      if(counts[p.i]>=limit)continue
      const value=score(s,p,leader,counts)
      if(value>best){best=value;next=p}
    }
    if(next)commit(s,next)
  }
}

// The most recent request may name one helper instead of the whole squad.
export function commandFor(m,a){
  const order=m.command
  if(!order||order.until<=m.t||a.team!==m.team)return
  if(order.helper?order.helper===a:a.squad===m.me.squad)return order
}

export function needsSupplies(m,a,health,ammo){
  return m.units.some(b=>b.team===a.team&&b.hp&&dist(a,b)<3&&
    (a.role===0?b.hp<health:ammo==null?b.ammo[0].reserve<=b.ammo[0].max:b.ammo[0].reserve<ammo))
}
