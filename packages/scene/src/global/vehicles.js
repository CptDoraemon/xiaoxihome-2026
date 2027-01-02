import {landscapeAt} from './landscapes.js'
import {dist,coast,deck,clamp,angle,nearest,coolingSeconds} from './config.js'
import {kill,leave} from './rules.js'
import {slide} from './terrain.js'
import {flyJet,flyHelicopter} from './flight.js'
import {ground,surface} from './elevation.js'
import {carrierSeats,mountOf,trainMount} from './mounts.js'
import {dispense} from './flares.js'
// Alliance / Horde models, crew, respawn, speed, seat weapons
export const fleet={
  ifv:['Lynx IFV','Badger IFV',6,75,12,[...carrierSeats.map(s=>[s.weapon]),[],[],[]]],
  tank:['M1A2','Type 98',2,60,15,[['Cannon','Coax'],['HMG']]],
  jeep:['HMMWV','NJ2046',4,30,26,[[],['HMG']]],
  boat:['RIB','RIB',6,30,24,[[],['GPMG']]],
  jet:['F-35B','J-10',1,90,95,[['Gatling','AAM','Bomb','Rockets','TOW']]],
  gunship:['AH-1Z','WZ-10',2,90,47,[['Rockets'],['Autocannon','TOW']]],
  lift:['UH-60','Z-8',6,60,42,[[],['Minigun'],['Minigun'],[],[],[]]],
  aa:['SAM','SAM',1,30,0,[['SAM','CIWS']]]
}
export function resetVehicle(v){
  Object.assign(v,{destroyedAt:undefined,x:v.pad.x,y:v.pad.y,z:0,hp:100,model:v.base.owner,yaw:v.pad.yaw??(v.air?Math.PI/2:0),speed:0,
    ammo:{Cannon:40,Gatling:500,AAM:4,Bomb:2,Rockets:14,TOW:4,SAM:2},flares:2,flare:0,water:0,idle:0,
    throttle:0,pitch:0,roll:0,chaseRoll:0,climb:0,strafe:0,autoClimb:true,launchHeight:surface(v.pad),travel:0,ride:null,
    landed:false,home:false,load:0,lock:0,threat:0,stuck:0,blocked:false,flight:null,
    ciwsHeat:0,vent:0,decoy:null,rocketReady:0,emitter:null,gLoad:1,radar:false,
    mounts:fleet[v.type][5].map(seat=>seat.map(()=>({next:0,fired:null,heat:0,updated:0})))})
}
export function addVehicle(m,base,type,x,y,{route,yaw,teamLock,priority}={}){
  const v={id:m.vehicles.length,type,base,route,teamLock,pad:{x:base.x+x,y:base.y+y,yaw,priority},
    seats:Array(fleet[type][2]).fill(null),air:['lift','jet','gunship'].includes(type)}
  if(base.owner===null)Object.assign(v,{x:v.pad.x,y:v.pad.y,z:0,hp:0,ready:Infinity})
  else resetVehicle(v)
  m.vehicles.push(v)
  return v
}
export const crew=v=>v.seats.find(Boolean)?.team
// Occupied vehicles follow their crew, even when captured from another faction.
export const vehicleTeam=v=>crew(v)??v.model
export function canBoard(a,v){
  return !a.drop&&!v.uncrewed&&v.hp>0&&(!(v.air||v.lockCrew)||a.team===v.model)&&(crew(v)??a.team)===a.team
}
export function board(a,v,i=v.seats.indexOf(null)){
  if(!canBoard(a,v)||!Number.isInteger(i)||i<0||i>=v.seats.length)return false
  const old=v.seats[i]
  if(old===a||old&&!a.human)return false
  const prev=a.v===v?a.seat:v.seats.indexOf(null)
  leave(a)
  if(old){leave(old);old.input={};if(prev>=0)board(old,v,prev)}
  v.seats[i]=a
  a.lean=0;a.vault=null;a.burst=false
  Object.assign(a,{v,seat:i,x:v.x,y:v.y,z:v.z,mount:0,firedWeapon:null,reload:0,lock:0,vz:0,tracking:null})
  if(v.type==='ifv'||a.human&&!i&&(v.type==='jeep'||v.type==='boat')){
    a.yaw=v.yaw+(mountOf(a)?.yaw??0);a.pitch=0
  }
  if(a.human&&v.air&&!i){
    a.yaw=v.yaw;a.pitch=v.pitch
    v.throttle=clamp(v.speed/fleet[v.type][4],0,1)
    v.autoClimb=v.z===0
  }
  return true
}
export const guns=a=>a.v&&(a.v.weapons??fleet[a.v.type][5])[a.seat]
// Deadlines belong to the physical gun, even while another crew member
// occupies the seat. Infantry and passengers retain their own gear timer.
export const mountState=(a,index=a.mount)=>a.v?.mounts?.[a.seat]?.[index]
export const rocketSeconds=5
export function reloadPods(v,t){
  if(v?.serviceOnly||v?.type!=='gunship'||!v.hp||v.rocketReady||v.ammo.Rockets>=14)return
  v.rocketReady=t+rocketSeconds
}
export function mountWait(a,t,index=a.mount){
  const ready=mountState(a,index)?.next??0
  const vent=a.v?.type==='aa'&&index===1?a.v.vent:0
  const pods=a.v?.type==='gunship'&&!a.seat?a.v.rocketReady:0
  return Math.max(0,Math.max(ready,vent,pods)-t)
}
// Read the selected physical gun's lockout, excluding ordinary shot
// intervals, shell loading and the separate rocket pod reload.
export function mountCooling(a,t){
  const v=a.v,name=guns(a)?.[a.mount]
  if(!name)return null
  const ciws=name==='CIWS',crew=v.crewKit&&name==='HMG'
  const state=mountState(a)
  const until=ciws||crew?v.vent:state?.heat>=1?state.next:0
  const left=until-t
  if(!(left>1e-8))return null
  const seconds=ciws?coolingSeconds.ciws:crew?coolingSeconds.crew:coolingSeconds.mount
  return {actor:a,weapon:name,time:t,left,remaining:clamp(left/seconds,0,1)}
}
// Always round up while locked, ignoring floating point tick residue.
export const coolingTime=vent=>(Math.max(1,Math.ceil(vent.left*10-1e-7))/10).toFixed(1)
export function selectMount(a,index){
  if(!Number.isInteger(index)||!guns(a)?.[index])return false
  if(a.mount===index)return true
  a.mount=index;a.lock=0;a.tracking=null
  return true
}
export function destroy(m,v,k,cause='combat'){
  const wreck=m.fx?.wreck(v,m.t,cause)
  m.vehicleEvent?.(v,'destroyed',cause,k)
  v.flight=null
  v.destroyedAt=m.t
  v.hp=0;v.ready=m.t+(v.respawn??fleet[v.type][3])
  if(k&&(v.air||v.type==='tank'||v.type==='ifv')&&crew(v)!==k.team)k.score+=200
  for(const a of v.seats)if(a){
    if(wreck)a.loss=wreck
    kill(m,a,k)
  }
}
// A sortie needs a lift-off and a departure. Crossing the altitude threshold
// again during the same flight cannot start a second sortie.
export function trackFlight(m,v){
  if(!v.flight&&v.z>0&&v.seats[0]){
    v.flight={x:v.x,y:v.y,start:m.t,departed:false}
    m.vehicleEvent?.(v,'lift')
  }
  const flight=v.flight
  if(!flight)return
  if(v.z<=0){
    m.vehicleEvent?.(v,flight.departed?'landed':'aborted')
    v.flight=null
  }else if(!flight.departed&&v.z>=10&&dist(v,flight)>=80){
    flight.departed=true
    m.takeoffs[v.model]++
    m.vehicleEvent?.(v,'departed')
  }
}
export function pendingPad(v){
  return !v.hp&&v.ready!==Infinity&&v.base.owner!==null&&(v.teamLock==null||v.base.owner===v.teamLock)
}
export function drive(m,v,input,dt){
  if(v.managed)return
  const a=v.seats[0],type=v.type,jet=type==='jet',boat=type==='boat'
  if(!v.hp){
    if(m.t<v.ready||!pendingPad(v))return
    m.field?.selectPad?.(v)
    if(m.vehicles.some(b=>b.hp&&dist(b,v.pad)<5)||m.units.some(b=>b.hp&&dist(b,v.pad)<1.5)){
      v.blocked=true;v.ready=m.t+2;m.vehicleEvent?.(v,'blocked');return
    }
    if(m.field?.motor?.padBlocked(v)){v.blocked=true;v.ready=m.t+2;return}
    resetVehicle(v);m.field?.motor?.reset(v);m.vehicleEvent?.(v,'spawned');return
  }
  const max=fleet[type][4]
  if(m.t<v.departAt&&v.closed)return
  if(m.t<v.departAt)input=null
  const {f=0,r=0,alt}=input||{}
  const before=v.z,oldSpeed=v.speed
  let speed
  if(v.air&&a?.human)speed=(jet?flyJet:flyHelicopter)(v,input||{},dt,max)
  else{
    v.yaw+=r*dt*(jet?1:1.7)
    if(a?.human&&(boat||type==='jeep'))a.yaw+=r*dt*1.7
    if(type==='ifv')for(const b of v.seats)if(b?.seat){
      b.yaw+=r*dt*1.7
      trainMount(b)
    }
    v.speed+=clamp(a?max*f-v.speed:-v.speed,-dt*max,dt*max*.7)
    speed=v.speed
    if(v.air){
      if(!jet)v.strafe=v.pitch=v.roll=v.chaseRoll=0
      const height=alt??(a&&(!jet||v.speed>34)?clamp(v.z+Math.sin(a.pitch)*dt*max,jet?45:Math.max(0,f*18),500):0)
      v.z+=clamp(height-v.z,-16*dt,23*dt)
      v.climb=(v.z-before)/dt
      if(!v.z)v.roll=v.pitch=v.chaseRoll=0
    }
  }
  if(v.air&&!v.z&&before>0&&!deck(v)&&coast(v)>78)return destroy(m,v,null,'sea-crash')
  const x=v.x,y=v.y
  const s=Math.sin(v.yaw),c=Math.cos(v.yaw)
  v.x+=(s*speed+c*v.strafe)*dt;v.y+=(c*speed-s*v.strafe)*dt
  if(v.air){
    if(v.z>0)v.z=Math.max(0,v.z+ground(x,y)-surface(v))
    trackFlight(m,v)
  }
  if(boat&&(coast(v)<78||deck(v)||landscapeAt(v.x)?.boatObstacle?.(v.x,v.y))){v.x=x;v.y=y;v.speed=0;v.landed=true}
  if(!v.air&&!boat){
    if(max){
      if(m.field?.motor&&v.path)m.field.motor.constrain(v,x,y)
      else if(m.field?.slide)m.field.slide(v,1.8)
      else slide(v,1.8,ground(x,y))
      v.travel+=(v.x-x)*s+(v.y-y)*c
      if(m.fx)suspension(v,x,y,oldSpeed,r,dt)
    }
    v.water=!deck(v)&&coast(v)>78&&!landscapeAt(v.x)?.dry?.(v.x,v.y)?v.water+dt:0
    if(v.water>=5)return destroy(m,v,null,'flooded')
    if(Math.abs(v.speed)>8)for(const b of m.units)if(b.hp&&!b.v&&b.team!==a?.team&&dist(b,v)<2&&b.inv<m.t)kill(m,b,a)
  }
  if(a&&!v.air&&!boat&&max){
    v.stuck=f&&dist(v,{x,y})<dt?v.stuck+dt:0
    if(!v.closed&&v.stuck>15&&!a.human)for(const b of v.seats)if(b&&!b.human)leave(b)
  }
  for(const b of v.seats)if(b)Object.assign(b,{x:v.x,y:v.y,z:v.z})
  if(v.path&&m.field?.motor){
    if(m.field.motor.recover(v,dt))return
  }else v.idle=crew(v)==null&&dist(v,v.pad)>100?v.idle+dt:0
  if(v.hp<20&&!jet&&!(v.safeUntil>m.t))v.hp-=dt*3
  if(v.idle>=60||v.hp<=0)return destroy(m,v,null,v.hp<=0?'fire':'abandoned')
  const side=crew(v)??v.model
  if(v.rocketReady&&m.t+1e-8>=v.rocketReady){
    v.ammo.Rockets=14;v.rocketReady=0
    if(a?.human)m.fx?.tool(a,m.t,'reload')
  }
  if(m.field?.service)return m.field.service(v,dt)
  if(v.air&&v.z<30&&m.field?.airService?.(m,v,side)){
    v.ammo.Gatling=500;v.ammo.AAM=4;v.ammo.Bomb=2;v.ammo.Rockets=14;v.rocketReady=0;v.ammo.TOW=4;v.flares=2
    if(!v.z&&Math.abs(v.speed)<1)v.hp=Math.min(100,v.hp+dt*5)
  }else if(!v.air&&Math.abs(v.speed)<1&&nearest(v,m.flags,p=>p.owner===side&&dist(p,v)<p.r)){
    v.hp=Math.min(100,v.hp+dt*2)
    if((v.load+=dt)>=5){v.ammo.Cannon=Math.min(40,v.ammo.Cannon+1);v.load=0}
  }
  if(type==='aa'){
    if(!v.ammo.SAM&&m.t>=v.refill)v.ammo.SAM=2
    v.ciwsHeat=Math.max(0,v.ciwsHeat-dt*(v.vent>m.t?.64:.19))
  }
  if(input?.flare)dispense(v,m.t,m.fx)
}

// A visual sprung mass follows the wheel plane. It never feeds back into
// driver inputs, unit positions, weapon bearings or collision tests.
function suspension(v,x,y,oldSpeed,steer,dt){
  const tank=v.type==='tank',q=v.ride??={heave:0,velocity:0,bank:0,pitch:0}
  const response=1-Math.exp(-dt*8),speed=Math.abs(v.speed),s=tank?.54:1
  const bump=ground(x,y)-surface(v)
  const rough=Math.min(1,speed/12)*s*(coast(v)>6?.066:.018)
  const target=rough*(Math.sin(v.travel*2.21)+.47*Math.sin(v.travel*5.3))
  q.heave=clamp(q.heave+bump,-.135,.135)
  q.velocity+=(target-q.heave)*dt*159
  q.velocity*=Math.exp(-dt*15)
  q.heave+=q.velocity*dt
  q.bank+=(clamp(-steer*v.speed*.005,-.091,.091)*s-q.bank)*response
  q.pitch+=(clamp((v.speed-oldSpeed)/dt*.002,-.051,.051)*s+target*.36-q.pitch)*response
}
