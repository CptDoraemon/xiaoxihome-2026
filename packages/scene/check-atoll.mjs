import assert from 'node:assert/strict'
import {airport,bridges,points,road,runway} from './src/global/wake-data.js'
import {coast,rules} from './src/global/config.js'
import {altitude,ground,terrainHeight} from './src/global/elevation.js'
import {slip} from './src/global/wake-elevation.js'
import {shoreline} from './src/global/shoreline.js'
import {water} from './src/global/feedback.js'
import {boatObstacle} from './src/global/crossings.js'
import {blocked,walk} from './src/global/terrain.js'
import {cover} from './src/global/wake-layout.js'
import {start} from './src/global/simulation.js'
import {drive} from './src/global/vehicles.js'
import {exitVehicle} from './src/global/flight.js'

const dt=1/rules.hz
const fresh=choice=>start(1,0,false,1,undefined,()=>.4,choice)
assert.equal(road.map(p=>p.id).join(''),'FECDBA')
assert.deepEqual(points.map(p=>[p.x,p.y,p.r]),[
  [120,600,25],[265,200,30],[100,-335,40],[500,-430,30],[-250,-230,30],[-650,-115,25]
])
const islands=shoreline().find(b=>b.level===78).loops
assert.equal(islands.length,4)
assert.ok(islands.every(loop=>loop[0].id===loop.at(-1).next))
assert.ok(blocked(points[3],points[2]))
assert.deepEqual(bridges.map(b=>[b.a.id+b.b.id,b.gap,b.half*2]),[['EC',70,90],['CD',80,100],['DB',100,120]])
for(const b of bridges){
  const label=b.a.id+b.b.id
  const left=b.at(-45,0),right=b.at(45,0)
  assert.equal(ground(b.x,b.y),b.z)
  assert.equal(terrainHeight(b.x,b.y),0)
  assert.ok(water(b.x,b.y,0)&&!water(b.x,b.y,b.z))
  assert.equal(blocked(left,right,[],6,6),false)
  assert.ok(blocked(left,right,[],b.z-.3,b.z-.3))
  assert.ok(blocked(b,b,[],16,1))
  // The central 18 m channel must connect lagoon and ocean at sea level.
  for(const s of [-9,0,9])for(let n=-115;n<=115;n++){
    const q=b.at(n,s)
    assert.ok(coast(q)>78&&!terrainHeight(q.x,q.y)&&!boatObstacle(q.x,q.y),label)
  }
  for(const sign of [-1,1]){
    for(const type of ['foot','jeepB','tank']){
      const m=fresh(type),a=m.me,o=a.v||a
      const start=b.at(sign*(a.v?2.4:7.37),-sign*(b.half+6))
      Object.assign(o,start,{yaw:b.yaw+(sign<0?Math.PI:0)})
      const input={f:1,run:true}
      for(let tick=0;tick<rules.hz*20&&sign*b.along(o.x,o.y)<b.half+5;tick++){
        if(a.v)drive(m,o,input,dt)
        else walk(a,input,dt)
        assert.ok(o.hp&&!o.water&&!a.swim&&Math.abs(altitude(o)-b.z)<.1,label+' '+type)
      }
      assert.ok(sign*b.along(o.x,o.y)>=b.half+5,label+' '+type)
    }
    const m=start(0,0,false,1,undefined,()=>.4,'boat'),v=m.me.v
    Object.assign(v,b.at(-sign*50,0),{yaw:b.yaw+sign*Math.PI/2})
    for(let tick=0;tick<rules.hz*6;tick++){
      drive(m,v,{f:1},dt)
      assert.ok(v.hp&&!v.landed&&!altitude(v)&&!altitude(m.me))
    }
    assert.ok(b.side(v.x,v.y)*sign>50)
    Object.assign(v,b.at(0,0))
    Object.assign(m.me,b.at(0,0))
    exitVehicle(m.me)
    walk(m.me,{f:1},dt)
    assert.ok(m.me.swim&&!altitude(m.me))
  }
}
// Swim onto the ramp and continue along the pier into the harbor.
{
  const a=fresh('foot').me
  Object.assign(a,{x:slip.x,y:slip.y+slip.l/2+2,swim:true,yaw:Math.PI})
  for(const [yaw,done] of [[Math.PI,()=>a.y<=-223],[-Math.PI/2,()=>a.x<=100],[Math.PI,()=>a.y<=-294]]){
    a.yaw=yaw
    for(let i=0;i<rules.hz*14&&!done();i++)walk(a,{f:1,run:true},dt)
    assert.ok(done()&&!a.swim&&Math.abs(altitude(a)-4)<.01)
  }
}
const m=fresh('foot')
assert.deepEqual(m.flags.filter(p=>p.owner!==null).map(p=>[p.id,p.owner]),[['D',1]])
const aircraft=m.vehicles.filter(v=>v.base===m.flags[3]&&v.air)
assert.deepEqual(aircraft.map(v=>v.type),['jet','jet','gunship','lift'])
assert.ok(aircraft.every(v=>v.hp&&v.model===1&&v.yaw===runway.yaw&&v.seats[0]))
assert.ok(!m.vehicles.some(v=>v.air&&v.base===m.flags[2]))
for(let i=-runway.length/2;i<=runway.length/2;i+=.5){
  for(const offset of [-runway.width/2,0,runway.width/2]){
    const q=airport.at(48+offset,100+i)
    assert.ok(Math.abs(terrainHeight(q.x,q.y)-8)<.01)
    assert.ok(!cover.some(o=>Math.hypot(o.x-q.x,o.y-q.y)<o.r+2))
  }
}
console.log('Wake · six flags, three bidirectional bridges and boat channels, harbor ramp and D runway passed')
