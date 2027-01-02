import {planScale as k} from './src/global/starfall-fort.js'
import {create,step} from './src/global/starfall.js'
import assert from 'node:assert/strict'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
const count=Number(process.argv[2]??8)
const firstSeed=Number(process.argv[3]??1234)
const parallel=Number(process.argv[4]??1)
function simulate(seed){
  let state=seed
  const m=create({random:()=> (state=Math.imul(state,1664525)+1013904223>>>0)/4294967296})
  m.me.human=false
  const stages=[],crossed=new Set(),manned=new Set(),patrols=[new Set(),new Set()]
  let shellDeaths=0,smoke=0,frag=0
  const onShot=m.field.onShot
  m.field.onShot=(a,slot)=>{
    onShot?.(a,slot)
    if(slot===3){if(a.role===3)smoke++;else frag++}
  }
  const routesUsed=new Set()
  let lanes=[0,0,0],deaths=[0,0],routes=new Map(),heat={}
  const death=m.field.death
  m.field.death=(a,k)=>{
    death(a,k)
    deaths[a.team]++
    if(k?.name.endsWith('artillery'))shellDeaths++
    const cell=[Math.floor((a.x-m.field.view.x)/8),Math.floor(a.y/8)].join(',')
    heat[cell]=(heat[cell]??0)+1
    routes.delete(a)
  }
  let began=m.rush.until,tickets=m.tickets[0],first,peak=0
  const stats=m.flags.map(p=>p.targets.map(q=>({id:q.id,arms:0,disarms:0,destroyed:false})))
  for(let n=0;n<60*1500&&m.winner==null;n++){
    const p=m.flags[m.rush.index]
    step(m,1/60)
    for(let i=0;i<2;i++){
      const q=p.targets[i],s=stats[p.i][i]
      if(q.destroyed)s.destroyed=true
      else if(q.armedAt!=null&&s.arms===s.disarms)s.arms++
      else if(q.armedAt==null&&s.arms>s.disarms)s.disarms++
    }
    if(n%30===0)for(const a of m.units)if(a.hp){
      const x=(a.x-p.x)/k
      if(p.i>=2)for(const b of m.field.spans)if(Math.hypot(a.x-b.post.x,a.y-b.y)<5)
        routesUsed.add(b.id+'-'+a.team)
      if(p.i===1&&Math.abs(x)<5&&a.y>54*k&&a.y<67*k)routesUsed.add('outwork'+a.team)
      if(p.i===2&&a.y>128*k&&a.y<137*k&&m.field.floor(a.x,a.y)+a.z<11){
        if(Math.abs(x)<4)routesUsed.add('gate'+a.team)
        if(x<-20&&x>-30)routesUsed.add('gallery'+a.team)
      }
    }
    if(p.i>=2&&n%30===0)for(const a of m.units){
      if(!a.hp||!m.field.ring.contains(a))continue
      const x=Math.abs(a.x-p.x)/k
      if(x<12&&a.y<142*k||x>64&&a.y>150*k&&a.y<190*k||x>38&&x<65&&a.y>237*k&&a.y<280*k)
        patrols[a.team].add(a.i+':'+a.deaths)
    }
    if(p.count[0])first??=m.t
    if(p.i>=2&&n%30===0)for(const a of m.units)if(a.hp&&a.team&&m.field.floor(a.x,a.y)>16.3){
      const x=a.x-p.x
      manned.add(p.i===2?(x>0?'SE':'SW'):a.y>270*k?'N':x>0?'E':'W')
    }
    if(p.i===2&&n%6===0)for(const a of m.units)if(!a.team&&a.hp&&
      Math.abs(a.x-m.field.passage.plug.x)<3&&a.y>128*k&&a.y<132*k)crossed.add(a.i+':'+a.deaths)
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
    if(m.rush.index===p.i)peak=Math.max(peak,m.rush.progress)
    if(p.owner===0||m.winner===1){
      stages.push({id:p.id,targets:stats[p.i],seconds:Math.round(m.t-began),first:first?Math.round(first-began):null,
        tickets,lanes,deaths,hot:Object.entries(heat).sort((a,b)=>b[1]-a[1]).slice(0,3),peak:p.owner===0?100:Math.floor(100*peak)})
      lanes=[0,0,0];deaths=[0,0];routes.clear();heat={}
      began=m.rush.until;tickets=m.tickets[0];first=null;peak=0
    }
  }
  assert(m.winner===0||m.winner===1)
  const events=m.field.history.events
  assert.equal(events.at(-1).kind,'end')
  assert.equal(events.at(-1).tickets,m.tickets[0])
  assert.equal(events.filter(e=>e.kind==='counter'&&e.label.endsWith('Disarmed')).length,
    stats.flat().reduce((sum,q)=>sum+q.disarms,0))
  assert.equal(events.filter(e=>e.label.endsWith('Destroyed')).length,stats.flat().filter(q=>q.destroyed).length)
  assert.equal(events.filter(e=>e.kind==='bridge').length,events.filter(e=>e.kind==='repair').length+
    m.field.spans.filter(b=>b.gone).length)
  assert.equal(events.filter(e=>e.label==='East tunnel opened').length,m.field.passage.opens)
  assert.equal(events.filter(e=>e.label==='East tunnel sealed').length,m.field.passage.seals)
  const result={...m.field.rushStats,smoke,frag,end:!m.winner?'cleared':m.tickets[0]?'time':'tickets',opens:m.field.passage.opens,seals:m.field.passage.seals,crossed:crossed.size,
    routesUsed:[...routesUsed],manned:[...manned],patrols:patrols.map(s=>s.size),impacts:m.field.barrage.impacts,shellDeaths,seed,win:m.winner?'DEF':'ATK',time:Math.round(m.t),stages}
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
  for(const key of ['opens','seals','crossed','impacts','shellDeaths','smoke','frag','counters','holds','bounds'])
    console.log(key,results.reduce((n,r)=>n+r[key],0))
  const stages={}
  for(const result of results)for(const p of result.stages)(stages[p.id]??=[]).push(p)
  for(const [id,group] of Object.entries(stages)){
    const lanes=[0,1,2].map(i=>group.reduce((n,p)=>n+p.lanes[i],0))
    const targets=group.flatMap(p=>p.targets)
    const sum=k=>targets.reduce((n,t)=>n+Number(t[k]),0)
    console.log(id,group.filter(p=>p.peak===100).length+'/'+group.length,'median',median(group.map(p=>p.seconds)),
      'arms',sum('arms'),'disarms',sum('disarms'),'destroyed',sum('destroyed'),'median spent',median(group.map(p=>p.deaths[0])),'entries',...lanes)
  }
  console.log('Rounds',count,'ATK wins',results.filter(r=>r.win==='ATK').length,'median seconds',median(results.map(r=>r.time)))
}
