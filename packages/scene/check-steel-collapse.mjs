import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {create} from './src/global/steel-tide.js'
import {X,bridge,layout} from './src/global/steel-layout.js'
import {crewThink} from './src/global/armored-plan.js'
import {drive} from './src/global/vehicles.js'
import {act,effects} from './src/global/combat.js'
import {geometry} from './src/global/geometry.js'
import {recorder} from './src/global/replay.js'

const m=create(),f=m.field,a=m.me,dt=1/60
const pose={x:X-745,y:56,z:0,yaw:Math.PI/2,pitch:.03}
Object.assign(a,pose);Object.assign(a.v,pose)
const barn=f.structures.find(b=>b.x===X-690)
const ray=()=>f.clip(a,barn,10,10)
assert(ray()<1)
for(let i=0;i<2;i++){
  m.t+=5
  act(m,a,{fire:true},dt)
  for(let j=0;j<60;j++){m.t+=dt;effects(m,dt)}
  assert.equal(barn.hits,2+i*2)
  if(!i){
    const cut=barn.skin.cuts[0]
    assert.equal(cut.face,2)
    assert.equal(f.clip(a,barn,cut.h,cut.h),1,'first hit exposes interior')
    assert(f.clip(a,{...barn,x:barn.r+2},cut.h,cut.h)<1,'back wall still blocks')
  }
  assert.equal(ray()===1,!!i)
  assert.equal(f.clear(barn.x,barn.y,3),!!i)
}
const kiln=f.structures.find(o=>o.kind==='kiln')
for(const dy of [-4,4]){
  const p={x:kiln.l,y:kiln.y+dy,z:kiln.z+4,kind:'Cannon'}
  f.blast(p,7)
}
assert.equal(kiln.skin.cuts.length,2)
for(const dy of [-4,0,4]){
  const y=kiln.y+dy,z=kiln.z+4
  assert.equal(f.clip({x:kiln.l-4,y},{x:kiln.x,y},z,z)===1,dy!==0)
}
assert(!f.clear(kiln.x,kiln.y,2))
const span=f.structures[bridge.structure]
const shot=(kind,y,z)=>f.blast({kind,x:X,y,z},7)
const across=(y,z)=>f.clip({x:X-15,y},{x:X+15,y},z,z)
assert.equal(across(0,6),1)
assert(across(19,6)<1&&across(0,12)<1)
shot('Bomb',0,4)
shot('Cannon',0,10.2)
assert(!span.hits)
shot('Cannon',16,11)
assert.equal(span.hits,2)
shot('TOW',-19,5)
shot('Rockets',0,12)
shot('Rockets',0,12)
assert.equal(span.hits,5)
shot('Rockets',0,12)
shot('Rockets',0,12)
assert.equal(span.crackedAt,m.t)
for(let i=0;i<8;i++)shot('Cannon',19,6)
assert.equal(span.hits,22)
assert(!span.gone)
const hull={x:X,y:0,z:8.5}
f.slide(hull)
assert.equal(hull.z,8.5)
shot('Cannon',19,6)
assert(span.gone&&across(0,12)===1&&across(19,6)===1)
assert(f.routeAround({x:X,y:160,z:0},{x:X,y:-150}).x!==X)
f.slide(hull);m.t+=.6;f.slide(hull)
assert(hull.z>0&&hull.z<8.5)
m.t+=1;f.slide(hull)
assert.equal(hull.z,0)
assert(!bridge.gone&&layout.clip({x:X-15,y:19},{x:X+15,y:19},6,6)<1)

for(const s of [-1,1]){
  const v=a.v
  Object.assign(v,{x:X,y:s*64,z:5,speed:0,yaw:s>0?Math.PI:0,goal:m.flags[2]})
  a.human=false
  let input
  for(let i=0;i<60*30;i++){
    if(i%14===0)input=crewThink(m,a)
    m.t+=dt;drive(m,v,input,dt)
    if(Math.abs(v.y)<22)break
  }
  assert(Math.abs(v.y)<22&&!v.z&&Math.abs(v.x-X)>10,'Bot exits damaged ramp and goes around '+s+' '+[v.x-X,v.y,v.z])
}
const g=create(),replay=recorder(g),T=await import(pathToFileURL(process.argv[2]))
const scene=new T.Scene(),tile=new T.DataTexture()
const geo=geometry(T,scene,{tile,time:{value:0}})
geo.fixed(g.field.terrain.build)
function render(match,reduced=false){
  geo.structures({puff(){},box(){}},match,reduced)
  let total=0
  for(const mesh of scene.children){
    const a=mesh.instanceMatrix.array
    for(let i=13;i<a.length;i+=16)total+=a[i]
  }
  assert(Number.isFinite(total))
  return total
}
g.t=10;replay.record()
const intact=render(g)
// Door boards facing the shot must clear the aperture along with its collider.
const demo=create(),door=demo.field.structures[barn.structure]
const view={position:{x:door.l-12,z:-door.y}}
function boards(){
  let count=0
  for(const mesh of scene.children){
    if(mesh.name!=='box')continue
    const a=mesh.instanceMatrix.array
    for(let i=12;i<a.length;i+=16){
      if(Math.abs(a[i]-door.l+.68)<.01&&Math.abs(a[i+2]+door.y)<.68&&a[i+1]>door.z)count++
    }
  }
  return count
}
assert(boards()>0)
demo.field.blast({kind:'Cannon',x:door.l,y:door.y,z:door.z+3.55},7)
render(demo)
assert.equal(boards(),0)
const fragments=[]
demo.field.terrain.draw({box:(...args)=>fragments.push(args)},demo,view,null,b=>b===door,0)
assert(fragments.length>door.skin.boxes.length&&fragments.flat().every(Number.isFinite))
assert.equal(render(g),intact)
g.t=10.5
assert.equal(g.field.structures.length,33)
for(const b of g.field.structures){
  for(let j=0;j<25;j++)g.field.hit(b)
  assert(!b.hits)
  for(let i=0;i<(b.kind==='bridge'?3:1);i++)g.field.blast({...b,kind:'Cannon'},7)
  assert(b.crackedAt&&!b.gone)
}
const damaged=render(g);replay.record()
assert.notEqual(damaged,intact)
g.t=11
for(const b of g.field.structures){
  for(let i=0;i<(b.kind==='bridge'?3:1);i++)g.field.blast({...b,kind:'Bomb'},20)
  assert(b.gone&&g.field.clear(b.x,b.y,2))
}
g.t=11.34;replay.record()
const falling=render(g)
const versions=()=>scene.children.map(o=>o.instanceMatrix.version)
const before=versions()
assert.equal(render(g),falling)
assert.deepEqual(versions(),before,'same phase must not dirty instance buffers')
const reduced=render(g,true)
assert.equal(render(g),falling,'seek back from rubble directly into the fall')
g.t=12.4;g.me.hp=0;replay.record()
const rubble=render(g)
assert.notEqual(falling,rubble)
assert.equal(reduced,rubble)
for(const [time,state] of [[0,intact],[.5,damaged],[1.34,falling],[replay.duration(),rubble],[0,intact]])
  assert.equal(render(replay.sample(time).match),state)
assert.equal(render(create()),intact)
geo.dispose();tile.dispose()
console.log('Steel Tide · live cannon, 33 collapses, bridge clearance, falling hull, replay and round reset passed')
