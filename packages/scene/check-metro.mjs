// CPU-only checks. Run independently of Three.js and the review harness.
import assert from 'node:assert/strict'
import {start,step} from './src/global/metro.js'
import {spec} from './src/global/metro-data.js'
import {inside,layout,point,validate,X} from './src/global/metro-layout.js'
import {available,hurt,kill,revive} from './src/global/rules.js'
import {act,effects} from './src/global/combat.js'
import {walk} from './src/global/terrain.js'
import {waveform} from './src/global/soundscape.js'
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
