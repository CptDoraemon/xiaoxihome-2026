import {dist} from './config.js'
import {aimSmoke,coveredRescues} from './bot-cover.js'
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
  const field=m.field,screens=new Map()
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
    if(!aimSmoke(m,a,target,floor))return false
    screens.set(lane,{team:a.team,bloom:m.t+3.5,until:m.t+15.5})
    return true
  }
  function waiting(a){
    const entry=screens.get(a.via)
    return entry?.team===a.team&&entry.bloom>m.t
  }

  return {regroup,approach,screen,waiting,...coveredRescues(m,{floor},stats),stats}
}
