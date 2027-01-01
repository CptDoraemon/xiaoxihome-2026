import {bearing,dist} from './config.js'
import {eye,launch} from './ballistics.js'
import {needsMedic} from './rescue.js'
import {blocked} from './terrain.js'
import {X,point,floor} from './metro-layout.js'

// Both directions use the same physical entrances. The fourth north
// passage only joins the route choices once the panel is actually gone.
const entrances=(side,xs)=>xs.map((x,i)=>({
  side,i,x:X+x,outer:point([x,side*38]),inner:point([x,side*25])
}))
const north=entrances(1,[-20,-7,7,18]),south=entrances(-1,[-16,0,16])
function crossing(a,p){
  if(a.y>42&&p.y<20||a.y<21&&p.y>42)return north
  if(a.y< -43&&p.y> -18||a.y> -21&&p.y< -47)return south
}
const count=(bank,field)=>bank===north&&!field.open?3:bank.length
function defaultLane(a,bank,n){
  const slot=(a.i+a.deaths)%8
  return bank[(slot+(bank===north?a.squad>>1:0))%n]
}

export function tactics(m){
  const field=m.metro,screens=new Map(),claims=new WeakMap()
  const stats={diversions:0,coveredRevives:0}
  // Re-evaluate on the existing two-second strategy tick. Only friendly
  // casualties, congestion and incoming fire contribute to lane pressure.
  function regroup(){
    for(const team of [0,1])for(const bank of [north,south]){
      const side=bank[0].side,n=count(bank,field)
      const risk=[0,0,0,0],load=[0,0,0,0]
      for(const a of m.units){
        const y=side*a.y
        if(a.team!==team||y<13||y>55||Math.abs(a.x-X)>25)continue
        const lane=bank.find(b=>b.i<n&&Math.abs(a.x-b.x)<4.8)
        if(!lane)continue
        if(!a.hp)risk[lane.i]+=2
        else{
          load[lane.i]++
          if(a.suppressed>m.t||a.hit>m.t)risk[lane.i]++
          if(a.stalled>m.t)risk[lane.i]+=3
        }
      }
      let hot=-1
      for(let i=0;i<n;i++)if(risk[i]>=3||load[i]>=6){
        if(hot<0||risk[i]*4+load[i]>risk[hot]*4+load[hot])hot=i
      }
      if(hot<0)continue
      let best=-1
      for(let i=0;i<n;i++){
        if(i===hot||risk[i]>=3||load[i]>=6)continue
        if(best<0||risk[i]*4+load[i]<risk[best]*4+load[best])best=i
      }
      if(best<0)continue
      // Divert a single approaching squad. Soldiers already between the
      // walls finish their crossing instead of reversing on the stairs.
      for(const a of m.units){
        if(a.team!==team||!a.hp||a.human||Math.abs(a.x-X)>26)continue
        const order=m.orders[team][a.squad]
        const y=side*a.y
        if(y>72||y< -16||y>18&&y<46||order.detour?.until>m.t||
          crossing(a,order.p)!==bank||defaultLane(a,bank,n).i!==hot)continue
        order.detour={lane:bank[best],flag:order.p,until:m.t+14,used:false}
        break
      }
    }
  }
  function approach(a,p){
    const bank=crossing(a,p)
    if(!bank)return
    const order=m.orders[a.team][a.squad],detour=order.detour
    let lane=defaultLane(a,bank,count(bank,field))
    if(detour?.until>m.t&&detour.flag===p&&detour.lane.side===lane.side){
      lane=detour.lane
      if(!detour.used){stats.diversions++;detour.used=true}
    }
    a.via=lane
    return a.y*lane.side>42?lane.outer:lane.inner
  }
  function screen(a,p){
    const lane=a.via
    if(!lane||a.role!==3||!a.ammo[3].left||a.reload||a.next>m.t||screens.get(lane)?.until>m.t||
      p.owner===a.team&&!p.count[1-a.team]||a.target&&dist(a,a.target)<12)return false
    const y=a.y*lane.side,sign=y>42?-1:1
    if(sign<0?y<44||y>58:y<6||y>21)return false
    const target={x:lane.x,y:lane.side*(sign<0?29:35)}
    if(Math.abs(a.x-lane.x)>3.6||m.items.some(o=>o.kind==='smoke'&&dist(target,o)<10)||
      m.shots.some(o=>o.kind==='smoke'&&dist(target,o)<10))return false
    // Preview the game's own throw, including the ceiling and stair cover.
    // Prefer a landing near the middle of the selected flight.
    const yaw=bearing(a,target),d=dist(a,target),z=floor(target.x,target.y)
    let pitch,error=Infinity
    for(let i=-12;i<=5;i++){
      const angle=i*.05
      const grenade=launch({x:a.x,y:a.y,z:a.z,yaw,pitch:angle},'smoke',null,m.t)
      const t=d/Math.hypot(grenade.vx,grenade.vy)
      const h=grenade.z+t*(grenade.vz-.5*grenade.g*t)
      const delta=Math.abs(h-z)
      if(delta>=error||delta>1)continue
      const end=grenade.z+t*grenade.vz
      if(field.clip(a,target,grenade.z,end,.5*grenade.g*t*t)<.93)continue
      pitch=angle;error=delta
    }
    if(pitch==null)return false
    a.yaw=yaw;a.pitch=pitch
    screens.set(lane,{team:a.team,bloom:m.t+3.5,until:m.t+15.5})
    return true
  }
  function waiting(a){
    const entry=screens.get(a.via)
    return entry?.team===a.team&&entry.bloom>m.t
  }

  // Test at standing eye height. A safe crouching medic alone is not
  // enough if the patient would immediately stand in an open firing lane.
  function exposed(b){
    const z=floor(b.x,b.y)+1.58
    // Use the same sight distance as Metro perception. A screen that is
    // about to dissipate won't protect the patient during recovery.
    const screens=m.items.filter(o=>o.kind==='smoke'&&o.end>m.t+2)
    return m.units.some(foe=>foe.hp&&foe.team!==b.team&&dist(foe,b)<86&&
      !blocked(foe,b,screens,eye(foe),z,field))
  }
  // Claims expire quickly if the medic dies, gets diverted or loses the
  // approach. The kit's range, charge, collision and down timer still apply.
  function rescue(a){
    if(a.role!==0||!a.ammo[5].left)return
    let patient,range=12
    for(const b of m.units){
      if(b.team!==a.team||!b.down)continue
      const claim=claims.get(b)
      if(claim?.until>m.t&&claim.medic!==a&&claim.medic.hp)continue
      const d=dist(a,b)
      if(d>=range||!needsMedic(m,b,Math.max(0,d-2.8)/8))continue
      if(field.clip(a,b,floor(a.x,a.y)+1,floor(b.x,b.y)+.55)<1||exposed(b))continue
      patient=b;range=d
    }
    if(!patient)return
    const b=patient,base=floor(b.x,b.y)
    const threat=a.target||(a.memory?.end>m.t?a.memory:null)
    const protectedAt=p=>!threat||blocked(threat,p,m.items,floor(threat.x,threat.y)+1.5,floor(p.x,p.y)+.97,field)
    let goal=b
    if(threat&&!(range<2.8&&protectedAt(a))){
      let best=Infinity
      // Try the near side of a pillar or a low barrier first. Reject any
      // stance that would require using the defibrillator through a wall.
      for(let i=0;i<8;i++){
        const angle=i*Math.PI/4
        const q={x:b.x+2.1*Math.cos(angle),y:b.y+2.1*Math.sin(angle)}
        const h=floor(q.x,q.y)
        if(Math.abs(h-base)>1||!field.clear(q.x,q.y,.56))continue
        const cost=dist(a,q)
        if(cost>=best||!protectedAt(q)||field.clip(q,b,h+.97,base+.55)<1||
          field.clip(a,q,eye(a),h+1)<1)continue
        best=cost;goal=q
      }
      if(goal===b&&a.target)return
    }
    claims.set(b,{medic:a,until:m.t+.4})
    const ready=range<2.8&&(goal===b||protectedAt(a))
    return {patient:b,goal,ready}
  }
  function canReach(a,b){
    return b.down&&dist(a,b)<3.5&&field.clip(a,b,eye(a),floor(b.x,b.y)+.55)===1&&!exposed(b)
  }
  function revived(a){
    const threat=a.target||(a.memory?.end>m.t?a.memory:null)
    if(threat&&blocked(threat,a,m.items,floor(threat.x,threat.y)+1.5,eye(a),field))stats.coveredRevives++
  }
  return {regroup,approach,screen,waiting,rescue,canReach,revived,stats}
}

// Steering is evaluated at Bot think rate. Give way around the closest
// teammate, including a stationary player, without pushing either body.
export function spread(m,a,p){
  const field=m.metro
  let vx=p.x-a.x,vy=p.y-a.y
  const length=Math.hypot(vx,vy)||1
  vx/=length;vy/=length
  let closest,limit=1.65
  for(const b of m.units){
    if(b===a||!b.hp||b.team!==a.team)continue
    const dx=b.x-a.x,dy=b.y-a.y
    if(Math.abs(dx)>limit||Math.abs(dy)>limit||vx*dx+vy*dy<-.38)continue
    const d=Math.hypot(dx,dy)
    if(d<limit){closest=b;limit=d}
  }
  if(!closest)return Math.atan2(vx,vy)
  const side=vy*(closest.x-a.x)-vx*(closest.y-a.y)
  const turn=Math.abs(side)<.08?(a.i<closest.i?1:-1):side<0?1:-1
  const strength=Math.min(1.25,1.9-limit)
  for(const s of [turn,-turn]){
    const dx=vx+vy*strength*s,dy=vy-vx*strength*s
    const k=1.1/Math.hypot(dx,dy)
    if(field.clear(a.x+dx*k,a.y+dy*k,.53))return Math.atan2(dx,dy)
  }
  return Math.atan2(vx,vy)
}
