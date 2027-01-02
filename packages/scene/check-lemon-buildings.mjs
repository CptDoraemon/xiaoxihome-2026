import assert from 'node:assert/strict'
import {create} from './src/global/lemon-bay.js'
import {rooms,roof} from './src/global/lemon-rooms.js'
import {act,effects} from './src/global/combat.js'
import {feedback} from './src/global/feedback.js'
import {walk,vaultPath} from './src/global/terrain.js'
import {dist,bearing} from './src/global/config.js'
import {recorder} from './src/global/replay.js'

const fresh=ride=>create({ride,random:()=>.5})
const m=fresh(),f=m.field,dt=1/60
function cross(a,b){
  const actor={...m.me,x:a.x,y:a.y,z:0,vz:0,yaw:bearing(a,b)}
  for(let time=dist(a,b)/5;time>1e-7;time-=dt)walk(actor,{f:1},Math.min(time,dt),f)
  assert(dist(actor,b)<.01,'Blocked path '+JSON.stringify([a,b,actor.x,actor.y]))
}
const drawn=[]
const parts={box(...args){assert(args.every(Number.isFinite));drawn.push(args)},shade(){},puff(){}}
function render(match,time=0){
  drawn.length=0
  const p=match.field.panels[0]
  f.terrain.draw(parts,match,{position:{x:p.x,z:-p.y},fov:72},null,()=>true,time)
  return drawn.length
}
assert.equal(f.panels.filter(o=>!o.raised).length,4)
for(const r of rooms){
  const {x,y,z}=r
  const north={x:x-(r.side?0:1.85),y:y+3.85},south={x:x+(r.side?0:1.85),y:y-3.85}
  assert(f.nav.reachable(north,r)&&f.nav.reachable(r,south))
  cross(north,r);cross(r,south);cross(south,r);cross(r,north)
  assert.equal(f.ceiling(x,y),z+roof)
  assert(f.clip(r,r,z+1.6,z+5)<1)
  assert(f.clip(r,r,z+5,z+1.6)<1)
  assert.equal(f.clip(north,south,z+8,z+8),1)
  assert.equal(f.clip(north,south,z+1.58,z+1.58),1)
  for(const panel of f.panels.filter(b=>b.room===r.id)){
    const s=Math.sign(panel.x-x)
    const a={x:panel.x+s*1.08,y,z:0,yaw:-s*Math.PI/2},b={x:panel.x-s*1.16,y}
    const contact={}
    const ray=h=>f.clip(a,b,z+h,z+h,0,contact)
    assert(!f.clear(panel.x,y)&&ray(1.55)<1&&contact.o===panel)
    assert(!vaultPath(a,f))
    for(let n=0;n<4;n++)f.hit(panel)
    assert(ray(1.55)<1)
    f.hit(panel)
    assert.equal(ray(1.55),1)
    assert(!f.clear(panel.x,y)&&ray(.65)<1&&vaultPath(a,f))
    const detour=f.nav.next({x:Math.round(a.x),y},r)
    assert(detour)
    for(let n=5;n<14;n++)f.hit(panel)
    assert(panel.gone&&f.clear(panel.x,y)&&ray(.65)===1)
    assert(ray(2.8)<1,'lintel survives')
    assert.equal(ray(8),1,'shots clear roof')
    assert.equal(f.nav.next({x:Math.round(a.x),y},r).y,y)
    cross(a,b);cross(b,a)
    assert(f.clip({...a,y:y+1.64},{...b,y:y+1.64},z+1.5,z+1.5)<1)
  }
}
assert(f.inside({...rooms[2],z:0},m.flags[3]))
const freshMatch=fresh()
assert(freshMatch.field.panels.every(o=>!o.gone&&!o.open&&!o.hits))
assert(render(freshMatch)>render(m))
console.log('Three interiors, four sight lines, low cover, vaults, movement, routes, roofs and round reset passed')

for(const cannon of [false,true]){
  const game=fresh(cannon?'0-0':undefined),field=game.field,p=field.panels[0],a=game.me
  game.fx=feedback();game.t=14;game.traces=[]
  const source={x:p.x+4,y:p.y,z:0,yaw:-Math.PI/2,pitch:cannon?-.27:0}
  if(cannon)Object.assign(a.v,source)
  Object.assign(a,source)
  const clip=recorder(game)
  clip.record()
  for(let n=0;n<(cannon?1:5);n++){
    game.t+=.3
    act(game,a,{fire:true,zoom:true},dt);game.t+=dt;effects(game,dt)
    assert.equal(p.hits,cannon?14:n+1)
    clip.record()
  }
  if(!cannon){
    assert(p.open&&!p.gone)
    a.pitch=-.265
    for(let n=0;n<9;n++){game.t+=.3;act(game,a,{fire:true,zoom:true},dt);game.t+=dt;effects(game,dt)}
  }
  assert(p.gone)
  assert(game.fx.marks.local.some(e=>e.panel===p))
  render(game,game.t+.1)
  const falling=drawn.slice()
  render(game,game.t+1)
  assert.notDeepEqual(drawn,falling)
  const settled=drawn.slice()
  render(game)
  assert.deepEqual(drawn,settled)
  game.t+=.2;a.hp=0;clip.record()
  const before=clip.sample(0).match
  assert(!before.field.panels[0].gone&&p.gone)
  render(before)
  assert(clip.sample(clip.duration()).match.field.panels[0].gone)
}
{
  const game=fresh(),field=game.field,p=field.panels[2]
  game.t=10
  field.blast({...p,x:p.x-4,z:p.z+1},8)
  assert(!p.gone)
  game.items.push({x:p.x-1,y:p.y,z:p.z,kind:'C4',a:game.me})
  effects(game,dt)
  assert(p.gone&&!field.panels[3].gone)
}
console.log('Live rifle and IFV fire, close explosive breach, panel markings and replay snapshots passed')
