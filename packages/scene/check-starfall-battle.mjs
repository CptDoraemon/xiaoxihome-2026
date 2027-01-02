// Node regression for real damage, replay transitions and rendered details.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {create} from './src/global/starfall.js'
import {recorder} from './src/global/replay.js'
import {impactMesh,ejecta} from './src/global/impact-field.js'
import {trajectory,shellTrace,gunTube,smokeScreen} from './src/global/field-artillery.js'
import {structuralDamage} from './src/global/structural-damage.js'
import {waveform} from './src/global/soundscape.js'
import {feedback} from './src/global/feedback.js'

const T=await import(pathToFileURL(process.argv[2]).href)
const m=create(),f=m.field,record=recorder(m)
const scene=new T.Scene(),mat=new T.MeshLambertMaterial({vertexColors:true})
const mesh=impactMesh(T,scene,{material:mat,uv:[.25,.25,.5,.5]}),geometry=scene.children[0].geometry
const initial=f.scars,props=f.props
const slots=structuralDamage(T),groups=new Map(),fixed={}
const base=new T.BoxGeometry(),batch=new T.InstancedMesh(base,mat,5000)
for(const key of ['box','tube','oval','cone','shade','glow','streak','rock','tuft','fabric'])fixed[key]=(x,y,z)=>{
  if(!fixed.structure)return
  const {id,stage}=fixed.structure
  assert(props[id])
  const i=groups.size
  groups.set(i,{id,stage,z})
  batch.setMatrixAt(i,new T.Matrix4().makeTranslation(x,z,-y))
  slots.register(fixed.structure,batch,i)
}
f.terrain.build(fixed)
for(const i of props.keys()){
  const stages=[...groups.values()].filter(part=>part.id===i).map(part=>part.stage)
  assert(stages.includes(0)&&stages.includes(1),'missing prop stage '+i)
}
function check(state){
  slots.draw({},state,false)
  for(const [i,{id,stage,z}] of groups){
    const h=batch.instanceMatrix.array[16*i+13]
    assert.equal(h,state.field.props[id].stage===stage?Math.fround(z):-200)
  }
  mesh.update(state)
}
record.record()
check(m)
assert(!scene.children[0].visible)
m.t=.2
const hit={...f.point(-12,-62.2),z:4.21}
f.barrageImpact(hit,0)
assert.equal(f.scars.length,1)
assert.equal(f.scars[0].kind,'soil')
assert(props[0].stage===1)
assert.equal(initial.length,0)
m.me.hp=0
record.record()
const before=record.sample(0).match
check(before)
assert(!before.field.props[0].stage&&!before.field.scars.length)
const after=record.sample(.2).match
check(after)
assert.equal(after.field.props[0].stage,1)
assert.equal(after.field.scars.length,1)
assert(geometry.drawRange.count>0)
const ver=geometry.attributes.position.version
mesh.update(after)
assert.equal(geometry.attributes.position.version,ver)
const pending=after.field.scars
for(let i=0;i<60;i++){
  const q={...f.point(-12+i*.28,9),z:4.2}
  m.t+=1
  f.barrageImpact(q,1)
  check(m)
}
assert.equal(f.scars.length,48)
assert.equal(pending.length,1)
assert(geometry.drawRange.count<=geometry.attributes.position.count)
assert(geometry.attributes.position.array.every(Number.isFinite))
assert(geometry.attributes.uv.array.slice(0,geometry.drawRange.count*2).every(v=>v>=.25&&v<=.5))
const shell={...f.point(0,70),z:4.15}
f.barrageImpact(shell,1)
assert.equal(f.scars.at(-1).radius,0,'no mark across a broken bridge')
const parts={},sent=[]
for(const name of ['box','tube','puff','glow'])parts[name]=(...args)=>{
  assert(args.every(Number.isFinite))
  sent.push({name,args})
}
ejecta(parts,m,null,null,false)
assert(sent.some(p=>p.name==='box'))
const fresh=create()
check(fresh)
assert(!scene.children[0].visible)
assert(fresh.field.props.every(o=>!o.stage))
for(const gun of m.flags[0].guns){
  const q={...f.point(16,49),z:4.2,at:4}
  q.muzzle=trajectory(gun,q)
  assert(Math.abs(Math.hypot(gun.x-q.muzzle.x,gun.y-q.muzzle.y,gun.z-q.muzzle.z)-gun.length)<.001)
  for(const t of [0,.11,.42,2,4])gunTube(parts,gun,{targets:[q]},t,false)
  sent.length=0
  shellTrace(parts,q,gun,0)
  assert.deepEqual(sent[0].args.slice(0,3),[q.muzzle.x,q.muzzle.y,q.muzzle.z])
  sent.length=0
  shellTrace(parts,q,gun,4)
  const [x,y,z]=sent[0].args
  assert(Math.hypot(x-q.x,y-q.y,z-q.z)<1e-8,'shell lands on target')
}
smokeScreen(parts,{x:0,y:0,z:1,r:7,end:12},3,false)
assert.equal(sent.filter(p=>p.name==='puff').length,16)
m.fx=feedback()
for(const [x,y,kind] of [[1,2,'turfStep'],[0,70,'plankStep'],[25,118,'stair'],[0,232,'tile']]){
  f.footstep(m,{...f.point(x,y),z:0,human:true})
  assert.equal(m.fx.sounds.at(-1).kind,kind)
}
for(const name of ['shellFall','plankStep','turfStep']){
  const data=waveform(name)
  assert(data.every(Number.isFinite)&&data.some(v=>Math.abs(v)>.01))
}
assert(f.roomMix({...f.point(25,120),z:1.65}).tail>f.roomMix({...f.point(0,56),z:5.6}).tail)
const camera=f.finale.camera
assert(camera(0).z<camera(.5).z&&camera(.5).z<camera(1).z)
mesh.dispose();base.dispose();batch.dispose();mat.dispose()
assert.equal(scene.children.length,0)
console.log('Starfall battle ·',props.length,'props, 48 scars, live/replay/reset, debris, guns, smoke, footsteps, room mix and flyout passed')
