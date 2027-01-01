import {dist} from './config.js'
import {needsMedic} from './rescue.js'

// Scan only on a medic decision tick. Local policies may restrict the
// patrol area, reserve a patient, or require cover along the approach.
export function findPatient(m,a,limit,eligible){
  if(a.role!==0||!a.ammo[5].left)return
  let patient
  for(const b of m.units){
    if(b.team!==a.team||!b.down)continue
    const d=dist(a,b)
    if(d>=limit||!needsMedic(m,b,Math.max(0,d-2.8)/8)||eligible&&!eligible(b))continue
    patient=b;limit=d
  }
  return patient
}
