// Retain only the current orientation. A transfer can adopt an in-flight image.
export function loadingArt(url,signal){
  let image,tall,cancelPending;
  function cancel(){
    cancelPending?.();
    cancelPending=null;
  }
  signal.addEventListener('abort',()=>{cancel();image=null},{once:true});
  function get(portrait,preload=false){
    cancel();
    if(image&&portrait===tall){
      if(!preload)image.fetchPriority='auto';
      return image;
    }
    tall=portrait;
    const next=new Image();
    next.decoding='async';
    next.fetchPriority=preload?'low':'auto';
    next.onerror=()=>{if(image===next)image=null};
    next.src=url(portrait);
    image=next;
    return next;
  }
  function idle(portrait){
    cancel();
    if(!url||signal.aborted||navigator.connection?.saveData||(image&&portrait===tall))return;
    const run=()=>{
      cancelPending=null;
      if(!signal.aborted)get(portrait,true).decode().catch(()=>{});
    };
    if(window.requestIdleCallback){
      const id=window.requestIdleCallback(run,{timeout:4000});
      cancelPending=()=>window.cancelIdleCallback(id);
    }else{
      const id=setTimeout(run,1500);
      cancelPending=()=>clearTimeout(id);
    }
  }
  return {idle,get,cancel};
}
