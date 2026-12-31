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
export function mouseLook(screen,shadow,on,look,pause){
  const doc=screen.ownerDocument
  const ownsLock=()=>shadow.pointerLockElement===screen||doc.pointerLockElement===screen
  let locked=false,fallback=false
  function release(){
    locked=false
    if(ownsLock())doc.exitPointerLock()
  }
  function request(){
    if(locked||fallback||!screen.requestPointerLock)return
    try{screen.requestPointerLock()?.catch(()=>{fallback=true})}
    catch{fallback=true}
  }
  on(doc,'pointerlockchange',()=>{
    const wasLocked=locked
    locked=ownsLock()
    if(locked&&screen.hidden)release()
    else if(wasLocked&&!locked)pause()
  })
  on(doc,'pointerlockerror',()=>{fallback=true})
  on(doc,'mousemove',e=>{if(locked)look(e)})
  on(screen,'pointermove',e=>{
    if(!locked&&e.pointerType==='mouse')look(e)
  })
  return {request,release}
}
