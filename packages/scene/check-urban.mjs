import assert from 'node:assert/strict'
import {create,step} from './src/global/lemon-bay.js'
import {upper,sectors} from './src/global/lemon-upper.js'
import {X} from './src/global/lemon-data.js'
import {dist,bearing} from './src/global/config.js'
import {walk,blocked} from './src/global/terrain.js'
import {altitude} from './src/global/elevation.js'
import {act,effects,eye} from './src/global/combat.js'
import {rescueTarget} from './src/global/rescue.js'
import {think} from './src/global/bots.js'
import {advanceOnFoot} from './src/global/navigation.js'
import {recorder} from './src/global/replay.js'
import {feedback} from './src/global/feedback.js'

const fresh=()=>create({random:()=>.5}),dt=1/60
function close(x,y,label){
  assert(Math.abs(x-y)<.012,label+' expected '+y+' got '+x)
}
const m=fresh(),f=m.field
for(const site of upper){
  const {route,level,room:r,id}=site
  const post=route.at(-1)
  for(const base of f.bases)for(const pad of base.pads)
    assert(f.clip(post,pad,level+1.58,f.floor(pad.x,pad.y)+1.58)<1,id+' exposed headquarters')
  assert(m.flags.filter(p=>f.clip(post,p,level+1.58,p.floor+1.4)===1).length<=1,id+' dominates multiple flags')
  for(const hz of [30,60,144]){
    const a={...m.me,...route[0]}
    const run=p=>{
      a.yaw=bearing(a,p)
      for(let t=dist(a,p)/8;t>1e-6;t-=1/hz){
        const before=altitude(a)
        walk(a,{f:1,run:true},Math.min(t,1/hz),f)
        assert(Math.abs(altitude(a)-before)<.325,id+' step exceeded')
      }
      close(dist(a,p),0,id+' movement at '+hz+' Hz')
    }
    for(const p of route.slice(1)){
      run(p);close(altitude(a),level,id+' level')
      assert(!f.inside(a,m.flags.find(p=>p.id===site.flag)))
    }
    // Jump and land back on the upper floor, without falling through it.
    walk(a,{jump:true},1/hz,f)
    assert(altitude(a)>level)
    for(let i=0;i<hz;i++)walk(a,{},1/hz,f)
    close(altitude(a),level,'landing')
    for(const p of route.slice(0,-1).reverse())run(p)
    close(a.z,0,id+' return to street')
  }
  const downstairs={x:r.x,y:r.y,z:0}
  const up={...downstairs,z:level-r.z}
  assert(f.clear(r.x,r.y,.4)&&f.clear(r.x,r.y,.4,level))
  assert(blocked(downstairs,up,[],undefined,undefined,f)&&blocked(up,downstairs,[],undefined,undefined,f))
  const impact={}
  const t=f.clip(up,downstairs,level+1,r.z+1,0,impact)
  close(level+1-t*(level-r.z),level,id+' floor hit from above')
  const u=f.clip(downstairs,up,r.z+1,level+1,0,impact)
  close(r.z+1+u*(level-r.z),r.z+3.08,id+' ceiling hit from below')
  // Street medics cannot see, resupply or revive through a floor.
  const g=fresh(),medic=Object.assign(g.me,downstairs),patient=Object.assign(g.units[1],up,{hp:0,down:11})
  assert(!rescueTarget(g,medic))
  patient.hp=31;patient.down=0
  g.items.push({...downstairs,z:r.z,kind:'med',a:medic,end:40})
  effects(g,dt);assert.equal(patient.hp,31)
  g.items[0].z=level;effects(g,dt);assert(patient.hp>31)
  const cover=g.field.panels.find(b=>b.raised&&dist(b,r)<4)
  const sx=r.side,sy=sx?0:1
  const p={x:cover.x-sx*.85,y:cover.y-sy*.85,z:level-r.z}
  const q={x:cover.x+sx*4,y:cover.y+sy*4}
  const line=h=>g.field.clip(p,q,level+h,level+h)
  assert(line(1)<1&&line(1.58)===1)
  const a=Object.assign(g.me,p,{yaw:bearing(p,q),pitch:Math.atan2(-.61,.85)})
  g.t=5;g.traces=[];g.fx=feedback()
  const film=recorder(g)
  film.record()
  for(let i=1;i<=9;i++){
    if(i===5)a.pitch=Math.atan2(-1.27,.85)
    act(g,a,{fire:true,zoom:true},dt)
    g.t+=dt;effects(g,dt)
    assert.equal(cover.hits,i,id+' live upper hit '+i)
    if(i===4)assert(cover.open&&!cover.gone&&line(1)===1&&line(.4)<1)
    g.t+=.2;film.record()
  }
  assert(cover.gone&&line(.4)===1)
  a.hp=0;g.t+=.1;film.record()
  assert(!film.sample(0).match.field.panels.find(b=>b.x===cover.x&&b.y===cover.y).gone)
  assert(film.sample(film.duration()).match.field.panels.find(b=>b.x===cover.x&&b.y===cover.y).gone)
  a.hp=100
  for(let i=0;i<92;i++)walk(a,{f:1},dt,g.field)
  close(a.z,0,id+' drop after breach')
}
{
  const g=fresh(),field=g.field
  const window=field.panels[0],rail=field.panels.find(p=>p.raised)
  field.blast({x:window.x,y:window.y,z:upper[0].level},8)
  assert(!window.gone&&rail.gone,'an upstairs explosion must not destroy the storefront below')
  field.blast({x:window.x+1,y:window.y,z:window.z+1},8)
  assert(window.gone,'a street blast reaches the exposed window')
}
console.log('All stairs both ways at 30/60/144 Hz, jump, drop, occlusion, blasts, rescue, supplies, hits and replay passed')

for(const s of sectors){
  const g=fresh(),field=g.field,a=g.units[s.team===1?50:18],flag=g.flags.find(p=>p.id===s.flag)
  Object.assign(a,s.route[0]);g.orders[a.team][a.squad].p=flag
  g.t=12
  function driveTo(target,ai){
    for(let tick=0;tick<60*10;tick++){
      if(!(tick%8)){
        a.input={}
        if(ai)a.input=think(g,a)
        else advanceOnFoot(g,a,a.input,target,.43)
      }
      walk(a,a.input,dt,field);g.t+=dt
      if(ai?field.urban.stats.posts:dist(a,target)<.65&&!a.z)return
    }
    assert.fail(s.id+' did not '+(ai?'reach post':'leave post')+' at '+[a.x-X,a.y,a.z])
  }
  driveTo(s.post,true)
  assert(a.z>3&&dist(a,s.post)<.62)
  const at=altitude(a)
  // Force a casualty and let a different member take the reservation.
  a.hp=0;a.down=g.t+8
  const other=g.units[a.team*32+19]
  Object.assign(other,s.route[0])
  think(g,other)
  assert(!field.urban.jobs.has(a)&&field.urban.jobs.get(other)?.role==='watch')
  a.hp=50;a.down=0
  close(altitude(a),at,'revived on deck')
  driveTo(s.route[0],false)
}
console.log('Bot stair routes, post reservations, replacements and descent passed')
{
  const g=fresh(),a=g.units[17],f=g.field
  const flag=g.flags.find(p=>p.id==='C'),entry=sectors[0].entries[0]
  g.t=12;g.orders[a.team][a.squad].p=flag
  Object.assign(a,entry.stage)
  g.items.push({kind:'smoke',x:a.x+.5,y:a.y,z:10,h:7,r:.46,end:16})
  const before=a.ammo[0].left
  act(g,a,think(g,a),dt)
  assert.equal(a.ammo[0].left,before,'no blind breach through smoke')
  g.items.length=0
  act(g,a,think(g,a),dt)
  g.t+=dt;effects(g,dt)
  assert.equal(f.panels[0].hits,1)
  g.command={code:'rally',x:g.me.x,y:g.me.y,helper:a,until:17}
  think(g,a)
  assert(!f.urban.jobs.has(a),'player commands override breach')
}
{
  let n=1234
  const g=create({random:()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})
  g.me.human=false
  let upperShots=0
  for(let i=0;i<60*65;i++){
    step(g,dt)
    for(const a of g.units)if(a.hp&&a.z>3&&a.fired===g.t)upperShots++
  }
  assert(upperShots>0,'bots fired from upstairs')
  const stats=g.field.urban.stats
  console.log('64 actors at 65 seconds',stats,{upperShots})
  for(const k of ['posts','flanks','breaches','crossings'])assert(stats[k]>0,k)
  assert(g.field.panels.some(b=>!b.raised&&b.gone))
  assert(g.units.every(a=>Number.isFinite(eye(a))))
}
