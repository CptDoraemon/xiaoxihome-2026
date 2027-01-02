import {lossCamera} from './wreck-motion.js'
import {feedback} from './feedback.js'
import {soundscape} from './soundscape.js'
import css from './game.css?raw'
import {trainMount} from './mounts.js'
import {mapSelect} from './map-select.js'
import {rules,kit,classes,clamp,nearest} from './config.js'
import {available,canDeploy,redeploy,kill} from './rules.js'
import {exitVehicle,deployChute} from './flight.js'
import {playGuard} from './play-guard.js'
import {gameKeys,chooseWeapon,playerInput} from './controls.js'
import {advanceSkip,skipDuration,fatalDuration} from './casualty.js'
import {maps as catalog,mapNumber} from './maps.js'
import {board,canBoard,guns} from './vehicles.js'
import {reload} from './combat.js'
import {chart,hud} from './hud.js'
import {factions,factionChoices,teamColor,friendly} from './factions.js'
import {world} from './world.js'
import {altitude} from './elevation.js'
import {mouseLook,mouseButtons} from './mouse.js'
import {preferences} from './preferences.js'
import {recorder,photoCamera,flyCamera} from './replay.js'
import {commandPost,report,summary} from './operations.js'

const help='WASD Move / drive · Mouse Aim · LMB Fire / use · Hold RMB Aim / zoom · 1–7 Gear / weapons · R Reload · Shift Sprint · Space Jump / vehicle fire · Ctrl Crouch · Z Prone · E Enter / exit · F1–F6 Seat · C Camera · X Flares / C4 · Q Spot · M Map · Tab Scores · Esc Pause'
const flightHelp='W / S Throttle (jet) or climb / descend (helicopter) · A / D Yaw · ↑ Nose down · ↓ Nose up · ← / → Roll · 1–5 Weapons · LMB / Space Fire · Hold RMB Zoom · X Flares · R Reload rockets · N Cockpit display · C View · E Bail out · Space Open parachute · WASD Steer'
const infantryHelp='WASD Move · Mouse Aim · LMB Fire / use · Hold RMB Aim · 1–7 Gear · R Reload · Shift Sprint · Space Jump · Ctrl Crouch · Z Prone · X C4 · Q Spot · M Map · Y Squad radio · Tab Scores · Esc Pause'
export function openGame(api){
  const {shadow,T,quit}=api
  const life=new AbortController()
  const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:life.signal})
  shadow.innerHTML=`<style>${css}</style><main lang="en">
    ${mapSelect()}
    <div id="screen" tabindex="0"></div><canvas id="hud"></canvas>
    <div id="mouseHint" role="status" hidden></div>
    <div id="touch" hidden><button data-key="KeyM">Map</button><button data-key="KeyB" hidden>Station</button><button data-key="KeyE">Enter / exit</button><button data-key="seat" hidden>Seat</button><button data-key="KeyC" hidden>View</button><button data-key="KeyR">Reload</button><button data-key="pods" hidden>Reload</button><button data-key="KeyN" hidden>Display</button><button data-key="switch">Switch</button><button data-key="aim">Aim</button><button data-key="shoot">Fire</button></div>
    <button id="pause" hidden>Ⅱ</button>
    <section id="flightReview" hidden></section>
    <section id="menu" hidden>
      <header><h2>GLOBAL ACTION <span></span></h2><div class="row"><select aria-label="Difficulty"><option>Easy</option><option selected>Normal</option><option>Hard</option></select><button id="deployMaps">Maps</button><button id="quit">Desktop</button></div></header>
      <div id="layout">
        <div id="chart"><canvas></canvas><div id="caption"></div></div>
        <aside>
          <div><h3 id="factionTitle">01　FACTION <span id="assigned"></span></h3>
            <div class="row" id="teams" role="group" aria-labelledby="factionTitle">
              <button id="randomSide"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5h2c4 0 7 10 11 10h3m-3-3 3 3-3 3M2 15h2c4 0 7-10 11-10h3m-3-3 3 3-3 3"/></svg>Random</button>
              <button></button><button></button>
            </div>
          </div>
          <div><h3>02　SPAWN POINT</h3><div id="sites"></div>
            <select id="ride" aria-label="Deployment vehicle"></select>
            <p id="seatInfo" hidden></p>
            <div id="quickCrew" hidden><button>Drive</button><button>HMG / repair</button><button>Fighter</button><button>Gunship</button></div>
            <select id="mate" aria-label="Deploy on teammate" hidden></select>
          </div>
          <div><h3>03　CLASS</h3><div id="roles"></div><div id="aa" class="row"><button>Anti-tank</button><button>Anti-air</button></div><div id="kit"></div></div>
          <div id="launch"><h3 id="brief"></h3><button class="primary" id="deploy">Deploy</button></div>
        </aside>
      </div>
      <footer><span>${help}</span></footer>
      <button id="watch" hidden>Watch killcam</button>
    </section>
    <section id="observer" hidden><strong></strong><button id="nextCam">Next camera</button><button id="exitCam">Back</button></section>
    <section id="setup" hidden></section>
    <section id="modal" role="dialog" aria-labelledby="paused" hidden>
      <header><div><small id="pauseMap"></small><h2 id="paused">Paused</h2></div><button class="primary" id="resume">Resume</button></header>
      <div class="settings">
        <label for="quality">Graphics preset</label>
        <select id="quality"><option>Performance</option><option>Balanced</option><option>High</option></select>
        <div id="fxStatus"></div>
        <label for="antialias">Anti-aliasing</label>
        <select id="antialias"><option value="auto">Auto</option><option value="0">Off</option><option value="2">2× MSAA</option><option value="4">4× MSAA</option><option value="taa">Temporal AA</option></select>
        <label for="resolution">Render resolution</label><select id="resolution"><option value="auto">Dynamic</option><option value="native">Native</option></select>
        <label for="look">Look sensitivity</label><input id="look" type="range" min="25" max="200" step="5"><output id="lookValue" for="look"></output>
        <label for="aim">Zoom sensitivity</label><input id="aim" type="range" min="25" max="200" step="5"><output id="aimValue" for="aim"></output>
        <label for="fov">Field of view</label><input id="fov" type="range" min="60" max="100"><output for="fov" id="fovValue"></output>
        <label for="radioVoice">Squad radio</label><select id="radioVoice"><option>Local voice</option><option>Captions</option></select>
      </div>
      <details id="bindPanel"><summary>Key bindings</summary><p>Choose an action, then press a key. Conflicts swap keys. Esc cancels.</p><p>Ctrl + W can close a browser tab. Use Full screen in a supported browser or rebind Crouch for windowed play.</p><div id="bindings"></div></details>
      <div class="row"><details><summary>Default controls</summary><p id="pauseHelp"></p><p>${flightHelp}</p><p>Hold F while moving forward for a tactical sprint. Move forward and press Space to vault low cover. G / H lean. M opens the map, Y opens squad radio and P opens photo mode.</p><p>Mouse unlocked · L Retry lock · Hold V to reposition the cursor without turning</p></details>
      <button id="defaults">Restore defaults</button></div>
      <div class="row actions"><button id="fullScreen" hidden>Full screen</button><button id="takePhoto">Photo mode</button><button id="stations" hidden>Change station</button><button id="refill" hidden>Reset & refill</button><button id="pauseMaps">Maps</button><button id="exit">Desktop</button></div>
    </section>
    <section id="board" hidden><h2></h2><p></p><div id="report" hidden></div><button id="restart" hidden>Play again</button><button id="endMaps" hidden>Maps</button><button id="back" hidden>Desktop</button><div id="lists"></div></section>
    <div id="radioLine" role="status" hidden></div>
    <section id="tactics" hidden>
      <header><h2>Tactical map</h2><button id="return">Back to battle</button></header>
      <div id="mapWindow"><canvas id="tacMap" aria-label="Tactical map"></canvas>
        <div id="mapTools"><button id="wider" aria-label="Zoom out">−</button><output id="scale"></output><button id="closer" aria-label="Zoom in">+</button><button id="center">Locate me</button></div>
      </div>
      <aside><small>SQUAD RADIO</small><strong id="coords"></strong><p>Click to place a pin. Drag to pan or scroll to zoom.</p>
        <div id="orders"><button data-order="move">Move to pin</button><button data-order="hold">Defend pin</button>
          <button data-order="screen" hidden>Smoke at pin</button><button data-order="assault" hidden>Assault target</button>
          <button data-order="danger">Enemy here</button><button data-order="rally">Regroup</button><button data-order="med">Request medic</button><button data-order="ammo">Request ammo</button><button data-order="clear">Clear orders</button></div>
      </aside>
    </section>
    <section id="film" hidden><small>KILLCAM</small><strong></strong><progress max="1" aria-label="Replay progress"></progress><span></span><button id="stopFilm">Back to deploy</button></section>
    <div id="victim" aria-hidden="true">YOU</div>
    <section id="photo" hidden><small>PHOTO MODE</small><span></span><button id="resetCam">Reset</button><button id="snapshot">Save PNG</button><button id="stopPhoto">Resume</button></section>
  </main>`
  const $=q=>shadow.querySelector(q),screen=$('#screen'),touch=api.touch||matchMedia('(pointer:coarse)').matches
  $('main').style.setProperty('--friendly',friendly.hud)
  const prefs=preferences($,api.renderer,api.antialias,touch)
  let team=0,role=0,aa=false,level=1,base,mode='menu',previous,m,arena,elapsed=0,remaining,hits=[],acc=0
  let choices,factionIndex,recap
  const playing=()=>mode==='play'||mode==='photo'
  const guard=playGuard(window,api.renderer.domElement.parentElement,$('#fullScreen'),life.signal,pause)
  function setMode(next){
    mode=next
    guard(playing())
  }
  let third=true,big=false,give=0,drag=false,stick=null,dx=0,dy=0,audio
  let breath=0,autoDeploy=false
  let practiceMode,selection,review,selected,scenario,observer=-1
  const observe=document.createElement('button')
  observe.id='observe';observe.textContent='Spectate';observe.hidden=true
  $('#chart').append(observe)
  const flightReview=$('#flightReview')
  let history,film=null,photo,orbit
  const post=commandPost($,on,prefs.prefs,closeMap)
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
    return mouse.press()&&!m.me.drop&&m.me.hp>0
  })
  const touchBar=$('#touch')
  let touchRepair=null,touchFire=null,touchUse=null,pendingFlare=false
  function releaseWeapons(){
    keys.delete('Space')
    if(m?.me)m.me.pistolAt=0
    controls.fire=controls.tap=controls.zoom=pendingFlare=false
    touchFire=null;bank=tilt=0
  }
  function clear(keepSound=false){
    give=0
    observer=-1;$('#observer').hidden=true
    flightReview.hidden=true;flightReview.replaceChildren();review=null
    film=photo=orbit=null
    $('#film').hidden=$('#photo').hidden=true
    post.hide();post.silence()
    releaseWeapons()
    keys.clear();big=drag=false;stick=null;dx=dy=0
    if(keepSound!==true){
      audio?.silence()
      if(m?.fx)m.fx.sounds.length=0
    }
    mouse.release()
    arena?.resetZoom()
    screen.hidden=true
    $('#hud').hidden=true
    $('#board').hidden=$('#pause').hidden=$('#touch').hidden=true
  }
  function enableAudio(){
    if(!window.AudioContext)return
    audio??=soundscape(new AudioContext())
    audio.prepare(m?.field?.prepareSounds)
    audio.resume()
  }
  function request(){
    enableAudio()
    screen.focus({preventScroll:true})
    if(!touch)mouse.request()
  }
  function maps(){
    setMode('maps');autoDeploy=false;clear()
    history=recap=null
    $('#report').replaceChildren()
    arena?.dispose();arena=null
    m=practiceMode=selection=selected=scenario=null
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
    m=practiceMode.start(selection,m)
    $('#setup').hidden=$('#modal').hidden=$('#maps').hidden=true
    $('#refill').hidden=$('#stations').hidden=false
    third=true;acc=0
    if(practiceMode.hasBriefing?.(m)){
      clear()
      setMode('briefing')
      arena??=world({...api,touch,settings:prefs.prefs,antialias:prefs.antialias()},m.field.terrain)
      arena.draw(m,true,false,0)
      practiceMode.briefing(m,flightReview,prefs.label,()=>{
        flightReview.hidden=true;flightReview.replaceChildren()
        begin(true)
      },stations)
      return
    }
    begin(true)
  }
  function stations(){
    const returnMode=mode
    setMode('setup');clear()
    $('#modal').hidden=true;$('#setup').hidden=false
    practiceMode.setup($('#setup'),selection,practice,()=>{
      $('#setup').hidden=true
      if(returnMode==='review'){reviewPractice();return}
      if(returnMode==='briefing'){practice(selection);return}
      previous='play';resume()
    },maps)
  }
  function reviewPractice(){
    setMode('review');clear()
    review=practiceMode.debrief(m,flightReview,prefs.label,api.reduced?.matches,refill,stations)
    review(0)
  }
  function refill(){
    releaseWeapons()
    keys.clear();big=false
    dx=dy=0;stick=drag=null
    audio?.silence();arena?.resetZoom()
    practice(selection)
  }
  for(const map of catalog)$('#'+map.id).onclick=async()=>{
    if(mode!=='maps')return
    selected=map
    setMode('loading');$('#mapStatus').textContent='Loading '+map.name+'…'
    try{
      const module=await map.load()
      if(life.signal.aborted||mode!=='loading'||selected!==map)return
      scenario=module
      if(map.practice){
        practiceMode=module.practiceMode
        practice(practiceMode.defaultKit())
      }else{
        $('#maps').hidden=true
        reset()
      }
    }catch(error){
      if(life.signal.aborted||selected!==map)return
      console.warn(map.name,error)
      maps();$('#mapStatus').textContent='Could not load '+map.name+'. Select a map to retry.'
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
  // Only an explicit site choice queues the next spawn. Menu refreshes,
  // defaults and kit changes must leave a manual cancellation alone.
  function selectSpawn(site){
    const options=available(m,team)
    if(site&&!options.includes(site)){menu();return}
    base=site??options[0]
    autoDeploy=!!site&&mode==='dead'&&m.me.dead>m.t
    menu()
  }
  const deploymentTime=()=>Math.max(m.me.dead,m.field.seatReady?.($('#ride').value)??0)
  function menu(){
    const dead=mode==='dead'
    observe.hidden=!dead||!m.field?.cameras?.length
    $('#watch').hidden=!dead||!history?.duration()
    $('#menu').hidden=false
    $('#menu select').disabled=dead
    const selectedSide=dead?team+1:factionIndex
    buttons('#teams',selectedSide,i=>{
      if(dead)return
      factionIndex=i
      if(team===choices[i])return
      team=choices[i];base=available(m,team)[0]
    })
    $('#randomSide').hidden=dead
    $('#assigned').textContent=selectedSide===0?'Assigned to '+factions[team]:''
    for(const [i,b] of Array.from($('#teams').children).entries()){
      b.disabled=dead
      b.setAttribute('aria-pressed',String(i===selectedSide))
      if(i)b.style.setProperty('--faction',teamColor(choices[i],team))
    }
    $('#roles').parentElement.hidden=!!m.field.choices
    buttons('#roles',role,i=>role=i)
    $('#aa').hidden=!selected.vehicles||selected.antiAir===false||role!==1
    buttons('#aa',Number(aa),i=>aa=!!i)
    $('#kit').textContent=kit(team,role,aa).map((w,i)=>w?(i+1)+' '+w.name.replaceAll(' ',' '):'').filter(Boolean).join('　')
    const options=available(m,team)
    if(dead&&m.rush&&!options.includes(base)&&options.length)base=m.me.rushSite??options[0]
    if(!options.includes(base)){autoDeploy=false;base=m.field?.choose&&dead?null:options[0]}
    const rideMenu=$('#ride')
    const rides=dead?m.field.redeploymentOptions?.(base):scenario.deployments?.[team]
    rideMenu.hidden=!rides
    const mates=$('#mate')
    mates.hidden=!m.field?.mates||!dead
    if(!mates.hidden){
      const units=options.filter(p=>p.unit)
      const stamp=units.map(p=>p.unit.i).join(',')
      if(mates.dataset.stamp!==stamp){
        mates.dataset.stamp=stamp
        mates.replaceChildren(new Option(units.length?'Deploy on teammate…':'No safe teammates',''),
          ...units.map(p=>new Option(p.name+'  ·  '+classes[p.unit.role],p.unit.i)))
      }
      mates.value=base?.unit?.i??''
      mates.onchange=()=>selectSpawn(units.find(p=>String(p.unit.i)===mates.value))
    }
    const optionsKey=rides&&team+'-'+(dead?'respawn-':'')+rides.map(o=>o.id).join()
    if(rides&&rideMenu.dataset.team!==optionsKey){
      rideMenu.dataset.team=optionsKey
      const previous=dead&&m.field.previousSeat?m.field.previousSeat():rideMenu.value
      rideMenu.replaceChildren(...rides.map(o=>new Option(o.label,o.id)))
      if(m.field.choices&&rides.some(o=>o.id===previous))rideMenu.value=previous
    }
    const all=m.field.choices||m.rush?options:[...m.field.spawnSites(team),...m.flags]
    const markup=all.map(p=>'<button style="--faction:'+teamColor(p.hq?p.team:p.owner,team)+'" '+(options.includes(p)?'':'disabled')+' class="'+(p===base?'active':'')+'">'+p.id+' '+p.name+(options.includes(p)?'':p.owner===null?' · Neutral':p.owner!==team?' · Locked':' · Contested')+'</button>').join('')
    if($('#sites').dataset.stamp!==markup){
      $('#sites').dataset.stamp=markup;$('#sites').innerHTML=markup
      Array.from($('#sites').children).forEach((b,i)=>b.onclick=()=>selectSpawn(all[i]))
    }
    const choice=rides?.find(o=>o.id===rideMenu.value)
    hits=chart($('#chart canvas'),m,team,base,choice?.route)
    const wait=dead?Math.max(0,Math.ceil(deploymentTime()-m.t)):Math.ceil(remaining)
    const info=$('#seatInfo'),quick=$('#quickCrew')
    info.hidden=quick.hidden=!m.field.seatInfo
    if(!info.hidden){
      info.textContent=m.field.seatInfo(team,choice)
      Array.from(quick.children).forEach((button,i)=>{
        const type=['tank','tank','jet','gunship'][i]
        const options=rides.filter(o=>o.type===type&&o.seat===Number(i===1))
        button.disabled=!options.length
        button.onclick=()=>{
          const seat=options.find(o=>!dead||m.field.seatReady(o.id)<=m.t)??options[0]
          rideMenu.value=seat.id;menu()
        }
      })
    }
    const ride=choice?.id
    $('#menu footer span').textContent=!selected.vehicles?infantryHelp:['jet','gunship','lift'].includes(ride)?flightHelp:help
    $('#brief').textContent=ride==='jet'?'W / S throttle · A / D yaw · ↑ Nose down · ↓ Nose up · ← / → Roll · LMB / Space fire · RMB zoom':
      ['lift','gunship'].includes(ride)?'W / S climb / descend · ↑ Forward · ↓ Reverse · ← / → Strafe':
      choice?.type==='ifv'&&choice.seat===0?'WASD drive · Mouse aim · LMB cannon · E exit':
      choice?.type==='ifv'&&choice.seat<3?'Window LMG · Aim within your side arc · E exit':
      choice?.seat===0?'WASD to drive · E to exit':
      ride==='gunner'||choice?.seat===1?'Cover the advance · LMB / Space to fire':
      choice?.type?'Your seat is reserved · E to exit':
      m.field.brief(team)
    if(choice?.brief){
      $('#brief').textContent=choice.brief
      $('#menu footer span').textContent='F1 / F2 swap crew · C view · M map · Tanks capture flags'
    }
    const button=$('#deploy')
    if(m.field.choose){
      if(!base)$('#brief').textContent='Spawn unsafe. Choose another position.'
      else if(dead)$('#brief').textContent='Deploy at '+base.name
      for(const [i,b] of Array.from($('#sites').children).entries())if(all[i].owner===team&&b.disabled&&!all[i].count[1-team])b.textContent=all[i].id+' · Unsafe'
    }
    button.disabled=!base
    if(dead&&wait&&base){
      button.setAttribute('aria-pressed',String(autoDeploy))
      button.textContent=(autoDeploy?'Cancel Auto Deploy':'Auto Deploy')+'　/　'+wait+'s'
      $('#brief').textContent=autoDeploy?'Deploying at '+base.id+' '+base.name+' when ready':'Respawn countdown · Click to deploy when ready'
    }else{
      button.removeAttribute('aria-pressed')
      button.textContent=!base?'Awaiting spawn point':dead?'Redeploy':'Deploy　/　'+wait+'s'
    }
    if(dead&&m.me.deathReason&&!autoDeploy)$('#brief').textContent=m.me.deathReason+'  ·  '+
      (!base?'Choose a spawn point':wait?'Click to queue deployment':'Ready to deploy')
  }
  function reset(){
    recap=null
    $('#report').replaceChildren()
    clear();setMode('menu');autoDeploy=false;remaining=rules.deploy;acc=0
    arena?.dispose();arena=null
    if(!selected.vehicles||selected.antiAir===false)aa=false
    $('#menu').classList.toggle('urban',!selected.vehicles)
    const number=mapNumber(selected)
    $('#menu h2 span').textContent=selected.mode.toUpperCase()+'　/　'+number
    $('#caption').innerHTML='<small>'+selected.region.toUpperCase()+'　/　'+number+'</small><b>'+selected.name+'</b>'+
      (selected.vehicles?selected.mode:'Infantry')+'　·　'+selected.players
    delete $('#ride').dataset.team
    $('#sites').dataset.stamp='';delete $('#mate').dataset.stamp
    choices=factionChoices()
    factionIndex=0
    team=choices[factionIndex]
    m=scenario.create({team,role,aa,level})
    Array.from($('#teams').children).forEach((b,i)=>{
      if(i)b.textContent=factions[choices[i]]+' / '+m.field.teamLabel(choices[i])
    })
    base=available(m,team)[0]
    $('main').classList.remove('live');menu()
  }
  $('#ride').onchange=menu
  $('#chart canvas').onclick=e=>{
    let hit,radius=28
    for(const b of hits){
      const d=Math.hypot(b.x-e.offsetX,b.y-e.offsetY)
      if(d<radius){hit=b;radius=d}
    }
    if(hit)selectSpawn(hit.p)
  }
  function deploy(manual){
    if(!base||!['menu','dead'].includes(mode))return
    if(mode==='menu'){
      level=$('#menu select').selectedIndex
      m=scenario.create({team,role,aa,level,base,ride:$('#ride').value})
      // Spawn objects and button callbacks belong to the live match.
      const sites=available(m,team)
      base=sites.find(p=>p.id===base.id)??sites[0]
      $('#sites').dataset.stamp=''
      m.report=report()
      history=recorder(m)
    }else{
      if(!redeploy(m,base,role,aa,$('#ride').value)){menu();return}
      if(base.hq)m.field.boardAtSpawn?.(m.me,$('#ride').value)
      history?.reset()
    }
    begin(manual)
  }
  function begin(manual){
    observer=-1;$('#observer').hidden=true
    film=null;$('#film').hidden=true
    history?.record()
    arena??=world({...api,touch,settings:prefs.prefs,antialias:prefs.antialias()},m.field.terrain)
    arena.setAntialias(prefs.antialias())
    $('#touch [data-key="KeyB"]').hidden=!practiceMode
    $('#touch [data-key="KeyE"]').hidden=(!selected.vehicles&&!m.rush&&!m.field.passage)||!!m.me.v?.closed
    m.traces??=[]
    m.fx??=feedback()
    m.fx.sounds.length=0
    setMode('play');give=breath=0;autoDeploy=false
    if(import.meta.env.DEV)api.reviewDeployment?.(m)
    $('#menu').hidden=true;$('main').classList.add('live')
    screen.hidden=$('#hud').hidden=false
    $('#pause').hidden=$('#touch').hidden=!touch
    if(manual)request()
    else{
      screen.focus({preventScroll:true})
      if(!touch)mouse.prompt()
    }
  }
  $('#deploy').onclick=()=>{
    if(mode==='dead'&&deploymentTime()>m.t){
      autoDeploy=!autoDeploy
      menu()
    }else deploy(true)
  }
  $('#restart').onclick=reset
  $('#quit').onclick=$('#exit').onclick=$('#back').onclick=quit
  function pause(){
    const from=mode==='photo'||mode==='tactical'?'play':mode
    if(film!==null)$('#menu').hidden=false
    if(!['menu','play','dead'].includes(from))return
    $('#takePhoto').hidden=from!=='play'||!m.me.hp
    prefs.show()
    $('#pauseMap').textContent=selected.name.toUpperCase()
    $('#pauseHelp').textContent=!selected.vehicles?infantryHelp:practiceMode?help.replace('Tab Scores','B Change station · T Reset & refill'):help
    $('#pauseHelp').nextElementSibling.hidden=!selected.vehicles
    previous=from;setMode('pause');clear();$('#modal').hidden=false
    $('#resume').focus({preventScroll:true})
  }
  function resume(){
    arena?.setAntialias(prefs.antialias())
    setMode(previous);$('#modal').hidden=true
    if(mode==='play'){
      screen.hidden=$('#hud').hidden=false
      $('#pause').hidden=$('#touch').hidden=!touch
      request()
    }else menu()
  }
  $('#pause').onclick=pause;$('#resume').onclick=resume
  function closeMap(){
    if(mode!=='tactical')return
    post.hide();previous='play';resume()
  }
  function enterPhoto(){
    if(!arena||!m.me.hp)return
    const start=photoCamera(arena.camera)
    clear();setMode('photo');photo={...start,start}
    $('#photo').hidden=screen.hidden=false
    $('#modal').hidden=true;screen.classList.add('free')
    const keysFor=(...codes)=>codes.map(c=>prefs.label(c)).join('/')
    $('#photo span').textContent=keysFor('KeyW','KeyA','KeyS','KeyD')+' Move · '+keysFor('Space','ControlLeft')+
      ' Height · Drag to look · Wheel zoom · '+keysFor('KeyG','KeyH')+' Roll · '+prefs.label('KeyI')+' Hide'
    screen.focus({preventScroll:true})
  }
  function leavePhoto(){
    clear();previous='play';resume()
  }
  $('#takePhoto').onclick=enterPhoto
  $('#stopPhoto').onclick=leavePhoto
  $('#resetCam').onclick=()=>Object.assign(photo,photo.start)
  $('#snapshot').onclick=()=>{
    arena.draw(m,true,false,0,photo)
    api.renderer.domElement.toBlob(blob=>{
      if(!blob||life.signal.aborted)return
      if(import.meta.env.DEV&&api.inspectPhoto)return api.inspectPhoto(blob)
      const link=document.createElement('a')
      link.href=URL.createObjectURL(blob)
      link.download='global-action-'+Math.round(m?.t||0)+'.png'
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
    },'image/png')
  }
  on(screen,'wheel',e=>{
    if(mode!=='photo')return
    e.preventDefault()
    photo.fov=clamp(photo.fov+Math.sign(e.deltaY)*3,15,110)
  })
  $('#watch').onclick=()=>{
    if(mode!=='dead'||!history.duration())return
    film=0;$('#menu').hidden=true;$('#film').hidden=false
    $('#stopFilm').focus({preventScroll:true})
  }
  observe.onclick=()=>{
    if(!m.field?.cameras?.length||mode!=='dead')return
    observer=0;$('#menu').hidden=true;$('#observer').hidden=false
    $('#nextCam').focus({preventScroll:true})
  }
  $('#nextCam').onclick=()=>observer=(observer+1)%m.field.cameras.length
  $('#exitCam').onclick=()=>{observer=-1;$('#observer').hidden=true;menu()}
  function endFilm(){film=null;$('#film').hidden=true;menu()}
  $('#stopFilm').onclick=endFilm
  function replay(dt){
    const clip=history.sample(film),duration=history.duration()
    if(!clip||film>duration+.68){endFilm();return}
    arena.draw(clip.match,true,false,dt,clip.camera)
    $('#film strong').textContent=clip.name+'  /  '+clip.range+' m'
    $('#film strong').style.color=teamColor(clip.team,m.team)
    const wait=Math.max(0,Math.ceil(m.me.dead-m.t))
    $('#film span').textContent=wait?(autoDeploy?'Auto Deploy · ':'Respawn · ')+wait+'s':'Ready'
    $('#film progress').value=Math.min(1,film/duration)
    film+=dt*.88
  }
  function boardView(end){
    if(practiceMode){big=true;return}
    $('#board').hidden=false
    $('#board h2').textContent=end?(m.winner===2?'Draw':m.winner===team?'Victory':'Defeat'):'Scoreboard'
    $('#board p').textContent='Score '+m.me.score+'　Kills '+m.me.kills+'　Deaths '+m.me.deaths
    $('#report').hidden=!end
    if(end){
      const report=$('#report')
      report.innerHTML=summary(m)
      recap=m.field?.history?.show(report,m,api.reduced?.matches,()=>{remaining=rules.result})
      $('#board').scrollTop=0
    }
    $('#lists').innerHTML=[team,1-team].map(t=>'<section><h3 style="color:'+teamColor(t,team)+'">'+factions[t]+'　Kills / Deaths　Score</h3>'+
      m.units.filter(b=>b.team===t).sort((a,b)=>b.score-a.score).map(b=>'<div><span>'+(b.human?'<b>You</b>':b.name)+'</span><span>'+b.kills+' / '+b.deaths+'</span><span>'+b.score+'</span></div>').join('')+'</section>').join('')
    $('#restart').hidden=$('#back').hidden=$('#endMaps').hidden=!end
  }
  function key(k){
    if(observer>=0){
      if(k==='Escape')$('#exitCam').click()
      if(k==='KeyC')$('#nextCam').click()
      return
    }
    if(mode==='review'||mode==='briefing'){
      if(k==='Escape'||k==='KeyB')stations()
      else if(mode==='review'&&k==='KeyT')refill()
      return
    }
    if(mode==='maps'||mode==='loading'){
      if(k==='Escape')quit()
      return
    }
    if(mode==='setup'){
      if(k==='Escape'||k==='KeyB')$('#practiceCancel').click()
      return
    }
    const a=m.me
    if(mode==='photo'){
      if(k==='Escape'||k==='KeyP')leavePhoto()
      else if(k==='KeyI')$('#photo').hidden=!$('#photo').hidden
      else keys.add(k)
      return
    }
    if(mode==='tactical'){
      if(['Escape','KeyM','KeyY'].includes(k))closeMap()
      return
    }
    if(film!==null&&k==='Escape'){endFilm();return}
    if(k==='Escape'){if(mode==='pause')resume();else pause();return}
    if(mode!=='play')return
    if(k==='KeyP'&&a.hp){enterPhoto();return}
    if(!practiceMode&&a.hp&&(k==='KeyM'||k==='KeyY')){
      clear();setMode('tactical');post.open(m,k==='KeyY')
      $('#return').focus({preventScroll:true})
      return
    }
    if(k==='KeyL'){mouse.request(true);return}
    if(k==='KeyV'&&mouse.free(true)){releaseWeapons();return}
    if(practiceMode&&k==='KeyB'){stations();return}
    if(practiceMode&&k==='KeyT'){refill();return}
    if(!audio)enableAudio()
    if(m.field?.openingKey?.(k))return
    keys.add(k)
    if(k==='Tab')boardView(false)
    if(k==='KeyM'&&practiceMode)big=!big
    if(!a.hp)return
    if(k==='KeyC'&&(a.v||a.drop))third=!third
    if(k==='KeyN'&&a.v?.type==='jet'&&!a.seat)a.v.radar=!a.v.radar
    if(a.drop){
      if(k==='Space')deployChute(a)
      keys.delete('Space')
      return
    }
    if(k.startsWith('Digit'))return chooseWeapon(a,Number(k[5])-1)
    if(a.v&&k==='Space')controls.tap=true
    if(k==='KeyX'&&a.v?.air&&!a.seat)pendingFlare=true
    if(k==='KeyZ'&&!a.v)a.prone=!a.prone
    if(k==='KeyR')reload(m,a)
    if(k==='KeyE'&&!a.vault&&!a.v?.closed){
      if(m.field.rushTarget?.(a)||a.climbing)return
      if(a.v){
        if(m.field.motor&&a.v.path)m.field.motor.exit(a)
        else exitVehicle(a)
        if(a.drop)third=true
        releaseWeapons()
      }
      else{
        const v=nearest(a,m.vehicles,v=>canBoard(a,v)&&Math.abs(altitude(v)-altitude(a))<4&&(!m.field.motor||m.field.motor.access(a,v)),12)
        if(v){
          const empty=v.seats.indexOf(null)
          if(empty<0&&v.path&&m.field.motor&&!m.field.motor.exit(v.seats[0]))return
          if(board(a,v,empty<0?0:empty))releaseWeapons()
        }
      }
    }
    if(a.v&&(k==='seat'||/^F[1-6]$/.test(k))){
      const seat=k==='seat'?(a.seat+1)%a.v.seats.length:Number(k[1])-1
      if(board(a,a.v,seat)){releaseWeapons();keys.delete('KeyR')}
    }
    if(k==='switch'){
      const mounts=guns(a)
      if(mounts)return mounts.length&&chooseWeapon(a,(a.mount+1)%mounts.length)
      let i=a.slot
      do i=(i+1)%7;while(!a.ammo[i])
      chooseWeapon(a,i)
    }
  }
  gameKeys(window,life.signal,playing,key,code=>{
    keys.delete(code)
    if(code==='Space')give=0
    if(code==='KeyV')mouse.free(false)
    if(code==='Tab'&&mode!=='result'){$('#board').hidden=true;if(practiceMode)big=false}
  },prefs)
  on(window,'blur',pause)
  on(document,'visibilitychange',()=>{if(document.hidden)pause()})
  on(screen,'contextmenu',e=>e.preventDefault())
  on(screen,'pointerdown',e=>{
    if(mode==='photo'){
      screen.setPointerCapture(e.pointerId)
      orbit={id:e.pointerId,x:e.clientX,y:e.clientY}
      return
    }
    if(mode!=='play'||e.pointerType!=='touch')return
    e.preventDefault()
    screen.setPointerCapture(e.pointerId)
    if(e.offsetX<screen.clientWidth*.45)stick={id:e.pointerId,x:e.clientX,y:e.clientY}
    else drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  })
  function release(e){
    if(orbit?.id===e.pointerId)orbit=null
    if(e.pointerId===stick?.id){stick=null;dx=dy=0;return}
    if(drag?.id===e.pointerId){drag=false;bank=tilt=0}
    if(e.pointerId===touchRepair){keys.delete('KeyR');touchRepair=null}
    if(e.pointerId===touchUse){keys.delete('KeyE');touchUse=null}
    if(e.pointerId===touchFire){controls.fire=false;touchFire=null}
  }
  on(window,'pointerup',release);on(window,'pointercancel',release)
  function look(e){
    if(mode!=='play'||m.me.dead||m.me.v?.air&&!m.me.seat)return
    const s=prefs.sensitivity(arena?.zoom||0),a=m.me
    if(m.field?.openingLook?.(e.movementX*s,e.movementY*s))return
    a.yaw+=e.movementX*s;a.pitch=clamp(a.pitch-e.movementY*s,-1.38,1.38)
    if(a.v)trainMount(a)
  }
  on(screen,'pointermove',e=>{
    if(mode==='photo'&&e.pointerId===orbit?.id){
      photo.yaw+=(e.clientX-orbit.x)*.004
      photo.pitch=clamp(photo.pitch-(e.clientY-orbit.y)*.004,-1.54,1.54)
      orbit.x=e.clientX;orbit.y=e.clientY
      return
    }
    if(mode!=='play'||e.pointerType!=='touch')return
    if(stick?.id===e.pointerId){dx=clamp((e.clientX-stick.x)/45,-1,1);dy=clamp((stick.y-e.clientY)/45,-1,1);return}
    if(drag?.id===e.pointerId){
      if(m.me.v?.air&&!m.me.seat){
        bank=clamp((e.clientX-drag.x)/50,-1,1);tilt=clamp((drag.y-e.clientY)/50,-1,1)
      }else look(e)
    }
  })
  on(touchBar,'pointerdown',e=>{
    if(mode!=='play'||!m.me.hp)return
    if(!audio)enableAudio()
    const k=e.target.dataset.key
    if(k==='KeyE'&&(m.field.rushTarget?.(m.me)||m.field.passage||m.field.lift?.available(m.me))){touchUse=e.pointerId;keys.add(k);return}
    if(touchBar.classList.contains('pilot')&&k==='KeyR'){pendingFlare=true;return}
    if(k==='KeyR'&&m.me.v?.crewKit&&m.me.seat){touchRepair=e.pointerId;keys.add('KeyR');return}
    if(k==='pods'){reload(m,m.me);return}
    if(k==='shoot'&&m.me.drop)deployChute(m.me)
    else if(k==='shoot'){touchFire=e.pointerId;controls.tap=controls.fire=true}
    else if(k==='aim')controls.zoom=!controls.zoom
    else if(k)key(k)
  })
  function tick(delta){
    if(mode==='review'){review(Math.min(.1,delta));return}
    if(mode==='briefing')return
    if(mode==='pause'||mode==='maps'||mode==='loading'||mode==='setup')return
    const dt=Math.min(.2,delta)
    if(mode==='photo'){
      flyCamera(photo,keys,dt)
      arena.draw(m,true,false,dt,photo)
      return
    }
    elapsed+=dt
    if(mode==='finale'){
      remaining=Math.max(0,remaining-dt)
      const progress=1-remaining/m.field.finale.duration
      const camera=m.field.finale.camera(progress)
      const end={...m,finale:progress}
      arena.draw(end,true,false,dt,camera)
      if(m.field.finale.audio)audio?.tick({...end,t:m.t+progress*m.field.finale.duration},camera)
      if(!remaining){audio?.silence();setMode('result');remaining=rules.result;boardView(true)}
      return
    }
    if(mode==='result'){
      remaining-=dt
      recap?.(rules.result-remaining)
      if(remaining<=0)reset()
      return
    }
    if(mode==='menu'){
      remaining-=dt
      if(elapsed>.2){menu();elapsed=0}
      if(remaining<=0)deploy(false)
      return
    }
    const a=m.me,down=!!a.down
    const input=mode==='tactical'?{}:playerInput(a,keys,controls,dx,dy,bank,tilt)
    if(m.rush||m.field.passage){
      if(mode!=='play')input.use=false
      m.field.useKey=prefs.label('KeyE')
    }
    const {zoom}=input
    const air=a.v?.air
    if(pendingFlare&&air&&!a.seat)input.flare=true
    if(touch&&mode==='play'){
      const pilot=!!air&&!a.seat
      const intro=m.t<m.field?.insertion?.until
      const station=intro?'intro':a.v?a.v.type+a.seat+!!a.v.closed:a.drop?'drop':'foot'
      if(touchBar.dataset.station!==station){
        touchBar.dataset.station=station
        touchBar.classList.toggle('pilot',pilot)
        const slots=guns(a)
        touchBar.classList.toggle('mounted',!!slots?.length&&!pilot)
        touchBar.querySelector('[data-key="seat"]').hidden=!(a.v?.seats.length>1)
        touchBar.querySelector('[data-key="KeyC"]').hidden=!intro&&!a.v&&!a.drop
        touchBar.querySelector('[data-key="switch"]').hidden=slots?.length<2||!!a.drop
        touchBar.querySelector('[data-key="shoot"]').hidden=slots?.length===0
        touchBar.querySelector('[data-key="aim"]').textContent=a.v?'Zoom':'Aim'
        touchBar.querySelector('[data-key="KeyR"]').hidden=!!slots&&!pilot&&!(a.v.crewKit&&a.seat)
        touchBar.querySelector('[data-key="KeyR"]').textContent=pilot?'Flares':a.v?.crewKit?'Repair':'Reload'
        touchBar.querySelector('[data-key="KeyE"]').hidden=(!selected.vehicles&&!m.rush&&!m.field.passage)||!!a.v?.closed
        touchBar.querySelector('[data-key="pods"]').hidden=!pilot||a.v.type!=='gunship'||!!a.v.serviceOnly
        touchBar.querySelector('[data-key="KeyN"]').hidden=!pilot||a.v.type!=='jet'
      }
      const useButton=touchBar.querySelector('[data-key="KeyE"]')
      const useLabel=m.field.rushTarget?.(a)?(m.team?'Hold · Disarm':'Hold · Arm'):m.field.lift?.available(a)?'Lift':m.field.passage?'Hold · Use':pilot?'Bail out':'Enter / exit'
      if(useButton.textContent!==useLabel)useButton.textContent=useLabel
      const action=$('#touch [data-key="shoot"]'),caption=a.climbing?.wait!=null?'Break glass':a.drop?'Parachute':'Fire'
      if(action.textContent!==caption)action.textContent=caption
    }
    give=advanceSkip(give,a.down&&keys.has('Space'),dt)
    if(give===skipDuration)kill(m,a,a.killer,'Skipped revive')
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
      scenario.step(m,tickSeconds,input)
      history?.record()
      const state=practiceMode?.state?.(m)
      if(state==='reset'&&!lossCamera(m,api.reduced?.matches)){refill();return}
      if(state==='review'){reviewPractice();return}
      acc-=tickSeconds;controls.tap=pendingFlare=false
      input.fire=input.sustain
    }
    if(down!==!!a.down){releaseWeapons();give=0}
    if(a.fired!==shot){
      if(!api.reduced?.matches&&!a.v&&a.ammo[a.slot].gun)
        a.pitch=Math.min(1.38,a.pitch+(a.prone&&a.role===2?.0015:zoom?.0025:.004))
    }
    const loss=mode==='play'||mode==='tactical'?lossCamera(m,api.reduced?.matches):null
    const opening=m.field.openingCamera?.(api.reduced?.matches,prefs.prefs.fov)
    if(loss)audio?.tick(m,loss)
    else if(mode==='play')audio?.tick(m,opening&&!api.reduced?.matches&&m.field.insertion?.mode!==2?opening:undefined)
    else m.fx.sounds.length=0
    if(m.winner!=null){
      const cinematic=m.field?.finale&&!api.reduced?.matches
      clear(cinematic&&m.field.finale.audio);$('#menu').hidden=true
      if(cinematic){
        setMode('finale');remaining=m.field.finale.duration
      }else{setMode('result');remaining=rules.result;boardView(true)}
      return
    }
    if(a.dead){
      // Let the battle and the existing respawn clock continue under the cut.
      if(loss){
        if(mode==='tactical'){post.hide();setMode('play')}
        releaseWeapons()
        $('#board').hidden=$('#hud').hidden=touchBar.hidden=hint.hidden=true
        arena.draw(m,true,false,dt,loss)
        return
      }
      // Fatal hits have no rescue window. Show the fall during the already
      // running respawn countdown. Giving up and bleeding out go straight in.
      if(mode==='play'&&a.fellAt!=null&&!api.reduced?.matches&&m.t-a.fellAt<fatalDuration){
        arena.draw(m,false,false,dt)
        hud($('#hud'),m,false,false,arena.camera,T,0,false,prefs.label)
        return
      }
      if(mode!=='dead'){if(m.field.previousSeat)delete $('#ride').dataset.team;setMode('dead');autoDeploy=false;clear();menu()}
      if(autoDeploy&&m.rush&&!available(m,team).includes(base))base=a.rushSite??available(m,team)[0]
      if(autoDeploy&&!canDeploy(m,base)){
        autoDeploy=false;if(film===null&&observer<0)menu()
      }
      else if(autoDeploy&&m.t>=deploymentTime())deploy(false)
      else if(observer>=0){
        const cam=m.field.cameras[observer]
        arena.draw(m,true,false,dt,cam)
        $('#observer strong').textContent=cam.name
      }else if(film!==null)replay(dt)
      else if(elapsed>.2){elapsed=0;menu()}
      return
    }
    if(mode==='tactical'){
      if(a.down){post.hide();setMode('play');screen.hidden=$('#hud').hidden=false;$('#pause').hidden=$('#touch').hidden=!touch;if(!touch)mouse.prompt()}
      else{post.draw();return}
    }
    post.tick(m)
    const view=arena.draw(m,third,zoom,dt,opening)
    if(!hint.hidden)hint.classList.toggle('pilot',!!air&&!a.seat)
    hud($('#hud'),m,big&&!a.down,view.third,arena.camera,T,view.zoom,api.reduced?.matches,prefs.label,give)
    if(keys.has('Tab')&&elapsed>.5){boardView(false);elapsed=0}
  }
  maps()
  return {tick,pause,dispose(){life.abort();clear();arena?.dispose();audio?.dispose()}}
}
