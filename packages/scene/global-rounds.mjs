import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {parseArgs} from 'node:util'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {start,step} from './src/global/simulation.js'
import {spawn,available} from './src/global/rules.js'
import {carrier} from './src/global/wake-data.js'
import {rules} from './src/global/config.js'
import {observe,summarize} from './global-metrics.mjs'

function simulate({id,seed,team,hz,trace}){
  let state=seed
  const rng=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const m=start(team,0,false,1,team?undefined:carrier,rng,team?'foot':'ride')
  const events=[]
  const observer=observe(m,hz,trace?event=>events.push(event):null)
  while(m.winner==null){
    observer.beforeStep()
    step(m,1/hz)
    observer.sample()
    if(m.me.dead&&m.me.dead<=m.t&&m.winner==null){
      const sites=available(m,team)
      if(sites.length)spawn(m,m.me,sites.find(p=>p.i===2)||sites[0])
    }
  }
  const result={id,seed,team,hz,...observer.finish()}
  if(trace)writeFileSync(join(trace,[seed,team,hz].join('-')+'.json'),JSON.stringify({result,events}))
  return result
}

async function run(){
  const {values,positionals}=parseArgs({allowPositionals:true,options:{
    holdout:{type:'boolean'},paired:{type:'boolean'},swap:{type:'boolean'},
    jobs:{type:'string'},trace:{type:'string'},out:{type:'string'}
  }})
  const [count=1,offset=0,hz=rules.hz]=positionals.map(Number)
  const jobs=Number(values.jobs??1)
  if(!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(offset)||offset<0||
    ![20,rules.hz].includes(hz)||!Number.isInteger(jobs)||jobs<1||jobs>8||positionals.length>3)
    throw Error('Use [seed count] [offset] [20 or 60 Hz] [--jobs=1..8] [--holdout] [--paired or --swap] [--trace=dir] [--out=file]')
  if(values.swap&&values.paired)throw Error('Choose --paired or --swap')
  if(values.trace)mkdirSync(values.trace,{recursive:true})
  const queue=[]
  for(let id=offset;id<offset+count;id++){
    const seed=(values.holdout?827301:1234)+id
    const teams=values.paired?[0,1]:[(id%2)^Number(!!values.swap)]
    for(const team of teams)queue.push({id,seed,team,hz,trace:values.trace})
  }
  const rounds=[]
  async function batch(){
    while(queue.length){
      const task=queue.shift()
      const r=jobs===1?simulate(task):await new Promise((resolve,reject)=>{
        const worker=new Worker(new URL(import.meta.url),{workerData:task})
        worker.once('message',resolve)
        worker.once('error',reject)
        worker.once('exit',code=>{if(code)reject(Error('Simulation worker exited '+code))})
      })
      rounds.push(r)
      const {seed,team,winner,first,blueAirfield,blueTakeoff,duration,takeoffs,launchCrashes}=r
      console.log(JSON.stringify({seed,team,winner,first,blueAirfield,blueTakeoff,duration,takeoffs,launchCrashes}))
    }
  }
  await Promise.all(Array.from({length:Math.min(jobs,queue.length)},batch))
  rounds.sort((a,b)=>a.seed-b.seed||a.team-b.team)
  const summary=summarize(rounds)
  console.log(JSON.stringify(summary))
  if(values.out)writeFileSync(values.out,JSON.stringify({hz,summary,rounds},null,2)+'\n')
}

if(isMainThread)await run()
else parentPort.postMessage(simulate(workerData))
