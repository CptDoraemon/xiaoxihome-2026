// Observe the live rules without hooks in the Bot decisions. Sample entrances
// four times a second and follow each revival for five seconds of match time.
import {start,step} from './src/global/metro.js'
import {dist} from './src/global/config.js'
import {blocked} from './src/global/terrain.js'
import {eye} from './src/global/ballistics.js'

const [seconds=180,first=1234,rounds=3]=process.argv.slice(2).map(Number)
if(![seconds,first,rounds].every(Number.isInteger)||seconds<1||rounds<1)throw Error('Expected seconds, first seed and round count')
function observe(seed){
  let state=seed
  const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const m=start(0,0,false,1,null,rng),field=m.metro
  m.me.human=false
  const patients=new Map(),smokes=new Set(),down=new Set()
  let samples=0,overlap=0,revives=0,survived=0,lost=0,exposed=0,smoke=0,stairSmoke=0
  const entrance=p=>Math.abs(p.x-field.x)<25&&Math.abs(p.y)>=16&&Math.abs(p.y)<=52
  for(let i=0;i<seconds*60&&m.winner==null;i++){
    step(m,1/60)
    for(const a of m.units){
      if(a.down)down.add(a)
      else if(down.delete(a)&&a.hp){
        revives++;patients.set(a,m.t+5)
        if(m.units.some(b=>b.hp&&b.team!==a.team&&dist(a,b)<30&&
          !blocked(b,a,m.items,eye(b),eye(a),field)))exposed++
      }
      if(i%15||!a.hp||!entrance(a))continue
      samples++
      if(m.units.some(b=>b!==a&&b.team===a.team&&b.hp&&dist(a,b)<.8))overlap++
    }
    for(const [a,end] of patients){
      if(!a.hp)lost++
      else if(m.t>=end)survived++
      else continue
      patients.delete(a)
    }
    for(const p of m.items)if(p.kind==='smoke'&&!smokes.has(p)){
      smokes.add(p);smoke++
      if(entrance(p))stairSmoke++
    }
  }
  return {seed,time:Math.round(m.t),samples,overlap,revives,exposed,survived,lost,smoke,stairSmoke,
    captures:field.log.filter(e=>e.type==='FlagOwnerChanged'&&e.owner!==null).length,
    ...field.tactics?.stats}
}
for(let n=0;n<rounds;n++)console.log(JSON.stringify(observe(first+n)))
