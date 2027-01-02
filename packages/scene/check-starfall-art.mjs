// Verify batching and damage transitions without a GPU. Inspect the paint in starfall-review.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {create} from './src/global/starfall.js'

const T=await import(pathToFileURL(process.argv[2]).href)
const state=create(),scene=new T.Scene()
scene.fog=new T.FogExp2()
const context=new Proxy({},{get:(obj,k)=>obj[k]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>context})}
// Exercise the fixed instance batches as well as the separate surface mesh.
// A permanent plank across a bridge gap would survive destruction
// and make the broken span look passable.
const fixed=[],snapshot=state.field.boxes.map(b=>[b.x,b.y,b.z,b.w,b.d,b.h])
const parts={}
for(const key of ['box','tube','cone','oval','glow','streak','puff','shade','rock']){
  parts[key]=(x,y,z,w,d,h,color,yaw=0,pitch=0,roll=0)=>{
    assert([x,y,z,w,d,h,color,yaw,pitch,roll].every(Number.isFinite),key+' invalid instance')
    assert(w>0&&d>0&&h>0,key+' invalid dimensions')
    fixed.push({key,x,y,z,w,d,h})
  }
}
state.field.terrain.build(parts)
assert.deepEqual(state.field.boxes.map(b=>[b.x,b.y,b.z,b.w,b.d,b.h]),snapshot)
const near=(x,y,z,r)=>{
  const q=state.field.point(x,y)
  return fixed.filter(p=>Math.hypot(p.x-q.x,p.y-q.y,p.z-z)<r)
}
assert(near(-159,209,23.2,1).some(p=>p.key==='tube'),'beacon lantern')
assert(near(0,250,17.25,.3).some(p=>p.key==='cone'),'suspended bell')
for(const b of state.field.spans){
  assert(!fixed.some(p=>Math.abs(p.x-b.x)<b.w/2-.5&&Math.abs(p.y-b.y)<b.d/2&&
    Math.abs(p.z-b.top)<.4),'fixed surface inside destructible span '+b.id)
}
const art=state.field.terrain.setup(T,scene,{intensity:1},{intensity:1},false,{sea:{climate:{}}})
const meshes=scene.children.filter(mesh=>mesh.material.map)
assert.equal(meshes.length,1)
const [{geometry,material}]=meshes
for(const mesh of scene.children){
  for(const attr of Object.values(mesh.geometry.attributes))assert.ok(attr.array.every(Number.isFinite))
}
const index=geometry.index,original=index.array.slice()
const update=()=>art.update(null,null,state)
update()
assert.deepEqual(index.array,original)
const affected=state.field.panels.filter((b,i)=>!i||b.kind==='timberSpan')
assert.equal(affected.length,5)
for(const b of affected){
  b.hits=1
  update()
  assert.equal(index.array.filter((v,i)=>v!==original[i]).length,b.kind==='timberSpan'?12:6)
  const version=index.version
  b.gone=true
  update()
  assert.equal(index.version,version)
  b.hits=0
  b.gone=false
  update()
  assert.deepEqual(index.array,original)
}
for(const [b,count] of [[state.field.passage.plug,12],[state.field.panels.find(p=>p.kind==='drawbridge'),6]]){
  b.gone=true
  update()
  assert.equal(index.array.filter((v,i)=>v!==original[i]).length,count)
  b.gone=false
  update()
  assert.deepEqual(index.array,original)
}
// Replays carry the passage separately from field.panels. Verify both the
// emblems and timber courses follow that snapshot, even after a live reset.
const plug=state.field.passage.plug
const replay={...state,field:{panels:state.field.panels},passage:{open:true,seals:0}}
const courses=(m,x,y)=>{
  let count=0
  const parts=new Proxy({box:(u,v)=>{if(v===plug.y&&Math.abs(u-plug.x)<3)count++}},
    {get:(o,k)=>o[k]??(()=>{})})
  state.field.terrain.draw(parts,m,{position:{x,z:-y}},null,null,0)
  return count
}
art.update(null,null,replay)
assert.equal(index.array.filter((v,i)=>v!==original[i]).length,12)
assert.equal(courses(replay,plug.x,state.field.point(25,120).y),0)
replay.passage={open:false,seals:1}
art.update(null,null,replay)
assert.deepEqual(index.array,original)
assert.equal(courses(replay,plug.x,state.field.point(25,120).y),40)
assert.equal(courses(replay,plug.x,state.field.point(25,132).y),40)
assert.equal(courses(state,state.field.point(8,289).x,state.field.point(8,289).y),0)
let disposed=0
for(const obj of [material.map,material,geometry])obj.addEventListener('dispose',()=>disposed++)
art.dispose()
assert.equal(disposed,3)
assert.equal(scene.children.length,0)
console.log('Starfall surfaces:',original.length/6,'panels, one mesh, gate, five bridges, tunnel replay and disposal passed')
