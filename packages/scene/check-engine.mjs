import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {maps} from './src/global/maps.js'
import {mapSelect} from './src/global/map-select.js'
import {available,canDeploy,kill,match,redeploy,spawn} from './src/global/rules.js'
import {registerLandscape,bandWidth} from './src/global/landscapes.js'
import {ground} from './src/global/elevation.js'
import {conquest} from './src/global/conquest.js'
import {roundStep} from './src/global/round.js'
import {constrain} from './src/global/operations.js'

const dt=1/60
const ids=new Set(maps.map(m=>m.id)),markup=mapSelect()
assert.equal(ids.size,maps.length)
assert.equal(maps.at(-1).id,'range')
for(const map of maps){
  assert(markup.includes('id="'+map.id+'"'))
  const module=await map.load()
  if(map.practice){
    const m=module.start(module.defaultKit())
    module.step(m,dt,{})
    assert.equal(m.t,dt)
    continue
  }
  for(const team of [0,1]){
    const m=module.create({team,role:1,aa:map.vehicles,level:1,random:()=>.45})
    const a=m.me
    assert.equal(a.team,team)
    assert.equal(m.units.length,64)
    assert(m.field.spawnSites(team).length)
    assert(m.field.brief(team)&&m.field.teamLabel(team))
    module.step(m,dt,{})
    kill(m,a)
    const site=available(m,team)[0]
    assert(canDeploy(m,site))
    assert(!redeploy(m,site,0,false))
    m.t=a.dead
    assert(redeploy(m,site,0,false))
    assert.equal(a.hp,100)
    assert(!redeploy(m,site,0,false))
  }
}

// A tiny fourth field exercises the contracts without a new menu entry.
const x=bandWidth*3,site={id:'D',name:'Test',x,y:20,r:5}
const floor=(x,y)=>y>0?7:4
registerLandscape(x,{floor})
assert.throws(()=>registerLandscape(x,{floor:()=>0}))
assert.equal(ground(x,1),7)
assert.equal(ground(x,-1),4)
const m=match(0,0,false,1,()=>.3,{size:4,sites:[site],tickets:12})
const p=m.flags[0],a=m.me
assert.equal(p.owner,null,'D must not inherit an island garrison')
assert.deepEqual(available(m,0),[])
assert.equal(m.units.length,8)
m.field={view:{x,y:20,halfWidth:12,halfLength:20}}
assert.deepEqual(constrain(m,{x:x+20,y:-7}),{x:x+12,y:0})
const events=[]
const policy={capture:1,cap:3,loss:(m,i,n)=>n*60,winner:m=>m.tickets[1]<=0?0:null,
  changed:(m,p)=>events.push(p.owner),ended:m=>events.push('won')}
spawn(m,a,p)
conquest(m,1,policy)
assert.equal(a.score,200)
assert.deepEqual(available(m,0),[p])
assert.deepEqual(m.tickets,[12,11])
spawn(m,m.units[4],p)
conquest(m,1,policy)
assert.equal(p.bar,-1,'equal teams contest the point')
assert(!canDeploy(m,p))
conquest(m,10,policy)
assert.deepEqual(events,[0,'won'])
roundStep(m,dt,{},null)
assert.equal(m.t,0,'a finished match stays frozen')

for(const name of ['game','hud','round','rules','combat','conquest','deployment','operations','bots','rescue']){
  const source=readFileSync(new URL('./src/global/'+name+'.js',import.meta.url),'utf8')
  assert.doesNotMatch(source,/\bm\.metro\b|from ['"]\.\/metro[.-]/,name+' couples shared logic to a map')
}
console.log('Global engine · lazy catalog, both deployments, training, fourth field, tickets and isolation passed')
