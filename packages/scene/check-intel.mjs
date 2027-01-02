// Windows-only, local offscreen benchmark. Uses a fresh headless Edge profile
// and a loopback server. Nothing is written to the user's graphics preferences.
import {execFileSync,spawn} from 'node:child_process'
import {readFile,mkdtemp,realpath,rm} from 'node:fs/promises'
import {createServer} from 'node:http'
import {randomUUID} from 'node:crypto'
import {tmpdir} from 'node:os'
import {dirname,join} from 'node:path'

if(process.platform!=='win32'||!process.argv[2])throw Error('On Windows pass the path to three.module.js r160')
const flags=process.argv.slice(3)
if(flags.some(k=>!['wrecks','high','performance','fullhd','bots','long','steel','demolition','rush','starfall','mine','bastions','sustained','crossing','bridge','hangar','engines'].includes(k)))throw Error('Unknown benchmark option')
if(flags.includes('sustained')&&(!flags.includes('bastions')||!flags.includes('long')))throw Error('Use starfall bastions long sustained')
if(flags.includes('crossing')&&(!flags.includes('starfall')||!flags.includes('long')||flags.includes('mine')||flags.includes('bastions')))throw Error('Use starfall long crossing')
if(flags.includes('bastions')&&(!flags.includes('starfall')||flags.includes('mine')))throw Error('Use starfall bastions')
if(flags.includes('mine')&&(!flags.includes('starfall')||!flags.includes('long')))throw Error('Use starfall long mine')
if(flags.includes('demolition')&&(!flags.includes('steel')||!flags.includes('long')))throw Error('Use steel long demolition')
const rooms=flags.filter(k=>['bridge','hangar','engines'].includes(k))
if(rooms.length&&(rooms.length!==1||!flags.includes('rush')||!flags.includes('long')||flags.includes('starfall')))throw Error('Use rush long and one compartment')
const wrecks=flags.includes('wrecks')
if(wrecks&&(!flags.includes('long')||flags.some(k=>!['wrecks','long','performance'].includes(k))))throw Error('Use wrecks long [performance]')
const three=await readFile(process.argv[2],'utf8')
if(!/REVISION\s*=\s*['"]160['"]/.test(three))throw Error('Use Three.js r160')
const query="Get-ItemProperty -Path 'HKLM:\\SOFTWARE\\Microsoft\\DirectX\\*' -ErrorAction SilentlyContinue | "+
  "Where-Object {$_.VendorId -eq 0x8086 -and $_.Description -match 'UHD|Iris|HD Graphics' -and $_.AdapterLuid} | "+
  'Select-Object -First 1 Description,DeviceId,AdapterLuid | ConvertTo-Json -Compress'
const detected=execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',query],
  {windowsHide:true,encoding:'utf8'}).trim()
if(!detected)throw Error('No Intel integrated adapter found')
const {Description,DeviceId,AdapterLuid}=JSON.parse(detected)
const luid=BigInt(AdapterLuid)
const adapterId=BigInt.asIntN(32,luid>>32n)+','+BigInt.asUintN(32,luid)
const edge=join(process.env['ProgramFiles(x86)'],'Microsoft','Edge','Application','msedge.exe')
const endpoint='/'+randomUUID()
const html=(await readFile(new URL(wrecks?'wreck-stress.html':'metro-stress.html',import.meta.url),'utf8'))
  .replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js','/three.mjs')
  .replace('<script type="module">','<script>addEventListener("unhandledrejection",e=>dispatchEvent(new CustomEvent("metro-result",{detail:{error:String(e.reason?.stack||e.reason).slice(0,1000)}})));'+
    'addEventListener("error",e=>dispatchEvent(new CustomEvent("metro-result",{detail:{error:e.message+" "+e.filename+":"+e.lineno}})));addEventListener("metro-result",e=>fetch("'+endpoint+
    '",{method:"POST",body:JSON.stringify(e.detail)}),{once:true})</script><script type="module">')
let complete
const result=new Promise(resolve=>{complete=resolve})
const server=createServer(async(req,res)=>{
  const {pathname}=new URL(req.url,'http://127.0.0.1')
  try{
    if(pathname===endpoint&&req.method==='POST'){
      let data=''
      for await(const chunk of req){
        data+=chunk
        if(data.length>8192){res.writeHead(413).end();return}
      }
      complete(JSON.parse(data))
      res.writeHead(204).end()
    }else if(pathname==='/')res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html)
    else if(pathname==='/three.mjs'||/^\/src\/global\/[\w-]+\.js$/.test(pathname)){
      const code=pathname==='/three.mjs'?three:await readFile(new URL('.'+pathname,import.meta.url))
      res.writeHead(200,{'Content-Type':'text/javascript'}).end(code)
    }else res.writeHead(404).end()
  }catch{res.writeHead(400).end()}
})
const temp=await realpath(tmpdir())
const profile=await mkdtemp(join(temp,'xh-metro-'))
let child,exit,timer
try{
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
  const url='http://127.0.0.1:'+server.address().port+'/?gpu=intel&'+flags.join('&')
  console.log('Requested',Description,DeviceId.toString(16))
  // Keep the headless process attached to this runner. A compatibility
  // relaunch exits with code 0 before the loopback server receives a frame.
  child=spawn(edge,['--headless','--edge-skip-compat-layer-relaunch','--user-data-dir='+profile,'--no-first-run','--no-default-browser-check',
    ...(rooms.length?['--autoplay-policy=no-user-gesture-required','--mute-audio']:[]),
    '--disable-background-networking','--disable-sync','--use-angle=d3d11','--use-adapter-luid='+adapterId,url],
    {windowsHide:true,stdio:'ignore'})
  exit=new Promise(resolve=>{
    child.once('exit',(code,signal)=>resolve({error:'Edge exited early ('+(signal??code)+')'}))
    child.once('error',e=>resolve({error:e.message}))
  })
  timer=setTimeout(()=>complete(null),flags.includes('long')?flags.includes('steel')?420000:180000:45000)
  const stats=await Promise.race([result,exit])
  if(stats?.error)throw Error(stats.error)
  if(!stats?.adapter)throw Error('Missing benchmark result. Check the Edge installation and local modules.')
  const device=new RegExp('0x0*'+DeviceId.toString(16)+'\\b','i')
  if(!/Intel/i.test(stats.adapter)||!device.test(stats.adapter)||/NVIDIA|SwiftShader/i.test(stats.adapter))
    throw Error('Intel adapter mismatch. Discarding run on '+stats.adapter)
  if(flags.includes('starfall')&&(stats.map!=='Starfall'||!stats.shots||flags.includes('long')&&!stats.impacts))throw Error('Incomplete Starfall workload')
  if(flags.includes('mine')&&(!stats.passage?.[0]||!stats.passage[1]))throw Error('Incomplete passage workload '+JSON.stringify(stats))
  if(flags.includes('bastions')&&stats.lookouts!==3)throw Error('Expected 3 bastion guards '+JSON.stringify(stats))
  if(flags.includes('sustained')&&(stats.aliveFrames!==1800||!stats.playerShots))throw Error('Incomplete live fire '+JSON.stringify(stats))
  if(flags.includes('crossing')&&stats.crossings?.join()!=='true,true,true')throw Error('Incomplete bridge workload '+JSON.stringify(stats))
  if(flags.includes('rush')&&(stats.map!=='First Light'||!stats.shots))throw Error('Incomplete Rush workload')
  if(flags.includes('steel')&&(stats.map!=='Steel Tide'||!stats.shots||stats.samples!==(flags.includes('long')?5400:300)))
    throw Error('Incomplete Steel Tide workload')
  if(flags.includes('demolition')&&(stats.collapses?.join()!=='6,36'||stats.windows?.some(w=>w.event.n!==900)))
    throw Error('Incomplete demolition workload '+JSON.stringify(stats))
  if(rooms.length){
    const a=stats.audio
    if(a?.room!==rooms[0]||a.state!=='running'||Math.abs(a.seconds-stats.seconds)>.75||a.signal<.95||!a.botShots||!a.playerShots||!a.damage)
      throw Error('Invalid cabin workload '+JSON.stringify(stats))
  }
  if(wrecks&&(stats.map!=='Training'||stats.samples!==2400||stats.latePrograms.length))
    throw Error('Incomplete wreck run or shader linked during playback '+JSON.stringify(stats))
  console.log(JSON.stringify(stats))
}finally{
  clearTimeout(timer)
  if(child?.pid&&child.exitCode===null)child.kill()
  await exit
  server.closeAllConnections()
  server.close()
  if(dirname(await realpath(profile))===temp)await rm(profile,{recursive:true,maxRetries:8,retryDelay:200})
}
