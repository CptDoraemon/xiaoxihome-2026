// Offline companion to global-art.html. Use the same pinned Three module as check.mjs.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {terrain as wakeTerrain} from './src/global/wake-scene.js'
import {world} from './src/global/world.js'
import {glass} from './src/global/armory.js'
import {pacific} from './src/global/pacific.js'
import {occlusion} from './src/global/visibility.js'
import {presentation,samplesFor} from './src/global/presentation.js'
import {adaptiveScale} from './src/global/cinema.js'
import {dispense} from './src/global/flares.js'
import {feedback} from './src/global/feedback.js'
import {rotorDrive} from './src/global/rotorcraft.js'
import {deflection,gearExtension,jetPanel} from './src/global/jet.js'
import {chart,hud} from './src/global/hud.js'
import {factions,friendly,hostile,teamColor,captureBar} from './src/global/factions.js'
import {distantVehicle} from './src/global/fleet-models.js'
import {soldier} from './src/global/troops.js'
import * as training from './src/global/training.js'
import * as metro from './src/global/metro.js'
import {signs} from './src/global/metro-art.js'
import {stationPrint} from './src/global/metro-graphics.js'
import {visibility} from './src/global/metro-visibility.js'
import {ground} from './src/global/elevation.js'
import {buildings} from './src/global/wake-layout.js'
import {start,step,deployments} from './src/global/simulation.js'
import {exitVehicle,deployChute,descend} from './src/global/flight.js'
import {board,drive,selectMount,mountCooling} from './src/global/vehicles.js'
import {stationDisplay} from './src/global/station-displays.js'
import {recorder,photoCamera} from './src/global/replay.js'
import {hurt,revive} from './src/global/rules.js'
import {steer,rearView} from './src/global/jeep.js'
import {airstream,jetPower} from './src/global/airstream.js'
import {flotation,swell} from './src/global/flotation.js'
import {cannonCycle,rail,wheelOffset} from './src/global/running-gear.js'
import {act,reticlePoint,eye} from './src/global/combat.js'

if(!process.argv[2])throw Error('Pass the local path to three.module.js r160 as an .mjs file')
const T=await import(pathToFileURL(process.argv[2]).href)
{
  // A map providing its own floor never allocates hidden sea/land meshes.
  const scene=new T.Scene(),camera=new T.PerspectiveCamera()
  scene.fog=new T.FogExp2(0x99aacc,.01)
  let meshes=0,released=0
  const api={...T,Mesh:class extends T.Mesh{constructor(...args){super(...args);meshes++}}}
  const sky=pacific(api,scene,null,{customGround:true})
  assert.equal(meshes,1)
  const dome=scene.children[0]
  for(const o of [dome.geometry,dome.material,sky.tile])o.addEventListener('dispose',()=>released++)
  camera.position.set(31,4,-3)
  sky.update(camera,1.5,[])
  assert(dome.position.equals(camera.position))
  assert.equal(sky.time.value,1.5)
  sky.dispose()
  assert.equal(released,3)
}
{
  // No precomputed map bounds or knowledge of a particular wall type.
  const camera=new T.PerspectiveCamera(72,1,.05,100)
  camera.position.set(0,2,0)
  camera.updateMatrixWorld()
  const frustum=new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const wall={x:0,y:4,w:5,d:.3}
  const pass=occlusion(T,new T.Scene(),[wall],()=>[0,4])
  pass.update(camera,frustum)
  assert(!pass.visible(0,8,2,.25))
  assert(pass.visible(5,8,2,.25))
  wall.gone=true
  pass.update(camera,frustum)
  assert(pass.visible(0,8,2,.25))
  console.log('Environment · custom ground, sky disposal and removable cover passed')
}
{
  const q=metro.start().metro,X=q.x,scene=new T.Scene()
  const camera=new T.PerspectiveCamera(74,16/9,.055,3900)
  const gate=q.boxes.find(b=>b.kind==='breach')
  const region=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),1)
  region.setMatrixAt(0,new T.Matrix4().makeTranslation(X+18,10.5,-26))
  region.layers.enable(1)
  scene.add(region)
  const cull=visibility(T,q,scene)
  function look(x,y,z,u,v,h){
    camera.position.set(X+x,z,-y)
    camera.lookAt(X+u,h,-v);camera.updateMatrixWorld()
    cull.update(camera,new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)))
  }
  look(18,15,10.5,18,26,10.5)
  assert(!cull.visible(X+18,26,10.5,.25)&&!region.layers.isEnabled(0))
  assert(region.layers.isEnabled(1),'retain offscreen sun casters')
  gate.gone=true
  look(18,15,10.5,18,26,10.5)
  assert(cull.visible(X+18,26,10.5,.25)&&region.layers.isEnabled(0))
  assert(!cull.visible(X+18,9,10.5,.25))
  look(-1,-8,10.6,-1,8,10.6)
  assert(cull.blocked(X-1,8,10.6,1.65,1.65,1.1))
  assert(!cull.blocked(X+3,8,10.6,1.65,1.65,1.1),'partial exposure beside kiosk')
  assert(!cull.blocked(X-1,8,15.8,1,1,1.4),'visible above kiosk')
  for(const side of [-1,1]){
    look(16,73,4.5,16+5*side,73,4.5)
    assert(!cull.visible(X+16+side*5,73,4.5,.2))
    look(16,78,4.5,16+5*side,78,4.5)
    assert(cull.visible(X+16+side*5,78,4.5,.2),'train door')
  }
  region.geometry.dispose();region.material.dispose();region.dispose()
  console.log('Metro · gate, cover edges, shadows, overhead views and both carriage doors passed')
}
{
  const scale=adaptiveScale()
  let ratio
  for(let i=0;i<300;i++)ratio=scale(.033)
  assert.equal(ratio,.72)
  for(let i=0;i<2100;i++)ratio=scale(1/60)
  assert.equal(ratio,1)
  for(let i=0;i<150;i++)ratio=scale(1)
  assert.equal(ratio,1,'ignore background throttling')
  for(let i=0;i<100;i++)ratio=scale(.031)
  assert.equal(scale(.031,false),1)
  const camera=new T.PerspectiveCamera(72,16/9,.055,3900),scene=new T.Scene()
  const initial=camera.projectionMatrix.clone(),previous={},passes=[],weights=[]
  const used=new Set(),released=new Set()
  function track(resource){
    if(used.has(resource))return
    used.add(resource)
    resource.addEventListener('dispose',()=>released.add(resource))
  }
  let bound=previous,fail=false
  const renderer={capabilities:{isWebGL2:true,maxSamples:4},extensions:{has:()=>true},
    domElement:{width:1280,height:720},setRenderTarget:x=>{bound=x;if(x!==previous)track(x)},getRenderTarget:()=>bound,
    render(s,c){
      if(!c.isOrthographicCamera){assert(bound.depthTexture);return}
      const quad=s.children[0],mat=quad.material,u=mat.uniforms
      track(quad.geometry);track(mat);passes.push(mat.name)
      if(mat.name==='Global Action output')assert.equal(bound,previous)
      if(mat.name==='Temporal AA'){
        assert.notEqual(u.prior.value,bound.texture)
        assert(u.prevFromView.value.elements.every(Number.isFinite))
        weights.push(u.persistence.value)
      }
      if(fail)throw Error('test failure')
    }}
  const sea={tile:{},climate:new T.Vector4(),time:{value:0}}
  const options={sea,day:{uniforms:{}},settings:{quality:'High',dynamic:true}}
  const output=presentation(T,renderer,'taa',false,options)
  assert(output.temporal&&output.high&&output.samples===0)
  const frame=(time,cut='play')=>{
    camera.updateMatrixWorld()
    output.draw(scene,camera,1/60,{time,cut})
    assert(initial.equals(camera.projectionMatrix))
    assert.equal(bound,previous)
  }
  frame(0);assert.equal(passes.length,6)
  frame(.016);camera.position.x+=42;frame(.033)
  renderer.domElement.width=960;frame(.05)
  frame(.066,'pilot');frame(.083,'pilot');frame(0,'pilot')
  assert.deepEqual(weights,[0,.83,0,0,0,.83,0])
  fail=true
  assert.throws(()=>frame(.1),/test failure/)
  assert(initial.equals(camera.projectionMatrix)&&bound===previous)
  output.dispose()
  assert.equal(used.size,released.size)
  renderer.extensions.has=()=>false
  const fallback=presentation(T,renderer,'taa',false,options)
  assert.equal(fallback.samples,4)
  assert(!fallback.temporal&&!fallback.high)
  fallback.dispose()
  console.log('HDR, TAA, history resets, resolution control, GPU fallback and '+used.size+' effect disposals passed')
}
{
  const v={x:174,y:242,yaw:.81,speed:0},driver={fired:6,firedWeapon:'Cannon'}
  for(const x of [-1.4,1.4]){
    const offset=rail(v,x,.089,-.04)
    for(let i=-6;i<=6;i++){
      const y=i*.5
      assert(Math.abs(offset(y)-wheelOffset(v,x,y,.089,-.04))<1e-6)
      assert(Math.abs(offset(y+.25)-(offset(y)+offset(y+.5))*.5)<1e-6)
    }
  }
  assert.equal(cannonCycle(driver,6).kick,1)
  assert.equal(cannonCycle(driver,6.9).kick,0)
  assert.equal(cannonCycle(driver,6.9).open,1)
  assert(cannonCycle(driver,8).shell&&cannonCycle(driver,8).feed===1)
  assert.equal(cannonCycle(driver,8.76).push,1)
  assert.equal(cannonCycle(driver,10).open,0)
  assert.equal(cannonCycle({...driver,firedWeapon:'Coax'},6).kick,0)
  const jet={...v,type:'jet',hp:100,z:220,pitch:0,roll:.46,yaw:0,throttle:1}
  assert.equal(jetPower(jet),0)
  jet.speed=95
  assert.equal(jetPower(jet),1)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),trails=airstream(T,scene,null)
  const mesh=scene.getObjectByName('air trails')
  function tick(t,reduced=false){trails.update({t,vehicles:[jet]},camera,reduced)}
  for(let i=0;i<240;i++){jet.y+=95/60;tick(i/60)}
  assert(mesh.visible&&mesh.geometry.drawRange.count>0)
  assert(mesh.geometry.attributes.position.array.every(Number.isFinite))
  jet.y+=200;tick(4)
  assert(!mesh.visible)
  for(let i=1;i<=12;i++){jet.y+=95/60;tick(4+i/60)}
  assert(mesh.visible)
  tick(4.3,true);assert(!mesh.visible)
  tick(4.4);assert(!mesh.visible)
  Object.assign(jet,{air:true,flares:2,flare:0,seats:[null],speed:60,x:30,y:45,z:90})
  dispense(jet,4.41)
  jet.speed=0
  tick(4.92)
  assert(mesh.visible&&mesh.geometry.drawRange.count>40)
  assert(mesh.geometry.attributes.position.array.every(Number.isFinite))
  tick(8)
  assert(!mesh.visible)
  trails.dispose()
  const root=new T.Group(),a={v:{...v,type:'jeep'},seat:0}
  let calls=0,target=null
  const rear=rearView(T,{getRenderTarget:()=>target,setRenderTarget:x=>target=x,
    render(){assert(target&&!camera.visible);calls++}},scene,camera,root)
  rear.prepare(a,true,0);rear.render()
  assert.equal(root.children.length,0)
  for(let i=0;i<60;i++){rear.prepare(a,false,i/60);rear.render()}
  assert.equal(calls,12);assert(!target&&camera.visible)
  a.seat=1;rear.prepare(a,false,1);rear.render()
  assert.equal(calls,12);assert(root.children.every(o=>!o.visible))
  rear.dispose();assert(!root.children.length)
}
for(const hz of [30,60,144]){
  const input={r:0},boat={x:-933,y:919,seats:[{input}],yaw:.4,speed:22}
  assert.equal(steer(boat,0),0)
  input.r=1
  let low=1,high=-1
  for(let i=0;i<hz*3;i++){
    boat.y+=boat.speed/hz
    const q=flotation(boat,i/hz)
    assert.equal(flotation(boat,i/hz),q)
    assert(Math.abs(q.pitch)<.2&&Math.abs(q.bank)<.25&&Math.abs(q.heave)<.4)
    low=Math.min(low,q.heave);high=Math.max(high,q.heave)
  }
  assert(high-low>.02&&steer(boat,3)>.99)
  assert.equal(flotation(boat,3,true).heave,0)
  boat.x=8192;boat.speed=0
  assert.equal(swell(boat.x,boat.y,3),0)
  assert.equal(flotation(boat,3).heave,0)
  const controls={pitch:1,roll:-1,r:1},jet={seats:[{input:controls}]}
  const servo=deflection(jet,0)
  for(let i=1;i<=hz;i++)deflection(jet,i/hz)
  assert.ok(servo.pitch>.33&&servo.roll<-.37&&servo.yaw>.33)
  jet.seats[0]=null
  for(let i=1;i<=hz;i++)deflection(jet,1+i/hz)
  assert.ok(Math.abs(servo.pitch)+Math.abs(servo.roll)+Math.abs(servo.yaw)<.0001)
  const v={seats:[null],z:0}
  const state=rotorDrive(v,0)
  assert.equal(state.speed,0)
  v.seats[0]={}
  for(let i=1;i<=hz;i++)rotorDrive(v,i/hz)
  assert.equal(state.speed,1)
  const phase=state.angle
  v.seats[0]=null
  rotorDrive(v,1)
  assert.equal(state.angle,phase)
  for(let i=1;i<=hz*3;i++)rotorDrive(v,1+i/hz)
  assert.equal(state.speed,0)
  assert.ok(Math.abs(state.angle-(.4+16*(1-.85/2+2.8/2)))<1e-8,'Rotor phase depends on display Hz')
}
const resources=new Set(),released=new Set()
let renders=0,cleared=0,armed=false
const peaks={},counts={}
let target=null,passes=0,resolves=0,multisample=false,lastBuffer
let cannon,water,grid,grassCount,grassDrawn,checkOrigin=false,originChecks=0,worstError=0
let rain,marks,windows,muzzleLight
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
    if(camera.name==='jeep mirrors'){
      assert(target?.isWebGLRenderTarget&&target.width===420&&target.height===120)
      assert(!arena.camera.visible,'Cabin must be hidden while sampling the rear view')
      track(target);mirrorPasses++
      return
    }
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
        const casts=o.parent===scene&&o.name!=='tuft'&&(o.material.isMeshLambertMaterial||o.name==='glazing'||o.name==='pane')
        assert.equal(camera.layers.test(o.layers),!!casts)
      })
      return
    }
    if(multisample){
      assert.equal(target?.samples,multisample)
      lastBuffer=target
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
    grassDrawn=grassCount=0
    scene.updateMatrixWorld()
    muzzleLight=scene.getObjectByName('Metro muzzle light')
    scene.traverse(o=>{
      if(!o.isMesh)return
      track(o.geometry);track(o.material);track(o.material.uniforms?.tile?.value)
      if(o.material.uniforms?.wakes)water=o.material.uniforms
      if(o.name==='rain')rain=o
      if(o.name==='residue')marks=o
      if(o.name==='window')windows=o
      if(o.material.uniforms?.wakes&&o.geometry.type==='PlaneGeometry')grid=o
      if(o.name==='tuft'){
        grassCount++
        if(o.visible)grassDrawn++
      }
      if(!o.isInstancedMesh)return
      track(o)
      assert.ok(o.count<=o.instanceMatrix.count)
      if(o.instanceMatrix.usage!==T.DynamicDrawUsage){
        assert.equal(o.count,o.instanceMatrix.count)
        if(!staticChecked.has(o)){
          staticChecked.add(o)
          assert(o.instanceMatrix.array.every(Number.isFinite),o.name)
        }
        return
      }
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
      if(checkOrigin==='tankHmg')assert.equal(starts.length,1,'Tank HMG must leave the muzzle as one unbroken streak')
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
const staticChecked=new Set()
let mirrorPasses=0
let arena=world({T,renderer},wakeTerrain)
// Exercise the instrument pass at both aspect ratios without a WebGL context.
const gauge=new Proxy({},{
  get(obj,key){
    if(key==='fillText')return (label,x,y)=>{
      assert.ok(Number.isFinite(x+y));captions.push(label)
      if(paintLog)paintLog.push({label:String(label),x,y,color:obj.fillStyle})
    }
    if(key==='fillRect'&&paintLog)return (x,y,w,h)=>paintLog.push({x,y,w,h,color:obj.fillStyle})
    if(key==='createRadialGradient'||key==='createLinearGradient')return ()=>({addColorStop(){}})
    return (...args)=>assert.ok(args.every(n=>typeof n!=='number'||Number.isFinite(n)),String(key))
  }
})
const captions=[]
let paintLog
function readHud(m,third,width,height){
  captions.length=0
  hud({clientWidth:width,clientHeight:height,getContext:()=>gauge},m,false,third,arena.camera,T,arena.zoom)
  return captions.join(' ')
}
function draw(m,third,zoom,held=zoom){
  const a=m.me
  const handheld=!a.v||['boat','jeep'].includes(a.v.type)&&a.seat>=2&&(!third||zoom)
  const longScope=a.role===3&&(!a.slot||a.slot===5)||a.role===1&&a.slot===2
  armed=handheld&&!a.drop&&!a.down&&!(zoom&&longScope)&&!!a.ammo[a.slot]
  inCockpit=a.v?.type==='jet'&&!third
  inStation=!third&&(['tank','gunship','lift'].includes(a.v?.type)||a.v?.type==='jeep'&&a.seat<2)
  const calls=randomCalls
  arena.draw(m,third,held)
  if(inStation){
    if(!zoom)assert.equal(arena.camera.fov,a.v.type==='tank'?a.seat?65:51:a.v.type==='gunship'&&a.seat?47:72)
    stationDisplay(gauge,a,renderer.domElement.width,renderer.domElement.height,m.t)
  }else if(!zoom)assert.equal(arena.camera.fov,72)
  assert.equal(randomCalls,calls,'Renderer consumed the match RNG')
}
// Inspect real canvas operations for both factions, including switching
// teams on the deployment screen before replacing the preview match.
assert.deepEqual(factions,['Alliance','Horde'])
for(const team of [0,1]){
  const enemy=1-team
  assert.equal(teamColor(team,team),'#64bafa')
  assert.equal(teamColor(enemy,team),'#ff7764')
  assert.equal(teamColor(null,team),'#f3faf7')
  assert.equal(captureBar(team*2-1,team),-1)
  for(const battle of [start,metro.start]){
    const m=battle(team,0,false,1,undefined,rng)
    assert(m.units.every(b=>b.human||b.name.startsWith(factions[b.team])))
    m.tickets[team]=413;m.tickets[enemy]=397
    m.flags.forEach((p,i)=>{p.owner=i?null:team;p.bar=i?0:team*2-1})
    paintLog=[]
    readHud(m,true,1280,720)
    for(const [id,tickets,color,left] of [[team,413,friendly.hud,true],[enemy,397,hostile.hud,false]]){
      for(const label of [factions[id].toUpperCase(),String(tickets)]){
        const draw=paintLog.find(op=>op.label===label&&op.y<55)
        assert.equal(draw.color,color)
        assert.equal(draw.x<640,left)
      }
    }
    assert(paintLog.some(op=>op.label==='A'&&op.y===50&&op.color===friendly.hud))
    assert(paintLog.some(op=>op.y===63&&op.w<0&&op.color===friendly.hud))
    for(const viewer of [team,enemy]){
      paintLog=[]
      chart({clientWidth:760,clientHeight:540,getContext:()=>gauge},m,viewer,null)
      const i=paintLog.findIndex(op=>op.label==='A')
      assert.equal(paintLog[i-2].color,teamColor(team,viewer))
    }
    paintLog=null
    if(m.metro){
      const bands=[]
      m.metro.terrain.build({box:(x,y,z,w,d,h,color)=>{
        if(Math.abs(y)===165&&w>15&&h===.47)bands.push([Math.sign(y),color])
      },tube(){},streak(){},shade(){}})
      assert.deepEqual(bands,[[-1,team===0?friendly.paint:hostile.paint],[1,team===1?friendly.paint:hostile.paint]])
    }
  }
  const paints=new Set()
  const p=new Proxy({viewerTeam:team},{get:(obj,key)=>obj[key]??((...args)=>paints.add(args[6]))})
  for(const [id,style] of [[team,friendly],[enemy,hostile]]){
    paints.clear()
    soldier(p,{team:id,i:1,role:0,drop:true},true,0,0,0)
    assert(paints.has(style.cloth)&&paints.has(style.paint))
    paints.clear()
    distantVehicle(p,{type:'jeep',model:1-id,seats:[null,{team:id}],x:0,y:0,z:0},0,true)
    assert(paints.has(style.paint))
  }
}
console.log('Alliance and Horde · perspective, previews, tickets, flags, uniforms and captured vehicles passed')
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
        selectMount(a,1);act(m,a,{fire:true},1/60)
        assert.equal(a.firedWeapon,'Coax')
        const dual=readHud(m,false,1280,720)
        assert.match(dual,/CANNON\s+4\.0s/)
        assert.match(dual,/READY/)
        assert.doesNotMatch(dual,/LOADING/)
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
      draw(m,false,false);draw(m,false,!a.reload,true)
    }
    a.slot=0;a.down=15
    draw(m,false,false)
  }
  renderer.domElement={width:390,height:844}
}
// Validate the uniforms uploaded for the real boat, including idle contact
// and reverse thrust. The raised camera is only for the unarmed driver.
{
  const m=start(0,0,false,1,undefined,rng,'boat'),a=m.me,v=a.v
  m.vehicles=[v]
  for(const o of [v,a])Object.assign(o,{x:-674,y:-303,z:0,yaw:0,pitch:0})
  renderer.domElement={width:1280,height:720}
  draw(m,false,false)
  assert.ok(arena.camera.position.y>eye(a)+.25)
  assert.equal(water.wakeCount.value,1)
  const course=water.wakes.value[0],trail=water.flow.value[0]
  assert.equal(trail.x,0)
  const idle=counts.puff
  v.speed=24
  m.t+=1/60;draw(m,true,false)
  assert.equal(course.w,1)
  assert.equal(trail.x,1)
  assert.ok(counts.puff>idle)
  v.yaw=.02
  m.t+=1/60;draw(m,true,false)
  assert.ok(trail.y<0)
  v.speed=-12
  m.t+=1/60;draw(m,false,true)
  assert.ok(course.w<-.99&&trail.x===.5&&trail.y===0)
  v.speed=0
  m.t+=1/60;draw(m,true,false)
  assert.ok(trail.x===0&&trail.y===0&&counts.puff===idle)
  board(a,v,1)
  draw(m,false,true)
  assert.equal(arena.camera.position.y,eye(a))
  v.hp=0
  draw(m,true,false)
  assert.equal(water.wakeCount.value,0)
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
// Cross water, the carrier, a level runway and a slope without changing
// sea-level altitude. The VSI should stay at zero throughout.
{
  const m=start(0,0,false,1,undefined,rng,'jet'),a=m.me
  for(const [x,y,height] of [[-900,650,2],[-700,670,42],[100,-335,42],[167,380,42]]){
    const z=height-ground(x,y)
    for(const o of [a,a.v])Object.assign(o,{x,y,z,climb:0})
    for(const third of [true,false]){
      draw(m,third,false)
      const display=readHud(m,third,1280,720)
      assert.ok(display.includes('MSL '+height+' m'))
      assert.ok(display.includes(Math.round(z)+' m')&&display.includes('V/S 0.0 m/s'))
    }
  }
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
  assert.equal(counts.glazing,6+counts.wing)
  assert.ok(counts.armour>=10)
  // Keep every vehicle in the frustum and put all 63 other soldiers
  // close enough for equipment, individual boots, contact and camo.
  for(const v of m.vehicles)v.seats.fill(null)
  let n=0
  for(const a of m.units)if(a!==m.me){
    Object.assign(a,{x:(n%9-4)*1.6,y:-389+Math.floor(n/9)*2,z:0,yaw:Math.PI,
      v:null,seat:-1,input:{f:1,r:.3,run:true},slot:0})
    n++
  }
  assert.equal(n,63)
  for(let i=0;i<38;i++){
    m.t+=1/30
    for(const a of m.units)if(a!==m.me){
      a.low=i>6&&i<15;a.prone=i>=15&&i<25
      if(i===25){a.hit=m.t+.4;a.down=m.t+15;a.hp=0}
    }
    draw(m,false,false)
    assert.ok(counts.fabric>=63*10)
  }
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
  assert.ok(peaks.sparks>=5&&peaks.plume>=5,'tank vents and ignition should reach both shader batches')
  assert.equal(fx.sounds.filter(e=>e.kind==='reload').length,3)
}
{
  const m=start(1,0,false,1,undefined,rng)
  for(const o of buildings){
    for(const z of [0,o.h]){
      Object.assign(m.me,{x:o.x,y:o.y-2,z,yaw:0,pitch:0})
      draw(m,false,false)
      assert(terrainGrid(grid))
      assert(grassCount>0&&grassDrawn<grassCount)
    }
  }
  Object.assign(m.me,{x:-349,y:-209,z:0})
  draw(m,false,false)
  assert(grassDrawn>0)
  m.me.z=160
  draw(m,false,false)
  assert.equal(grassDrawn,0)
  function terrainGrid(grid){
    const {occlusion,position}=grid.geometry.attributes
    return occlusion.count===position.count&&position.count>1000&&
      Math.abs(arena.camera.position.x-grid.position.x)<=.801&&
      Math.abs(arena.camera.position.z-grid.position.z)<=.801
  }
}
{
  const m=start(1,0,false,1,undefined,rng),o=buildings[0]
  m.fx=feedback()
  Object.assign(m.me,{x:o.x,y:o.y-14,yaw:0,pitch:0,z:0})
  m.t=220.12;draw(m,false,false)
  assert(rain.visible&&water.climate.value.w>.97)
  assert.equal(windows.count,72)
  const initial=windows.instanceMatrix.array.slice()
  const before=new Map()
  for(const mesh of staticChecked)if(mesh.name==='box'||mesh.name==='tube'||mesh.name==='rock')
    before.set(mesh,mesh.instanceMatrix.array.slice())
  const changed=name=>[...before].some(([mesh,data])=>mesh.name===name&&data.some((n,i)=>n!==mesh.instanceMatrix.array[i]))
  m.me.y=o.y;m.t+=.4;draw(m,false,false)
  assert(!rain.visible)
  const x=o.x+2.556
  m.traces=[{start:{x,y:o.y-8,z:9.7},point:{x,y:o.y,z:9.7},length:8,drop:.01,duration:.03,time:m.t-.08}]
  draw(m,false,false);draw(m,false,false)
  assert.equal(m.fx.sounds.filter(s=>s.kind==='glass').length,1)
  assert.notDeepEqual(windows.instanceMatrix.array,initial)
  const v={type:'tank',hp:80,x:149,y:601,z:0,yaw:0}
  m.fx.blast({x:144,y:606,z:8},6.4,m.t)
  m.t+=.2;draw(m,false,false)
  assert(changed('box')&&changed('tube')&&changed('rock'))
  assert(marks.visible&&marks.geometry.attributes.stamp.array.includes(1))
  m.t+=2;draw(m,false,false)
  const tank=m.vehicles.find(o=>o.type==='tank'&&o.hp)
  Object.assign(tank,v)
  for(let j=0;j<5;j++){
    tank.y+=1.5;m.t+=.18
    draw(m,false,false)
  }
  const stamp=marks.geometry.attributes.stamp
  assert(stamp.array.some((n,i)=>i%4===2&&n===2))
  assert(marks.geometry.attributes.position.array.every(Number.isFinite))
  m.t+=78;m.fx.advance(m);draw(m,false,false)
  assert(!marks.visible)
  m.traces=[];m.fx=feedback();m.t=0;draw(m,false,false)
  assert.deepEqual(windows.instanceMatrix.array,initial)
  assert(!changed('box')&&!changed('tube')&&!changed('rock')&&!marks.visible)
}
{
  const m=start(0,0,false,1,undefined,rng),tape=recorder(m)
  for(let i=0;i<275;i++){step(m,1/60);tape.record()}
  draw(m,true,false)
  const camera=photoCamera(arena.camera)
  const original={x:m.me.x,y:m.me.y,t:m.t}
  hurt(m,m.me,m.units[32],250);tape.record()
  inStation=inCockpit=armed=false
  for(let i=0;i<=12;i++){
    const shot=tape.sample(tape.duration()*i/12)
    arena.draw(shot.match,true,false,1/60,shot.camera)
    assert.equal(arena.camera.fov,62)
  }
  camera.fov=94
  arena.draw(m,true,false,1/60,camera)
  assert.equal(arena.camera.fov,94)
  assert.deepEqual(original,{x:m.me.x,y:m.me.y,t:m.t})
}
arena.dispose()
assert.equal(cleared,1)
assert(mirrorPasses>0)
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
assert.equal(samplesFor(renderer,false),0)
assert.equal(samplesFor(renderer,true,true),2)
assert.equal(samplesFor({...renderer,domElement:{width:3840,height:2160}},true),2)
assert.equal(samplesFor(renderer,4,true),4)
assert.equal(samplesFor({...renderer,capabilities:{maxSamples:2,isWebGL2:true}},4),2)
multisample=4
const trainingMotion={matches:false}
arena=world({T,renderer,reduced:trainingMotion},training.terrain)
for(const [course,title] of [['evasion','EVADE'],['strike','STRIKE'],['carrier','RECOVERY'],['dogfight','INTERCEPT']]){
  const m=training.start({...training.defaultKit(),station:'jet',course})
  const v=m.me.v
  for(let i=0;i<200;i++)training.step(m,1/60,{})
  v.radar=true
  v.gLoad=8
  for(const third of [true,false])for(const [w,h] of [[1280,720],[390,844],[667,375]]){
    renderer.domElement={width:w,height:h}
    draw(m,third,false)
    const display=readHud(m,third,w,h)
    assert.ok(display.includes(title)&&display.includes('850 M'),display)
    if(course==='evasion')assert.match(display,/MISSILE.*O’CLOCK/)
    if(course==='strike')assert.match(display,/RELEASE IN/)
    if(course==='carrier')assert.match(display,/ALIGNED/)
    if(course==='dogfight')assert.match(display,/BANDIT/)
  }
}
renderer.domElement={width:1280,height:720}
{
  const m=training.start({...training.defaultKit(),station:'gunship'})
  m.me.v.ammo.Rockets=1
  training.step(m,1/60,{fire:true})
  draw(m,true,false)
  assert.match(readHud(m,true,1280,720),/Reload +5.0s/)
}
for(const team of [0,1]){
  const m=training.start({...training.defaultKit(),station:'jet',course:'circuit',team})
  const a=m.me
  for(const [z,status] of [[0,'DOWN'],[12.5,'IN TRANSIT'],[24,'UP']]){
    a.z=a.v.z=z
    assert.equal(gearExtension(a.v),z===0?1:z===24?0:.5)
    draw(m,true,false)
    draw(m,false,false)
    const display=readHud(m,false,1280,720)
    assert.ok(display.includes(status))
    assert.match(display,/ISLAND CIRCUIT.*GATE 1 \/ 9/)
    assert.match(display,/STORES.*GATLING/)
  }
  for(const [width,height] of [[1920,1080],[1024,768],[960,540],[667,375],[390,844]]){
    const panel=jetPanel(width,height)
    if(panel.wide)assert.ok(width/2-panel.offset-panel.width/2>252)
    renderer.domElement={width,height}
    a.mount=3;a.v.throttle=.84;a.v.yaw=a.yaw=Math.PI
    draw(m,false,false)
    const display=readHud(m,false,width,height)
    assert.equal(display.includes('STORES'),panel.wide)
    assert.ok(display.includes('84%')&&display.includes('14'))
    assert.doesNotMatch(display,/NaN|undefined/)
    m.field.plan(gauge,m,m.team,null,width,height,false)
  }
  renderer.domElement={width:1280,height:720}
}
{
  const m=training.start({...training.defaultKit(),station:'jet'})
  const a=m.me
  for(const y of [-555,-554,-254]){
    for(const o of [a,a.v])Object.assign(o,{y,z:335,pitch:-.485})
    draw(m,true,false)
    assert.ok(arena.camera.near>=.9)
    assert.equal(target,null)
    const display=readHud(m,true,1280,720)
    assert.match(display,/AGL/)
    assert.ok(display.includes('MSL '+(y< -440?335:338)+' m'))
  }
  draw(m,false,false)
  a.v.climb=-8
  assert.match(readHud(m,false,667,375),/AGL 335 m +V\/S -8.0 m\/s/)
  assert.equal(arena.camera.near,.055)
  for(const value of [2,0,4,true]){
    const old=lastBuffer
    arena.setAntialias(value)
    assert.ok(released.has(old),'Release previous AA buffer on mode change')
    multisample=value===true?4:value
    draw(m,false,false)
    assert.equal(arena.samples,multisample)
    assert.equal(target,null)
  }
}
{
  const m=training.start()
  m.random=()=>.5
  for(let i=0;i<10;i++)training.step(m,1/60,{fire:true})
  draw(m,false,false)
  for(const [w,h] of [[390,844],[1280,720],[667,375]]){
    const display=readHud(m,false,w,h)
    assert.match(display,/GROUP/)
    assert.match(display,/Spread|SPREAD/)
    assert.doesNotMatch(display,/NaN/)
  }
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
// Hold aim through a full magazine change on every primary and sidearm.
// The centre ray must clear the actual rendered sight, even after racking.
let sights=0
const bodies=new Map()
for(const team of [0,1])for(const role of [0,1,2,3])for(const slot of [0,1]){
  const m=training.start({...training.defaultKit(),team,role}),a=m.me
  a.slot=slot
  const w=a.ammo[slot],duration=w.gun[7]
  draw(m,false,true)
  a.reload=1+duration
  for(const u of [.1,.22,.34,.445,.49,.61,.72,.805,.93]){
    m.t=1+duration*u
    draw(m,false,false,true)
    assert.equal(arena.zoom,0)
    const fixed=arena.camera.children[0].children.filter(mesh=>mesh.visible&&!mesh.isInstancedMesh)
    assert.equal(fixed.length,slot===1||w.name==='M249'?2:1,w.name+' active receiver assemblies')
    const body=fixed.find(mesh=>mesh.name.startsWith('Receiver '))
    assert.ok(body,w.name)
    if(!bodies.has(w.name)){
      const g=body.geometry
      assert(g.index.count/3<6000,w.name+' triangle budget')
      for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite),w.name)
      if(!slot&&role===3){
        const eye=new T.Raycaster(new T.Vector3(0,.12,.16),new T.Vector3(0,0,-1))
        const lens=eye.intersectObject(new T.Mesh(g,body.material),false)[0]
        assert.ok(lens&&g.attributes.stockFinish.getX(lens.face.a)===glass,w.name+' exposed ocular lens')
      }
      bodies.set(w.name,g)
    }
    assert.equal(body.geometry,bodies.get(w.name),w.name+' reused body')
  }
  a.reload=0;m.t+=.55
  draw(m,false,true)
  assert.equal(arena.zoom,1)
  const root=arena.camera.children[0]
  if(!root.visible){assert.ok(!slot&&role===3);continue}
  const ray=new T.Raycaster()
  ray.setFromCamera({x:0,y:0},arena.camera)
  for(const mesh of root.children){
    if(!mesh.visible||mesh.material.transparent)continue
    if(mesh.isInstancedMesh)mesh.computeBoundingSphere()
    else mesh.geometry.computeBoundingSphere()
    assert.equal(ray.intersectObject(mesh,false).length,0,w.name+' sight blocked by '+mesh.name)
  }
  sights++
}
assert.equal(new Set(bodies.values()).size,12)
console.log(sights,'open-sight clearance tests, both scopes and 12 cached firearm bodies')
// Drive a real HMG lockout. The steam moves independently of the flash
// and the HUD follows the physical gun across a seat change.
{
  const m=training.start({...training.defaultKit(),station:'tank'}),a=m.me
  board(a,a.v,1)
  // Inspect the uploaded barrel colour independently of the heat model.
  function barrelColor(third){
    const tubes=third?arena.camera.parent.children.find(o=>o.name==='tube'&&o.instanceMatrix?.usage===T.DynamicDrawUsage):
      arena.camera.getObjectByName('crew station').getObjectByName('tube')
    const matrix=new T.Matrix4(),color=new T.Color()
    for(let i=0;i<tubes.count;i++){
      tubes.getMatrixAt(i,matrix)
      const scale=new T.Vector3().setFromMatrixScale(matrix)
      if(Math.abs(scale.y-(third?1.14:1.152))<.0001&&Math.abs(scale.x-.089)<.0001){
        tubes.getColorAt(i,color)
        return color
      }
    }
    assert.fail('Missing HMG barrel')
  }
  draw(m,false,false)
  const cold=barrelColor(false)
  for(let i=0;i<120;i++)training.step(m,1/60,{fire:true})
  draw(m,false,false)
  assert.ok(!mountCooling(a,m.t)&&barrelColor(false).r>cold.r)
  for(let i=0;i<360&&!mountCooling(a,m.t);i++)training.step(m,1/60,{fire:true})
  const vent=mountCooling(a,m.t)
  assert.ok(vent&&Math.abs(vent.left-2.5)<1e-6)
  draw(m,false,false)
  const steam=arena.camera.getObjectByName('crew station').getObjectByName('puff')
  assert.equal(steam.count,5)
  assert.match(readHud(m,false,1280,720),/COOLING  2\.5s/)
  const peak=barrelColor(false)
  assert.ok(peak.r>.95&&peak.g<.1&&peak.b<.01)
  const z=steam.instanceMatrix.array[13]
  trainingMotion.matches=true
  draw(m,false,false)
  assert.equal(steam.count,0)
  trainingMotion.matches=false
  m.t+=.3;draw(m,false,false)
  assert.notEqual(steam.instanceMatrix.array[13],z)
  assert.match(readHud(m,false,1280,720),/COOLING/)
  draw(m,true,false)
  assert.match(readHud(m,true,640,360),/COOLING/)
  board(a,a.v,0)
  assert.equal(mountCooling(a,m.t),null)
  board(a,a.v,1)
  assert.ok(mountCooling(a,m.t))
  draw(m,false,false)
  assert.equal(steam.count,5)
  draw(m,true,false)
  assert.ok(barrelColor(true).r>.8)
  const warm=counts.puff
  m.t+=1;draw(m,false,false)
  const fading=barrelColor(false)
  assert.ok(cold.r<fading.r&&fading.r<peak.r)
  m.t+=1.3;draw(m,true,false)
  assert.ok(barrelColor(true).r<.05)
  assert.equal(warm-counts.puff,5)
  draw(m,false,false)
  assert.equal(steam.count,0)
  assert.ok(barrelColor(false).equals(cold))
  assert.doesNotMatch(readHud(m,false,1280,720),/COOLING/)
}
// Inspect the uploaded instance transforms, independent of the muzzle map.
// Exercise the very first segment and the next one after the tail leaves.
for(const [station,seat,slot,role,mount,team=0] of [
  ...[0,1].flatMap(team=>[[0,0],[0,1],[0,2],[0,3],[1,0],[1,3]].map(
    ([slot,role])=>['foot',0,slot,role,0,team])),
  ['tank',1],['jeep',1],['boat',1],
  ['boat',2,0,0],['lift',1],['aa',0,0,0,1],['tank',0,0,0,1],['gunship',1],['jet',0]
]){
  const m=training.start({...training.defaultKit(),team,station,role:role||0})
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
    checkOrigin=station==='tank'&&seat===1?'tankHmg':true
    if(!a.v||station==='boat'||seat&&['jeep','tank','lift'].includes(station)){
      draw(m,false,false)
      if(!a.v&&(role!==3||slot===1)||station==='boat'||['jeep','tank'].includes(station))draw(m,false,true)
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
  if(m.me.v){
    const v=m.me.v
    for(let seat=0;seat<v.seats.length;seat++){
      if(seat)assert(board(m.me,v,seat))
      for(const third of [false,true]){
        draw(m,third,false)
        const fov=arena.camera.fov
        draw(m,third,true)
        assert(arena.camera.fov<fov,station+' seat '+seat+' zoom')
        for(const [w,h] of [[1280,720],[390,844]])readHud(m,third,w,h)
      }
    }
  }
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
assert.equal(grassCount,0)
assert.equal(grid.geometry.attributes.position.count,4)
assert.ok(resolves>=100&&!target)
{
  const m=metro.start(1,0,false,1,undefined,rng)
  m.fx=feedback();m.traces=[]
  // Exercise the browser-only atlas packer offline, including removal of
  // signage anchored to the destructible ticket booth.
  const group=new T.Group(),paper={getContext:()=>gauge}
  const print=stationPrint(T,group,m.metro,signs,paper)
  const [fixed,booth]=group.children
  assert.equal(fixed.material,booth.material)
  track(fixed.material);track(fixed.material.map)
  for(const mesh of group.children){
    const {geometry}=mesh,{uv,position}=geometry.attributes
    track(geometry)
    assert(position.data.array.every(Number.isFinite))
    assert(position.count>0&&position.count%6===0)
    for(let i=0;i<uv.count;i++)assert(uv.getX(i)>0&&uv.getX(i)<1&&uv.getY(i)>0&&uv.getY(i)<1)
  }
  const kiosk=m.metro.boxes.find(b=>b.kind==='booth')
  kiosk.gone=true;print.update(true)
  assert(fixed.visible&&!booth.visible)
  kiosk.gone=false;print.update(false)
  assert(booth.visible)
  const signsBatch=group.children[2].geometry,all=signsBatch.drawRange.count
  const ad=m.metro.boxes.find(b=>b.kind==='ad')
  const oldBoard=signsBatch.index.array[all-48]
  ad.gone=true;print.update(true)
  assert.equal(signsBatch.drawRange.count,all-12)
  assert.equal(signsBatch.index.array[all-60],oldBoard+12)
  ad.gone=false;print.update(false)
  assert.equal(signsBatch.drawRange.count,all)
  print.dispose()
  const reduced={matches:false}
  arena=world({T,renderer,reduced},m.metro.terrain)
  Object.assign(m.me,{x:m.metro.x+7,y:5,yaw:0,pitch:0,fired:0,firedSlot:0})
  m.t=.01
  draw(m,false,false)
  assert(muzzleLight?.isPointLight&&muzzleLight.intensity>0&&muzzleLight.distance<6)
  assert(muzzleLight.position.distanceTo(arena.camera.position)<2)
  reduced.matches=true;draw(m,false,false);assert.equal(muzzleLight.intensity,0)
  reduced.matches=false;m.t=.1;draw(m,false,false);assert.equal(muzzleLight.intensity,0)
  const foe=m.units.find(a=>a.team!==m.team),friend=m.units.find(a=>a!==m.me&&a.team===m.team)
  m.t=4;m.me.inv=friend.inv=0
  hurt(m,m.me,foe,100)
  hurt(m,friend,foe,100)
  m.t+=.66;m.fx.advance(m);draw(m,false,false)
  const low=arena.camera.position.y
  assert(Math.abs(low-9.405)<.001&&Math.abs(arena.camera.rotation.z)>.2)
  assert.match(readHud(m,false,1280,720),/Hold Space to skip/)
  const medic=m.units.find(a=>a.hp&&a.team===m.team&&a.role===0)
  Object.assign(medic,{x:m.me.x+1.5,y:m.me.y,slot:5,z:0,input:{patient:m.me,crouch:true,fire:true}})
  assert.match(readHud(m,false,390,844),/Medic en route/)
  act(m,medic,medic.input,1/60)
  m.t+=.25;draw(m,false,false)
  assert.match(readHud(m,false,390,844),/is reviving you/)
  const patient=m.me
  m.me=medic
  assert.match(readHud(m,false,1280,720),/Reviving /)
  m.me=patient
  m.t+=.25;act(m,medic,medic.input,1/60)
  assert(m.me.hp===50&&revive(friend,medic,m.t))
  m.t+=.23;m.fx.advance(m);draw(m,false,false)
  assert(m.fx.bodies.has(friend)&&arena.camera.position.y>low)
  assert.match(readHud(m,false,390,844),/Revived by/)
  m.t+=.66;m.fx.advance(m);draw(m,false,false)
  assert(!m.fx.bodies.has(friend)&&arena.camera.position.y>low+.9)
  const bulb=m.metro.lights.find(b=>b.y===6&&Math.abs(b.x-m.me.x)<5)
  m.metro.hit(bulb);draw(m,false,false)
  for(const p of [...m.metro.bases,...m.flags]){
    Object.assign(m.me,{x:p.x+(p.id==='B'?5:0),y:p.y})
    for(const dark of [false,true]){
      m.metro.dark=dark
      draw(m,false,false)
      for(const [w,h] of [[1280,720],[390,844]])assert.match(readHud(m,false,w,h),/1200/)
    }
  }
  for(const camera of m.metro.cameras){
    armed=inCockpit=inStation=false
    arena.draw(m,true,false,1/60,camera)
  }
  arena.dispose()
}
console.log(resolves,'multisample resolves, flight depth, launcher swaps and AA fallback passed')
assert.equal(released.size,resources.size,'Game-owned GPU resources must be disposed')
console.log('Global Action ·',renders,'view checks and',released.size,'resource disposals passed')
console.log('Dynamic peaks',peaks)
console.log(originChecks,'muzzle checks, worst alignment error', (worstError*1000).toFixed(3),'mm')
