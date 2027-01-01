import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {match,spawn} from './src/global/rules.js'
import {chooseTarget,perceive,think} from './src/global/bots.js'
import {squads,assignObjectives,commandFor} from './src/global/squads.js'
import {gridNavigation,roadNavigation,advanceOnFoot} from './src/global/navigation.js'
import {findPatient} from './src/global/bot-support.js'
import {registerLandscape,bandWidth} from './src/global/landscapes.js'

const x=bandWidth*3,y=-70,floor=()=>4
registerLandscape(x,{floor})
const at=(east,north=0)=>({x:x+east,y:y+north})
const bounds={x,y,halfWidth:4,halfLength:3,floor}

// No row wrapping, diagonal shortcuts through corners, or jumps across
// floors. Repeated invalidations should rebuild just once, on demand.
{
  let open=false,samples=0
  const nav=gridNavigation({...bounds,clear:(px,py)=>{
    samples++
    return px!==x||open&&py===y
  }})
  const a=at(-3),b=at(3)
  assert(!nav.reachable(a,b))
  assert(!nav.next(a,b))
  const initial=samples
  assert.equal(initial,63)
  open=true
  assert(!nav.reachable(a,b))
  nav.invalidate();nav.invalidate()
  assert(nav.reachable(a,b))
  assert.equal(samples,initial*2)
  assert(nav.reachable(b,a))
  assert.equal(samples,initial*2)
  assert(nav.next(a,b).x>a.x)
  assert(!nav.reachable(a,at(9)))
  const corner=gridNavigation({...bounds,clear:(px,py)=>px===x&&py===y||px===x+1&&py===y+1})
  assert(!corner.reachable(at(0),at(1,1)))
  const stairs=gridNavigation({...bounds,clear:()=>true,floor:px=>px>=x?5:4})
  assert(!stairs.reachable(a,b))
  const scaled=gridNavigation({...bounds,spacing:2,clear:()=>true})
  assert(scaled.reachable(at(-4),at(4)))
  assert.throws(()=>gridNavigation({...bounds,spacing:0}))
}
{
  const road=[at(-110),at(0),at(110)].map((p,i)=>({...p,i}))
  const nav=roadNavigation(road)
  assert.equal(nav.next(road[0],road[2]),road[1])
  assert.equal(nav.next(road[2],road[0]),road[1])
  const goal=at(280)
  assert.equal(nav.next(road[0],goal),goal)
  const lanes=roadNavigation(road,{lane:()=>3})
  assert.equal(lanes.next(road[0],road[2]).y,y-3)
}

// A small field with no map module or custom decision loop.
const sites=[{...at(-3),id:'A'},{...at(3),id:'B'}]
const m=match(0,0,false,1,()=>.5,{size:8,sites})
const a=m.me,foe=m.units[8],other=m.units[9],friend=m.units[1]
m.field={clip:()=>1,nav:gridNavigation({...bounds,clear:()=>true})}
m.t=10
for(const u of [a,foe,other,friend])spawn(m,u,at(0))
Object.assign(a,at(-3))
Object.assign(friend,at(-3,-3))
m.orders=squads(m)
assignObjectives(m,0,{limit:1,score:(s,p)=>p.i})
const [one,two]=m.orders[0]
assert.equal(one.p,m.flags[1]);assert.equal(two.p,m.flags[0])
assignObjectives(m,0,{limit:1,pinned:s=>s===two?m.flags[1]:null,score:()=>1})
assert.equal(one.p,m.flags[0]);assert.equal(two.p,m.flags[1])
m.command={...at(3),until:11,code:'move'}
assert.equal(commandFor(m,a),m.command)
assert(!commandFor(m,foe))
assert(!commandFor(m,m.units[4]))
m.command.helper=friend
assert(!commandFor(m,a))
assert.equal(commandFor(m,friend),m.command)
delete m.command.helper
foe.hp=other.hp=0
assert.equal(think(m,a).f,1)
assert.equal(a.yaw,Math.PI/2)
const input={}
assert(advanceOnFoot(m,a,input,at(2),.75))
m.t+=2
assert(!commandFor(m,a))
assert(advanceOnFoot(m,a,input,at(2),.75)&&a.stalled>m.t)
friend.hp=0;friend.down=m.t+10
assert.equal(findPatient(m,a,10),friend)
assert(!findPatient(m,a,10,()=>false))
friend.down=m.t+.3
assert(!findPatient(m,a,10))

// Enemy selection honours sight caps, cover, hearing, the human focus
// limit and mission priority without changing reaction time on every tick.
foe.hp=other.hp=100
Object.assign(foe,at(1))
Object.assign(other,at(6))
assert.equal(chooseTarget(m,a,30),foe)
m.field.ai={vision:3}
assert(!chooseTarget(m,a,30))
m.field.ai={allowTarget:(m,a,b)=>b!==foe}
assert.equal(chooseTarget(m,a,30),other)
m.field.ai={}
m.field.clip=(a,b)=>b===foe?0:1
perceive(m,a)
assert.equal(a.target,other)
const react=a.react
m.t+=.1;perceive(m,a)
assert.equal(a.react,react)
m.field.clip=()=>0;foe.noise=m.t+1
perceive(m,a)
assert(!a.target&&a.memory.x===foe.x)
m.field.clip=()=>1;m.attackers=4
assert(!chooseTarget(m,foe,30))
m.attackers=0
assert.equal(chooseTarget(m,foe,30),a)

for(const file of ['bots','bot-cover','bot-support','squads','navigation','round']){
  const code=readFileSync(new URL('./src/global/'+file+'.js',import.meta.url),'utf8')
  assert.doesNotMatch(code,/\bm\.metro\b|from ['"]\.\/(metro|wake-|airfield|simulation|training)/)
}
console.log('Bot engine · grid rebuilds, corners, height, roads, squads, command priority, movement, rescues and perception passed')
