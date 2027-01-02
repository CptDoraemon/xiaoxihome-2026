import {altitude} from './elevation.js'
import {eye,seatPosition} from './ballistics.js'
import {clamp,pistolCycle} from './config.js'
import {indoors} from './weather.js'
import {fastPass} from './airstream.js'
import {warning} from './air-systems.js'

// Short, seeded mono samples. A shared bank keeps the cost of automatic
// weapons independent of the number of rounds in the match.
const rate=24000,tau=2*Math.PI
// Local mechanical one-shots. Parameters control body resonance, second
// contact delay, weight and damping. The ordinary sample bank caches them.
const contacts={
  magOut:[613,.033,.33,84],magIn:[382,.016,.54,69],tap:[173,.022,.24,93],
  packIn:[192,.037,.66,51],coverUp:[430,.064,.48,56],coverDown:[221,.018,.69,44],
  boltBack:[701,.075,.45,49],boltShut:[533,.021,.62,68],links:[1213,.029,.33,87]
}
const rounds={
  rifle:[.4,114,13,.87],smg:[.28,161,19,.91],
  support:[.49,94,11,.84],sniper:[.82,74,8,.73],heavy:[.53,87,10,.9],
  cannon:[1.19,53,5.7,.63],launch:[.77,68,6,.4],blast:[1.56,43,3.6,.42],
  splash:[1.27,59,3.9,.31],shellPop:[.28,68,18,.34]
}
// The mechanical layer stays close and distinct even with a suppressor.
// Bake it into each sample so rapid taps still use just one voice per shot.
const pistols={
  M9:{body:114,slide:1620,snap:.94},'QSZ-92':{body:169,slide:2230,snap:1.19},
  'Suppressed M9':{body:114,slide:1620,snap:.09,quiet:true},
  'Suppressed QSZ-92':{body:169,slide:2230,snap:.14,quiet:true}
}
function pistolSound(g,t,noise,low,mid){
  const {body,slide,snap,quiet}=g
  const edge=noise-mid
  const crack=(edge*snap+mid*(quiet?.43:1.24))*Math.exp(-t*(quiet?157:111))
  const phase=tau*body*(t+.012*(1-Math.exp(-t*201)))
  const punch=(Math.sin(phase)*.71+low*2.8+mid*.58)*Math.exp(-t*(quiet?58:body*.24))
  const tail=(low*1.4+mid*.35)*Math.exp(-t*(quiet?55:20))
  const gas=quiet?(Math.sin(tau*(body*.7*t+.47*(1-Math.exp(-t*230))))*.65+low*1.31)*Math.exp(-43*t):
    (low+mid*.27)*(.64*Math.exp(-Math.abs(t-.047)*64)+.32*Math.exp(-Math.abs(t-.106)*39))
  // Extraction and return to battery finish just before the next legal tap.
  const u=t-.012,v=t-pistolCycle*.78
  const slideBack=u>0?(edge*.28+Math.sin(tau*slide*u)*.23)*Math.exp(-169*u):0
  const shut=v>0?(mid*.61+edge*.19+Math.sin(tau*slide*.51*v)*.22)*Math.exp(-213*v):0
  return crack+punch+tail+gas+(slideBack+shut)*(quiet?1.24:.82)
}
const loops={ifv:55,tank:47,jeep:72,boat:63,jet:103,gunship:18,lift:15}
const effects={surf:6,fountain:3,mooring:5,rain:2,thunder:2.63,far:2.13,pass:1.61,boom:1.47,ring:1.13,glass:.554,snap:.48,flares:1.09,
  brassMetal:.245,brassTile:.164,brassSoil:.112,
  lockTone:.13,launchTone:.14,urgentTone:.108,stationAlert:.49}
Object.assign(effects,{bell:2.55,wind:2,turbine:1.5,vent:2,steam:1,spray:2,hydraulic:1,liftUp:.88,liftDown:1.09,
  fire:1.5,klaxon:1.65,breaker:.44,bulkhead:1.16,shutdown:4.3})
Object.assign(effects,{turfStep:.21,plankStep:.26,shellFall:.72})
for(const material of ['grate','tile','stair'])for(const level of ['Up','','Down'])effects[material+level]=.23
const variants={
  'MP5':'smg','QCW-05':'smg','M249':'support','QBB-95':'support',
  'M24':'sniper','Type 88':'sniper','M4A1':'rifle','QBZ-97':'rifle',Cannon:'cannon',
  'Window LMG':'support',Gatling:'heavy',HMG:'heavy',Autocannon:'heavy',Minigun:'heavy',GPMG:'heavy',Coax:'heavy',CIWS:'heavy',
  'M203':'launch','35mm':'launch',SRAW:'launch','PF-98':'launch',AAM:'launch',SAM:'launch',
  'QW-2':'launch','FIM-92':'launch',Rockets:'launch',TOW:'launch'
}
export function waveform(kind){
  const contact=contacts[kind]
  const spec=rounds[kind],rpm=loops[kind],pistol=pistols[kind]
  const seconds=rpm?1:pistol?(pistol.quiet?.123:.19):spec?.[0]??effects[kind]??(kind==='reload'?.19:.31)
  const data=new Float32Array(Math.round(seconds*rate))
  let seed=pistol?.slide??788,low=0,mid=0
  for(let i=0;i<data.length;i++){
    const t=i/rate,noise=((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1
    low+=.033*(noise-low);mid+=.26*(noise-mid)
    let s
    if(rpm){
      const u=tau*rpm*t,blade=Math.max(0,Math.cos(u))**6
      if(kind==='jet')s=low*.92+mid*.24+noise*.039+Math.sin(u*8)*.029
      else if(kind==='lift'||kind==='gunship')s=(.24*Math.sin(u*3)+low+mid*.35)*(.27+.97*blade)+.066*Math.sin(u*9)
      else{
        const tread=kind==='tank'||kind==='ifv'?.62*mid*Math.max(0,Math.sin(29*tau*t))**9:0
        s=.11*Math.sin(u)+.116*Math.sin(u*2)+.055*Math.sin(u*4)+low*.43+blade*mid*.15+tread
        if(kind==='boat')s+=(noise*.09+mid*.2)*(.73+.23*Math.sin(tau*t*3))
      }
    }else if(kind==='wind'){
      s=(low*1.7+mid*.31)*(.71+.2*Math.cos(tau*t)+.09*Math.sin(3*tau*t))
    }else if(kind==='turbine'){
      const u=tau*t
      s=(.23*Math.sin(46*u)+.13*Math.sin(92*u)+.064*Math.sin(138*u)+.029*Math.sin(322*u))*
        (.89+.11*Math.sin(6*u))+low*.74+.15*mid
    }else if(kind==='vent'){
      s=(.85*low+.23*mid)*(.85+.15*Math.cos(tau*17*t))+.052*Math.sin(tau*119*t)
    }else if(kind==='steam'){
      s=(noise-mid*.82)*(.46+.07*Math.cos(tau*t*8))+mid*.31
    }else if(kind==='spray'){
      const splash=Math.max(0,Math.sin(83*t)+Math.sin(227*t)-1.38)
      s=(mid*.57+noise*.12)*(1+splash)+splash*.14*Math.sin(tau*t*1780)
    }else if(kind==='liftUp'||kind==='liftDown'){
      // One strike upstairs, a double strike downstairs.
      const down=kind==='liftDown',hit=down&&t>=.22?t-.22:t
      const w=tau*hit*(down?654:867)
      s=(.41*Math.sin(w)+.16*Math.sin(w*2.61)+.095*Math.sin(w*4.14))*Math.exp(-6.1*hit)
        +.27*mid*Math.exp(-53*hit)+.29*Math.sin(tau*t*116)*Math.exp(-29*t)
    }else if(kind==='hydraulic'){
      s=.13*Math.sin(tau*t*172)+.05*Math.sin(tau*t*519)+.44*mid+.62*low
    }else if(kind==='fire'){
      const pop=Math.max(0,Math.sin(87*t)+Math.sin(132*t)-1.74)
      s=low*1.33+mid*.16+pop*noise*2.5
    }else if(kind==='klaxon'){
      const u=t%.81,phase=tau*(437*u-6*Math.exp(-26*u))
      s=(.41*Math.sin(phase)+.18*Math.sin(phase*2.02)+.21*Math.sin(phase*1.066)+mid*.18)*
        Math.min(1,u*28)*clamp((.61-u)*9,0,1)
    }else if(kind==='breaker'||kind==='bulkhead'){
      const door=kind==='bulkhead',end=door?.98:.073
      const strike=Math.exp(-55*t)+Math.exp(-42*Math.abs(t-end))
      const grind=door&&t<end?Math.sin(Math.PI*t/end):0
      s=strike*(.64*noise+.46*Math.sin(572*t)+.4*Math.sin(1189*t))+
        grind*(.65*low+.28*mid+.11*Math.sin(1560*t+2*Math.sin(38*t)))
    }else if(kind==='shutdown'){
      const u=t/4.3
      s=(.34*Math.sin(tau*109*t*(1-.46*u))+.14*Math.sin(tau*268*t*(1-.46*u))+
        low*1.71)*(1-u)+mid*.43*Math.exp(-2*t)
    }else if(kind==='surf'){
      const swell=.5-.5*Math.cos(t*tau/3)
      s=(low*1.55+mid*.36+noise*.061)*(.2+swell**2*(.78+.15*Math.sin(t*tau/6)))
    }else if(kind==='fountain'){
      const pulse=.68+.13*Math.sin(t*tau*3)+.18*Math.cos(t*tau*11)
      s=(mid+.27*noise-low)*pulse+.074*Math.sin(tau*(440*t+.75*Math.sin(91*t)))*Math.max(0,Math.cos(t*57))**6
    }else if(kind==='mooring'){
      const u=t<1.42?t:t<1.69?t-1.42:t<3.88?t-1.69:t-3.88
      s=(Math.sin(3640*u)+.51*Math.sin(10610*u)+mid)*Math.exp(-19*u)*.42
    }else if(kind==='bell'){
      // Inharmonic bronze strike with a short clapper transient.
      const u=tau*191*t
      s=.33*Math.sin(u)*Math.exp(-1.55*t)+.23*Math.sin(2.03*u)*Math.exp(-2*t)
        +.2*Math.sin(3.72*u)*Math.exp(-3.1*t)+.11*noise*Math.exp(-90*t)
    }else if(kind==='stationAlert'){
      const u=t<.18?t:t-.18
      const gate=Math.min(1,u*180)*Math.exp(-u*24)
      s=gate*(.21*Math.sin(tau*815*u)+.059*Math.sin(tau*1645*u)+.11*mid)
    }else if(pistol){
      s=pistolSound(pistol,t,noise,low,mid)
    }else if(spec){
      const [,freq,fall,snap]=spec
      const pressure=Math.sin(tau*freq*(t+.023*(1-Math.exp(-t*83))))
      const thump=pressure*.395*Math.exp(-fall*1.7*t)
      const crack=(noise-mid)*snap*Math.exp(-t*(kind==='blast'?37:94))
      const rumble=(low*2.13+mid*.43)*Math.exp(-fall*t)
      const echo=.43*mid*(Math.exp(-Math.abs(t-.097)*36)+.52*Math.exp(-Math.abs(t-.172)*28))
      s=kind==='splash'?rumble+(noise*.17+mid*.28)*Math.exp(-3*t):thump+crack+rumble+echo
    }else if(kind==='shellFall'){
      const u=t/seconds
      const whistle=Math.sin(tau*t*(1540-610*u)+.63*mid)
      s=(whistle*.16+mid*.22+low*.7)*u*u*Math.min(1,(1-u)*37)
    }else if(kind==='plankStep'||kind==='turfStep'){
      const board=kind==='plankStep'
      const scuff=(noise*.063+mid*.19)*Math.exp(-Math.abs(t-.061)*26)
      const heel=(low*1.05+mid*.27)*Math.exp(-t*32)
      s=heel+(board?(.18*Math.sin(t*839)+.08*Math.sin(t*1826))*Math.exp(-t*21):scuff)
    }else if(/^(grate|tile|stair)/.test(kind)){
      const hz=kind.startsWith('grate')?610:kind.startsWith('stair')?356:174
      const scale=kind.endsWith('Up')?.62:kind.endsWith('Down')?1.67:1
      const u=t%.112
      s=(Math.sin(tau*hz*scale*u)*.12+low*.92+mid*.19)*Math.exp(-u*37)*(t<.112?1:.48)
    }else if(kind.endsWith('Tone')){
      const urgent=kind==='urgentTone',hz=urgent?1370:kind==='lockTone'?611:912
      const u=kind==='lockTone'?t:t%(seconds/2)
      const envelope=Math.min(1,u*350)*Math.max(0,1-u/(kind==='lockTone'?.12:seconds*.39))
      s=.38*envelope*(Math.sin(tau*t*hz)+.23*Math.sin(tau*t*hz*2))
    }else if(kind==='flares'){
      const u=t%.115
      s=(noise*.23+mid*.32)*Math.exp(-3.5*t)
      if(t<.46)s+=(low*2.7+noise*.32+Math.sin(tau*u*(131-340*u))*.32)*Math.exp(-u*32)
    }else if(kind==='rain'){
      s=mid*.57+noise*.169+Math.max(0,noise-.935)*3.5
    }else if(kind==='thunder'||kind==='far'){
      const roll=kind==='thunder'
      const tail=.86*Math.exp(-t*2.26)+.41*Math.exp(-Math.abs(t-.47)*5)+.26*Math.exp(-Math.abs(t-1.1)*4)
      s=(2.2*low+.16*mid+.23*Math.sin(tau*(roll?41:58)*t))*tail*(roll?.74+.21*Math.sin(t*13):1)
    }else if(kind==='boom'){
      const shock=u=>u<0?0:((noise-mid)*.48*Math.exp(-113*u)+
        (.52*Math.sin(tau*(71*u-24*u*u))+low*2.17)*Math.exp(-6.3*u))
      s=shock(t-.037)+.72*shock(t-.157)+low*.65*Math.exp(-t*2.8)
    }else if(kind==='pass'){
      const doppler=Math.sin(tau*(679*t-111*t*t))
      s=(low*2.4+mid*.46+noise*.078+doppler*.067)*Math.exp(-((t-.58)**2)*6)
    }else if(kind==='ring'){
      s=Math.sin(tau*(2760*t-52*t*t))*.087*Math.exp(-2.57*t)*Math.min(1,25*t)
    }else if(kind==='glass'){
      s=noise*.56*Math.exp(-34*t)
      for(let k=0;k<5;k++){
        const u=t-k*.033
        if(u>0)s+=Math.sin(u*tau*(1413+k*447))*.143*Math.exp(-u*(13+k))
      }
    }else if(kind==='snap'){
      s=(mid+low+noise*.18)*(.79*Math.exp(-42*t)+.55*Math.exp(-Math.abs(t-.137)*41))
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
    }else if(kind==='wood'){
      const split=Math.exp(-88*Math.abs(t-.032))
      s=(.37*Math.sin(tau*t*224)+mid+low*1.2)*Math.exp(-32*t)+(noise-mid)*split*.42
    }else if(kind==='ceramic'){
      const chips=Math.exp(-94*Math.abs(t-.067))+.5*Math.exp(-78*Math.abs(t-.135))
      s=(noise*.91+mid)*Math.exp(-62*t)+(.23*Math.sin(tau*t*3326)+noise*.19)*chips
    }else if(kind==='brassMetal'||kind==='brassTile'||kind==='brassSoil'){
      const hard=kind!=='brassSoil',metal=kind==='brassMetal'
      const hz=metal?3071:2587
      const ring=Math.sin(tau*hz*t)+.5*Math.sin(tau*hz*1.464*t)+.27*Math.sin(tau*hz*2.23*t)
      s=(noise-mid)*.63*Math.exp(-t*211)+mid*.58*Math.exp(-t*67)
      if(hard)s+=ring*.29*Math.exp(-t*(metal?25:49))+.17*Math.sin(tau*737*t)*Math.exp(-t*62)
    }else if(contact){
      const [hz,gap,weight,damping]=contact
      const dt=t-gap
      const tap=Math.exp(-t*damping),latch=dt<0?0:Math.exp(-dt*damping*.83)
      const scrape=(kind==='boltBack'||kind==='coverUp')&&t<gap?Math.sin(Math.PI*t/gap):0
      const rattle=kind==='links'?Math.exp(-Math.abs(t-gap*2.4)*98)+Math.exp(-Math.abs(t-gap*4.1)*83):0
      const body=Math.sin(tau*hz*t)+.41*Math.sin(tau*hz*2.63*t)
      s=weight*((mid*2.4+body*.37)*tap+(noise-mid+body*.52)*(latch+rattle)+(noise*.24+mid*.44)*scrape)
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

export function soundscape(ctx,output=ctx.destination){
  const bank=new Map(),motors=new Map(),voices=new Set()
  const master=ctx.createGain(),limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-13;limiter.ratio.value=6
  master.gain.value=.57
  const room=ctx.createGain(),dry=ctx.createBiquadFilter()
  dry.type='lowpass';dry.frequency.value=15000
  room.gain.value=0
  master.connect(dry).connect(limiter).connect(output)
  // Short early reflections. Delays share a single input and are silent outdoors.
  const echoes=[]
  let lastReflection
  for(const [lag,level] of [[.027,.33],[.061,.23],[.109,.154],[.177,.091]]){
    const delay=ctx.createDelay(.2),gain=ctx.createGain()
    delay.delayTime.value=lag;gain.gain.value=level
    master.connect(delay).connect(gain).connect(room)
    lastReflection=delay
    echoes.push(delay,gain)
  }
  room.connect(dry)
  // Extend only the station's last reflection. One damped feedback path
  // serves the whole room, regardless of the number of soldiers firing.
  let tail,farReflection
  // Tap the already attenuated and panned shot. One return serves every
  // distant rifle in the station and follows the existing indoor mix.
  function distantReturn(){
    if(!farReflection){
      farReflection=ctx.createDelay(.5)
      farReflection.delayTime.value=.274
      const filter=ctx.createBiquadFilter(),gain=ctx.createGain()
      filter.type='lowpass';filter.frequency.value=1150;gain.gain.value=.37
      farReflection.connect(filter).connect(gain).connect(room)
      echoes.push(farReflection,filter,gain)
    }
    return farReflection
  }
  function stationTail(amount){
    if(!tail&&!amount)return
    if(!tail){
      const filter=ctx.createBiquadFilter()
      filter.type='lowpass';filter.frequency.value=2850
      tail=ctx.createGain()
      tail.gain.value=0
      lastReflection.connect(filter).connect(tail).connect(lastReflection)
      tail.connect(room)
      echoes.push(filter,tail)
    }
    tail.gain.setTargetAtTime(amount,ctx.currentTime,.065)
  }
  let active=false,next=0,prev=0,serial=0,rain,thunder=-1,ring=-10
  function buffer(kind){
    if(!bank.has(kind)){
      const data=waveform(kind),b=ctx.createBuffer(1,data.length,rate)
      b.copyToChannel(data,0)
      bank.set(kind,b)
    }
    return bank.get(kind)
  }
  function source(kind,loop=false,reflect=false){
    const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner(),filter=ctx.createBiquadFilter()
    src.buffer=buffer(kind);src.loop=loop
    filter.type='lowpass'
    src.connect(filter).connect(gain).connect(pan).connect(master)
    if(reflect)pan.connect(distantReturn())
    const v={src,gain:gain.gain,pan:pan.pan,cut:filter.frequency}
    src.onended=()=>{
      voices.delete(v)
      src.disconnect();pan.disconnect();gain.disconnect();filter.disconnect()
    }
    return v
  }
  function play(e,d,pan,field,listener){
    const name=e.kind
    let kind=variants[name]||name
    const boom=['cannon','blast','splash'].includes(kind)
    if((kind==='cannon'||kind==='blast')&&d>193)kind='far'
    const near=kind==='whizz'||e.own
    const pistol=pistols[kind],shot=rounds[kind]||pistol
    const impact=['water','soil','stone','sand','metal','wood','ceramic'].includes(kind)||field&&kind==='glass'
    if(!impact&&!shot&&!effects[kind]&&!['whizz','reload','swipe','shock','repair'].includes(kind))return
    if(!near&&d>(boom?950:impact?82:480)||voices.size>=(near?28:22))return
    if((kind==='liftUp'||kind==='liftDown')&&d>=34)return
    const step=/^(grate|tile|stair)/.test(kind)||kind==='plankStep'||kind==='turfStep'
    if(step&&!near&&voices.size>=12)return
    const path=field&&!near&&(shot||impact||step||field.filterEffects)&&field.transmission(listener,e,step)
    if(path&&step&&path.gain/(1+d/8)<.055)return
    const voice=source(kind==='reload'&&e.action?e.action:kind,false,field&&shot&&!near&&!boom&&d>40)
    voice.pan.value=e.own&&!kind.endsWith('Tone')?0:pan*.91
    const drop=1/(1+d/(boom?93:impact?13:48))
    voice.gain.value=near?.61:drop*(boom?.93:impact?.24:.34)
    if(pistol?.quiet)voice.gain.value*=e.own?.48:.23
    if(step)voice.gain.value=(near?.19:.16)/(1+d/8)
    if(kind.startsWith('brass'))voice.gain.value=(e.action==='skip'?.049:.123)/(1+d/4)
    if(kind==='whizz')voice.gain.value*=clamp(1.13-d*.21,.21,1)
    if(kind==='ring')voice.gain.value=.34
    if(kind==='liftUp'||kind==='liftDown')voice.gain.value=.66*Math.max(0,1-d/34)**2
    if(kind==='bell')voice.gain.value=.68/(1+d/112)
    if(kind==='pass')voice.gain.value=.42/(1+d/81)
    if(kind==='boom')voice.gain.value=.49/(1+d/96)
    if(kind==='thunder')voice.gain.value=.45
    voice.cut.value=kind==='far'?584:kind==='thunder'?813:near?10400:Math.max(750,10500/(1+d*.032))
    if(path){
      voice.gain.value*=path.gain
      voice.cut.value=Math.min(voice.cut.value,path.cutoff)
    }
    voice.src.playbackRate.value=(name==='QBZ-97'?.9:1)+.041*Math.sin(++serial*75)
    voice.src.start()
    voices.add(voice)
  }
  function engines(m,listener){
    const nearby=[]
    for(const v of m.vehicles){
      if(!v.hp||!loops[v.type]||!v.seats[0]&&!v.speed&&!(v.air&&v.automatic))continue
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
      if(!self&&v.type==='jet'&&speed>52&&d<108&&voice.closing>6&&doppler<=6&&m.t>(voice.pass??-1)){
        play({kind:'pass'},d,pan)
        if(speed>=fastPass&&v.z>10)play({kind:'boom'},d,pan)
        voice.pass=m.t+4
      }
      if(self&&v.type==='jet'&&v.z>10&&voice.speed<fastPass&&speed>=fastPass&&m.t>(voice.pass??-1)){
        play({kind:'boom'},0,0)
        voice.pass=m.t+6
      }
      voice.speed=speed
      voice.closing=doppler
      const path=m.field?.enginePath?.(listener,v)
      const pitch=rotor?.93+.1*load:.72+.87*load
      const volume=(.165+(v.air?.27:.21)*load)/(1+d/(v.air?64:26))
      const now=ctx.currentTime
      voice.gain.setTargetAtTime(volume*(path?.gain??1),now,.065)
      voice.pan.setTargetAtTime(self?0:pan*.86,now,.055)
      voice.cut.setTargetAtTime(Math.min(path?.cutoff??15000,7300/(1+d*.027)),now,.07)
      voice.src.playbackRate.setTargetAtTime(pitch*343/(343-doppler),now,.082)
      voice.d=d
    }
  }
  // Environmental loops use the same bus and listener as vehicle audio.
  const ambience=new Map()
  function landscape(m,listener){
    const sources=m.field?.ambience?.(listener,m)
    if(!sources&&!ambience.size)return
    const heard=new Set()
    for(const p of sources??[]){
      const {d,pan}=location(listener,p)
      if(d>=p.radius||p.gain<=0)continue
      const id=p.id??p.kind
      heard.add(id)
      let voice=ambience.get(id)
      if(!voice){
        voice=source(p.kind,true);voice.gain.value=0;voice.src.start()
        ambience.set(id,voice)
      }
      voice.gain.setTargetAtTime(p.gain*(1-d/p.radius)**2,ctx.currentTime,.14)
      voice.pan.setTargetAtTime(pan*.55,ctx.currentTime,.13)
      voice.cut.setTargetAtTime((p.cutoff??7600)/(1+.064*d),ctx.currentTime,.15)
      if(p.pitch!=null)voice.src.playbackRate.setTargetAtTime(p.pitch,ctx.currentTime,.1)
    }
    for(const [id,voice] of ambience)if(!heard.has(id)){
      voice.gain.setTargetAtTime(0,ctx.currentTime,.075)
      voice.src.stop(ctx.currentTime+.35);ambience.delete(id)
    }
  }
  let alarm=0,level=0
  function tick(m,camera){
    const sounds=m.fx.sounds,a=m.me
    if(!active||ctx.state!=='running'||a.dead&&!camera){sounds.length=0;return}
    const seat=seatPosition(a)
    const listener=camera??{x:seat.x,y:seat.y,z:eye(a),yaw:a.yaw}
    const alert=a.v?.air&&!a.seat&&warning(m,a.v)
    if(alert&&(level!==alert.level||m.t>=alarm)){
      play({kind:['','lockTone','launchTone','urgentTone'][alert.level],own:true},0,Math.sin(alert.az)*.68)
      alarm=m.t+alert.period
    }
    level=alert?.level||0
    if(m.t>=next){
      const mix=m.field?.roomMix?.(listener)
      const inside=mix?!!mix.early:indoors(listener.x,listener.y,listener.z)
      room.gain.setTargetAtTime(mix?.early??(inside?.81:0),ctx.currentTime,.048)
      stationTail(mix?.tail??0)
      const w=m.field?.weatherAt?.(m.t)
      if(w&&w.rain>.008){
        if(!rain){
          rain=source('rain',true);rain.gain.value=0
          rain.src.start()
        }
        rain.cut.setTargetAtTime(inside?1860:7660,ctx.currentTime,.16)
        rain.gain.setTargetAtTime(w.rain*(inside?.081:.213),ctx.currentTime,.16)
        if(w.rain>.68&&w.age>1.28&&w.age<1.63&&m.t>thunder){
          play({kind:'thunder'},0,.28)
          thunder=m.t+4
        }
      }else if(rain){rain.src.stop();rain=null}
      landscape(m,listener);engines(m,listener);next=m.t+.074
    }
    // Propagation is in simulation time, so pausing never queues a salvo.
    for(let i=sounds.length-1;i>=0;i--){
      const e=sounds[i],{d,pan}=location(listener,e)
      const delay=e.own||e.kind==='whizz'?0:d/343
      if(e.time+delay>m.t)continue
      sounds.splice(i,1)
      if(m.t-e.time-delay>=.26)continue
      play(e,d,pan,m.field?.transmission?m.field:null,listener)
      if(e.kind==='blast'&&d<10&&m.t-ring>2.1){
        ring=m.t
        const now=ctx.currentTime
        dry.frequency.cancelScheduledValues(now)
        dry.frequency.setTargetAtTime(1550+255*d,now,.041)
        dry.frequency.setTargetAtTime(15000,now+.37,.218)
        play({kind:'ring',own:true},0,0)
      }
    }
  }
  function silence(){
    active=false;alarm=level=0
    rain?.src.stop();rain=null;ring=-10;thunder=-1
    dry.frequency.cancelScheduledValues(ctx.currentTime)
    dry.frequency.value=15000
    room.gain.cancelScheduledValues(ctx.currentTime)
    room.gain.value=0
    if(tail){tail.gain.cancelScheduledValues(ctx.currentTime);tail.gain.value=0}
    for(const v of [...motors.values(),...ambience.values(),...voices])v.src.stop()
    motors.clear();ambience.clear();voices.clear()
    if(ctx.state==='running')ctx.suspend().catch(()=>{})
  }
  return {tick,silence,
    prepare(kinds=[]){for(const kind of kinds)buffer(kind)},
    resume(){if(!active||ctx.state==='suspended'){active=true;prev=next=0;ctx.resume().catch(()=>{})}},
    dispose(){
      silence();bank.clear()
      for(const node of [master,room,dry,limiter,...echoes])node.disconnect()
      ctx.close().catch(()=>{})
    }}
}
