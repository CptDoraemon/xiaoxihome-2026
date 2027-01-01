import {Worker,workerData,parentPort} from 'node:worker_threads'
import {start,step} from './src/global/metro.js'
import {factions} from './src/global/factions.js'
import {availableParallelism} from 'node:os'
import {writeFileSync} from 'node:fs'
if(parentPort){
  const {id,hz,size,seed}=workerData
  let state=seed
  const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const m=start(id%2,0,false,1,null,rng,size)
  m.me.human=false
  while(m.winner==null)step(m,1/hz,{})
  const s=m.metro.stats,pct=(a,b)=>+(a*100/(b||1)).toFixed(2)
  parentPort.postMessage({seed,hz,size,winner:m.winner,time:Math.round(m.t),hold:Math.round(s.longest),
    sweep:pct(s.sweep,m.t),hall:pct(s.hall,s.deaths),early:pct(s.early,s.respawns),bypass:pct(s.bypass,s.crossings),
    deaths:s.deaths,crossings:s.crossings,flips:m.metro.log.filter(e=>e.type==='FlagOwnerChanged'&&e.flag==='B'&&e.owner!=null).length})
}else{
  const [count=20,hz=60,size=32,jobs=Math.min(8,availableParallelism()),file,seed=1234]=process.argv.slice(2)
  if(![count,hz,jobs].every(v=>Number.isInteger(+v)&&v>0)||![16,24,32].includes(+size)||!Number.isInteger(+seed))
    throw Error('Expected rounds, Hz, team size (16/24/32), workers, optional JSON file and first seed')
  const results=[]
  let id=0
  async function run(){
    while(id<+count){
      const worker=new Worker(new URL(import.meta.url),{workerData:{seed:+seed+id,id:id++,hz:+hz,size:+size}})
      const r=await new Promise((resolve,reject)=>worker.once('message',resolve).once('error',reject))
      results.push(r);console.log(r.seed,r.winner,r.time,r.hold,r.sweep,r.hall,r.early,r.bypass,r.flips)
    }
  }
  await Promise.all(Array.from({length:Math.min(+count,+jobs)},run))
  if(file)writeFileSync(file,JSON.stringify(results.sort((a,b)=>a.seed-b.seed),null,2))
  console.log([...factions,'Draw'].join(' / '),...[0,1,2].map(i=>results.filter(r=>r.winner===i).length))
  for(const key of ['time','hold','sweep','hall','early','bypass','flips']){
    const values=results.map(r=>r[key]).sort((a,b)=>a-b)
    const rank=p=>values[Math.ceil(p*values.length)-1]
    console.log(key,'median',(values[(values.length-1)>>1]+values[values.length>>1])/2,'mean',+(values.reduce((a,b)=>a+b,0)/values.length).toFixed(2),'P10–P90',rank(.1),rank(.9))
  }
}
