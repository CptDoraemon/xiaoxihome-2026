import {rules,dist,kit,roster} from './config.js'
import {factions} from './factions.js'
export function match(team=0,role=0,aa=false,level=1,random=Math.random,{size=32,sites=[],tickets=rules.tickets}={}){
  if(!Number.isInteger(size)||size<1||size>roster.length)throw Error('Invalid team size')
  const m={team,role,aa,level,random,t:0,tickets:[tickets,tickets],loss:[0,0],events:[],units:[],vehicles:[],items:[],shots:[],
    flags:sites.map((p,i)=>({...p,i,owner:p.owner??null,bar:p.owner==null?0:p.owner*2-1,count:[0,0]}))}
  for(const side of [0,1]){
    const roles=roster.slice()
    if(team===side){roles[roles.indexOf(role)]=0;roles[0]=role}
    let engineers=0
    for(let i=0;i<size;i++){
      const human=team===side&&!i
      const a={team:side,i,human,squad:i>>2,role:roles[i],aa:human?aa:roles[i]===1&&++engineers> (team===side&&role===1&&!aa?4:5),
        name:human?'You':factions[side]+String(i+1).padStart(2,'0'),score:0,kills:0,deaths:0}
      m.units.push(a)
      if(human)m.me=a
    }
  }
  return m
}
export function spawn(m,a,p){
  a.swim=false
  a.landing=a.gesture=null
  a.lean=0;a.burst=false;a.stamina=1;a.vault=null;a.killer=null;a.lethalRange=null
  a.fired=-10;a.firedSlot=null;a.pistolAt=0
  a.low=a.ignoreCrouch=false
  a.loss=a.fellAt=a.recovery=a.deathReason=a.rescuing=null
  a.fallSide=1
  if(a.human){a.role=m.role;a.aa=m.aa}
  const {x,y,yaw}=m.field?.spawnPose?.(a,p)??p
  Object.assign(a,{x,y,z:0,vz:0,hp:100,down:0,dead:0,
    yaw:yaw??(a.team?Math.PI:0),pitch:0,inv:m.t+2,ammo:kit(a.team,a.role,a.aa),slot:0,next:m.t,reload:0,mark:0,
    assists:new Map(),outside:0,target:null,think:m.t+(a.i%6)/60,input:{},order:null,prone:false,jumpHeld:false,drop:null,lock:0,tracking:null,heal:0,repair:0,noise:0})
}
export function available(m,team){
  if(m.field?.available)return m.field.available(team)
  const list=m.flags.filter(p=>p.owner===team&&!p.count[1-team])
  return [...(m.field?.spawnSites?.(team)??[]).filter(p=>p.owner===team||p.team===team),...list]
}
export function canDeploy(m,site){
  const a=m.me
  return m.field?.choose?!!m.field.choose(site,a.team,a.i):available(m,a.team).includes(site)
}
export function redeploy(m,site,role,aa,ride){
  const a=m.me
  if(!a.dead||a.dead>m.t||!canDeploy(m,site))return false
  m.role=role;m.aa=aa
  if(m.field?.deploy)return m.field.deploy(a,site,ride)
  spawn(m,a,site)
  return true
}
export function leave(a){
  if(a.v){
    a.v.seats[a.seat]=null
    a.v=null
    a.seat=-1
    a.tracking=null
    a.lock=0
  }
}
export function kill(m,a,killer,reason){
  if(a.dead)return
  if(a.human){
    a.killer=killer
    a.deathReason=reason||(a.down?'Bled out':a.v?'Vehicle destroyed':killer?'Run over':'Out of bounds')
    if(a.down)a.fellAt=null
  }
  leave(a)
  a.dead=m.t+rules.respawn
  a.drop=null
  a.hp=a.down=0
  a.rescuing=null
  a.deaths++
  if(m.field?.death)m.field.death(a,killer)
  else m.tickets[a.team]--
  if(killer&&killer.team!==a.team){
    killer.kills++;killer.score+=100
    if(killer.human&&m.report){
      const r=m.report
      r.longest=Math.max(r.longest,a.lethalRange??dist(killer,a))
      r.streak=Math.max(r.streak,++r.chain)
    }
  }
  if(a.human&&m.report)m.report.chain=0
  for(const [other,n] of a.assists)if(other!==killer&&other.team!==a.team&&n>=30){
    other.score+=50
    if(other.human&&m.report)m.report.assists++
  }
  m.events.unshift({t:m.t,killer:killer?.name||'Out of bounds',source:killer?.team,victim:a.name,target:a.team})
  m.events.length=Math.min(5,m.events.length)
}
export function hurt(m,a,k,dmg,fatal=false,blast){
  if(!a.hp||a.inv>m.t||(k!==a&&a.team===k.team))return
  a.hit=m.t+.4;a.from=Math.atan2(k.x-a.x,k.y-a.y)
  k.confirm=m.t+.18
  a.assists.set(k,(a.assists.get(k)||0)+dmg)
  if(k.human&&k!==a&&m.report)m.report.damage+=Math.min(dmg,a.hp)
  a.hp=Math.max(0,a.hp-dmg)
  if(a.hp)return
  a.lethalRange=dist(k,a)
  a.lean=0;a.burst=false;a.vault=null
  a.fellAt=m.t;a.recovery=a.rescuing=null
  a.fallSide=Math.sin(a.from-a.yaw)>0?1:-1
  m.fx?.fall?.(a,m.t,blast)
  leave(a)
  if(fatal)kill(m,a,k,blast?'Explosion':'Headshot')
  else {a.down=m.t+rules.down;a.killer=k}
}
export function revive(a,k,t){
  if(!a.down||a.team!==k.team)return false
  if(t!=null)a.recovery={at:t,fellAt:a.fellAt??a.down-rules.down,medic:k.name}
  a.fellAt=null
  a.hp=50;a.down=0;a.killer=null;a.lethalRange=null;a.assists.clear();k.score+=100
  return true
}
