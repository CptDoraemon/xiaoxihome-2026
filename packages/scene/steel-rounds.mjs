import {create,step} from './src/global/steel-tide.js'
const rounds=Number(process.argv[2]||1)
for(let n=0;n<rounds;n++)for(const team of [0,1]){
  let seed=n+41+Number(process.argv[3]||0)
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const m=create({team,random,reverseOrder:!!team})
  m.me.human=false
  const contested=new Set()
  let shot,entry,firstClash
  const span=m.field.structures.find(b=>b.kind==='bridge')
  const lanes=[{},{}]
  for(let i=0;i<72001&&m.winner==null;i++){
    step(m,1/60)
    if(!shot&&m.shots.some(p=>p.kind==='Cannon'))shot=m.t
    if(i%12)continue
    for(const p of m.flags.slice(1,4)){
      for(const side of [0,1])if(p.count[side])lanes[side][p.id]??=Math.round(m.t)
      if(p.count.every(Boolean)){
        contested.add(p.id)
        if(p.id==='C')firstClash??=Math.round(m.t)
      }
      if(!entry&&p.count.some(Boolean))entry=m.t
    }
    if(m.vehicles.some(v=>!Number.isFinite(v.x+v.y+v.z)))throw Error('Invalid position')
    if(m.units.some(a=>a.hp&&!a.v))throw Error('Dismount')
  }
  const tanks=m.wrecks.filter(v=>v.type==='tank'&&v.weapon)
  console.log(JSON.stringify({n:n+Number(process.argv[3]||0),team,winner:m.winner,seconds:Math.round(m.t),shot:Math.round(shot),entry:Math.round(entry),
    collapsed:m.field.structures.filter(b=>b.gone).length,bridgeDown:!!span.gone,
    bridgeAt:span.gone?Math.round(span.brokenAt):null,firstClash:firstClash??null,
    breached:m.field.structures.filter(b=>b.skin).length,
    lanes,tactics:m.tactics,contested:[...contested].sort().join(''),takeoffs:m.takeoffs,flags:m.flags.map(p=>p.owner),tanks:tanks.length,
    bombs:tanks.filter(v=>v.weapon==='Bomb').length,rockets:tanks.filter(v=>v.weapon==='Rockets').length,tow:tanks.filter(v=>v.weapon==='TOW').length,
    cannon:tanks.filter(v=>v.weapon==='Cannon').length,air:tanks.filter(v=>['TOW','Rockets','Bomb','Autocannon'].includes(v.weapon)).length}))
}
