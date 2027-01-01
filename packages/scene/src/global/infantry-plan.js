import {dist} from './config.js'
import {advanceOnFoot} from './navigation.js'
import {equip} from './bots.js'
import {needsSupplies} from './squads.js'

// Return an immediate action for the shared think loop or leave movement
// in input for its standard engagement and reload stages.
export function supportAdvance(m,a,goal,order,input){
  const directed=!!order
  const rescue=!directed&&m.field.tactics?.rescue?.(a)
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
}
