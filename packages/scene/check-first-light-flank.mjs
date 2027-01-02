import assert from 'node:assert/strict'
import {create,step} from './src/global/first-light.js'
import {previewSector} from './first-light-tour.js'
import {feedback} from './src/global/feedback.js'
import {altitude} from './src/global/elevation.js'

const dt=1/60
function bridge(){
  const g=create({random:()=>.43})
  g.fx=feedback();g.traces=[]
  previewSector(g,1)
  g.t=g.rush.until=30
  g.field.insert()
  for(const a of g.units)Object.assign(a,{hp:0,dead:Infinity})
  return g
}
function stand(a,r,offset=0){
  Object.assign(a,{x:r.x,y:r.y+offset,z:0,vz:0,hp:100,dead:0,yaw:0,think:0})
}
function tick(g,count,input={}){
  for(let i=0;i<count;i++)step(g,dt,input)
}
{
  const g=bridge(),routes=g.field.assaultRoutes
  const hits=[],hit=g.field.hit
  g.field.hit=(o,blast,p,origin,a)=>{hits.push(a);return hit(o,blast,p,origin,a)}
  for(const r of routes){
    assert.equal(r.crew.role,1)
    assert.notEqual(r.breacher.role,1)
    assert(g.field.clear(r.x,r.y,.6))
    assert(g.field.clear(r.exit.x,r.exit.y,.6))
    stand(r.crew,r,-6)
  }
  tick(g,480)
  for(const r of routes){
    assert.equal(r.built,1)
    assert(!r.rider&&!r.crew.climbing&&!r.pane.gone)
    stand(r.breacher,r,-4)
  }
  assert.equal(hits.length,0)
  tick(g,390)
  for(const r of routes){
    assert(r.pane.gone&&!r.breacher.climbing)
    assert(hits.includes(r.breacher)&&!hits.includes(r.crew))
    assert.equal(altitude(r.breacher),26)
  }
}
{
  // Staggered arrivals in the narrow exterior lane must not push builders off station.
  const g=bridge()
  g.field.assaultRoutes.forEach((r,i)=>{
    stand(r.crew,r,-6-i*2)
    r.crew.x-=.8*i
    stand(r.breacher,r,-12-i*2)
    r.breacher.x-=2.6
  })
  tick(g,720)
  for(const r of g.field.assaultRoutes){
    assert.equal(r.built,1)
    assert(r.pane.gone&&!r.rider&&!r.crew.climbing)
    assert.equal(altitude(r.breacher),26)
  }
}
{
  const g=bridge(),r=g.field.assaultRoutes[0],a=g.me
  stand(a,r)
  a.yaw=r.yaw
  tick(g,1,{f:1})
  assert(!a.climbing)
  r.built=1
  tick(g,15,{use:true})
  assert(!a.climbing,'E must not mount a ladder')
  a.yaw=0
  tick(g,1,{f:1})
  assert(!a.climbing,'passing across the foot must not grab the ladder')
  a.yaw=r.yaw
  tick(g,90,{f:1})
  const h=altitude(a)
  assert(h>19&&h<24)
  a.yaw=-1.2;a.pitch=-.48
  tick(g,45)
  assert.equal(altitude(a),h)
  tick(g,15,{f:-1})
  assert(altitude(a)<h&&a.yaw===-1.2&&a.pitch===-.48)
  tick(g,125,{f:1})
  assert(a.climbing?.wait&&!r.pane.gone)
  tick(g,1,{fire:true})
  assert(!r.pane.gone)
  tick(g,175,{f:-1})
  assert(!a.climbing&&!r.pane.gone&&!r.rider)
  stand(a,r);a.yaw=r.yaw
  tick(g,195,{f:1})
  assert(a.climbing?.wait)
  tick(g,1,{fire:true})
  assert(r.pane.gone)
  tick(g,58,{f:1})
  assert(!a.climbing&&!r.rider)
  assert.equal(altitude(a),26)
  stand(a,r);a.yaw=r.yaw
  tick(g,232,{f:1})
  assert(!a.climbing&&!r.rider&&altitude(a)===26)
}
{
  const g=bridge(),r=g.field.assaultRoutes[1]
  stand(r.crew,r)
  tick(g,90)
  const before=r.built
  assert(before>0&&before<1)
  r.crew.hp=0;r.crew.dead=Infinity
  tick(g,120)
  assert.equal(r.built,before)
  assert(!r.pane.gone)
}
console.log('Three engineer-only builds, separate Bot breaches, interrupted build, player strike, descent and pre-broken window passed')
