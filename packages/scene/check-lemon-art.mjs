// Run with the same Three module path as check-global-art.mjs. Browser
// checks cover the canvas textures, sky shader and actual WebGL disposal.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {terrain} from './src/global/lemon-art.js'
import {stairway} from './src/global/lemon-stone.js'
import {floor,parcels} from './src/global/lemon-layout.js'
import {summit} from './src/global/lemon-data.js'

const T=await import(pathToFileURL(process.argv[2]))
const survey=structuredClone(parcels)
let count=0,last={...summit,z:floor(summit.x,summit.y)}
stairway((x,y,h)=>{
  assert.equal(h,floor(x,y))
  assert(Math.hypot(x-last.x,y-last.y)<.59)
  assert(h<=last.z&&h>last.z-.24)
  last={x,y,z:h}
  count++
})
assert.equal(count,78)

const scene=new T.Scene(),sky=new T.HemisphereLight(),sun=new T.DirectionalLight()
scene.fog=new T.FogExp2()
let previous
for(let i=0;i<3;i++){
  const sea={time:{value:0},tile:new T.Texture()}
  const env=terrain.setup(T,scene,sky,sun,{matches:false},{day:null,sea})
  const resources=new Set(),points=[]
  let stream,sails
  scene.traverse(o=>{
    if(!o.isMesh)return
    if(o.name==='Lemon Bay sails')sails=o
    const g=o.geometry,mat=o.material
    resources.add(g);resources.add(mat)
    if(mat.map){
      resources.add(mat.map)
      if(mat.map.isDataTexture)stream=mat.map
    }
    for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite))
    const n=g.attributes.position.count
    if(g.index)assert(g.index.array.every(j=>j<n))
    g.computeBoundingSphere()
    assert(Number.isFinite(g.boundingSphere.radius)&&g.boundingSphere.radius>0)
    points.push(n)
  })
  assert(points.length>0&&stream&&sails)
  if(previous)assert.deepEqual(points,previous)
  previous=points
  const disposed=new Set()
  for(const resource of resources)resource.addEventListener('dispose',()=>{
    assert(!disposed.has(resource),'duplicate disposal')
    disposed.add(resource)
  })
  env.update()
  const still=stream.offset.y,angle=sails.rotation.z
  sea.time.value=.18;env.update()
  assert.notEqual(stream.offset.y,still)
  assert.notEqual(sails.rotation.z,angle)
  sea.time.value=0;env.update()
  assert.equal(stream.offset.y,still)
  assert.equal(sails.rotation.z,angle)
  env.dispose()
  assert.equal(disposed.size,resources.size)
  assert.equal(scene.children.length,0)
  sea.tile.dispose()
}
assert.deepEqual(parcels,survey)
console.log('Lemon Bay · 78 treads, finite meshes, water clock, unchanged parcels and three teardown cycles passed')
