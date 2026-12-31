import assert from 'node:assert/strict'
import {start,step,stations,defaultKit} from './src/global/training.js'
import {bearing,dist,carrier,rangeSite,launcherPhase} from './src/global/config.js'
import {surface,altitude,deckHeight} from './src/global/elevation.js'
import {weapon,act,eye} from './src/global/combat.js'
import {gunPath,lineOfFire,launch} from './src/global/ballistics.js'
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
// Compare a clear, level shot against a closed-form trajectory at the
// declared zero and further out. Check that rounding never drives hit logic.
for(const [name,speed,zero,bore] of [
  ['M4A1',540,75,.05],['QBZ-97',540,75,.05],['MP5',340,35,.045],['QCW-05',340,35,.045],
  ['M249',580,75,.05],['QBB-95',580,75,.05],['M24',650,100,.065],['Type 88',650,100,.065],
  ['M9',295,25,.035],['QSZ-92',295,25,.035],['Suppressed M9',295,25,.035],['Suppressed QSZ-92',295,25,.035],
  ...['Coax','HMG','GPMG','Minigun'].map(n=>[n,710,100,.06]),
  ['Autocannon',760,150,.06],['Gatling',850,200,.06],['CIWS',920,200,.06]
]){
  const m=session(),a=m.me
  a.z=65
  const path=gunPath(a,name,.2,0)
  for(const d of [zero,300,500]){
    const line=lineOfFire(m,path,{d})
    const below=bore*(1-d/zero)+4.905*d*(d-zero)/speed**2
    assert.ok(Math.abs(line.point.z+below-eye(a))<1e-6,name+' elevation at '+d)
    assert.ok(Math.abs(line.duration-d/speed)<1e-6,name+' time of flight')
  }
}
{
  // At halfway to a 300 m target the arc clears a low obstruction
  // that would intercept the straight chord to the lowered hit point.
  const m=session(),a=m.me
  const path=gunPath(a,'M4A1',0,0)
  const cloud={kind:'smoke',x:a.x,y:a.y+150,z:rangeSite.height,h:1.3,r:2,end:5}
  m.items.push(cloud)
  const hit={d:300}
  assert.equal(lineOfFire(m,path,hit).hit,hit)
  cloud.h=1.7
  const blocked=lineOfFire(m,path,hit)
  assert.ok(!blocked.hit&&blocked.contact.kind==='smoke'&&blocked.point.y<cloud.y)
}
{
  const m=session(),a=m.me
  for(const k of ['gl','at','Cannon','Rockets'])assert.ok(launch(a,k,null,0).g>0)
  for(const k of ['TOW','FIM-92','QW-2','AAM','SAM'])assert.equal(launch(a,k,null,0).g,0)
}
{
  // At 300 m a centre-mass rifle shot strikes the floor. Aiming at eye
  // level hits the legs, and compensating for drop produces a headshot.
  const m=session(),a=m.me
  m.range.plates=[]
  const b={...a,human:false,team:1,y:a.y+300,hp:200,assists:new Map()}
  m.units.push(b)
  for(const [height,damage] of [[.9,0],[1.58,18*.85],[2.566,36]]){
    a.pitch=Math.atan2(height-1.58,300)
    const hp=b.hp
    run(m,1,{fire:true,zoom:true})
    assert.ok(Math.abs(hp-b.hp-damage)<1e-6,'Bullet height for damage')
    if(!damage)assert.ok(m.traces.at(-1).point.y<b.y)
    run(m,10)
  }
}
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
    const d=dist(a,b)
    const below=.05*(1-d/75)+4.905*d*(d-75)/540**2
    a.pitch+=Math.atan2(below,d)
    run(m,1,{fire:true,zoom:true})
    assert.ok(Math.abs(b.strike.z)<.005,'Compensated '+b.d+' m shot')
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
  // Uncompensated fire falls below the sight. Short-range shots should
  // still group on the centre, and the 300 m shot should hit the lower ring.
  const m=session(),a=m.me
  for(const b of m.range.plates){
    point(a,b)
    const d=dist(a,b),elevation=d*Math.tan(a.pitch)
    run(m,1,{fire:true,zoom:true})
    const flight=d/(540*Math.cos(a.pitch))
    const z=eye(a)-.05+elevation+(.05/75+4.905*75/540**2)*d-4.905*flight**2
    assert.ok(Math.abs(b.strike.z-(z-b.height))<.001)
    assert.ok(Math.abs(m.traces.at(-1).point.z-z)<.001)
    run(m,13)
  }
  assert.equal(m.range.hits,6)
  assert.equal(m.range.bulls,5)
  assert.ok(m.range.last.vertical<-.97&&m.range.last.vertical>-.99)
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
for(const team of [0,1])for(const aa of [false,true]){
  const m=session('foot',team,1,aa),a=m.me
  a.slot=2
  if(!aa)a.pitch=.3
  run(m,48)
  const ammo=a.ammo[2],full=ammo.left
  assert.equal(weapon(a),aa?team?'QW-2':'FIM-92':team?'PF-98':'SRAW')
  assert.equal(launcherPhase(a,m.t),null)
  run(m,1,{fire:true})
  assert.equal(ammo.left,full-1)
  assert.ok(launcherPhase(a,m.t)<.01)
  run(m,30,{fire:true,zoom:true})
  assert.ok(Math.abs(launcherPhase(a,m.t)-.5)<.001)
  a.slot=0
  assert.equal(launcherPhase(a,m.t),null)
  a.slot=2
  run(m,29,{fire:true})
  assert.equal(ammo.left,full-1)
  assert.equal(m.fx.sounds.filter(e=>e.kind==='reload').length,3)
  // Last tube fires at the original interval and never starts a phantom reload.
  ammo.left=1
  run(m,1,{fire:true})
  assert.equal(ammo.left,0)
  assert.equal(launcherPhase(a,m.t),null)
  run(m,65,{fire:true})
  assert.equal(m.range.shots,2)
  assert.equal(m.fx.sounds.filter(e=>e.kind==='reload').length,3)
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
