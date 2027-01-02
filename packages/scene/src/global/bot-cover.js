import {bearing,dist} from './config.js'
import {eye,launch} from './ballistics.js'
import {blocked} from './terrain.js'
import {findPatient} from './bot-support.js'

// Match-local reservations and visibility checks for maps with hard cover.
export function coveredRescues(m,{floor,range=12,vision=m.field.ai?.vision??Infinity},stats={coveredRevives:0}){
  const field=m.field,claims=new WeakMap()
  const feet=a=>floor(a.x,a.y)+(field.support?a.z||0:0)
  // Test at standing eye height. A safe crouching medic alone is not
  // enough if the patient would immediately stand in an open firing lane.
  function exposed(b){
    const z=feet(b)+1.58
    // Use the same sight distance as perception. A screen that is
    // about to dissipate won't protect the patient during recovery.
    const screens=m.items.filter(o=>o.kind==='smoke'&&o.end>m.t+2)
    return m.units.some(foe=>foe.hp&&foe.team!==b.team&&dist(foe,b)<vision&&
      !blocked(foe,b,screens,eye(foe),z,field))
  }
  // Claims expire quickly if the medic dies, gets diverted or loses the
  // approach. The kit's range, charge, collision and down timer still apply.
  function rescue(a){
    const b=findPatient(m,a,range,b=>{
      const claim=claims.get(b)
      if(claim?.until>m.t&&claim.medic!==a&&claim.medic.hp)return false
      return field.clip(a,b,feet(a)+1,feet(b)+.55)===1&&!exposed(b)
    })
    if(!b)return
    const patient=b,base=feet(b),d=dist(a,b)
    const threat=a.target||(a.memory?.end>m.t?a.memory:null)
    const protectedAt=p=>!threat||blocked(threat,p,m.items,feet(threat)+1.5,feet(p)+.97,field)
    let goal=b
    if(threat&&!(d<2.8&&protectedAt(a))){
      let best=Infinity
      // Try the near side of a pillar or a low barrier first. Reject any
      // stance that would require using the defibrillator through a wall.
      for(let i=0;i<8;i++){
        const angle=i*Math.PI/4
        const q={x:b.x+2.1*Math.cos(angle),y:b.y+2.1*Math.sin(angle)}
        const h=field.support?.(q.x,q.y,base)??floor(q.x,q.y)
        if(field.support)q.z=h-floor(q.x,q.y)
        if(Math.abs(h-base)>1||!field.clear(q.x,q.y,.56,field.support?h:undefined))continue
        const cost=dist(a,q)
        if(cost>=best||!protectedAt(q)||field.clip(q,b,h+.97,base+.55)<1||
          field.clip(a,q,eye(a),h+1)<1)continue
        best=cost;goal=q
      }
      if(goal===b&&a.target)return
    }
    claims.set(b,{medic:a,until:m.t+.4})
    const ready=d<2.8&&(goal===b||protectedAt(a))
    return {patient:b,goal,ready}
  }
  function canReach(a,b){
    return b.down&&dist(a,b)<3.5&&field.clip(a,b,eye(a),feet(b)+.55)===1&&!exposed(b)
  }
  function revived(a){
    const threat=a.target||(a.memory?.end>m.t?a.memory:null)
    if(threat&&blocked(threat,a,m.items,feet(threat)+1.5,eye(a),field))stats.coveredRevives++
  }
  return {rescue,canReach,revived}
}

export function aimSmoke(m,a,target,floor,precise=false){
  const field=m.field
  // Preview the game's own throw, including the ceiling and stair cover.
  // Prefer a landing near the middle of the selected flight.
  const yaw=bearing(a,target),d=dist(a,target),z=floor(target.x,target.y)
  let pitch,error=Infinity
  function test(angle){
    const grenade=launch({x:a.x,y:a.y,z:a.z,yaw,pitch:angle},'smoke',null,m.t)
    const t=d/Math.hypot(grenade.vx,grenade.vy)
    const h=grenade.z+t*(grenade.vz-.5*grenade.g*t)
    const delta=Math.abs(h-z)
    if(delta>=error||delta>1)return
    const end=grenade.z+t*grenade.vz
    if(field.clip(a,target,grenade.z,end,.5*grenade.g*t*t)<.93)return
    pitch=angle;error=delta
  }
  for(let i=-12;i<=5;i++)test(i*.05)
  if(pitch==null)return false
  if(precise){
    const centre=pitch
    for(let i=-9;i<=9;i++)test(centre+i*.005)
  }
  a.yaw=yaw;a.pitch=pitch
  return true
}
