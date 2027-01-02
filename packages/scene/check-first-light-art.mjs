import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {create} from './src/global/first-light.js'
import {stations} from './src/global/first-light-hull.js'
import {world} from './src/global/world.js'
import {feedback} from './src/global/feedback.js'

const T=await import(pathToFileURL(process.argv[2]).href)
assert.equal(T.REVISION,'160')
const m=create()
const {terrain,view,ladders}=m.field
assert.equal(ladders.length,12)
for(const p of [...m.field.lifts,...m.field.battery.sites]){
  assert(Math.abs(p.pad.x-view.x)<37)
  assert(p.pad.y>-166&&p.pad.y<-63)
}
assert(stations.at(-1)[4]<2)
assert(stations.at(-1)[0]-stations[0][0]>330)
assert(stations.some(([,left,right])=>left<-50&&right<42))
for(const [i,[y,l,r,h,w]] of stations.entries()){
  assert(l<0&&r>0&&h>w&&h<=Math.min(-l,r))
  if(i)assert(y>stations[i-1][0])
  if(y<=-63)assert(l===-37&&r===37)
}
const scene=new T.Scene()
let releases=0,parts=0,jets=0
const record=new Proxy({},{get:(obj,k)=>obj[k]??((...v)=>{
  assert(v.every(Number.isFinite),k+' invalid transform')
  assert(v.slice(3,6).every(x=>x>0),k+' invalid scale')
  if(k==='wing')jets++
  parts++
})})
for(let i=0;i<3;i++){
  const env=terrain.setup(T,scene,null,null,null,{fixed:builder=>builder(record)})
  const [deck,rooms]=scene.children
  const body=deck.children[0]
  for(const attr of Object.values(body.geometry.attributes))assert(attr.array.every(Number.isFinite))
  for(const resource of [body.geometry,body.material])resource.addEventListener('dispose',()=>releases++)
  terrain.build(record)
  for(const owner of [1,0,1]){
    // Replay uses flag snapshots without the live Rush state.
    const snapshot={t:4,field:{panels:m.field.panels},flags:m.flags.map((p,j)=>j?p:{...p,owner}),vehicles:m.vehicles}
    env.update({position:{z:30,y:28}},null,snapshot)
    assert(deck.visible)
    assert(rooms.visible)
    env.update({position:{z:120,y:19}},null,snapshot)
    assert(!rooms.visible&&deck.visible)
    terrain.draw(record,snapshot,null,null,null,4)
    if(owner===0){snapshot.flags[0].securedAt=3.5;terrain.draw(record,snapshot,null,null,null,4)}
  }
  env.dispose()
  assert.equal(scene.children.length,0)
}
assert.equal(releases,6)
assert.equal(jets,3*24)
// Exercise the real atlas geometry even in Node. Rendering tests also check
// the labels against the doors from both sides in the browser.
{
  const previous=globalThis.document,labels=new Set()
  const brush=new Proxy({},{get:(_,name)=>name==='fillText'?text=>labels.add(text):
    name==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}})
  globalThis.document={createElement:()=>({getContext:()=>brush})}
  try{
    const env=terrain.setup(T,scene,null,null,null,{fixed:()=>{}})
    const sheets=scene.children[0].children.filter(o=>o.material?.map?.isCanvasTexture)
    assert.equal(sheets.length,3)
    for(const name of ['A1','A2','B1','B2','C1','C2','D1','D2','SHAFT  /  RPM','FIRE  MAIN','BAY   03'])
      assert(labels.has(name),name)
    const sheet=sheets.find(o=>o.material.isMeshLambertMaterial)
    assert(sheet)
    const {geometry,material}=sheet
    for(const name of ['BRIDGE','INBOARD','OUTBOARD','SEALED'])assert(!labels.has(name))
    assert(labels.has('DECK LIFT')&&labels.has('SAM'))
    assert(geometry.attributes.position.array.every(Number.isFinite))
    const indices=geometry.index,states=[]
    for(const stage of [0,1,2,3,4,0]){
      const flags=m.flags.map((p,i)=>({...p,owner:i<stage?0:1}))
      const update=()=>env.update({position:{z:30,y:28}},null,{flags})
      update()
      const version=indices.version
      update()
      assert.equal(indices.version,version,'unchanged signage uploaded twice')
      states.push(indices.array.join())
    }
    assert.equal(new Set(states).size,5)
    assert.equal(states[0],states.at(-1))
    const outfit=sheets.find(o=>o.material.isMeshBasicMaterial&&o.geometry.index.count>300)
    assert(outfit)
    const drawState=()=>{
      env.update({position:{x:view.x,z:-40,y:11}},null,m)
      return outfit.geometry.index.array.join()
    }
    const lamp=m.field.panels.find(o=>o.kind==='lamp'&&o.y===40)
    const lit=drawState()
    lamp.gone=true
    assert.notEqual(drawState(),lit)
    lamp.gone=false
    assert.equal(drawState(),lit)
    const bus=m.flags[3].targets[0]
    bus.destroyed=true
    assert.notEqual(drawState(),lit)
    bus.destroyed=false
    assert.equal(drawState(),lit)
    let released=0
    for(const o of [geometry,material,material.map])o.addEventListener('dispose',()=>released++)
    env.dispose()
    assert.equal(released,3)
    assert.equal(scene.children.length,0)
  }finally{
    if(previous)globalThis.document=previous
    else delete globalThis.document
  }
}
console.log('One carrier sign atlas, forward sectors, rewind and resource disposal passed')
for(const t of [0,1,3,5,7,8,9,14.9]){
  m.t=t
  m.field.insert()
  const camera=m.field.openingCamera(false)
  for(const k of ['x','y','z','yaw','pitch','fov'])assert(Number.isFinite(camera[k]))
  assert(camera.z>16)
}
assert.equal(m.field.openingCamera(false,83).fov,83)
assert.equal(m.field.openingCamera(true).fov,65)
// The renderer primes a shot before the first formation view. The live
// simulation, audio, traces and random stream must not see that shot.
for(const team of [0,1]){
  let randomCalls=0,passes=0
  const game=create({team,random:()=>{randomCalls++;return .35}})
  game.fx=feedback()
  game.traces=[]
  const renderer={domElement:{width:1280,height:720},renderLists:{dispose(){}},
    render(scene){
      scene.updateMatrixWorld()
      passes++
    }}
  const arena=world({T,renderer,antialias:false},game.field.terrain)
  const state=()=>[game.t,randomCalls,game.me.fired,game.me.x,game.me.y,game.me.z,
    game.me.ammo.map(w=>w.left),game.shots.length,game.traces.length,game.fx.sounds.length,
    game.fx.events.length,game.units.map(a=>a.hp)]
  const before=state()
  for(let i=0;i<2;i++)arena.draw(game,false,false,1/60,game.field.openingCamera(false))
  assert.equal(passes,3)
  assert.deepEqual(state(),before)
  arena.dispose()
}
console.log('Both teams: one discarded pass, no live shot, movement or RNG consumption')
console.log('Carrier exterior, 24 parked fighters, 12 ladders, intro, continuous decks, replay and three disposal cycles passed.',parts,'part checks')
