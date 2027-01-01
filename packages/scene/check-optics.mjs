import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {start,step} from './src/global/training.js'
import {feedback} from './src/global/feedback.js'
import {waveform} from './src/global/soundscape.js'
import {casePose,shotEffects,shotFinish} from './src/global/shot-finish.js'
import {flash} from './src/global/flash.js'
import {muzzleLight} from './src/global/muzzle-light.js'
import {boltTimes} from './src/global/reload-motion.js'
import {eyeRadius,ramp} from './src/global/sight-window.js'
import {magnified,zoomLens} from './src/global/optics.js'
import {weaponModel} from './src/global/weapon-model.js'
import {geometry} from './src/global/geometry.js'

const T=await import(pathToFileURL(process.argv[2]).href)
const dt=1/60,scene=new T.Scene(),noise=new T.DataTexture()
const geo=geometry(T,scene,{tile:noise,time:{value:0}})
function session(id){
  const role=id>=12?1:id>=10?3:id>=8?0:id>>1
  const m=start({station:'foot',role,team:id%2,aa:id===13})
  m.me.slot=id>=12?2:Number(id>=8)
  m.fx=feedback()
  m.random=()=>.5
  return m
}
const profiles=new Set()
let draws=0
for(const reduced of [false,true]){
  const camera=new T.PerspectiveCamera(72,16/9,.055,100)
  const model=weaponModel(T,camera,geo,reduced,noise),mount=camera.children[0]
  const shader={...T.ShaderLib.phong,uniforms:{}}
  mount.children.find(mesh=>mesh.isInstancedMesh&&!mesh.material.transparent).material.onBeforeCompile(shader)
  assert.match(shader.fragmentShader,/sightRadius.*discard/)
  for(const aspect of [16/9,9/16])for(let id=0;id<14;id++){
    const m=session(id),a=m.me,w=a.ammo[a.slot],scope=magnified(a)
    const lens=zoomLens(false)
    const mid=lens.update(a,false,true,.095)
    const back=lens.update(a,false,false,.02)
    assert(back.zoom<mid.zoom&&back.fov>mid.fov)
    if(id<12){
      profiles.add(shotFinish(w.name).ports)
      step(m,dt,{fire:true})
      assert(m.fx.heat(w,m.t)>0,w.name)
      assert.equal(m.fx.brass.length,id===6?0:1)
      if(id!==6)assert.equal(m.fx.brass[0].time,a.fired+.016)
    }
    const left=w.left
    camera.aspect=aspect
    let last=0
    for(const zoom of [0,.39,.5,.56,.63,.78,.819,.821,1,.6,0]){
      camera.fov=72-zoom*(scope?56:29)
      camera.updateProjectionMatrix()
      geo.begin()
      model.draw(a,m.t,zoom,false,dt,null,m.field,1)
      geo.end()
      assert.equal(mount.visible,!(scope&&zoom>.82))
      assert.equal(w.left,left)
      if(mount.visible){
        const r=scope?eyeRadius(zoom,aspect)*ramp(zoom,.5,.81):0
        assert.equal(shader.uniforms.sightRadius.value,4*r*r)
        assert(r<.5*Math.min(1,aspect))
        if(zoom<.82&&zoom!==.6&&zoom!==0)assert(r>=last)
        last=r
        for(const o of mount.children)if(o.isInstancedMesh&&o.visible){
          assert(o.count<o.instanceMatrix.count,w.name+' '+o.name)
          assert(o.instanceMatrix.array.subarray(0,16*o.count).every(Number.isFinite))
        }
      }
      assert(model.shimmer.toArray().every(Number.isFinite))
      if(reduced||zoom===1||id>=12)assert.equal(model.shimmer.z,0)
      else if(!zoom)assert(model.shimmer.z>0)
      draws++
    }
  }
  model.dispose()
}
assert.deepEqual([...profiles].sort(),[0,3,4,5,6])

for(const interrupt of [true,false]){
  const m=session(6)
  step(m,dt,{fire:true})
  if(interrupt)m.me.slot=1
  for(let i=0;i<30;i++)step(m,dt,{})
  assert.equal(m.fx.brass.length,interrupt?0:1)
  if(!interrupt)assert.equal(m.fx.brass[0].time,m.me.fired+boltTimes.eject)
}
const m=session(4),a=m.me,w=a.ammo[0]
for(let i=0;i<60;i++)step(m,dt,{fire:true})
assert(m.fx.heat(w,m.t)>.5)
assert.equal(m.fx.heat(a.ammo[1],m.t),0)
assert.equal(m.fx.heat(w,m.t+2),0)
assert(m.fx.sounds.some(e=>e.kind.startsWith('brass')))
for(let i=0;i<180;i++)step(m,dt,{})
assert.equal(m.fx.brass.length,0)

for(const [type,kind] of [['metal','brassMetal'],['ceramic','brassTile'],['sand','brassSoil'],['water',null]]){
  const fx=shotEffects(),field={floor:()=>0,surface:()=>({type})},sounds=[]
  fx.fire(a,w.name,0)
  const e=fx.brass[0]
  const update=t=>fx.update(t,field,(name,p,time,own,action)=>sounds.push([name,action]))
  update(e.time)
  assert(!casePose(e,e.time-.001))
  const hit=e.time+e.hit
  update(hit+.001)
  if(kind){
    assert.equal(sounds[0][0],kind)
    assert(waveform(kind).every(Number.isFinite))
    assert(casePose(e,hit+.5*e.bounce).z>e.floor)
    update(hit+e.bounce+.001)
    assert(casePose(e,hit+1.25*e.bounce).z>e.floor)
    assert.equal(casePose(e,hit+1.56*e.bounce).z,e.floor)
    if(type==='sand')assert.equal(sounds.length,1)
    else assert.deepEqual(sounds[1],[kind,'skip'])
  }else assert.equal(sounds.length,0)
  update(e.end+.01)
  assert.equal(fx.brass.length,0)
}
const fx=shotEffects()
for(let i=0;i<50;i++)fx.fire(a,w.name,i*dt)
assert.equal(fx.brass.length,24)
const floor=fx.brass[0].ground
fx.update(1,{floor:()=>floor-3,support:()=>floor},()=>{})
assert.equal(fx.brass[0].floor,floor+.012)

const group=new T.Group(),motion={matches:false}
const viewer={x:0,y:0,z:2},tip={x:0,y:.45,z:2}
const light=muzzleLight(T,group,{clip:()=>1},motion)
function pulse(id){
  const a=session(id).me
  a.fired=1
  let result,glow=false
  flash({flame:(x,y,z,width)=>{result={y,width}},glow:()=>{glow=true}},0,1,0,.33,.017,a)
  const pair=[[a,tip]]
  light(pair,1.017,viewer)
  const value=group.children[0].intensity
  assert(value>0)
  light(pair,1.017,viewer,{clip:()=>.5})
  assert.equal(group.children[0].intensity,0)
  light(pair,1.1,viewer)
  assert.equal(group.children[0].intensity,0)
  return {...result,glow,value}
}
const pistol=pulse(8),quiet=pulse(10)
assert.equal(pistol.y,quiet.y)
assert(quiet.width<pistol.width&&quiet.value<pistol.value*.2&&!quiet.glow&&pistol.glow)
assert.equal(group.children.length,1)
geo.dispose();noise.dispose()
console.log(draws,'frames · 12 firearms, two launchers, both orientations, reduced motion, heat, bounce, audio, flash and light checks passed')
