import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {maps} from './src/global/maps.js'
import {mapSelect} from './src/global/map-select.js'
import {available,canDeploy,kill,match,redeploy,spawn} from './src/global/rules.js'
import {registerLandscape,bandWidth,landscapeAt} from './src/global/landscapes.js'
import {addVehicle,drive,pendingPad,resetVehicle} from './src/global/vehicles.js'
import {rules} from './src/global/config.js'
import {factionChoices} from './src/global/factions.js'
import {ground} from './src/global/elevation.js'
import {conquest} from './src/global/conquest.js'
import {roundStep} from './src/global/round.js'
import {constrain} from './src/global/operations.js'

const dt=1/60
assert.deepEqual([rules.deploy,rules.down,rules.respawn],[15,15,5])
for(const value of [0,.49999,.5,.99999]){
  let draws=0
  const choices=factionChoices(()=>{draws++;return value})
  const expected=value<.5?0:1
  assert.deepEqual(choices,[expected,0,1])
  assert.deepEqual([0,1,2,0].map(i=>choices[i]),[expected,0,1,expected])
  assert.equal(draws,1)
}

// Follow re-exports and side-effect imports too. Dynamic catalog entries
// must not initialize a landscape until the corresponding choice is made.
const exclusive=/^(?:wake-|lemon-|metro[.-]|training[.-]|(?:simulation|airfield|carrier-cabin|crossings|flightline|island|outposts|residue|shoreline|undergrowth|sorties|flight-course|flight-review)\.js$)/
const visited=new Set()
function checkShared(file){
  if(visited.has(file))return
  visited.add(file)
  const source=readFileSync(new URL('./src/global/'+file,import.meta.url),'utf8')
  assert.doesNotMatch(source,/\b(?:match|m)\.(?:metro|lemon|range)\b/,file+' depends on a map alias')
  for(const [,dep] of source.matchAll(/\b(?:from|import)\s*['"]\.\/([\w-]+\.js)['"]/g)){
    assert.doesNotMatch(dep,exclusive,file+' imports '+dep+' statically')
    checkShared(dep)
  }
}
for(const file of ['game.js','round.js','conquest.js','deployment.js','town-conquest.js','bot-cover.js','bot-support.js'])checkShared(file)
assert(visited.has('world.js')&&visited.has('terrain.js')&&visited.has('bots.js'))
const origins={metro:-bandWidth,range:bandWidth,'lemon-bay':2*bandWidth,wake:0}
for(const x of Object.values(origins))assert.equal(landscapeAt(x),undefined)
for(const [id,x] of Object.entries(origins)){
  if(id!=='wake')assert.equal(landscapeAt(0),undefined)
  const module=await maps.find(map=>map.id===id).load()
  assert(landscapeAt(x))
  if(id==='metro')assert.equal(landscapeAt(bandWidth),undefined)
  if(id==='range'){
    const mode=module.practiceMode
    const m=mode.start(mode.defaultKit())
    assert(!mode.hasBriefing(m))
    assert.equal(mode.state(m),null)
    assert(m.field.terrain&&m.field.plan)
    module.step(m,dt,{})
    assert.equal(landscapeAt(0),undefined)
  }
}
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
    if(m.rush)m.t=m.rush.until
    module.step(m,dt,{})
    const bot=m.units.find(b=>!b.human&&b.team===team)
    kill(m,a)
    kill(m,bot)
    // Rush rounds the common delay up to its next team wave.
    if(m.rush)assert(a.dead>=m.t+rules.respawn)
    else assert.equal(a.dead,m.t+rules.respawn)
    assert.equal(bot.dead,a.dead)
    const site=available(m,team)[0]
    // Vehicle-only deployments must request the vacant crew position.
    const seat=m.field.previousSeat?.()
    assert(canDeploy(m,site))
    assert(!redeploy(m,site,0,false,seat))
    m.t=a.dead-1.5*dt
    module.step(m,dt,{})
    assert(bot.dead&&!bot.hp)
    assert(!redeploy(m,site,0,false,seat))
    module.step(m,dt,{})
    assert(!bot.dead&&bot.hp)
    assert(redeploy(m,site,0,false,seat))
    assert.equal(a.hp,100)
    assert(!redeploy(m,site,0,false,seat))
  }
}

// Use an unoccupied band outside the live catalog, including Steel Tide.
const x=bandWidth*(maps.length+1),site={id:'D',name:'Test',x,y:20,r:5}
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

// A base named D is just another base. The map supplies the pad direction,
// faction policy and service area independently of its position in flags.
const pad={...site,owner:0}
const jet=addVehicle(m,pad,'jet',5,3,{yaw:.73,teamLock:0})
assert.equal(jet.yaw,.73)
jet.yaw=1.2
resetVehicle(jet)
assert.equal(jet.yaw,.73)
jet.ammo.AAM=0
drive(m,jet,{},dt)
assert.equal(jet.ammo.AAM,0)
m.field.airService=(match,v,team)=>match===m&&v.base===pad&&team===0
drive(m,jet,{},dt)
assert.equal(jet.ammo.AAM,4)
jet.hp=0
assert(pendingPad(jet))
pad.owner=1
assert(!pendingPad(jet))
console.log('Map boundaries ·',visited.size,'shared modules, independent landscapes, vehicle services and respawn timing passed')
console.log('Global engine · lazy catalog, both deployments, training, test field, tickets and isolation passed')
