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
for(const key of ['box','tube','cone','oval','glow','streak','puff','shade','rock','tuft','fabric']){
  parts[key]=(x,y,z,w,d,h,color,yaw=0,pitch=0,roll=0)=>{
    assert([x,y,z,w,d,h,color,yaw,pitch,roll].every(Number.isFinite),key+' invalid instance')
    assert(w>0&&d>0&&h>0,key+' invalid dimensions')
    if(parts.boxGroup==='camp'&&key!=='shade'&&y!==state.field.point(0,-36).y){
      // Project the rotated bounding box onto the north axis. The two
      // lanterns on the deployment revetments are the only exceptions.
      const e=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,-yaw,roll,'YXZ')).elements
      const reach=(Math.abs(w*e[2])+Math.abs(h*e[6])+Math.abs(d*e[10]))/2
      assert(y+reach<state.field.point(0,-56).y,'camp outside playable field')
    }
    if(parts.region==='ridge')assert(key!=='oval'&&key!=='tube','distant grove must use simplified crowns and trunks')
    if(key==='fabric'||key==='tuft')assert(parts.detail>0&&parts.detail<=108,'cull field detail at the north battery')
    fixed.push({key,x,y,z,w,d,h,yaw,pitch,roll})
  }
}
state.field.terrain.build(parts)
assert.deepEqual(state.field.boxes.map(b=>[b.x,b.y,b.z,b.w,b.d,b.h]),snapshot)
const near=(x,y,z,r)=>{
  const q=state.field.point(x,y)
  return fixed.filter(p=>Math.hypot(p.x-q.x,p.y-q.y,p.z-z)<r)
}
assert(state.field.terrain.grass&&near(0,-19,4,12).some(p=>p.key==='tuft'),'grass beside field road')
assert(state.field.terrain.preflight&&state.field.terrain.batches.tuft,'warm grass before leaving the gallery')
assert(near(-46,-64,6.61,.3).some(p=>p.key==='tube'),'siege battery')
assert(near(-12,-62.2,5.25,2.6).some(p=>p.key==='tube'),'limber wheels')
assert(near(9,-24,4.61,1).some(p=>p.key==='fabric'),'field breastworks')
assert(near(0,56,6.8,.48).some(p=>p.key==='streak'),'ravelin lamp')
assert(near(25,101,7.47,2.25).some(p=>p.key==='streak'),'mine entrance lamps')
assert(near(-159,209,23.2,1).some(p=>p.key==='tube'),'beacon lantern')
assert(near(0,250,17.25,.3).some(p=>p.key==='cone'),'suspended bell')
// Check actual rotated trim, independently of the physics ray tests.
const gap=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5))
for(const y of [57,59,61,63]){
  const start=state.field.point(-18,y),end=state.field.point(18,y)
  const eye=new T.Vector3(start.x,5.55,-start.y)
  const ray=new T.Ray(eye,new T.Vector3(1,0,0))
  for(const p of fixed){
    if(p.key!=='box'||Math.abs(p.y-start.y)>Math.hypot(p.w,p.d,p.h)/2)continue
    const model=new T.Matrix4().makeRotationFromEuler(new T.Euler(p.pitch,-p.yaw,p.roll,'YXZ'))
    model.scale(new T.Vector3(p.w,p.h,p.d)).setPosition(p.x,p.z,-p.y)
    const hit=ray.clone().applyMatrix4(model.clone().invert()).intersectBox(gap,new T.Vector3())
    assert(!hit||hit.applyMatrix4(model).x>end.x,'ravelin opening obstructed at '+y+' '+JSON.stringify(p))
  }
}
for(const b of state.field.spans){
  assert(!fixed.some(p=>Math.abs(p.x-b.x)<b.w/2-.5&&Math.abs(p.y-b.y)<b.d/2&&
    Math.abs(p.z-b.top)<.4),'fixed surface inside destructible span '+b.id)
}
const art=state.field.terrain.setup(T,scene,{intensity:1},{intensity:1},false,{sea:{climate:{}}})
const meshes=scene.children.filter(mesh=>mesh.material.map)
assert.equal(new Set(meshes.map(m=>m.material.map)).size,1)
const {geometry,material}=meshes.find(o=>o.geometry.index)
assert(meshes.some(m=>m.name==='blast marks'&&m.material===material))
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
const inspectPlug=(m,x,y)=>{
  const courses=[],debris=[]
  const parts=new Proxy({box:(u,v,z,w,d,h,color)=>{
    if(v===plug.y&&Math.abs(u-plug.x)<3)courses.push([u,w,color])
  },oval:(u,v,z)=>{
    if(Math.abs(v-plug.y)<1.5&&Math.abs(u-plug.x)<3&&z<.3)debris.push(Math.abs(u-plug.x))
  }},
    {get:(o,k)=>o[k]??(()=>{})})
  state.field.terrain.draw(parts,m,{position:{x,z:-y}},null,null,0)
  return {courses,debris}
}
const inside=m=>inspectPlug(m,plug.x,state.field.point(25,120).y)
const originalWall=inside(state)
assert.equal(originalWall.courses.length,40)
assert.deepEqual(originalWall.debris,[])
const broken=inside(replay)
assert.equal(broken.debris.length,16)
assert(broken.debris.every(dx=>dx>1),'keep debris away from players')
art.update(null,null,replay)
assert.equal(index.array.filter((v,i)=>v!==original[i]).length,12)
assert.equal(broken.courses.length,0)
replay.passage={open:false,seals:1}
art.update(null,null,replay)
assert.deepEqual(index.array,original)
const rebuilt=inside(replay)
assert.equal(rebuilt.courses.length,40)
assert.notDeepEqual(rebuilt.courses,originalWall.courses)
assert.deepEqual(rebuilt.debris,[])
assert.deepEqual(inside(state),originalWall)
assert.equal(inspectPlug(replay,plug.x,state.field.point(25,132).y).courses.length,40)
assert.deepEqual(inspectPlug(state,state.field.point(8,289).x,state.field.point(8,289).y),{courses:[],debris:[]})
let disposed=0
for(const obj of [material.map,material,geometry])obj.addEventListener('dispose',()=>disposed++)
art.dispose()
assert.equal(disposed,3)
assert.equal(scene.children.length,0)
console.log('Starfall surfaces:',original.length/6,'panels, one atlas, gate, five bridges, tunnel replay and disposal passed')
