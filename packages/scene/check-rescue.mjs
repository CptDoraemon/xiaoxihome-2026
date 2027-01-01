import assert from 'node:assert/strict'
import {start as island} from './src/global/simulation.js'
import {start as station} from './src/global/metro.js'
import {act} from './src/global/combat.js'
import {hurt,kill,leave} from './src/global/rules.js'
import {chooseWeapon} from './src/global/controls.js'
import {rescueInfo,reviveTime} from './src/global/rescue.js'

const dt=1/60
function fixture(start,team){
  const m=start(team,0,false,1,null,()=>.4),a=m.me
  const [b,k]=m.units.filter(u=>!u.human&&u.team===team&&!u.role)
  const enemy=m.units.find(u=>u.team!==team)
  m.units=[a,b,k,enemy];m.t=7
  const x=m.metro?m.metro.x+6:-50,y=m.metro?5:-350
  for(const u of m.units){
    leave(u)
    Object.assign(u,{x,y,z:0,inv:0,slot:5,role:0,input:{}})
  }
  b.x+=2;k.x+=3
  enemy.x+=100
  hurt(m,b,enemy,100)
  return {m,a,b,k,enemy}
}
for(const start of [island,station])for(const team of [0,1]){
  const {m,a,b,k}=fixture(start,team)
  const charges=a.ammo[5].left
  assert.match(rescueInfo(m,b).text,/nearby/)
  k.input.rescueTarget=b
  assert(rescueInfo(m,b).inbound)
  k.z=4
  if(m.metro){
    assert.match(rescueInfo(m,b).text,/Same level/,'a jump does not change floors')
    k.z=0;k.y=-34
  }
  assert.match(rescueInfo(m,b).text,/Above/)
  k.y=b.y
  k.hp=0;assert(!rescueInfo(m,b).inbound)
  k.hp=100;k.input={}
  assert.match(rescueInfo(m,a).text,/Revive /)
  act(m,a,{fire:true},dt)
  assert(a.rescuing&&b.down)
  k.z=0;act(m,k,{fire:true,patient:b},dt)
  assert(!k.rescuing,'one active medic per casualty')
  for(let i=0;i<30;i++){
    m.t=7+i*dt
    act(m,a,{},dt)
    assert(b.down&&a.ammo[5].left===charges)
    const p=rescueInfo(m,b).progress
    assert.equal(rescueInfo(m,a).progress,p)
    assert(Math.abs(p-i/30)<1e-6)
  }
  m.t=7+reviveTime
  act(m,a,{},dt)
  assert.equal(b.hp,50);assert.equal(a.score,100)
  assert.equal(a.ammo[5].left,charges-1)
  assert(!a.rescuing&&!b.down)
  for(const reason of ['distance','skip','death','switch','floor','too late']){
    const {m,a,b,enemy}=fixture(start,team)
    if(reason==='too late')b.down=m.t+reviveTime-.1
    act(m,a,{fire:true},dt)
    if(reason==='too late')assert(!a.rescuing)
    if(reason==='distance')b.y+=4
    if(reason==='floor')b.z=5
    if(reason==='skip')kill(m,b,enemy,'Skipped revive')
    if(reason==='death')hurt(m,a,enemy,100)
    if(reason==='switch')chooseWeapon(a,0)
    m.t+=reviveTime
    if(a.hp)act(m,a,{},dt)
    assert(!a.rescuing&&!b.hp&&a.ammo[5].left===3&&!a.score,reason)
  }
}
{
  const {m,a,b,k}=fixture(island,0)
  m.field={clip:()=>0,levelArrow:()=>'↓'}
  assert.match(rescueInfo(m,b).text,/Below/)
  act(m,a,{fire:true},dt)
  assert(!a.rescuing,'custom map cover')
  m.field.clip=()=>1
  m.field.tactics={canReach:()=>false}
  act(m,k,{fire:true,patient:b},dt)
  assert(!k.rescuing,'optional map policy')
}
{
  const {m,a,b}=fixture(station,0)
  a.x=m.metro.x+9;b.x=m.metro.x+11
  act(m,a,{fire:true},dt)
  assert(!a.rescuing,'column blocks human defibrillator')
}
console.log('Wake and Metro · both factions, incoming medic, shared charge, interruption, cover and single reward passed')
