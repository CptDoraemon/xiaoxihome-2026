// Usage: node packages/scene/compare-conquest.mjs <reference checkout> [seconds] [seed]
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const [base,seconds='90',first='1234']=process.argv.slice(2)
if(!base||!(+seconds>0)||!Number.isInteger(+first))throw Error('Expected a reference checkout, seconds and seed')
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
const soldiers=['x','y','z','hp','slot','yaw','pitch','down','dead','score','kills','deaths','next','role','seat']
const vehicles=['x','y','z','hp','yaw','pitch','ready']
const flags=['owner','bar','since']
for(const name of ['simulation','metro']){
  const before=await import(pathToFileURL(resolve(base,'packages/scene/src/global/'+name+'.js')))
  const after=await import('./src/global/'+name+'.js')
  for(const team of [0,1]){
    const ref=game(before,team,+first+team),run=game(after,team,+first+team)
    const a=ref.m,b=run.m
    let frames=0
    try{
      while(frames<+seconds*60&&a.winner==null){
        frames++
        assert.equal(run.tick(),ref.tick(),'random stream')
        compare(a.units,b.units,soldiers)
        compare(a.vehicles,b.vehicles,vehicles)
        compare(a.flags,b.flags,flags)
        for(let i=0;i<2;i++){
          assert.equal(b.loss[i],a.loss[i])
          assert.equal(b.tickets[i],a.tickets[i])
        }
        assert.equal(b.winner,a.winner)
      }
    }catch(error){console.error(name,team,'diverged at tick',frames);throw error}
    console.log(name,team,frames,'identical ticks',a.tickets,a.winner)
  }
}
