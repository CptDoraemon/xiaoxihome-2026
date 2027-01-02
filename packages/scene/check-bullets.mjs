import assert from 'node:assert/strict'
import {start,defaultKit} from './src/global/training.js'
import {act,effects} from './src/global/combat.js'
import {engage} from './src/global/bots.js'

for(const hz of [20,30,60,144])for(const scenario of ['still','cross','enter','ai','reverse','wall','open']){
  const dt=1/hz,m=start(defaultKit()),a=m.me
  const bot=scenario==='ai'||scenario==='reverse'
  const speed=bot||scenario==='cross'||scenario==='enter'?6:0
  m.range.plates=[]
  m.random=()=>.5
  m.vehicles=[]
  m.t=5
  const b={...a,human:false,x:a.x-(scenario==='enter'?3:0),y:a.y+270,team:1,assists:new Map()}
  m.units.push(b)
  m.report={rounds:0,hits:0,damage:0}
  const tick=()=>{m.t+=dt;effects(m,dt)}
  b.x-=speed*dt
  tick()
  b.x+=speed*dt
  tick()
  Object.assign(a,{human:!bot,chance:3,react:0,pitch:0,yaw:0})
  if(bot)m.traces=null
  const wall=a.y+200
  let closed=scenario==='open'
  m.field.clip=(p,q)=>closed&&p.y<wall&&q.y>=wall?(wall-p.y)/(q.y-p.y):1
  const input=bot?engage(m,a,b,{}):{fire:true,zoom:true}
  act(m,a,input,dt)
  assert.equal(m.bullets.length,1)
  if(bot)assert.ok(Math.abs(270*Math.tan(a.yaw)-3)<.01)
  const trace=m.traces?.[0]
  const startTime=m.t
  // Changing weapons after launch must not change the original round.
  a.slot=1
  for(let i=0;i<hz;i++){
    if(m.t-startTime>.15)closed=scenario==='wall'
    b.x+=dt*speed*(scenario==='reverse'&&m.t-startTime>.12?-1:1)
    tick()
    if(m.t-startTime<.5-1e-8)assert.equal(b.hp,100)
  }
  const hit=['still','enter','ai','open'].includes(scenario)
  assert.equal(b.hp<100,hit,hz+' Hz '+scenario)
  if(!bot)assert.equal(m.report.hits,Number(hit))
  if(hit&&trace)assert.ok(Math.abs(trace.duration-.5)<1e-6)
  if(scenario==='wall')assert.equal(trace.point.y,wall)
}
console.log('Bullet arrival, entry, evasion, changing cover and bot lead without tracers passed at 20/30/60/144 Hz')
