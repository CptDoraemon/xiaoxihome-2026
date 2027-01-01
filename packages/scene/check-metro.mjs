// CPU-only checks. Run independently of Three.js and the review harness.
import assert from 'node:assert/strict'
import {start,step} from './src/global/metro.js'
import {spec} from './src/global/metro-data.js'
import {inside,layout,point,validate,X} from './src/global/metro-layout.js'
import {available,hurt,kill,revive} from './src/global/rules.js'
import {act,effects} from './src/global/combat.js'
import {walk} from './src/global/terrain.js'
import {waveform,soundscape} from './src/global/soundscape.js'
import {feedback} from './src/global/feedback.js'
import {gunPath,lineOfFire,traceShot} from './src/global/ballistics.js'
import {battlefield} from './src/global/battle-art.js'
import {think as infantry} from './src/global/bots.js'
import {spread} from './src/global/navigation.js'
const dt=1/60
const at=(a,x,y)=>Object.assign(a,point([x,y]),{z:0})
function own(p,team){p.bar=team*2-1;p.owner=team}
function ticks(m,n){
  for(let i=0;i<n;i++){
    m.t+=dt
    m.metro.control(dt)
  }
}
const field=layout()
const steps=new Set()
for(const material of ['grate','tile','stair'])for(const level of ['Up','','Down']){
  const samples=waveform(material+level)
  assert(samples.every(n=>Number.isFinite(n)&&Math.abs(n)<=1))
  steps.add(samples.slice(0,32).join(','))
}
assert.equal(steps.size,9)
{
  const m=start(),q=m.metro
  m.fx=feedback();m.t=5
  const eye={x:X+7,y:-7,z:10.6}
  const view={viewer:eye,focal:500,economy:false,visible:(_x,y)=>y>0}
  const impact={x:X+7,y:5,z:10,nx:0,ny:-1,nz:0,type:'metal',time:4.95,kind:'impact'}
  const counts={oval:0,streak:0,puff:0}
  const parts={oval(){counts.oval++},streak(){counts.streak++},puff(){counts.puff++}}
  const marks=m.fx.marks.remote
  marks.push(impact,{...impact,ny:1},{...impact,y:-3},{...impact,panel:{gone:true}})
  m.fx.events.push(impact,{...impact,y:-3})
  battlefield(parts,m,view)
  assert.deepEqual(counts,{oval:2,streak:10,puff:2})
  view.economy=true;counts.streak=0
  battlefield(parts,m,view)
  assert.equal(counts.streak,4)
  assert.equal(m.fx.events.length,2);assert.equal(marks.length,4)
  view.visible=()=>false
  counts.oval=counts.streak=counts.puff=0
  battlefield(parts,m,view)
  assert.deepEqual(counts,{oval:0,streak:0,puff:0})
}
{
  const m=start(),q=m.metro
  m.t=9
  const bulb=q.lights.find(o=>o.y===6&&Math.abs(o.x-X)<4)
  const p=at(m.me,bulb.x-X,bulb.y)
  const from={x:p.x,y:p.y,z:10.55},end={...from,z:19}
  const shot=()=>lineOfFire(m,{from,end,distance:8.45,duration:.1,drop:.1})
  const line=shot()
  assert.equal(line.contact.o,bulb)
  assert(Math.abs(line.point.z-bulb.z+.037)<.001)
  assert.equal(q.surface(line.point,bulb).type,'glass')
  q.hit(bulb)
  assert(bulb.gone&&q.outageAt(X,8)&&!q.outageAt(X,73)&&!q.dark)
  assert.match(q.notice.text,/power failure/)
  assert.equal(q.notice.source,'STATION')
  assert.equal(q.notice.sound,'stationAlert')
  assert(Math.abs(shot().point.z-16)<1e-6)
  const nearby=q.lights.find(b=>b!==bulb&&b.off)
  assert(nearby&&!nearby.gone)
  m.t+=8;q.control(dt)
  assert(!nearby.off&&!q.outageAt(X,8)&&bulb.gone)
  const crate=q.boxes.find(b=>b.kind==='crate'&&b.h<2)
  const ad=q.boxes.find(b=>b.kind==='ad')
  for(const [o,hits] of [[crate,10],[ad,4]]){
    for(let i=1;i<hits;i++)q.hit(o)
    assert(!o.gone&&!q.clear(o.x,o.y))
    q.hit(o)
    assert(o.gone&&q.clear(o.x,o.y))
  }
  m.fx=feedback()
  q.blast(nearby,1)
  assert(nearby.gone&&m.fx.sounds.some(s=>s.kind==='glass'))
  const chips=[]
  q.indoorBlast({box:(x,y,z)=>chips.push(z),puff(){}},{x:X+6,y:6,z:9.1,r:6},.81,10)
  assert(chips.length>6&&chips.every(h=>h>9&&h<16))
  console.log('Metro · ceiling shot, local power, permanent damage and falling debris passed')
}
{
  // Fire real ballistic paths at armour, windows, tile, the floor and roof.
  const m=start(),q=m.metro,a=m.me
  m.traces=[];m.fx=feedback()
  const bank=new Set()
  const draws=[]
  const mock=new Proxy({},{get:(_,kind)=>(...values)=>{
    assert(values.every(Number.isFinite),kind+' has a non-finite transform')
    draws.push(kind)
  }})
  for(const [kind,type,x,y,yaw,pitch=0] of [
    ['wall','stone',19,4,Math.PI/2],['column','ceramic',7,5,Math.PI/2],
    ['train','metal',10,73,Math.PI/2,-.14],['train','glass',10,73,Math.PI/2,.12],
    ['turnstile','metal',8,0,-Math.PI/2,-.29],['glass','glass',9,-10,Math.PI],
    ['wood','wood',-19,8,0],['booth','metal',-1,-7,0,-.17],['booth','glass',-1,-7,0,.12],
    [null,'ceramic',7,5,0,-.64],[null,'stone',7,5,0,1.1]
  ]){
    m.t+=25;m.fx.advance(m);m.fx.sounds.length=0
    at(a,x,y)
    const line=lineOfFire(m,gunPath(a,'M4A1',yaw,pitch))
    assert.equal(line.contact.o?.kind??null,kind,kind+' at '+x+','+y)
    traceShot(m,a,line)
    if(line.contact.o)q.hit(line.contact.o)
    const e=m.fx.events.at(-1)
    assert.equal(e.type,type,kind+' visual')
    assert.equal(Math.hypot(e.nx,e.ny,e.nz),1)
    assert.deepEqual(m.fx.sounds.map(s=>s.kind),[type])
    assert.equal(m.fx.sounds[0].time,e.time)
    const data=waveform(type)
    assert(data.every(n=>Number.isFinite(n)&&Math.abs(n)<=1))
    bank.add(data.slice(0,200).join(','))
    m.t=e.time+.06;draws.length=0;battlefield(mock,m)
    assert(draws.includes(type==='metal'?'streak':'box'))
    m.t=e.time+15;m.fx.advance(m);draws.length=0;battlefield(mock,m)
    assert.equal(draws.includes('oval'),kind!=='glass')
    if(kind==='wood'){
      for(let j=0;j<5;j++)q.hit(line.contact.o)
      draws.length=0;battlefield(mock,m)
      assert(line.contact.o.gone&&!draws.length)
    }
  }
  assert.equal(bank.size,5)
  const atHall={x:X+7,y:5,z:9.1}
  m.fx.blast(atHall,8,m.t)
  m.t+=.18;draws.length=0;battlefield(mock,m)
  assert(draws.includes('puff')&&draws.includes('box')&&!draws.includes('ripple'))
  assert(!q.indoorBlast(mock,{...atHall,y:-70,z:15},.1,2))
  const path=lineOfFire(m,gunPath(a,'M4A1',Math.PI/2,0))
  for(let i=0;i<300;i++)traceShot(m,i<25?a:m.units[1],path)
  assert.equal(m.fx.marks.local.length,24)
  assert.equal(m.fx.marks.remote.length,72)
  assert(m.fx.events.length<=208&&m.fx.sounds.length<=96)
  assert.equal(q.levelArrow(a,m.flags[0]),'↑')
  assert.equal(q.levelArrow(a,m.flags[1]),'')
  assert.equal(q.levelArrow(a,m.flags[2]),'↓')
  assert.equal(q.levelArrow(a,{...a,z:3}),'')
}
{
  const m=start(),q=m.metro,a=at(m.me,18,16)
  const ear={...a,z:10.58},behind={x:X+18,y:26,z:9.4}
  const clear={x:X+16,y:10,z:10.5}
  const above={x:X+7,y:-65,z:16.5},below={x:X+6,y:72,z:4.5}
  assert.equal(q.roomMix(above).tail,0)
  assert(q.roomMix(below).tail>q.roomMix(ear).tail)
  assert(q.roomMix({...above,x:X+40}).tail>0)
  assert.equal(q.transmission(ear,clear,false).gain,1)
  const path=step=>q.transmission(ear,behind,step)
  const blocked=path(false)
  assert(blocked.gain<.5&&path(true).gain<blocked.gain)
  const words=[],canvas=new Proxy({},{get:(_,k)=>k==='fillText'?s=>words.push(s):()=>{}})
  const draw=()=>{words.length=0;return q.plan(canvas,m,0,null,700,600,false)}
  const sites=draw()
  assert(!words.includes('BREACH HERE'))
  q.armed=true;draw();assert(words.includes('BREACH HERE'))
  q.blast({...ear,y:21},3)
  assert.deepEqual(draw(),sites)
  assert(words.includes('NORTH  ·  OPEN')&&path(false).cutoff>blocked.cutoff&&path(false).gain>blocked.gain)
  assert(q.transmission(ear,below,false).gain<1)
  m.fx=feedback();m.traces=[]
  at(a,7,5);step(m,dt,{r:1})
  assert(m.fx.sounds.some(e=>e.own&&e.kind==='tile'))
  m.fx.sounds.length=0;a.stepAt=0;step(m,dt,{jump:true,f:1})
  assert(!m.fx.sounds.some(e=>e.own&&e.kind==='tile'))
}
{
  const m=start(),a=at(m.me,5,-3.1)
  a.prone=true;a.yaw=0
  step(m,dt,{crouch:true,jump:true,f:1})
  assert(a.vault&&!a.low&&!a.prone,'Jump from prone over the turnstile')
  for(let i=0;i<70;i++)step(m,dt,{crouch:true})
  assert(!a.low&&!a.prone&&!a.vault&&a.y>2)
  m.fx=feedback()
  at(a,21.58,4);a.yaw=Math.PI/2
  step(m,dt,{f:1})
  assert(!m.fx.sounds.some(e=>e.own&&e.kind==='tile'),'No footsteps when pushing against a wall')
}
{
  // Verify the actual Web Audio routing, including a newly opened gate
  // and outdoor transition. Never require an audio device in CI.
  const gains=[],filters=[],nodes=[]
  const param=()=>({value:0,setTargetAtTime(v){this.value=v},cancelScheduledValues(){}})
  function node(props){
    const n={...props,connect(dest){return dest},disconnect(){this.closed=true}}
    nodes.push(n);return n
  }
  const ctx={state:'running',currentTime:0,destination:{},resume:async()=>{},suspend:async()=>{},close:async()=>{},
    createBuffer:()=>({copyToChannel(data){assert(data.every(Number.isFinite))}}),
    createBufferSource:()=>node({playbackRate:param(),start(){},stop(){this.onended()}}),
    createGain(){const gain=param();gains.push(gain);return node({gain})},
    createDelay:()=>node({delayTime:param()}),createStereoPanner:()=>node({pan:param()}),
    createBiquadFilter(){const frequency=param();filters.push(frequency);return node({frequency})},
    createDynamicsCompressor:()=>node({threshold:param(),ratio:param()})}
  const audio=soundscape(ctx),m=start(),q=m.metro
  m.fx=feedback();m.t=1;at(m.me,18,16)
  audio.resume();audio.tick(m)
  const tail=gains.at(-1),hall=tail.value
  function hear(){
    m.fx.tool({x:X+18,y:26,z:9.4},m.t,'M4A1',false)
    m.t+=.1;audio.tick(m)
    return {gain:gains.at(-1).value,cut:filters.at(-1).value}
  }
  const blocked=hear()
  q.armed=true;q.blast({x:X+18,y:21,z:10},3)
  m.fx.sounds.length=0
  const open=hear()
  assert(open.gain>blocked.gain*2&&open.cut>blocked.cut*3)
  at(m.me,7,75);m.t+=.1;audio.tick(m);assert(tail.value>hall)
  const distant=()=>{
    m.fx.tool({x:X+7,y:130,z:4.6},m.t,'M4A1',false)
    m.t+=.18;audio.tick(m)
  }
  distant();distant()
  assert.equal(nodes.filter(n=>n.delayTime?.value===.274).length,1)
  const alert=waveform('stationAlert')
  assert(alert.some(v=>v>.1)&&alert.every(Number.isFinite))
  at(m.me,7,-72);m.t+=.1;audio.tick(m);assert.equal(tail.value,0)
  audio.dispose();assert(nodes.every(n=>n.closed))
}
console.log('Metro · surface impacts, persistent marks, occlusion, reverb, wayfinding and jump stances passed')
for(const [y,objective,deaths] of [[51,1,2],[-52,1,0],[12,2,1],[-12,0,0]]){
  const m=start(0,3,false,1,null,()=>.5),q=m.metro,a=m.me
  m.t=4;a.human=false;a.deaths=deaths
  const flag=m.orders[0][0].p=m.flags[objective]
  m.units=[a]
  at(a,0,y)
  a.x=q.tactics.approach(a,flag).x
  const input=infantry(m,a)
  assert.equal(a.slot,3,'Use a real smoke grenade on approach from '+y)
  act(m,a,input,dt)
  assert.equal(m.shots[0]?.kind,'smoke')
  assert.equal(a.ammo[3].left,1)
  assert.equal(q.tactics.screen({...a,next:0},flag),false,'No second grenade into a pending screen')
  assert(q.tactics.waiting(a))
  for(let i=0;i<212;i++){m.t+=dt;effects(m,dt)}
  const smoke=m.items.find(o=>o.kind==='smoke')
  assert(smoke&&Math.abs(smoke.y)>19&&Math.abs(smoke.y)<44)
  assert.equal(Math.sign(smoke.y),Math.sign(y))
  assert(!q.tactics.waiting(a))
  assert(!q.tactics.screen(a,flag))
}
{
  const m=start(),q=m.metro,t=q.tactics
  const [leader,mate,casualty,other]=m.units
  m.t=8;leader.human=false
  const order=m.orders[0][0]
  order.p=m.flags[1]
  at(leader,-20,60);at(mate,-18,61)
  assert.equal(t.approach(leader,order.p).x,X-20)
  for(const a of [casualty,other]){at(a,-20,28);a.hp=0;a.down=18}
  t.regroup()
  const side=t.approach(leader,order.p)
  assert.notEqual(side.x,X-20)
  assert.equal(t.approach(mate,order.p),side)
  assert.equal(t.stats.diversions,1)
  at(mate,-20,33);assert.equal(t.approach(mate,order.p),undefined)
  m.t+=15;assert.equal(t.approach(leader,order.p).x,X-20)
  // An order from the human takes precedence over automated stair choices.
  m.command={code:'move',...point([-22,66]),until:m.t+5}
  infantry(m,leader);assert.equal(leader.via,null)
  at(leader,7,24);at(mate,7,25)
  const yaw=spread(m,leader,point([7,29]))
  assert(Math.abs(yaw)>.1&&Math.cos(yaw)>0)
  assert(q.clear(leader.x+Math.sin(yaw),leader.y+Math.cos(yaw),.53))
}
{
  const m=start(),t=m.metro.tactics,patient=at(m.me,8.4,5)
  const [medic,spare]=m.units.filter(a=>a.team===0&&a.role===0&&!a.human)
  const foe=at(m.units.find(a=>a.team),13,5)
  at(medic,7,5);at(spare,7,6);m.units=[medic,patient,spare,foe]
  m.t=4;hurt(m,patient,foe,120)
  medic.memory={x:foe.x,y:foe.y,end:10}
  const input=infantry(m,medic)
  assert.equal(input.patient,patient)
  assert(input.crouch&&!t.rescue(spare),'Only one medic claims the casualty behind the column')
  const charges=medic.ammo[5].left
  walk(medic,input,dt,m.metro)
  // A threat comes round the corner between the decision and the action.
  at(foe,8,10);act(m,medic,input,dt)
  assert(patient.down&&!t.rescue(medic))
  const fog={kind:'smoke',x:X+8,y:8,z:9,r:7,h:9,end:m.t+1}
  m.items.push(fog);assert(!t.rescue(medic),'Expiring smoke is not safe cover')
  fog.end=m.t+10
  assert(t.rescue(medic)?.ready)
  act(m,medic,input,dt)
  assert(patient.down&&medic.rescuing)
  assert.equal(medic.ammo[5].left,charges)
  m.t+=.5;act(m,medic,input,dt)
  assert.equal(patient.hp,50);assert.equal(medic.ammo[5].left,charges-1)
  assert.equal(t.stats.coveredRevives,1)
  at(patient,10.9,5);patient.down=m.t+10;patient.hp=0
  at(medic,9,5);assert(!t.canReach(medic,patient),'No reviving through solid cover')
}
console.log('Metro · four live smoke throws, alternate approaches, spacing, reserved and covered revives passed')
validate(spec,field)
for(const [key,value] of [['version',2],['near',null],['flags',[]],['routes',null],['rooms',null],['ramps',[]],['squads',{}]])
  assert.throws(()=>validate({...spec,[key]:value},field),new RegExp(key))
for(const [changes,error] of [[{s:310},/flags.0/],[{pads:Array(10).fill([0,0])},/flags.0.pads.0/]]){
  const data=structuredClone(spec)
  Object.assign(data.flags[0],changes)
  assert.throws(()=>validate(data,field),error)
}
for(const size of [16,24,32])for(const team of [0,1]){
  const m=start(team,1,true,1,null,Math.random,size)
  assert.equal(m.units.length,2*size)
  assert.equal(m.me.team,team)
  assert(!m.me.aa&&m.units.every(a=>!a.v&&!a.aa&&field.clear(a.x,a.y)))
  assert.equal(m.vehicles.length,0)
  assert(m.flags.every(p=>p.owner===null&&!p.bar&&p.pads.length>=8))
  assert.deepEqual(m.tickets,[size*37.5,size*37.5])
  assert.deepEqual(available(m,team),[m.metro.bases[team]])
  assert.equal(m.metro.cameras.length,6)
  for(const p of [...m.flags,...m.metro.bases])for(const q of p.pads){
    assert(m.metro.nav.reachable(q,point([7,0])))
  }
  for(const a of m.metro.cameras)assert(m.metro.clear(a.x,a.y,.1),a.name)
  step(m,dt)
}
for(const n of [1,4,6]){
  const m=start(),p=m.flags[1]
  own(p,0)
  for(const b of m.units.filter(a=>a.team).slice(0,n))at(b,7,0)
  const half=24*60/Math.min(n,4)
  ticks(m,half-1);assert.equal(p.owner,0)
  ticks(m,1);assert.equal(p.owner,null)
  ticks(m,half-1);assert.equal(p.owner,null)
  ticks(m,1);assert.equal(p.owner,1)
  assert.equal(m.metro.log.filter(e=>e.type==='FlagOwnerChanged').length,2)
}
{
  const m=start(),p=m.flags[1],b=m.units.find(a=>a.team)
  p.bar=.25
  at(m.me,5,7);at(b,7,7)
  ticks(m,60);assert.equal(p.bar,.25)
  hurt(m,b,m.me,150) // still under initial protection
  assert(b.hp)
  m.t=3;hurt(m,b,m.me,150)
  ticks(m,60);assert.equal(p.count[1],0)
  assert(p.bar<.25)
  at(m.me,5,-110);ticks(m,360)
  assert.equal(p.bar,0)
  assert(!inside(at(b,0,0),m.flags[0]))
  b.z=5;assert(!inside(b,p))
}
for(const count of [1,2,3]){
  const m=start()
  for(const p of m.flags.slice(0,count))own(p,0)
  ticks(m,3600)
  assert(Math.abs(m.tickets[1]-(1200-[0,0,10,30][count]))<1e-6)
  assert.equal(m.tickets[0],1200)
  m.t=1800-dt;ticks(m,1)
  assert.equal(m.winner,count===1?2:0)
  assert.equal(m.metro.log.at(-1).type,'MatchEnded')
}
{
  const m=start(),a=m.me,foe=m.units.find(b=>b.team),q=m.metro,p=m.flags[1]
  m.t=3;hurt(m,a,foe,150)
  assert(a.down&&revive(a,m.units[1]))
  assert.equal(m.tickets[0],1200)
  kill(m,a,foe);assert.equal(m.tickets[0],1200)
  own(p,0);assert(available(m,0).includes(p))
  const mate=available(m,0).find(o=>o.unit)
  assert(mate&&q.choose(mate,0,0))
  at(foe,8,8);ticks(m,1)
  assert(!q.choose(p,0,0));assert(!q.deploy(a,p))
  assert.equal(m.tickets[0],1200)
  at(foe,8,31)
  assert(!q.safe(point([8,12]),0)) // 19 m, exposed to the escalator
  at(foe,10,178);ticks(m,1)
  for(const b of m.units.filter(b=>b.team))at(b,7,0)
  p.count[1]=0
  for(const [i,pad] of p.pads.entries())Object.assign(m.units[32+i],pad)
  assert(!q.deploy(a,p));assert(!available(m,0).includes(p))
  m.t=a.dead
  assert(q.deploy(a,q.bases[0]));assert.equal(m.tickets[0],1199)
  assert(q.clip(point([9,140]),point([9,175]),4.5,4.5)<1)
  at(a,9,151)
  for(let i=0;i<299;i++)q.enter(a,dt)
  assert(a.hp);q.enter(a,dt);assert(a.dead)
  assert.equal(q.stats.early,1)
  m.tickets[0]=1;m.t=a.dead
  assert(q.deploy(a,q.bases[0]));ticks(m,1);assert.equal(m.winner,1)
}
{
  const m=start(),q=m.metro,p=m.flags[1],a=at(m.me,7,0)
  const grenade=a.ammo[3]
  const pack={...point([7,0]),a,kind:'ammo',end:1000,extra:0,mag:0}
  m.items.push(pack)
  for(const now of [3,27.99,28]){
    m.t=now;grenade.left=0;pack.extra=0
    effects(m,dt)
    assert.equal(grenade.left,now===27.99?0:1)
  }
  const gate=q.boxes.find(b=>b.kind==='breach')
  const blast=o=>q.blast({...o,z:o.z+1},1)
  const closed=()=>q.clip(point([18,25]),point([18,15]),10.5,10.5)<1
  own(p,0);m.t=240-2*dt;ticks(m,1)
  blast(gate);assert(closed()&&!q.armed)
  ticks(m,2);assert(q.armed)
  const engineer=at(m.units.find(b=>b.role===1),18,34)
  engineer.slot=2;engineer.yaw=Math.PI;engineer.pitch=.25
  act(m,engineer,{fire:true},dt)
  assert.equal(m.shots.length,1)
  for(let i=0;i<30;i++){m.t+=dt;effects(m,dt)}
  assert(!closed()&&q.open)
  for(const o of q.boxes.filter(b=>['glass','wood','booth','wall','column'].includes(b.kind))){
    blast(o);assert.equal(o.gone,o.breakable)
  }
  const src=point([7,0])
  assert.equal(q.clip(src,src,11,21),.5)
  const frag={...src,z:15.96,vx:0,vy:0,vz:12,g:10,thrown:true,end:m.t+1}
  m.shots.push(frag);effects(m,dt)
  assert(frag.z<=16&&frag.vz<=0)
  assert(!start().metro.boxes.find(o=>o.kind==='breach').gone)
  m.t=540-dt;ticks(m,1);assert(q.dark)
  m.t=570-dt;ticks(m,2);assert(!q.dark&&q.open)
  assert.equal(q.log.filter(e=>e.type==='LightingChanged').length,2)
}
{
  const m=start(),q=m.metro,times={}
  for(const [name,path] of Object.entries(spec.routes)){
    const a=at(m.me,...path[0])
    a.originFlag=null
    q.enter(a,0)
    let seconds=0
    for(const [u,v] of path.slice(1)){
      const dx=X+u-a.x,dy=v-a.y
      a.yaw=Math.atan2(dx,dy)
      const t=Math.hypot(dx,dy)/8
      for(let j=0;j<t;j+=dt){
        const delta=Math.min(t-j,dt)
        walk(a,{f:1,run:true},delta,q)
        assert(q.clear(a.x,a.y,.41),name)
        if(name==='east')assert(!inside(a,m.flags[1]))
        if(name==='west')assert(!inside(a,m.flags[0]))
        q.enter(a,delta)
      }
      assert(Math.hypot(a.x-X-u,a.y-v)<.002,name+' at '+u+','+v)
      seconds+=t
    }
    times[name]=+seconds.toFixed(2)
    if(name==='east')assert(q.stats.bypass)
  }
  assert(Math.abs(times.north-times.south)<1.5)
  assert(Math.abs(times.east-28)<1&&Math.abs(times.west-26)<1)
  console.log('Sprint times in seconds',times)
}
console.log('Operation Metro · classes, paths, capture, tickets, spawns, cover, resupply, blackout and cameras passed')
