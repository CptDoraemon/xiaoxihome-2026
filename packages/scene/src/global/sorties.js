import {rangeSite,rangeCarrier,practiceDeck} from './training-data.js'
import {angle,bearing,dist,clamp} from './config.js'
import {ground,altitude} from './elevation.js'
import {deckHeight} from './training-data.js'
import {addVehicle,selectMount} from './vehicles.js'
import {launch} from './ballistics.js'

const X=rangeSite.x
export const missions={
  evasion:['Missile evasion','Survive two launches. Wait for MISSILE, then dispense flares. A lock alone is harmless.'],
  dogfight:['Dogfight','Destroy the weaving fighter. Lead with the cannon or hold the target in your missile sight. Watch for return fire.'],
  strike:['Precision bombing','Release one bomb over the orange bullseye. Hold your course and use the release countdown. Score within 20 m.'],
  carrier:['Carrier landing','Use small pitch corrections to follow the green path. Aim for the wires at 126–234 km/h, under 6 m/s descent and 10° bank. Fine steering is active.']
}
const names={evasion:'EVADE',strike:'STRIKE',carrier:'RECOVERY',dogfight:'INTERCEPT'}
const landing={x:rangeCarrier.x-6,y:rangeCarrier.y-67,z:deckHeight}
const target={x:X-189,y:164,z:rangeSite.height}
function pose(v,x,y,z,speed,pitch=0){
  Object.assign(v,{x,y,z:z-ground(x,y),speed,throttle:speed/95,pitch,yaw:0,autoClimb:false})
}
function event(q,t,label,tone='gold'){
  q.events.push({t,label,tone})
}
// A bounded tactical recording. Each trail has independent birth/death times,
// so a defeated missile cannot reappear between two samples.
function sample(track,t,b,z){
  const prev=track.at(-1)
  if(!prev||prev.t<t)track.push({t,x:b.x,y:b.y,z})
}
function capture(m,q,force=false){
  const t=m.t
  if(!force&&t<q.next)return
  q.next=t+1/15-.0001
  sample(q.flight,t,q.jet,altitude(q.jet))
  if(q.enemy)sample(q.opponent,t,q.enemy,altitude(q.enemy))
  for(const [p,points] of q.weapons)if(m.shots.includes(p))sample(points,t,p,p.z)
}
export function startSortie(m,id){
  if(!Object.hasOwn(missions,id))return
  const a=m.me,v=a.v
  const q=m.range.sortie={id,title:missions[id][0],tag:names[id],jet:v,next:0,flight:[],opponent:[],
    events:[],weapons:new Map(),wave:0,countered:0,damage:0,deadline:22}
  m.range.gates=[]
  if(id==='carrier'){
    q.goal=landing
    pose(v,landing.x,landing.y-660,deckHeight+46,53,-.049)
  }else if(id==='strike'){
    q.goal=target
    pose(v,target.x,-690,111,76)
    selectMount(a,2)
  }else if(id==='evasion'){
    pose(v,X+95,-780,126,69)
    q.sites=[{x:X+377,y:-185},{x:X-263,y:364}]
    q.deadline=20
  }else{
    pose(v,X,-780,134,65)
    q.deadline=44
    const b=q.enemy=addVehicle(m,{x:X,y:0,owner:1-a.team},'jet',0,-571)
    b.targetDrone=b.uncrewed=true;b.wreckLife=5
    moveFighter(b,0)
  }
  Object.assign(a,{x:v.x,y:v.y,z:v.z,pitch:v.pitch,yaw:v.yaw})
  capture(m,q,true)
}
function moveFighter(b,t){
  // Fly a racetrack with a gentle weave, then turn back across the range.
  const u=t*.098,phase=t*.53
  const vx=530*Math.sin(u)*.098+38*.53*Math.cos(phase),vy=601*.098*Math.cos(u),vz=3.5*Math.cos(t*.35)
  pose(b,X+530*(1-Math.cos(u))+38*Math.sin(phase),-571+601*Math.sin(u),
    134+10*Math.sin(t*.35),Math.hypot(vx,vy,vz),Math.atan2(vz,Math.hypot(vx,vy)))
  b.vector={x:vx,y:vy,z:vz}
  b.yaw=Math.atan2(vx,vy);b.roll=.38-.43*Math.sin(phase)
}
export function finish(m,label,pass=false,detail=''){
  const q=m.range.sortie
  if(q.result)return
  capture(m,q,true)
  q.result={label,pass,detail,duration:m.t}
  event(q,m.t,label,pass?'mint':'red')
}
export function beforeFlight(m){
  const q=m.range.sortie,t=m.t,v=q.jet
  if(q.enemy)moveFighter(q.enemy,t)
  if(q.id==='carrier'){
    q.touch={sink:-v.speed*Math.sin(v.pitch),bank:Math.abs(angle(v.roll)),heading:Math.abs(angle(v.yaw))}
  }
  if(!q.sites&&!q.enemy)return
  const at=(q.enemy?6:3)+q.wave*11
  if(q.wave>=(q.enemy?3:2)||t<at-2)return
  const site=q.enemy||q.sites[q.wave]
  v.emitter=site;v.lock=t+.2
  if(t<at)return
  const shooter={...site,v:q.enemy,team:1-m.team,name:q.enemy?'Bandit':'Range SAM',score:0,kills:0,
    pitch:0,yaw:bearing(site,v)}
  const s=launch(shooter,q.enemy?'AAM':'SAM',v,t)
  if(!q.enemy)s.z=ground(site.x,site.y)+6
  m.shots.push(s)
  q.wave++
  event(q,t,'Missile '+q.wave+' launched','red')
}
export function logShots(m){
  const q=m.range.sortie
  for(const p of m.shots){
    if(q.weapons.has(p))continue
    q.weapons.set(p,[{t:m.t,x:p.x,y:p.y,z:p.z}])
    if(p.kind==='Bomb'&&p.a===m.me)event(q,m.t,'Bomb away')
    if(p.kind==='AAM'&&p.a===m.me)event(q,m.t,'Fox two','mint')
  }
  const decoy=q.jet.decoy
  if(decoy&&q.salvo!==decoy){
    q.salvo=decoy;q.broken=0
    event(q,m.t,'Flares released')
  }
}
export function afterFlight(m){
  const q=m.range.sortie,v=q.jet,t=m.t
  for(const [p,path] of q.weapons){
    if(path.done||m.shots.includes(p))continue
    sample(path,t,p,p.z)
    path.done=true
    if(p.kind==='Bomb'&&p.a===m.me&&q.id==='strike'){
      const miss=dist(p,target)
      return finish(m,miss<=20?'On target':'Off target',miss<=20,miss.toFixed(1)+' m from centre')
    }
  }
  if(q.salvo&&q.salvo.broken>q.broken){
    q.countered+=q.salvo.broken-q.broken;q.broken=q.salvo.broken
    event(q,t,'Missile defeated','mint')
  }
  if(q.damage<100-v.hp){
    q.damage=100-v.hp
    event(q,t,'Airframe hit','red')
  }
  capture(m,q)
  if(!v.hp||!m.me.hp)return finish(m,'Aircraft lost')
  if(m.me.v!==v)return finish(m,'Bailed out')
  if(Math.abs(v.x-X)>1850||Math.abs(v.y)>2100)return finish(m,'Outside range')
  if(q.id==='carrier'){
    if(!v.z){
      const {sink,bank,heading}=q.touch
      const onDeck=practiceDeck(v.x,v.y)&&Math.abs(v.x-landing.x)<=10&&Math.abs(v.y-landing.y)<=37
      const good=onDeck&&sink<=6&&bank<=.175&&heading<=.21&&v.speed>=35&&v.speed<=65
      const label=good?'Wire caught':!onDeck?'Missed wires':sink>6?'Hard landing':
        heading>.21||bank>.175?'Wings not level':'Check speed'
      return finish(m,label,good,Math.round(v.speed)+' m/s  ·  '+sink.toFixed(1)+' m/s descent  ·  '+Math.round(bank*57.3)+'° bank')
    }
    if(v.y>landing.y+90)return finish(m,'Wave off',false,Math.round(altitude(v)-deckHeight)+' m above deck')
  }else if(!v.z)return finish(m,'Flight ended')
  if(q.enemy&&!q.enemy.hp)return finish(m,'Bandit down',true)
  if(q.sites&&q.wave===2&&!m.shots.some(p=>p.lock===v))
    return finish(m,q.countered===2?'Clean escape':'Threats cleared',true,q.countered+' / 2 missiles defeated by flares')
  if(t>=q.deadline)finish(m,'Time expired')
}
export function sortieInfo(m){
  const q=m.range.sortie,v=q.jet
  if(q.id==='carrier'){
    const remaining=landing.y-v.y
    const slope=altitude(v)-deckHeight-Math.max(0,remaining)*46/660
    const offset=v.x-landing.x
    return Math.round(remaining)+' m   /   '+(Math.abs(slope)<2?'ON SLOPE':Math.round(Math.abs(slope))+' m '+(slope>0?'HIGH':'LOW'))+
      '   /   '+(Math.abs(offset)<3?'ALIGNED':Math.round(Math.abs(offset))+' m '+(offset>0?'RIGHT':'LEFT'))
  }
  if(q.id==='strike'){
    if(m.shots.some(p=>p.kind==='Bomb'))return 'BOMB AWAY'
    if(m.me.mount!==2)return '3   /   SELECT BOMB'
    const bomb=launch(m.me,'Bomb',null,m.t)
    const time=(bomb.vz+Math.sqrt(bomb.vz**2+20*Math.max(0,bomb.z-target.z)))/10
    const x=target.x-v.x,y=target.y-v.y
    const release=(x*bomb.vx+y*bomb.vy)/Math.max(1,bomb.vx**2+bomb.vy**2)-time
    const offset=(x*bomb.vy-y*bomb.vx)/Math.max(1,Math.hypot(bomb.vx,bomb.vy))
    if(release<-.23)return 'TARGET PASSED'
    if(Math.abs(offset)>12)return 'CORRECT  '+Math.round(Math.abs(offset))+' m '+(offset>0?'RIGHT':'LEFT')
    return Math.abs(release)<.21?'RELEASE NOW':'RELEASE IN   '+release.toFixed(1)+' s'
  }
  if(q.enemy)return 'BANDIT  '+Math.max(0,Math.ceil(q.enemy.hp))+'%   /   '+Math.round(dist(q.enemy,v))+' m'
  return 'DEFEATED  '+q.countered+' / 2   /   '+(v.threat>m.t?'DISPENSE FLARES':v.lock>m.t?'HOLD FLARES':'WATCH FOR LAUNCH')
}
