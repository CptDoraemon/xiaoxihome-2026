import assert from 'node:assert/strict'
import {create,step} from './src/global/starfall.js'
import {checkRushMap} from './check-rush-map.mjs'
import {walk} from './src/global/terrain.js'
import {planScale as k,trace,salients,offset,bastions} from './src/global/starfall-fort.js'
import {projection} from './src/global/tactical-map.js'

checkRushMap({create,step})
{
  const m=create(),f=m.field
  let paints=0,crop,ring
  const noop=()=>{}
  const brush=new Proxy({},{get:()=>noop})
  const tile={getContext(){paints++;return brush}}
  const screen={canvas:{ownerDocument:{createElement:()=>tile}},
    drawImage(image,x,y){assert.equal(image,tile);crop=[x,y]},
    save:noop,restore:noop,beginPath:noop,stroke:noop,arc(...args){ring=args}}
  function draw(w=128){
    f.backdrop(screen,m,null,null,w,w,projection(m,w,w,true))
  }
  draw()
  m.me.x+=3;m.me.y+=4
  f.barrage.salvo={team:1,targets:[{x:m.me.x+1,y:m.me.y+2}]}
  draw()
  assert.deepEqual(crop,[67.84,58.88])
  assert.deepEqual(ring.slice(0,3),[65.28,61.44,6.4])
  assert.equal(paints,1)
  f.barrage.salvo=null
  m.me.x+=70;draw()
  assert.deepEqual(crop,[64,64])
  assert.equal(paints,2)
  m.rush.index=2;draw()
  f.passage.plug.gone=true;draw()
  f.spans[0].gone=true;draw()
  f.spans[0].gone=false;draw()
  draw(194);draw(194)
  assert.equal(paints,7)
  console.log('Minimap pan, live salvo, sector, tunnel, bridge and resize passed')
}
{
  const m=create(),f=m.field
  assert.equal(salients.length,5)
  // A five-point outline must actually recede between every pair of tips.
  const radius=([x,y])=>Math.hypot(x,y-207)
  for(const [i,start] of salients.entries()){
    const end=salients[i+1]??salients[0]+trace.length
    const arc=Array.from({length:end-start+1},(_,j)=>radius(trace[(start+j)%trace.length]))
    assert(Math.min(...arc)<.65*Math.min(arc[0],arc.at(-1)))
  }
  for(const [x,y] of [[0,150],[64,179],[-64,179],[19,280],[-19,280]]){
    const q=f.point(x,y)
    assert(f.ring.onDeck(q.x,q.y),'missing casemate roof '+[x,y])
  }
  for(const [x,y] of [[0,279],[64,209],[-64,209],[0,216]]){
    const q=f.point(x,y)
    assert(!f.ring.onDeck(q.x,q.y),'covered ramp or courtyard '+[x,y])
  }
  for(const b of bastions){
    const [dx,dy]=b.axis,stage=m.flags[b.stage]
    const start=f.point(b.origin[0]-dx,b.origin[1]-dy)
    const post=f.point(...b.post)
    assert(f.nav.reachable(stage.posts[0],post),b.name+' unreachable')
    const a={...start,z:0,vz:0}
    for(const goal of [post,start]){
      for(let tick=0;tick<1300;tick++){
        if(Math.hypot(a.x-goal.x,a.y-goal.y)<.5)break
        const next=f.nav.next(a,goal)
        assert(next,b.name+' route lost')
        a.yaw=Math.atan2(next.x-a.x,next.y-a.y)
        walk(a,{f:1,run:true},1/60,f)
        f.constrain(a,stage)
      }
      assert(Math.hypot(a.x-goal.x,a.y-goal.y)<.5,b.name+' stuck at '+[a.x-f.view.x,a.y])
      assert(Math.abs(f.floor(a.x,a.y)-(goal===post?b.top:b.base))<.01)
    }
    const outside={...post}
    f.constrain(outside,m.flags[1])
    assert(Math.hypot(outside.x-post.x,outside.y-post.y)>5)
  }
  for(const [w,h] of [[768,555],[192,683],[390,260]]){
    const v=projection(m,w,h,false)
    for(const [dx,y] of offset(trace,19)){
      const u=v.x(f.view.x+dx*k)
      assert(u>=0&&u<=w&&v.y(y*k)>=0&&v.y(y*k)<=h,'fort projection clipped')
    }
  }
  for(const dir of [-1,1]){
    const a={...f.point(dir*12,121),z:0,vz:0,yaw:0}
    for(let i=0;i<300;i++)walk(a,{f:1},1/60,f)
    assert(a.y>144*k,'blocked gate')
    assert(f.headroom(a.x,132*k,6)===12)
    assert(f.clear(f.view.x+dir*50*k,198*k))
  }
}
for(const team of [0,1]){
  const m=create({team}),{field:f,rush:r}=m
  const t=f.passage,b=f.barrage
  const atk=m.units[0],def=m.units[32]
  for(const a of m.units){a.hp=0;a.dead=1e6}
  function place(a,q){
    Object.assign(a,q,{hp:100,z:0,input:{},human:true,inv:0,dead:0,down:0,hit:0})
  }
  function tick(n,use=false){
    for(let i=0;i<n;i++)step(m,1/60,{use})
  }
  for(const p of m.flags){
    assert.equal(r.index,p.i)
    assert.equal(m.tickets[0],[245,158,178,158][p.i])
    const defenders=f.available(1)
    const posts=defenders.filter(s=>s.guard!=null)
    assert.equal(posts.length,[0,0,2,3][p.i])
    for(const s of posts){
      const guard=m.units[32+s.guard]
      assert.equal(f.assignSite(guard,p,defenders),s)
      guard.dead=0
      assert(f.deploy(guard,s))
      f.constrain(guard,p)
      assert.equal(f.floor(guard.x,guard.y),16.35)
      assert(!f.inside(guard,p))
      guard.hp=0;guard.dead=1e6
    }
    if(r.until>m.t)tick(Math.ceil((r.until-m.t)*60)+1)
    r.time=1800
    const before=b.impacts
    const heard=new Set()
    for(let second=0;second<27;second++){
      tick(60)
      const salvo=b.salvo
      if(!salvo)continue
      heard.add(salvo.team)
      for(const q of salvo.targets){
        assert(Math.hypot(Math.max(0,Math.abs(q.x-p.x)-p.w/2),Math.max(0,Math.abs(q.y-p.y)-p.d/2))>5)
        for(const site of p.sites.flat())for(const pad of site.pads)assert(Math.hypot(pad.x-q.x,pad.y-q.y)>=7)
      }
    }
    assert.equal(heard.size,2,p.id+' both sides must fire')
    assert(b.impacts>=before+2,p.id+' needs both batteries')
    for(const side of [0,1]){
      const site=p.sites[side][0]
      assert(f.available(side).includes(site))
    }
    if(p.i===2){
      const [front,rear]=t.handles
      const traverse=()=>{
        const a={...front,hp:100,z:0,vz:0,yaw:0}
        for(let i=0;i<45;i++)walk(a,{f:1},1/60,f)
        return a.y>t.plug.n
      }
      const ray=()=>f.clip(front,rear,1,1)
      const crossing=()=>f.nav.reachable(front,rear)
      assert(ray()<1,'closed plug must block fire')
      assert(!f.clear(t.plug.x,t.plug.y))
      assert(!traverse())
      place(atk,front)
      tick(100,true);tick(1);assert.equal(t.elapsed,0)
      tick(80,true);atk.hit=m.t+.4;tick(40,true);assert.equal(t.elapsed,0)
      tick(1)
      for(let i=0;i<20;i++){
        place(atk,front);def.hp=0;def.dead=1e6
        tick(241,true);assert(t.detonate&&!t.plug.gone)
        tick(181);assert(t.plug.gone&&crossing()&&ray()===1)
        assert(f.clear(t.plug.x,t.plug.y))
        assert(traverse())
        place(def,rear)
        tick(1202)
        Object.assign(atk,{x:t.plug.x,y:t.plug.y})
        tick(370,true);assert(t.plug.gone&&!t.elapsed)
        place(atk,front)
        tick(361,true);assert(!t.plug.gone&&ray()<1)
        assert(!f.clear(t.plug.x,t.plug.y))
        assert(!traverse())
        tick(722)
      }
      assert.equal(t.opens,20);assert.equal(t.seals,20)
      def.hp=0;def.dead=1e6
      place(atk,front);tick(241,true)
      assert(t.detonate)
    }
    place(atk,p.posts[0])
    for(const q of m.flags[m.rush.index].targets)Object.assign(q,{armedAt:m.t,detonate:m.t})
    tick(1)
    assert(!b.salvo&&!t.detonate&&p.owner===0)
    if(p.i!==3)assert.equal(r.until,m.t)
  }
  assert.equal(m.winner,0)
  const fresh=create({team})
  assert(!fresh.field.passage.plug.gone&&!fresh.field.barrage.salvo)
  fresh.rush.time=0
  step(fresh,1/60)
  assert.equal(fresh.winner,1)
}
{
  const m=create(),{field:f}=m,p=m.flags[0],gun=f.barrage
  gun.update()
  m.t=8
  gun.update()
  const salvo=gun.salvo,q=salvo.targets[0]
  const ally=m.units[0],enemy=m.units[32]
  for(const a of [ally,enemy])Object.assign(a,{x:q.x,y:q.y,z:0,inv:0})
  m.t=q.at
  gun.update()
  assert.equal(ally.hp,100)
  assert(enemy.hp<100&&enemy.hp>=35)
  while(gun.salvo){
    m.t=gun.salvo.targets[0].at
    gun.update()
  }
  assert(enemy.hp>=20)
  m.t=20
  gun.update()
  assert.equal(gun.salvo.team,1)
  Object.assign(m.me,p.posts[0])
  Object.assign(p.targets[0],{armedAt:m.t,detonate:m.t+10})
  m.rush.time=0
  step(m,1/60)
  assert(m.rush.overtime&&!gun.salvo)
}
console.log('Starfall · both teams, four stages, artillery, interrupted use, 40 breach/seal cycles, occupied gate, transitions and restart passed')
