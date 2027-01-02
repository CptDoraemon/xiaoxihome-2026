import assert from 'node:assert/strict'
import {start,step,stations,defaultKit} from './src/global/training.js'
import {crossGate,flightCourse,raceTime} from './src/global/flight-course.js'
import {flightInput} from './src/global/flight.js'
import {bearing,dist,launcherPhase} from './src/global/config.js'
import {carrier} from './src/global/wake-data.js'
import {rangeSite} from './src/global/training-data.js'
import {surface,altitude} from './src/global/elevation.js'
import {deckHeight} from './src/global/training-data.js'
import {weapon,act,eye,effects,reload} from './src/global/combat.js'
import {airTrack,warning,gunContact} from './src/global/air-systems.js'
import {sortieInfo} from './src/global/sorties.js'
import {waveform} from './src/global/soundscape.js'
import {dispense,drawFlares,flarePanel} from './src/global/flares.js'
import {gunPath,lineOfFire,launch} from './src/global/ballistics.js'
import {blocked} from './src/global/terrain.js'
import {boxField} from './src/global/box-field.js'
import {selectMount,board,fleet,guns,mountState,mountWait,mountCooling,resetVehicle} from './src/global/vehicles.js'
import {cannonCycle} from './src/global/running-gear.js'
import {playerInput,chooseWeapon} from './src/global/controls.js'
import {mouseButtons} from './src/global/mouse.js'
import {zoomLens} from './src/global/optics.js'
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
// Drive actual button edges through the render-frame / fixed-step boundary.
// With aim held, every fast tap must survive even if released between ticks.
for(const team of [0,1])for(const role of [0,3])for(const hz of [30,60,144])for(const cps of [8,12,15]){
  const m=session('foot',team,role),a=m.me,keys=new Set()
  chooseWeapon(a,1)
  const screen=new EventTarget(),doc=screen.ownerDocument=new EventTarget()
  const buttons=mouseButtons(screen,(el,k,fn)=>el.addEventListener(k,fn),()=>true)
  const press=button=>screen.dispatchEvent(Object.assign(new Event('mousedown'),{button}))
  const release=button=>doc.dispatchEvent(Object.assign(new Event('mouseup'),{button}))
  press(2)
  let clicks=0,ticks=0,last=-4
  for(let frame=1;frame<=hz;frame++){
    while(clicks*hz<frame*cps){press(0);release(0);clicks++}
    const input=playerInput(a,keys,buttons)
    assert(input.zoom&&!input.sustain)
    while((ticks+1)*hz<=frame*60){
      const before=m.range.shots
      step(m,dt,input)
      if(m.range.shots>before){
        assert(ticks-last>=4)
        last=ticks
      }
      ticks++;buttons.tap=false;input.fire=input.sustain
    }
  }
  assert.equal(m.range.shots,cps,weapon(a)+' at '+hz+' Hz and '+cps+' clicks/s')
  assert.equal(a.ammo[1].left,15-cps)
}
{
  const m=session('foot',0,3),a=m.me,keys=new Set(),buttons={fire:true,tap:true}
  const frame=()=>{step(m,dt,playerInput(a,keys,buttons));buttons.tap=false}
  frame()
  const rifleReady=a.next
  chooseWeapon(a,1);buttons.tap=true
  for(let i=0;i<12;i++)frame()
  assert.equal(a.ammo[1].left,14,'A held trigger fires once after switching to pistol')
  assert.equal(a.next,rifleReady)
  buttons.tap=true;frame()
  buttons.tap=true;frame();frame()
  assert.equal(a.ammo[1].left,13,'A tap during initial recoil cannot bypass reset')
  buttons.tap=true;frame();frame()
  assert.equal(a.ammo[1].left,12,'A tap one tick early fires exactly at reset')
  frame();frame();buttons.tap=true;frame()
  chooseWeapon(a,0);chooseWeapon(a,1);frame()
  assert.equal(a.ammo[1].left,12,'Switching cancels a buffered tap')
  reload(m,a);buttons.tap=true;frame()
  for(let i=0;i<105;i++)frame()
  assert.equal(a.ammo[1].left,15,'No buffered shot after reloading')
}
console.log('M9 and QSZ-92 with and without suppressor · 8, 12 and 15 clicks/s at 30, 60 and 144 Hz passed')
{
  const m=session(),a=m.me,keys=new Set(['ControlLeft'])
  const move=n=>run(m,n,playerInput(a,keys,{}))
  move(1);assert(a.low)
  a.prone=true;keys.add('Space');move(1)
  assert(a.z>0&&!a.low&&!a.prone)
  keys.delete('Space');move(60)
  assert(!a.z&&!a.low&&!a.prone)
  keys.clear();move(1);keys.add('ControlRight');move(1);assert(a.low)
}
for(const team of [0,1]){
  const m=session('gunship',team),a=m.me,v=a.v
  v.z=a.z=90
  reload(m,a)
  assert.equal(v.rocketReady,0)
  run(m,1,{fire:true})
  assert.equal(v.ammo.Rockets,13)
  reload(m,a)
  const deadline=v.rocketReady
  assert.equal(deadline,m.t+5)
  run(m,25,{fire:true});reload(m,a)
  assert.equal(v.rocketReady,deadline)
  assert.equal(v.ammo.Rockets,13)
  assert.ok(board(a,v,1))
  assert.equal(mountWait(a,m.t),0)
  run(m,1,{fire:true})
  selectMount(a,1);run(m,1,{fire:true})
  assert.equal(v.ammo.TOW,3)
  assert.equal(m.range.shots,3)
  assert.ok(board(a,v,0))
  run(m,272)
  assert.equal(v.ammo.Rockets,13)
  run(m,1,{fire:true})
  assert.equal(m.range.shots,3)
  assert.equal(v.ammo.Rockets,14)
  assert.equal(v.rocketReady,0)
  run(m,144,{fire:true})
  assert.equal(v.ammo.Rockets,0)
  assert.ok(Math.abs(mountWait(a,m.t)-5)<1e-6)
  run(m,299,{fire:true})
  assert.equal(v.ammo.Rockets,0)
  run(m,1);assert.equal(v.ammo.Rockets,14)
  run(m,1,{fire:true});assert.equal(v.ammo.Rockets,13)
  reload(m,a);resetVehicle(v);assert.equal(v.rocketReady,0)
  const j=session('jet',team)
  selectMount(j.me,3);j.me.v.ammo.Rockets=1
  run(j,1,{fire:true});reload(j,j.me);run(j,310)
  assert.equal(j.me.v.ammo.Rockets,0)
  const drill=course=>start({...defaultKit(),station:'jet',course,team})
  const evade=drill('evasion'),e=evade.range.sortie
  run(evade,120)
  const lock=warning(evade,e.jet)
  assert.equal(lock.level,1);assert.equal(lock.clock,1)
  run(evade,80)
  const incoming=warning(evade,e.jet)
  assert.equal(incoming.level,2);assert.ok(incoming.period<lock.period)
  run(evade,66)
  const near=warning(evade,e.jet)
  assert.equal(near.level,3);assert.ok(near.period<incoming.period)
  run(evade,1,{flare:true});assert.equal(e.countered,1)
  run(evade,612);run(evade,1,{flare:true})
  assert.equal(e.result?.label,'Clean escape')
  assert.equal(e.countered,2)
  assert.equal(e.weapons.size,2)
  assert.ok([...e.weapons.values()].every(p=>p.length>4&&p.done))
  assert.equal(e.events.filter(i=>i.label==='Missile defeated').length,2)
  const count=e.flight.length,end=evade.t
  run(evade,50);assert.equal(e.flight.length,count);assert.equal(evade.t,end)
  const loss=drill('evasion')
  run(loss,1200);assert.equal(loss.range.sortie.result.label,'Aircraft lost')
  const recovery=drill('carrier')
  run(recovery,40);run(recovery,10,{pitch:-1});run(recovery,920)
  assert.equal(recovery.range.sortie.result.label,'Wire caught')
  const miss=drill('carrier')
  run(miss,960);assert.equal(miss.range.sortie.result.label,'Wave off')
  const strike=drill('strike')
  run(strike,395)
  assert.equal(sortieInfo(strike),'RELEASE NOW')
  run(strike,360,{fire:true})
  assert.ok(strike.range.sortie.result.pass)
  assert.equal(strike.range.shots,1)
  const duel=drill('dogfight'),b=duel.range.sortie.enemy
  const pilot=duel.me,track=airTrack(duel,pilot)
  assert.equal(track.b,b)
  assert.ok(track.lead.x>b.x)
  assert.ok(!gunContact(gunPath(pilot,'Gatling',0,0),b))
  const lead=track.lead
  const pitch=Math.atan2(lead.z-eye(pilot)+.06,dist(pilot,lead))
  assert.ok(gunContact(gunPath(pilot,'Gatling',bearing(pilot,lead),pitch),b)>0)
  // Track the moving fighter with the actual pilot axes and hold AAM fire.
  selectMount(pilot,1)
  const clamp=n=>Math.min(1,Math.max(-1,n))
  for(let i=0;i<500&&!duel.range.sortie.result;i++){
    const up=Math.atan2(altitude(b)+2-eye(pilot),dist(b,pilot))
    step(duel,dt,{r:clamp((bearing(pilot,b)-pilot.yaw)/dt/.91),
      pitch:clamp((up-pilot.pitch)/dt/1.12),fire:true})
  }
  assert.equal(duel.range.sortie.result?.label,'Bandit down')
}
const alerts=['lockTone','launchTone','urgentTone'].map(waveform)
assert.ok(alerts.every(a=>a.every(Number.isFinite)&&a.some(n=>Math.abs(n)>.1)))
assert.equal(new Set(alerts.map(a=>a.length)).size,3)
console.log('Both factions · gunship pod reload, 4 flight exercises, lead, alarms and review timeline passed')
for(const type of ['jet','gunship','lift'])for(const team of [0,1]){
  const m=session(type,team),a=m.me,v=a.v
  a.z=v.z=73
  if(type==='jet'){v.speed=75;v.throttle=.79}
  const launcher={team:1-team,x:v.x,y:v.y+119,z:73,yaw:Math.PI,pitch:0}
  const incoming=kind=>launch(launcher,kind,v,m.t)
  m.shots.push(incoming('SAM'))
  const fire=playerInput(a,new Set(['KeyX']),{fire:false,zoom:false,tap:false})
  step(m,dt,{})
  assert.equal(m.shots.length,1)
  assert(v.threat>m.t&&fire.flare)
  m.shots.push(incoming('AAM'),incoming('FIM-92'),incoming('QW-2'))
  step(m,dt,fire)
  assert.equal(v.flares,1);assert.equal(v.threat,0)
  assert.equal(v.decoy.broken,4);assert.equal(m.shots.length,0)
  assert(m.fx.sounds.some(e=>e.kind==='flares'&&e.own))
  const t=m.t,labels=[]
  const c=new Proxy({},{get:(o,k)=>k==='fillText'?s=>labels.push(s):()=>{}})
  flarePanel(c,v,t+.1,1280,720,true,false,k=>k)
  assert(labels.some(s=>s.includes('MISSILE DEFEATED ×4')))
  let cores=0
  const particles={puff:(x,y,z,w,l)=>{if(l>6)cores++},glow(){},streak(){}}
  const camera={x:v.x,y:altitude(v)+6,z:-v.y+20}
  drawFlares(particles,v,t+.5,camera,false,false)
  assert.equal(cores,8)
  drawFlares(particles,v,t+5,camera,false,false)
  assert.equal(cores,8)
  m.t=t+1.98;m.shots.push(incoming('SAM'),launch(launcher,'Rockets',null,m.t))
  effects(m,dt)
  assert.deepEqual(m.shots.map(b=>b.kind),['Rockets'])
  assert.equal(v.decoy.broken,5)
  m.t=t+2.01;m.shots.push(incoming('SAM'));effects(m,dt)
  assert.equal(m.shots.length,2)
  assert(!dispense(v,t+9.99))
  assert(dispense(v,t+10));assert.equal(v.flares,0)
  assert(!dispense(v,t+20))
  if(type!=='jet'){
    board(a,v,1)
    assert(!playerInput(a,new Set(['KeyX']),{}).flare)
  }
  resetVehicle(v);assert.equal(v.flares,2);assert.equal(v.decoy,null)
}
console.log('Both factions · fighter, gunship and transport flares, all four guided threats, HUD, ammo and recovery passed')
// The firing interval travels with the gun. Check actual shot counts, not
// just the currently displayed selection, at consecutive simulation ticks.
for(const team of [0,1]){
  const m=session('tank',team),a=m.me,v=a.v
  a.next=15
  run(m,1,{fire:true})
  const time=m.t
  assert.equal(v.ammo.Cannon,39)
  assert.equal(mountWait(a,m.t),4)
  selectMount(a,1);run(m,1,{fire:true})
  assert.equal(m.range.shots,2);assert.equal(a.firedWeapon,'Coax')
  assert.notEqual(mountState(a,0),mountState(a,1))
  assert(cannonCycle(a,m.t).kick>.98)
  assert(mountWait(a,m.t,0)>3.9)
  selectMount(a,0);run(m,1,{fire:true})
  assert.equal(m.range.shots,2)
  board(a,v,1);run(m,1,{fire:true})
  assert.equal(m.range.shots,3);assert.equal(a.firedWeapon,'HMG')
  leave(a);board(a,v,0);run(m,1,{fire:true})
  assert.equal(m.range.shots,3)
  assert.equal(a.next,15)
  run(m,119,{fire:true})
  assert(cannonCycle(a,m.t).shell)
  run(m,116,{fire:true})
  assert.equal(m.range.shots,3)
  run(m,1,{fire:true})
  assert(Math.abs(m.t-time-4)<1e-8);assert.equal(v.ammo.Cannon,38)
  assert.equal(m.range.shots,4)
  selectMount(a,1);run(m,270,{fire:true})
  assert(mountState(a).heat>=1&&mountWait(a,m.t)>.5)
  assert.equal(mountCooling(a,m.t).left,mountWait(a,m.t))
  selectMount(a,0);run(m,1,{fire:true})
  assert.equal(v.ammo.Cannon,37)
  assert.equal(mountCooling(a,m.t),null)
  run(m,155)
  selectMount(a,1);run(m,1,{fire:true})
  assert.equal(a.firedWeapon,'Coax');assert(mountState(a).heat<.3)
  selectMount(a,0)
  const oldGun=mountState(a)
  resetVehicle(v);assert.equal(mountWait(a,m.t),0)
  assert.notEqual(mountState(a),oldGun)
  assert.equal(mountState(a,1).heat,0)

  const jet=session('jet',team),pilot=jet.me
  pilot.z=pilot.v.z=52
  pilot.v.speed=60;pilot.v.throttle=60/95
  const target=jet.vehicles.find(b=>b.targetDrone&&b.air)
  target.x=target.pad.x=pilot.x;target.y=pilot.y+280
  selectMount(pilot,1);run(jet,94,{fire:true})
  assert.equal(pilot.v.ammo.AAM,3)
  for(const index of [2,3,4,0]){
    selectMount(pilot,index)
    const shots=jet.range.shots
    run(jet,1,{fire:true})
    assert.equal(jet.range.shots,shots+1)
    assert.equal(pilot.firedWeapon,guns(pilot)[index])
  }
  for(const index of [2,3,4]){
    selectMount(pilot,index);run(jet,1,{fire:true})
    assert.equal(jet.range.shots,5)
  }
  const heli=session('gunship',team),gunner=heli.me
  board(gunner,gunner.v,1)
  for(const index of [1,0,1]){selectMount(gunner,index);run(heli,1,{fire:true})}
  assert.equal(heli.range.shots,2)
  assert.equal(gunner.v.ammo.TOW,3)
  const lift=session('lift',team),door=lift.me
  for(const seat of [1,2,1]){board(door,door.v,seat);run(lift,1,{fire:true})}
  assert.equal(lift.range.shots,2,'two physical miniguns have distinct deadlines')
}
console.log('Both teams · per-mount cooldowns, idle cooling, seat changes, dismounts and vehicle reset passed')
{
  let seats=0,cases=0
  for(const [type,spec] of Object.entries(fleet))for(let seat=0;seat<spec[2];seat++){
    seats++
    const slots=spec[5][seat],weapons=slots?.length?slots:slots?['']:['M4A1','M9']
    for(const [index,name] of weapons.entries())for(const space of [false,true]){
      // Exercise unlisted hulls in a test fixture on the range's tank pad.
      const fixture=!stations.some(([id])=>id===type)
      const m=session(fixture?'tank':type),a=m.me,v=a.v
      if(fixture){
        leave(a)
        v.type=type;v.seats=Array(spec[2]).fill(null)
        resetVehicle(v)
        assert(board(a,v,0))
      }
      if(seat)assert.ok(board(a,v,seat))
      assert.equal(board(a,v,v.seats.length),false)
      assert.equal(a.seat,seat)
      assert.equal(chooseWeapon(a,index),!!name)
      assert.equal(chooseWeapon(a,9),false)
      assert.equal(weapon(a),name)
      const key=new Set(['KeyW','KeyD','ArrowUp','ArrowLeft'])
      const buttons={fire:false,tap:false,zoom:true}
      const lens=zoomLens(false)
      for(const third of [true,false]){
        const normal=lens.update(a,third,false,1).fov
        assert.ok(lens.update(a,third,true,1).fov<normal)
        assert.equal(lens.update(a,third,false,1).fov,normal)
      }
      if(v.air)a.z=v.z=52
      if(type!=='aa')v.speed=type==='jet'?60:8
      if(name==='AAM'){
        const target=m.vehicles.find(b=>b.targetDrone&&b.air)
        target.x=target.pad.x=v.x;target.y=v.y+300
        key.delete('KeyD');key.delete('ArrowUp');key.delete('ArrowLeft')
      }
      const label=type+' F'+(seat+1)+' '+name+(space?' Space':' mouse')
      const frame=()=>{
        const input=playerInput(a,key,buttons)
        assert.equal(input.jump,false)
        assert.equal(input.zoom,true)
        step(m,dt,input)
        buttons.tap=false
      }
      for(let i=0;i<4;i++)frame()
      assert.equal(a.fired,-10,label+' movement only')
      if(space)key.add('Space')
      else buttons.fire=true
      buttons.tap=!space||!slots&&index===1
      const x=v.x,y=v.y
      frame()
      if(name==='AAM'||name==='SAM'){
        assert.equal(a.fired,-10,label+' requires lock')
        for(let i=0;i<125&&a.fired<0;i++)frame()
      }
      if(type!=='aa')assert.ok(Math.hypot(v.x-x,v.y-y)>.001,label+' moving')
      else assert.ok(v.x===x&&v.y===y)
      assert.equal(a.fired>=0,!!name,label)
      assert.equal(playerInput(a,key,buttons).fire,!!name&&(!!slots||!index),label+' held')
      if(name&&guns(a))assert.equal(a.firedWeapon,name,label)
      if(!slots&&index)assert.ok(!playerInput(a,key,buttons).fire,'semi-auto passenger pistol')
      if(!slots)for(const [i,w] of a.ammo.entries())if(w){
        assert.ok(chooseWeapon(a,i));assert.equal(weapon(a),w.name)
      }
      cases++
    }
  }
  assert.equal(seats,28)
  console.log(seats+' crew positions · '+cases+' movement / zoom / fire checks at 60 Hz')
}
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
  const cloud={kind:'smoke',x:a.x+path.dx*12,y:a.y+path.dy*12,z:altitude(a),h:9,r:7,end:12}
  for(const d of [zero,300,500]){
    const line=lineOfFire(m,path,{d})
    m.items.push(cloud)
    assert.deepEqual(lineOfFire(m,path,{d}),line,name+' through smoke at '+d)
    m.items.pop()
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
  const wall={kind:'wall',x:a.x,y:a.y+150,z:rangeSite.height,h:1.3,w:4,d:4}
  m.field=boxField({x:a.x,boxes:[wall],halfLength:350})
  const hit={d:300}
  assert.equal(lineOfFire(m,path,hit).hit,hit)
  wall.top=wall.z+1.7
  m.items.push({kind:'smoke',x:a.x,y:a.y+50,z:rangeSite.height,h:9,r:7,end:12})
  const shot=lineOfFire(m,path,hit)
  assert.ok(!shot.hit&&shot.contact.o===wall&&shot.point.y<wall.y,'Solid cover behind smoke')
}
{
  // Keep sight, damage, hit feedback and the tracer endpoint independent.
  const m=session(),a=m.me
  m.range.plates=[]
  const b={...a,human:false,team:1,y:a.y+30,hp:250,assists:new Map()}
  m.units.push(b)
  a.pitch=Math.atan2(1.1-1.58,30)
  const obscured=()=>blocked(a,b,m.items,eye(a),eye(b),m.field)
  function shoot(){
    const hp=b.hp
    run(m,1,{fire:true,zoom:true})
    const trace=m.traces.at(-1)
    assert.equal(b.hp,hp)
    run(m,4)
    assert.equal(trace.point.y,b.y)
    assert.ok(trace.impact&&a.confirm>m.t)
    run(m,10)
    return hp-b.hp
  }
  assert(!obscured())
  const clear=shoot()
  assert.equal(clear,25)
  for(const d of [15,0,30]){
    m.items.push({kind:'smoke',x:a.x,y:a.y+d,z:rangeSite.height,h:9,r:7,end:12})
    assert(obscured())
    assert.equal(shoot(),clear,'Smoke at '+d+' m should only obscure sight')
    m.items.length=0
  }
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
    assert.equal(hp,b.hp)
    const shot=m.traces.at(-1)
    run(m,34)
    assert.ok(Math.abs(hp-b.hp-damage)<1e-6,'Bullet height for damage')
    if(!damage)assert.ok(shot.point.y<b.y)
    run(m,10)
  }
}
function point(a,b,error=0){
  a.yaw=bearing(a,b)+error*Math.PI/180
  a.pitch=Math.atan2((b.height??altitude(b)+1.55)-eye(a),dist(a,b))
}
function plateAim(m,b){
  if(!b.moving)return b
  const arrival=m.t+dt+Math.ceil(dist(m.me,b)/540/dt)*dt
  return {...b,x:b.home+4.3*Math.sin(arrival*1.08)}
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
    point(a,plateAim(m,b))
    const d=dist(a,plateAim(m,b))
    const below=.05*(1-d/75)+4.905*d*(d-75)/540**2
    a.pitch+=Math.atan2(below,d)
    run(m,1,{fire:true,zoom:true})
    run(m,Math.ceil(d/540/dt)+1)
    assert.ok(Math.abs(b.strike.z)<.005,'Compensated '+b.d+' m shot')
    assert.equal(b.group.length,1)
    assert.equal(m.range.group.plate,b)
    run(m,13)
  }
  assert.equal(m.range.shots,6)
  assert.equal(m.range.bulls,6)
  assert.ok(m.range.plates.some(b=>b.moving&&b.x!==b.home))
  const fresh=start(m.range.selection)
  assert.ok(!fresh.range.group&&fresh.range.plates.every(b=>!b.group.length))
  assert.equal(fresh.range.shots,0)
  assert.equal(fresh.me.ammo[0].left,30)
  assert.equal(surface(carrier),deckHeight)
  assert.equal(conquest(0,0,false,1).units.length,64)
}
{
  const m=session(),r=m.range,b=r.plates.find(p=>p.moving)
  const hit=(x,z)=>r.hit(m,b,Math.hypot(x,z),{x:b.x+x,z:b.height+z})
  hit(-.3,.4)
  run(m,65)
  hit(0,0)
  assert.ok(Math.abs(r.group.spread-.5)<1e-6,'Group follows the moving plate')
  assert.equal(r.group.ring,20)
  for(let i=0;i<9;i++)hit(.02,-.01)
  assert.equal(b.group.length,10)
  assert.ok(Math.abs(r.group.spread-Math.hypot(.02,.01))<1e-6)
  assert.equal(r.group.ring,2)
  const group=r.group
  r.hit(m,b,Infinity)
  assert.equal(group,r.group,'Splash damage adds no fake impact')
  run(m,365)
  assert.ok(r.group.end<m.t)
}
{
  // Uncompensated fire falls below the sight. Short-range shots should
  // still group on the centre, and the 300 m shot should hit the lower ring.
  const m=session(),a=m.me
  for(const b of m.range.plates){
    point(a,plateAim(m,b))
    const d=dist(a,plateAim(m,b)),elevation=d*Math.tan(a.pitch)
    run(m,1,{fire:true,zoom:true})
    run(m,Math.ceil(d/540/dt)+1)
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
  run(m,1)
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
{
  const r=flightCourse(true),[first,second]=r.gates
  const pass=(gate,direction=1,offset=0)=>crossGate(r,
    {...gate,y:gate.y-direction,x:gate.x+offset},
    {...gate,y:gate.y+direction,x:gate.x+offset},1,dt)
  pass(second)
  assert.equal(r.circuit.next,0,'Cannot skip ahead')
  pass(first,-1)
  assert.equal(r.circuit.warning,'WRONG WAY')
  pass(first,1,first.radius)
  assert.equal(r.circuit.warning,'GATE MISSED')
  assert.equal(r.circuit.start,null)
  pass(first)
  assert.equal(r.circuit.start,1-dt/2)
  pass(first)
  assert.equal(r.circuit.next,1)
  assert.equal(raceTime(59.999),'1:00.00')
}
for(const team of [0,1]){
  // An actual 60 Hz keyboard lap, without manipulating the aircraft pose.
  const kit={...defaultKit(),station:'jet',course:'circuit',team}
  const m=start(kit),v=m.me.v,lap=m.range.circuit
  const hold=(frames,button)=>run(m,frames,flightInput(new Set(['KeyW',button])))
  const until=target=>{
    for(let frame=0;frame<550;frame++){
      if(target())return
      hold(1)
    }
    assert.fail('Fighter missed turn after gate '+lap.next)
  }
  until(()=>v.y>=7);hold(6,'ArrowDown');hold(103);hold(6,'ArrowUp')
  until(()=>v.y>=256);hold(104,'KeyA')
  until(()=>v.x<=rangeSite.x-280);hold(103,'KeyA')
  until(()=>v.y<=145);hold(5,'ArrowUp');hold(188);hold(5,'ArrowDown')
  until(()=>v.y<=-256);hold(104,'KeyA')
  until(()=>v.x>=rangeSite.x+120);hold(103,'KeyA')
  until(()=>v.y>=-183)
  assert.equal(lap.next,9)
  assert.ok(lap.best&&Math.abs(lap.time-24)<.05)
  const best=lap.time
  hold(60)
  assert.equal(lap.time,best)
  const retry=start(kit,m.range.record)
  assert.equal(retry.range.circuit.record.time,best)
  assert.equal(retry.range.circuit.next,0)
  assert.ok(!start(kit).range.circuit.record.time)
  run(retry,500,{f:1})
  assert.equal(retry.range.circuit.next,2,'Straight flight cannot complete the circuit')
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
  assert.ok(Math.abs(mountCooling(a,v.vent-.825).remaining-.5)<1e-6)
  assert.equal(mountCooling(a,v.vent),null)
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
console.log('Training stations, shot groups, runway and both 60 Hz circuit laps, engineer launchers, SAM and CIWS passed')
