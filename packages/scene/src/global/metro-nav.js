import {X,floor,point} from './metro-layout.js'
import {bearing,dist} from './config.js'
import {spread} from './metro-tactics.js'
import {perceive,engage} from './bots.js'
import {reload} from './combat.js'

// Each goal shares one reverse flood across the whole team. No per-bot
// path searches and no diagonal corner cutting between solid cells.
const w=91,h=401,mid=200*w+45,dirs=[w,-w,1,-1,w+1,w-1,-w+1,-w-1]
const location=i=>({x:X+i%w-45,y:Math.floor(i/w)-200})
const index=p=>mid+Math.round(p.x-X)+Math.round(p.y)*w
export function navigation(field){
  const cells=new Uint8Array(w*h),z=new Float32Array(w*h),links=new Uint8Array(w*h)
  const routes=new Map(),queue=new Int32Array(w*h)
  function refresh(){
    routes.clear();links.fill(0)
    for(let i=0;i<cells.length;i++){
      const {x,y}=location(i)
      cells[i]=field.clear(x,y,.53)
      z[i]=floor(x,y)
    }
    for(let i=0;i<cells.length;i++)if(cells[i]){
      for(let k=0;k<8;k++){
        const j=i+dirs[k]
        if(!cells[j]||Math.abs(z[i]-z[j])>.62)continue
        if(k>=4){
          const a=k<6?0:1,b=k%2?3:2
          if(!(links[i]&1<<a)||!(links[i]&1<<b))continue
        }
        links[i]|=1<<k
      }
    }
  }
  refresh()
  field.refresh=()=>{field.dirty=true}
  function snap(p){
    const i=index(p)
    if(cells[i])return i
    let best=Infinity,id=-1
    for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
      const q=i+w*j+k
      if(!cells[q])continue
      const d=dist(p,location(q))
      if(d<best){best=d;id=q}
    }
    return id
  }
  function route(goal){
    if(field.dirty){refresh();field.dirty=false}
    const root=snap(goal)
    if(root<0)return
    if(routes.has(root))return routes.get(root)
    const hops=new Uint16Array(w*h)
    hops[root]=1;queue[0]=root
    let n=1
    for(let head=0;head<n;head++){
      const i=queue[head]
      for(let k=0;k<8;k++)if(links[i]&1<<k){
        const j=i+dirs[k]
        if(!hops[j]){hops[j]=hops[i]+1;queue[n++]=j}
      }
    }
    if(routes.size>=48)routes.delete(routes.keys().next().value)
    routes.set(root,hops)
    return hops
  }
  function next(a,goal){
    const hops=route(goal)
    if(!hops)return
    const start=snap(a)
    if(!hops[start])return
    let i=start
    // Prefer moves that keep a direct bearing to the objective.
    for(let step=0;step<3&&hops[i]>1;step++){
      let best=i,score=Infinity
      for(let k=0;k<8;k++)if(links[i]&1<<k){
        const j=i+dirs[k]
        if(!hops[j]||hops[j]>=hops[i])continue
        const dx=X+j%w-45-goal.x,dy=Math.floor(j/w)-200-goal.y
        const value=dx*dx+dy*dy
        if(value<score){best=j;score=value}
      }
      const p=location(best)
      if(step&&(!field.clear((a.x+p.x)/2,(a.y+p.y)/2,.53)||
        !field.clear((a.x+3*p.x)/4,(a.y+3*p.y)/4,.53)))break
      i=best
    }
    return location(i)
  }
  return {next,reachable:(a,b)=>!!route(b)?.[snap(a)]}
}
const pads=[
  [[-9,-62],[9,-78],[-5,-73],[5,-71],[-11,-75],[7,-90],[11,-64],[-3,-82]],
  [[-11,-11],[8,-9],[-8,9],[11,11],[2,4],[-6,-3],[7,1],[-8,-10]],
  [[-9,61],[9,82],[-4,75],[5,68],[8,91],[-3,88],[0,77],[11,65]]
].map(row=>row.map(point))
export function strategy(m){
  for(const team of [0,1]){
    const home=m.flags[team*2],hall=m.flags[1],far=m.flags[2-team*2]
    m.orders[team].forEach((order,i)=>{
      const flank=i===m.metro.flank
      const losing=home.owner!==team
      const push=hall.owner===team&&m.t-hall.since>10
      const half=m.orders[team].length/2
      if(far.owner===team&&push)order.p=i<half?home:hall
      else order.p=i===0||losing&&(i<2||m.t>26&&i<m.metro.flank)||home.count[1-team]&&i<half-1||push&&i<2?home:
        flank||push&&i>=half?far:hall
    })
  }
  m.metro.tactics.regroup()
}
function waypoint(m,a,p){
  const slot=(a.i+a.deaths)%8
  const goal=pads[p.i][slot]
  if(a.squad===m.metro.flank&&a.i%4<m.metro.squads.east&&p.i===2-a.team*2){
    if(!a.usedEast&&Math.abs(p.y-a.y)>66&&!a.passedHall){
      const side=a.team?1:-1
      if(!a.originFlag&&a.y*side>64)return point([9,side*75])
      if(a.y*side>50&&a.x-X<31)return point([35,side*68])
      return point([33,0])
    }
    return goal
  }
  if(!a.team&&a.squad===m.metro.flank+1){
    if(p.i===1&&a.y< -146&&a.x-X< -12)return point([-36,-7])
    if(p.i===1&&a.y< -146&&a.i%2&&a.i%4<m.metro.squads.west*2)return point([-36,-154])
    if(a.x-X< -27&&a.y< -11)return point([-36,-7])
  }
  return m.metro.tactics.approach(a,p)||goal
}
function select(a,i){
  if(a.slot!==i){a.slot=i;a.reload=0}
}
export function infantry(m,a){
  perceive(m,a)
  const field=m.metro,order=m.command
  const directed=order&&a.team===m.team&&(order.helper?order.helper===a:a.squad===m.me.squad)
  const flag=m.orders[a.team][a.squad].p
  a.via=null
  let goal=directed?order:waypoint(m,a,flag)
  const breach=!directed&&a.role===1&&field.armed&&!field.open&&a.ammo[2].left&&a.y>25&&a.y<100
  if(breach)goal=point([18,34])
  if(!directed&&field.tactics.screen(a,flag)){
    select(a,3)
    return {fire:true}
  }
  const rescue=!directed&&field.tactics.rescue(a)
  if(rescue?.ready){
    select(a,5)
    return {fire:true,crouch:true,patient:rescue.patient}
  }
  if(rescue)goal=rescue.goal
  if(!rescue&&!a.target&&(a.role===0||a.role===2)&&a.ammo[4].ready<=m.t){
    const requested=directed&&order.helper&&dist(a,m.me)<3
    if(requested||m.units.some(b=>b.team===a.team&&b.hp&&dist(a,b)<3&&(a.role?b.ammo[0].reserve<40:b.hp<62))){
      if(requested)m.command=null
      select(a,4);return {fire:true}
    }
  }
  const input=rescue?{rescueTarget:rescue.patient}:{}
  // Rescue positions are short, clear approaches. Do not evict cached
  // objective routes with a new flood for each moving patient.
  const p=rescue?goal:field.nav.next(a,goal)
  if(p&&dist(a,p)>.38&&dist(a,goal)>(directed?2:.75)){
    a.yaw=rescue?bearing(a,p):spread(m,a,p)
    input.f=1;input.run=!field.tactics.waiting(a)&&(!a.target||dist(a,a.target)>22)
    if(rescue&&dist(a,rescue.patient)<4)input.crouch=true
    if(!a.stuckAt||dist(a,a.stuckAt)>1)a.stuckAt={x:a.x,y:a.y,t:m.t}
    else if(m.t-a.stuckAt.t>1.6)a.stalled=m.t+2.1
  }else a.stuckAt=null
  if(a.target)return engage(m,a,a.target,input)
  if(breach&&Math.abs(a.x-X-18)<3&&a.y>26&&a.y<43){
    select(a,2);a.yaw=Math.PI;a.pitch=Math.atan2(10.4-floor(a.x,a.y)-1.58,a.y-21)
    return {fire:true}
  }
  select(a,0)
  if(a.ammo[0].left<9)reload(m,a)
  return input
}
