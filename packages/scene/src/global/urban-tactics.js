import {dist,bearing} from './config.js'
import {equip,engage} from './bots.js'
import {eye,reload} from './combat.js'
import {obstruction} from './terrain.js'
import {advanceOnFoot} from './navigation.js'
import {storeyNavigation} from './storeys.js'

// Optional squad tactics for towns with surveyed posts and breakable fronts.
// The map supplies positions. All reservations and timers are per round.
export function urbanTactics(m,sectors,damage){
  const f=m.field
  f.nav=storeyNavigation(f,sectors)
  const sites=sectors.map(s=>({...s,entries:s.entries.map(e=>{
    const face={}
    const h=f.floor(e.stage.x,e.stage.y)+1.33
    f.clip(e.stage,e.exit,h,h,0,face)
    if(!face.o?.breakable)throw Error('No reachable cover at '+s.id)
    return {...e,panel:face.o,hits:damage[face.o.kind].hits}
  })}))
  const jobs=new Map(),cooldown=new WeakMap()
  const stats={posts:0,breaches:0,flanks:0,crossings:0}
  function release(a){
    if(jobs.delete(a))cooldown.set(a,m.t+8)
  }
  function reset(a){jobs.delete(a);cooldown.delete(a)}
  function assign(a,flag){
    if(a.z||a.role===0||cooldown.get(a)>m.t||dist(a,flag)>33)return
    const site=sites.find(s=>s.flag===flag.id&&(s.team==null||s.team===a.team))
    if(!site)return
    const squad=m.orders[a.team][a.squad]
    const entry=site.entries.find(p=>p.side===(a.team?-1:1))??site.entries[0]
    let lookout=false,breacher,flank=false
    for(const [other,j] of jobs){
      if(!other.hp||other.v||j.until<=m.t){release(other);continue}
      if(j.site!==site||other.team!==a.team)continue
      if(j.role==='watch')lookout=true
      if(j.role==='open'&&j.entry===entry)breacher=other
      if(j.role==='flank'&&j.squad===squad)flank=true
    }
    let role
    if(!lookout&&(a.role===2||a.role===3))role='watch'
    else if(!entry.panel.gone&&!breacher&&a.ammo[0].left+a.ammo[0].reserve>=entry.hits-(entry.panel.hits||0))role='open'
    else if(!flank&&breacher?.squad===a.squad&&breacher.team===a.team)role='flank'
    if(!role)return
    const job={role,entry,site,squad,flag,until:m.t+(role==='watch'?34:17)}
    jobs.set(a,job)
    return job
  }
  function breach(a,panel){
    const gun=a.ammo[0]
    if(a.reload)return {}
    equip(a,0)
    if(!gun.left){
      if(!gun.reserve)release(a)
      else reload(m,a)
      return {}
    }
    // Confirm the first surface at the actual muzzle angle. Smoke, a
    // closed corner, or an intact post can interrupt the attempt.
    const hit={},h=panel.z+Math.min(1.49,panel.h*(panel.open?.4:.6))
    obstruction(a,panel,eye(a),h,m.items,0,hit,f)
    if(hit.o!==panel)return {}
    a.yaw=bearing(a,panel)
    a.pitch=Math.atan2(h-eye(a),dist(a,panel))
    return {fire:true}
  }
  function plan(a,flag,order,input){
    let j=jobs.get(a)
    if(j&&(order||j.flag!==flag||a.v||j.until<=m.t||a.stalled>m.t)){
      release(a);return
    }
    if(order||a.v||a.rescuing)return
    j??=assign(a,flag)
    if(!j)return
    const {site,entry,role}=j,panel=entry.panel
    let goal
    if(role==='watch'){
      goal=site.post
      if(dist(a,goal)<.58&&f.deckAt(a.x,a.y,f.floor(a.x,a.y)+a.z)?.deck===site.id){
        if(!j.arrived){j.arrived=true;stats.posts++}
        // Lower the profile while changing magazines. Normal sensing,
        // reaction delay, aim error and line-of-fire checks still apply.
        if(!a.target){
          a.yaw=bearing(a,flag);a.pitch=0
          equip(a,0)
          if(a.ammo[0].left<9)reload(m,a)
        }
        if(a.reload||a.hit>m.t)return {crouch:true}
        return a.target?engage(m,a,a.target,input):{}
      }
    }else if(role==='flank'){
      goal=entry.flank
      if(dist(a,goal)<1.3){
        if(!j.arrived){j.arrived=true;stats.flanks++}
        // Cover the side entrance while the partner opens the other face.
        if(!panel.gone&&j.until-m.t>6){
          if(a.target)return engage(m,a,a.target,input)
          a.yaw=bearing(a,entry.exit);a.pitch=0
          if(a.ammo[0].left<9)reload(m,a)
          return {crouch:true}
        }
        release(a);return
      }
    }else if(panel.gone){
      if(!j.crossing){j.crossing=true;if(j.fired)stats.breaches++}
      goal=entry.exit
      if(dist(a,goal)<1.05){stats.crossings++;release(a);return}
    }else{
      goal=entry.stage
      if(!a.z&&dist(a,goal)<.81){
        if(a.target)return engage(m,a,a.target,input)
        const action=breach(a,panel)
        if(action.fire)j.fired=true
        return action
      }
    }
    advanceOnFoot(m,a,input,goal,.43)
    if(a.target)return engage(m,a,a.target,input)
    equip(a,0)
    if(!a.ammo[0].left)reload(m,a)
    return input
  }
  return {plan,reset,release,jobs,stats}
}
