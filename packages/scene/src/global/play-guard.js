// Ctrl + W closes the tab on some platforms even with preventDefault().
// Ask for the physical W key only in DOM fullscreen. Keep Esc available.
export function playGuard(win,root,button,signal,pause){
  const doc=win.document,keyboard=win.navigator.keyboard
  let active=false,request=null
  function warn(event){
    event.preventDefault()
    event.returnValue=true
    // The browser prompt can swallow keyup and pointer events.
    pause()
  }
  function sync(){
    const full=doc.fullscreenElement
    button.hidden=!doc.fullscreenEnabled||!root?.requestFullscreen||!!full&&full!==root
    button.textContent=full?'Exit full screen':'Full screen'
    const lock=active&&!!full&&full.contains(root)&&!!keyboard?.lock&&!!keyboard.unlock
    if(lock===!!request)return
    if(!lock){
      // Also cancels a pending request when the user immediately pauses.
      request=null
      try{keyboard.unlock()}catch{}
      return
    }
    // Fullscreen may have ended or the browser may deny Keyboard Lock.
    // The leave-page warning remains available in both cases.
    const attempt=request={}
    const denied=()=>{if(request===attempt)request=null}
    try{keyboard.lock(['KeyW']).catch(denied)}catch{denied()}
  }
  function playing(value){
    if(active===value||value&&signal.aborted)return
    active=value
    if(active)win.addEventListener('beforeunload',warn)
    else win.removeEventListener('beforeunload',warn)
    sync()
  }
  doc.addEventListener('fullscreenchange',sync,{signal})
  button.addEventListener('click',async()=>{
    try{
      if(doc.fullscreenElement===root)await doc.exitFullscreen()
      else if(!doc.fullscreenElement)await root.requestFullscreen()
    }catch{
      button.textContent='Retry full screen'
    }
  },{signal})
  signal.addEventListener('abort',()=>playing(false),{once:true})
  sync()
  return playing
}
