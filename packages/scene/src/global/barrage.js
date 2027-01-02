import {dist} from './config.js'
import {hurt} from './rules.js'
import {altitude} from './elevation.js'

// Timed area support. Targets are authored clearings, never actor positions.
export function barrage(m){
  const state={volleys:0,impacts:0}
  const sources=[0,1].map(team=>({team,kills:0,score:0,name:team?'Fort artillery':'Siege artillery'}))
  const traffic=m.units.map(()=>[-Infinity,-Infinity])
  let stage,next,last,high,advanced,allowed,history
  function reset(){
    stage=null;state.salvo=null
  }
  function start(p){
    stage=p;next=[m.t+8,m.t+20];high=0;advanced=m.t;allowed=0
    history=[[],[]]
    for(const t of traffic)t.fill(-Infinity)
  }
  const exposed=a=>m.field.headroom(a.x,a.y,altitude(a))===Infinity
  function schedule(team){
    const r=m.rush,log=history[team]
    const count=[0,0]
    for(let i=0;i<traffic.length;i++)if(m.units[i].team!==team)
      for(const side of [0,1])if(traffic[i][side]>m.t-10)count[side]++
    const prev=log.at(-1)??team
    const side=count[0]===count[1]||log.length>=2&&prev===log.at(-2)?1-prev:Number(count[1]>count[0])
    log.push(side)
    next[team]=m.t+(stage.i===m.flags.length-1?36:team?r.progress>=.5?26:32:
      r.progress<.5&&m.t-advanced>=45?24:32)
    const q=stage.zones[team][side]
    const targets=[]
    for(const dx of [-3,0,3]){
      const x=q.x+dx,y=q.y+(!team&&r.progress>=.5?3:0),z=m.field.floor(x,y)
      if(Math.hypot(Math.max(0,Math.abs(x-stage.x)-stage.w/2),Math.max(0,Math.abs(y-stage.y)-stage.d/2))<=5||
        !m.field.clear(x,y,.1,z)||stage.sites.some(group=>group.some(s=>s.pads.some(p=>dist(p,{x,y})<7)))||
        m.field.passage?.handles.some(h=>dist(h,{x,y})<7))continue
      targets.push({x,y,z:z+.25,at:m.t+4+targets.length*.7})
    }
    // An authored structural round follows the normal warning and flight.
    const extra=m.field.supportTarget?.(stage,team)
    if(extra)targets.push({...extra,at:m.t+4+targets.length*.7})
    if(!targets.length)return
    allowed=m.t+9
    state.volleys++
    state.salvo={team,targets,at:m.t,hit:new Map()}
    const gun=stage.guns[team]
    if(m.field.aimBattery){
      for(const q of targets){
        q.muzzle=m.field.aimBattery(gun,q)
        m.fx?.tool?.(q.muzzle,q.at-4,'Cannon',false)
      }
    }else m.fx?.blast({...gun,z:gun.z+1},4,m.t)
  }
  function impact(s,p){
    const k=Object.assign(sources[s.team],p)
    state.impacts++
    m.field.barrageImpact?.(p,s.team)
    m.fx?.blast(p,5,m.t)
    for(const a of m.units){
      if(!a.hp||a.team===s.team||a.inv>m.t)continue
      const d=Math.hypot(a.x-p.x,a.y-p.y,altitude(a)-p.z)
      if(d>=5||!exposed(a)||m.field.clip(p,a,p.z,altitude(a)+1)<1)continue
      const old=s.hit.get(a)||0,damage=Math.min(80-old,65*(1-d/5))
      if(damage>0){hurt(m,a,k,damage,false,p);s.hit.set(a,old+damage)}
    }
  }
  function update(){
    if(m.rush.overtime||m.winner!=null){reset();return}
    const p=m.flags[m.rush.index]
    if(p!==stage)start(p)
    if(m.rush.progress>high){high=m.rush.progress;advanced=m.t}
    if(!(last>m.t)){
      last=m.t+.25
      for(const [i,a] of m.units.entries())if(a.hp&&exposed(a)){
        for(const side of [0,1])if(dist(a,p.zones[1-a.team][side])<15)traffic[i][side]=m.t
      }
    }
    if(m.t>=allowed&&Math.min(...next)<=m.t)schedule(Number(next[1]<next[0]))
    const s=state.salvo
    if(s&&m.t>=s.targets[0].at){
      impact(s,s.targets.shift())
      if(!s.targets.length)state.salvo=null
    }
  }
  function escape(a){
    const s=state.salvo
    if(!s||s.team===a.team||!exposed(a))return
    const p=s.targets.find(p=>dist(a,p)<5.5)
    if(!p)return
    const fallback={x:p.x,y:p.y+(a.team?-8:8)}
    if(a.human||!stage.shelters)return fallback
    // Prefer a nearby wall or ceiling outside every pending impact footprint.
    let best,score=15
    for(const q of stage.shelters){
      const d=dist(a,q)
      if(d>=score||s.targets.some(t=>dist(t,q)<6))continue
      const z=m.field.floor(q.x,q.y)
      if(m.field.headroom(q.x,q.y,z)===Infinity&&m.field.clip(p,q,p.z,z+1)===1)continue
      best=q;score=d
    }
    return best??fallback
  }
  function status(c,w,h){
    const s=state.salvo
    if(!s)return
    const danger=s.team!==m.team,near=danger&&escape(m.me)
    c.save();c.textAlign='center';c.font='bold 13px sans-serif'
    c.fillStyle=near?'#912c18ef':'#0a202bd9';c.fillRect(w/2-143,101,286,23)
    c.fillStyle=danger?'#ffd19b':'#8df5ff'
    c.fillText((near?'MOVE!  ':danger?'INCOMING  ':'SUPPORT  ')+(s.targets[0].x<stage.x?'WEST':'EAST')+
      '   /   '+Math.max(0,s.targets[0].at-m.t).toFixed(1)+' s',w/2,117)
    c.restore()
  }
  return Object.assign(state,{reset,update,escape,status})
}
