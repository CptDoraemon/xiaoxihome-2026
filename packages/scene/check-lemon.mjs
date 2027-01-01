import assert from 'node:assert/strict'
import {create,step,deployments} from './src/global/lemon-bay.js'
import {X,streets,summit,roads} from './src/global/lemon-data.js'
import {floor,parcels} from './src/global/lemon-layout.js'
import {gridNavigation} from './src/global/navigation.js'
import {walk} from './src/global/terrain.js'
import {waveform} from './src/global/soundscape.js'
import {canDeploy,kill,redeploy} from './src/global/rules.js'
import {board,drive,destroy,mountState} from './src/global/vehicles.js'
import {act,effects,weapon} from './src/global/combat.js'
import {dist,bearing} from './src/global/config.js'

const dt=1/60
function start(options){
  let n=1234
  return create({...options,random:()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})
}
const m=start(),f=m.field,[A,B,C,D,E]=m.flags
for(const {kind} of f.ambience(summit)){
  const audio=waveform(kind)
  assert(audio.every(Number.isFinite)&&audio.some(s=>Math.abs(s)>.01))
}
// Exercise every static mesh including unvisited scenery and ferry fittings.
const geometryCounts={}
f.terrain.build(new Proxy({}, {get(o,key){
  return o[key]??((...args)=>{
    assert(args.every(Number.isFinite),'Invalid '+key+' transform')
    geometryCounts[key]=(geometryCounts[key]??0)+1
  })
}}))
assert(geometryCounts.box>0&&geometryCounts.tube>0)
assert.equal(m.units.length,64)
assert.equal(m.vehicles.length,4)
assert.deepEqual(m.flags.map(p=>p.floor),[8,20,10,2,8])
assert.deepEqual(m.tickets,[1200,1200])
assert.equal(floor(summit.x,summit.y),30)
assert.equal(floor(X,0),10)
assert(f.clear(summit.x,summit.y))
for(const site of [...f.bases,...m.flags]){
  assert.equal(site.pads.length,site.hq?32:10)
  for(const p of site.pads){
    assert(f.clear(p.x,p.y,.46))
    assert(f.nav.reachable(p,summit),site.name)
  }
}
for(const d of [0,6]){
  const eye={x:summit.x-d,y:summit.y-d*.4}
  for(const kind of ['bell','chapel']){
    const b=parcels.find(o=>o.kind===kind)
    assert.equal(f.clip(eye,b,floor(eye.x,eye.y)+1.58,b.top+1),1,kind+' obscured')
  }
}
for(const p of [C,D,...f.bases])assert(f.clip(summit,p,31.58,floor(p.x,p.y)+1.58)<1)
// Use the actual movement loop with the two ordinary approaches, no jumps.
for(const path of [streets.at(-1),streets.at(-1).slice().reverse()]){
  const a=Object.assign(m.me,path[0])
  for(const target of path.slice(1)){
    a.yaw=bearing(a,target)
    for(let time=dist(a,target)/8;time>1e-7;time-=dt)walk(a,{run:true,f:1},Math.min(time,dt),f)
    assert(dist(a,target)<.008,JSON.stringify({target,actual:[a.x,a.y]}))
  }
}
for(const s of [-1,1]){
  const nav=gridNavigation({...f.view,floor,clear:(x,y,r)=>s*(x-X)>14&&s*(x-X)<58&&f.clear(x,y,r)})
  assert(nav.reachable({x:X+s*25,y:54},{x:X+s*28,y:-51}))
  const home=s<0?A:E,side=f.bases[Number(s>0)]
  const bypass=gridNavigation({...f.view,floor,clear:(x,y,r)=>dist({x,y},home)>18&&f.clear(x,y,r)})
  for(const p of [B,D])assert(bypass.reachable(side,p))
}
for(const line of roads)for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i]
  for(let k=0;k<=40;k++){
    const p={x:a.x+(b.x-a.x)*k/40,y:a.y+(b.y-a.y)*k/40}
    assert(f.clear(p.x,p.y))
    for(const flag of m.flags)assert(!f.inside({...p,z:0},flag))
  }
}
console.log('Five flags, protected spawns, both bypasses, walking to the sunset and both roads passed')

// Compare like-for-like sprint routes from the HQ centres and both
// deployment rows. Stop at the fountain's edge, since its centre is solid.
function sprint(base,flag){
  const a={...m.me,x:base.x,y:base.y,z:0}
  let ticks=0
  while(dist(a,flag)>3.1){
    const goal=f.nav.next(a,flag)
    assert(goal&&ticks<2400,flag.name+' sprint route')
    ticks++
    a.yaw=bearing(a,goal)
    walk(a,{run:true,f:1},dt,f)
  }
  return ticks*dt
}
for(const p of [B,C,D]){
  const times=f.bases.map(base=>{
    const mean=pads=>pads.reduce((sum,pad)=>sum+sprint(pad,p),0)/pads.length
    return [sprint(base,p),mean(base.pads.slice(0,8)),mean(base.pads.slice(-8))]
  })
  console.log(p.name,'HQ centre, front and back rows',times.map(side=>side.map(v=>+v.toFixed(2))))
}

for(const team of [0,1])for(const role of [0,1,2,3]){
  const r=start({team,role}),a=r.me,base=r.field.bases[team]
  assert.equal(a.role,role)
  assert.equal(a.aa,false)
  assert(r.field.atBase(a))
  assert(!r.field.choose({unit:r.vehicles[team*2].seats[1]},team,0))
  const target=r.flags[team?4:0]
  target.owner=team
  assert(canDeploy(r,target))
  target.count[1-team]=1
  assert(!canDeploy(r,target))
  kill(r,a)
  assert.equal(r.tickets[team],1200)
  r.t=4.99;assert(!redeploy(r,base,role,false))
  r.t=5;assert(redeploy(r,base,role,false))
  assert.equal(r.tickets[team],1199)
  const enemy=r.field.bases[1-team]
  assert(r.field.clip(a,enemy,10,10)<1)
  Object.assign(a,{x:enemy.x,y:enemy.y})
  r.field.enter(a,4.99);assert(a.hp)
  r.field.enter(a,.01);assert(a.dead)
}
{
  const r=start(),[p]=r.flags
  for(const a of r.units.slice(0,4))Object.assign(a,p.pads[0])
  r.field.control(5.99);assert.equal(p.owner,null)
  r.field.control(.01);assert.equal(p.owner,0)
  r.field.control(1);assert.equal(r.loss[1],0)
  for(const q of r.flags.slice(1,3)){q.owner=0;q.bar=-1}
  r.field.control(1);assert.equal(r.loss[1],10)
  r.t=1800;r.field.control(dt);assert.equal(r.winner,0)
}
for(const team of [0,1])for(const option of deployments[team].slice(1)){
  const r=start({team,ride:option.id,role:1}),a=r.me,v=a.v
  assert(v&&v.model===team&&v.line===option.line&&a.seat===option.seat)
  assert.equal(weapon(a),['Autocannon','Window LMG','Window LMG'][a.seat]??'')
  assert(v.seats.every(Boolean))
  assert(!r.field.inside({...a,...a.v.pad,x:C.x,y:C.y},C))
  assert(!board(r.units[(1-team)*32],v,0))
  if(a.seat<3){
    for(let i=0;i<600;i++){
      r.t+=dt;act(r,a,{fire:true},dt)
      if(mountState(a).heat>=1)break
    }
    assert(mountState(a).next-r.t>2)
  }
  assert(r.field.motor.exit(a))
  assert(!a.v&&r.field.clear(a.x,a.y,.5))
  v.hp=50;a.slot=a.ammo.findIndex(w=>w.name==='Repair tool')
  act(r,a,{fire:true},dt);assert(v.hp>50)
}
{
  const r=start(),v=r.vehicles[0],a=r.units[32]
  function hit(kind,s){
    a.x=v.x+10*Math.sin(v.yaw)*s;a.y=v.y+10*Math.cos(v.yaw)*s
    r.items.push({x:v.x,y:v.y,z:floor(v.x,v.y),kind,end:0,a})
    effects(r,dt)
  }
  hit('at',1);assert.equal(v.hp,50)
  hit('at',1);assert.equal(v.hp,0)
  assert(v.seats.every(b=>!b)&&v.ready===75)
  assert.equal(r.tickets[0],1200)
  Object.assign(r.me,v.pad);r.t=75;drive(r,v,{},dt)
  assert(!v.hp&&v.blocked)
  r.me.x-=10;r.t=v.ready;drive(r,v,{},dt);assert.equal(v.hp,100)
  hit('at',-1);assert(!v.hp)
  for(const kind of ['C4','mine']){
    r.t=v.ready;drive(r,v,{},dt);assert.equal(v.hp,100)
    hit(kind,1);assert(!v.hp)
  }
  assert.equal(r.vehicles.length,4)
}
{
  const r=start(),v=r.vehicles[0]
  for(const b of v.seats.slice())assert(r.field.motor.exit(b))
  Object.assign(v,v.path[4])
  assert(!r.field.motor.recover(v,59))
  assert(r.field.motor.recover(v,1))
  assert.equal(dist(v,v.pad),0)
  destroy(r,v,null)
  assert(!r.field.redeploymentOptions(v.base).some(o=>o.line===0))
  assert(!r.field.boardAtSpawn(r.me,'0-0'))
}
{
  const r=start({ride:'0-0'}),v=r.me.v
  Object.assign(v,v.path[4])
  for(const a of v.seats.slice(3))r.field.motor.plan(a)
  assert(v.dropped&&v.seats.slice(3).every(a=>!a))
  const b=r.vehicles[2]
  const home={...v.path[2]}
  Object.assign(v,home,{yaw:Math.PI/2,y:home.y+1.85})
  Object.assign(b,home,{yaw:-Math.PI/2,y:home.y-1.85})
  r.field.motor.constrain(v,v.x-1,v.y)
  assert.equal(v.x,home.x)
  const x=v.x
  v.x+=1;v.y=home.y
  r.field.motor.constrain(v,x,home.y+1.85)
  assert.equal(v.x,x)
}
{
  const r=start(),arrival=[]
  r.me.human=false
  for(let i=0;i<60*22;i++){
    step(r,dt)
    for(const v of r.vehicles){
      if(r.t<10)assert.equal(dist(v,v.pad),0)
      if(!arrival[v.id]&&v.dropped)arrival[v.id]=r.t
    }
  }
  assert.equal(arrival.filter(Boolean).length,4)
  assert(Math.max(...arrival)-Math.min(...arrival)<=1.5)
  for(const v of r.vehicles)assert(v.seats.slice(3).every(a=>!a))
  console.log('AI dismount seconds',arrival.map(t=>t.toFixed(2)))
}
console.log('Lemon Bay · objectives, kits, IFV seats, repairs, armor, heat, destruction, recovery and respawns passed')
