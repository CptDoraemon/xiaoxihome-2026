import {addVehicle,resetVehicle} from './vehicles.js'
import {dispense} from './flares.js'
import {leave} from './rules.js'
import {bearing,clamp,dist} from './config.js'
import {altitude,ground} from './elevation.js'
import {launch,eye} from './ballistics.js'
import {effects} from './combat.js'
import {fireBullet} from './bullets.js'

const coverGun=['Autocannon',14,8,50,240,600]

// Scripted pilots are not members of either infantry roster. Projectiles still
// go through the same swept collision, weapon damage and kill attribution.
function platform(m,type,p,owner,respawn){
  const v=addVehicle(m,{...p,owner,id:type==='aa'?'AA':'AIR'},type,0,0)
  Object.assign(v,{managed:true,lockCrew:true,uncrewed:v.air,respawn})
  v.pad.id=p.id
  v.automatic={team:owner,v,seat:0,name:type==='aa'?'SAM':'Escort',score:0,kills:0,yaw:0,pitch:0,next:0}
  return v
}
function ready(m,v){
  if(!v.hp&&m.t>=v.ready-1e-7){
    resetVehicle(v)
    Object.assign(v.automatic,{next:m.t+1,target:null})
  }
  return !!v.hp
}
function fire(m,v,target,kind,delay,suppress=0){
  const a=v.automatic
  Object.assign(a,{x:v.x,y:v.y,z:v.z,yaw:bearing(v,target)})
  a.pitch=Math.atan2(altitude(target)+1-eye(a),dist(v,target))
  v.yaw=a.yaw
  if(a.next>m.t)return
  a.fired=m.t;a.firedWeapon=kind;a.next=m.t+delay
  const round=launch(a,kind,kind==='SAM'?target:null,m.t)
  if(suppress)round.suppress=suppress
  m.shots.push(round)
  m.fx?.shot(a,kind,m.t)
  return true
}

// Call after objective resolution. An expired timer never wins a tie with shutdown.
export function samBattery(m,positions,{team=1,respawn=45,damage={at:50,Rockets:25}}={}){
  const sites=positions.map(p=>{
    const v=platform(m,'aa',p,team,respawn)
    v.damage=damage
    return v
  })
  function update(enabled,targets,dt){
    for(const v of sites){
      const a=v.automatic
      if(v.offline)continue
      if(!enabled){
        if(v.seats[0])leave(v.seats[0])
        v.uncrewed=true;v.ready=Infinity;v.offline=true;v.ammo.SAM=0;v.refill=Infinity
        a.target=null
        continue
      }
      if(!ready(m,v))continue
      v.ciwsHeat=Math.max(0,v.ciwsHeat-dt*(v.vent>m.t?.64:.19))
      if(!v.ammo.SAM&&m.t>=v.refill)v.ammo.SAM=2
      if(v.seats[0]||!v.ammo.SAM){a.target=null;continue}
      let best,range=550
      for(const b of targets){
        const d=dist(b,v)
        if(!b.hp||!b.air||b.model===team||d>=range||m.field.clip?.(v,b,altitude(v)+2.42,altitude(b)+1)<1)continue
        best=b;range=d
      }
      if(best!==a.target){a.next=Math.max(m.t+2,a.next,v.mounts[0][0].next);a.target=best}
      if(best&&fire(m,v,best,'SAM',4)){
        v.mounts[0][0].next=a.next
        if(!--v.ammo.SAM)v.refill=m.t+6
      }
    }
  }
  return {sites,update}
}

export function airAssault(m,{guns,escorts,landing,enabled,flightTime=15,escortHeight=23,approachCamera,formation,orbit,follow=false}){
  const battery=samBattery(m,guns)
  const pair=escorts.map(p=>platform(m,'gunship',p,0,orbit?.reserve??60))
  if(orbit)for(const v of pair){
    v.coverGunner={team:0,v,seat:1,role:2,name:'Escort',kills:0,score:0,
      yaw:0,pitch:0,fired:-1,next:0,left:0}
  }
  const lifts=landing.map(p=>platform(m,'lift',p,0,Infinity))
  const previous=m.field.protected
  m.field.protected=v=>lifts.includes(v)||v.offline||previous?.(v)
  const squad=m.units.filter(a=>!a.team)
  const groups=landing.map(p=>squad.filter(a=>a.transport===p.id))
  const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
  // Follow a real seat, including later waves if the squad order changes.
  const seat=groups.findIndex(group=>group.includes(m.me))
  const startAt=i=>5+i%2*3
  lifts.forEach((v,i)=>v.ropeAt=startAt(i))
  const exit=seat<0?0:startAt(seat)+Math.floor(groups[seat].indexOf(m.me)/2)*1.25
  const touchdown=exit+2.8
  // Keep the landing assignments stable even when the player swaps aircraft.
  function insert(){
    const t=m.t
    for(const [i,v] of lifts.entries()){
      const start=startAt(i),approach=clamp(1-t/start,0,1),leave=clamp((t-flightTime)/5,0,1)
      v.y=v.pad.y-approach*65+leave*65
      v.z=12+approach*14+leave*22
      if(formation)formation(v,i,approach,leave)
      if(leave>=1)v.hp=0
      if(t>flightTime)continue
      groups[i].forEach((a,j)=>{
        const wave=Math.floor(j/2),elapsed=t-start-wave*1.25
        const side=j%2?1:-1,u=clamp(elapsed/2.8,0,1)
        const grip=smooth((elapsed+.46)/.4)*(1-smooth((u-.9)*10))
        const clear=smooth((elapsed-2.8)/.7)
        a.x=v.x+side*(1.81+.19*smooth((elapsed+.6)*2)+.24*grip+clear*wave*1.68)
        const lane=wave===0?1.5:wave===1?-1.5:0
        const spread=smooth((elapsed-2.55)/.68)*(1-smooth((elapsed-5.2)/.85))
        a.y=v.y+([0,-1,1][wave]??0)*(1-smooth((elapsed+.6)*2))-.32*grip+lane*spread
        a.z=(1-smooth(u))*(altitude(v)+1-ground(a.x,a.y))
        a.rappel=grip?side*grip:0
        a.brace=elapsed>2.65&&elapsed<3.21?Math.sin(Math.PI*(elapsed-2.65)/.56):0
        a.inv=flightTime+1
      })
    }
  }
  function fly(v,i){
    if(!orbit){
      v.y=v.pad.y+Math.sin(m.t*.21)*19
      v.z=escortHeight+3*Math.sin(m.t*.37+i)
      return
    }
    const {x,y,rx,ry,period,phases}=orbit,w=2*Math.PI/period
    const angle=m.t*w+phases[i],s=Math.sin(angle),c=Math.cos(angle)
    v.x=x+rx*s;v.y=y-ry*c
    v.z=escortHeight+4*Math.sin(2*angle)-ground(v.x,v.y)
    v.speed=w*Math.hypot(rx*c,ry*s)
    v.roll=-.12-.12*c*c
    v.pitch=-.09+.04*s
    v.yaw=bearing(v,m.flags[0])
  }
  pair.forEach(fly)
  function exposed(v,clearance){
    let best,score=-Infinity
    for(const b of m.units){
      if(!b.team||!b.hp||b.v||b.inv>m.t||b.down||b.y>m.flags[0].max)continue
      if(!m.field.inside(b,m.flags[0])&&!(orbit&&b.fired>m.t-2))continue
      if(squad.some(a=>a.hp&&dist(a,b)<clearance)||m.field.clip(v,b,altitude(v)+2,eye(b))<1)continue
      const value=(b.fired>m.t-2?100:0)-dist(b,m.flags[0])-.05*dist(v,b)
      if(value>score){score=value;best=b}
    }
    return best
  }
  function cover(v){
    const a=v.coverGunner
    if(!a||m.t<a.next)return
    const b=exposed(v,6)
    if(!b||dist(v,b)>260){a.left=0;a.next=m.t+.32;return}
    if(!a.left)a.left=5
    Object.assign(a,{x:v.x,y:v.y,z:v.z,yaw:bearing(v,b),fired:m.t,firedWeapon:'Autocannon'})
    const d=dist(v,b)
    a.pitch=Math.atan2(altitude(b)+.92-eye(a),d)
    // Traverse across the firing position. The normal bullet solver handles
    // flight time, obstruction, hit attribution and support-fire suppression.
    fireBullet(m,a,'Autocannon',a.yaw+(a.left-3)*.72/d,a.pitch,0,null,coverGun)
    m.fx?.shot(a,'Autocannon',m.t)
    a.left--
    a.next=m.t+(a.left>0?.1:4.6)
  }
  function update(m,dt,staging){
    const active=enabled()
    if(m.t>flightTime&&m.t<flightTime+6)insert()
    if(active)pair.forEach((v,i)=>{if(ready(m,v))fly(v,i)})
    battery.update(active,pair,dt)
    for(const [i,v] of pair.entries()){
      if(!active){v.hp=0;v.ready=Infinity;continue}
      if(!v.hp)continue
      const target=battery.sites[i].hp?battery.sites[i]:battery.sites[1-i]
      if(v.threat>m.t)dispense(v,m.t,m.fx)
      const pilot=v.automatic
      if(target.hp)v.yaw=bearing(v,target)
      if(!staging)cover(v)
      if(pilot.next>m.t)continue
      // Alternate cover and anti-air runs. Hold fire near friendly troops.
      if(!staging&&(!target.hp||orbit&&Math.floor(m.t/5)%2===i)){
        const best=exposed(v,10)
        if(best&&fire(m,v,best,'Rockets',6,orbit?11:0))continue
      }
      if(target.hp&&m.field.clip(v,target,altitude(v)+2,altitude(target)+1)===1)
        fire(m,v,target,'Rockets',staging?(orbit&&m.t>flightTime*.5?5.5+i*.8:10):4)
    }
    if(staging&&active)effects(m,dt)
  }
  // Camera choices never change the shared insertion timeline or the player's aim.
  const insertion={follow:follow&&seat>=0,exit,touchdown,mode:0,yaw:0,pitch:0,until:flightTime}
  function openingKey(key){
    if(m.t>=flightTime||!enabled())return false
    if(key==='KeyC')insertion.mode=(insertion.mode+1)%3
    else if(key==='Space')insertion.mode=2
    else return false
    insertion.yaw=insertion.pitch=0
    return true
  }
  function openingLook(dx,dy){
    if(m.t>=flightTime||!enabled())return false
    insertion.yaw=clamp(insertion.yaw+dx,-1.45,1.45)
    insertion.pitch=clamp(insertion.pitch-dy,-.72,.48)
    return true
  }
  function followSoldier(lead,view){
    const a=m.me,t=m.t,{yaw,pitch}=insertion
    const approach=smooth((t-.6)/(exit-1.3))
    const out=smooth((t-exit+.45)/1.2),down=smooth((t-exit)/2.8)
    const settle=smooth((t-touchdown)/1.8)
    const take=smooth((t-flightTime+2)/1.8),hold=1-take
    const side=a.x<lead.x?-1:1
    const dip=.21*(a.brace||0)
    // Start above and behind the assigned aircraft. Close in from outside
    // the rotor disk, then settle behind the shoulder and blend to eye level.
    const lateral=side*(14-11.6*approach-1.55*down+.32*settle)
    const trail=25-22.8*approach+.84*down+1.27*settle
    const sway=.033*Math.sin(t*6)*out*(1-settle)
    const angle=Math.atan2(-lateral,trail)
    return {...view,subject:take>.82?a:null,
      x:a.x+(lateral+sway)*hold,y:a.y-trail*hold,
      z:eye(a)+(10*(1-approach)+.24+out*.56+.22*settle-dip)*hold,
      yaw:(angle*(.7+.22*approach-.58*settle)+yaw)*hold+a.yaw*take,
      pitch:(pitch-.21-.37*out+.43*down+.12*settle+.05*(1-approach))*hold+a.pitch*take,
      roll:hold*(side*.053*(1-approach)+sway*.47),fov:54+10*approach+9*out-8*settle}
  }
  function openingCamera(reduced){
    if(m.t>=flightTime||!enabled())return
    const lead=lifts.find(v=>v.pad.id===m.me.transport)??lifts[0]
    const side=lead.pad.x>landing[0].x?1:-1
    const {mode,yaw,pitch}=insertion
    if(mode===1&&!reduced&&!m.team&&m.t>=5+lifts.indexOf(lead)%2*3){
      const a=m.me,u=clamp((flightTime-m.t)*.75,0,1)
      // Follow the assigned rope, including a small landing compression.
      const dip=.16*Math.sin(Math.PI*clamp((.95-a.z)/.95,0,1))
      return {intro:true,subject:a,x:a.x,y:a.y+.32,z:eye(a)-dip,
        yaw,pitch:pitch-.52*u,roll:0,fov:76}
    }
    if(mode===1&&!reduced){
      // Offset beyond the cabin and rope, facing along the aircraft's flank.
      return {intro:true,x:lead.x+side*3.8,y:lead.y+1.8,z:altitude(lead)+1.85,
        yaw:yaw-side*.19,pitch:pitch-.33,roll:0,fov:79}
    }
    const follow=reduced?0:clamp(1-m.t/flightTime,0,1)
    const view={intro:true,x:lead.pad.x+side*(19+follow*10),y:lead.pad.y-32-follow*66,
      z:ground(lead.pad.x,lead.pad.y)+18+follow*11,yaw:yaw-side*.47,pitch:pitch-.31,roll:0,fov:65}
    if(!reduced&&mode===0&&insertion.follow)return followSoldier(lead,view)
    return !reduced&&mode===0&&approachCamera?approachCamera(view,m.t,insertion):view
  }
  return {insert,afterStep:update,battery,escorts:pair,lifts,openingCamera,openingKey,openingLook,insertion}
}
