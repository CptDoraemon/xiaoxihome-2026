// Use the local Three r160 module as in check-global-art. Pixel appearance
// and shader compilation are reviewed in steel-review.html and check-intel.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {terrain} from './src/global/steel-art.js'
import {layout,X,floor} from './src/global/steel-layout.js'
import {bales} from './src/global/steel-harvest.js'
const T=await import(pathToFileURL(process.argv[2]))
const original=structuredClone(layout.boxes)
const ctx=new Proxy({},{get:()=>()=>{}})
globalThis.document={createElement(tag){
  assert.equal(tag,'canvas')
  return {getContext:()=>ctx}
}}
let instances=0
const fixed=new Proxy({},{get:()=> (...values)=>{
  assert.ok(values.every(Number.isFinite))
  assert.ok(values.slice(3,6).every(v=>v>0))
  instances++
}})
terrain.build(fixed)
assert.ok(instances>1000)
function sails(time){
  const parts=[]
  terrain.draw({box:(...v)=>parts.push(v)},null,null,null,()=>true,time)
  assert.ok(parts.length>50&&parts.flat().every(Number.isFinite))
  return parts
}
assert.notDeepEqual(sails(0),sails(3))
assert.deepEqual(sails(0),sails(0))
const scene=new T.Scene()
scene.fog=new T.FogExp2()
for(let i=0;i<5;i++){
  const env=terrain.setup(T,scene,new T.HemisphereLight(),new T.DirectionalLight(),null,{sea:{}})
  const assets=new Set()
  for(const mesh of scene.children){
    for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
    if(mesh.geometry.attributes.stamp){
      const v={x:X+30,y:10,z:0,yaw:0,travel:0,hp:100,type:'tank'}
      const m={vehicles:[v],t:0},camera={position:{x:v.x,z:-v.y}}
      const drive=()=>env.update(camera,null,m)
      drive();v.y+=1;v.travel++;drive()
      assert.equal(mesh.geometry.drawRange.count,12)
      v.z=8;v.y++;drive();v.z=0;drive()
      assert.equal(mesh.geometry.drawRange.count,12)
      for(let k=0;k<1100;k++){v.y+=k%2?1:-1;v.travel++;m.t+=.05;drive()}
      assert.equal(mesh.geometry.drawRange.count,2048*6)
      assert(mesh.geometry.attributes.position.data.array.every(Number.isFinite))
      m.t=0;drive();assert.equal(mesh.geometry.drawRange.count,0)
      assets.add(mesh.geometry);assets.add(mesh.material)
      continue
    }
    if(mesh.isInstancedMesh){
      assert.equal(mesh.count,bales.length)
      assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
      assets.add(mesh)
    }else{
      const pos=mesh.geometry.attributes.position
      for(let k=0;k<pos.count;k++){
        const x=pos.getX(k),y=-pos.getZ(k)
        assert.ok(Math.abs(pos.getY(k)+.04-floor(X+x,y))<.00001)
      }
    }
    assets.add(mesh.geometry);assets.add(mesh.material);assets.add(mesh.material.map)
  }
  assert.equal(assets.size,9)
  for(const a of assets)a.addEventListener('dispose',()=>assert.ok(assets.delete(a)))
  env.dispose()
  assert.equal(assets.size,0)
  assert.equal(scene.children.length,0)
}
assert.deepEqual(layout.boxes,original)
console.log('Steel Tide art ·',instances,'static parts,',bales.length,'instanced bales, moving sails and 5 release cycles passed')
