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
    env.update({position:{x:view.x+20,z:37,y:27.6}},null,snapshot)
    assert(!rooms.visible&&deck.visible)
    env.update({position:{x:view.x+17,z:-26,y:17.6}},null,snapshot)
    assert(rooms.visible&&deck.visible)
    env.update({position:{z:120,y:19}},null,snapshot)
    assert(!rooms.visible&&deck.visible)
    terrain.draw(record,snapshot,null,null,null,4)
    if(owner===0){snapshot.flags[0].securedAt=3.5;terrain.draw(record,snapshot,null,null,null,4)}
  }
  // Simulate a rewind with cloned panels. Visibility must never depend
  // on the last state of the live simulation.
  const inventory=rooms.children.filter(o=>o.isGroup)
  assert.equal(inventory.length,6)
  const copy=m.field.panels.map(o=>({...o}))
  const snapshot={t:84,flags:m.flags,field:{panels:copy},vehicles:m.vehicles}
  for(const gone of [false,true,false]){
    for(const b of copy)if(['jet','tractor','hoist'].includes(b.kind))Object.assign(b,{gone,brokenAt:81})
    env.update({position:{x:view.x,z:-33,y:11}},null,snapshot)
    assert(inventory.every(o=>o.visible!==gone))
    terrain.draw(record,snapshot,null,null,null,84)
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
    const unlit=sheets.filter(o=>o.material.isMeshBasicMaterial)
    const [displays,outfit]=unlit.sort((a,b)=>a.geometry.index.count-b.geometry.index.count)
    assert(displays&&outfit)
    for(const label of ['01','02','UP','DN','!!','--'])assert(labels.has(label))
    const lift=m.field.deckPad
    const readout=()=>{
      env.update({position:{x:view.x+15,z:-25,y:17}},null,m)
      return displays.geometry.index.array.join()
    }
    const off=readout()
    m.flags[0].owner=0
    const before=readout()
    m.flags[1].targets[0].destroyed=true
    assert.notEqual(readout(),before,'dead sector should blank its desks')
    m.flags[1].targets[0].destroyed=false
    assert.equal(readout(),before)
    m.flags[1].owner=0
    const displaysSeen=new Set([off])
    for(const [top,motion,blocked] of [[16,0,false],[12,-1,false],[12,0,true],[9,0,false],[12,1,false]]){
      Object.assign(lift,{top,motion,obstructed:blocked})
      displaysSeen.add(readout())
    }
    assert.equal(displaysSeen.size,6)
    Object.assign(lift,{top:16,motion:0,obstructed:false})
    m.flags[0].owner=m.flags[1].owner=1
    assert.equal(readout(),off)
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
  let randomCalls=0,passes=0,glass
  const game=create({team,random:()=>{randomCalls++;return .35}})
  game.fx=feedback()
  game.traces=[]
  const renderer={domElement:{width:1280,height:720},renderLists:{dispose(){}},
    render(scene){
      scene.updateMatrixWorld()
      glass??=scene.children.find(mesh=>mesh.name==='glazing')
      if(!passes)assert(glass.visible&&glass.count>0)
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
  const {shipSpeed,fleetTravel}=game.field.terrain.skyUniforms
  game.t=240
  for(const v of game.vehicles)v.hp=0
  const idle=game.vehicles.map(v=>[v.x,v.y,v.z,v.yaw])
  for(const winner of [0,1]){
    game.winner=winner
    for(const u of [0,.33,.34,.42,.55,.78,1,0]){
      game.finale=u
      const cam=game.field.finale.camera(u)
      arena.draw(game,false,false,1/60,cam)
      const travel=winner===0?u:0
      assert.equal(shipSpeed.value,1-travel)
      assert(Math.abs(fleetTravel.value-30*travel*travel)<.0001)
      if(!winner&&u>=.34){
        assert.equal(glass.count,3)
        for(let i=0;i<glass.count;i++){
          const pose=new T.Matrix4()
          glass.getMatrixAt(i,pose)
          const glassCentre=new T.Vector3().setFromMatrixPosition(pose).project(arena.camera)
          assert(glassCentre.toArray().every(v=>Math.abs(v)<1),'returning helicopter outside shot')
        }
      }
      assert.deepEqual(game.vehicles.map(v=>[v.x,v.y,v.z,v.yaw]),idle)
      assert(game.vehicles.every(v=>!v.hp))
    }
  }
  arena.dispose()
}
console.log('Both teams: glass prewarm without live shots, three return aircraft in frame and independent escort wakes passed')
console.log('Carrier exterior, 24 parked fighters, 12 ladders, intro, continuous decks, replay and three disposal cycles passed.',parts,'part checks')
