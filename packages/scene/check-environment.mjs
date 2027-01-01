// Map-independent fixtures. Run with node packages/scene/check-environment.mjs
import assert from 'node:assert/strict'
import {destruction,inRadius,outages} from './src/global/destruction.js'
import {boxNormal} from './src/global/surfaces.js'
import {materialEffects} from './src/global/material-effects.js'
import {acousticPath} from './src/global/acoustics.js'
import {effectBudget,renderDetail} from './src/global/render-quality.js'
import {muzzleLight} from './src/global/muzzle-light.js'
import {depthAudit} from './depth-audit.mjs'

const box={x:0,y:1,z:0,w:4,d:2,h:3}
{
  let armed=false,rebuilds=0
  const crate={...box,kind:'supply',breakable:true}
  const gate={...crate,kind:'port',x:20}
  const lamp={x:23,y:1,z:4,kind:'lamp',breakable:true}
  const fixed={...crate,breakable:false}
  const events=[],effects=[]
  const m={t:1,fx:{impact:e=>effects.push(e.type)}}
  const field={nav:{invalidate:()=>rebuilds++}}
  const {hit,blast}=destruction(m,field,{
    targets:[crate,gate,lamp,fixed],
    types:{supply:{hits:2,material:'wood'},port:{enabled:()=>armed,material:'metal'},
      lamp:{point:true,blocks:false,material:'glass'}},
    onBreak:(o,b)=>events.push([o.kind,b])
  })
  hit(crate)
  assert(!crate.gone)
  hit(crate);hit(crate);hit(fixed)
  assert.equal(crate.hits,2)
  assert(!fixed.hits)
  assert.equal(effects.length,0,'bullet arrival already draws the impact')
  const near={x:23,y:1,z:1.5}
  blast(near,1)
  assert(!gate.gone&&!lamp.gone)
  armed=true
  hit(gate)
  blast(near,.9)
  assert(!gate.gone)
  blast(near,1)
  assert(gate.gone&&!lamp.gone)
  blast(lamp,.1);blast(lamp,30)
  assert.deepEqual(events,[['supply',false],['port',true],['lamp',true]])
  assert.deepEqual(effects,['metal','glass'])
  assert.equal(rebuilds,2)
  assert(!fixed.gone)
  assert(!inRadius(near,lamp,2.5)&&inRadius(near,lamp,2.6))
}
{
  const lights=[0,4,8,13].map(x=>({x,y:1}))
  let revision=0
  const power=outages(lights,5,8,()=>revision++)
  power.trip(lights[0],0);power.trip(lights[2],3)
  power.update(8)
  assert.deepEqual(lights.map(l=>l.off),[false,true,true,false])
  power.update(11)
  assert(!lights.some(l=>l.off))
  assert.equal(revision,4)
}
{
  const floor=()=>0
  const {markings,indoorBlast,impact}=materialEffects({floor,ceiling:x=>x>0?4:null})
  const point={x:2,y:1,z:1,time:0,type:'metal'}
  assert.deepEqual(boxNormal(point,box),{nx:1,ny:0,nz:0})
  assert.deepEqual(boxNormal({...point,x:0,y:-2},box,6),{nx:0,ny:-1,nz:0})
  assert.equal(boxNormal({...point,z:3},box).nz,1)
  let ovals=0,sparks=0
  const p={box(){},puff(){},oval(){ovals++},streak(){sparks++}}
  const mark={...point,...boxNormal(point,box)}
  impact(p,mark,.05,true)
  assert(sparks>0)
  assert(indoorBlast(p,{...point,r:4},.3,5))
  assert(!indoorBlast(p,{...point,x:-1,r:4},.3,5))
  const view={viewer:{x:5,y:1,z:1},economy:true,visible:()=>true,focal:500}
  const marks={local:[mark],remote:[{...mark,panel:{gone:true}},{...mark,time:-30}]}
  const m={t:1,fx:{marks}}
  markings(p,m,view)
  assert.equal(ovals,2)
  marks.remote=Array(80).fill(mark)
  ovals=0;markings(p,m,view)
  assert.equal(ovals,48)
  assert(effectBudget(view).impacts<effectBudget().impacts)
  view.viewer.x=0
  ovals=0;markings(p,m,view)
  assert.equal(ovals,0,'back-facing marks')
}
{
  let kind,height
  const field={clip(a,b,z,h,r,cover){height=h;cover.kind=kind;return kind ? .5 : 1}}
  const path=acousticPath(field,{floor:x=>x>10?6:0,thinCover:o=>o.kind==='pane'})
  const ear={x:0,y:0,z:1.7},source={x:4,y:0,z:1.6}
  assert.equal(path(ear,source).gain,1)
  assert(path(ear,{...source,x:12}).gain<1)
  kind='pane'
  const thin=path(ear,source)
  kind='rock'
  const solid=path(ear,source)
  assert(thin.gain>solid.gain&&thin.cutoff>solid.cutoff)
  assert(path(ear,source,true).gain<solid.gain)
  assert.equal(height,.45)
}
{
  const view=renderDetail(),person={x:0,y:32},tank={type:'tank'}
  const camera={position:{x:0,y:2,z:0},matrixWorld:{elements:{8:0,9:0,10:1}},projectionMatrix:{elements:{5:2}}}
  view.update(camera,1000,'Balanced',0)
  assert(view.detailed(person,0))
  person.y=36
  assert(view.detailed(person,0))
  person.y=39
  assert(!view.detailed(person,0))
  assert(view.farVehicle(tank,450,true))
  assert(view.farVehicle(tank,380,true))
  assert(!view.farVehicle(tank,345,true))
  camera.projectionMatrix.elements[5]=4
  view.update(camera,1000,'Balanced',1)
  assert(view.detailed(person,0)&&!view.farVehicle(tank,450,true))
}
{
  let light
  const reduced={matches:false}
  const T={PointLight:class{position={set:(...args)=>{this.xyz=args}}}}
  const flash=muzzleLight(T,{add:o=>{light=o}},{clip:(a,b)=>b.x<2?.5:1},reduced)
  const tips=[1,5,3].map(x=>[{fired:1},{x,y:1,z:1.6}])
  flash(tips,1,box)
  assert.deepEqual(light.xyz,[3,1.6,-1])
  flash(tips,1.1,box)
  assert.equal(light.intensity,0)
  reduced.matches=true;flash(tips,1,box)
  assert.equal(light.intensity,0)
}
{
  const audit=depthAudit(100)
  audit.box(100,0,0,2,2,2,0)
  audit.box(102,0,0,2,2,2,1)
  assert.equal(audit.count,12)
  assert.throws(()=>audit.box(101,0,0,2,2,2,2),/Coplanar faces/)
}
console.log('Environment · damage, outages, normals, marks, acoustics, LOD, flashes and depth passed')
