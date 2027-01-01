import {feedback} from './feedback.js'
import {soundscape} from './soundscape.js'
import css from './game.css?raw'
import {mapSelect} from './map-select.js'
import {carrier,rules,kit,classes,clamp,nearest} from './config.js'
import {available,spawn,kill} from './rules.js'
import {flightInput,exitVehicle,deployChute} from './flight.js'
import {start,step,deployments} from './simulation.js'
import {board,canBoard,guns,selectMount,secondaryAction} from './vehicles.js'
import {reload} from './combat.js'
import {chart,hud,side} from './hud.js'
import {world} from './world.js'
import {altitude} from './elevation.js'
import {mouseLook,mouseButtons} from './mouse.js'
import {preferences} from './preferences.js'

const help='WASD Move / drive · Mouse Aim · LMB Fire / use · Hold RMB Aim / zoom · 1–7 Gear / vehicle weapons · R Reload · Shift Sprint · Space Jump · Ctrl Crouch · Z Prone · E Enter / exit · F1–F6 Seat · C Camera · X Flares / C4 · Q Spot · M Map · Tab Scores · Esc Pause'
const flightHelp='W / S Throttle (jet) or climb / descend (helicopter) · A / D Yaw · ↑ Nose down · ↓ Nose up · ← / → Roll · 1–5 Weapons · Space Fire · X Flares · C View · E Bail out · Space Open parachute · WASD Steer'
export function openGame(api){
  const {shadow,T,quit}=api
  const life=new AbortController()
  const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:life.signal})
  shadow.innerHTML=`<style>${css}</style><main lang="en">
    ${mapSelect()}
    <div id="screen" tabindex="0"></div><canvas id="hud"></canvas>
    <div id="mouseHint" role="status" hidden></div>
    <div id="touch" hidden><button data-key="KeyM">Map</button><button data-key="KeyB" hidden>Station</button><button data-key="KeyE">Enter / exit</button><button data-key="KeyR">Reload</button><button data-key="switch">Switch</button><button data-key="aim">Aim</button><button data-key="shoot">Fire</button></div>
    <button id="pause" hidden>Ⅱ</button>
    <section id="menu" hidden>
      <header><h2>GLOBAL ACTION <span>CONQUEST　/　01</span></h2><div class="row"><select aria-label="Difficulty"><option>Easy</option><option selected>Normal</option><option>Hard</option></select><button id="deployMaps">Maps</button><button id="quit">Desktop</button></div></header>
      <div id="layout">
        <div id="chart"><canvas></canvas><div id="caption"><small>PACIFIC　/　01</small><b>Wake Island</b>Conquest　·　32 vs 32</div></div>
        <aside>
          <div><h3>01　FACTION</h3><div class="row" id="teams"><button>RED / Attack</button><button>BLUE / Defend</button></div></div>
          <div><h3>02　SPAWN POINT</h3><div id="sites"></div>
            <select id="ride" aria-label="Deployment vehicle"></select>
          </div>
          <div><h3>03　CLASS</h3><div id="roles"></div><div id="aa" class="row"><button>Anti-tank</button><button>Anti-air</button></div><div id="kit"></div></div>
          <div id="launch"><h3 id="brief"></h3><button class="primary" id="deploy">Deploy</button></div>
        </aside>
      </div>
      <footer><span>${help}</span></footer>
    </section>
    <section id="setup" hidden></section>
    <section id="modal" role="dialog" aria-labelledby="paused" hidden>
      <header><div><small id="pauseMap"></small><h2 id="paused">Paused</h2></div><button class="primary" id="resume">Resume</button></header>
      <div class="settings">
        <label for="antialias">Anti-aliasing</label>
        <select id="antialias"><option value="auto">Auto</option><option value="0">Off</option><option value="2">2× MSAA</option><option value="4">4× MSAA</option></select>
        <label for="look">Look sensitivity</label><input id="look" type="range" min="25" max="200" step="5"><output id="lookValue" for="look"></output>
        <label for="aim">Zoom sensitivity</label><input id="aim" type="range" min="25" max="200" step="5"><output id="aimValue" for="aim"></output>
      </div>
      <div class="row"><details><summary>Controls</summary><p id="pauseHelp"></p><p>${flightHelp}</p><p>Mouse unlocked · L Retry lock · Hold V to reposition the cursor without turning</p></details>
      <button id="defaults">Restore defaults</button></div>
      <div class="row actions"><button id="stations" hidden>Change station</button><button id="refill" hidden>Reset & refill</button><button id="pauseMaps">Maps</button><button id="exit">Desktop</button></div>
    </section>
    <section id="board" hidden><h2></h2><p></p><div id="lists"></div><button id="restart" hidden>Play again</button><button id="endMaps" hidden>Maps</button><button id="back" hidden>Desktop</button></section>
  </main>`
  const $=q=>shadow.querySelector(q),screen=$('#screen'),touch=api.touch||matchMedia('(pointer:coarse)').matches
  const prefs=preferences($,api.renderer,api.antialias,touch)
  let team=0,role=0,aa=false,level=1,base=carrier,mode='menu',previous,m,arena,elapsed=0,remaining,hits=[],acc=0
  let third=true,big=false,give=0,drag=false,stick=null,dx=0,dy=0,audio
  let breath=0
  let training,selection
  const keys=new Set()
  let bank=0,tilt=0
  const hint=$('#mouseHint')
  const mouse=mouseLook(screen,shadow,on,look,pause,(text,free)=>{
    screen.classList.toggle('free',free)
    hint.textContent=text;hint.hidden=!text
  })
  const controls=mouseButtons(screen,on,()=>{
    if(mode!=='play')return false
    enableAudio()
    screen.focus({preventScroll:true})
    return mouse.press()&&!m.me.drop
  },()=>secondaryAction(m.me))
  const touchBar=$('#touch')
  let touchFire=null,touchFlare=false
  function clear(){
    touchFlare=false
    keys.clear();controls.fire=controls.tap=controls.zoom=big=drag=false;touchFire=null;stick=null;dx=dy=bank=tilt=0
    audio?.silence()
    if(m?.fx)m.fx.sounds.length=0
    mouse.release()
    arena?.resetZoom()
    screen.hidden=true
    $('#hud').hidden=true
    $('#board').hidden=$('#pause').hidden=$('#touch').hidden=true
  }
  function enableAudio(){
    if(!window.AudioContext)return
    audio??=soundscape(new AudioContext())
    audio.resume()
  }
  function request(){
    enableAudio()
    screen.focus({preventScroll:true})
    if(!touch)mouse.request()
  }
  function maps(){
    mode='maps';clear()
    arena?.dispose();arena=null
    m=training=selection=null
    $('#setup').replaceChildren()
    $('#menu').hidden=$('#modal').hidden=$('#setup').hidden=true
    $('#maps').hidden=false
    $('#mapStatus').textContent='Select a map to begin.'
    $('#refill').hidden=$('#stations').hidden=true
    $('main').classList.remove('live')
    third=true;acc=0
  }
  function practice(next){
    selection=next
    m=training.start(selection,m?.range?.record)
    $('#setup').hidden=$('#modal').hidden=$('#maps').hidden=true
    $('#refill').hidden=$('#stations').hidden=false
    third=true;acc=0
    begin(true)
  }
  function stations(){
    mode='setup';clear()
    $('#modal').hidden=true;$('#setup').hidden=false
    training.setup($('#setup'),selection,practice,()=>{
      $('#setup').hidden=true;previous='play';resume()
    },maps)
  }
  function refill(){
    touchFlare=false
    keys.clear();controls.fire=controls.tap=controls.zoom=big=false
    bank=tilt=dx=dy=0;stick=drag=touchFire=null
    audio?.silence();arena?.resetZoom()
    practice(selection)
  }
  $('#wake').onclick=()=>{
    if(mode!=='maps')return
    $('#maps').hidden=true
    reset()
  }
  $('#range').onclick=async()=>{
    if(mode!=='maps')return
    mode='loading';$('#mapStatus').textContent='Loading training range…'
    try{
      const module=await import('./training.js')
      if(life.signal.aborted||mode!=='loading')return
      training=module
      practice(training.defaultKit())
    }catch(error){
      if(life.signal.aborted)return
      console.warn('Training range',error)
      maps();$('#mapStatus').textContent='Could not load the range. Select a map to retry.'
    }
  }
  $('#stations').onclick=stations
  $('#refill').onclick=refill
  $('#mapDesktop').onclick=quit
  $('#pauseMaps').onclick=$('#deployMaps').onclick=$('#endMaps').onclick=maps
  function buttons(selector,index,choose){
    Array.from($(selector).children).forEach((b,i)=>{
      b.classList.toggle('active',i===index)
      b.onclick=()=>{choose(i);menu()}
    })
  }
  $('#roles').innerHTML=classes.map(name=>'<button>'+name+'</button>').join('')
  function menu(){
    const dead=mode==='dead'
    $('#menu').hidden=false
    $('#menu select').disabled=dead
    buttons('#teams',team,i=>{
      team=i;base=available(m,team)[0]
    })
    for(const b of $('#teams').children)b.disabled=dead
    buttons('#roles',role,i=>role=i)
    $('#aa').hidden=role!==1
    buttons('#aa',Number(aa),i=>aa=!!i)
    $('#kit').textContent=kit(team,role,aa).map((w,i)=>w?(i+1)+' '+w.name.replaceAll(' ',' '):'').filter(Boolean).join('　')
    const options=available(m,team)
    if(!options.includes(base))base=options[0]
    const rideMenu=$('#ride')
    rideMenu.hidden=dead
    if(rideMenu.dataset.team!==String(team)){
      rideMenu.dataset.team=team
      rideMenu.replaceChildren(...deployments[team].map(o=>new Option(o.label,o.id)))
    }
    const all=[carrier,...m.flags]
    const markup=all.map(p=>'<button '+(options.includes(p)?'':'disabled')+' class="'+(p===base?'active':'')+'">'+p.id+' '+p.name+(options.includes(p)?'':p.owner===null?' · Neutral':p.owner!==team?' · Locked':' · Contested')+'</button>').join('')
    if($('#sites').dataset.stamp!==markup){
      $('#sites').dataset.stamp=markup;$('#sites').innerHTML=markup
      Array.from($('#sites').children).forEach((b,i)=>b.onclick=()=>{base=all[i];menu()})
    }
    const choice=dead?null:deployments[team].find(o=>o.id===rideMenu.value)
    hits=chart($('#chart canvas'),m,team,base,choice?.route)
    const wait=dead?Math.max(0,Math.ceil(m.me.dead-m.t)):Math.ceil(remaining)
    const ride=choice?.id
    $('#menu footer span').textContent=['jet','gunship','lift'].includes(ride)?flightHelp:help
    $('#brief').textContent=ride==='jet'?'W / S throttle · A / D yaw · ↑ Nose down · ↓ Nose up · ← / → Roll · Space fire':
      ['lift','gunship'].includes(ride)?'W / S climb / descend · ↑ Forward · ↓ Reverse · ← / → Strafe':
      choice?.seat===0?'WASD to drive · E to exit':
      ride==='gunner'?'Cover the advance · LMB to fire':
      choice?.type?'Your seat is reserved · E to exit':
      team?(m.flags[2].owner===1?'Hold the airfield. Defend the island.':'Capture C to launch aircraft.'):'Land on the island. Capture the flags.'
    $('#deploy').disabled=!base||dead&&wait>0
    $('#deploy').textContent=!base?'Awaiting spawn point':dead?(wait?'Respawn in '+wait+'s':'Redeploy'):'Deploy　/　'+wait+'s'
  }
  function reset(){
    clear();mode='menu';remaining=rules.deploy;acc=0
    m=start(team,role,aa,level)
    base=available(m,team)[0]
    $('main').classList.remove('live');menu()
  }
  $('#ride').onchange=menu
  $('#chart canvas').onclick=e=>{
    const hit=hits.find(b=>Math.hypot(b.x-e.offsetX,b.y-e.offsetY)<28)
    if(hit&&available(m,team).includes(hit.p)){base=hit.p;menu()}
  }
  function deploy(manual){
    if(!base)return
    if(mode==='menu'){
      level=$('#menu select').selectedIndex
      m=start(team,role,aa,level,base,Math.random,$('#ride').value)
    }else{
      if(!available(m,team).includes(base)||m.me.dead>m.t)return
      m.role=role;m.aa=aa;spawn(m,m.me,base)
    }
    begin(manual)
  }
  function begin(manual){
    arena??=world({...api,touch,antialias:prefs.antialias()},training?.terrain)
    arena.setAntialias(prefs.antialias())
    $('#touch [data-key="KeyB"]').hidden=!training
    m.traces??=[]
    m.fx??=feedback()
    m.fx.sounds.length=0
    mode='play';give=breath=0
    $('#menu').hidden=true;$('main').classList.add('live')
    screen.hidden=$('#hud').hidden=false
    $('#pause').hidden=$('#touch').hidden=!touch
    if(manual)request()
    else if(!touch)mouse.prompt()
  }
  $('#deploy').onclick=()=>deploy(true)
  $('#restart').onclick=reset
  $('#quit').onclick=$('#exit').onclick=$('#back').onclick=quit
  function pause(){
    if(!['menu','play','dead'].includes(mode))return
    prefs.show()
    $('#pauseMap').textContent=training?'TRAINING RANGE':'WAKE ISLAND'
    $('#pauseHelp').textContent=training?help.replace('Tab Scores','B Change station · T Reset & refill'):help
    previous=mode;mode='pause';clear();$('#modal').hidden=false
    $('#resume').focus({preventScroll:true})
  }
  function resume(){
    arena?.setAntialias(prefs.antialias())
    mode=previous;$('#modal').hidden=true
    if(mode==='play'){
      screen.hidden=$('#hud').hidden=false
      $('#pause').hidden=$('#touch').hidden=!touch
      request()
    }
  }
  $('#pause').onclick=pause;$('#resume').onclick=resume
  function boardView(end){
    if(m.range){big=true;return}
    $('#board').hidden=false
    $('#board h2').textContent=end?(m.winner===team?'Victory':'Defeat'):'Scoreboard'
    $('#board p').textContent='Score '+m.me.score+'　Kills '+m.me.kills+'　Deaths '+m.me.deaths
    $('#lists').innerHTML=[0,1].map(t=>'<section><h3 style="color:'+side(t)+'">'+(t?'BLUE':'RED')+'　Kills / Deaths　Score</h3>'+
      m.units.filter(b=>b.team===t).sort((a,b)=>b.score-a.score).map(b=>'<div><span>'+(b.human?'<b>You</b>':b.name)+'</span><span>'+b.kills+' / '+b.deaths+'</span><span>'+b.score+'</span></div>').join('')+'</section>').join('')
    $('#restart').hidden=$('#back').hidden=$('#endMaps').hidden=!end
  }
  function key(k){
    if(mode==='maps'||mode==='loading'){
      if(k==='Escape')quit()
      return
    }
    if(mode==='setup'){
      if(k==='Escape'||k==='KeyB')$('#practiceCancel').click()
      return
    }
    const a=m.me
    if(k==='Escape'){if(mode==='pause')resume();else pause();return}
    if(mode!=='play')return
    if(k==='KeyL'){mouse.request(true);return}
    if(k==='KeyV'&&mouse.free(true)){controls.fire=controls.tap=controls.zoom=false;return}
    if(training&&k==='KeyB'){stations();return}
    if(training&&k==='KeyT'){refill();return}
    if(!audio)enableAudio()
    keys.add(k)
    if(k==='Tab')boardView(false)
    if(k==='KeyM')big=!big
    if(k==='KeyC'&&(a.v||a.drop))third=!third
    if(a.drop&&a.hp){
      if(k==='Space')deployChute(a)
      keys.delete('Space')
      return
    }
    if(k.startsWith('Digit')&&(a.v?.air||guns(a))){
      selectMount(a,Number(k[5])-1)
      return
    }
    if(a.v?.air&&k==='Space')controls.tap=true
    if(k==='KeyZ'&&!a.v)a.prone=!a.prone
    if(k==='KeyR')reload(m,a)
    if(k==='KeyE'&&a.hp){
      if(a.v){
        exitVehicle(a)
        if(a.drop)third=true
        keys.delete('Space')
        controls.fire=controls.tap=false;bank=tilt=0
      }
      else{
        const v=nearest(a,m.vehicles,v=>!v.targetDrone&&canBoard(a,v)&&Math.abs(altitude(v)-altitude(a))<4,12)
        if(v)board(a,v,v.seats.includes(null)?v.seats.indexOf(null):0)
      }
      controls.zoom=false
    }
    if(/^F[1-6]$/.test(k)&&a.v){board(a,a.v,Number(k[1])-1);controls.zoom=false;bank=tilt=0}
    if(k==='switch'){
      if(guns(a)?.length){selectMount(a,(a.mount+1)%guns(a).length);return}
      if(a.v){board(a,a.v,(a.seat+1)%a.v.seats.length);return}
      let i=a.slot
      do i=(i+1)%7;while(!a.ammo[i])
      k='Digit'+(i+1)
    }
    if(k.startsWith('Digit')&&a.ammo[Number(k[5])-1]){
      a.slot=Number(k[5])-1;a.reload=0;a.tracking=null
    }
  }
  on(window,'keydown',e=>{
    if(mode==='play'&&/^(Key|Digit|Arrow|Tab|Space|Control|Shift|F[1-6]$)/.test(e.code))e.preventDefault()
    if(!e.repeat)key(e.code)
  })
  on(window,'keyup',e=>{
    keys.delete(e.code)
    if(e.code==='KeyV')mouse.free(false)
    if(e.code==='Tab'&&mode!=='result'){$('#board').hidden=true;if(training)big=false}
  })
  on(window,'blur',pause)
  on(document,'visibilitychange',()=>{if(document.hidden)pause()})
  on(screen,'contextmenu',e=>e.preventDefault())
  on(screen,'pointerdown',e=>{
    if(mode!=='play'||e.pointerType!=='touch')return
    e.preventDefault()
    screen.setPointerCapture(e.pointerId)
    if(e.offsetX<screen.clientWidth*.45)stick={id:e.pointerId,x:e.clientX,y:e.clientY}
    else drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  })
  function release(e){
    if(e.pointerId===stick?.id){stick=null;dx=dy=0;return}
    if(drag?.id===e.pointerId){drag=false;bank=tilt=0}
    if(e.pointerId===touchFire){controls.fire=false;touchFire=null}
  }
  on(window,'pointerup',release);on(window,'pointercancel',release)
  function look(e){
    if(mode!=='play'||m.me.dead||m.me.v?.air&&!m.me.seat)return
    const s=prefs.sensitivity(arena?.zoom||0),a=m.me
    a.yaw+=e.movementX*s;a.pitch=clamp(a.pitch-e.movementY*s,-1.38,1.38)
  }
  on(screen,'pointermove',e=>{
    if(mode!=='play'||e.pointerType!=='touch')return
    if(stick?.id===e.pointerId){dx=clamp((e.clientX-stick.x)/45,-1,1);dy=clamp((stick.y-e.clientY)/45,-1,1);return}
    if(drag?.id===e.pointerId){
      if(m.me.v?.air&&!m.me.seat){
        bank=clamp((e.clientX-drag.x)/50,-1,1);tilt=clamp((drag.y-e.clientY)/50,-1,1)
      }else look(e)
    }
  })
  on(touchBar,'pointerdown',e=>{
    if(mode!=='play')return
    if(!audio)enableAudio()
    const k=e.target.dataset.key
    if(touchBar.classList.contains('pilot')){
      if(k==='aim'){key('KeyC');return}
      if(k==='KeyR'){touchFlare=true;return}
    }
    if(k==='shoot'&&m.me.drop)deployChute(m.me)
    else if(k==='shoot'){touchFire=e.pointerId;controls.tap=controls.fire=true}
    else if(k==='aim')controls.zoom=!controls.zoom
    else if(k)key(k)
  })
  function tick(delta){
    if(mode==='pause'||mode==='maps'||mode==='loading'||mode==='setup')return
    const dt=Math.min(.2,delta)
    elapsed+=dt
    if(mode==='result'){
      remaining-=dt
      if(remaining<=0)reset()
      return
    }
    if(mode==='menu'){
      remaining-=dt
      if(elapsed>.2){menu();elapsed=0}
      if(remaining<=0)deploy(false)
      return
    }
    const a=m.me,held=k=>Number(keys.has(k))
    const {zoom,fire,tap}=controls
    const input={f:dy+held('KeyW')-held('KeyS'),r:dx+held('KeyD')-held('KeyA'),run:held('ShiftLeft')||held('ShiftRight'),crouch:held('ControlLeft')||held('ControlRight'),
      jump:held('Space'),fire:a.slot===1&&!guns(a)?tap:fire||tap,spot:held('KeyQ'),flare:held('KeyX'),trigger:held('KeyX'),zoom}
    const air=a.v?.air
    if(touch){
      const pilot=!!air&&!a.seat
      if(touchBar.classList.contains('pilot')!==pilot){
        touchBar.classList.toggle('pilot',pilot)
        touchBar.querySelector('[data-key="aim"]').textContent=pilot?'View':'Aim'
        touchBar.querySelector('[data-key="KeyR"]').textContent=pilot?'Flares':'Reload'
        touchBar.querySelector('[data-key="KeyE"]').textContent=pilot?'Bail out':'Enter / exit'
      }
      if(touchFlare&&pilot)input.flare=true
      const action=$('#touch [data-key="shoot"]'),caption=a.drop?'Parachute':'Fire'
      if(action.textContent!==caption)action.textContent=caption
    }
    if(air){
      const axes=flightInput(keys,dx,dy)
      if(!a.seat)Object.assign(input,axes,{roll:axes.roll||bank,pitch:axes.pitch||tilt})
      input.fire=axes.fire||fire||tap
      input.jump=input.zoom=false
    }
    if(a.down&&input.jump){give+=dt;if(give>1.2)kill(m,a,a.killer)}else give=0
    const shot=a.fired
    // Integrate scope drift as a difference so the result is frame-rate independent.
    if(!api.reduced?.matches&&zoom&&!a.v&&a.role===3&&!a.slot){
      if(input.run)breath+=dt
      else breath=Math.max(0,breath-dt)
      if(!input.run||breath>4)a.pitch+=.003*(Math.sin((m.t+dt)*3)-Math.sin(m.t*3))
    }else breath=0
    acc+=dt
    const tickSeconds=1/rules.hz
    while(acc>=tickSeconds){
      if(training)training.step(m,tickSeconds,input)
      else step(m,tickSeconds,input)
      if(m.range?.reset){refill();return}
      acc-=tickSeconds;controls.tap=touchFlare=false
      if((!fire&&!(air&&held('Space')))||(a.slot===1&&!guns(a)))input.fire=false
    }
    if(a.fired!==shot){
      if(!api.reduced?.matches&&!a.v&&a.ammo[a.slot].gun)
        a.pitch=Math.min(1.38,a.pitch+(a.prone&&a.role===2?.0015:zoom?.0025:.004))
    }
    if(mode==='play')audio?.tick(m)
    else m.fx.sounds.length=0
    if(m.winner!=null){
      mode='result';remaining=rules.result;clear();$('#menu').hidden=true;boardView(true);return
    }
    if(a.dead){
      if(mode!=='dead'){mode='dead';clear();menu()}
      if(elapsed>.2){elapsed=0;menu()}
      return
    }
    const view=arena.draw(m,third,zoom,dt)
    if(!hint.hidden)hint.classList.toggle('pilot',!!air&&!a.seat)
    hud($('#hud'),m,big,view.third,arena.camera,T,view.zoom,api.reduced?.matches)
    if(keys.has('Tab')&&elapsed>.5){boardView(false);elapsed=0}
  }
  maps()
  return {tick,pause,dispose(){life.abort();clear();arena?.dispose();audio?.dispose()}}
}
