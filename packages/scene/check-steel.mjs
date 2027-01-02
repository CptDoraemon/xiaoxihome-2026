import assert from 'node:assert/strict'
import {create,step,deployments} from './src/global/steel-tide.js'
import {launch} from './src/global/ballistics.js'
import {X,slide} from './src/global/steel-layout.js'
import {board,destroy,guns,reloadPods,mountCooling} from './src/global/vehicles.js'
import {redeploy} from './src/global/rules.js'
import {objective} from './src/global/hud.js'
import {report,summary} from './src/global/operations.js'
import {conquest} from './src/global/conquest.js'

for(const team of [0,1])for(const option of deployments[team]){
  const m=create({team,ride:option.id}),a=m.me
  assert.equal(m.units.length,64)
  assert.equal(m.vehicles.length,34)
  assert.equal(new Set(m.vehicles.flatMap(v=>v.seats)).size,64)
  assert.equal(a.v.type,option.type)
  assert.equal(a.seat,option.seat)
  assert.ok(objective(m))
  if(a.v.type==='jet')assert.deepEqual(guns(a),['Gatling','AAM','Bomb'])
  if(a.v.type==='gunship'){
    a.v.ammo.Rockets=0;reloadPods(a.v,0);assert.equal(a.v.rocketReady,0)
  }
  step(m,1/60)
}
import {act,effects,weapon} from './src/global/combat.js'
import {eye} from './src/global/ballistics.js'
import {altitude} from './src/global/elevation.js'
// Fire through the actual seat, ballistic trace and armor resolver on each side.
for(const team of [0,1]){
  const ride=deployments[team].find(o=>o.type==='gunship'&&o.seat===1).id
  const m=create({team,ride,random:()=>.5}),a=m.me
  const target=m.vehicles.find(v=>v.type==='tank'&&v.model!==team)
  m.vehicles=[a.v,target];m.t=80
  for(const unit of [a,a.v])Object.assign(unit,{x:X-480,y:0,z:30,yaw:Math.PI/2})
  Object.assign(target,{x:X-380,y:0})
  a.pitch=Math.atan2(altitude(target)+1-eye(a),100)
  assert.equal(weapon(a),'Autocannon')
  function shoot(yaw,damage){
    target.yaw=yaw
    const hp=target.hp
    m.t+=.25
    act(m,a,{fire:true,zoom:true},1/60)
    for(let i=0;i<10;i++){m.t+=1/60;effects(m,1/60)}
    assert.ok(Math.abs(hp-target.hp-damage)<1e-6,`AP expected ${damage}, got ${hp-target.hp}`)
    assert.equal(a.confirm>m.t,damage>0)
  }
  shoot(-Math.PI/2,1);shoot(0,100/60);shoot(Math.PI/2,2.5)
  target.damage={Autocannon:0};shoot(0,0)
  delete target.damage
  a.yaw=0;shoot(0,0);a.yaw=Math.PI/2
  m.field.protected=()=>true;shoot(0,0)
}
const match=create(),a=match.me,v=a.v
const advance=(m,n,input)=>{for(let i=0;i<n;i++)step(m,1/60,input)}
match.report=report()
assert.ok(board(a,v,1))
const driver=v.seats[0]
// Feed service directly to isolate the driver's input and other vehicles.
match.t=10;v.hp=50;v.x=X-520
const hold=(n,input)=>{
  for(let i=0;i<n;i++){
    match.t+=1/60;a.input=input
    match.field.holdFire(a,input,1/60)
  }
}
hold(420,{repair:true,fire:true})
assert.ok(Math.abs(v.hp-80)<1e-5)
assert.equal(v.heat,0)
hold(180,{repair:true})
assert.ok(Math.abs(v.hp-80)<1e-5)
hold(360,{fire:true})
assert.ok(v.vent>match.t)
assert.equal(mountCooling(a,match.t).left,3)
assert.equal(mountCooling(a,match.t+1.5).remaining,.5)
v.hp=15;match.field.damaged(v,null,'Cannon')
hold(60,{repair:true})
assert.ok(v.safeUntil>match.t)
assert.equal(v.hp,15)
assert.ok(summary(match).includes('Fires put out'))
v.hp=50;hold(360,{repair:true})
const hp=v.hp
match.field.damaged(v,null,'Cannon')
hold(180,{repair:true})
assert.equal(v.hp,hp)
assert.ok(board(a,v,0))
assert.equal(v.seats[1],driver)
assert.equal(match.field.damageFor(v,'Bomb',0),60)
assert.equal(match.field.damageFor(v,'Bomb',10),30)

const battle=create(),tank=battle.me.v,p=battle.flags[2]
for(const vehicle of [tank,battle.vehicles[13]]){
  for(const unit of [vehicle,...vehicle.seats])Object.assign(unit,{x:p.x,y:p.y})
}
conquest(battle,1,battle.field.scoring)
assert.deepEqual(p.count,[1,0])
conquest(battle,17,battle.field.scoring)
assert.equal(p.owner,0)
assert.deepEqual(tank.seats.map(a=>a.score),[100,100])
const before=battle.tickets[0]
destroy(battle,tank,null)
assert.equal(battle.tickets[0],before-3)
assert.equal(battle.me.hp,0)
assert.equal(battle.field.previousSeat(),'0-0')
assert.equal(battle.field.seatReady('0-0'),18)
assert.equal(battle.field.seatReady('1-1'),0)
advance(battle,301)
assert.ok(redeploy(battle,tank.base,0,false,'1-1'))
assert.equal(battle.me.seat,1)
advance(battle,800)
assert.ok(tank.hp&&tank.seats.every(Boolean))
assert.equal(new Set(battle.vehicles.flatMap(b=>b.seats)).size,64)
for(let n=0;n<2;n++){
  destroy(battle,tank,null)
  advance(battle,1100)
  assert.ok(Number.isFinite(tank.x)&&tank.hp&&tank.seats.every(Boolean))
}
for(const dir of [-1,1]){
  const o={x:X,y:dir*130,z:0}
  for(let i=0;i<260;i++){
    o.y-=dir;slide(o)
    if(i===129)assert.equal(o.z,8.5)
  }
  assert.ok(Math.abs(o.y)>125&&o.z===0)
}
console.log('Steel Tide · 64 deployments, repair, fire, heat, seats, capture, losses, respawns and railway passed')


const {dispatch,tacticalDrive,evade}=await import('./src/global/armored-tactics.js')
const {crewThink}=await import('./src/global/armored-plan.js')
const {floor,layout}=await import('./src/global/steel-layout.js')
for(const box of layout.boxes){
  assert.ok(layout.boxes.some(b=>Math.abs(b.x+box.x-2*X)<.01&&b.y===box.y&&b.kind===box.kind))
}
for(let x=0;x<=1200;x+=17)for(let y=-800;y<=800;y+=37)assert.equal(floor(X+x,y),floor(X-x,y))
const test=create()
const rail=test.flags[2]
test.t=110;rail.count=[2,2];dispatch(test)
assert.equal(test.tactics.flanks,0)
test.t+=32;dispatch(test)
for(const team of [0,1]){
  const vehicles=test.vehicles.filter(v=>v.model===team)
  const pair=vehicles.filter(v=>v.flank)
  assert.equal(pair.length,2)
  assert.ok(pair.every(v=>v.goal===rail&&v.flank.p===rail))
  assert.ok(Math.abs(pair[0].flank.x-pair[1].flank.x)>=25)
  for(const p of test.flags)assert.ok(vehicles.filter(v=>v.goal===p).length<=7)
}
const hull=test.vehicles[1]
Object.assign(hull,{x:X-410,y:0,hp:45,yaw:Math.PI/2})
hull.seats[1].input.repair=true
const enemy=test.vehicles[17]
Object.assign(enemy,{x:X-180,y:0})
const clip=test.field.clip
test.field.clip=(from,to)=>to.x<hull.x-6?.4:1
assert.ok(tacticalDrive(test,hull,enemy).f<0)
test.t+=2.5
assert.deepEqual(tacticalDrive(test,hull,enemy),{})
test.field.clip=clip
const heli=test.vehicles.find(v=>v.type==='gunship'&&v.model===0)
Object.assign(heli,{x:X-350,y:100,z:65})
for(const [i,gun] of test.vehicles.slice(17,19).map(v=>v.seats[1]).entries()){
  Object.assign(gun.v,{x:heli.x,y:heli.y-120-i*15,z:0})
  gun.fired=test.t;gun.yaw=0
}
assert.equal(evade(test,heli),false)
test.t+=.8
for(const tank of test.vehicles.slice(17,19))tank.seats[1].fired=test.t
assert.equal(evade(test,heli),true)
assert.equal(crewThink(test,heli.seats[0]).alt,24)
const escort=test.vehicles.find(v=>v.type==='jet'&&!v.model&&v.mission.escort)
crewThink(test,escort.seats[0])
assert.equal(test.tactics.escortTicks,1)
console.log('Steel Tide · mirrored cover, flank pair, line of sight, repair stop, overlapping HMG and escort passed')


// An armed strike jet releases on the predicted ground track, even when
// its sight is looking down. Opposing runs must be mirror images.
for(const team of [0,1]){
  const trial=create({team,random:()=>.5})
  trial.t=105
  const side=team?-1:1
  const jet=trial.vehicles.find(v=>v.type==='jet'&&v.model===team&&!v.mission.escort)
  const pilot=jet.seats[0]
  const target=trial.vehicles.find(v=>v.model!==team&&!v.air)
  const pose={x:X-side*390,y:0,z:105,yaw:side*Math.PI/2,speed:85}
  Object.assign(jet,pose);Object.assign(pilot,pose)
  Object.assign(target,{x:X,y:0,z:0,speed:0})
  assert(crewThink(trial,pilot).fire)
  assert.equal(pilot.mount,2)
  const bomb=launch(pilot,'Bomb',null,trial.t)
  assert.equal(bomb.vx,side*85)
  assert.equal(bomb.vz,0)
  jet.yaw=0
  assert(!crewThink(trial,pilot).fire)
  const before=trial.driveIndex
  step(trial,1/60)
  assert.notEqual(trial.driveIndex,before)
  step(trial,1/60)
  assert.equal(trial.driveIndex,before)
}
const clash=create()
const [left,right]=clash.vehicles
Object.assign(left,{x:X-350,y:0})
Object.assign(right,{x:left.x+4,y:0})
clash.field.slide(left,1.8)
assert.ok(right.x-left.x>=5.199)
const flier=clash.vehicles.find(v=>v.type==='gunship'&&!v.model)
const gunner=flier.seats[1]
gunner.human=true
for(const member of [flier,...flier.seats])Object.assign(member,{x:X-350,y:0,z:52})
clash.t=50
Object.assign(clash.vehicles[17],{x:flier.x+240,y:flier.y})
const hover=crewThink(clash,flier.seats[0])
assert.equal(hover.f,0)
assert.equal(hover.r,0)
console.log('Steel Tide · hull separation and stable firing window for human helicopter gunner passed')


// The two runways face the same world direction. A half-turn used to send
// the eastern interceptor into a different opening engagement.
for(const team of [0,1]){
  let seed=41
  const m=create({team,reverseOrder:!!team,random:()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})
  m.me.human=false
  assert.equal(m.units[0].team,team)
  for(const w of m.vehicles.filter(v=>!v.model)){
    const e=m.vehicles.find(v=>v.model&&v.number===w.number)
    assert.equal(w.x+e.x,2*X)
    assert.equal(w.y,e.y)
    assert.equal(w.yaw,-e.yaw||0)
  }
  const arrivals=[null,null]
  for(let tick=0;tick<80*60;tick++){
    step(m,1/60)
    for(const side of [0,1])if(m.flags[2].count[side])arrivals[side]??=m.t
  }
  assert.ok(arrivals.every(t=>t>70)&&Math.abs(arrivals[0]-arrivals[1])<2)
  assert.ok(m.tactics.cover&&m.tactics.escortTicks)
  console.log('Steel Tide · seed 41, reverse order',!!team,'rail arrivals',arrivals.map(t=>t.toFixed(2)))
}
