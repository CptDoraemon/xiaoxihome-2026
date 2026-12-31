import assert from 'node:assert/strict'
import {start,step,stations,defaultKit} from './src/global/training.js'
import {bearing,dist,carrier,rangeSite} from './src/global/config.js'
import {surface,altitude,deckHeight} from './src/global/elevation.js'
import {weapon,act,eye} from './src/global/combat.js'
import {selectMount,board} from './src/global/vehicles.js'
import {leave} from './src/global/rules.js'
import {feedback} from './src/global/feedback.js'
import {start as conquest} from './src/global/simulation.js'
const dt=1/60
function session(station='foot',team=0,role=0,aa=false){
  const m=start({station,team,role,aa})
  m.fx=feedback()
  m.random=()=>.5
  return m
}
const run=(m,n,input={})=>{for(let i=0;i<n;i++)step(m,dt,input)}
function point(a,b,error=0){
  a.yaw=bearing(a,b)+error*Math.PI/180
  a.pitch=Math.atan2((b.height??altitude(b)+1.55)-eye(a),dist(a,b))
}
assert.equal(stations.length,8)
for(const [id] of stations)for(const team of [0,1]){
  const m=session(id,team),a=m.me
  assert.equal(m.units.length,1)
  assert.equal(m.flags.length,0)
  assert.equal(a.v?.type||'foot',id)
  assert.equal(surface(a),id==='boat'?0:rangeSite.height)
  if(a.v)assert.equal(a.v.model,team)
  run(m,30)
  assert.ok(!m.range.reset&&a.hp&&!m.winner)
}
{
  const m=start(defaultKit()),a=m.me
  m.random=()=>.5
  for(const b of m.range.plates){
    if(!b.moving)assert.ok(Math.abs(dist(a,b)-b.d)<.01)
    point(a,b)
    run(m,1,{fire:true,zoom:true})
    run(m,13)
  }
  assert.equal(m.range.shots,6)
  assert.equal(m.range.bulls,6)
  assert.ok(m.range.plates.some(b=>b.moving&&b.x!==b.home))
  const fresh=start(m.range.selection)
  assert.equal(fresh.range.shots,0)
  assert.equal(fresh.me.ammo[0].left,30)
  assert.equal(surface(carrier),deckHeight)
  assert.equal(conquest(0,0,false,1).units.length,64)
}
{
  const m=session(),a=m.me
  const x=a.x
  run(m,100,{r:1,run:true})
  assert.ok(a.x>x+7&&a.x<x+8,'Stay inside divider')
  a.yaw=Math.PI/2
  run(m,1,{fire:true})
  assert.ok(Math.abs(m.traces[0].point.x-x-7.895)<.01,'Hit metal divider')
}
{
  const m=session('foot',0,1,true),a=m.me
  const v=m.vehicles.find(v=>v.targetDrone&&v.air)
  Object.assign(a,{x:rangeSite.x+195,y:-98})
  point(a,v)
  run(m,55,{fire:true})
  assert.ok(!a.tracking&&!m.shots.length,'Hangar blocks seeker')
  a.y=-51 // Aim through the gap between the first two hangars.
  point(a,v)
  run(m,46,{fire:true})
  assert.equal(m.shots[0]?.lock,v)
}
{
  const m=session('tank')
  run(m,1,{fire:true})
  run(m,45)
  assert.equal(m.range.hits,1)
  const wreck=m.vehicles.find(v=>v.targetDrone&&!v.hp)
  assert.ok(wreck)
  run(m,330)
  assert.equal(wreck.hp,100)
  assert.equal(m.fx.wrecks.length,0)
  assert.ok(!m.range.reset)
}
{
  const m=session('jet')
  run(m,510,{f:1})
  assert.ok(m.range.gates.every(g=>g.passed),'All five rings on runway course')
}
for(const team of [0,1]){
  const demo=session('foot',team,1,true)
  run(demo,44,{fire:true})
  assert.equal(demo.range.shots,1)
  run(demo,100)
  assert.equal(demo.range.hits,1)
  assert.equal(demo.vehicles.find(v=>v.targetDrone&&v.air).hp,50)
  const m=session('foot',team,1,true),a=m.me
  assert.equal(a.slot,2)
  const v=m.vehicles.find(v=>v.air&&v.targetDrone)
  assert.equal(weapon(a),team?'QW-2':'FIM-92')
  point(a,v,7)
  run(m,1)
  assert.equal(a.tracking,v)
  assert.ok(Math.abs(a.lock-m.t-.7)<1e-6)
  point(a,v,11)
  run(m,22,{fire:true})
  assert.equal(a.tracking,v)
  assert.equal(m.shots.length,0)
  point(a,v,22)
  run(m,9,{fire:true})
  assert.ok(a.reacquiring&&a.tracking===v&&!m.shots.length)
  point(a,v,9)
  run(m,24)
  assert.ok(a.lock<=m.t)
  m.items.push({kind:'smoke',x:(a.x+v.x)/2,y:(a.y+v.y)/2,z:0,h:99,r:9,end:m.t+.1})
  run(m,3,{fire:true})
  assert.ok(a.reacquiring&&!m.shots.length)
  m.items.length=0
  run(m,1,{fire:true})
  assert.equal(m.shots[0]?.lock,v)
  point(a,v,25);run(m,22,{fire:true})
  assert.ok(!a.tracking)
  assert.equal(a.ammo[2].left,2)
  v.hp=0
  const friendly=m.vehicles.find(v=>v.air&&!v.targetDrone)
  point(a,friendly);run(m,62,{fire:true})
  assert.ok(!a.tracking)
}
{
  const m=session('aa'),a=m.me
  run(m,130,{fire:true})
  assert.equal(m.range.shots,2)
  assert.equal(a.v.ammo.SAM,0)
  selectMount(a,1)
  run(m,90)
  assert.equal(m.range.hits,2)
  assert.equal(m.vehicles.find(v=>v.targetDrone&&v.air).hp,0)
  run(m,310)
  assert.equal(a.v.ammo.SAM,2)
  assert.equal(m.vehicles.find(v=>v.targetDrone&&v.air).hp,100)
}
{
  const m=session('aa'),a=m.me
  run(m,68)
  assert.ok(a.tracking&&a.lock<=m.t)
  leave(a)
  assert.ok(!a.tracking&&!a.lock)
}
{
  const m=session('aa'),a=m.me,v=a.v
  run(m,75,{fire:true})
  assert.equal(weapon(a),'SAM');assert.equal(v.ammo.SAM,1)
  assert.equal(m.shots.length,1)
  assert.ok(selectMount(a,1))
  assert.equal(weapon(a),'CIWS');assert.equal(a.tracking,null)
  run(m,10,{fire:true})
  assert.ok(v.ciwsHeat>0&&m.traces.length>0)
  assert.equal(v.ammo.SAM,1)
  run(m,115,{fire:true})
  assert.ok(v.vent>m.t)
  const shots=m.range.shots
  run(m,15,{fire:true});assert.equal(m.range.shots,shots)
  selectMount(a,0)
  assert.equal(weapon(a),'SAM')
  run(m,120)
  assert.equal(v.ciwsHeat,0)
  assert.equal(v.ammo.SAM,1)
}
{
  const m=conquest(1,0,false,1),a=m.me
  const v=m.vehicles.find(v=>v.hp&&v.type==='aa')
  board(a,v,0);selectMount(a,1)
  m.traces=[];m.t=2;act(m,a,{fire:true},dt)
  assert.equal(a.firedWeapon,'CIWS')
  assert.equal(m.traces.length,1)
}
console.log('Training stations, live targets, range reset, gates, both engineer launchers, SAM and CIWS passed')
