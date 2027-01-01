import {altitude} from './elevation.js'
import {eye,seatPosition} from './ballistics.js'
import {clamp} from './config.js'

// Short, seeded mono samples. A shared bank keeps the cost of automatic
// weapons independent of the number of rounds in the match.
const rate=24000,tau=2*Math.PI
const rounds={
  side:[.27,146,18,.65],rifle:[.4,114,13,.87],smg:[.28,161,19,.91],
  support:[.49,94,11,.84],sniper:[.82,74,8,.73],heavy:[.53,87,10,.9],
  cannon:[1.19,53,5.7,.63],launch:[.77,68,6,.4],blast:[1.56,43,3.6,.42],
  splash:[1.27,59,3.9,.31]
}
const loops={tank:47,jeep:72,boat:63,jet:103,gunship:18,lift:15}
const variants={
  'M9':'side','QSZ-92':'side','MP5':'smg','QCW-05':'smg','M249':'support','QBB-95':'support',
  'M24':'sniper','Type 88':'sniper','M4A1':'rifle','QBZ-97':'rifle',Cannon:'cannon',
  Gatling:'heavy',HMG:'heavy',Autocannon:'heavy',Minigun:'heavy',GPMG:'heavy',Coax:'heavy',CIWS:'heavy',
  'M203':'launch','35mm':'launch',SRAW:'launch','PF-98':'launch',AAM:'launch',SAM:'launch',
  'QW-2':'launch','FIM-92':'launch',Rockets:'launch',TOW:'launch'
}
export function waveform(kind){
  const spec=rounds[kind],rpm=loops[kind]
  const seconds=rpm?1:spec?.[0]??(kind==='reload'?.19:.31)
  const data=new Float32Array(Math.round(seconds*rate))
  let seed=788,low=0,mid=0
  for(let i=0;i<data.length;i++){
    const t=i/rate,noise=((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1
    low+=.033*(noise-low);mid+=.26*(noise-mid)
    let s
    if(rpm){
      const u=tau*rpm*t,blade=Math.max(0,Math.cos(u))**6
      if(kind==='jet')s=low*.92+mid*.24+noise*.039+Math.sin(u*8)*.029
      else if(kind==='lift'||kind==='gunship')s=(.24*Math.sin(u*3)+low+mid*.35)*(.27+.97*blade)+.066*Math.sin(u*9)
      else{
        const tread=kind==='tank'?.62*mid*Math.max(0,Math.sin(29*tau*t))**9:0
        s=.11*Math.sin(u)+.116*Math.sin(u*2)+.055*Math.sin(u*4)+low*.43+blade*mid*.15+tread
        if(kind==='boat')s+=(noise*.09+mid*.2)*(.73+.23*Math.sin(tau*t*3))
      }
    }else if(spec){
      const [,freq,fall,snap]=spec
      const pressure=Math.sin(tau*freq*(t+.023*(1-Math.exp(-t*83))))
      const thump=pressure*.395*Math.exp(-fall*1.7*t)
      const crack=(noise-mid)*snap*Math.exp(-t*(kind==='blast'?37:94))
      const rumble=(low*2.13+mid*.43)*Math.exp(-fall*t)
      const echo=.43*mid*(Math.exp(-Math.abs(t-.097)*36)+.52*Math.exp(-Math.abs(t-.172)*28))
      s=kind==='splash'?rumble+(noise*.17+mid*.28)*Math.exp(-3*t):thump+crack+rumble+echo
    }else if(kind==='swipe'){
      s=(mid*.67+low*.84)*Math.exp(-((t-.113)**2)*254)
    }else if(kind==='repair'){
      s=(noise*.3+Math.sin(tau*1137*t)*.19)*Math.exp(-31*t)
    }else if(kind==='shock'){
      s=(noise*.46+Math.sin(tau*120*t)*.24)*Math.exp(-17*t)*(.7+.3*Math.cos(tau*83*t))
    }else if(kind==='whizz'){
      const crack=(noise-mid)*Math.exp(-Math.abs(t-.021)*420)
      const sweep=Math.sin(tau*(1950*t-2450*t*t))*.17+mid*.32+(noise-mid)*.13
      s=crack*.54+sweep*Math.exp(-((t-.079)**2)*365)
    }else if(kind==='metal'){
      s=(.19*Math.sin(tau*t*1917)+.16*Math.sin(tau*t*3021))*Math.exp(-18*t)+noise*Math.exp(-120*t)
    }else if(kind==='reload'){
      const pulse=Math.exp(-t*59)+.76*Math.exp(-Math.abs(t-.047)*73)
      s=pulse*(mid+noise*.32+Math.sin(tau*438*t)*.15)
    }else{
      const splash=kind==='water'
      s=(mid*(splash?.56:1.22)+noise*(kind==='stone'?.42:.167))*Math.exp(-t*(splash?11:30))
    }
    data[i]=Math.tanh(s)*Math.min(1,i/13,(data.length-i)/130)
  }
  return data
}
export function location(listener,p){
  const dx=p.x-listener.x,dy=p.y-listener.y,dz=p.z-listener.z
  const d=Math.hypot(dx,dy,dz)
  return {d,pan:clamp((dx*Math.cos(listener.yaw)-dy*Math.sin(listener.yaw))/Math.max(1,d),-1,1)}
}

export function soundscape(ctx){
  const bank=new Map(),motors=new Map(),voices=new Set()
  const master=ctx.createGain(),limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-13;limiter.ratio.value=6
  master.gain.value=.57
  master.connect(limiter).connect(ctx.destination)
  let active=false,next=0,prev=0,serial=0
  function buffer(kind){
    if(!bank.has(kind)){
      const data=waveform(kind),b=ctx.createBuffer(1,data.length,rate)
      b.copyToChannel(data,0)
      bank.set(kind,b)
    }
    return bank.get(kind)
  }
  function source(kind,loop=false){
    const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner(),filter=ctx.createBiquadFilter()
    src.buffer=buffer(kind);src.loop=loop
    filter.type='lowpass'
    src.connect(filter).connect(gain).connect(pan).connect(master)
    const v={src,gain:gain.gain,pan:pan.pan,cut:filter.frequency}
    src.onended=()=>{
      voices.delete(v)
      src.disconnect();pan.disconnect();gain.disconnect();filter.disconnect()
    }
    return v
  }
  function play(e,d,pan){
    const name=e.kind
    const kind=variants[name]||(name.startsWith('Suppressed')?'side':name)
    const boom=['cannon','blast','splash'].includes(kind)
    const near=kind==='whizz'||e.own
    const impact=['water','soil','stone','sand','metal'].includes(kind)
    if(!impact&&!rounds[kind]&&!['whizz','reload','swipe','shock','repair'].includes(kind))return
    if(!near&&d>(boom?950:impact?82:480)||voices.size>=(near?28:22))return
    const voice=source(kind)
    voice.pan.value=e.own?0:pan*.91
    const drop=1/(1+d/(boom?93:impact?13:48))
    voice.gain.value=(near?.61:drop*(boom?.93:impact?.24:.34))*(name.startsWith('Suppressed')?.23:1)
    if(kind==='whizz')voice.gain.value*=clamp(1.13-d*.21,.21,1)
    voice.cut.value=near?10400:Math.max(750,10500/(1+d*.032))
    voice.src.playbackRate.value=(name==='QBZ-97'?.9:1)+.041*Math.sin(++serial*75)
    voice.src.start()
    voices.add(voice)
  }
  function engines(m,listener){
    const nearby=[]
    for(const v of m.vehicles){
      if(!v.hp||!loops[v.type]||!v.seats[0]&&!v.speed)continue
      const {d,pan}=location(listener,{x:v.x,y:v.y,z:altitude(v)+1.5})
      if(d<(v.air?455:133))nearby.push({v,d,pan})
    }
    nearby.sort((a,b)=>a.d-b.d)
    nearby.length=Math.min(5,nearby.length)
    const elapsed=Math.max(.045,m.t-prev)
    prev=m.t
    for(const [v,voice] of motors)if(!nearby.some(o=>o.v===v)){
      voice.gain.setTargetAtTime(0,ctx.currentTime,.047)
      voice.src.stop(ctx.currentTime+.19)
      motors.delete(v)
    }
    for(const {v,d,pan} of nearby){
      let voice=motors.get(v)
      if(!voice){
        voice=source(v.type,true)
        voice.d=d;voice.gain.value=0
        motors.set(v,voice)
        voice.src.start(0,(v.id*.39)%1)
      }
      const speed=Math.abs(v.speed),rotor=v.air&&v.type!=='jet',self=v===m.me.v
      const load=clamp(speed/(v.air?90:24),0,1)
      const doppler=clamp((voice.d-d)/elapsed,-105,105)
      const pitch=rotor?.93+.1*load:.72+.87*load
      const volume=(.165+(v.air?.27:.21)*load)/(1+d/(v.air?64:26))
      const now=ctx.currentTime
      voice.gain.setTargetAtTime(volume,now,.065)
      voice.pan.setTargetAtTime(self?0:pan*.86,now,.055)
      voice.cut.setTargetAtTime(7300/(1+d*.027),now,.07)
      voice.src.playbackRate.setTargetAtTime(pitch*343/(343-doppler),now,.082)
      voice.d=d
    }
  }
  function tick(m){
    const sounds=m.fx.sounds,a=m.me
    if(!active||ctx.state!=='running'||a.dead){sounds.length=0;return}
    const seat=seatPosition(a)
    const listener={x:seat.x,y:seat.y,z:eye(a),yaw:a.yaw}
    if(m.t>=next){engines(m,listener);next=m.t+.074}
    // Propagation is in simulation time, so pausing never queues a salvo.
    for(let i=sounds.length-1;i>=0;i--){
      const e=sounds[i],{d,pan}=location(listener,e)
      const delay=e.own||e.kind==='whizz'?0:d/343
      if(e.time+delay>m.t)continue
      sounds.splice(i,1)
      if(m.t-e.time-delay<.26)play(e,d,pan)
    }
  }
  function silence(){
    active=false
    for(const v of [...motors.values(),...voices])v.src.stop()
    motors.clear();voices.clear()
    if(ctx.state==='running')ctx.suspend().catch(()=>{})
  }
  return {tick,silence,
    resume(){if(!active||ctx.state==='suspended'){active=true;prev=next=0;ctx.resume().catch(()=>{})}},
    dispose(){silence();bank.clear();ctx.close().catch(()=>{})}}
}
