import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {start} from './src/global/training.js'
import {act} from './src/global/combat.js'
import {feedback} from './src/global/feedback.js'
import {renderDetail} from './src/global/render-quality.js'
import {geometry} from './src/global/geometry.js'
import {weaponModel} from './src/global/weapon-model.js'
import {fieldProfile,fieldWeapon} from './src/global/field-weapons.js'
import {infantry,ragdoll} from './src/global/troops.js'
import {launcherSeconds} from './src/global/config.js'
import {reviveTime} from './src/global/rescue.js'
import {altitude} from './src/global/elevation.js'

const T=await import(pathToFileURL(process.argv[2]).href)
const dt=1/60,scene=new T.Scene(),noise=new T.DataTexture()
const geo=geometry(T,scene,{tile:noise,time:{value:0}})
const kits=[[1,2],[1,2,1],[1,2,0,true],[1,2,1,true],[0,2],[0,2,1],[0,3],[3,3],
  [0,4],[2,4],[1,4],[3,4],[0,5],[1,5],[2,5],[3,5],[0,6]]
const guns=Array.from({length:12},(_,i)=>[i>=10?3:i>=8?0:i>>1,Number(i>=8),i%2])
function session([role,slot,team=0,aa=false]){
  const m=start({station:'foot',role,team,aa})
  m.me.slot=slot
  return m
}
function verify(group){
  for(const o of group.children)if(o.visible){
    if(o.isInstancedMesh){
      assert(o.count<o.instanceMatrix.count,'Full batch '+o.name+' '+o.count)
      assert(o.instanceMatrix.array.subarray(0,16*o.count).every(Number.isFinite),o.name)
    }else{
      assert(o.position.toArray().every(Number.isFinite))
      assert(o.quaternion.toArray().every(Number.isFinite))
    }
  }
}
let frames=0
for(const reduced of [false,true]){
  const camera=new T.PerspectiveCamera(72,16/9,.055,100),model=weaponModel(T,camera,geo,reduced,noise)
  const mount=camera.children[0]
  for(const aspect of [16/9,9/16])for(const kit of kits){
    camera.aspect=aspect;camera.updateProjectionMatrix()
    const m=session(kit),a=m.me,w=a.ammo[a.slot],launcher=a.slot===2&&a.role===1
    for(const empty of [false,true]){
      w.left=empty?0:w.max-1
      a.fired=a.slot===2?2:-10
      a.firedSlot=a.slot
      w.ready=launcher&&!empty?2+launcherSeconds:0
      for(let i=0;i<=60;i++){
        m.t=2+i*dt
        a.gesture={time:2,slot:a.slot,detonate:empty&&a.role===3}
        if(w.name==='Defibrillator'){
          a.rescuing=i*dt<reviveTime?{start:2,patient:{down:10}}:null
          a.gesture.time=2+reviveTime
        }
        const before=[w.left,w.ready,a.slot,a.fired,a.yaw,a.pitch]
        geo.begin()
        model.draw(a,m.t,0,false,dt,null,m.field)
        geo.end()
        assert.deepEqual([w.left,w.ready,a.slot,a.fired,a.yaw,a.pitch],before)
        verify(mount)
        if(launcher){
          const pair=mount.children.filter(o=>o.visible&&!o.isInstancedMesh)
          assert.deepEqual(pair.map(o=>o.name),[w.name+' controls',w.name+' tube'])
          assert.equal(pair[0].position.length(),0)
          if(!empty&&i===27)assert(pair[1].position.length()>.15)
          if(i===60)assert.equal(pair[1].position.length(),0)
        }
        if(i===0&&a.slot===2)assert(geo.muzzles.has(a))
        frames++
      }
    }
  }
  const tubes=mount.children.filter(o=>o.name.endsWith(' tube'))
  assert.equal(tubes.length,4)
  let freed=0
  for(const mesh of tubes){
    assert(mesh.geometry.index.count/3<4000)
    mesh.geometry.addEventListener('dispose',()=>freed++)
  }
  model.dispose()
  assert.equal(freed,4)
}
{
  const m=session([3,4]),a=m.me
  act(m,a,{fire:true},dt)
  assert(!a.gesture.detonate)
  act(m,a,{trigger:true},dt)
  assert(a.gesture.detonate&&m.items[0].end===0)
}
// Feed the actual infantry and casualty paths, including a slot switch after
// the fall. No third-person renderer may assign an actor a different weapon.
const parts=geo.batch(scene,{box:9344,tube:2048,oval:1500,hull:640,fabric:768,flame:72,glow:600,shade:256},true)
const draw=infantry(parts),profiles=new Set(),silhouettes=new Set()
for(const kit of [...guns,...kits]){
  const m=session(kit),a=m.me,w=a.ammo[a.slot],spec=fieldProfile(w.name)
  a.human=false
  a.fired=2;a.firedSlot=a.slot
  if(spec){
    profiles.add(spec)
    const shapes=[]
    for(const level of [0,1,2]){
      geo.begin()
      parts.pose(a)
      fieldWeapon(parts,spec,level)
      parts.pose(null)
      geo.end()
      shapes.push(scene.children.reduce((n,o)=>n+o.count,0))
    }
    assert(shapes[0]<=shapes[1]&&shapes[1]<shapes[2],w.name)
    silhouettes.add(JSON.stringify(scene.children.map(o=>Array.from(o.instanceMatrix.array.subarray(0,16*o.count)))))
  }
  for(const level of [0,1,2]){
    geo.begin()
    draw(a,2.02,true,false,altitude(a),level)
    geo.end()
    assert.equal(geo.muzzles.has(a),!!spec,w.name)
    verify(scene)
  }
  if(!spec)continue
  m.fx=feedback()
  a.hp=0;a.down=10
  m.fx.fall(a,2)
  const body=m.fx.bodies.get(a)
  a.slot=a.slot===0?1:0
  m.t=4.6
  m.fx.advance(m)
  assert.equal(fieldProfile(body.weapon),spec)
  geo.begin()
  ragdoll(parts,a,body,m.t,true,2)
  geo.end()
  assert.equal(geo.muzzles.size,0)
  verify(scene)
}
assert.equal(profiles.size,18)
assert.equal(silhouettes.size,18)
{
  const view=renderDetail(),camera=new T.PerspectiveCamera(60,16/9,.055,1000),a={x:0,y:0,z:0}
  camera.updateMatrixWorld()
  view.update(camera,1080,'High')
  const at=pixels=>{a.y=view.focal/pixels;return view.weaponLevel(a)}
  assert.deepEqual([at(12),at(36),at(82),at(73),at(62),at(13)],[0,1,2,2,1,0])
  view.update(camera,1080,'Performance')
  assert.deepEqual([at(35),at(140)],[0,1])
}
geo.begin()
for(let i=0;i<64;i++){
  const a=session([2,0]).me
  a.human=false;a.i=i;a.fired=2;a.firedSlot=0
  draw(a,2.02,true,false,altitude(a),2)
}
geo.end()
verify(scene)
geo.dispose();noise.dispose()
console.log(frames,'kit frames · 17 tools and launchers, 18 carried and dropped variants, 64 close gunners, LOD, C4 and disposal passed')
