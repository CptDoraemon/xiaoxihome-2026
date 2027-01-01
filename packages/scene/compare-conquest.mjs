// Usage: node packages/scene/compare-conquest.mjs <reference checkout> [seconds] [seed] [reference-respawn-seconds]
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const [base,seconds='90',first='1234']=process.argv.slice(2)
if(!base||!(+seconds>0)||!Number.isInteger(+first))throw Error('Expected a reference checkout, seconds and seed')
// Optionally isolate an intentional timer change from the refactor.
if(process.argv[5]){
  const reference=await import(pathToFileURL(resolve(base,'packages/scene/src/global/config.js')))
  reference.rules.respawn=Number(process.argv[5])
  console.log('Reference respawn override',reference.rules.respawn)
}
const dt=1/60
function game(module,team,seed){
  let state=seed
  const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const m=module.start(team,0,false,1,null,rng)
  m.me.human=false
  return {m,tick(){module.step(m,dt,{});return state}}
}
function compare(a,b,keys){
  if(a.length!==b.length)throw Error('Different entity counts')
  for(let i=0;i<a.length;i++)for(const k of keys)
    if(a[i][k]!==b[i][k])assert.equal(b[i][k],a[i][k],i+' / '+k)
}
const soldiers=['x','y','z','hp','slot','yaw','pitch','down','dead','score','kills','deaths','next','role','seat',
  'react','think','chance','avoid','stalled','prone','low']
const intent=['f','r','run','fire','crouch','alt','flare','trigger']
function compareBots(a,b){
  for(let i=0;i<a.units.length;i++){
    const u=a.units[i],v=b.units[i]
    for(const k of ['team','i'])assert.equal(v.target?.[k],u.target?.[k],'target '+k)
    for(const k of ['x','y','end'])assert.equal(v.memory?.[k],u.memory?.[k],'memory '+k)
    for(const k of intent)assert.equal(v.input?.[k],u.input?.[k],'input '+k)
    assert.equal(v.input?.patient?.i,u.input?.patient?.i,'patient')
    assert.equal(v.input?.rescueTarget?.i,u.input?.rescueTarget?.i,'approach')
  }
  for(const side of [0,1])for(let i=0;i<a.orders[side].length;i++){
    const p=a.orders[side][i],q=b.orders[side][i]
    assert.equal(q.p?.id,p.p?.id,'squad objective')
    assert.equal(q.detour?.lane?.x,p.detour?.lane?.x,'lane')
  }
}
const vehicles=['x','y','z','hp','yaw','pitch','ready']
const flags=['owner','bar','since']
for(const name of ['simulation','metro']){
  const before=await import(pathToFileURL(resolve(base,'packages/scene/src/global/'+name+'.js')))
  const after=await import('./src/global/'+name+'.js')
  for(const team of [0,1]){
    const ref=game(before,team,+first+team),run=game(after,team,+first+team)
    const a=ref.m,b=run.m
    const targets=m=>m.field.lights.concat(m.field.boxes.filter(o=>o.breakable))
    const props=a.metro&&[targets(a),targets(b)]
    const damage=['gone','hits','off','until']
    let frames=0
    try{
      while(frames<+seconds*60&&a.winner==null){
        frames++
        assert.equal(run.tick(),ref.tick(),'random stream')
        compare(a.units,b.units,soldiers)
        compareBots(a,b)
        compare(a.vehicles,b.vehicles,vehicles)
        compare(a.flags,b.flags,flags)
        if(props){
          compare(props[0],props[1],damage)
          compare([a.field],[b.field],['open','armed','dark','lightRevision'])
        }
        for(let i=0;i<2;i++){
          assert.equal(b.loss[i],a.loss[i])
          assert.equal(b.tickets[i],a.tickets[i])
        }
        assert.equal(b.winner,a.winner)
      }
    }catch(error){console.error(name,team,'diverged at tick',frames);throw error}
    if(props)assert.deepEqual(b.field.log,a.field.log,'map event sequence')
    console.log(name,team,frames,'identical ticks',a.tickets,a.winner)
  }
}
