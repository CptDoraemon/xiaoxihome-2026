// A mouse pointer only goes down on the first button and up on the last.
// Mouse events give us every edge, including a tap while holding aim.
export function mouseButtons(screen,on,active,secondary){
  const state={fire:false,tap:false,zoom:false}
  on(screen,'mousedown',e=>{
    if(!active())return
    if(e.button===0)state.fire=state.tap=true
    if(e.button===2)state.zoom=secondary()
  })
  on(screen.ownerDocument,'mouseup',e=>{
    if(e.button===0)state.fire=false
    if(e.button===2)state.zoom=false
  })
  on(screen,'pointercancel',e=>{
    if(e.pointerType==='mouse')state.fire=state.tap=state.zoom=false
  })
  return state
}

// Pointer lock in a shadow tree is retargeted to its host on the document.
// Like Hankou, use a single input stream even if both event types arrive.
export function mouseLook(screen,shadow,on,look,pause,notice=()=>{}){
  const doc=screen.ownerDocument
  const ownsLock=()=>shadow.pointerLockElement===screen||doc.pointerLockElement===screen
  let locked=false,pending=null,waiting=false,limited=false,freeCursor=false
  function message(text='',wait=false,free=false){
    waiting=wait
    freeCursor=free
    notice(text,free)
  }
  function fallback(){
    message((screen.requestPointerLock?'Press L to retry lock':'Lock unavailable')+' · Hold V for cursor')
  }
  function free(held){
    if(held===freeCursor||locked||pending||waiting||screen.hidden)return false
    if(held)message('Move cursor to centre · Release V to aim',false,true)
    else fallback()
    return true
  }
  // A countdown can't supply the user gesture required for pointer lock.
  function prompt(){
    if(locked||pending)return
    if(screen.requestPointerLock)message('Click to lock mouse',true)
    else fallback()
  }
  function release(){
    pending=null
    locked=limited=false
    message()
    if(ownsLock())doc.exitPointerLock()
  }
  function failed(attempt){
    if(!attempt||pending!==attempt)return
    pending=null
    limited=attempt.retry
    if(limited)fallback()
    else prompt()
  }
  function request(retry=false){
    if(locked||pending||screen.hidden)return
    if(!screen.requestPointerLock){prompt();return}
    const attempt=pending={retry}
    message('',waiting)
    try{screen.requestPointerLock()?.catch(()=>failed(attempt))}
    catch{failed(attempt)}
  }
  function press(){
    if(freeCursor)return false
    // Consume the lock prompt, including a second button while it is pending.
    if(waiting){request(true);return false}
    // A real mouse may be connected after starting on a touch device.
    if(!limited&&!locked&&!pending&&screen.requestPointerLock)request(true)
    return true
  }
  on(doc,'pointerlockchange',()=>{
    const wasLocked=locked
    locked=ownsLock()
    if(locked){
      pending=null
      limited=false
      if(screen.hidden)release()
      else message()
    }else if(wasLocked)pause()
  })
  on(doc,'pointerlockerror',()=>failed(pending))
  on(doc,'mousemove',e=>{if(locked)look(e)})
  on(screen,'pointermove',e=>{
    if(!locked&&!waiting&&!freeCursor&&e.pointerType==='mouse')look(e)
  })
  return {request,release,prompt,press,free}
}
