// Collision and navigation read the same match-local object as the damage
// system. Rendering is optional. Visual-only props can use inRadius without
// ever changing the collision state.
export function inRadius(point,center,r){
  const x=point.x-center.x,y=point.y-center.y,z=point.z-center.z
  return x*x+y*y+z*z<r*r
}

// Boxes use distance to their footprint at the configured damage height.
// Small suspended targets can instead use the exact centre of the fitting.
function overlaps(p,r,o,rule){
  if(rule.point){
    return Math.abs(p.y-o.y)<=r&&(p.x-o.x)**2+(p.y-o.y)**2+(p.z-o.z)**2<=r*r
  }
  const dx=Math.abs(p.x-o.x)-o.w/2,dy=Math.abs(p.y-o.y)-o.d/2
  const dz=rule.volume?Math.max(0,o.z-p.z,p.z-o.top):Math.abs(p.z-o.z-(rule.height??o.h*.5))
  return dx<=r&&dy<=r&&dz<=r&&Math.hypot(Math.max(0,dx),Math.max(0,dy),dz)<=r
}

export function destruction(m,field,{targets,types,onBreak}){
  // Freeze membership, not state. A locked gate may become vulnerable
  // later. Check its policy at impact, in stable scene order.
  const active=targets.filter(o=>o.breakable&&types[o.kind])
  function destroy(o,rule,explosion,source){
    o.gone=true
    o.brokenAt=m.t
    onBreak?.(o,explosion,source)
    // A direct hit already has an impact scheduled at bullet arrival.
    if(explosion)m.fx?.impact?.({x:o.x,y:o.y,z:o.z+(o.h||0)*.5,
      nx:0,ny:0,nz:rule.normalZ??0,type:rule.material,panel:o},m.t,false)
    if(rule.blocks!==false){
      // A removed box only opens cells in its footprint. Keep shared
      // reverse routes and repair them once before the next AI query.
      if(field.nav?.openBox&&Number.isFinite(o.l+o.r+o.s+o.n))field.nav.openBox(o)
      else field.nav?.invalidate()
    }
  }
  function hit(o,explosive=false,point,origin,source){
    const rule=types[o.kind]
    if(o.gone||!o.breakable||!rule?.hits||rule.enabled&&!rule.enabled(o))return
    damage(o,rule,explosive?rule.heavyHits??1:rule.lightHits??1,false,point,origin,source)
  }
  function damage(o,rule,amount,explosion,point,origin,source){
    if(!amount)return
    o.hits=(o.hits||0)+amount
    if(o.hits>=rule.hits)return destroy(o,rule,explosion,source)
    rule.onImpact?.(o,point,origin,m.t)
    // Cosmetic fractures do not change the collision volume or open a route.
    if(rule.crackAt&&o.crackedAt==null&&o.hits>=rule.crackAt){
      o.crackedAt=m.t
      m.fx?.tool?.({...o,z:o.top},m.t,'snap',false)
    }
    // Losing the upper section opens sight lines but leaves a vaultable
    // obstacle. Only a full breach changes the ground navigation grid.
    const sill=rule.sill
    if(sill&&!o.open&&o.hits>=sill.hits){
      o.open=true
      o.openedAt=m.t
      o.h=sill.height
      o.top=o.z+o.h
      o.material=sill.material
      m.fx?.tool?.({...o,z:o.top},m.t,'snap',false)
    }
  }
  function blast(p,r){
    field.blastProps?.(p,r)
    for(const o of active){
      if(o.gone)continue
      const rule=types[o.kind]
      if(rule.blast===false||rule.enabled&&!rule.enabled(o))continue
      // Multi-part structures take one hit even at a joint between parts.
      const radius=Math.min(r,rule.blastRadius??r)
      if(o.parts?!o.parts.some(part=>overlaps(p,radius,part,rule)):!overlaps(p,radius,o,rule))continue
      if(rule.shielded){
        // A nearby surface on another floor is still behind the slab.
        const face={}
        const end=field.clip(p,o,p.z+.055,o.z+(rule.height??o.h*.5),0,face)
        if(end<1&&face.o!==o)continue
      }
      if(rule.blastHits)damage(o,rule,rule.blastHits[p.kind]??rule.blastHits.default,true,p,null,p.a)
      else destroy(o,rule,true,p.a)
    }
  }
  return {hit,blast}
}

// A local outage is independent from both global lighting events and
// permanent damage. Overlapping zones stay off until the last one expires.
export function outages(lights,radius,duration,onChange){
  const active=new Set()
  const radius2=radius*radius
  function contains(x,y){
    for(const b of active)if((b.x-x)**2+(b.y-y)**2<radius2)return true
    return false
  }
  function refresh(){
    for(const b of lights)b.off=contains(b.x,b.y)
    onChange?.()
  }
  function trip(light,t){
    light.until=t+duration
    active.add(light)
    refresh()
  }
  function update(t){
    let expired=false
    for(const b of active)if(t>=b.until){active.delete(b);expired=true}
    if(expired)refresh()
  }
  return {contains,trip,update}
}
