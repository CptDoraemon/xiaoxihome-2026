// node packages/scene/check-lemon-collapse.mjs <path to the pinned Three module>
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {create} from './src/global/lemon-bay.js'
import {parcels} from './src/global/lemon-layout.js'
import {act,effects} from './src/global/combat.js'
import {feedback} from './src/global/feedback.js'
import {recorder} from './src/global/replay.js'
import {walk} from './src/global/terrain.js'
import {geometry} from './src/global/geometry.js'
import {gridNavigation} from './src/global/navigation.js'

const T=await import(pathToFileURL(process.argv[2]))
const dt=1/60,round=ride=>create({ride,role:1,random:()=>.5})
const m=round(),f=m.field
assert.equal(f.structures.length,8)
const before=structuredClone(parcels)
// Prewarm all flag destinations. Compare the repaired distance fields
// against a fresh full flood after every removal, including diagonal links.
const probes=f.structures.flatMap(b=>[
  {x:b.x,y:b.s-1},{x:b.x,y:b.n+1},{x:b.l-.68,y:b.n+.68},{x:b.r+.68,y:b.s-.68},b])
function verifyRoutes(game){
  const {view,floor,clear,nav}=game.field
  const full=gridNavigation({...view,floor,clear})
  for(const goal of game.flags)for(const a of probes){
    assert.equal(nav.reachable(a,goal),full.reachable(a,goal))
    assert.deepEqual(nav.next(a,goal),full.next(a,goal))
  }
}
verifyRoutes(m)
for(const [id,b] of f.structures.entries()){
  assert.equal(b.structure,id)
  const a={x:b.x,y:b.s-1},goal={x:b.x,y:b.n+1}
  const ray=()=>f.clip(a,goal,f.floor(a.x,a.y)+1.56,f.floor(goal.x,goal.y)+1.56)
  assert(f.clear(a.x,a.y)&&f.clear(goal.x,goal.y))
  assert(!f.clear(b.x,b.y)&&ray()<1)
  const around=f.nav.next(a,goal)
  assert(around&&Math.abs(around.x-a.x)>1)
  m.t+=1
  const at={...a,kind:'at',z:f.floor(a.x,a.y)+.87}
  f.blast({...at,z:b.top+3},5)
  assert(!b.hits)
  f.blast(at,5)
  assert.equal(b.crackedAt,m.t)
  assert(!b.gone&&!f.clear(b.x,b.y)&&ray()<1)
  assert.deepEqual(f.nav.next(a,goal),around)
  m.t+=1;f.blast(at,5)
  assert(b.gone&&f.clear(b.x,b.y)&&ray()===1)
  assert.equal(b.brokenAt,m.t)
  const through=f.nav.next(a,goal)
  assert(through&&Math.abs(through.x-a.x)<.6&&through.y>a.y,'new route '+id)
  const actor={...m.me,...a,z:0,vz:0,yaw:0}
  for(let i=0;i<180&&actor.y<goal.y-.05;i++)walk(actor,{f:1},dt,f)
  assert(actor.y>=goal.y-.05,'walk through '+id)
  m.t+=1;f.blast(at,5)
  assert.equal(b.brokenAt,m.t-1)
  verifyRoutes(m)
}
const together=round()
verifyRoutes(together)
for(const o of together.field.structures)together.field.blast({kind:'C4',x:o.x,y:o.s-.19,z:o.top-1},8)
assert(together.field.structures.every(o=>o.gone))
verifyRoutes(together)
assert.deepEqual(parcels,before)
assert(round().field.structures.every(b=>!b.gone&&!b.hits))
console.log('Eight new routes, ray clearance, walking, blast distance, cache invalidation and reset passed')

for(const [name,shots] of [['rifle',12],['at',2],['ifv',6]]){
  const g=round(name==='ifv'?'0-0':undefined),b=g.field.structures[3],a=g.me
  const pose={x:b.x,y:b.s-6,z:0,yaw:0,pitch:a.v ? .04 : .19}
  Object.assign(a,pose)
  if(a.v)Object.assign(a.v,pose)
  if(name==='at')a.slot=2
  g.fx=feedback();g.traces=[]
  for(let i=0;i<shots;i++){
    g.t=14+i*3
    act(g,a,{fire:true,zoom:true},dt)
    for(let j=0;j<21;j++){g.t+=dt;effects(g,dt)}
    assert.equal(b.hits||0,name==='rifle'?0:(i+1)*(name==='at'?3:1))
    assert.equal(!!b.gone,name!=='rifle'&&i===shots-1)
  }
  assert(g.fx.marks.local.some(e=>e.panel===b)||name==='at')
}

for(const [kind,hits] of [['frag',6],['gl',3],['C4',1]]){
  const event=round(),o=event.field.structures[6]
  const at={kind,x:o.x,y:o.s-.32,z:event.field.floor(o.x,o.s)+.71}
  for(let i=1;i<=hits;i++){
    event.t+=1
    event.field.blast(at,6)
    assert.equal(!!o.gone,i===hits,kind+' hit '+i)
  }
  assert.equal(event.field.structures.filter(b=>b.gone).length,1)
}
const g=round(),b=g.field.structures[6],replay=recorder(g)
const scene=new T.Scene(),tile=new T.DataTexture()
const geo=geometry(T,scene,{tile,time:{value:0}})
geo.fixed(g.field.terrain.build)
const rocks=scene.children.filter(mesh=>mesh.name==='rock')
assert(rocks.length&&rocks.every(o=>o.boundingSphere?.center.y>0),'fixed bounds include hidden rubble')
const effectsBatch={puff(){},box(){}}
function render(match,reduced=false){
  geo.structures(effectsBatch,match,reduced)
  let checksum=0,n=0
  for(const child of scene.children){
    if(!child.isInstancedMesh)continue
    const matrix=child.instanceMatrix.array
    for(let i=13;i<matrix.length;i+=16){
      const y=matrix[i]
      assert(Number.isFinite(y))
      if(y> -190){checksum+=y;n++}
    }
  }
  return [n,checksum]
}
g.t=10;replay.record()
const intact=render(g)
g.t=10.5
g.field.blast({x:b.x,y:b.s-.44,z:11.2,kind:'at'},5)
assert(b.crackedAt&&!b.gone)
const damaged=render(g);replay.record()
assert.notDeepEqual(intact,damaged)
g.t=11
g.items.push({x:b.x,y:b.s-.26,z:11,kind:'C4',a:g.me})
effects(g,dt)
assert(b.gone)
g.t=11.34;replay.record()
const falling=render(g)
const reduced=render(g,true)
g.t=12.4;g.me.hp=0;replay.record()
const rubble=render(g)
assert.notDeepEqual(falling,rubble)
assert.deepEqual(reduced,rubble)
for(const [time,state] of [[0,intact],[.5,damaged],[1.34,falling],[replay.duration(),rubble],[0,intact]])
  assert.deepEqual(render(replay.sample(time).match),state)
assert.deepEqual(render(g),rubble)
assert.deepEqual(render(round()),intact)
geo.dispose();tile.dispose()
console.log('Live rifle, IFV, AT and C4, reversible replay rendering, reduced motion and instance reset passed')
