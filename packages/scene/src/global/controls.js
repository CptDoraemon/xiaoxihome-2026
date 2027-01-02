import {flightInput} from './flight.js'
import {guns,selectMount} from './vehicles.js'

// Keep ownership until keyup even when the simulation clears its held keys.
// In particular, a held skip must never reach a newly focused menu button.
export function gameKeys(target,signal,playing,press,release,prefs){
  const owned=new Set(),opts={capture:true,signal}
  function consume(e){
    e.preventDefault()
    e.stopImmediatePropagation()
  }
  target.addEventListener('keydown',e=>{
    if(!e.repeat&&prefs?.capture(e.code)){consume(e);return}
    const code=prefs?.logical(e.code)??e.code
    if(!e.repeat)owned.delete(code)
    if(playing()&&/^(Key|Digit|Arrow|Tab|Space|Control|Shift|F[1-6]$)/.test(code))owned.add(code)
    // A skip can start or repeat while focus is between two menu controls.
    // Keep the corresponding release even if a spectator button takes focus.
    if(e.code==='Space'&&!/^(BUTTON|SELECT|INPUT|SUMMARY)$/.test(e.composedPath()[0]?.tagName))owned.add(code)
    if(owned.has(code))consume(e)
    if(!e.repeat)press(code)
  },opts)
  target.addEventListener('keyup',e=>{
    const code=prefs?.logical(e.code)??e.code
    if(owned.delete(code))consume(e)
    release(code)
  },opts)
  target.addEventListener('blur',()=>owned.clear(),opts)
}

export function chooseWeapon(a,index){
  if(guns(a))return selectMount(a,index)
  if(!a.ammo[index])return false
  if(index!==a.slot)a.rescuing=null
  a.slot=index;a.reload=0;a.tracking=null;a.pistolAt=0
  return true
}

export function playerInput(a,keys,buttons,dx=0,dy=0,bank=0,tilt=0){
  const held=k=>Number(keys.has(k)),pilot=a.v?.air&&!a.seat
  const input=pilot?flightInput(keys,dx,dy):{f:dy+held('KeyW')-held('KeyS'),r:dx+held('KeyD')-held('KeyA')}
  if(pilot){input.roll||=bank;input.pitch||=tilt}
  const mounted=guns(a),armed=!!a.hp&&!a.drop&&(!mounted||mounted.length>0)
  const space=keys.has('Space')
  input.run=held('ShiftLeft')||held('ShiftRight')
  input.crouch=held('ControlLeft')||held('ControlRight')
  input.jump=!!a.hp&&!a.v&&!a.drop&&space
  input.lean=held('KeyH')-held('KeyG')
  input.burst=held('KeyF')
  input.sustain=armed&&(!!mounted||a.slot!==1)&&(buttons.fire||!!a.v&&space)
  input.fire=input.sustain||armed&&buttons.tap
  input.zoom=!!a.hp&&!a.drop&&buttons.zoom
  input.repair=!!a.v?.crewKit&&a.seat===1&&held('KeyR')
  input.spot=held('KeyQ')
  input.use=!!a.hp&&!a.v&&!a.drop&&keys.has('KeyE')
  input.flare=pilot&&held('KeyX')
  input.trigger=!mounted&&held('KeyX')
  return input
}
