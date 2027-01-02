// Use the local Three r160 module as in check-global-art. Pixel appearance
// and shader compilation are reviewed in steel-review.html and check-intel.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {create} from './src/global/steel-tide.js'
import {drive as moveHull} from './src/global/vehicles.js'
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
const tower=layout.boxes.find(b=>b.kind==='signal'),shell=[]
const fixed=new Proxy({},{get:()=> (...values)=>{
  assert.ok(values.every(Number.isFinite))
  assert.ok(values.slice(3,6).every(v=>v>0))
  if(Math.abs(values[0]-tower.x)<9&&Math.abs(values[1]-tower.y)<9&&values.length===7)shell.push(values)
  instances++
}})
terrain.build(fixed)
assert.ok(instances>1000)
// No second facade or solid wall behind the stairwell and lookout windows.
for(const [height,color,count] of [[6,0x476275,2],[tower.h,0x91acb8,32]]){
  const panes=shell.filter(b=>b[6]===color&&b[2]===tower.z+height)
  assert.equal(panes.length,count)
  for(const p of panes)for(const b of shell){
    if(p===b)continue
    assert([0,1,2].some(i=>Math.abs(p[i]-b[i])+1e-6>=(p[i+3]+b[i+3])/2),'intersecting tower window')
  }
}
function sails(time){
  const parts=[]
  terrain.draw({box:(...v)=>parts.push(v)},null,null,null,()=>true,time)
  assert.ok(parts.length>50&&parts.flat().every(Number.isFinite))
  return parts
}
assert.notDeepEqual(sails(0),sails(3))
assert.deepEqual(sails(0),sails(0))
const bridge=layout.boxes.find(b=>b.kind==='bridge')
function wind(t){
  const parts=[]
  const emit=(...args)=>parts.push(args)
  const b={...bridge,gone:true,brokenAt:2,fireOffset:{x:6.7,y:15}}
  const m={field:{floor,structures:layout.boxes.filter(o=>o.breakable).map(o=>o===bridge?b:o)}}
  terrain.draw({box:emit,puff:emit,glow:emit},m,{position:{x:X-22,y:8,z:9}},null,()=>false,t)
  assert(parts.flat().every(Number.isFinite))
  return parts
}
assert.equal(wind(0).length,0)
assert(wind(6).length>wind(52).length)
assert.deepEqual(wind(6),wind(6))
const scene=new T.Scene()
scene.fog=new T.FogExp2()
for(let i=0;i<5;i++){
  const env=terrain.setup(T,scene,new T.HemisphereLight(),new T.DirectionalLight(),null,{sea:{}})
  if(!i)for(const [dx,y,yaw,time] of [[-977,0,Math.PI/2,6],[-387,390,.26,12],[-94,0,Math.PI/2,12],[0,-137,0,23],[-168,-488,Math.PI/2,16]]){
    const m=create(),v=m.me.v
    Object.assign(v,{x:X+dx,y,yaw})
    let last=env.tankSurface(v)(v.x,v.y),peak=v.z
    for(let tick=0;tick<60*time;tick++){
      m.t+=1/60
      moveHull(m,v,{f:.84,r:dx===-977?.12*Math.sin(m.t*2):0},1/60)
      const h=env.tankSurface(v)(v.x,v.y)
      assert(Math.abs(last-h)<.1,`jump at ${dx} ${tick}: ${last} to ${h}`)
      last=h;peak=Math.max(peak,v.z)
    }
    assert(Math.hypot(v.x-X-dx,v.y-y)>30)
    if(!dx)assert(peak===8.5&&v.y>124,`grade ended at ${v.y}, peak ${peak}`)
    if(dx===-94)assert(peak===0&&v.x>X+8)
  }
  const assets=new Set()
  for(const mesh of scene.children){
    for(const a of Object.values(mesh.geometry.attributes))assert.ok(a.array.every(Number.isFinite))
    if(mesh.name==='hull-contact'){
      const v={x:X,y:64,z:5,hp:100,type:'tank',yaw:0,travel:0}
      const m={vehicles:[v],t:1},camera={position:{x:X,z:-64}}
      env.update(camera,null,m)
      const a=mesh.geometry.attributes.position
      assert(mesh.geometry.drawRange.count>0)
      for(let i=0;i<117;i++)assert(Math.abs(a.getY(i)-env.tankSurface(v)(a.getX(i),-a.getZ(i))-.028)<.001)
      v.deckFall={};env.update(camera,null,m)
      assert.equal(mesh.geometry.drawRange.count,0)
      assets.add(mesh.geometry);assets.add(mesh.material)
      continue
    }
    if(mesh.name==='blast-scars'){
      const hit={kind:'blast',time:1,x:X+20,y:0,z:4,r:7}
      const m={vehicles:[],t:1,fx:{events:[hit,{...hit,z:22},{...hit,sea:true},{...hit,compact:true}]}}
      const draw=()=>env.update(null,null,m)
      draw()
      const size=mesh.geometry.drawRange.count
      assert(size>0)
      draw();assert.equal(mesh.geometry.drawRange.count,size)
      for(let k=0;k<80;k++){m.fx.events=[{...hit,y:k}];draw()}
      assert.equal(mesh.geometry.drawRange.count,72*size)
      assert(mesh.geometry.attributes.position.data.array.every(Number.isFinite))
      m.fx.events=[];m.t=0;draw();assert.equal(mesh.geometry.drawRange.count,0)
      assets.add(mesh.geometry);assets.add(mesh.material)
      continue
    }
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
    if(mesh.name==='canopy'){
      assert(mesh.count>0&&mesh.instanceMatrix.array.every(Number.isFinite))
      assert(mesh.instanceColor.array.every(Number.isFinite))
      assets.add(mesh);assets.add(mesh.geometry);assets.add(mesh.material)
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
  const groups=scene.children.filter(o=>o.name==='canopy')
  assert(groups.reduce((n,o)=>n+o.count,0)>650)
  if(!i){
    const edges=new Map(),p=groups[0].geometry.attributes.position
    const vertex=k=>[p.getX(k),p.getY(k),p.getZ(k)].map(x=>Math.round(x*1e5)).join(',')
    for(let k=0;k<p.count;k++){
      const key=[vertex(k),vertex(k%3===2?k-2:k+1)].sort().join('/')
      edges.set(key,(edges.get(key)||0)+1)
    }
    assert([...edges.values()].every(n=>n===2),'crown must have a closed surface')
  }
  assert.equal(assets.size,15+groups.length)
  for(const a of assets)a.addEventListener('dispose',()=>assert.ok(assets.delete(a)))
  env.dispose()
  assert.equal(assets.size,0)
  assert.equal(scene.children.length,0)
}
assert.deepEqual(layout.boxes,original)
console.log('Steel Tide art ·',instances,'static parts,',bales.length,'instanced bales, moving sails and 5 release cycles passed')
