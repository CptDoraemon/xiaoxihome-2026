import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {start,step} from './src/global/training.js'
import {reload} from './src/global/combat.js'
import {chooseWeapon} from './src/global/controls.js'
import {feedback} from './src/global/feedback.js'
import {waveform} from './src/global/soundscape.js'
import {handling,reloadCues,boltTimes} from './src/global/reload-motion.js'
import {wallClearance,weaponModel} from './src/global/weapon-model.js'
import {geometry} from './src/global/geometry.js'

const T=await import(pathToFileURL(process.argv[2]).href)
const dt=1/60,scene=new T.Scene(),camera=new T.PerspectiveCamera(72,16/9,.055,100)
const noise=new T.DataTexture(),geo=geometry(T,scene,{tile:noise,time:{value:0}})
const model=weaponModel(T,camera,geo,false,noise),mount=camera.children[0]
const motions=new Set(),sounds=new Set()
let draws=0
function draw(m,zoom=0){
  geo.begin()
  model.draw(m.me,m.t,zoom,false,dt,null,m.field)
  geo.end()
  for(const o of mount.children)if(o.isInstancedMesh&&o.visible){
    assert(o.count<o.instanceMatrix.count,'Capacity '+o.name)
    assert(o.instanceMatrix.array.subarray(0,16*o.count).every(Number.isFinite),o.name)
  }
  draws++
}
function session(id){
  const m=start({station:'foot',role:id>=10?3:id>=8?0:id>>1,team:id%2,aa:false})
  m.me.slot=Number(id>=8)
  m.fx=feedback()
  m.random=()=>.5
  return m
}
for(let id=0;id<12;id++)for(const empty of [false,true]){
  const m=session(id),a=m.me,w=a.ammo[a.slot]
  const remaining=w.left=empty?0:Math.floor(w.max/2)
  const total=remaining+w.reserve
  if(id===4)assert.equal(handling(a,0,Infinity,false).links,empty?0:1)
  draw(m)
  reload(m,a)
  assert.equal(a.reload,w.gun[7])
  const cues=reloadCues(w)
  motions.add(JSON.stringify(cues))
  let maxPull=0,sawBelt=false
  while(m.t<a.reload){
    const s=handling(a,m.t,Infinity,false)
    assert.equal(w.left,remaining)
    assert(!s.fresh||s.t>.3)
    if(id>=8)assert.equal(s.bolt>0,empty&&s.t<cues.at(-1)[0])
    if(id===4&&s.place>.5&&s.cover>.9&&s.links>0&&s.links<1)sawBelt=true
    maxPull=Math.max(maxPull,s.pull)
    draw(m)
    step(m,dt,{zoom:true})
  }
  assert.equal(maxPull,1)
  if(id===4)assert(sawBelt)
  assert.equal(w.left,w.max)
  assert.equal(w.reserve+w.left,total)
  assert.equal(a.reload,0)
  assert(Math.abs(m.t-w.gun[7])<=dt+1e-9)
  const played=m.fx.sounds.filter(e=>e.kind==='reload')
  assert.equal(played.length,cues.length)
  for(const [i,[phase,action]] of cues.entries()){
    sounds.add(action)
    assert.equal(played[i].action,action)
    assert(Math.abs(played[i].time-w.gun[7]*phase)<=dt+1e-9)
  }
  draw(m,1)
  if(mount.visible){
    const ray=new T.Raycaster()
    camera.updateMatrixWorld()
    ray.setFromCamera({x:0,y:0},camera)
    for(const part of mount.children)if(part.visible&&!part.material.transparent){
      if(part.isInstancedMesh)part.computeBoundingSphere()
      assert.equal(ray.intersectObject(part,false).length,0,w.name+' clear aim')
    }
  }
  // A weapon change interrupts both the visible transfer and pending cues.
  w.left=1
  reload(m,a)
  assert(chooseWeapon(a,1-a.slot))
  m.fx.sounds.length=0
  for(let i=0;i<360;i++)step(m,dt,{})
  assert.equal(m.fx.sounds.filter(e=>e.kind==='reload').length,0)
  assert.equal(w.left,1)
}
assert.equal(motions.size,19) // the M249 follows its full belt sequence in both cases
for(const name of sounds){
  const wave=waveform(name)
  assert(wave.every(Number.isFinite)&&wave.some(s=>Math.abs(s)>.05),name)
}
{
  const m=session(6),a=m.me
  step(m,dt,{fire:true})
  const cycle=handling(a,m.t,boltTimes.eject,false)
  assert.equal(cycle.lift,1)
  assert.equal(cycle.bolt,.137)
  for(let i=0;i<52;i++){step(m,dt,{});draw(m)}
  assert.deepEqual(m.fx.sounds.filter(e=>e.action).map(e=>e.action),['boltBack','boltShut'])
  assert.equal(handling(a,m.t,m.t-a.fired,false).bolt,0)
  const old=[a.x,a.y,a.z,a.yaw,a.pitch]
  assert.equal(wallClearance(a,{clip:()=>.21},1),1)
  assert.equal(wallClearance(a,{clip:()=>1},1),0)
  for(const input of [{f:1},{run:true,f:1},{},{f:1,prone:true},{f:1,vault:true}]){
    a.input=input;a.prone=!!input.prone
    for(let j=0;j<60;j++){
      m.t+=dt
      a.vault=input.vault?{time:j*dt,duration:1}:null
      draw(m)
    }
  }
  assert.deepEqual([a.x,a.y,a.z,a.yaw,a.pitch],old)
}
{
  const m=session(0)
  const still=new T.PerspectiveCamera(72,16/9,.055,100)
  const eased=weaponModel(T,still,geo,true,noise)
  const sample=t=>{
    geo.begin()
    eased.draw(m.me,t,0,false,dt,null,{clip:()=>.15})
    geo.end()
    still.updateMatrixWorld()
    return still.children[0].matrix.elements.slice()
  }
  const first=sample(0)
  m.me.input={f:1,run:true}
  m.me.yaw+=.18
  assert.deepEqual(sample(1),first,'Reduced motion suppresses sprint, turn lag and wall dip')
  eased.dispose()
}
model.dispose();geo.dispose();noise.dispose()
console.log(draws,'frames · 12 configurations, 24 reloads,',motions.size,'cue sequences,',sounds.size,'mechanical samples, cancel, M24 cycle and movement passed')
