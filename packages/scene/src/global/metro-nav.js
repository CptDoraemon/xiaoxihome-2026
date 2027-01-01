import {X,floor,point} from './metro-layout.js'
import {dist} from './config.js'
import {advanceOnFoot} from './navigation.js'
import {equip} from './bots.js'
import {needsSupplies} from './squads.js'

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
export const stationAI={plan,vision:86,reloadBelow:9}

function plan(m,a,flag,order,input){
  const field=m.field,directed=!!order
  a.via=null
  let goal=directed?order:waypoint(m,a,flag)
  const breach=!directed&&a.role===1&&field.armed&&!field.open&&a.ammo[2].left&&a.y>25&&a.y<100
  if(breach)goal=point([18,34])
  if(!directed&&field.tactics.screen(a,flag)){
    equip(a,3)
    return {fire:true}
  }
  const rescue=!directed&&field.tactics.rescue(a)
  if(rescue?.ready){
    equip(a,5)
    return {fire:true,crouch:true,patient:rescue.patient}
  }
  if(rescue)goal=rescue.goal
  if(!rescue&&!a.target&&(a.role===0||a.role===2)&&a.ammo[4].ready<=m.t){
    const requested=directed&&order.helper&&dist(a,m.me)<3
    if(requested||needsSupplies(m,a,62,40)){
      if(requested)m.command=null
      equip(a,4);return {fire:true}
    }
  }
  if(rescue)input.rescueTarget=rescue.patient
  const moving=advanceOnFoot(m,a,input,goal,directed?2:.75,!!rescue)
  if(moving&&rescue&&dist(a,rescue.patient)<4)input.crouch=true
  if(a.target)return
  if(breach&&Math.abs(a.x-X-18)<3&&a.y>26&&a.y<43){
    equip(a,2);a.yaw=Math.PI;a.pitch=Math.atan2(10.4-floor(a.x,a.y)-1.58,a.y-21)
    return {fire:true}
  }
}
