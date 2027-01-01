import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {availableParallelism} from 'node:os'
import {create,step} from './src/global/lemon-bay.js'
import {kit} from './src/global/config.js'

// Each seed plays twice. Reverse initiative and exchange the two rosters
// (including their weapons at each reinforcement) across the same terrain.
function play(seed,team){
  let n=seed
  const m=create({team,random:()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})
  m.me.human=false
  if(team){
    const swap=a=>{a.ammo=kit(1-a.team,a.role,false)}
    const deploy=m.field.deploy
    m.field.deploy=(a,site)=>{
      if(!deploy(a,site))return false
      swap(a);return true
    }
    m.units.forEach(swap)
    m.units.sort((a,b)=>b.team-a.team)
  }
  let without=0,last=null,held=false
  const heldTime=[0,0,0,0,0],arrivals=Array(10).fill(0),blocked=[0,0]
  for(let i=0;m.winner==null&&i<1801*60;i++){
    step(m,1/60)
    if(i%60===0){
      for(const p of m.flags){
        if(p.owner!=null)heldTime[p.i]+=p.owner?1:-1
        for(const side of [0,1])if(p.count[side])arrivals[side*5+p.i]||=i/60
      }
      for(const a of m.units)if(a.stalled>m.t)blocked[a.team]++
    }
    const owner=m.flags[2].owner
    if(owner==null||last!==owner||m.flags.filter(p=>p.owner===1-owner).length<3)without=0
    else if(++without>=1800)held=true
    last=owner
  }
  const {respawns,early,changes}=m.field.stats
  return {seed,team,sec:Math.round(m.t),winner:m.winner,respawns,early,held,changes:changes.length,heldTime,arrivals,blocked}
}
if(!isMainThread)parentPort.postMessage(play(...workerData))
else{
  const count=Number(process.argv[2]||20)*2
  const jobs=Array.from({length:count},(_,i)=>[1234+(i>>1)*9767,i%2]),results=[]
  async function worker(){
    while(jobs.length){
      const result=await new Promise((resolve,reject)=>{
        new Worker(new URL(import.meta.url),{workerData:jobs.shift()}).on('message',resolve).on('error',reject)
      })
      results.push(result);if(process.argv.includes('--details'))console.log(JSON.stringify(result))
    }
  }
  await Promise.all(Array.from({length:Math.min(8,Math.max(1,availableParallelism()-2))},worker))
  results.sort((a,b)=>a.sec-b.sec)
  const sum=k=>results.reduce((a,b)=>a+b[k],0)
  for(const k of ['arrivals','heldTime','blocked'])console.log(k,results[0][k].map((_,i)=>Math.round(results.reduce((a,b)=>a+b[k][i],0)/count)))
  console.log({rounds:count,wins:[0,1,2].map(i=>results.filter(r=>r.winner===i).length),
    median:(results[count/2-1].sec+results[count/2].sec)/2,respawns:sum('respawns'),
    early:sum('early'),percent:100*sum('early')/sum('respawns'),held:sum('held')})
}
