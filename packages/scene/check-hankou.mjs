import {handPose} from './src/hankou/render.js';
import assert from 'node:assert/strict';
import {match,visible,weapons} from './src/hankou/match.js';
import {move,clear,starts,trace,zone} from './src/hankou/yard.js';
for(const [x,z] of starts)assert.ok(clear(x,z));
for(const x of [-18,18]){
  const a={x,y:0,z:-4.9,grounded:true};
  for(let i=0;i<90;i++)move(a,0,-.1);
  assert.equal(a.y,3.8);
  assert.ok(clear(x,a.z,a.y));
  for(let i=0;i<90;i++)move(a,0,.1);
  assert.equal(a.y,0);
}
assert.equal(zone(0,-6),'转运仓库');
assert.ok(trace(-26,1.65,1,1,0,0)<5);
let seed=27;
const random=()=>((seed=seed*16807%2147483647)/2147483647);
for(const team of [0,1]){
  const m=match({team,random}),a=m.me;
  assert.equal(m.players.filter(p=>p.team===team).length,5);
  assert.ok(!m.buy(4));
  assert.ok(m.buy(3));
  assert.equal(a.money,100);
  assert.equal(a.gun,3);
  for(let i=0;i<20;i++)m.step(1/60);
  m.step(.01,{fire:true});
  assert.equal(a.ammo[3],29);
  m.reload();
  for(let i=0;i<125;i++)m.step(1/60);
  assert.equal(a.ammo[3],30);
  assert.equal(a.reserve[3],89);
  m.equip(7);
  for(let i=0;i<18;i++)m.step(1/60);
  m.step(.02,{fire:true});
  assert.equal(a.grenades,0);
  assert.equal(m.bombs.length,1);
  for(let i=0;i<9000;i++)m.step(1/30);
  assert.ok(m.ended&&m.remaining===0);
  assert.ok(m.score.every(n=>n>0));
  assert.equal(m.score[0]+m.score[1],m.players.reduce((n,p)=>n+p.deaths,0));
  assert.equal(a.primary,3);
  const state=m.snapshot();
  assert.equal(state.players.length,10);
  assert.ok(state.players.every(p=>Number.isFinite(p.x+p.y+p.z)));
  state.score[0]=-1;
  assert.ok(m.score[0]>=0);
  console.log('5v5 full match',team,m.score,a.deaths);
}
{
  const m=match({random:()=>.36});
  for(const a of m.players)if(a.id!==2)a.dead=120;
  for(let i=0;i<700;i++)m.step(1/60);
  assert.equal(m.players[2].y,3.8,'Bot reaches catwalk');
}
{
  const hits=[];
  const m=match({random:()=>.5,emit:(type,p)=>{if(type==='blood')hits.push(p)}});
  const a=m.me,b=m.players[5];
  Object.assign(a,{x:0,z:-5,yaw:0,gun:0,cool:0});
  Object.assign(b,{x:0,z:-6.4,hp:1});
  m.step(.01,{fire:true});
  assert.equal(hits.length,0,'Spawn protection');
  a.cool=0;b.shield=0;
  m.step(.01,{fire:true});
  assert.equal(hits.length,1);
  assert.ok(Number.isFinite(hits[0].x+hits[0].y+hits[0].z+b.turn));
  assert.ok(b.dead>2.9);
  for(let i=0;i<185;i++)m.step(1/60);
  assert.equal(b.dead,0);
  assert.equal(b.hp,100);
  assert.equal(b.turn,0);
}
for(const id of [0,1,2,3,4,5,6]){
  const m=match({random}),a=m.me,b=m.players[5];
  Object.assign(a,{x:0,z:-5,yaw:0,gun:id,cool:0});
  Object.assign(b,{x:0,z:-6.4,shield:0});
  assert.ok(visible(a,b));
  m.step(.01,{fire:true});
  assert.ok(b.hp<100);
}
console.log('Hankou Action - routes, weapons, purchases, time limit and scoring passed');

for(const id of [8,9,10,11,12,13,14]){
  const m=match({random}),a=m.me;
  assert.ok(m.buy(id));
  const cash=a.money;
  assert.ok(m.owned(id)&&!m.buy(id)&&a.money===cash);
  if(id<=10){
    assert.equal(a.gun,id);
    for(let j=0;j<16;j++)m.step(1/60);
    m.step(1/60,{fire:true});
    assert.ok(a.kick>0&&a.shots===1);
    m.reload();
    assert.ok(a.reload>0);
  }
  if(id===11||id===12){
    for(let j=0;j<16;j++)m.step(1/60);
    m.step(1/60,{fire:true});
    assert.equal(m.bombs[0].id,id);
    assert.equal(a.grenades,0);
    Object.assign(m.bombs[0],{x:a.x+1,y:1.5,z:a.z,t:.001,vx:0,vy:0,vz:0});
    m.step(1/60);
    assert.ok(id===11? !m.canSee(a,{x:a.x+2,y:0,z:a.z}):a.blind>0);
    for(let j=0;j<450;j++)m.step(1/60);
    assert.equal(m.smoke.length+a.blind,0);
  }
}
{
  const m=match({random}),a=m.me;
  Object.assign(a,{dead:1,hp:0,age:21});
  assert.ok(m.view!==a&&m.view.team===a.team);
  assert.ok(m.buy(13)&&m.buy(14));
  for(let j=0;j<62;j++)m.step(1/60);
  assert.ok(m.view===a&&a.armor===150&&a.helmet);
}
{
  const m=match({random:()=>.5}),a=m.me;
  Object.assign(a,{x:11,z:-3,yaw:0,pitch:0});
  m.step(.01,{fire:true});
  assert.equal(m.broken.size,1);
  assert.equal(match().broken.size,0);
}
console.log('New gear, smoke, flash, spectator, respawn purchases and fragile cargo passed');

for(const fps of [30,60,90,120,144]){
  const m=match({random}),a=m.me;
  for(const p of m.players.slice(1))p.dead=20;
  Object.assign(a,{x:0,z:-5,yaw:Math.PI/2});
  for(let i=0;i<fps;i++){
    m.step(1/fps,{f:1});
    const pose=handPose(a,false);
    assert.ok(pose.lower<=.003);
    if(i>fps*.5)assert.ok(Math.abs(pose.lower-.003)<.00001);
    assert.equal(handPose(a,true).lower,0);
  }
  for(let i=0;i<fps;i++)m.step(1/fps);
  assert.ok(handPose(a,false).lower<1e-6);
  m.step(1/fps,{jump:true});
  let dip=0;
  for(let i=0;i<fps*2;i++){
    m.step(1/fps);
    dip=Math.max(dip,handPose(a,false).lower);
  }
  assert.ok(dip>.01&&dip<=.0131);
  assert.equal(a.landing,0);
}
for(const gun of [0,1,2,3,4,5,8,9,10]){
  const pose=t=>handPose({gun,reload:weapons[gun].reload*(1-t),settle:0,landing:0},false);
  assert.equal(pose(.4).drop,1);
  assert.equal(pose(.86).drop,0);
  assert.ok(pose(.84).rack>.999);
  assert.deepEqual(pose(0),pose(1));
}
for(const sign of [-1,1]){
  assert.ok(!clear(10*sign,-13,3.8));
  assert.ok(clear(10*sign,-13,0));
}
for(let x=-18;x<=18;x+=.125)assert.ok(clear(x,-14,3.8));
console.log('Weapon stability, landings at 30–144 Hz, reload phases and catwalk cover passed');

// Pair both sides on each seed. The human slot stays idle, so these
// figures measure bot behaviour and do not predict a human win rate.
if(process.argv.includes('--balance')){
  for(const difficulty of [.68,1,1.42]){
    let shots=0,hits=0,kills=0,retreats=0;
    for(const team of [0,1]){
      let seed=1234;
      const m=match({team,difficulty,random:()=>((seed=seed*16807%2147483647)/2147483647)});
      const bots=m.players.slice(1),idle=new Map(),inCover=new Set();
      for(let j=0;j<9001;j++){
        m.step(1/30);
        for(const p of bots){
          if(p.cover&&!inCover.has(p)){retreats++;inCover.add(p)}
          if(!p.cover)inCover.delete(p);
          const waiting=!p.moving&&!p.dead&&!p.target&&!p.reload&&p.y<.5;
          idle.set(p,waiting?(idle.get(p)||0)+1:0);
          assert.ok(idle.get(p)<300,'Ground bot stalled for ten seconds');
        }
      }
      assert.ok(m.ended&&m.score.every(n=>n>0));
      for(const p of bots){shots+=p.shots;hits+=p.hits;kills+=p.kills}
    }
    assert.ok(retreats>0&&hits>0&&hits<=shots);
    console.log({difficulty,retreats,kills,accuracy:(100*hits/shots).toFixed(1)+'%'});
  }
}
