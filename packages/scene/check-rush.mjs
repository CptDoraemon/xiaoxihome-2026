import assert from 'node:assert/strict'
import {maps} from './src/global/maps.js'
import {board,canBoard,destroy} from './src/global/vehicles.js'
import {kill,hurt,revive,available} from './src/global/rules.js'
import {walk} from './src/global/terrain.js'
import {feedback} from './src/global/feedback.js'
import {launch} from './src/global/ballistics.js'
import {effects} from './src/global/combat.js'
import {recorder} from './src/global/replay.js'

const entry=maps.find(p=>p.id==='first-light')
assert.equal(entry.mode,'Rush')
const {create,step}=await entry.load()
const dt=1/60
function start(team=0){
  let seed=1234
  const m=create({team,base:{id:'06'},random:()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296})
  m.fx=feedback();m.traces=[]
  return m
}
const tick=(m,n=1)=>{for(let i=0;i<n;i++)step(m,dt)}
const m=start()
assert.equal(m.me.transport,'06')
assert.equal(m.units.length,64)
assert.equal(m.field.lifts.length,6)
assert.equal(m.field.escorts.length,2)
assert.equal(m.field.battery.sites.length,2)
const history=recorder(m)
for(const p of m.flags){
  for(const site of p.sites.flat()){
    assert(site.pads.length)
    for(const pad of site.pads)assert(m.field.nav.reachable(pad,p.posts[0]),p.name+' unreachable')
  }
}
for(const [x,y,n] of [[23,31,525],[18.5,95,560]]){
  const a={x:x+m.field.view.x,y,yaw:0,z:0,vz:0}
  let high=0
  for(let i=0;i<n;i++){walk(a,{f:1},dt,m.field);high=Math.max(a.z,high)}
  assert(high>=(y===31?3.99:4.99)&&a.z===0&&a.y>y+40)
}
assert(m.field.openingCamera(false).intro)
const yaw=m.me.yaw
assert(m.field.openingKey('KeyC'))
assert(m.field.openingLook(.22,.1))
assert.equal(m.field.insertion.mode,1)
assert.equal(m.me.yaw,yaw)
assert.equal(m.field.openingCamera(false).fov,79)
assert(m.field.openingKey('Space'))
assert.equal(m.field.insertion.mode,2)
assert.equal(m.t,0)
const parts=new Proxy({},{get:()=> (...args)=>assert(args.every(Number.isFinite))})
m.field.terrain.build(parts)
let prepared=0
const beforeAmmo=m.units.map(a=>a.ammo[0].left)
for(let i=0;i<900;i++){
  tick(m);history.record()
  const ready=m.units.filter(a=>!a.human&&a.think>15).length
  assert(ready>=prepared&&ready-prepared<=1,'insertion decision burst')
  if(ready)assert(m.units.every(a=>a.z===0),'planning before touchdown')
  prepared=ready
  if(i%90===0)m.field.terrain.draw(parts,m,null,null,null,m.t)
}
assert.equal(prepared,63)
assert(m.units.every(a=>a.fired<0))
assert.deepEqual(m.units.map(a=>a.ammo[0].left),beforeAmmo)
assert.equal(new Set(m.units.filter(a=>!a.human).map(a=>a.think)).size,8)
assert.equal(new Set(m.units.map(a=>a.x+','+a.y)).size,64)
assert(m.units.every(a=>!a.z&&a.hp===100&&m.field.clear(a.x,a.y,.4)))
assert(m.field.battery.sites.every(v=>v.hp===50))
assert(m.field.escorts.every(v=>v.hp<100))
assert.equal(m.rush.time,300)
assert(!m.field.openingCamera(false))
assert.equal(m.field.openingKey('Space'),false)
assert.equal(m.field.openingLook(1,1),false)
console.log('Six transports, eight aircraft, 64 unique landing positions, swept air combat and all spawn routes passed')

const d=start(1),[left,right]=d.field.battery.sites
d.t=15
assert(!canBoard(d.units[0],left))
assert(board(d.me,left))
const shooter=d.units[1]
Object.assign(shooter,{x:left.x,y:left.y-10,z:0,yaw:0,pitch:0})
for(const hp of [50,0]){
  d.shots.push(launch(shooter,'at',null,d.t))
  for(let i=0;i<6;i++)effects(d,dt)
  assert.equal(left.hp,hp)
}
assert.equal(d.me.v,null)
assert.equal(left.ready,60)
assert.equal(left.destroyedAt,15)
d.t=30;destroy(d,right)
const battery=d.field.battery
d.t=60;battery.update(true,[],dt)
assert.equal(left.hp,100)
assert.equal(left.destroyedAt,undefined)
assert.equal(right.destroyedAt,30)
assert.equal(right.hp,0)
destroy(d,left)
d.t=75-dt
for(const a of d.units){a.think=Infinity;a.input={}}
function secure(m){
  const p=m.flags[m.rush.index]
  for(const q of p.targets)Object.assign(q,{armedAt:m.t,detonate:m.t})
  m.t=m.rush.until>m.t?m.rush.until:m.t
  Object.assign(m.units[0],p.posts[0],{hp:100,dead:0,down:0,z:0})
  tick(m)
  assert.equal(p.owner,0)
}
secure(d)
assert.equal(d.rush.index,1)
assert.equal(d.tickets[0],225)
assert.equal(right.hp,0)
assert(battery.sites.every(v=>v.offline&&v.ready===Infinity))
assert(!d.field.inside(d.units[0],d.flags[0]))
tick(d,910)
assert.equal(d.rush.index,1)
assert(battery.sites.every(v=>v.hp===0))
d.tickets[0]=20
secure(d)
assert.equal(d.tickets[0],20+d.flags[2].reinforcements)
assert.equal(d.field.objectives[0].name,'Lower hangar')
secure(d)
assert.equal(d.tickets[0],d.flags[3].reserveCap)
assert.equal(d.field.objectives[0].name,'Engine room')
secure(d)
assert.equal(d.winner,0)
assert.equal(d.rush.secured,4)
console.log('Live AT hits, gunner removal, independent 45 s timers, capture tie, shutdown and A → D passed')

const o=start()
o.t=15
o.field.insert()
assert(o.field.battery.sites.every(v=>v.hp===100))
const a=o.units[2]
a.inv=0;hurt(o,a,o.units[33],120)
assert.equal(o.tickets[0],o.field.startTickets)
assert(revive(a,o.me,o.t))
kill(o,a);kill(o,a)
assert.equal(o.tickets[0],o.field.startTickets-1)
assert.equal(a.dead,20)
for(const b of o.units)b.think=Infinity
Object.assign(o.me,o.flags[0].posts[1],{z:0})
tick(o,60)
assert.equal(o.rush.progress,0)
o.tickets[0]=1
for(const q of o.flags[0].targets)Object.assign(q,{armedAt:o.t,detonate:o.t+dt})
kill(o,o.units[3])
assert.equal(o.winner,1)
tick(o)
assert.equal(o.rush.secured,0)
assert.deepEqual(available(o,0),[])
console.log('Revival, ticket debit, no passive capture and immediate defeat at zero passed')

const clutch=start()
tick(clutch,900)
for(const a of clutch.units)a.think=Infinity
clutch.tickets[0]=1
clutch.rush.time=dt
for(const q of clutch.flags[0].targets)Object.assign(q,{armedAt:clutch.t,detonate:clutch.t+2*dt})
tick(clutch)
assert(clutch.rush.overtime)
tick(clutch)
assert.equal(clutch.rush.index,1)
assert.equal(clutch.rush.overtime,false)
assert.equal(clutch.tickets[0],116)
assert.equal(available(clutch,0).length,3)
const time=clutch.rush.time
tick(clutch,300)
assert(Math.abs(clutch.rush.time-time+5)<1e-6)
assert.equal(clutch.tickets[0],116)
assert(clutch.field.battery.sites.every(v=>v.offline))
assert(!clutch.field.escorts.some(v=>v.hp))
console.log('Live fuses at timeout, single reinforcement grant and uninterrupted sector clock passed')

// Walk the whole playable spine with real movement and collision. Accelerate
// capture timers only, never reset the human's position between objectives.
{
  const m=start(),a=m.me,X=m.field.view.x
  tick(m,900)
  m.t=24
  for(const b of m.units)if(b!==a)Object.assign(b,{hp:0,dead:Infinity})
  Object.assign(a,{x:X+7,y:-92,z:0,vz:0})
  function secureHere(){
    const p=m.field.objectives[0]
    assert(m.field.inside(a,p),p.name)
    const before=[a.x,a.y,a.z,a.yaw]
    for(const q of p.targets)Object.assign(q,{armedAt:m.t,detonate:m.t})
    tick(m)
    assert.equal(p.owner,0)
    assert.deepEqual([a.x,a.y,a.z,a.yaw],before)
  }
  function go(x,y){
    let n=0
    while(Math.hypot(X+x-a.x,y-a.y)>.1){
      assert(++n<600,'blocked at '+[a.x-X,a.y]+' heading to '+[x,y])
      const px=a.x,py=a.y,h=m.field.floor(px,py)+a.z
      a.yaw=Math.atan2(X+x-px,y-py)
      step(m,dt,{f:1,run:true})
      assert(Math.hypot(px-a.x,py-a.y)<.2)
      assert(Math.abs(m.field.floor(a.x,a.y)+a.z-h)<.15)
    }
  }
  secureHere()
  go(13,-74);go(21,-66);go(21,-54.5);go(16,-54.5);go(16,-46.5);go(21,-46.5);go(21,-38);go(24,-37)
  tick(m,Math.ceil((m.rush.until-m.t)/dt))
  go(24,-29);secureHere()
  go(24,-37);go(21,-38);go(21,-46.5);go(16,-46.5);go(16,-54.5)
  go(11,-54.5);go(7,-49);go(7,-17);go(7,23);go(4,35)
  tick(m,Math.ceil((m.rush.until-m.t)/dt))
  go(0,40);go(0,52);secureHere()
  go(5,62);go(5,75);go(0,81);go(0,98)
  tick(m,Math.ceil((m.rush.until-m.t)/dt))
  go(0,116);secureHere()
  assert.equal(m.winner,0)
  console.log('Continuous walk from Deck to starboard Bridge, Lower hangar and Engine room passed')
}

// Walk off each side of the ship. The six-second timer starts upon splashdown.
for(const side of [-1,1]){
  const match=start(),a=match.me,X=match.field.view.x
  tick(match,900)
  for(const u of match.units)u.think=Infinity
  Object.assign(a,{x:X+side*36.99,y:-144,yaw:side*Math.PI/2})
  step(match,dt,{f:1})
  assert(a.overboard&&a.z>15)
  tick(match,80)
  assert(a.swim&&a.overboard.until>match.t)
  if(side<0){
    a.yaw=0
    for(let i=0;i<215;i++)step(match,dt,{f:1})
    assert(a.overboard.start)
    tick(match,145)
    assert(!a.overboard&&!a.swim&&a.hp&&Math.abs(a.x-X)<37&&a.z===0)
  }else{
    tick(match,363)
    assert.equal(a.deaths,1)
    assert.equal(match.tickets[0],match.field.startTickets-1)
  }
}
console.log('Overboard fall, swimming, ladder climb, timeout and single ticket debit passed')

if(process.argv.includes('--round')){
  const game=start()
  game.me.human=false
  game.fx=null
  const at=[]
  for(let i=0;i<60*1300&&game.winner==null;i++){
    tick(game)
    if(game.rush.secured>at.length)at.push(+game.t.toFixed(2))
    assert(Number.isFinite(game.rush.time+game.rush.progress))
  }
  assert(game.winner===0||game.winner===1)
  console.log({seed:1234,at,winner:game.winner,seconds:+game.t.toFixed(2),tickets:game.tickets[0]})
}
