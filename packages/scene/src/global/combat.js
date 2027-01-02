import {passiveHeat} from './barrel-heat.js'
import {dist,clamp,angle,bearing,nearest,launcherSeconds,pistolCycle,coolingSeconds} from './config.js'
import {hurt,revive} from './rules.js'
import {defibrillate} from './rescue.js'
import {guns,destroy,crew,mountState,mountWait,reloadPods} from './vehicles.js'
import {blocked} from './terrain.js'
import {landscapeAt} from './landscapes.js'
import {throughShell} from './structures.js'
import {altitude,surface,terrainHeight} from './elevation.js'
import {seatPosition,eye,gunPath,leadGun,lineOfFire,launch,collision,landingPoint} from './ballistics.js'
import {trackAircraft} from './seeker.js'
import {intercepted} from './flares.js'
import {mountOf,trainMount} from './mounts.js'
import {gunContact} from './air-systems.js'

import {advanceBullets,exposed,fireBullet,observedVelocity} from './bullets.js'

export {eye}
const magazineInterval=2,equipmentInterval=4
export const weapon=a=>guns(a)?.[a.mount]??(!guns(a)?a.ammo[a.slot]?.name:'')
const blasts={frag:[120,3,8],gl:[110,2,6],at:[130,2,5],clay:[150,4,8],C4:[200,5,10],Cannon:[150,3,7],Bomb:[300,10,20],Rockets:[110,2,6],TOW:[150,3,7],mine:[150,2,5]}
const missile=w=>w==='AAM'||w==='SAM'||w==='FIM-92'||w==='QW-2'
function armor(m,v,a,w,distance=0,shot){
  if(v.managed&&a.team===v.model||m.field?.protected?.(v))return
  if(!v.hp||crew(v)===a.team&&a.v!==v)return
  const direction=bearing(v,shot?.path.from??a)-v.yaw
  const facing=Math.cos(direction)
  const heavy=['HMG','Gatling','Autocannon','Minigun','GPMG','Coax','CIWS'].includes(w)
  const tank=v.type==='tank'
  let hits=0
  if(missile(w))hits=v.air?2:0
  // Only the gunship gunner carries AP rounds. IFVs share the weapon name.
  else if(tank&&w==='Autocannon'&&(shot?shot.vehicle:a.v)?.type==='gunship'&&(shot?shot.seat:a.seat)===1)
    hits=facing>.65?100:facing<-.65?40:60
  else if(heavy)hits=tank?0:({jet:50,lift:80,gunship:60,ifv:24}[v.type]||40)
  else if(v.type==='ifv'&&w==='at')hits=facing<-.65?1:2
  else if(w==='at'||w==='Cannon')hits=tank?(facing>.65?4:facing<-.65?2:3):w==='at'&&v.type==='lift'?2:1
  else if(['C4','mine','TOW','Rockets','Bomb'].includes(w))hits=tank&&w!=='Bomb'?(w==='Rockets'?6:2):1
  // Store strikes in hull space. Copy on write so a subsequent shot
  // cannot add a scar to an earlier replay sample.
  if(v.armorScars){
    const strike={angle:angle(direction),time:m.t,heavy:!!hits,blast:hits>0&&hits<=4}
    v.armorScars=[...v.armorScars.slice(-9),strike]
  }
  if(!hits)return
  const damage=v.damage?.[w]??m.field?.damageFor?.(v,w,distance)??100/hits
  if(!(damage>0))return
  v.hp-=damage
  m.field?.damaged?.(v,a,w);a.confirm=m.t+.16
  if(v.hp<.001){
    if(a.human&&m.report&&v!==a.v)m.report.destroyed++
    destroy(m,v,a,w)
  }
}
// Burst only on a physical impact. Start on the incoming face of a wall so
// its collider screens the far side without also screening the near side.
function burst(m,a,line,{radius,damage}){
  if(!line.impact||line.contact.kind==='smoke'||m.field?.atBase?.(a))return
  const {point,start,hit}=line
  const back=Math.min(1,.05/Math.max(.01,line.length))
  const p={x:point.x+(start.x-point.x)*back,y:point.y+(start.y-point.y)*back,
    z:point.z+(start.z-point.z)*back+.06}
  for(const b of m.units){
    if(!b.hp||b.v||b===hit?.b||b.team===a.team)continue
    const distance=Math.hypot(p.x-b.x,p.y-b.y,p.z-altitude(b)-.65)
    if(distance>=radius||blocked(p,b,[],p.z,eye(b),m.field))continue
    hurt(m,b,a,damage*(1-distance/radius),false,p)
  }
  m.fx?.blast(p,radius,m.t,false,true)
  if(!m.fx)m.items.push({...p,kind:'flash',r:radius,end:m.t+.16})
}
export function blast(m,p,contact=p){
  const {a,kind}=p
  if(kind==='smoke'){m.items.push({...p,h:9,r:7,end:m.t+12});return}
  const [damage,lethal,r]=blasts[kind]||[0,0,4]
  m.field?.explosion?.(m,contact,r)
  if(damage)m.field?.blast?.(p,r)
  for(const b of m.units)if(b.hp&&!b.v){
    const d=Math.hypot(dist(p,b),p.z-altitude(b))
    if(p.suppress&&d<p.suppress&&b.team!==a.team&&m.field.clip(p,b,p.z+.25,eye(b))===1)
      b.suppressed=Math.max(b.suppressed||0,m.t+1.4)
    if(d<r&&damage&&(!m.field?.shieldBlast||m.field.clip(p,b,p.z+.15,eye(b))===1))hurt(m,b,a,d<=lethal?damage:100*(r-d)/(r-lethal),true,p)
  }
  for(const v of m.vehicles)if(v.hp){
    const d=Math.hypot(dist(p,v),p.z-altitude(v))
    if(d<(m.field?.blastRange?.(kind)??Math.max(4,r*.65)))armor(m,v,a,kind,d)
  }
  m.items.push({kind:'flash',x:p.x,y:p.y,z:p.z,r,end:m.t+.32})
  m.fx?.blast(contact,r,m.t)
}
// Project the unscattered shot into the current camera. Dispersion still
// consumes random numbers only at the instant of firing.
export function reticlePoint(m,a){
  const name=weapon(a)
  if(missile(name)&&a.tracking?.hp){
    const v=a.tracking
    return {x:v.x,y:v.y,z:altitude(v)+1}
  }
  if(name in blasts||missile(name)||!guns(a)&&a.slot===2){
    const kind=name in blasts||missile(name)?name:a.role?'at':'gl'
    return landingPoint(m,launch(a,kind,null,m.t))
  }
  const path=gunPath(a,name,a.yaw,a.pitch)
  const hit=aim(m,a,false,path.distance,path,a.human&&name==='Gatling')
  return lineOfFire(m,path,hit).point
}
// Spotting, knife reach and missile seekers use line of sight. Only gunfire
// samples target heights along the arc, with one final test for cover.
export function aim(m,a,onlyAir=false,range=450,path,lead=false){
  const origin=path?.from??seatPosition(a),start=path?.from.z??eye(a)
  const sx=path?.dx??Math.sin(a.yaw),sy=path?.dy??Math.cos(a.yaw)
  const rise=path?(path.end.z-start)/path.distance:Math.tan(a.pitch)
  const fall=path?path.drop/(path.distance*path.distance):0
  let target
  function check(b,r,h){
    const dx=b.x-origin.x,dy=b.y-origin.y
    const along=dx*sx+dy*sy
    if(along<0||along>range||Math.abs(dx*sy-dy*sx)>r)return
    const end=start+along*(rise-fall*along),z=end-altitude(b)
    if(z<(path?0:-.2)||z>h||!path&&blocked(origin,b,m.items,start,end,m.field))return
    range=along;target={b,z,d:along}
  }
  if(!onlyAir)for(const b of m.units)if(b.hp&&b.team!==a.team&&exposed(b))check(b,.48,eye(b)-altitude(b)+.35)
  for(const v of m.vehicles)if(v.hp&&v!==a.v&&crew(v)!==a.team&&(!onlyAir||v.air&&crew(v)!=null)){
    if(lead&&v.air&&v.z>0){
      const d=gunContact(path,v)
      if(d<range){range=d;target={b:v,d,z:2}}
    }else check(v,onlyAir?10:v.air?4:1.9,onlyAir?10:v.air?5:2.3)
  }
  if(onlyAir)m.field?.airTargets?.(m,check)
  if(m.field?.intersection&&path){
    const p=m.field.intersection(path.from,path.end,range/path.distance,path.drop)
    if(p)return {b:p.b,d:dist(origin,p),offset:p.offset}
  }
  return target
}
export function reload(m,a){
  if(a.v?.type==='gunship'&&!a.seat)return reloadPods(a.v,m.t)
  const w=a.ammo[a.slot]
  if(!guns(a)&&!a.reload&&w.gun&&w.left<w.max&&w.reserve){
    a.reload=m.t+w.gun[7]
    if(a.human)m.fx?.reload(a)
  }
}
export function act(m,a,input,dt){
  const station=mountOf(a)
  if(station)trainMount(a)
  const w=a.ammo[a.slot],mounted=guns(a),name=weapon(a)
  if(a.rescuing&&(name!=='Defibrillator'||a.v||a.drop||a.vault||a.reload))a.rescuing=null
  const pistol=a.human&&!mounted&&a.slot===1
  const queued=pistol&&a.pistolAt>0&&m.t<=a.pistolAt+1e-8
  if(a.pistolAt)a.pistolAt=0
  if(a.reload&&m.t>=a.reload){
    const n=Math.min(w.reserve,w.max-w.left)
    w.left+=n;w.reserve-=n;a.reload=0
  }
  if(a.role===0&&a.ammo[5].left<3&&m.t>=a.charge){a.ammo[5].left++;a.charge=m.t+20}
  if(input.spot){
    const b=aim(m,a)?.b
    if(b){
      if(m.field?.spot)m.field.spot(b)
      else b.mark=m.t+8
    }
  }
  if(input.trigger)for(const p of m.items)if(p.kind==='C4'&&p.a===a){
    p.end=0
    if(a.human)a.gesture={time:m.t,slot:4,detonate:true}
  }
  if(m.field?.holdFire?.(a,input,dt))return
  let lock
  if(missile(name)){
    if(a.human&&name!=='AAM')lock=trackAircraft(m,a,dt)
    else{
      lock=aim(m,a,true,name==='AAM'?800:400)?.b
      if(lock!==a.tracking){a.tracking=lock;a.lock=m.t+(name==='AAM'?1.5:2)}
      if(lock){lock.lock=m.t+.35;lock.emitter=a}
    }
    if(!lock||m.t<a.lock)return
  }
  if(!(input.fire||queued||a.rescuing)||!name||a.reload||a.vault)return
  // drive() finishes loading after the crew acts on this tick. Never
  // consume a leftover rocket on the same tick that fills both pods.
  if(name==='Rockets'&&a.v.rocketReady)return
  const ciws=name==='CIWS',timer=mounted?mountState(a):a
  if(pistol){
    // A click sampled a tick before reset may fire on the next tick.
    // Never build a backlog or borrow the primary weapon's cooldown.
    const wait=w.ready-m.t
    if(wait>1e-8){
      if(wait<=dt+1e-8&&w.left)a.pistolAt=w.ready
      return
    }
  }else if(mounted?mountWait(a,m.t)>1e-8:m.t+1e-8<Math.max(a.next,w.ready))return
  if(mounted?a.v.ammo[name]===0:!w.left){reload(m,a);return}
  if(mounted&&!ciws&&!(name in a.v.ammo)&&!(a.v.crewKit&&name==='HMG')){
    // Compute passive cooling on demand, including time spent unselected.
    timer.heat=passiveHeat(timer,m.t)+(station?.heat??.055)
    timer.updated=m.t
    if(timer.heat>=1){timer.next=m.t+coolingSeconds.mount;return}
  }
  const slot=mounted?-1:a.slot
  if(slot===4||slot===5){
    if(name==='Defibrillator'){
      const b=defibrillate(m,a,input.patient)
      if(!b||!revive(b,a,m.t))return
      if(!a.human)m.field?.tactics?.revived?.(a)
      if(b.human)m.fx?.tool(b,m.t,'shock')
      if(a.human&&m.report)m.report.revives++
      if(w.left===3)a.charge=m.t+20
    }else if(name==='Repair tool'){
      const v=nearest(a,m.vehicles,v=>v.hp&&v.hp<100&&(crew(v)??v.model)===a.team,6)
      if(!v)return
      const n=Math.min(100-v.hp,dt*5)
      v.hp+=n;a.repair+=n
      if(a.repair>=25){a.repair-=25;a.score+=30}
      if(a.human&&(!a.gesture||a.gesture.slot!==slot||m.t-a.gesture.time>.21)){
        a.gesture={time:m.t,slot}
        m.fx?.tool(a,m.t,'repair')
      }
      return
    }else if(name==='Binoculars'){
      const b=aim(m,a)?.b
      if(!b)return
      b.mark=m.t+8;w.ready=m.t+5
    }else{
      const kind=slot===5?'clay':['med','mine','ammo','C4'][a.role]
      const pack=kind==='med'||kind==='ammo'
      if(pack)w.ready=m.t+15
      else {
        const prior=m.items.filter(p=>p.kind===kind&&p.a===a)
        if(prior.length>=w.max)m.items.splice(m.items.indexOf(prior[0]),1)
      }
      m.items.push({a,kind,x:a.x,y:a.y,z:altitude(a),yaw:a.yaw,end:pack?m.t+20:Infinity,
        mag:m.t+magazineInterval,extra:m.t+equipmentInterval})
    }
    if(a.human){
      a.gesture={time:m.t,slot}
      m.fx?.tool(a,m.t,name==='Defibrillator'?'shock':'reload')
    }
    w.left--;a.next=m.t+.35;return
  }
  a.inv=0;a.noise=m.t+1;a.fired=m.t
  a.firedSlot=slot
  if(a.human&&slot>=3){
    a.gesture={time:m.t,slot}
    m.fx?.tool(a,m.t,slot===6?'swipe':'reload')
  }
  if(mounted){
    timer.fired=m.t;a.firedWeapon=name
    if(ciws){
      const v=a.v
      v.ciwsHeat=Math.min(1,v.ciwsHeat+.036)
      if(v.ciwsHeat>=1)v.vent=m.t+coolingSeconds.ciws
    }else if(name in a.v.ammo){
      a.v.ammo[name]--
      if(name==='Rockets'&&!a.v.ammo.Rockets)reloadPods(a.v,m.t)
      if(name==='SAM')a.v.refill=m.t+6
    }
  }else w.left--
  m.fx?.shot(a,name,m.t)
  m.field?.onShot?.(a,slot)
  if(slot===6){
    const b=aim(m,a,false,2)?.b
    if(b&&!b.seats)hurt(m,b,a,100)
    a.next=m.t+1;return
  }
  if(slot===2||slot===3||missile(name)||name in blasts){
    const kind=slot===3?(a.role===3?'smoke':'frag'):slot===2&&!lock?(a.role?'at':'gl'):name
    m.shots.push(launch(a,kind,lock,m.t))
    timer.next=m.t+(name==='Cannon'?4:name==='Rockets'?.18:1)
    if(slot===2&&a.role===1&&w.left){
      w.ready=a.next=m.t+launcherSeconds
      if(a.human)m.fx?.reload(a,launcherSeconds)
    }
    return
  }
  const g=station?.gun??(mounted?[name,35,20,100,350,ciws?1200:700]:w.gun)
  if(pistol)w.ready=m.t+pistolCycle
  else timer.next=m.t+60/g[5]
  if(!a.human&&input.gunTarget?.hp){
    const b=input.gunTarget.v||input.gunTarget
    leadGun(a,name,b,observedVelocity(b),input.miss)
    if(station)trainMount(a)
  }
  const spread=(input.zoom?.001:.004)*(a.prone&&a.role===2?.4:1)*(a.suppressed>m.t?2:1)
  const yaw=a.yaw+(m.random()-.5)*spread,pitch=a.pitch+(m.random()-.5)*spread
  if(a.human&&m.report)m.report.rounds++
  fireBullet(m,a,name,yaw,pitch,slot,station?.splash,g)
}
function bulletImpact(m,q,line){
  const {a,name,slot,role,splash}=q
  if(a.human&&m.report&&line.hit)m.report.hits++
  if(splash)burst(m,a,line,splash)
  if(line.contact.o?.breakable)m.field?.hit?.(line.contact.o,!!splash,line.point,line.start,a)
  else if(line.contact.o?.propId!=null)m.field?.strikeProp?.(line.contact.o,!!splash,line.point)
  const hit=line.hit
  if(!hit)return
  const {b,d,z:h}=hit
  if(m.field?.onHit?.(m,hit,line.point))return
  if(b.seats){armor(m,b,a,name,0,q);return}
  const sniper=slot===0&&role===3
  const g=q.g
  const head=h>eye(b)-altitude(b)-.12
  const amount=g[1]+(g[2]-g[1])*clamp((d-g[3])/(g[4]-g[3]),0,1)
  hurt(m,b,a,amount*(head?(sniper?2.5:2):h<.65?.85:1),head)
  if(!slot&&role===2)b.suppressed=m.t+1
}
export function effects(m,dt){
  advanceBullets(m,bulletImpact)
  m.fx?.advance(m)
  if(m.traces?.length)m.traces=m.traces.filter(s=>m.t<s.time+s.duration+.08)
  m.shots=m.shots.filter(p=>{
    if(p.lock){
      const v=p.lock
      if(!v.hp||intercepted(v,m.t))return false
      v.threat=m.t+.3
      const dz=altitude(v)+1-p.z,d=Math.hypot(dist(p,v),dz)||1
      p.vx=(v.x-p.x)*210/d;p.vy=(v.y-p.y)*210/d;p.vz=dz*210/d
    }else if(p.kind==='TOW'&&(!p.airframe||p.a.v===p.airframe)){
      const horizontal=170*Math.cos(p.a.pitch)
      p.vx=Math.sin(p.a.yaw)*horizontal;p.vy=Math.cos(p.a.yaw)*horizontal;p.vz=Math.sin(p.a.pitch)*170
    }
    const old={x:p.x,y:p.y,z:p.z}
    if(m.traces&&!p.thrown){
      p.trail??=[]
      p.trail.push(old)
      if(p.trail.length>6)p.trail.shift()
    }
    p.x+=dt*p.vx;p.y+=dt*p.vy;p.z+=dt*(p.vz-.5*dt*p.g);p.vz-=dt*p.g
    // Thrown grenades keep their fuse. Drop at a wall or rest on the
    // first horizontal surface, including a roof or a window sill.
    if(p.thrown&&m.field?.clipThrows){
      const u=m.field.clip(old,p,old.z,p.z)
      if(u<1){
        p.x=old.x+(p.x-old.x)*u*.96;p.y=old.y+(p.y-old.y)*u*.96;p.z=old.z+(p.z-old.z)*u*.96
        p.vx=p.vy=0;p.vz=Math.min(p.vz,0)
      }
    }else if(p.thrown&&(p.vx||p.vy||p.vz)){
      const dx=p.x-old.x,dy=p.y-old.y,dz=p.z-old.z
      const zone=landscapeAt(old.x)
      let end=zone?.clipSpans?.(old,p,old.z,dz,0,1)??1
      for(const o of zone?.buildings??[]){
        if(Math.abs(o.x-old.x)>o.r+2+Math.abs(dx)||Math.abs(o.y-old.y)>o.r+Math.abs(dy))continue
        end=throughShell(o,old,dx,dy,old.z,dz,0,end)
      }
      if(end<1){
        const t=Math.max(0,end-.001)
        p.x=old.x+t*dx;p.y=old.y+t*dy;p.z=old.z+t*dz
        p.vx=p.vy=p.vz=0
      }
    }
    const floor=p.z<surface(p)-.8?terrainHeight(p.x,p.y):surface(p)
    if(p.thrown&&p.z<=floor){p.z=floor;p.vz=p.vx=p.vy=0}
    if(p.thrown&&m.t<p.end)return true
    const impact=p.thrown?null:collision(m,p,old,p)
    if(!impact&&m.t<p.end)return true
    if(impact){
      const v=impact.vehicle
      // Apply direct damage at the vehicle's centre as before. The flash,
      // debris and audio stay on the struck side, at the actual hit height.
      p.x=v?v.x:impact.x;p.y=v?v.y:impact.y;p.z=v?altitude(v):impact.z
    }
    if(p.kind!=='gl'||m.t>=p.armed)blast(m,p,impact||p)
    return false
  })
  // Advance from the scheduled pulse, never from the frame that observed it.
  // Include the 20 s pulse before expiry, allowing for accumulated clock error.
  const supplyTime=m.t+1e-8
  for(const p of m.items){
    const a=p.a
    if(p.kind==='mine'&&m.vehicles.some(v=>v.hp&&!v.air&&crew(v)===1-a.team&&dist(v,p)<3))p.end=0
    if(p.kind==='clay'&&m.units.some(b=>b.hp&&!b.v&&b.team!==a.team&&dist(p,b)<6&&Math.abs(angle(bearing(p,b)-p.yaw))<.524))p.end=0
    if(!p.end){blast(m,p);continue}
    if(p.kind!=='ammo'&&p.kind!=='med')continue
    const mag=supplyTime>=p.mag,extra=supplyTime>=p.extra
    if(p.kind==='ammo'&&!mag&&!extra)continue
    for(const b of m.units)if(b.team===a.team&&b.hp&&!b.v&&dist(p,b)<3){
      if(m.field?.support&&m.field.clip(p,b,p.z+.18,altitude(b)+.55)<1)continue
      if(p.kind==='med'){
        const n=Math.min(10*dt,100-b.hp)
        b.hp+=n
        if(a!==b&&(a.heal+=n)>=100){a.score+=20;a.heal-=100}
      }else{
        if(mag)for(const w of b.ammo.slice(0,2)){
          const capacity=w.max*(w.gun[8]-1)
          if(w.reserve>=capacity)continue
          w.reserve=Math.min(capacity,w.reserve+w.max)
          if(a!==b)a.score+=20
          break
        }
        if(extra)for(const w of b.ammo.slice(2,5))if(w&&w.left<w.max){
          if(m.field?.canRefill&&w===b.ammo[3]){
            if(!m.field.canRefill(b))continue
            b.lastGrenade=m.t
          }
          w.left++;break
        }
      }
    }
    if(mag)p.mag+=magazineInterval
    if(extra)p.extra+=equipmentInterval
  }
  m.items=m.items.filter(p=>p.end>(p.kind==='ammo'?supplyTime:m.t))
}
