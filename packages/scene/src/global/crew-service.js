import {dist,clamp,coolingSeconds} from './config.js'
import {dispense} from './flares.js'

// Service state belongs to a hull. A change of operator interrupts the work.
export function resetCrew(v){
  v.safeUntil=v.suppressAt=v.repairAt=v.hitAt=v.heat=v.vent=v.work=v.restored=0
  v.task=v.operator=null;v.recoverable=0
  v.ammo.Bomb=1;v.ammo.TOW=2
}
function stop(v,t){
  if(v.restored)v.repairAt=t+10
  v.work=v.restored=0;v.task=null
}
function work(m,a,v,dt){
  const t=m.t
  if(v.operator!==a){stop(v,t);v.operator=a}
  const fire=v.hp<20&&t>=v.safeUntil&&t>=v.suppressAt
  if(!a.input.repair||v.hp>=100){stop(v,t);return false}
  if(Math.abs(v.speed)>=1){stop(v,t);v.task='Stop to repair';return false}
  if(!fire&&t<Math.max(v.hitAt+4,v.repairAt)){
    stop(v,t);v.task='Repair in '+Math.ceil(Math.max(v.hitAt+4,v.repairAt)-t)+'s';return false
  }
  if(fire&&v.task!=='Extinguishing')stop(v,t)
  v.work+=dt
  if(fire){
    v.task='Extinguishing'
    if(v.work>=1-1e-8){
      v.safeUntil=t+8;v.suppressAt=t+30;a.fires=(a.fires||0)+1;a.score+=15;stop(v,t)
    }
    return true
  }
  v.task='Repairing'
  if(v.work>1+1e-8){
    const n=Math.min(dt*5,100-v.hp,30-v.restored)
    v.hp+=n;v.restored+=n;a.repair+=n
    a.repaired=(a.repaired||0)+n
    const credit=Math.min(n,v.recoverable)
    v.recoverable-=credit
    a.fixed=(a.fixed||0)+credit
    if(a.fixed>=5){a.fixed-=5;a.score+=5}
    if(v.hp>=100||v.restored>=30-1e-7)stop(v,t)
  }
  return true
}
export function crewService(m,bases){
  const protectedZone=v=>bases.some(b=>dist(v,b)<180)
  return {
    protected:protectedZone,
    damaged(v,a,w){
      stop(v,m.t);v.hitAt=m.t;v.lastWeapon=w;v.recoverable=100-v.hp
    },
    damageFor:(v,w,d)=>w==='Bomb'&&!v.air?60*clamp(1-d/20,0,1):undefined,
    blastRange:w=>w==='Bomb'?20:undefined,
    holdFire(a,input,dt){
      const v=a.v,t=m.t
      if(!v)return true
      const locked=t<v.departAt||protectedZone(v)
      if(!v.crewKit||!a.seat)return locked
      a.pitch=clamp(a.pitch,-.175,1.396)
      const busy=work(m,a,v,dt)
      if(!busy&&!locked&&input.fire&&v.vent<=t){
        v.heat+=dt/6
        if(v.heat>=1-1e-8){v.vent=t+coolingSeconds.crew;v.heat=1}
      }else v.heat=Math.max(0,v.heat-dt*(v.vent>t?1/coolingSeconds.crew:.25))
      return busy||locked||v.vent>t
    },
    service(v,dt){
      const home=dist(v,v.base)<180
      if(v.air){
        if(v.seats[0]?.input.flare)dispense(v,m.t,m.fx)
        if(home&&v.z<30){
          Object.assign(v.ammo,{Gatling:500,AAM:4,Bomb:1,Rockets:14,TOW:2})
          v.flares=2
          if(!v.z&&Math.abs(v.speed)<1)v.hp=Math.min(100,v.hp+dt*5)
        }
      }else if(Math.abs(v.speed)<1&&(home||m.flags.some(p=>p.owner===v.model&&!p.count[1-v.model]&&dist(v,p)<p.r))){
        if(m.t-v.hitAt>=4&&v.task!=='Repairing')v.hp=Math.min(100,v.hp+dt*2)
        if((v.load+=dt)>=5){v.load-=5;v.ammo.Cannon=Math.min(40,v.ammo.Cannon+1)}
      }
    },
    status(c,{me:a,t},w,h){
      const v=a.v
      if(!v)return
      const text=v.departAt>t?'Launch in '+Math.ceil(v.departAt-t)+'s':
        v.zone?'Leave enemy HQ · '+Math.ceil(5-v.zone)+'s':
        v.out?'Return to battle · '+Math.ceil(10-v.out)+'s':
        v.warning?'Enemy HQ · Turn back':
        protectedZone(v)?'HQ · Weapons safe':
        v.crewKit?[(v.hp<20&&t>=v.safeUntil?'FIRE  ':'')+(v.task|| (a.seat?'Hold R · Repair':'F2 · Gunner')),
          v.vent>t?'Cooling':('HMG '+Math.round(v.heat*100)+'%'),v.work?Math.floor(v.restored)+' HP':v.repairAt>t?'Wait '+Math.ceil(v.repairAt-t)+'s':''].filter(Boolean).join('   /   '):
        'Home '+Math.round(dist(v,v.base))+' m'
      c.save();c.font='bold 12px system-ui';c.textAlign='center'
      const width=c.measureText(text).width+24,base=h-(v.type==='jet'?118:102)
      c.fillStyle='#111c2eee';c.fillRect((w-width)/2,base,width,23)
      c.fillStyle='#ffe3a0';c.fillText(text,w/2,base+16);c.restore()
    }
  }
}
