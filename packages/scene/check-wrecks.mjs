import assert from 'node:assert/strict'
import {start,defaultKit} from './src/global/training.js'
import {addVehicle,board,destroy,fleet} from './src/global/vehicles.js'
import {feedback} from './src/global/feedback.js'
import {lossCamera,wreckDuration,rupture,flightTime,turretPose} from './src/global/wreck-motion.js'
import {drawWreck} from './src/global/vehicle-wreck.js'
import {recorder} from './src/global/replay.js'
import {rules} from './src/global/config.js'
import {spawn} from './src/global/rules.js'

let count=0
const verify=(...args)=>{for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v))}
const p=new Proxy({
  pose:o=>{if(o)verify(o.x,o.y,o.z,o.yaw)},
  joint(...args){verify(...args);args.at(-1)()}
},{get:(o,k)=>o[k]??verify})
for(const [type,def] of Object.entries(fleet)){
  const outcomes=new Set()
  for(let seat=0;seat<def[2];seat++)for(const roll of [.14,.91]){
    const m=start(defaultKit()),a=m.me
    const v=addVehicle(m,{x:a.x,y:a.y,owner:a.team},type,0,0)
    if(type==='boat')Object.assign(v,{x:840,y:-740})
    if(v.air){v.z=52;v.speed=43}
    let draws=0
    m.random=()=>{throw Error('Cosmetic effect consumed match RNG')}
    m.fx=feedback(()=>{draws++;return roll})
    assert(board(a,v,seat))
    const history=recorder(m)
    history.record()
    m.t=1
    destroy(m,v,null)
    const w=a.loss
    assert.equal(w,m.fx.wrecks[0])
    assert.equal(draws,1)
    assert.equal(a.v,null)
    assert.equal(a.dead,1+rules.respawn)
    assert.equal(a.deaths,1)
    assert(!lossCamera(m,true))
    const tickets=m.tickets.slice()
    outcomes.add(w.variant)
    const duration=wreckDuration(w)
    assert(duration<rules.respawn)
    let sparks=0,plumes=0
    const probe=Object.create(p)
    probe.sparks=(...args)=>{verify(...args);sparks++}
    probe.plume=(...args)=>{verify(...args);plumes++}
    drawWreck(probe,w,w.time+.24,true,false)
    assert(sparks&&plumes,w.variant)
    sparks=plumes=0
    drawWreck(probe,w,w.time+.24,true,true)
    assert.equal(sparks,0)
    if(w.sea){
      plumes=0
      drawWreck(probe,w,(w.land||w.time)+1,true,false)
      assert.equal(sparks+plumes,0)
    }
    for(let i=0;i<242;i++){
      m.t=1+i/60
      m.fx.advance(m);history.record()
      const camera=lossCamera(m)
      if(m.t<1+duration){
        assert(camera)
        verify(camera.x,camera.y,camera.z,camera.yaw,camera.pitch,camera.roll,camera.fov)
      }else assert(!camera)
      if(i%4===0)drawWreck(p,w,m.t,true,false)
    }
    for(const t of [0,.5,1,2,4,10])drawWreck(p,w,w.time+t,false,true)
    if(w.landing){
      const apex=turretPose(w,rupture+flightTime/2),end=turretPose(w,rupture+flightTime)
      assert(apex.z>w.z+5)
      assert(Math.hypot(end.x-w.x,end.y-w.y)>7)
      assert(Math.abs(end.z-w.landing.floor-.89)<.01)
    }
    assert.deepEqual(m.tickets,tickets)
    assert(history.duration()>duration)
    for(const t of [1.12,history.duration(),1.6]){
      const clip=history.sample(t)
      assert(clip.camera.loss&&clip.camera.replay)
      assert.equal(clip.match.lossFx.wrecks[0].variant,w.variant)
    }
    assert(!history.sample(0).match.lossFx)
    spawn(m,a,v.pad)
    assert(!a.loss)
    count++
  }
  assert.equal(outcomes.size,2)
}
console.log(count,'crew losses, eight hulls, both variants, camera, tickets, reduced motion and replay passed')
