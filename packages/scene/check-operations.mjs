import assert from 'node:assert/strict'
import {recorder,flyCamera,photoCamera} from './src/global/replay.js'
import {report,summary,issue,locate,magnify} from './src/global/operations.js'
import {rebind,loadSettings,logicalKey} from './src/global/preferences.js'
import {start,step} from './src/global/simulation.js'
import {start as station} from './src/global/metro.js'
import {projection,overlay} from './src/global/tactical-map.js'
import {teamColor} from './src/global/factions.js'
import {start as practice,step as train} from './src/global/training.js'
import {rangeSite} from './src/global/training-data.js'
import {dist} from './src/global/config.js'
import {kill,hurt,leave} from './src/global/rules.js'
import {seatPosition} from './src/global/ballistics.js'
import {think} from './src/global/bots.js'
import {vaultPath} from './src/global/terrain.js'
import {cover} from './src/global/wake-layout.js'
import {zoomLens} from './src/global/optics.js'
import {act} from './src/global/combat.js'
const dt=1/60
const match=()=>start(0,0,false,1,undefined,()=>.53)
for(const m of [match(),station()]){
  const a=m.me,foe=m.units.find(b=>b.team!==a.team),p=m.flags[0]
  m.t=1
  for(const [w,h] of [[390,600],[1280,720]]){
    const view={x:a.x,y:a.y,zoom:1,scale:m.field.view.scale}
    const map=projection(m,w,h,false,view)
    const px=map.x(p.x),py=map.y(p.y)
    assert(dist(locate(view,w,h,px,py),p)<1e-6)
    magnify(view,w,h,px,py,2)
    const zoomed=projection(m,w,h,false,view)
    assert(Math.abs(zoomed.x(p.x)-px)<1e-6&&Math.abs(zoomed.y(p.y)-py)<1e-6)
    const mini=projection(m,w,w,true)
    assert.equal(mini.x(a.x),w/2);assert.equal(mini.y(a.y),w/2)
    const marks=[]
    const c=new Proxy({fillRect(){marks.push(c.fillStyle)}},{get:(o,k)=>o[k]??(()=>{})})
    const render=()=>overlay(c,{...m,units:[foe],vehicles:[]},a.team,null,map,
      {text(){},sites:[p],radius:14,font:14,caption(){}})
    foe.mark=0
    const [hit]=render()
    assert.equal(hit.p,p);assert.equal(hit.x,px);assert.equal(hit.y,py)
    const count=marks.length
    marks.length=0;foe.mark=m.t+1
    render()
    assert.equal(marks.length,count+1)
    assert.equal(marks[0],teamColor(foe.team,a.team))
  }
}
console.log('Wake and Metro · map projection, zoom anchor, spawn hits and spotted enemies passed')
{
  const m=match(),a=m.me,cam=recorder(m),b=m.units[32]
  for(let i=0;i<360;i++){step(m,dt);cam.record()}
  const x=a.x,y=a.y
  hurt(m,a,b,300);cam.record()
  const length=cam.duration()
  assert(length>3.8&&length<=4.001)
  const at=cam.sample(length)
  assert.equal(at.name,b.name)
  assert.equal(at.team,b.team)
  assert.equal(at.match.team,m.team)
  assert.equal(at.match.me.hp,0)
  assert.deepEqual([at.match.me.x,at.match.me.y],[x,y])
  a.x+=100;b.y+=500
  const snapshot=cam.sample(length)
  assert.equal(snapshot.match.me.x,x)
  assert.notEqual(snapshot.match.units[32].y,b.y)
  assert(cam.sample(0).match.me.hp>0)
  for(const v of cam.sample(.5).match.vehicles)for(const u of v.seats)if(u)assert.equal(u.v,v)
  cam.reset();assert.equal(cam.duration(),0)
  const c=photoCamera({position:{x:12,y:86,z:17},rotation:{y:0,x:0,z:0},fov:72})
  flyCamera(c,new Set(['KeyW','Space','KeyG']),1)
  assert.deepEqual([c.x,c.y,c.z,c.roll],[12,-5,98,1])
}
{
  const m=practice(),a=m.me
  Object.assign(a,{x:rangeSite.x-93,y:-239.38,yaw:0})
  assert.ok(vaultPath(a,m.range))
  const before=a.ammo[0].left
  let height=0
  for(let i=0;i<49;i++){
    train(m,dt,{f:1,jump:true,fire:i<20})
    height=Math.max(height,a.z)
  }
  assert(height>1.8&&!a.vault&&a.y>-237.25&&a.z===0)
  assert.equal(a.ammo[0].left,before)
  Object.assign(a,{x:rangeSite.x-100,y:-356.52,yaw:Math.PI})
  assert(!vaultPath(a,m.range),'tall containers cannot be vaulted')
  const o=cover.find(o=>o.site!==undefined&&o.h===1.6)
  assert.ok(vaultPath({x:o.x,y:o.y-o.r-.58,yaw:0,z:0}),'Wake cover')
  Object.assign(a,{x:rangeSite.x-100,y:-245,yaw:0})
  const y=a.y
  for(let i=0;i<60;i++)train(m,dt,{f:1,burst:true})
  assert(a.y-y>10&&a.stamina<.5&&a.burst)
  train(m,dt,{f:1,burst:true,zoom:true})
  assert(!a.burst)
  for(let i=0;i<60;i++)train(m,dt,{lean:1})
  assert(seatPosition(a).x-a.x>.48)
  Object.assign(a,{x:rangeSite.x-92-.54,y:-246})
  train(m,dt,{lean:1})
  assert.equal(a.lean,0,'head cannot lean through a wall')
}
{
  const m=match(),a=m.me
  m.t=7
  const medic=m.units.find(b=>!b.team&&b.role===0&&!b.human)
  for(const b of [medic,a]){leave(b);Object.assign(b,{x:-800,y:840,z:0,inv:0})}
  m.report=report()
  const victim=m.units[32]
  leave(victim);Object.assign(victim,{x:-800,y:1040,z:0,inv:0})
  hurt(m,victim,a,200)
  a.y=850
  kill(m,victim,a)
  assert.equal(m.report.longest,200)
  assert.equal(m.report.damage,100)
  assert.match(summary(m),/Long shot/)
  issue(m,'danger',m.units[33])
  assert.equal(m.ping.label,'Danger')
  m.units[33].mark=m.t+1
  issue(m,'danger',m.units[33])
  assert.equal(m.ping.label,'Contact')
  const mate=m.units[1]
  leave(mate)
  Object.assign(mate,{x:-800,y:840,z:0,inv:0,yaw:0})
  issue(m,'move',{x:-789,y:843})
  assert.equal(m.command.code,'move')
  assert(think(m,mate).r>.9)
  issue(m,'hold',{x:-800,y:840})
  assert.equal(think(m,mate).crouch,true)
  issue(m,'rally',a)
  assert(think(m,mate).f>.9)
  issue(m,'clear')
  assert(!m.command&&!m.ping)
  assert.match(issue(m,'med',a),/way/)
  assert.equal(m.command.helper,medic)
  medic.y=a.y
  act(m,medic,think(m,medic),dt)
  assert(m.items.some(item=>item.kind==='med'))
  for(const [w,h] of [[390,600],[1280,720]]){
    const view={x:0,y:8,zoom:1}
    const p=locate(view,w,h,206,101)
    magnify(view,w,h,206,101,3)
    assert(dist(p,locate(view,w,h,206,101))<.00001)
  }
}
{
  const load=p=>loadSettings({localStorage:{getItem:()=>JSON.stringify(p)}})
  const p=load({fov:96,quality:'High',radio:'Captions'})
  assert(!rebind(p,'KeyW','Escape'))
  assert(rebind(p,'KeyW','KeyF')&&rebind(p,'KeyF','KeyJ'))
  assert(rebind(p,'Space','KeyH'))
  const saved=load(p)
  for(const [from,to] of [['KeyF','KeyW'],['KeyJ','KeyF'],['KeyH','Space'],['Space','KeyH'],['KeyW','']])
    assert.equal(logicalKey(saved,from),to)
  assert.equal(zoomLens(false).update({role:0,slot:0},false,false,1,false,saved.fov).fov,96)
  assert.equal(load({fov:999}).fov,72)
}
console.log('P4 replay, free camera, traversal, cover, squad supply, map, awards and remapping passed')
