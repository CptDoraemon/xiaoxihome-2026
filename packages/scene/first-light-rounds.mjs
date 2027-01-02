import {create,step} from './src/global/first-light.js'
import assert from 'node:assert/strict'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
const count=Number(process.argv[2]??8)
const firstSeed=Number(process.argv[3]??1234)
const parallel=Number(process.argv[4]??1)
function simulate(seed){
  let state=seed
  const m=create({random:()=> (state=Math.imul(state,1664525)+1013904223>>>0)/4294967296})
  m.me.human=false
  const stages=[]
  const track=new Map(m.flags.flatMap(p=>p.targets.map(q=>[q,{arms:0,disarms:0,armed:false}])))
  let lanes=[0,0,0],deaths=[0,0],routes=new Map(),heat={}
  const death=m.field.death
  m.field.death=(a,k)=>{
    death(a,k)
    deaths[a.team]++
    const cell=[Math.floor((a.x-m.field.view.x)/8),Math.floor(a.y/8)].join(',')
    heat[cell]=(heat[cell]??0)+1
    routes.delete(a)
  }
  let began=m.rush.until,tickets=m.tickets[0],first
  for(let n=0;n<60*1500&&m.winner==null;n++){
    const p=m.flags[m.rush.index]
    step(m,1/60)
    for(const q of p.targets){
      const events=track.get(q),armed=q.armedAt!=null
      if(armed&&!events.armed){first??=m.t;events.arms++}
      if(!armed&&events.armed&&!q.destroyed)events.disarms++
      events.armed=armed
    }
    // Record each attacking life once, using the last lane before the zone.
    if(n%6===0&&m.rush.index===p.i&&m.t>=began)for(const a of m.units){
      if(a.team||!a.hp||routes.get(a)===-1)continue
      const lane=a.x<p.x-6?0:a.x>p.x+6?2:1
      if(a.y<=p.via[0].y)routes.set(a,lane)
      if(m.field.inside(a,p)){
        lanes[routes.get(a)??lane]++
        routes.set(a,-1)
      }
    }
    if(p.owner===0||m.winner===1){
      stages.push({id:p.id,seconds:Math.round(m.t-began),firstArm:first?Math.round(first-began):null,
        devices:p.targets.map(q=>{const {arms,disarms}=track.get(q);return {id:q.id,arms,disarms}}),
        ladders:p.i===1?m.field.assaultRoutes.filter(r=>r.built===1).length:undefined,
        tickets,lanes,deaths,hot:Object.entries(heat).sort((a,b)=>b[1]-a[1]).slice(0,3),destroyed:p.targets.filter(q=>q.destroyed).map(q=>q.id)})
      lanes=[0,0,0];deaths=[0,0];routes.clear();heat={}
      began=m.rush.until;tickets=m.tickets[0];first=null
    }
  }
  assert(m.winner===0||m.winner===1)
  const result={seed,win:m.winner?'DEF':'ATK',time:Math.round(m.t),stages}
  return result
}
if(!isMainThread){
  for(const seed of workerData)parentPort.postMessage(simulate(seed))
}else{
  assert([count,firstSeed,parallel].every(Number.isInteger)&&count>0&&parallel>0&&parallel<=12)
  const results=[]
  function collect(result){
    results.push(result)
    console.log(JSON.stringify(result))
  }
  const seeds=Array.from({length:count},(_,i)=>firstSeed+i)
  if(parallel===1)for(const seed of seeds)collect(simulate(seed))
  else await Promise.all(Array.from({length:Math.min(count,parallel)},(_,i)=>new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:seeds.filter((_,j)=>j%parallel===i)})
    worker.on('message',collect).on('error',reject).on('exit',code=>code?reject(Error('Worker exit '+code)):resolve())
  })))
  assert.equal(results.length,count)
  const median=values=>{
    values.sort((a,b)=>a-b)
    const i=values.length/2
    return (values[Math.floor(i)]+values[Math.ceil(i)-1])/2
  }
  const stages={}
  for(const result of results)for(const p of result.stages)(stages[p.id]??=[]).push(p)
  for(const [id,group] of Object.entries(stages)){
    const lanes=[0,1,2].map(i=>group.reduce((n,p)=>n+p.lanes[i],0))
    console.log(id,group.filter(p=>p.destroyed.length===2).length+'/'+group.length,'median',median(group.map(p=>p.seconds)),'entries',...lanes)
    for(const i of [0,1]){
      const devices=group.map(s=>s.devices[i])
      console.log(devices[0].id,'armed',devices.reduce((n,q)=>n+q.arms,0),'disarmed',devices.reduce((n,q)=>n+q.disarms,0))
    }
  }
  console.log('Rounds',count,'ATK wins',results.filter(r=>r.win==='ATK').length,'median seconds',median(results.map(r=>r.time)))
}
