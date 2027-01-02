// node packages/scene/check-lemon-shore.mjs <Three module>
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {create} from './src/global/lemon-bay.js'
import {roads,X} from './src/global/lemon-data.js'
import {shoulders,parcels} from './src/global/lemon-layout.js'
import {ruinEffects} from './src/global/ruin-effects.js'
import {geometry} from './src/global/geometry.js'
import {drive} from './src/global/vehicles.js'
import {segment} from './src/global/config.js'

const T=await import(pathToFileURL(process.argv[2]))
const m=create({random:()=>.5}),f=m.field
assert.equal(shoulders.barriers.length,20)
assert.equal(shoulders.cars.filter(c=>c.police).length,4)
assert.equal(shoulders.cars.filter(c=>!c.police).length,8)
for(const b of shoulders.boxes){
  assert(!parcels.some(o=>Math.abs(o.x-b.x)<(o.w+b.w)/2&&Math.abs(o.y-b.y)<(o.d+b.d)/2))
  assert(!f.clear(b.x,b.y,.1))
}
for(const v of m.vehicles){
  for(const a of v.seats.slice())assert(f.motor.exit(a))
  assert(!f.motor.padBlocked(v))
}
// Hold throttle against an actual burned car, then back away. At contact
// the nose reaches the wreck and no longer slides along a centreline.
const wreck=shoulders.cars.find(o=>o.y>0&&Math.abs(o.x-X+56)<2)
for(const hz of [30,60,144]){
  const game=create({random:()=>.5,ride:'0-0'}),v=game.me.v
  game.t=11
  Object.assign(v,{x:wreck.x,y:wreck.y+5.86,yaw:Math.PI})
  for(let i=0;i<hz*2;i++){game.t+=1/hz;drive(game,v,{f:1},1/hz)}
  const stop=v.y
  assert.equal(v.speed,0)
  assert(stop-wreck.y>4.3&&stop-wreck.y<4.65)
  for(let i=0;i<hz*.4;i++){game.t+=1/hz;drive(game,v,{f:-.24},1/hz)}
  assert(v.y>stop+.61)
}
// Full throttle into a cleared side street on each road. The hull stops
// on the actual building, then reverses. A closed checkpoint still stops it.
for(const s of [-1,1])for(const [u,y,limit] of [[-65,36.82,13.5],[-5,34,33.3],[25,40,37.5]]){
  const game=create({random:()=>.5,ride:'0-0'}),v=game.me.v
  Object.assign(v,{x:X+s*u,y:s*y,yaw:s>0?Math.PI:0})
  game.t=12
  for(let i=0;i<240;i++){game.t+=1/60;drive(game,v,{f:1},1/60)}
  assert(Math.abs(v.y*s-limit)<.15,'stop at '+u+' on road '+s+' got '+v.y*s)
  assert.equal(v.speed,0)
  const stop=v.y
  for(let i=0;i<45;i++){game.t+=1/60;drive(game,v,{f:-.5},1/60)}
  assert((v.y-stop)*s>1)
}
// The open aprons allow a full turn without sliding along a hidden rail.
for(const s of [-1,1]){
  const game=create({random:()=>.5,ride:'0-0'}),v=game.me.v
  const x=X+66*s,y=40*s
  Object.assign(v,{x,y,yaw:0})
  game.t=12
  for(let i=0;i<230;i++){game.t+=1/60;drive(game,v,{r:1},1/60)}
  assert(v.yaw>2*Math.PI&&Math.hypot(v.x-x,v.y-y)<.01)
}
// Use the play solver. Park the other hulls out of this geometry sweep.
for(const v of m.vehicles)v.hp=0
const push=f.motor.constrain
function distance(road,p){
  let best=Infinity
  for(let i=1;i<road.length;i++){
    const a=road[i-1],b=road[i],t=segment(a,b,p)
    best=Math.min(best,Math.hypot(p.x-a.x-t*(b.x-a.x),p.y-a.y-t*(b.y-a.y)))
  }
  return best
}
// Centreline stays drivable even when the two shoulders have different
// setbacks. Off-road poses must stay out of solid scenery after demolition.
for(const b of f.structures)b.gone=true
let attempts=0,open=0
for(const road of roads)for(let i=1;i<road.length;i++){
  const a=road[i-1],b=road[i],len=Math.hypot(b.x-a.x,b.y-a.y)
  const yaw=Math.atan2(b.x-a.x,b.y-a.y)
  for(let j=0;j<len;j+=.5){
    const x=a.x+(b.x-a.x)*j/len,y=a.y+(b.y-a.y)*j/len
    const centre={x,y,yaw,model:Number(x>X)}
    push(centre,x,y)
    assert.equal(centre.x,x);assert.equal(centre.y,y)
    for(const side of [-1,1])for(const turn of [-.58,0,.58]){
      const o={x,y,yaw:yaw+side*Math.PI/2+turn,speed:12,model:centre.model}
      const dx=.137*Math.sin(o.yaw),dy=.137*Math.cos(o.yaw)
      for(let tick=0;tick<120;tick++){
        const ox=o.x,oy=o.y
        o.x+=dx;o.y+=dy;push(o,ox,oy)
      }
      if(distance(road,o)>8)open++
      // clear() uses an axis-aligned square. Inscribe it in the hull
      // so a diagonal corner cannot report a false overlap.
      assert(f.clear(o.x,o.y,1.59/Math.SQRT2),'solid overlap at '+(o.x-X)+','+o.y)
      attempts++
    }
  }
}
assert(open>400)
console.log(shoulders.barriers.length,'barriers, 12 cars, all exits and',attempts,'approaches passed,',open,'beyond 8 m')

const scene=new T.Scene(),sun=new T.DirectionalLight()
sun.position.set(...f.terrain.sun)
scene.fog=new T.FogExp2()
const sea={time:{value:0},tile:new T.DataTexture()}
const geo=geometry(T,scene,sea)
const env=f.terrain.setup(T,scene,new T.HemisphereLight(),sun,{matches:false},{sea,fixed:geo.fixed})
const ferry=scene.getObjectByName('Island ferry')
assert(ferry.children.some(o=>o.isInstancedMesh&&o.count>90))
const floorLight=scene.getObjectByName('Interior light · cafe').material.uniforms.state
const shutters=f.panels.find(b=>b.kind==='shutters'&&b.room==='cafe')
function sample(t){
  sea.time.value=t
  env.update(null,null,m)
  ferry.updateMatrix()
  return ferry.matrix.toArray()
}
const home=sample(0)
assert.equal(floorLight.value,0)
shutters.open=true
const motion=sample(2.73)
assert.equal(floorLight.value,1)
assert.notDeepEqual(home,motion)
shutters.gone=true
assert.deepEqual(sample(0),home)
assert.equal(floorLight.value,2)
shutters.open=shutters.gone=false
assert.deepEqual(sample(2.73),motion)
assert.equal(floorLight.value,0)
const b=f.structures[2],camera={position:{x:b.x,z:-b.y}}
for(const site of f.structures)site.gone=false
function smoke(time){
  const events=[]
  const emit=(...args)=>{assert(args.every(Number.isFinite));events.push(args)}
  ruinEffects({glow:emit,puff:emit,box:emit},m,camera,time,{dust:0xcccccc,burn:24,drift:1.72})
  return events
}
b.crackedAt=2
assert.equal(smoke(1).length,0)
assert(smoke(2.2).length>0)
b.gone=true;b.brokenAt=3
assert.equal(smoke(0).length,0)
const fire=smoke(7)
assert(fire.length>8)
assert.equal(smoke(29).length,0)
assert.deepEqual(smoke(7),fire)
env.dispose();geo.dispose();sea.tile.dispose()
assert.equal(scene.children.length,0)
console.log('Moored craft, interior light transitions, debris, fire expiry, replay seeks and reset passed')
