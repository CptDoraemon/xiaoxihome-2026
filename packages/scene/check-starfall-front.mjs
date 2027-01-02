import assert from 'node:assert/strict'
import {create,step} from './src/global/starfall.js'
import {issue} from './src/global/operations.js'
import {rushTactics} from './src/global/rush-tactics.js'
import {highlights} from './src/global/rush-history.js'
import {handover,signals} from './src/global/starfall-signals.js'
import {dist} from './src/global/config.js'
import {recorder} from './src/global/replay.js'
import {crest} from './src/global/starfall-fort.js'

const dt=1/60
function fixture(team=0){
  const m=create({team,random:()=>.5})
  for(const a of m.units)a.think=Infinity
  return m
}
function capture(m){
  const p=m.flags[m.rush.index]
  for(const q of p.targets)Object.assign(q,{armedAt:m.t,detonate:m.t})
  step(m,dt)
  assert.equal(p.owner,0)
}

{
  const m=fixture(),a=m.units[3],f=m.field
  Object.assign(a,f.point(0,-28),{z:0,next:.3})
  const pin=f.point(0,-6)
  assert.match(issue(m,'screen',pin),/Copy/)
  step(m,dt,{r:1})
  assert.equal(m.command.x,pin.x)
  assert.equal(m.command.y,pin.y)
  const order=m.command
  assert.match(issue(m,'screen',f.point(0,72)),/6–32/)
  assert.equal(m.command,order)
  for(let i=0;i<30;i++)step(m,dt)
  assert.equal(a.ammo[3].left,1)
  assert.equal(m.shots.filter(s=>s.kind==='smoke').length,1)
  assert.match(issue(m,'screen',pin),/cooldown/)
  for(let i=0;i<220;i++)step(m,dt)
  const smoke=m.items.find(o=>o.kind==='smoke')
  assert(smoke&&dist(smoke,pin)<1.6,'smoke arrives at pin, not caller')
  a.ammo[3].left=0
  assert.match(issue(m,'screen',pin),/No smoke/)
  console.log('Smoke landed',dist(smoke,pin).toFixed(2),'m from pin')
}
{
  const m=fixture(),p=m.flags[0],plan=rushTactics(m)
  plan.prepare(p)
  const [left,right]=p.targets
  assert.match(issue(m,'assault',right),/Assaulting A2/)
  const order=m.command
  const advance=(a)=>plan.plan(a,p,null,{},order).goal===right
  assert(advance(m.units[1])&&!advance(m.units[2]))
  m.t+=2.5
  assert(!advance(m.units[1])&&advance(m.units[2]))
  Object.assign(right,{armedAt:m.t,detonate:m.t+25})
  assert(right.guards.includes(plan.plan(m.units[1],p,null,{},order).goal))
  capture(m)
  assert(!m.command)
  assert.equal(m.field.history.events.at(-1).index,1)
  assert(left.destroyed)
}
{
  const m=fixture(1),p=m.flags[0],[a,b]=p.targets
  const lead=m.orders[1][0].members[1]
  Object.assign(lead,{x:b.x,y:b.y-.8,z:0})
  Object.assign(b,{armedAt:0,detonate:25})
  assert.match(issue(m,'assault',a),/Counterattacking A2/)
  for(let i=0;i<250;i++)step(m,dt)
  assert.equal(b.armedAt,null)
  assert(m.field.history.events.some(e=>e.kind==='counter'&&e.label.includes('A2')))
  assert(lead.score>=50)
  assert.equal(issue(m,'clear',a),'Orders cleared.')
}
{
  const m=fixture(),f=m.field,record=recorder(m)
  record.record()
  const first=f.history.events[0]
  m.t=2;capture(m)
  assert.equal(handover(m.flags[0],m.t,false).rise,1)
  assert(!handover(m.flags[0],m.t+1,false).attacking)
  assert(handover(m.flags[0],m.t+3,false).attacking)
  assert.equal(handover(m.flags[0],m.t,true).rise,1)
  m.me.hp=0
  record.record()
  assert.equal(record.sample(0).match.flags[0].owner,1)
  assert.equal(record.sample(m.t).match.flags[0].owner,0)
  m.me.hp=100
  f.barrageImpact(f.supportTarget(m.flags[1],1))
  assert.equal(f.guide.paths().length,2)
  for(const r of f.guide.paths()){
    const b=r.bridge
    for(let i=1;i<r.points.length;i++){
      const a=r.points[i-1],d=r.points[i]
      for(let j=0;j<=40;j++){
        const x=a.x+(d.x-a.x)*j/40,y=a.y+(d.y-a.y)*j/40
        assert(x<=b.l||x>=b.r||y<=b.s||y>=b.n)
      }
    }
  }
  capture(m)
  const tunnel=f.passage
  tunnel.detonate=m.t
  step(m,dt)
  const opened=f.history.events.at(-1)
  assert.equal(opened.label,'East tunnel opened')
  tunnel.until=0
  const engineer=m.units[32]
  Object.assign(engineer,tunnel.handles[1],{z:0,input:{use:true}})
  for(let n=0;n<362;n++)step(m,dt)
  assert(!tunnel.plug.gone)
  assert(f.history.snapshot(opened).field.passage.plug.gone)
  capture(m)
  const hit=b=>f.barrageImpact({x:b.x,y:b.y,z:b.top,kind:'siege'})
  for(const b of f.spans){
    hit(b)
    const broken=f.history.events.at(-1)
    const [r]=f.guide.paths()
    assert(r&&r.bridge===b&&r.via!==b.id)
    assert(f.spans.find(v=>v.id===r.via&&!v.gone))
    for(const p of r.points)assert(f.ring.onDeck(p.x,p.y))
    Object.assign(m.me,b.post,{z:crest-f.floor(b.post.x,b.post.y)})
    assert.equal(f.guide.tip(b),'HOLD ISLAND')
    Object.assign(m.me,b.home,{z:crest-f.floor(b.home.x,b.home.y)})
    assert.equal(f.guide.tip(b),'VIA '+r.via)
    m.t+=25;f.afterStep(m,dt,true)
    assert(!b.gone&&!f.guide.paths().length)
    assert(f.history.snapshot(broken).field.spans[b.index].gone)
  }
  for(const b of f.spans)hit(b)
  assert.equal(f.guide.paths().length,0)
  assert(f.history.snapshot(first).field.panels.every(b=>!b.gone))
  capture(m)
  assert.equal(m.winner,0)
  assert.equal(f.history.events.at(-1).kind,'end')
  const frames=highlights(f.history.events)
  assert(frames.length<=12&&frames[0]===0&&frames.at(-1)===f.history.events.length-1)
  assert(frames.includes(f.history.events.findLastIndex(e=>e.kind==='counter')))
  assert.equal(frames.filter(i=>f.history.events[i].kind==='capture').length,3)
  const ctx=new Proxy({},{get:()=>()=>{}})
  for(const e of f.history.events)f.history.draw(ctx,e,310,250)
  const draw=t=>{
    const calls=[],pen=new Proxy({},{get:(_,key)=>(...args)=>calls.push([key,...args])})
    signals(pen,f.view.x,m,null,t)
    for(const a of calls)assert(a.slice(1).every(Number.isFinite))
    return calls
  }
  assert.deepEqual(draw(0),draw(0))
  assert.notDeepEqual(draw(3),draw(7))
  const blueBefore=draw(3).filter(a=>a[7]===0x216b86).length
  m.finale=1
  assert(draw(3).filter(a=>a[7]===0x216b86).length>blueBefore,'north flag finishes while simulation is frozen')
  console.log('Attack, counterattack, fuse, capture, both banks, repairs, mine and',f.history.events.length,'timeline events passed')
}
{
  const m=fixture()
  m.tickets[0]=0
  step(m,dt);step(m,dt)
  assert.equal(m.field.history.events.length,2)
  assert.equal(m.winner,1)
  assert.equal(fixture().field.history.events.length,1)
}
