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
  at(m.me,7,-72);m.t+=.1;audio.tick(m);assert.equal(tail.value,0)
  audio.dispose();assert(nodes.every(n=>n.closed))
}
console.log('Metro · surface impacts, persistent marks, occlusion, reverb, wayfinding and jump stances passed')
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
