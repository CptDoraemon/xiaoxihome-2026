import assert from 'node:assert/strict'
import {maps} from './src/global/maps.js'
import {readFileSync,readdirSync} from 'node:fs'
import {islandMatch as match,control} from './src/global/simulation.js'
import {spawn,available,hurt,revive,kill,leave} from './src/global/rules.js'
import {advanceSkip,skipDuration,skipFrame,casualtyPose} from './src/global/casualty.js'
import {scoring,carrier,points} from './src/global/wake-data.js'
import {classes,kit,rules,dist} from './src/global/config.js'
import {start as battle,embark,step,deployments} from './src/global/simulation.js'
import {board,canBoard,drive,destroy,trackFlight,selectMount,guns} from './src/global/vehicles.js'
import {gameKeys,playerInput} from './src/global/controls.js'
import {playGuard} from './src/global/play-guard.js'
import {zoomLens} from './src/global/optics.js'
import {think} from './src/global/bots.js'
import {assign} from './src/global/wake-bots.js'
import {coordinate,station,availablePassenger} from './src/global/airfield.js'
import {nextVehicle,objective} from './src/global/hud.js'
import {observe,summarize} from './global-metrics.mjs'
import {act,effects,weapon,reticlePoint,eye} from './src/global/combat.js'
import {flightInput,exitVehicle,deployChute,descend} from './src/global/flight.js'
import {altitude,surface,ground} from './src/global/elevation.js'
import {deckHeight} from './src/global/wake-data.js'
import {gangways} from './src/global/wake-elevation.js'
import {mouseLook,mouseButtons} from './src/global/mouse.js'
import {loadSettings,speed} from './src/global/preferences.js'
import {walk,blocked,obstruction} from './src/global/terrain.js'
import {buildings} from './src/global/wake-layout.js'
import {cabin} from './src/global/carrier-cabin.js'
import {feedback} from './src/global/feedback.js'
import {trails} from './src/global/ballistics.js'
import {waveform,location,soundscape} from './src/global/soundscape.js'
import {indoors,weatherAt} from './src/global/weather.js'
function start(){
  const m=match(0,2)
  for(const a of m.units)spawn(m,a,a.team?m.flags[3]:carrier)
  return m
}
// The last magazine and grenade arrive on the same tick that removes the pack.
const drops=[0,1,5,15,30,60,90,100,120,200,300,600,1000,1200,1800]
// Fractional rates put the first equipment or magazine refill between ticks.
for(const hz of [30,60,60.2,60.25,144])for(const t of drops){
  const dt=1/hz
  const owner={x:0,y:0,z:0,hp:100,team:0,role:2,ammo:kit(0,2),slot:4,score:0,next:0}
  const ally={...owner,role:1,ammo:kit(0,1),slot:0}
  const m={t,units:[owner,ally],items:[],shots:[]}
  const [main,side,rockets,grenades]=ally.ammo
  main.reserve=119
  side.reserve=27
  const belt=owner.ammo[0]
  rockets.left=grenades.left=belt.reserve=0
  let magazines=0
  act(m,owner,{fire:true},dt)
  assert.equal(m.items[0].kind,'ammo')
  for(let tick=0;tick<=21*hz;tick++){
    effects(m,dt)
    assert.equal(main.reserve,tick<2*hz?119:120)
    assert.equal(side.reserve,tick<4*hz?27:30)
    // Spend each belt so every scheduled refill can be observed.
    if(belt.reserve){
      assert.equal(belt.reserve,belt.max)
      magazines++
      belt.reserve=0
    }
    assert.equal(magazines,Math.floor(tick/(2*hz)))
    assert.equal(rockets.left,Math.min(rockets.max,Math.floor(tick/(4*hz))))
    assert.equal(grenades.left,Number(tick>=20*hz))
    assert.equal(m.items.length,Number(tick<20*hz))
    m.t+=dt
  }
  assert.equal(magazines,10)
  assert.equal(owner.score,40)
}
console.log('Ammo packs · 10 magazines, 5 equipment refills, reserve caps and expiry passed at 30/60/60.2/60.25/144 Hz')
// Check the physical apertures and walk the actual steps in both directions.
assert.equal(buildings.length,20)
assert.equal(buildings.filter(o=>o.hangar).length,2)
for(const o of buildings){
  const {x,y,shell,top}=o,eye=shell.base+1.55
  const landing={x:x+1,y:y-2,z:o.h+8,vz:-3,yaw:0,drop:{vx:0,vy:0,open:false,inflation:0}}
  for(let i=0;i<120&&landing.drop;i++)descend(landing,{},1/60)
  assert(!landing.drop)
  if(o.hangar||o.site===0)assert(altitude(landing)>top+.8)
  else assert(Math.abs(altitude(landing)-top)<.01)
  const landed=altitude(landing)
  walk(landing,{},1/60)
  assert(Math.abs(altitude(landing)-landed)<.01)
  const ray=(u,h=eye,end=0)=>blocked({x:x+u,y:y-shell.l-1},{x:x+u,y:y+end},[],h,h)
  if(o.hangar){
    assert(!ray(6))
    assert(ray(11)&&ray(0))
    continue
  }
  assert(!ray(0,eye,6)&&ray(1.26))
  assert(!ray(-2.55)&&ray(-2.55,eye-1))
  const hit={}
  const roof={x:x+3,y:y-2}
  const t=obstruction(roof,roof,top+4,top+4,[],16,hit)
  assert(Math.abs(t-.5)<1e-6&&hit.o.part==='roof')
  const a={x,y:y-6,z:0,vz:0,yaw:0}
  function steps(count,input={f:1}){
    for(let i=0;i<count;i++)walk(a,input,1/60)
  }
  steps(144)
  assert(a.y>y+5.8)
  Object.assign(a,{x:x+5.43,y:y-5})
  steps(101)
  a.yaw=-Math.PI/2
  steps(35)
  assert(a.x<x+3&&Math.abs(altitude(a)-top)<.01)
  steps(3,{jump:true})
  assert(altitude(a)>top+.1)
  steps(50,{})
  assert(Math.abs(altitude(a)-top)<.01)
  a.yaw=Math.PI/2
  steps(35)
  a.yaw=Math.PI
  steps(113)
  assert(!a.z&&a.y<y-5)
}
{
  const m=start(),o=buildings.find(b=>b.site===1)
  const grenade={x:o.x+1.25,y:o.y-5,z:o.shell.base+1.27,vx:0,vy:20,vz:0,g:10,thrown:true,kind:'smoke',end:3.5}
  const above={...grenade,x:o.x+3,y:o.y-1,z:o.top+2,vy:0}
  m.shots=[grenade,above]
  for(let i=0;i<90;i++){m.t+=1/60;effects(m,1/60)}
  assert(grenade.y<=o.y-4.5&&grenade.z===o.shell.base)
  assert(Math.abs(above.z-o.top)<.001)
  assert.equal(m.shots.length,2)
  m.t=3.51
  effects(m,1/60)
  assert.equal(m.items.filter(p=>p.kind==='smoke').length,2)
}
{
  assert.equal(skipDuration,.6)
  for(const hz of [30,60,144]){
    let held=0
    for(let i=1;i<Math.ceil(.6*hz);i++){
      held=advanceSkip(held,true,1/hz)
      assert(held<skipDuration)
    }
    assert.equal(advanceSkip(held,false,1/hz),0)
    assert.equal(advanceSkip(held,true,1/hz),skipDuration)
  }
  const paths=[],ctx=new Proxy({setLineDash:d=>paths.push(d)},{get:(o,k)=>o[k]||(()=>{})})
  for(const t of [0,.15,.3,.6])skipFrame(ctx,10,10,180,40,t)
  assert.deepEqual(paths,[[110,440],[220,440],[440,440]])
  const m=start(),a=m.me,k=m.units[32]
  m.t=4;hurt(m,a,k,100)
  assert.equal(a.down,19)
  assert.equal(casualtyPose(a,4,false).weight,0)
  assert.equal(casualtyPose(a,4.5,false).weight,1)
  assert.equal(casualtyPose(a,4.5,true).roll,0)
  assert(revive(a,m.units[4],5))
  assert.equal(casualtyPose(a,5,false).weight,1)
  assert.equal(casualtyPose(a,5.8,false),undefined)
  m.t=6;hurt(m,a,k,100,true)
  assert(!a.down&&a.dead&&a.deathReason==='Headshot')
  spawn(m,a,m.flags[0])
  assert(!a.recovery&&!a.deathReason)
  m.t=16;hurt(m,a,k,100,true,{x:a.x,y:a.y})
  assert(!a.down&&a.dead&&a.deathReason==='Explosion')
  spawn(m,a,m.flags[0])
  m.t=26;hurt(m,a,k,100)
  m.t+=skipDuration;kill(m,a,k,'Skipped revive')
  assert(!a.down&&a.dead&&a.fellAt===null&&a.deathReason==='Skipped revive')
  assert.equal(a.dead,m.t+rules.respawn)
  console.log('Down, revive, fatal hits and 0.6 s skip progress at 30, 60 and 144 Hz passed')
}
// Presentation may move the model and its dropped weapon, never the live
// soldier or the revive point. End the simulation after the joints settle.
{
  const m=start(),a=m.units[33],k=m.me
  m.t=5;m.fx=feedback()
  const o=buildings[0]
  Object.assign(a,{x:o.x,y:o.y,z:0,inv:0,hp:100})
  hurt(m,a,k,100)
  m.t+=1
  m.fx.advance(m)
  assert(a.down&&m.fx.bodies.has(a))
  assert.equal(a.x,o.x);assert.equal(a.y,o.y)
  assert(revive(a,m.units[34]))
  m.fx.advance(m);assert.equal(m.fx.bodies.size,0)
  Object.assign(a,{x:180,y:-345})
  hurt(m,a,k,120,true,{x:177,y:-345})
  const r=m.fx.bodies.get(a)
  assert.equal(r.nodes.length,16)
  m.t+=.28;m.fx.advance(m)
  assert(r.nodes[0].x>a.x+.8&&r.nodes[0].z>surface(a)+1)
  m.t+=3;m.fx.advance(m)
  assert(r.nodes.every(j=>Number.isFinite(j.x+j.y+j.z)&&j.z>=j.floor-.001))
  assert(r.nodes[15].z<surface(a)+.18)
  assert(dist(r.nodes[15],r.nodes[0])>.5)
  for(const l of r.links){
    const d=Math.hypot(dist(l.a,l.b),l.a.z-l.b.z)
    assert(d>l.min-.054&&d<l.max+.054)
  }
  m.t+=6;m.fx.advance(m)
  assert(!m.fx.bodies.size)
  const vehicle={type:'tank',x:180,y:-345,z:0,hp:100,id:0,speed:0,yaw:0}
  m.vehicles=[vehicle]
  vehicle.hp=18;m.fx.advance(m);m.fx.advance(m)
  assert.equal(m.fx.events.filter(e=>e.kind==='panel').length,2)
  vehicle.hp=0;m.fx.wreck(vehicle,m.t,'combat')
  const tickets=m.tickets.slice()
  m.t+=1.7;m.fx.advance(m);m.fx.advance(m)
  assert.equal(m.fx.events.filter(e=>e.secondary).length,1)
  assert.deepEqual(m.tickets,tickets)
}
{
  assert.equal(weatherAt(0).cloud,0)
  assert.deepEqual(weatherAt(0),weatherAt(600))
  assert(weatherAt(149).cloud>.71&&weatherAt(149).rain===0)
  assert.equal(weatherAt(224).rain,1)
  assert(weatherAt(220.12).flash>.97&&!weatherAt(220.12,true).flash)
  assert.equal(weatherAt(420).dusk,1)
  const o=buildings[0]
  assert(indoors(o.x,o.y,o.shell.base+1.6))
  assert(!indoors(o.x,o.y,o.top+1.6))
  // Exercise the actual audio routing with a deterministic Web Audio sink.
  const sources=[],gains=[]
  const param=()=>({value:0,cancelScheduledValues(){},setTargetAtTime(value){this.value=value}})
  const node=()=>({connect(to){return to},disconnect(){}})
  const ctx={state:'running',currentTime:0,destination:node(),resume:async()=>{},suspend:async()=>{},close:async()=>{},
    createBuffer:(channels,length)=>({length,copyToChannel(data){assert(data.every(Number.isFinite))}}),
    createBufferSource:()=>({...node(),playbackRate:param(),start(){sources.push(this)},stop(){this.stopped=true}}),
    createGain:()=>{const gain=param();gains.push(gain);return {...node(),gain}},
    createDelay:()=>({...node(),delayTime:param()}),createStereoPanner:()=>({...node(),pan:param()}),
    createBiquadFilter:()=>({...node(),frequency:param()}),createDynamicsCompressor:()=>({...node(),threshold:param(),ratio:param()})}
  const m=start(),audio=soundscape(ctx),at=m.me
  Object.assign(at,{x:o.x,y:o.y,z:0})
  m.t=3;m.fx=feedback();audio.resume();audio.tick(m)
  assert(gains[1].value>0)
  const bank=new Set()
  for(const team of [0,1]){
    let dry
    for(const role of [0,3]){
      const {name}=kit(team,role)[1]
      m.fx.shot(at,name,m.t);audio.tick(m)
      const buffer=sources.at(-1).buffer
      assert.equal(buffer.length,role?2952:4560)
      if(role)assert(gains.at(-1).value<dry*.6)
      else dry=gains.at(-1).value
      bank.add(buffer)
      m.fx.shot(at,name,m.t);audio.tick(m)
      assert.equal(sources.at(-1).buffer,buffer,'Fast clicks reuse one cached pistol sample')
    }
  }
  assert.equal(bank.size,4)
  const count=seconds=>sources.filter(v=>v.buffer.length===Math.round(seconds*24000)).length
  m.fx.blast({x:o.x+343,y:o.y,z:eye(at)},5,m.t)
  audio.tick(m);assert(!count(2.13))
  m.t+=1.01;audio.tick(m);assert.equal(count(2.13),1)
  for(let i=0;i<3;i++)m.fx.blast({x:o.x+2,y:o.y,z:eye(at)},5,m.t)
  m.t+=.05;audio.tick(m);assert.equal(count(1.13),1)
  m.t=221.36;at.y+=26;audio.tick(m)
  assert(!gains[1].value&&count(2)===1&&count(2.63)===1)
  const jet={x:at.x+18,y:at.y,z:15,id:1,hp:100,type:'jet',air:true,speed:95,seats:[null]}
  m.vehicles=[jet]
  for(const dx of [18,8,0,-8,-17]){m.t+=.1;jet.x=at.x+dx;audio.tick(m)}
  assert.equal(count(1.61),1)
  assert.equal(count(1.47),1)
  at.v=jet;jet.seats[0]=at
  m.t+=5
  for(const speed of [80,91,95,88,92]){m.t+=.1;jet.speed=speed;audio.tick(m)}
  assert.equal(count(1.47),2,'One high-speed cue per crossing with a cooldown')
  audio.dispose()
  assert(sources.every(v=>v.stopped))
}
// A flat, open patch of water makes the expected impact independent of
// the prediction code. Test the real act/effects path at simulation rate.
for(const [type,seat,mount,height,range] of [
  ['tank',0,0,0,14],['tank',0,0,0,340],['gunship',0,0,90,132],
  ['gunship',1,1,93,32],['jet',0,3,111,206],['jet',0,2,82,0]
]){
  const m=battle(Number(type==='tank'),0,false,1,undefined,()=>.5,type),a=m.me,v=a.v
  board(a,v,seat)
  selectMount(a,mount)
  for(const o of [a,v])Object.assign(o,{x:840,y:-740,z:height,yaw:0,speed:83})
  a.pitch=range?-Math.atan2(eye(a),range):0
  // Solve the low trajectory independently of the live segment solver.
  if(['Cannon','Rockets'].includes(weapon(a))){
    const [speed,g,zero]=weapon(a)==='Cannon'?[510,9.81,150]:[210,3.2,100]
    const u=speed**2
    const angle=Math.atan((u-Math.sqrt(u*u-g*(g*range**2-2*u*eye(a))))/(g*range))
    a.pitch=angle-Math.asin(g*zero/u)/2
  }
  m.fx=feedback()
  const expected=reticlePoint(m,a)
  if(range)assert.ok(Math.abs(dist(a,expected)-range)<.05,type+' predicted range')
  act(m,a,{fire:true},1/60)
  assert.equal(m.shots.length,1)
  for(let i=0;i<600&&m.shots.length;i++){m.t+=1/60;effects(m,1/60)}
  const actual=m.fx.events.find(e=>e.kind==='blast')
  assert.ok(actual&&dist(expected,actual)<.05&&Math.abs(expected.z-actual.z)<.02,type+' impact')
}
{
  const m=battle(1,0,false,1,undefined,()=>.5,'tank'),a=m.me
  for(const o of [a,a.v])Object.assign(o,{x:840,y:-740,z:0,yaw:0,pitch:0})
  const target=m.vehicles.find(v=>v.hp&&v.type==='boat')
  Object.assign(target,{x:840,y:-662,z:0})
  m.fx=feedback()
  const point=reticlePoint(m,a)
  assert.ok(point.y<target.y&&point.z>2)
  act(m,a,{fire:true},1/60)
  for(let i=0;i<30&&m.shots.length;i++){m.t+=1/60;effects(m,1/60)}
  assert.ok(m.fx.events.some(e=>e.kind==='blast'&&dist(e,point)<.01&&Math.abs(e.z-point.z)<.01))
}
{
  const kinds=['M9','QSZ-92','Suppressed M9','Suppressed QSZ-92','rifle','sniper','support','cannon','metal','water','whizz','reload','splash',
    'blast','soil','tank','boat','gunship','lift','jet','jeep',
    'rain','thunder','far','pass','boom','ring','glass','snap','flares']
  const peaks=new Set()
  for(const kind of kinds){
    const samples=waveform(kind)
    const peak=samples.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
    assert.ok(peak>.03&&peak<=1,kind)
    peaks.add(peak)
  }
  assert.equal(peaks.size,kinds.length)
  for(const name of ['M9','QSZ-92']){
    const dry=waveform(name),quiet=waveform('Suppressed '+name)
    const rms=(samples,ms,n)=>Math.sqrt(samples.slice(ms*24,(ms+n)*24).reduce((s,v)=>s+v*v,0)/(24*n))
    assert(rms(quiet,70,36)<rms(dry,70,36)*.4)
    for(const samples of [dry,quiet]){
      assert(rms(samples,52,3)>rms(samples,61,5),'Slide return transient')
      assert(rms(samples,0,10)>rms(samples,61,5)*3,'Clear attack at maximum tap rate')
      for(let i=0;i<1600;i++){
        const sum=samples[i]+(samples[i+1600]||0)+(samples[i+3200]||0)
        assert(Math.abs(sum*.61)<1,'Leave mixing headroom at 15 taps/s')
      }
    }
  }
  const ear={x:0,y:0,z:0,yaw:0}
  assert.equal(location(ear,{...ear,x:8}).pan,1)
  assert.equal(location({...ear,yaw:Math.PI},{...ear,x:8}).pan,-1)
  const fx=feedback(),p={x:180,y:-350,z:4}
  for(let i=0;i<300;i++)fx.blast(p,5,1)
  assert.equal(fx.events.length,208)
  assert.equal(fx.sounds.length,96)
  assert.equal(fx.shake(p,1),1)
  fx.wreck({...p,type:'jet',air:true,yaw:0,z:57,speed:11},1,'combat')
  fx.advance({me:p,t:6})
  assert.equal(fx.wrecks.length,1)
  assert.ok(fx.wrecks[0].landed)
  assert.equal(fx.events.length,1)
  fx.advance({me:p,t:30})
  assert.equal(fx.wrecks.length+fx.events.length,0)
  const s={start:{...p,x:160,z:5.5},point:{...p,x:200,z:5.5},duration:.1,time:30,drop:0}
  fx.sounds.length=0
  for(let i=0;i<8;i++)fx.advance({me:{...p,z:0},t:30.08+i/60,traces:[s]})
  assert.deepEqual(fx.sounds.map(e=>e.kind),['whizz'])
  const earshot={...p,z:0,team:0,hp:100,prone:true}
  const pass={...s,passed:false,source:{team:0},start:{...s.start,y:-349.5},point:{...s.point,y:-349.5}}
  fx.advance({me:earshot,t:30.08,traces:[pass]})
  assert.equal(fx.pressure.strength,0,'friendly tracers must not add pressure')
  fx.advance({me:earshot,t:30.08,traces:[{...pass,passed:false,source:{team:1}}]})
  assert.ok(fx.pressure.strength>0&&fx.pressure.strength<=1)
  assert.equal(fx.pressure.bearing,0)
  assert.equal(earshot.suppressed,undefined)
  assert.equal(earshot.hp,100)
  const strokes=[]
  const parts={streak:(x,y,z,width,length)=>strokes.push({x,y,z,width,length}),glow(){}}
  const example={t:30.06,traces:[{...pass,length:40}],shots:[]}
  trails(parts,example,new Map(),{x:180,y:5.5,z:350})
  trails(parts,example,new Map(),{x:180,y:5.5,z:370})
  const [near,far]=strokes
  assert.ok(near.width<far.width*.2)
  assert.deepEqual({...near,width:far.width},far,'Thinning must not move the streak')
  fx.trace({...pass,impact:true},{hp:90},{})
  assert.equal(fx.events.at(-1).kind,'fabric')
  fx.advance({me:earshot,t:31})
  assert.equal(fx.events.length,0)
}
{
  // Same opening and human inputs with and without the presentation layer.
  function simulate(active){
    let seed=72
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const m=battle(1,0,false,1,undefined,random,'tank')
    if(active){m.fx=feedback();m.traces=[]}
    for(let i=0;i<180;i++)step(m,1/60,{f:1,r:.21,fire:true})
    assert.equal(!!m.me.v.ride,active)
    return [seed,m.tickets,m.units.map(a=>[a.x,a.y,a.z,a.hp,a.v?.id]),m.vehicles.map(v=>[v.x,v.y,v.z,v.hp])]
  }
  assert.deepEqual(simulate(true),simulate(false))
}
{
  let seed=72
  const m=battle(0,0,false,1,carrier,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),'rideA')
  const boats=m.vehicles.filter(v=>v.type==='boat')
  assert.deepEqual(boats.map(v=>v.route),['F','F','A','A'])
  assert.ok(boats.every(v=>v.seats.every(Boolean)&&surface(v)===0&&v.y<carrier.y))
  assert.equal(objective(m).id,'A')
  const times=new Map()
  for(let i=0;i<40*60;i++){
    step(m,1/60)
    for(const v of boats)if(v.landed&&!times.has(v)){
      times.set(v,m.t)
      assert.ok(dist(v,m.flags.find(p=>p.id===v.route))<90)
    }
  }
  assert.equal(times.size,4)
  assert.ok(Math.max(...times.values())-Math.min(...times.values())<5)
  assert.ok(m.flags[0].count[0]>=8&&m.flags[5].count[0]>=8)
  leave(m.me)
  assert.equal(objective(m).id,'A')
}
for(const winner of [0,1]){
  const m=start()
  m.tickets[1-winner]=0
  control(m,0)
  assert.equal(m.winner,winner)
}
for(const diff of [-1,0,1]){
  const m=start()
  m.t=1800;m.tickets[0]+=diff
  control(m,0)
  assert.equal(m.winner,Number(diff<=0))
}
{
  const m=start()
  for(const p of m.flags)Object.assign(p,{owner:1,bar:1})
  m.t=179
  control(m,1)
  assert.equal(m.tickets[0],500)
  m.t=180
  control(m,60)
  assert.equal(m.tickets[0],490)
  m.flags[5].owner=0;m.flags[5].bar=-1
  control(m,60)
  assert.equal(m.tickets[0],490-scoring.bleed[1][5])
  for(const a of m.units)if(a.team)spawn(m,a,m.flags[0])
  for(const p of m.flags.slice(1))Object.assign(p,{bar:-1,owner:0})
  control(m,60)
  assert.equal(m.tickets[1],480)
}
for(const [advantage,seconds] of [[1,20],[2,14],[3,10],[4,8],[6,8]]){
  const m=start(),p=m.flags[5]
  Object.assign(p,{owner:1,bar:1})
  for(const a of m.units.slice(0,advantage))spawn(m,a,p)
  control(m,seconds)
  assert.equal(p.owner,null)
  control(m,seconds)
  assert.equal(p.owner,0)
  assert.equal(m.me.score,300)
}
{
  const m=start(),p=m.flags[1]
  Object.assign(p,{owner:1,bar:1})
  spawn(m,m.me,p)
  control(m,10)
  spawn(m,m.units[32],p)
  control(m,5)
  assert.equal(p.bar,.5)
  spawn(m,m.me,carrier);spawn(m,m.units[32],m.flags[0])
  control(m,5)
  assert.equal(p.bar,.75)
}
{
  const m=start()
  for(const p of m.flags)p.owner=null
  for(const a of m.units)if(a.team)kill(m,a,m.me)
  control(m,0);assert.equal(m.winner,0)
}
{
  const m=start(),a=m.me,k=m.units[32]
  assert.equal(m.units.filter(a=>a.human).length,1)
  for(const side of [0,1])assert.deepEqual(classes.map((_,i)=>m.units.filter(a=>a.team===side&&a.role===i).length),[12,8,6,6])
  assert.deepEqual(m.flags.map(p=>p.owner),[null,null,null,1,null,null])
  assert.deepEqual(m.flags.map(p=>p.bar),[0,0,0,1,0,0])
  m.t=4;hurt(m,a,k,100)
  assert.ok(revive(a,m.units[4]));assert.equal(m.tickets[0],500)
  hurt(m,a,k,100,true);kill(m,a,k);assert.equal(m.tickets[0],499)
  spawn(m,a,m.flags[3]);control(m,.05);assert.equal(available(m,1).length,0)
  spawn(m,a,m.flags[0])
  control(m,20)
  assert.equal(m.flags[0].owner,0)
  assert.equal(a.score,200)
  assert.deepEqual(available(m,0),[carrier,m.flags[0]])
  for(const team of [0,1])for(let i=0;i<4;i++)assert.equal(kit(team,i,false).filter(Boolean).length,i<2?7:6)
}
for(const side of [0,1]){
  const m=battle(side,1,true,1,side?points[2]:carrier)
  assert.equal(m.units.length,64)
  assert.equal(m.units.filter(a=>a.team===side).length,32)
  // An obsolete C selection must not bypass the single legal deployment site.
  assert.deepEqual(available(m,1).map(p=>p.id),['D'])
  assert.deepEqual(available(m,0),[carrier])
  assert.ok(carrier.x<points[5].x&&carrier.y>points[0].y)
  assert.ok(m.units.every(a=>a.team?a.v?.air?a.v.base===m.flags[3]:dist(a,m.flags[3])<=m.flags[3].r:dist(a,carrier)<110))
  assert.ok(m.vehicles.every(v=>!!v.hp===(v.base===carrier||v.base.id==='D')))
  for(const [type,n] of Object.entries({tank:4,jeep:7,boat:4,jet:4,gunship:2,lift:2,aa:4})){
    const all=m.vehicles.filter(v=>v.type===type)
    assert.equal(all.length,n)
    if(all[0].air)for(const v of all)assert.equal(canBoard(m.me,v),!!v.hp&&v.teamLock===side)
  }
  for(const type of ['jet','gunship','lift']){
    const v=embark(m,type)
    assert.equal(v.base,side?m.flags[3]:carrier)
    assert.equal(v.type,type)
    assert.equal(v.seats[0],m.me)
  }
}
{
  const m=battle(0,0,false,1,carrier,()=>.48)
  const ship=m.vehicles.filter(v=>v.base===carrier)
  for(const side of [-1,1]){
    assert.equal(ground(carrier.x+side*79.99,carrier.y),deckHeight)
    assert.equal(ground(carrier.x+side*80,carrier.y),0)
    assert.equal(ground(carrier.x,carrier.y+side*22.99),deckHeight)
    assert.equal(ground(carrier.x,carrier.y+side*23),0)
    const p={x:cabin.x+side*5.75,y:cabin.y-7,yaw:0,z:0,vz:0}
    for(let i=0;i<168;i++)walk(p,{f:1},1/60)
    assert.ok(p.y>cabin.y+6.9&&!p.z)
    assert.ok(blocked(p,{...p,x:cabin.x,y:cabin.y-7}))
    const gun=ship.find(v=>v.type==='aa'&&(v.x-carrier.x)*side>0)
    assert.equal(surface(gun),deckHeight)
    assert.ok(board(m.me,gun))
    assert.deepEqual(guns(m.me),['SAM','CIWS'])
    assert.ok(selectMount(m.me,1))
    act(m,m.me,{fire:true},1/60)
    assert.ok(gun.ciwsHeat>0)
    for(let i=0;i<360;i++)drive(m,gun,{},1/60)
    assert.equal(gun.hp,100)
    exitVehicle(m.me)
  }
  const jets=ship.filter(v=>v.type==='jet').sort((a,b)=>a.x-b.x)
  for(const jet of jets){
    assert.equal(jet.y,carrier.y+carrier.runwayY)
    assert.ok(board(m.me,jet,0))
    for(let i=0;i<140;i++){
      drive(m,jet,{f:1},1/60)
      if(jet===jets[0]&&Math.abs(jet.x-jets[1].x)<16)
        assert.ok(jet.z>6,'aft jet clears parked forward jet')
    }
    assert.ok(jet.x>carrier.x+80&&jet.z>deckHeight&&jet.hp===100)
    leave(m.me)
  }
}
{
  const m=battle(0,0,false,1,carrier,()=>.48)
  const v=embark(m,'ride')
  assert.equal(v.type,'boat');assert.ok(m.me.seat>=2)
  for(let i=0;i<720;i++)step(m,.05)
  assert.ok(v.landed)
  assert.ok(m.takeoffs[0]>=4)
  assert.ok(m.takeoffs[1]>=3)
}
{
  const m=battle(1,0,false,1)
  const base=m.flags[3],air=m.vehicles[4],tank=m.vehicles.find(v=>v.type==='tank'&&v.base===base)
  const pads=m.vehicles.filter(v=>v.base===base)
  const refresh=t=>{m.t=t;for(const v of pads)drive(m,v,null,.05)}
  assert.ok(pads.every(v=>v.hp&&v.model===1))
  for(const a of m.units)if(a.team){leave(a);spawn(m,a,m.flags[1])}
  for(const v of pads){destroy(m,v);v.ready=Infinity}
  // Simulate neutralization, Alliance capture, then Horde recapture.
  base.owner=null;base.bar=0
  refresh(100)
  assert.ok(pads.every(v=>!v.hp))
  const attacker=m.units[0]
  leave(attacker)
  spawn(m,attacker,base);control(m,20)
  assert.equal(base.owner,0)
  refresh(129.9);assert.ok(pads.every(v=>!v.hp))
  refresh(130);assert.equal(tank.model,0)
  assert.ok(pads.filter(v=>v.air).every(v=>!v.hp))
  spawn(m,attacker,carrier);spawn(m,m.me,base)
  control(m,20);control(m,20)
  assert.equal(base.owner,1)
  refresh(159.9);assert.equal(air.hp,0)
  refresh(160)
  assert.ok(pads.filter(v=>v.air).every(v=>v.hp===100&&v.model===1))
  assert.equal(tank.model,0)
  destroy(m,air);base.owner=0;refresh(260);assert.equal(air.hp,0)
  base.owner=1;refresh(262);assert.equal(air.hp,100)
}
{
  const defaults={aa:'auto',look:100,aim:100,fov:72,quality:'Balanced',radio:'Local voice',bindings:{},dynamic:true}
  const load=value=>loadSettings({localStorage:{getItem:()=>value}})
  assert.deepEqual(loadSettings({get localStorage(){throw Error('denied')}}),defaults)
  assert.deepEqual(load('{'),defaults)
  assert.deepEqual(load('{"aa":"8","look":-5,"aim":0}'),defaults)
  const prefs=load('{"aa":"2","look":200,"aim":25}')
  assert.deepEqual(prefs,{...defaults,aa:'2',look:200,aim:25})
  assert.equal(speed(prefs,0),speed(defaults,0)*2)
  assert.equal(speed(prefs,1),speed(defaults,1)*.25)
  for(const z of [0,.2,.6,1])assert.ok(Math.abs(speed(defaults,z)-(.0026-.00175*z))<1e-10)
}
{
  const doc=new EventTarget(),shadow={},screen=new EventTarget()
  screen.ownerDocument=doc
  const on=(el,event,fn)=>el.addEventListener(event,fn)
  const change=el=>{shadow.pointerLockElement=el;doc.dispatchEvent(new Event('pointerlockchange'))}
  doc.exitPointerLock=()=>change(null)
  let moves=0,pauses=0,hint='',requests=0
  const mouse=mouseLook(screen,shadow,on,()=>moves++,()=>pauses++,text=>hint=text)
  function move(){
    screen.dispatchEvent(Object.assign(new Event('pointermove'),{pointerType:'mouse'}))
    doc.dispatchEvent(new Event('mousemove'))
  }
  move();assert.equal(moves,1)
  screen.requestPointerLock=()=>change(screen)
  mouse.request();move();assert.equal(moves,2)
  change(null);assert.equal(pauses,1)
  mouse.request();mouse.release();assert.equal(pauses,1)
  screen.requestPointerLock=()=>{requests++;throw Error('Denied')}
  mouse.request()
  assert.match(hint,/Click to lock/)
  assert.equal(mouse.press(),false,'A click to retry lock must not shoot')
  assert.match(hint,/Press L/)
  assert.ok(mouse.press())
  assert.equal(requests,2,'No repeated permission requests on fallback fire')
  move();assert.equal(moves,3)
  assert.ok(mouse.free(true))
  move();assert.equal(moves,3)
  assert.ok(!mouse.press())
  mouse.free(false)
  screen.requestPointerLock=()=>change(screen)
  mouse.request(true);assert.equal(hint,'')
  assert.ok(!mouse.free(true))
  mouse.release()
  // Auto-deploy, async denial, retry from the next real mouse gesture.
  mouse.prompt()
  screen.requestPointerLock=()=>{requests++}
  assert.equal(mouse.press(),false)
  assert.equal(mouse.press(),false)
  assert.equal(requests,3)
  doc.dispatchEvent(new Event('pointerlockerror'))
  assert.match(hint,/Press L/)
  mouse.release()
  screen.requestPointerLock=()=>Promise.reject(Error('Not active'))
  mouse.request()
  await Promise.resolve()
  assert.match(hint,/Click to lock/)
  screen.requestPointerLock=()=>change(screen)
  assert.equal(mouse.press(),false)
  assert.equal(hint,'')
  assert.ok(mouse.press())
  move();assert.equal(moves,4,'No doubled motion after relocking')
  mouse.release()
  screen.hidden=true
  change(screen)
  assert.equal(shadow.pointerLockElement,null,'Release a late lock in menus')
  assert.equal(pauses,1)
}
{
  const m=start(),a=m.me,bot=m.units.find(b=>!b.human)
  a.slot=bot.slot=1
  for(let i=0;i<12;i++){
    m.t+=1/60
    act(m,a,{fire:i%4===0},1/60)
    act(m,bot,{fire:true},1/60)
    if(i===10)assert.equal(bot.ammo[1].left,14)
  }
  assert.equal(a.ammo[1].left,12)
  assert.equal(bot.ammo[1].left,13,'Bot pistol cadence stays at the original rate')
}
{
  // Chorded buttons only produce a single pointerdown. Exercise the same
  // per-button listeners used by the game, including a tap between ticks.
  for(const seat of ['foot','ride'])for(const role of [0,3]){
    const m=battle(0,role,false,1,carrier,()=>.45,seat),a=m.me
    const screen=new EventTarget(),doc=screen.ownerDocument=new EventTarget()
    const input=mouseButtons(screen,(el,k,fn)=>el.addEventListener(k,fn),()=>true,()=>true)
    const down=button=>screen.dispatchEvent(Object.assign(new Event('mousedown'),{button}))
    const up=button=>doc.dispatchEvent(Object.assign(new Event('mouseup'),{button}))
    const dt=1/60,w=a.ammo[0],initial=w.left
    m.traces=[]
    down(2);down(0)
    assert.ok(input.zoom&&input.fire&&input.tap)
    step(m,dt,input)
    input.tap=false
    assert.equal(w.left,initial-1)
    assert.ok(m.traces.some(s=>s.player&&s.start.z>1))
    for(let i=0;i<15;i++)step(m,dt,input)
    up(0)
    assert.ok(input.zoom&&!input.fire)
    if(!role)assert.ok(w.left<initial-1,'automatic fire while aiming')
    const left=w.left,released=m.t
    // A skyward rifle tracer can now take 850 / 540 s to leave the world.
    for(let i=0;i<108;i++){
      step(m,dt,input)
      assert.ok(!m.traces.some(s=>s.player&&s.time>released))
    }
    assert.equal(w.left,left)
    assert.ok(!m.traces.some(s=>s.player))
    down(0);up(0)
    assert.ok(input.tap&&input.zoom&&!input.fire)
    step(m,dt,{zoom:input.zoom,fire:input.tap})
    assert.equal(w.left,left-1)
    up(2);assert.ok(!input.zoom)
    down(0);down(2);up(2)
    assert.ok(input.fire&&!input.zoom)
    up(0);assert.ok(!input.fire)
  }
}
{
  assert.equal(surface(carrier),deckHeight)
  assert.equal(ground(carrier.x,carrier.y-41),0)
  assert.equal(ground(100,-350),4)
  for(const human of [true,false])for(const run of [true,false]){
    const runner={...carrier,human,z:0,vz:0,yaw:0}
    for(let i=0;i<60;i++)walk(runner,{f:1,r:1,run},1/60)
    assert.ok(Math.abs(dist(runner,carrier)-(run?8:5))<1e-6)
  }
  const jumper={...carrier,z:0,vz:0,yaw:0}
  let peak=0,landing=0
  for(let i=1;i<=60;i++){
    walk(jumper,{jump:true},1/60)
    peak=Math.max(peak,jumper.z)
    if(landing)assert.equal(jumper.z,0,'holding Space should not cause another jump')
    if(!jumper.z&&!landing)landing=i
  }
  assert.ok(peak>1.1&&peak<1.22&&landing>=38&&landing<=41)
  walk(jumper,{},1/60);walk(jumper,{jump:true},1/60)
  assert.ok(jumper.z>0)
  for(const [prone,crouch] of [[true,false],[false,true],[true,true]]){
    const a={...carrier,human:true,z:0,vz:0,yaw:0,prone}
    walk(a,{crouch},1/60)
    assert.ok(a.prone||a.low)
    for(let i=0;i<60;i++){
      walk(a,{jump:i===0,crouch},1/60)
      if(!i)assert(a.z>0)
      assert(!a.prone&&!a.low,'Jump should cancel both stances through landing')
    }
    assert.equal(a.z,0)
    walk(a,{},1/60);walk(a,{crouch:true},1/60)
    assert(a.low,'A new crouch press still works')
  }
  for(const x of gangways){
    const a={x,y:carrier.y-carrier.halfWidth+1,z:0,vz:0,yaw:Math.PI}
    for(const f of [1,-1]){
      for(let i=0;i<120;i++){
        const previous=altitude(a)
        walk(a,{f},1/60)
        assert.ok(Math.abs(altitude(a)-previous)<.2,'no jump on the gangway')
      }
      assert.equal(altitude(a),f>0?0:deckHeight)
    }
  }
  const a={x:-415,y:-265},b={x:-415,y:-185}
  assert.ok(ground(-415,-225)>20&&blocked(a,b))
  assert.equal(blocked(a,b,[],40,40),false)
  const m=battle(0,0,false,1,carrier,()=>.5),player=m.me
  Object.assign(player,a,{yaw:0,pitch:0})
  m.traces=[]
  act(m,player,{fire:true,zoom:true},1/60)
  const [shot]=m.traces
  for(let i=0;i<10&&!shot.impact;i++){m.t+=1/60;effects(m,1/60)}
  assert.ok(shot.impact&&shot.point.y<b.y&&shot.point.y>a.y)
  m.t+=2;effects(m,1/60);assert.equal(m.traces.length,0)
}
for(const role of [0,1,2,3]){
  const m=battle(0,role,false,1,carrier),a=m.me
  a.slot=4;act(m,a,{fire:true},.05)
  assert.equal(m.items[0].kind,['med','mine','ammo','C4'][role])
  if(!role){a.hp=55;effects(m,.5);assert.equal(a.hp,60)}
}
for(const team of [0,1])for(const option of deployments[team]){
  const m=battle(team,0,false,1,undefined,()=>.45,option.id)
  assert.equal(m.vehicles.length,27)
  if(!option.type){assert.ok(!m.me.v);continue}
  const v=m.me.v
  assert.equal(v.type,option.type)
  assert.equal(v.seats[option.seat],m.me)
  assert.ok(v.seats[0])
  if(option.route)assert.equal(objective(m).id,option.route)
  for(let i=0;i<90;i++)step(m,1/rules.hz)
  assert.equal(v.seats[option.seat],m.me)
  assert.equal(m.vehicles.flatMap(v=>v.seats).filter(a=>a===m.me).length,1)
  if(team&&option.seat!==0){
    const destination=m.flags.find(p=>p.id===option.route)
    for(let i=0;i<rules.hz*33;i++)step(m,1/rules.hz)
    assert.ok(dist(v,destination)<(v.type==='tank'?80:destination.r))
  }
}
{
  const m=battle(1,0,false,1)
  m.t=22
  assign(m)
  assert.equal(m.orders[1][7].p.id,'B')
  for(const a of m.orders[1][1].members.slice(0,2))kill(m,a)
  m.t=45
  assign(m)
  assert.equal(m.orders[1][7].p.id,'C')
  for(let i=0;i<100;i++){
    m.t+=5
    m.flags[i%6].owner=i%3===2?null:i%3
    assign(m)
    for(const orders of m.orders)for(const p of m.flags)
      assert.ok(orders.filter(s=>s.p===p).length<=3)
  }
}
{
  const m=battle(1,0,false,1,undefined,()=>.4)
  const c=m.flags[3],squads=m.orders[1],guard=squads[1],relief=squads[0]
  const place=(a,x,y=0)=>{leave(a);a.x=c.x+x;a.y=c.y+y}
  for(const a of m.units)if(a.team)place(a,-380)
  for(const a of guard.members)place(a,5)
  relief.p=c // the reserve has an active order to return to the field
  for(const a of relief.members)place(a,65)
  for(const a of squads[2].members)place(a,-51)
  c.owner=1;c.bar=1;c.count=[0,4]
  m.t=55
  for(const v of m.vehicles)if(v.base===c){v.hp=0;v.ready=m.t+30}
  assert.ok(coordinate(m))
  assign(m,true)
  const state=m.airfield
  assert.equal(state.guard,guard)
  assert.equal(state.relief,relief)
  assert.equal(state.pilots.size,0)
  assert.equal(availablePassenger(m,guard.members[0]),false)
  for(const a of guard.members)assert.ok(dist(station(m,a),c)<c.r)
  m.t=66;coordinate(m)
  assert.equal(new Set(state.pilots.values()).size,2)
  for(const [a,v] of state.pilots){
    assert.ok(!a.human&&!a.v&&dist(a,c)>c.r)
    assert.equal(availablePassenger(m,a),false)
    assert.ok(think(m,a).run)
    assert.ok(!a.v)
    const wait=station(m,a)
    assert.ok(dist(wait,v.pad)>1.5&&dist(wait,v.pad)<10)
    Object.assign(a,wait)
  }
  m.t=86;coordinate(m);assign(m)
  assert.equal(guard.p,c)
  assert.equal(relief.p,c)
  assert.ok(squads.filter(s=>s.p===c).length<=3)
  const [[other,heli],[pilot,jet]]=[...state.pilots]
  assert.equal(heli.type,'gunship')
  assert.equal(jet.type,'jet')
  for(const v of [jet,heli]){drive(m,v,null,1/60);assert.ok(v.hp&&!v.blocked)}
  Object.assign(m.me,jet.pad)
  think(m,pilot)
  assert.ok(!pilot.v&&!jet.seats[0])
  place(m.me,200)
  think(m,pilot)
  assert.equal(jet.seats[0],pilot)
  place(other,5)
  c.count=[0,1]
  think(m,other)
  assert.ok(!other.v&&dist(station(m,other),c)<c.r)
  kill(m,other)
  m.t=88;coordinate(m)
  assert.ok(!state.pilots.has(other))
  m.takeoffs[1]++
  m.t=90;coordinate(m)
  assert.equal(state.guard,guard)
  for(const a of relief.members.slice(1))place(a,8)
  c.count=[1,7]
  m.t=92;coordinate(m)
  assert.equal(state.guard,guard)
  c.count=[0,7]
  m.t=94;assert.ok(coordinate(m));assign(m,true)
  assert.equal(state.guard,relief)
  assert.equal(state.relief,null)
  assert.equal(relief.p,c)
  c.owner=null
  assert.ok(coordinate(m))
  assert.ok(!m.airfield&&!station(m,relief.members[1]))
  c.owner=1
  coordinate(m)
  assert.equal(m.airfield.departures,1)
  assert.notEqual(m.airfield,state)
}
{
  const m=battle(0,0,false,1,undefined,()=>.4)
  const c=m.flags[3],guard=m.orders[1][1],heli=m.vehicles[6]
  for(const a of m.units)if(a.team){leave(a);spawn(m,a,m.flags[1])}
  for(const v of m.vehicles)if(v.base===c&&v.air){v.hp=0;v.ready=Infinity}
  m.t=60;c.owner=1;c.bar=1;c.count=[0,4]
  for(const a of guard.members){leave(a);a.x=c.x;a.y=c.y}
  heli.ready=m.t
  coordinate(m);assign(m,true)
  const [[pilot,v]]=[...m.airfield.pilots]
  assert.equal(v,heli)
  assert.ok(guard.members.includes(pilot))
  assert.ok(dist(station(m,pilot),heli.pad)<10)
  drive(m,heli,null,1/60)
  Object.assign(pilot,station(m,pilot))
  const medic=guard.members.find(a=>a.role===0&&a!==pilot)
  const patient=guard.members.find(a=>a!==pilot&&a!==medic)
  patient.hp=0;patient.down=m.t+15
  assert.equal(think(m,medic).fire,true)
  assert.equal(medic.slot,5)
  c.count=[0,3]
  for(let i=0;i<180;i++){
    if(i%6===0)pilot.input=think(m,pilot)
    drive(m,heli,pilot.input,1/60)
    m.t+=1/60
  }
  assert.equal(heli.seats[0],pilot)
  assert.ok(heli.y<heli.pad.y-90&&heli.x>heli.pad.x+30)
  assert.equal(m.takeoffs[1],1)
}
{
  const m=battle(0,0,false,1)
  const v=m.vehicles[0],events=[]
  const obs=observe(m,60,event=>events.push(event))
  for(const [x,z] of [[0,2],[10,15],[90,15],[92,7],[93,18],[94,0],[95,2]]){
    obs.beforeStep();m.t+=1/60;v.x=v.pad.x+x;v.z=z
    trackFlight(m,v);obs.sample()
  }
  destroy(m,v,null,'sea-crash')
  const result=obs.finish()
  assert.deepEqual(result.takeoffs,[1,0])
  assert.deepEqual(result.lifts,[2,0])
  assert.deepEqual(result.landings,[1,0])
  assert.equal(result.launchCrashes[0],1)
  assert.equal(summarize([result]).byTeam[0].launchCrashPct,50)
  assert.ok(events.some(e=>e.event==='destroyed'&&e.cause==='sea-crash'))
  assert.match(nextVehicle(m,carrier),/90s/)
  v.blocked=true;assert.match(nextVehicle(m,carrier),/blocked/)
}
{
  // Exercise the first-launch breakdown without making the observer take part
  // in the match. All times are seconds, including pad-blocked retries.
  const m=battle(1,0,false,1)
  const events=[]
  const runway=m.flags[3],v=m.vehicles[4]
  for(const a of m.units)if(a.team){leave(a);Object.assign(a,{x:runway.x,y:runway.y})}
  runway.owner=null
  for(const b of m.vehicles)if(b.base===runway){b.hp=0;b.ready=35}
  const obs=observe(m,rules.hz,e=>events.push(e))
  const sample=t=>{m.t=t;obs.beforeStep();obs.sample()}
  runway.owner=1
  sample(5)
  m.me.x=v.pad.x;m.me.y=v.pad.y;m.t=35
  drive(m,v,null,1/rules.hz)
  sample(35)
  m.me.y+=10;m.t=37
  drive(m,v,null,1/rules.hz)
  sample(37)
  board(m.me,v)
  sample(40)
  v.z=4;trackFlight(m,v)
  m.t=43;v.z=15;v.x+=90;trackFlight(m,v);sample(43)
  destroy(m,v,m.units[0],'Rockets')
  const result=obs.finish()
  assert.equal(result.blueTakeoff,43)
  assert.deepEqual(result.blueLaunchWait,{noBase:5,refresh:30,blocked:2,noPilot:3,launching:3})
  assert.equal(result.padBlocks,1)
  assert.equal(result.earlyCombatLosses[1],1)
  assert.equal(result.launchCrashes[1],0)
  assert.deepEqual(events.filter(e=>e.event==='airfield').map(e=>e.state),
    ['noBase','refresh','blocked','noPilot','launching',null])
}
{
  const input=(...codes)=>flightInput(new Set(codes))
  const dt=1/rules.hz
  for(const team of [0,1]){
    const m=battle(team,0,false,1,undefined,()=>.45,'jet')
    const a=m.me
    const v=a.v
    const run=(n,...codes)=>{
      for(let i=0;i<n;i++){m.t+=dt;drive(m,v,input(...codes),dt)}
    }
    for(let i=0;i<180&&!v.z;i++)run(1,'KeyW')
    assert.ok(v.z>0&&dist(v,v.pad)<(team?250:120))
    run(180,'KeyW')
    assert.equal(v.throttle,1)
    assert.ok(Math.abs(altitude(v)-surface(v.pad)-45)<.01,'retain altitude when leaving the runway')
    const heading=v.yaw
    run(10,'KeyA');assert.ok(v.yaw<heading)
    run(10,'KeyD');assert.ok(Math.abs(v.yaw-heading)<1e-6)
    const beforeClimb=altitude(v)
    run(15,'ArrowDown')
    assert.ok(v.pitch>.2&&altitude(v)>beforeClimb)
    run(15,'ArrowUp')
    assert.ok(Math.abs(v.pitch)<1e-6)
    const beforeDive=altitude(v)
    run(10,'ArrowUp')
    assert.ok(v.pitch<-.16&&altitude(v)<beforeDive)
    run(10,'ArrowDown')
    run(12,'ArrowRight');assert.ok(v.roll>.4)
    run(12,'ArrowLeft');assert.ok(Math.abs(v.roll)<1e-6)
    run(165,'ArrowRight')
    assert.ok(Math.abs(v.roll)<.02)
    run(41,'ArrowRight');run(10,'ArrowDown')
    assert.ok(v.yaw>heading+.14,'Pulling up when banked should turn the aircraft')
    assert.equal(a.yaw,v.yaw);assert.equal(a.pitch,v.pitch)
    const prev=v.speed
    run(20,'KeyS')
    assert.ok(v.speed<prev&&v.throttle<1&&v.throttle>0)
    const throttle=v.throttle
    run(12)
    assert.equal(v.throttle,throttle)
  }
  const m=battle(0,0,false,1,undefined,()=>.45,'jet')
  const a=m.me,v=a.v
  Object.assign(v,{x:100,y:100,z:100,speed:80,yaw:0})
  Object.assign(a,{x:100,y:100,z:100,yaw:0})
  const enemy=m.vehicles[4]
  Object.assign(enemy,{hp:100,model:1,x:100,y:220,z:100})
  leave(enemy.seats[0])
  assert.ok(board(m.units[32],enemy))
  const slot=a.slot
  for(const [i,name] of ['Gatling','AAM','Bomb','Rockets','TOW'].entries()){
    assert.ok(selectMount(a,i))
    assert.equal(weapon(a),name);assert.equal(a.slot,slot)
    assert.equal(a.tracking,null)
    const ammo=v.ammo[name]
    m.t+=3
    act(m,a,input('Space'),dt)
    if(name==='AAM'){
      assert.equal(a.tracking,enemy);assert.equal(v.ammo[name],ammo)
      m.t+=1.6;act(m,a,input('Space'),dt)
    }
    assert.equal(v.ammo[name],ammo-1)
    if(name!=='Gatling')assert.equal(m.shots.at(-1).kind,name)
    if(name==='Bomb')assert.equal(m.shots.at(-1).vy,v.speed)
  }
  assert.equal(selectMount(a,5),false)
  const y=a.y
  exitVehicle(a)
  assert.ok(!a.v&&!v.seats[0]&&a.drop&&!a.drop.open)
  assert.equal(canBoard(a,v),false)
  assert.equal(a.z,100)
  for(let i=0;i<60;i++)descend(a,{jump:true,fire:true},dt)
  assert.ok(!a.drop.open&&a.y>y+20&&a.z<100&&a.vz< -9)
  assert.ok(deployChute(a))
  assert.equal(deployChute(a),false)
  const x=a.x
  for(let i=0;i<100;i++)descend(a,{r:1},dt)
  assert.ok(a.x>x+5&&a.drop.inflation===1&&a.vz> -5&&a.vz<0)
  for(const water of [false,true]){
    Object.assign(a,{x:water?950:100,y:water?-900:-335,z:5,yaw:0,drop:{vx:0,vy:0,open:true,inflation:1}})
    control(m,0)
    if(!water)assert.equal(m.flags[2].count[0],0)
    for(let i=0;i<120&&a.drop;i++)descend(a,{},dt)
    assert.equal(a.z,0);assert.equal(a.vz,0);assert.equal(a.drop,null)
    assert.equal(a.swim,water);assert.equal(deployChute(a),false)
  }
  const ground=battle(0,0,false,1,undefined,()=>.45,'jet')
  exitVehicle(ground.me);assert.equal(ground.me.drop,null)
  const bombRun=battle(0,0,false,1,undefined,()=>.42,'jet')
  const pilot=bombRun.me,plane=pilot.v
  for(let i=0;i<190;i++)step(bombRun,dt,{f:1})
  selectMount(pilot,2)
  for(let i=0;i<4;i++)step(bombRun,dt,{fire:true})
  const bomb=bombRun.shots.find(p=>p.kind==='Bomb'&&p.a===pilot)
  assert.ok(bomb&&dist(bomb,plane)<4)
  exitVehicle(pilot)
  for(let i=0;i<45;i++)step(bombRun,dt,{fire:true,jump:true})
  assert.ok(pilot.hp&&plane.hp&&pilot.drop&&!pilot.drop.open)
  assert.ok(bombRun.shots.includes(bomb))
  assert.ok(deployChute(pilot))
  for(let i=0;i<100;i++)step(bombRun,dt)
  assert.ok(Math.abs(pilot.vz+4.4)<.01)
  const heli=battle(0,0,false,1,undefined,()=>.45,'gunship')
  heli.me.v.z=heli.me.z=22
  exitVehicle(heli.me);assert.ok(deployChute(heli.me))
  spawn(heli,heli.me,carrier);assert.equal(heli.me.drop,null)
}
for(const type of ['gunship','lift']){
  const m=battle(0,0,false,1,carrier,()=>.45,type),a=m.me,v=a.v,dt=1/60
  const fly=(n,...keys)=>{
    const input=flightInput(new Set(keys))
    for(let i=0;i<n;i++){m.t+=dt;drive(m,v,input,dt)}
  }
  fly(120,'KeyW');assert.ok(v.z>38&&v.z<45)
  fly(60)
  const height=altitude(v),heading=v.yaw
  fly(15,'KeyA');assert.ok(v.yaw<heading)
  fly(15,'KeyD');assert.ok(Math.abs(v.yaw-heading)<1e-6)
  fly(60,'ArrowUp');assert.ok(v.pitch<-.4&&v.speed>30)
  fly(90,'ArrowDown');assert.ok(v.pitch>.4&&v.speed<0)
  fly(60,'ArrowRight');assert.ok(v.roll>.45&&v.strafe>20)
  fly(60,'ArrowLeft');assert.ok(v.roll<-.45&&v.strafe<0)
  fly(180)
  assert.ok(Math.abs(v.roll)+Math.abs(v.pitch)<.001&&Math.hypot(v.strafe,v.speed)<.05)
  assert.ok(Math.abs(altitude(v)-height)<.01)
  assert.equal(a.pitch,v.pitch);assert.equal(a.yaw,v.yaw)
  fly(15,'KeyS');assert.ok(altitude(v)<height-2)
  const fire=flightInput(new Set(['Space']))
  assert.ok(fire.fire)
  assert.equal(selectMount(a,0),type==='gunship')
  act(m,a,fire,dt)
  assert.equal(m.shots.length,type==='gunship'?1:0)
  board(a,v,1)
  assert.equal(selectMount(a,1),type==='gunship')
  assert.equal(weapon(a),type==='gunship'?'TOW':'Minigun')
  m.t+=2;m.traces=[]
  act(m,a,fire,dt)
  if(type==='gunship')assert.equal(m.shots.at(-1).kind,'TOW')
  else assert.equal(m.traces.length,1)
  board(a,v,0);fly(35,'ArrowRight')
  exitVehicle(a)
  assert.ok(Math.hypot(a.drop.vx,a.drop.vy)>10&&deployChute(a))
}
{
  const target=new EventTarget(),life=new AbortController(),keys=new Set()
  let playing=true,presses=0
  gameKeys(target,life.signal,()=>playing,k=>{if(playing){keys.add(k);presses++}},k=>keys.delete(k))
  const send=(type,repeat=false)=>target.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{code:'Space',repeat}))
  assert.equal(send('keydown'),false)
  assert.ok(keys.has('Space'))
  playing=false;keys.clear()
  target.tagName='BUTTON'
  for(let i=0;i<40;i++)assert.equal(send('keydown',true),false)
  playing=true
  assert.equal(send('keydown',true),false)
  assert.equal(send('keyup'),false)
  assert.equal(presses,1)
  assert.ok(!keys.size)
  playing=false
  assert.ok(send('keydown')&&send('keyup'),'fresh Space may activate a menu button')
  target.tagName='BODY'
  assert.equal(send('keydown'),false)
  target.tagName='BUTTON'
  assert.equal(send('keydown',true),false)
  assert.equal(send('keyup'),false)
  assert.ok(send('keydown')&&send('keyup'))
  target.tagName='BODY'
  life.abort()
  assert.ok(send('keydown'),'page controls return after leaving the game')
}
{
  const win=new EventTarget(),doc=new EventTarget(),button=new EventTarget()
  const life=new AbortController(),locks=[],keys=new Set()
  let active=false,unlocks=0,pauses=0
  const keyboard={lock:async codes=>{locks.push(codes)},unlock:()=>unlocks++}
  win.document=doc;win.navigator={keyboard}
  doc.fullscreenEnabled=true
  const full=el=>{doc.fullscreenElement=el;doc.dispatchEvent(new Event('fullscreenchange'))}
  const scene={contains:el=>el===scene,requestFullscreen:async()=>full(scene)}
  doc.exitFullscreen=async()=>full(null)
  const guard=playGuard(win,scene,button,life.signal,()=>{pauses++;play(false)})
  function play(value){active=value;keys.clear();guard(value)}
  const leave=()=>{
    const e=new Event('beforeunload',{cancelable:true})
    Object.defineProperty(e,'returnValue',{writable:true})
    return win.dispatchEvent(e)
  }
  gameKeys(win,life.signal,()=>active,k=>keys.add(k),k=>keys.delete(k))
  const send=(type,code,modifiers)=>win.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{code,...modifiers}))
  assert(leave())
  play(true)
  assert.equal(locks.length,0)
  assert(!leave()&&pauses===1,'windowed close prompts and pauses')
  assert(leave(),'the pause menu releases the warning')
  button.dispatchEvent(new Event('click'))
  assert.equal(button.textContent,'Exit full screen')
  assert.equal(locks.length,0,'no keyboard grab while paused')
  play(true)
  assert.deepEqual(locks,[['KeyW']])
  assert(!send('keydown','ControlLeft'))
  assert(!send('keydown','KeyW',{ctrlKey:true}))
  const input=playerInput({hp:100},keys,{})
  assert(input.f===1&&input.crouch,'keep moving while crouched')
  assert(!send('keyup','KeyW')&&!send('keyup','ControlLeft'))
  assert(!send('keydown','KeyW',{metaKey:true})&&!send('keyup','KeyW'))
  full(null)
  assert.equal(unlocks,1)
  full(scene)
  assert.equal(locks.length,2)
  play(false)
  assert.equal(unlocks,2)
  button.dispatchEvent(new Event('click'))
  assert.equal(doc.fullscreenElement,null)
  let reject
  keyboard.lock=()=>new Promise((resolve,no)=>reject=no)
  full(scene);play(true);play(false)
  assert.equal(unlocks,3,'cancel a pending lock')
  keyboard.lock=async codes=>locks.push(codes)
  play(true);reject(Error('cancelled'));await Promise.resolve()
  play(false)
  assert.equal(unlocks,4,'a late rejection must not cancel a new lock')
  keyboard.lock=async()=>{throw Error('denied')}
  play(true);await Promise.resolve()
  assert(!leave()&&pauses===2,'denied locks still have a warning')
  keyboard.lock=async codes=>locks.push(codes)
  play(true)
  life.abort()
  assert.equal(unlocks,5)
  assert(leave()&&send('keydown','KeyW',{ctrlKey:true}))
  const next=new AbortController()
  win.navigator={}
  const fallback=playGuard(win,scene,button,next.signal,()=>{})
  fallback(true)
  assert(!leave(),'Keyboard Lock is optional')
  next.abort()
  assert(leave())
  console.log('Play guard · Ctrl/Cmd + W, crouch, fullscreen, pending/denied locks, fallback and cleanup passed')
}
{
  const m=battle(1,0,false,1,undefined,()=>.43,'tank'),a=m.me
  const doc=new EventTarget(),screen=new EventTarget()
  screen.ownerDocument=doc
  const keys=mouseButtons(screen,(el,k,fn)=>el.addEventListener(k,fn),()=>true)
  const button=(n,down)=>(down?screen:doc).dispatchEvent(Object.assign(new Event(down?'mousedown':'mouseup'),{button:n}))
  for(const type of ['tank','jeep','aa','boat','jet','gunship','lift']){
    const v=m.vehicles.find(v=>v.hp&&v.type===type)
    a.team=v.model
    for(let i=0;i<v.seats.length;i++){
      board(a,v,i)
      const slots=guns(a),slot=a.slot
      if(!slots)continue
      for(let index=0;index<slots.length;index++){
        assert.ok(selectMount(a,index))
        button(2,true)
        assert.equal(keys.zoom,true)
        assert.equal(weapon(a),slots[index])
        button(0,true)
        if(type==='tank'){
          m.t+=5;act(m,a,keys,1/60)
          assert.equal(a.firedWeapon,slots[index])
        }
        button(0,false);assert.ok(keys.zoom&&!keys.fire)
        button(2,false);assert.ok(!keys.zoom)
        assert.equal(a.mount,index)
      }
      assert.equal(selectMount(a,slots.length),false)
      assert.equal(a.slot,slot)
    }
  }
  for(const hz of [30,60,144]){
    const passenger={v:{type:'boat'},role:1,slot:2,seat:2},aim=zoomLens(false)
    aim.update(passenger,true,true,1)
    for(let i=0;i<hz*1.4;i++){
      const view=aim.update(passenger,true,true,1/hz,i<hz)
      assert.equal(view.seatZoom,1)
      assert.equal(view.third,false)
      if(i===hz-1)assert.equal(view.zoom,0)
    }
    assert.equal(aim.update(passenger,true,true,1/hz).zoom,1)
    assert.ok(aim.update(passenger,true,false,1).third)
    for(const [v,role,slot,seat,target] of [
      [null,0,0,0,43],[null,0,1,0,43],[null,1,2,0,29],[null,3,0,0,16],
      [{type:'tank'},0,0,0,18],[{type:'tank'},0,0,1,27],[{type:'aa'},0,0,0,22],
      [{type:'boat'},0,0,1,29],[{type:'jeep'},0,0,1,29],[{type:'jeep'},3,0,2,16],
      [{type:'jet',air:true},0,0,0,37],[{type:'gunship',air:true},0,0,1,29],[{type:'lift',air:true},0,0,5,29]
    ])for(const third of [true,false]){
      const a={v,role,slot,seat},lens=zoomLens(false)
      const draw=held=>lens.update(a,third,held,1/hz).fov
      const normal=draw(false),mid=draw(true)
      assert.ok(mid<normal&&mid>target)
      const next=draw(true)
      assert.ok(next<mid&&draw(false)>next,'reversing zoom should preserve partial progress')
      let last=mid
      for(let i=0;i<hz*.35;i++){
        const fov=draw(true)
        assert.ok(fov<=last+.00001);last=fov
      }
      assert.equal(last,target)
      assert.equal(zoomLens(true).update(a,third,true,1/hz).fov,target)
      const out=draw(false)
      assert.ok(out>target&&out<normal)
      for(let i=0;i<hz*.35;i++)last=draw(false)
      assert.equal(last,normal)
    }
  }
}
console.log('Conquest, both landing routes at 60 Hz, feedback, terrain, weapons, held zoom at 30/60/144 Hz, aircraft and parachute passed')

if(process.argv.includes('--built')){
  const assets=new URL((process.env.GLOBAL_BUILD??'../../docs')+'/assets/',import.meta.url)
  const scripts=readdirSync(assets).filter(s=>s.endsWith('.js')).map(name=>({
    name,code:readFileSync(new URL(name,assets),'utf8')
  }))
  const games=scripts.filter(b=>b.code.includes('GLOBAL ACTION'))
  assert.equal(games.length,1)
  const game=games[0]
  assert.match(game.name,/^game-/)
  const dynamic=(owner,b)=>['"',"'","`"].some(q=>owner.code.includes('import('+q+'./'+b.name+q+')'))
  const entries=scripts.filter(b=>dynamic(game,b))
  assert.equal(entries.length,maps.length,'each registered map needs a separate lazy entry')
  const html=readFileSync(new URL('../index.html',assets),'utf8')
  for(const entry of entries){
    assert.deepEqual(scripts.filter(b=>b.code.includes(entry.name)).map(b=>b.name),[game.name])
    assert.ok(!html.includes(entry.name))
    console.log('Only the map picker dynamically loads',entry.name)
  }
  for(const prefix of ['simulation-','metro-','lemon-bay-','steel-tide-','first-light-','starfall-','training-'])
    assert(entries.some(b=>b.name.startsWith(prefix)))
  const range=entries.find(b=>b.name.startsWith('training-'))
  assert.deepEqual(scripts.filter(b=>b.code.includes('Island Circuit')).map(b=>b.name),[range.name])
  // Map entries and their Bot chunk import engine routines from the game.
  // Rollup can name this chunk after any of its modules. Check the
  // actual importers, including the absence of a static game import.
  const wake=entries.find(b=>b.name.startsWith('simulation-'))
  const village=entries.find(b=>b.name.startsWith('lemon-bay-'))
  const station=entries.find(b=>b.name.startsWith('metro-'))
  for(const [entry,markers] of [[wake,['LAGOON','Hold D Airfield','blendShore']],[station,['Service gate open']],[village,['Blue Chapel','Sunset Steps','Harbour IFV']]]){
    for(const marker of markers)assert.deepEqual(scripts.filter(s=>s.code.includes(marker)).map(s=>s.name),[entry.name],marker)
  }
  const steel=entries.find(b=>b.name.startsWith('steel-tide-'))
  assert.deepEqual(scripts.filter(b=>b.code.includes('Brickworks')).map(b=>b.name),[steel.name])
  const rush=entries.find(b=>b.name.startsWith('first-light-'))
  assert.deepEqual(scripts.filter(b=>b.code.includes('Forward stores')).map(b=>b.name),[rush.name])
  const fort=entries.find(b=>b.name.startsWith('starfall-'))
  assert.deepEqual(scripts.filter(b=>b.code.includes('Gatehouse')).map(b=>b.name),[fort.name])
  // Indoor logic is shared with Metro. Decks and sea are shared with Rush.
  // A shared importer can itself depend on smaller map-only helpers.
  const shared=scripts.filter(b=>b!==game&&b.code.includes(game.name)&&
    entries.filter(entry=>entry!==range&&entry.code.includes('./'+b.name)).length>=2)
  for(const chunk of shared)for(const b of scripts){
    if(b!==game&&!shared.includes(b)&&!entries.includes(b)&&b.code.includes(game.name)&&
      chunk.code.includes('./'+b.name))shared.push(b)
  }
  assert(shared.some(chunk=>wake.code.includes(chunk.name)),'missing shared Conquest Bot code')
  // Indoor support and visibility are a second lazy chunk shared by the
  // village and Metro. It may itself import common Bot code.
  for(const chunk of shared){
    assert(!html.includes(chunk.name))
    assert(!range.code.includes(chunk.name))
    assert(!game.code.includes('./'+chunk.name),'Bot code loaded before map selection')
    assert(!scripts.some(s=>!entries.includes(s)&&!shared.includes(s)&&s!==game&&s.code.includes(chunk.name)))
  }
  const hosts=scripts.filter(b=>!entries.includes(b)&&!shared.includes(b)&&b.code.includes(game.name))
  assert.equal(hosts.length,1)
  assert.match(hosts[0].name,/^wuhan-/)
  assert.ok(dynamic(hosts[0],game))
  assert.ok(!html.includes(game.name))
  console.log('Only the Wuhan launcher imports',game.name,'dynamically')
}
