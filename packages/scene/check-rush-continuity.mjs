import assert from 'node:assert/strict'
import {maps} from './src/global/maps.js'
import {kill} from './src/global/rules.js'

for(const entry of maps.filter(v=>v.mode==='Rush')){
  const {create,step}=await entry.load()
  const m=create({team:1,random:()=>.42}),dt=1/60
  m.t=m.rush.until
  m.field.insert?.(m)
  const {field:f}=m,wait=m.me,live=m.units[35],wounded=m.units[36],bot=m.units[37],attacker=m.units[2]
  for(const a of m.units){a.input={};a.think=Infinity;a.inv=0}
  for(const p of m.flags.slice(0,-1)){
    const next=m.flags[p.i+1]
    const old=f.available(1)[0]
    const loc=a=>[a.x,a.y,a.z,a.yaw,a.hp]
    for(const [i,a] of [attacker,live,wounded].entries()){
      Object.assign(a,p.posts[i],{hp:100,dead:0,down:0,z:0,vz:0,think:Infinity})
    }
    live.memory={x:attacker.x,y:attacker.y,end:m.t+8}
    live.target=attacker
    const memory=live.memory,input=live.input
    Object.assign(wounded,{hp:0,down:m.t+20})
    const before=[live,attacker,wounded].map(loc)
    kill(m,wait);kill(m,bot)
    const deadline=wait.dead
    const smoke={kind:'smoke',x:live.x,y:live.y,z:p.floor,h:9,r:7,end:m.t+9}
    m.items.push(smoke)
    for(const q of p.targets)Object.assign(q,{armedAt:m.t,detonate:m.t})
    step(m,dt)
    assert.equal(m.rush.index,p.i+1)
    assert.equal(m.rush.until,m.t)
    assert.equal(wait.dead,deadline)
    assert.equal(bot.dead,deadline)
    assert(m.items.includes(smoke))
    assert.equal(live.target,attacker)
    assert.equal(live.memory,memory)
    assert.equal(live.input,input)
    assert.deepEqual([live,attacker,wounded].map(loc),before)
    assert(!f.available(1).includes(old))
    for(const a of [wait,bot]){
      assert(!a.hp&&next.sites[1].includes(a.rushSite))
      assert(a.rushSite.pads.some(q=>q.x===a.x&&q.y===a.y))
    }
    const remaining=m.rush.time
    step(m,dt)
    assert(m.rush.time<remaining)
    assert.deepEqual([live,attacker,wounded].map(loc),before)
    assert(!f.deploy(wait,wait.rushSite))
    m.t=deadline
    assert(f.deploy(wait,wait.rushSite))
    step(m,dt)
    assert(bot.hp&&wait.hp)
  }
  console.log(entry.name,'three continuous advances, rear queue, existing wave, survivor state and smoke preserved')
}
