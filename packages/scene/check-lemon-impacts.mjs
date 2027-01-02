// node packages/scene/check-lemon-impacts.mjs <Three module>
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {create} from './src/global/lemon-bay.js'
import {X} from './src/global/lemon-data.js'
import {shoulders} from './src/global/lemon-layout.js'
import {act,effects} from './src/global/combat.js'
import {feedback} from './src/global/feedback.js'
import {drive} from './src/global/vehicles.js'
import {recorder} from './src/global/replay.js'
import {barrelTravel} from './src/global/ifv.js'
import {wash} from './src/global/battle-art.js'
import {openings} from './src/global/lemon-masonry.js'
import {coverEffects} from './src/global/ruin-effects.js'
import {geometry} from './src/global/geometry.js'

const T=await import(pathToFileURL(process.argv[2]))
const dt=1/60
function round(ride){
  const m=create({ride,random:()=>.5})
  m.t=12;m.fx=feedback();m.traces=[]
  return m
}
const shoot=m=>{act(m,m.me,{fire:true},dt);m.t+=dt;effects(m,dt)}
const panels=(f,id)=>f.boxes.filter(b=>b.propId===id)

// A frontal breach gives a view of the interior but the rear still stops
// rounds. Only two aligned openings let a shot cross the entire house.
for(const axis of [0,1]){
  const m=round(),f=m.field
  for(const b of f.structures){
    const z=b.top-1.81
    // Some party walls have just 35 mm of space to the next house.
    const side=(s,u=0)=>axis?{x:b.x+s*(b.w*.5+.01),y:b.y+u,z}:{x:b.x+u,y:b.y+s*(b.d*.5+.01),z}
    const a=side(-1),c=side(1)
    const hit=(p,source=p)=>f.hit(b,true,p,source)
    hit(a)
    assert(!b.skin&&f.clip(a,b,z,z)<1)
    hit(a)
    const first=b.skin
    assert.equal(f.clip(a,b,z,z),1)
    const face={}
    assert(f.clip(a,c,z,z,0,face)>.75&&face.o===b)
    assert(!f.clear(b.x,b.y))
    hit(c,a)
    assert(f.clip(a,c,z,z)<1,'shooting into a hole cannot pierce two walls at once')
    const shifted=side(-1,1.18)
    hit(shifted)
    assert.equal(f.clip(a,b,z,z),1)
    assert.equal(f.clip(shifted,{...b,x:axis?b.x:shifted.x,y:axis?shifted.y:b.y},z,z),1)
    hit(c)
    assert.equal(f.clip(a,c,z,z),1)
    assert(f.clip(side(-1,-1.53),side(1,-1.53),z,z)<1)
    assert.equal(first.cuts.length,1)
    assert(!b.gone&&!f.clear(b.x,b.y))
    hit(c)
    assert(b.gone&&f.clear(b.x,b.y))
  }
}
{
  const m=round('0-0'),b=m.field.structures[3],a=m.me
  const pose={x:b.x,y:b.s-6,z:0,yaw:0,pitch:.04}
  Object.assign(a,pose);Object.assign(a.v,pose)
  shoot(m);m.t+=.21;shoot(m)
  assert.equal(b.skin.cuts[0].face,0)
  assert.equal(a.firedWeapon,'Autocannon')
  assert.equal(barrelTravel(.026),.232)
  assert(barrelTravel(.08)<.232&&barrelTravel(.08)>0)
  assert.equal(barrelTravel(.18),0)
  const {x,y}=b,camera={position:{x,z:-y}}
  const emit=(...args)=>assert(args.every(Number.isFinite))
  let count=0
  openings({box:emit,tube:emit,shade:emit,puff:emit,wall(...args){emit(...args);count++}},m,camera,m.t)
  assert.equal(count,b.skin.boxes.length-1)
}
console.log('Eight houses on both axes, offset and overlapping hits, back walls and live cannon passed')

{
  const m=round(),f=m.field
  for(const [id,prop] of f.props.entries()){
    const parts=panels(f,id),b=parts[2],point={x:b.x,y:b.y,z:b.z+.56}
    assert.equal(parts.length,5)
    const high=b.z+1.23
    const ray={x:b.x-.25,y:b.y}
    assert(f.clip(ray,b,high,high)<1)
    for(let i=1;i<=8;i++){
      f.strikeProp(b,false,point)
      assert.equal(prop.stage,i===1?0:i<8?1:2)
    }
    assert.equal(f.clip(ray,b,high,high),1)
    assert(f.clip(ray,b,point.z,point.z)<1)
    for(const piece of parts)assert(!piece.gone&&!f.clear(piece.x,piece.y))
  }
  assert.equal(f.props.length,12)
}
{
  const m=round(),f=m.field,b=panels(f,0)[2]
  const p={kind:'frag',x:b.x,y:b.y,z:b.z+.66}
  f.blast(p,8)
  assert.equal(f.props[0].hits,3,'one blast, not five hits on one vehicle')
  assert(f.props.slice(1).every(o=>!o.stage))
  f.blast({...p,kind:'at'},5)
  assert.equal(f.props[0].stage,2)
  const camera={position:{x:p.x,z:-p.y}},sites=f.props.map(()=>p)
  let n=0
  const emit=(...args)=>{assert(args.every(Number.isFinite));n++}
  const fire=time=>coverEffects({box:emit,puff:emit,glow:emit},m,camera,time,sites,19)
  fire(0);fire(33);assert.equal(n,0)
  fire(13);assert(n>0)
}
{
  const m=round(),{x,y,z}=shoulders.cars[0]
  Object.assign(m.me,{x,y:y+5,yaw:Math.PI,pitch:Math.atan2(z+.45-m.field.floor(x,y+5)-1.58,5)})
  shoot(m);m.t+=.2;shoot(m)
  assert.equal(m.field.props[0].stage,1)
}
{
  const m=round('0-0'),a=m.me,v=a.v
  const id=shoulders.cars.findIndex(o=>o.y<0&&Math.abs(o.x-X-56)<2)
  const {x,y}=shoulders.cars[id]
  Object.assign(v,{x,y:y-8,yaw:0})
  Object.assign(a,{x,y:v.y,yaw:0,pitch:-.236})
  shoot(m);assert.equal(m.field.props[id].stage,1)
  m.t+=.22;shoot(m);assert.equal(m.field.props[id].stage,2)
  for(let i=0;i<160;i++){m.t+=dt;drive(m,v,{f:1},dt)}
  assert(v.speed===0&&y-v.y>4.25,'the burned hull still stops the IFV')
}
console.log('All roadside vehicles, grouped blasts, rifle and driver hits, fire expiry and hull contacts passed')

// Seek across a combined change to a car and the tracked vehicle.
// Samples must not share mutable arrays with the next shot or with respawn.
{
  const m=round(),f=m.field,b=panels(f,0)[2],v=m.vehicles[0],a=m.me
  Object.assign(v,{x:X-46,y:40,yaw:0})
  Object.assign(a,{x:X-52,y:40,yaw:Math.PI/2,pitch:.034,inv:0,team:1,slot:0})
  const replay=recorder(m),scene=new T.Scene(),tile=new T.DataTexture()
  const geo=geometry(T,scene,{tile,time:{value:0}})
  geo.fixed(f.terrain.build)
  function render(game){
    geo.structures({},game,false)
    let n=0
    for(const mesh of scene.children)if(mesh.isInstancedMesh)
      for(let i=13;i<mesh.instanceMatrix.array.length;i+=16)if(mesh.instanceMatrix.array[i]>-190)n++
    return n
  }
  replay.record()
  const counts=[render(m)]
  for(let j=1;j<=2;j++){
    m.t+=.5-dt;shoot(m)
    f.strikeProp(b,true,{x:b.x,y:b.y,z:b.z+.6})
    replay.record();counts.push(render(m))
  }
  assert.equal(new Set(counts).size,3)
  assert.equal(v.hp,100)
  assert.equal(v.armorScars.length,2)
  assert(Math.abs(v.armorScars[0].angle+Math.PI/2)<.01)
  for(let i=0;i<12;i++){m.t+=.21;shoot(m)}
  assert.equal(v.armorScars.length,10)
  m.me.hp=0;replay.record()
  f.motor.reset(v);assert.equal(v.armorScars.length,0)
  for(const step of [0,1,2,1,0]){
    const game=replay.sample(step*.5).match
    assert.equal(game.field.props[0].stage,step)
    assert.equal(game.vehicles[0].armorScars.length,step)
    assert.equal(render(game),counts[step])
  }
  assert.equal(render(round()),counts[0])
  let dust=0
  const p={puff(){dust++},box(){}}
  v.speed=8
  wash(p,v,m.t,true);assert.equal(dust,0)
  wash(p,v,m.t,false);assert(dust>0)
  geo.dispose();tile.dispose()
}
console.log('Hull-relative scars, damage cap, reduced motion, replay seeks and new round passed')
