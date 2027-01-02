import assert from 'node:assert/strict'
import {create} from './src/global/starfall.js'
import {planScale as k} from './src/global/starfall-fort.js'
import {walk} from './src/global/terrain.js'
import {recorder} from './src/global/replay.js'
import {waveform} from './src/global/soundscape.js'
import {altitude} from './src/global/elevation.js'

const m=create(),f=m.field,X=f.view.x
const at=f.point
const record=recorder(m)
record.record()
function hit(i,team){
  const q=f.supportTarget(m.flags[i],team)
  assert(q)
  f.barrageImpact(q,team)
}
function run(x,y,n){
  const a={...at(x,y),z:0,vz:0,human:true,yaw:0,stamina:1}
  for(let i=0;i<n;i++)walk(a,{f:1,run:true},1/60,f)
  return a
}
assert.equal(f.clip(at(-23,130),at(-12,130),6.55,6.55),1)
assert(f.clip(at(-23,130),at(-12,130),5.4,5.4)<1)
assert(f.clear(X,61*k,.5))
assert.equal(f.headroom(X,60*k,4),8)
assert.equal(altitude(run(0,67,22)),4)
assert(run(0,67,50).y>73*k)
hit(1,1)
assert.equal(f.support(X,70*k,4),2.55)
assert(run(0,67,50).y<72.01*k)
assert(f.nav.reachable(at(0,70),at(0,78)))
assert(run(0,121,200).y<123*k)
assert(run(-25,121,200).y<126*k)
hit(2,0)
assert.equal(f.panels[0].hits,1)
hit(2,0)
assert(run(-25,121,200).y>145*k)
hit(2,0)
assert(run(0,121,200).y>145*k)
hit(2,0)
assert(run(-25,121,200).y>145*k)
assert(f.panels.filter(b=>b.kind==='battlement').every(b=>b.gone))
assert.equal(f.support(X,136*k,17),16.35)
assert.equal(f.headroom(X+51*k,220*k,4),9)
hit(3,0)
assert.equal(f.headroom(X+51*k,220*k,4),Infinity)
for(const b of f.spans){
  assert(!b.gone)
  f.barrageImpact({x:b.x,y:b.y,z:b.top,kind:'siege'})
}
assert(f.panels.every(b=>b.gone))
m.t+=.2;m.me.hp=0;record.record()
assert(record.sample(0).match.field.panels.every(b=>!b.gone))
assert(record.sample(.2).match.field.panels.every(b=>b.gone))
assert(create().field.panels.every(b=>!b.gone))
assert(waveform('bell').some(v=>Math.abs(v)>.05))
const live=create(),gun=live.field.barrage,guard=live.units[32]
for(const p of live.flags){
  live.rush.index=p.i
  gun.reset();gun.update()
  for(const q of p.zones[0]){
    const target={...q,z:live.field.floor(q.x,q.y)+.25}
    gun.salvo={team:0,targets:[target]}
    Object.assign(guard,q,{z:0})
    const safe=gun.escape(guard)
    assert(p.shelters.includes(safe))
    assert(Math.hypot(safe.x-q.x,safe.y-q.y)>=6)
    assert(live.field.clip(target,safe,target.z,live.field.floor(safe.x,safe.y)+1)<1)
  }
}
console.log('Starfall siege · embrasures, bridge, parapet, gate, rubble, roof, replay, reset, bell and shelter passed')
