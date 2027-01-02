import {dist,bearing} from './config.js'
import {aimSmoke} from './bot-cover.js'
import {equip} from './bots.js'
import {altitude} from './elevation.js'

// Precompute a small set of reachable positions on the sheltered side of
// cover. Reuse stable goals so the navigation cache is shared across lives.
function positions(field,p,team){
  const spots=[],side=team?1:-1
  for(const b of field.boxes??[]){
    if(b.raised||b.breakable||b.h<.9||b.h>4||b.w<1.4||b.d>10)continue
    const y=b.y+side*(b.d/2+.88)
    if(y<p.min||y>p.max||Math.abs(b.x-p.x)>30||y>p.y+(team?17:5)||y<p.y-(team?8:38))continue
    for(const dx of [-1,1]){
      const q={x:b.x+dx*(b.w/2-.45),y}
      const z=field.floor(q.x,y)
      if(Math.abs(z-b.z)>1||!field.clear(q.x,y,.62)||spots.some(v=>dist(v,q)<1.45))continue
      if(field.nav?.reachable&&!field.nav.reachable(q,p.posts[0]))continue
      spots.push(q)
    }
  }
  return spots
}

export function rushTactics(m){
  const {field}=m,roles=new Map(),routes=new WeakMap()
  const stats={counters:0,holds:0,bounds:0}
  const cooldown=[{smoke:0,frag:0},{smoke:0,frag:0}]
  let stage,alarm,next
  function prepare(p){
    stage=p;roles.clear();alarm=0;next=0
    const cover=[positions(field,p,0),positions(field,p,1)]
    const claimed=new Set()
    for(const a of m.units){
      const q=p.targets[a.squad%2],back=cover[a.team]
      const rank=back.filter(v=>!claimed.has(v)).sort((u,v)=>dist(u,q)-dist(v,q))
      const post=rank[0]??p.posts[(a.i*7)%p.posts.length]
      claimed.add(post)
      const lane=back.filter(v=>v.y<p.y-4&&(v.x-p.x)*(q.x-p.x)>0).sort((u,v)=>u.y-v.y)
      const stops=[]
      // Distribute the four squad members across the ends of the cover,
      // not a single queue at one corner.
      for(let i=0;i<lane.length;){
        let j=i+1
        while(j<lane.length&&lane[j].y-lane[i].y<=5)j++
        stops.push(lane[i+(a.i+Math.floor(a.squad/2))%(j-i)])
        i=j
      }
      routes.set(a,{p,post,stops,life:-1})
    }
  }
  // Reassign immediately on an alarm, then replace casualties. Keep a
  // reserve at the other live device and avoid sending everyone to disarm.
  function respond(){
    const mask=stage.targets.reduce((bits,q,i)=>bits|(q.armedAt!=null?1<<i:0),0)
    if(mask===alarm&&(!mask||m.t<next))return
    roles.clear();alarm=mask;next=m.t+1
    for(const q of stage.targets)if(q.armedAt!=null){
      const team=m.units.filter(a=>a.team&&a.hp&&!a.human&&!a.v&&!roles.has(a))
      const cost=a=>a===q.operator?-1:dist(a,q)+Math.abs(altitude(a)-q.z)*2
      team.sort((a,b)=>cost(a)-cost(b))
      // Keep the closest disarmer. A nearby radio squad can take the
      // backup slot without increasing the total number of responders.
      const call=m.command
      if(call?.q===q&&call.until>m.t&&m.team&&team.length>2){
        const i=team.findIndex(a=>a.squad===m.me.squad)
        if(i>1&&cost(team[i])<=cost(team[1])+15)team.splice(1,0,team.splice(i,1)[0])
      }
      for(const [i,a] of team.slice(0,6).entries()){
        roles.set(a,{q,runner:i<2})
        if(i<2)stats.counters++
      }
    }
  }
  function toss(a,q,responding){
    if(a.next>m.t||a.reload||a.v||a.vault||a.rescuing||!a.ammo[3].left||a.ammo[3].ready>m.t)return
    const smoke=a.role===3,key=smoke?'smoke':'frag',timers=cooldown[a.team]
    if(timers[key]>m.t)return
    let target
    if(smoke){
      if(a.team&&!responding||!a.team&&q.armedAt!=null)return
      const d=dist(a,q)
      if(d<10||d>31||a.target&&dist(a,a.target)<8)return
      target={x:q.x,y:q.y+(a.team?-8:8)}
      if(m.items.some(o=>o.kind==='smoke'&&dist(o,target)<10))return
    }else{
      target=a.target
      if(!target||m.t<a.react||dist(a,target)<10||dist(a,target)>30)return
      if(m.units.some(b=>b.team===a.team&&b.hp&&dist(b,target)<6))return
    }
    if(!aimSmoke(m,a,target,field.floor))return
    equip(a,3)
    timers[key]=m.t+(smoke?9:4)
    return {fire:true}
  }
  // Pin orders use the same inventory, trajectory preview and team smoke
  // interval as autonomous throws. Keep the previous order on rejection.
  function smokeRange(){
    const helper=m.orders[m.team][m.me.squad].members.find(a=>
      !a.human&&a.hp&&!a.v&&!a.drop&&a.role===3&&a.ammo[3].left&&a.ammo[3].ready<=m.t)
    if(helper)return {helper,min:6,max:32,wait:Math.max(0,Math.ceil(cooldown[m.team].smoke-m.t))}
  }
  function issue(code,pin){
    const team=m.team,squad=m.orders[team][m.me.squad]
    const ready=squad.members.filter(a=>!a.human&&a.hp&&!a.v&&!a.drop)
    if(!ready.length)return 'No squadmates available.'
    if(m.winner!=null||m.t<m.rush.until)return 'Stand by for deployment.'
    if(code==='screen'){
      const range=smokeRange()
      if(!range)return 'No smoke available in your squad.'
      const {helper,min,max,wait}=range
      if(wait)return 'Smoke on cooldown.'
      if(m.items.some(o=>o.kind==='smoke'&&dist(o,pin)<9))return 'Already screened.'
      const d=dist(helper,pin)
      if(d<min||d>max)return 'Pin '+min+'–'+max+' m from the smoke carrier.'
      if(!aimSmoke(m,{...helper},pin,field.floor))return 'Throw blocked. Move the pin.'
      m.command={code,x:pin.x,y:pin.y,label:'Smoke',sector:stage,helper,fixed:true,until:m.t+5}
      helper.think=m.t
      return 'Copy. Smoke at the pin.'
    }
    const live=stage.targets.filter(q=>!q.destroyed)
    const alarms=live.filter(q=>q.armedAt!=null)
    const [q]=(team&&alarms.length?alarms:live).sort((a,b)=>dist(a,pin)-dist(b,pin))
    if(!q)return 'Sector cleared.'
    m.command={code,x:q.x,y:q.y,q,sector:stage,label:(team?'Counter ':'Assault ')+q.id,
      start:m.t,until:m.t+38}
    for(const a of ready)a.think=m.t
    next=0
    return (team?'Counterattacking ':'Assaulting ')+q.id+'. Cover the lead pair.'
  }
  function screen(a,order){
    if(a.next>m.t||a.reload||a.vault||a.rescuing)return
    m.command=null
    if(!a.ammo[3].left||a.ammo[3].ready>m.t||cooldown[a.team].smoke>m.t||
      !aimSmoke(m,a,order,field.floor,true)){
      field.notice={source:'SQUAD',text:'Cannot throw smoke.',until:m.t+4}
      return
    }
    equip(a,3)
    cooldown[a.team].smoke=m.t+9
    return {fire:true}
  }
  function plan(a,p,via,input,order){
    const route=routes.get(a)
    if(!route||route.p!==p)return {goal:via??p.posts[0]}
    respond()
    const response=roles.get(a)
    if(order?.code==='screen'){
      const action=screen(a,order)
      if(action)return {action}
    }
    const directed=order?.q&&!order.q.destroyed&&order.sector===p
    let q=response?.runner?response.q:directed?order.q:response?.q??p.targets[a.squad%2]
    if(q.destroyed)q=p.targets[1-a.squad%2]
    if(response?.runner)return {goal:q}
    const action=toss(a,q,!!response||directed&&q.armedAt!=null)
    if(action)return {action}
    if(directed){
      const guard=q.guards[a.i%q.guards.length]
      if(a.team||q.armedAt!=null||q.operator){
        if(dist(a,guard)<2.1)input.crouch=true
        return {goal:guard}
      }
      // Let the lead pair move first, then swap every 2.4 s until
      // either pair reaches the objective. Use actual cover if available.
      const hold=(a.i%4<2)===!!(Math.floor((m.t-order.start)/2.4)%2)
      if(hold&&dist(a,q)>6){
        const cover=route.stops.find(pos=>dist(a,pos)<4&&pos.y>=a.y-1)
        input.crouch=true
        return {goal:cover}
      }
      return {goal:q}
    }
    if(a.team){
      const goal=response?q.guards[a.i%q.guards.length]:via??route.post
      if(dist(a,goal)<1.25){
        if(!a.target)a.yaw=response?bearing(a,q):Math.PI
        input.crouch=!a.target||a.suppressed>m.t
        if(input.crouch)stats.holds++
      }
      return {goal}
    }
    if(route.life!==a.deaths){
      Object.assign(route,{life:a.deaths,stop:0,until:0})
    }
    // Alternate pairs within the same squad. Never wait indefinitely at
    // a blocked waypoint, and release the screen as soon as the fuse starts.
    if(q.armedAt==null&&dist(a,q)>6){
      while(route.stop<route.stops.length){
        const pos=route.stops[route.stop]
        if(pos.y<a.y-1||a.stalled>m.t){route.stop++;route.until=0;continue}
        if(pos.y>a.y+12||via&&via.y<pos.y-2)break
        if(dist(a,pos)>1.2&&!route.until)return {goal:pos}
        if(!route.until){
          const lead=(a.i%4<2)===(route.stop%2===0)
          route.until=m.t+(lead?.65:2.4)
          stats.bounds++
        }
        if(m.t<route.until){input.crouch=true;return {goal:pos}}
        route.stop++;route.until=0
      }
    }
    if(q.armedAt!=null&&dist(a,q)<7&&a.i%3===0)return {goal:q}
    const guard=q.armedAt!=null||q.operator
    return {goal:via??(guard?q.guards[(a.i+a.deaths)%q.guards.length]:q)}
  }
  function operator(a,q){
    if(!a.team)return true
    respond()
    const role=roles.get(a)
    if(!role?.runner||role.q!==q)return false
    // Clear an immediate threat before starting work. Commit to the fuse
    // when time is short instead of waiting for perfect conditions.
    return q.operator===a||q.detonate-m.t<6||!a.target||dist(a,a.target)>14
  }
  return {prepare,plan,stats,operator,issue,smokeRange}
}
