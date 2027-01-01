import {clamp,dist} from './config.js'

// The same capture, scoring and ticket transitions serve every Conquest
// map. A table sets seconds per numerical advantage, a number sets the
// single-soldier capture time for a linear rate capped by policy.cap.
export function ticketWinner(m){
  if(m.t>=m.field.limit-1e-7||!m.tickets[0]||!m.tickets[1])
    return Math.abs(m.tickets[0]-m.tickets[1])<1e-6?2:Number(m.tickets[1]>m.tickets[0])
}

export const circle=(a,p)=>!a.drop&&!a.v?.air&&a.v?.type!=='boat'&&
  Math.abs(a.x-p.x)<=p.r&&dist(a,p)<=p.r

function advance(p,net,dt,policy){
  if(!net&&p.count[0])return
  const goal=net?Math.sign(net):p.owner==null?0:p.owner*2-1
  if(Array.isArray(policy.capture)){
    const seconds=policy.capture[Math.min(policy.capture.length-1,Math.abs(net)||1)]
    p.bar+=Math.sign(goal-p.bar)*Math.min(dt/seconds,Math.abs(goal-p.bar))
    if(!net)return
    if(p.owner!=null&&p.owner!==Number(net>0)&&p.bar*goal>=-1e-8){
      p.owner=null;p.bar=0
    }else if(p.owner==null&&p.bar*goal>=.999999){
      p.owner=Number(net>0);p.bar=goal
    }
    return
  }
  const rate=clamp(net,-policy.cap,policy.cap)
  if(net)p.bar=clamp(p.bar+rate*dt/policy.capture,-1,1)
  else p.bar+=clamp(goal-p.bar,-dt/policy.capture,dt/policy.capture)
  if(Math.abs(p.bar)<1e-8)p.bar=0
  if(Math.abs(p.bar)>=1-1e-8){p.bar=Math.sign(p.bar);p.owner=Number(p.bar>0)}
  else if(p.owner!=null&&p.bar*(p.owner*2-1)<=0)p.owner=null
}

export function conquest(m,dt,policy){
  const n=[0,0],inside=policy.inside??circle
  for(const p of m.flags){
    const c=p.count,previous=p.owner
    c[0]=c[1]=0
    for(const a of m.units)if(a.hp&&!a.down&&inside(a,p))c[a.team]++
    const net=c[1]-c[0]
    advance(p,net,dt,policy)
    if(previous!==p.owner){
      policy.changed?.(m,p,previous)
      const team=Number(net>0)
      const eligible=policy.rewardInside??inside
      for(const a of m.units)if(a.hp&&a.team===team&&eligible(a,p)){
        a.score+=policy.reward?.(p)??(p.owner==null?100:200)
        if(a.human&&m.report&&p.owner!=null)m.report.captures++
      }
    }
    if(p.owner!=null)n[p.owner]++
  }
  policy.afterFlags?.(m,n,dt)
  for(let i=0;i<2;i++){
    const rate=policy.loss(m,i,n[1-i])
    if(rate!==m.loss[i])policy.bleedChanged?.(i,rate)
    m.loss[i]=rate
    m.tickets[i]-=rate*dt/60
    if(policy.roundOff&&m.tickets[i]<policy.roundOff)m.tickets[i]=0
  }
  const result=policy.winner(m,n)
  if(result!=null){
    m.winner=result
    policy.ended?.(m)
  }
}
