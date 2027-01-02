// Offline, deterministic render of the developer tour through the game mixer.
// No capture devices, external files, network services or system audio.
import {spawn} from 'node:child_process'
import {createServer} from 'node:http'
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'

async function render(){
  const {tourClock}=await import('/first-light-tour.js')
  const {soundscape}=await import('/src/global/soundscape.js')
  const ctx=new OfflineAudioContext(2,24000*24,24000)
  // The offline clock is paused only while scheduling the next simulation update.
  const bus=new Proxy(ctx,{get(o,k){
    if(k==='state')return 'running'
    if(k==='resume')return async()=>{}
    const v=o[k]
    return typeof v==='function'?v.bind(o):v
  }})
  const audio=soundscape(bus),advance=tourClock()
  audio.resume()
  const pending=[]
  for(let n=0;n<24*30;n++)pending.push(ctx.suspend(n/30).then(()=>{
    const {m,cam}=advance(n/30)
    audio.tick(m,cam)
    return ctx.resume()
  }))
  const [out]=await Promise.all([ctx.startRendering(),...pending])
  const l=out.getChannelData(0),r=out.getChannelData(1),pcm=new Int16Array(out.length*2)
  for(let i=0;i<l.length;i++){
    if(!Number.isFinite(l[i]+r[i])||Math.max(Math.abs(l[i]),Math.abs(r[i]))>=1)throw Error('Invalid mix at '+i)
    pcm[2*i]=l[i]*32767;pcm[2*i+1]=r[i]*32767
  }
  return pcm.buffer
}
const endpoint='/'+randomUUID()
const html='<script type="module">('+render.toString()+')().catch(e=>String(e.stack)).then(body=>fetch("'+endpoint+'",{method:"POST",body}))</script>'
let finish
const result=new Promise(resolve=>finish=resolve)
const server=createServer(async(req,res)=>{
  const path=req.url
  try{
    if(path===endpoint&&req.method==='POST'){
      const data=[]
      for await(const chunk of req)data.push(chunk)
      finish(Buffer.concat(data));res.end()
    }else if(path==='/')res.writeHead(200,{'Content-Type':'text/html'}).end(html)
    else if(path==='/first-light-tour.js'||/^\/src\/global\/[\w-]+\.js$/.test(path))
      res.writeHead(200,{'Content-Type':'text/javascript'}).end(await readFile(new URL('.'+path,import.meta.url)))
    else res.writeHead(404).end()
  }catch{res.end()}
})
const profile=await mkdtemp(join(tmpdir(),'fl-mix-'))
let child,timer
try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const edge=join(process.env['ProgramFiles(x86)'],'Microsoft','Edge','Application','msedge.exe')
  child=spawn(edge,['--headless','--no-first-run','--disable-background-networking','--user-data-dir='+profile,
    'http://127.0.0.1:'+server.address().port],{windowsHide:true,stdio:'ignore'})
  child.once('error',()=>finish(null))
  timer=setTimeout(()=>finish(null),60000)
  const data=await result
  assert(data,'Offline audio render timed out')
  if(data.length!==24*96000)throw Error(data.toString().slice(0,500))
  for(const [a,b] of [[0,4],[4,8],[8,13],[13,18],[18,24]]){
    let power=0,stereo=0,peak=0
    for(let i=a*96000;i<b*96000;i+=4){
      const l=data.readInt16LE(i)/32768,r=data.readInt16LE(i+2)/32768
      power+=l*l+r*r;stereo+=(l-r)**2;peak=Math.max(peak,Math.abs(l),Math.abs(r))
    }
    assert(power>1&&stereo>.00001)
    console.log(a+'–'+b+'s', (10*Math.log10(power/((b-a)*48000))).toFixed(1)+' dBFS RMS',peak.toFixed(3)+' peak')
  }
  const wav=Buffer.alloc(44)
  wav.write('RIFF');wav.writeUInt32LE(data.length+36,4);wav.write('WAVEfmt ',8)
  wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22)
  wav.writeUInt32LE(24000,24);wav.writeUInt32LE(96000,28);wav.writeUInt16LE(4,32)
  wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(data.length,40)
  await writeFile('.handoff-tmp/first-light-mix.wav',Buffer.concat([wav,data]))
}finally{
  clearTimeout(timer);server.closeAllConnections();server.close()
  if(child?.pid&&child.exitCode===null){child.kill();await new Promise(resolve=>child.once('exit',resolve))}
  await rm(profile,{recursive:true,force:true,maxRetries:8,retryDelay:200})
}
