// Offline companion to global-art.html. Use the same pinned Three module as check.mjs.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {world} from './src/global/world.js'
import {presentation} from './src/global/presentation.js'
import {feedback} from './src/global/feedback.js'
import * as training from './src/global/training.js'
import {ground} from './src/global/elevation.js'
import {start,step,deployments} from './src/global/simulation.js'
import {exitVehicle,deployChute,descend} from './src/global/flight.js'
import {board,drive,selectMount} from './src/global/vehicles.js'
import {stationDisplay} from './src/global/station-displays.js'
import {act,reticlePoint,eye} from './src/global/combat.js'

if(!process.argv[2])throw Error('Pass the local path to three.module.js r160 as an .mjs file')
const T=await import(pathToFileURL(process.argv[2]).href)
const resources=new Set(),released=new Set()
let renders=0,cleared=0,armed=false
const peaks={},counts={}
let target=null,passes=0,resolves=0,multisample=false
let cannon,checkOrigin=false,originChecks=0,worstError=0
function track(o){
  if(!o||resources.has(o))return
  resources.add(o)
  o.addEventListener('dispose',()=>released.add(o))
}
const renderer={
  capabilities:{isWebGL2:true},
  info:{render:{calls:1,triangles:0}},
  getRenderTarget(){return target},
  setRenderTarget(value){target=value},
  domElement:{width:1280,height:720},
  renderLists:{dispose(){cleared++}},
  render(scene,camera){
    assert.ok(camera.projectionMatrix.elements.every(Number.isFinite))
    if(camera.isOrthographicCamera){
      if(!target){
        assert.ok(multisample)
        const quad=scene.children[0]
        assert.ok(quad.material.map.isRenderTargetTexture&&!quad.material.depthTest)
        track(quad.geometry);track(quad.material)
        resolves++
        return
      }
      passes++
      assert.ok(target?.depthTexture&&scene.overrideMaterial?.isMeshDepthMaterial)
      track(target);track(scene.overrideMaterial)
      scene.traverse(o=>{
        if(!o.isMesh)return
        const casts=o.parent===scene&&(o.material.isMeshLambertMaterial||o.name==='glazing')
        assert.equal(camera.layers.test(o.layers),!!casts)
      })
      return
    }
    if(multisample){
      assert.ok(target?.samples===4)
      assert.equal(target.width,this.domElement.width)
      assert.equal(target.height,this.domElement.height)
      track(target)
    }else assert.ok(!target)
    assert.ok(!scene.overrideMaterial)
    assert.equal(camera.children[0].visible,armed)
    assert.equal(camera.children[1].visible,inCockpit)
    assert.equal(camera.children[2].visible,inStation)
    let flames=0,streaks=0
    const tips=[],starts=[]
    scene.updateMatrixWorld()
    scene.traverse(o=>{
      if(!o.isMesh)return
      track(o.geometry);track(o.material);track(o.material.uniforms?.tile?.value)
      if(!o.isInstancedMesh)return
      track(o)
      assert.ok(o.count<=o.instanceMatrix.count)
      if(o.instanceMatrix.usage!==T.DynamicDrawUsage)return
      if(o.parent===scene){
        counts[o.name]=o.count
        peaks[o.name]=Math.max(peaks[o.name]||0,o.count)
        if(o.name==='tube'&&trackBarrel){
          const matrix=new T.Matrix4()
          for(let i=0;i<o.count;i++){
            o.getMatrixAt(i,matrix)
            if(Math.abs(new T.Vector3().setFromMatrixColumn(matrix,1).length()-4.558)<.001)
              cannon=new T.Vector3().setFromMatrixPosition(matrix)
          }
        }
      }
      assert.ok(o.count<o.instanceMatrix.count,'Full dynamic batch '+o.name)
      assert.ok(o.instanceMatrix.array.subarray(0,16*o.count).every(Number.isFinite),o.name)
      if(o.name==='flame')flames+=o.count
      if(o.name==='streak')streaks+=o.count
      if(checkOrigin&&(o.name==='flame'||o.name==='streak')){
        for(let i=0;i<o.count;i++){
          const matrix=new T.Matrix4()
          o.getMatrixAt(i,matrix)
          matrix.premultiply(o.matrixWorld)
          if(o.name==='flame')tips.push(new T.Vector3().setFromMatrixPosition(matrix))
          // A streak extends along local -Z, so its near face is at +0.5.
          else starts.push(new T.Vector3(0,0,.5).applyMatrix4(matrix))
        }
      }
    })
    if(checkOrigin){
      assert.equal(tips.length,1,'One firing weapon in the fixture')
      const error=Math.min(...starts.map(s=>s.distanceTo(tips[0])))
      assert.ok(error<.001,'Tracer detached from flash by '+error+' metres')
      worstError=Math.max(error,worstError)
      originChecks++
    }
    if(firing)assert.ok(flames&&streaks,'missing muzzle flash or tracer')
    renders++
  }
}
let randomCalls=0,inCockpit=false,inStation=false,firing=false,trackBarrel=false
const rng=()=>{randomCalls++;return .45}
let arena=world({T,renderer})
// Exercise the instrument pass at both aspect ratios without a WebGL context.
const gauge=new Proxy({},{
  get(obj,key){
    if(key==='createRadialGradient')return ()=>({addColorStop(){}})
    return (...args)=>assert.ok(args.every(n=>typeof n!=='number'||Number.isFinite(n)),String(key))
  }
})
function draw(m,third,zoom,held=zoom){
  const a=m.me
  const handheld=!a.v||['boat','jeep'].includes(a.v.type)&&a.seat>=2&&(!third||zoom)
  const longScope=a.role===3&&(!a.slot||a.slot===5)||a.role===1&&a.slot===2
  armed=handheld&&!a.drop&&!a.down&&!(zoom&&longScope)&&!!a.ammo[a.slot]
  inCockpit=a.v?.type==='jet'&&!third
  inStation=!third&&(['tank','gunship','lift'].includes(a.v?.type)||a.v?.type==='jeep'&&a.seat===1)
  const calls=randomCalls
  arena.draw(m,third,held)
  if(inStation){
    if(!zoom)assert.equal(arena.camera.fov,a.v.type==='tank'?a.seat?65:51:a.v.type==='gunship'&&a.seat?47:72)
    stationDisplay(gauge,a,renderer.domElement.width,renderer.domElement.height,m.t)
  }else if(!zoom)assert.equal(arena.camera.fov,72)
  assert.equal(randomCalls,calls,'Renderer consumed the match RNG')
}
for(const team of [0,1]){
  for(const option of deployments[team]){
    const m=start(team,0,false,1,undefined,rng,option.id)
    for(let i=0;i<30;i++)step(m,1/60)
    draw(m,true,false);draw(m,false,false)
    if(option.type==='jeep'||option.type==='tank'||option.type==='boat'){
      const a=m.me,v=a.v
      for(const i of [0,1]){
        board(a,v,i)
        for(const third of [true,false]){
          draw(m,third,false)
          const base=arena.camera.fov
          draw(m,third,true)
          assert.ok(arena.camera.fov<base)
          draw(m,third,false)
          assert.equal(arena.camera.fov,base)
        }
      }
    }
    if(option.type==='tank'){
      const a=m.me,v=a.v
      m.vehicles=[v]
      for(const model of [0,1]){
        v.model=model
        board(a,v,0);a.pitch=.1
        for(let i=0;i<24;i++)drive(m,v,{f:1,r:.25},1/60)
        assert.ok(v.travel>0)
        trackBarrel=true
        m.t+=5;draw(m,true,false)
        const start=cannon
        assert.ok(start&&counts.armour>=2)
        act(m,a,{fire:true},1/60)
        assert.equal(a.firedWeapon,'Cannon')
        m.t+=.018;draw(m,true,false)
        assert.ok(counts.flame>0&&cannon.distanceTo(start)>.3,'cannon recoil')
        trackBarrel=false
        draw(m,false,false)
        assert.equal(counts.armour,0,'tank hull must not obstruct the sight')
        m.t+=5;selectMount(a,1);act(m,a,{fire:true},1/60)
        assert.equal(a.firedWeapon,'Coax')
        draw(m,true,false);draw(m,false,false)
        m.t+=1;board(a,v,1);act(m,a,{fire:true},1/60)
        assert.equal(a.firedWeapon,'HMG')
        draw(m,true,false);draw(m,false,false)
      }
    }
    if(option.id==='ride'){
      const a=m.me,v=a.v
      for(let i=1;i<6;i++){
        board(a,v,i)
        m.t+=1;m.traces=[]
        act(m,a,{fire:true,zoom:i>1},1/60)
        m.t+=.019
        firing=true
        draw(m,true,false);draw(m,false,false)
        if(i>1)draw(m,true,true)
        firing=false
      }
    }
    if(option.type==='lift'||option.type==='gunship'){
      for(let i=0;i<60;i++)step(m,1/60,{f:1,pitch:-1,roll:-1})
      draw(m,true,false);draw(m,false,false)
      for(let seat=1;seat<m.me.v.seats.length;seat++){
        board(m.me,m.me.v,seat)
        m.t+=1
        act(m,m.me,{fire:true},1/60)
        draw(m,false,false);draw(m,true,false)
      }
    }
    if(option.type==='jet'){
      for(const roll of [Math.PI/2,-Math.PI/2,Math.PI]){
        Object.assign(m.me.v,{z:123,roll,pitch:.28,speed:92})
        m.me.z=123;m.me.pitch=.28
        draw(m,true,false);draw(m,false,false)
      }
      exitVehicle(m.me)
      draw(m,true,false)
      deployChute(m.me)
      for(let i=0;i<45;i++){
        descend(m.me,{},1/60)
        if(i%5===0)draw(m,true,false)
      }
      draw(m,false,false)
    }
  }
  for(const role of [0,1,2,3]){
    const m=start(team,role,false,1,undefined,rng)
    const a=m.me
    a.input={f:1,run:true};a.fired=m.t
    for(const [slot,w] of a.ammo.entries())if(w){
      a.slot=slot;a.reload=w.gun?w.gun[7]/2:0
      if(slot>=3)a.gesture={slot,time:m.t-.085}
      draw(m,false,false);draw(m,false,true)
    }
    a.slot=0;a.down=15
    draw(m,false,false)
  }
  renderer.domElement={width:390,height:844}
}
// Near/far reticles must follow actual impacts with the camera pulled
// behind the vehicle. Compare to the actual water contact in both views.
{
  const m=start(1,0,false,1,undefined,rng,'tank'),a=m.me
  for(const o of [a,a.v])Object.assign(o,{x:875,y:-740,z:0,yaw:0})
  const project=o=>new T.Vector3(o.x,o.z,-o.y).project(arena.camera)
  for(const range of [14,55,340])for(const third of [false,true])for(const zoom of [false,true]){
    const u=510**2,g=9.81
    a.pitch=Math.atan((u-Math.sqrt(u*u-g*(g*range**2-2*u*eye(a))))/(g*range))-Math.asin(g*150/u)/2
    draw(m,third,zoom)
    const point=project(reticlePoint(m,a)),actual=project({x:a.x,y:a.y+range,z:0})
    assert.ok(actual.distanceTo(point)*renderer.domElement.height<.5)
    if(!third)assert.equal(Math.sign(point.y),Math.sign(150-range))
  }
}
{
  const m=start(0,1,true,1,undefined,rng,'rideA'),a=m.me
  for(const slot of [2,3,4,5,6]){
    a.slot=slot;a.fired=0;m.t=.029
    draw(m,true,false);draw(m,false,false);draw(m,false,true)
  }
  m.items=['med','mine','clay','ammo','C4'].map((kind,i)=>({kind,x:a.x+5,y:a.y+i,z:0,yaw:.4}))
  m.shots=['frag','smoke','Bomb','gl','at','Rockets','Cannon'].map((kind,i)=>({
    kind,x:a.x+10,y:a.y+i,z:5,vx:1,vy:2,vz:0,start:0,thrown:i<2
  }))
  draw(m,false,false)
}
// Bring all available pads into one close-up, including both sets of rotorcraft.
{
  const m=start(1,0,false,1,undefined,rng)
  Object.assign(m.me,{x:0,y:-400,yaw:0,pitch:0})
  for(const [i,v] of m.vehicles.entries()){
    if(!v.hp){
      v.base.owner=1;v.ready=0
      v.pad={x:i*18,y:30}
      drive(m,v,null,1/60)
    }
    assert.ok(v.hp)
    Object.assign(v,{x:(i%6-3)*3,y:-358+Math.floor(i/6)*5})
  }
  renderer.domElement={width:1280,height:720}
  draw(m,true,false)
  assert.equal(counts.glazing,6)
  assert.ok(counts.armour>=10)
}
{
  const m=start(0,0,false,1,undefined,rng)
  const a=m.me
  Object.assign(a,{x:183,y:-339,yaw:-2.3,pitch:0,fired:0,input:{f:1,run:true}})
  const fx=m.fx=feedback()
  const p={x:174,y:-350,z:ground(174,-350)}
  fx.wreck({...p,type:'tank',z:0,yaw:.3},0,'combat')
  fx.blast({x:165,y:-279,z:0},7,0)
  fx.trace({point:p,start:a,impact:true,time:0,duration:.09},null,{})
  fx.shot(a,'M4A1',0)
  const before=passes
  armed=true;inStation=inCockpit=false
  for(let i=0;i<150;i++){
    m.t=i/60
    if(i===9){a.reload=m.t+a.ammo[0].gun[7];fx.reload(a)}
    fx.advance(m)
    a.yaw+=.003
    arena.draw(m,false,false,1/60)
  }
  assert.equal(passes-before,75)
  assert.ok(peaks.puff>=20&&peaks.ripple>0)
  assert.equal(fx.sounds.filter(e=>e.kind==='reload').length,3)
}
arena.dispose()
assert.equal(cleared,1)
// The normal game uses the host's canvas. Check the preference, unsupported
// fallback, resize, restoration on failure and per-map buffer lifetime.
assert.equal(presentation(T,{capabilities:{isWebGL2:false}}),null)
renderer.capabilities.maxSamples=4
assert.equal(presentation(T,renderer,false),null)
{
  const previous={},stub={...renderer,domElement:{width:390,height:844}}
  let buffer,freed=false
  stub.getRenderTarget=()=>previous
  stub.setRenderTarget=v=>{buffer=v}
  stub.render=()=>{
    assert.equal(buffer.samples,2)
    buffer.addEventListener('dispose',()=>{freed=true})
    throw Error('simulated interrupted draw')
  }
  const screen=presentation(T,stub,true,true)
  assert.throws(()=>screen.draw({},{}),/interrupted draw/)
  assert.equal(buffer,previous)
  screen.dispose()
  assert.ok(freed)
}
multisample=true
arena=world({T,renderer},training.terrain)
{
  const m=training.start({...training.defaultKit(),station:'jet'})
  const a=m.me
  for(const y of [-555,-554,-254]){
    for(const o of [a,a.v])Object.assign(o,{y,z:335,pitch:-.485})
    draw(m,true,false)
    assert.ok(arena.camera.near>=.9)
    assert.equal(target,null)
  }
  draw(m,false,false)
  assert.equal(arena.camera.near,.055)
}
for(const team of [0,1])for(const aa of [false,true]){
  const m=training.start({...training.defaultKit(),team,role:1,aa})
  const a=m.me
  a.slot=2
  if(!aa)a.pitch=.3
  m.fx=feedback()
  renderer.domElement=team?{width:390,height:844}:{width:1280,height:720}
  for(let i=0;i<48;i++)training.step(m,1/60,{zoom:true})
  draw(m,false,true)
  assert.equal(arena.zoom,1)
  for(let i=0;i<=60;i++){
    training.step(m,1/60,{fire:i===0,zoom:true})
    if(i===0)assert.ok(m.shots[0]?.trail?.length,'Live launcher trail')
    if(![0,1,3,6,18,28,37,46,53,59,60].includes(i))continue
    draw(m,false,i===60,true)
    assert.equal(arena.zoom,i===60?1:0)
  }
  assert.equal(m.fx.sounds.filter(e=>e.kind==='reload').length,3)
}
renderer.domElement={width:1280,height:720}
// Inspect the uploaded instance transforms, independent of the muzzle map.
// Exercise the very first segment and the next one after the tail leaves.
for(const [station,seat,slot,role,mount] of [
  ['foot',0,0,0],['foot',0,0,1],['foot',0,0,2],['foot',0,0,3],
  ['foot',0,1,0],['foot',0,1,3],['tank',1],['jeep',1],['boat',1],
  ['boat',2,0,0],['lift',1],['aa',0,0,0,1],['tank',0,0,0,1],['gunship',1],['jet',0]
]){
  const m=training.start({...training.defaultKit(),station,role:role||0})
  m.random=()=>.5
  const a=m.me
  if(seat)board(a,a.v,seat)
  if(mount)selectMount(a,mount)
  a.slot=slot||0
  m.t=1
  a.yaw+=.117;a.pitch=.132
  act(m,a,{fire:true},1/60)
  assert.equal(m.traces.length,1)
  for(const age of [0,.028]){
    m.t=a.fired+age
    checkOrigin=true
    if(!a.v||station==='boat'||seat&&['jeep','tank','lift'].includes(station)){
      draw(m,false,false)
      if(!a.v&&role!==3||station==='boat'||['jeep','tank'].includes(station))draw(m,false,true)
    }
    if(a.v)draw(m,true,false)
    checkOrigin=false
  }
}
for(const [station] of training.stations){
  const m=training.start({...training.defaultKit(),station})
  m.fx=feedback()
  for(let i=0;i<5;i++)training.step(m,1/60,{})
  for(const third of [true,false])draw(m,third,false)
  if(station==='aa'){
    draw(m,true,true)
    selectMount(m.me,1)
    training.step(m,1/60,{fire:true})
    draw(m,true,false)
    assert.ok(counts.flame>0&&counts.streak>0)
    draw(m,false,true)
  }
}
arena.dispose()
assert.equal(cleared,2)
assert.ok(resolves>=100&&!target)
console.log(resolves,'multisample resolves, flight depth, launcher swaps and AA fallback passed')
assert.equal(released.size,resources.size,'Game-owned GPU resources must be disposed')
console.log('Global Action ·',renders,'view checks and',released.size,'resource disposals passed')
console.log('Dynamic peaks',peaks)
console.log(originChecks,'muzzle checks, worst alignment error', (worstError*1000).toFixed(3),'mm')
