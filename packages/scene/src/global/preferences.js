import {samplesFor} from './presentation.js'
import {supportsHDR} from './cinema.js'

const key='xiaoxihome.global-action.settings.v1'
const defaults={aa:'auto',look:100,aim:100,fov:72,quality:'Balanced',radio:'Local voice',bindings:{},dynamic:true}
const actions={
  KeyW:'Forward',KeyS:'Back',KeyA:'Left',KeyD:'Right',ShiftLeft:'Sprint',ControlLeft:'Crouch',
  Space:'Jump / fire / skip',KeyZ:'Prone',KeyF:'Tactical sprint',KeyG:'Lean left',KeyH:'Lean right',
  KeyR:'Reload',KeyE:'Enter / exit',KeyC:'Camera',KeyX:'Flares / C4',KeyQ:'Spot',
  KeyM:'Tactical map',KeyY:'Squad radio',KeyP:'Photo mode',KeyI:'Photo controls',KeyT:'Reset range',KeyB:'Change station',
  KeyL:'Lock mouse',KeyV:'Free cursor',KeyN:'Cockpit display',ArrowUp:'Pitch down',ArrowDown:'Pitch up',ArrowLeft:'Roll left',ArrowRight:'Roll right',
  ...Object.fromEntries(Array.from({length:7},(_,i)=>['Digit'+(i+1),'Weapon '+(i+1)])),
  ...Object.fromEntries(Array.from({length:6},(_,i)=>['F'+(i+1),'Seat '+(i+1)]))
}
const allowed=/^(Key[A-Z]|Digit[0-9]|F[1-6]|Arrow(Up|Down|Left|Right)|Space|ShiftLeft|ControlLeft|BracketLeft|BracketRight|Comma|Period)$/
export const keyName=code=>code.replace(/^Key|^Digit/,'').replace('ShiftLeft','Shift').replace('ControlLeft','Ctrl')
export function rebind(prefs,action,code){
  if(!Object.hasOwn(actions,action)||!allowed.test(code))return false
  const b={...prefs.bindings},other=Object.keys(actions).find(key=>(b[key]||key)===code)
  if(other)b[other]=b[action]||action
  b[action]=code
  prefs.bindings=b
  return true
}
export function logicalKey(prefs,code){
  for(const action in prefs.bindings)if(prefs.bindings[action]===code)return action
  return prefs.bindings[code]?'':code
}

// A private window or an embedded page may disallow storage.
export function loadSettings(host){
  let saved
  try{saved=JSON.parse(host.localStorage.getItem(key))}catch{}
  const prefs={...defaults}
  if(['auto','0','2','4','taa'].includes(saved?.aa))prefs.aa=saved.aa
  if(typeof saved?.dynamic==='boolean')prefs.dynamic=saved.dynamic
  if(Number.isInteger(saved?.fov)&&saved.fov>=60&&saved.fov<=100)prefs.fov=saved.fov
  if(['Performance','Balanced','High'].includes(saved?.quality))prefs.quality=saved.quality
  if(['Local voice','Captions'].includes(saved?.radio))prefs.radio=saved.radio
  if(saved?.bindings)for(const action in actions){
    const code=saved.bindings[action]
    if(typeof code==='string')rebind(prefs,action,code)
  }
  for(const k of ['look','aim']){
    const n=saved?.[k]
    if(Number.isInteger(n)&&n>=25&&n<=200&&n%5===0)prefs[k]=n
  }
  return prefs
}
export function speed(prefs,zoom){
  return (.0026*(1-zoom)*prefs.look+.00085*zoom*prefs.aim)/100
}

export function preferences($,renderer,hostAA,touch){
  const prefs=loadSettings(window)
  const aa=$('#antialias'),max=samplesFor(renderer,4)
  let pending=null
  const label=code=>keyName(prefs.bindings[code]||code)
  const bindings=$('#bindings')
  for(const [code,name] of Object.entries(actions)){
    const b=document.createElement('button')
    b.dataset.code=code
    b.append(name,document.createElement('kbd'))
    b.onclick=()=>{pending=code;refresh()}
    bindings.append(b)
  }
  function refresh(){
    for(const b of bindings.children){
      const code=b.dataset.code
      b.classList.toggle('active',code===pending)
      b.lastChild.textContent=code===pending?'Press a key':label(code)
    }
  }
  function capture(code){
    if(!pending)return false
    if(code!=='Escape'&&!rebind(prefs,pending,code))return true
    pending=null;refresh();save()
    return true
  }
  bindings.onfocusout=()=>{pending=null;refresh()}
  const hdr=supportsHDR(renderer)
  const antialias=()=>prefs.aa==='taa'&&hdr?'taa':prefs.aa==='auto'||prefs.aa==='taa'?hostAA!==false:Number(prefs.aa)
  function save(){
    try{window.localStorage.setItem(key,JSON.stringify(prefs))}catch{}
  }
  function show(){
    pending=null;refresh()
    $('#quality').value=prefs.quality
    $('#resolution').value=prefs.dynamic?'auto':'native'
    $('#resolution').disabled=!renderer.capabilities?.isWebGL2
    $('#fxStatus').textContent=prefs.quality==='High'?(hdr?'HDR · Bloom · Contact shadows · Volumetric clouds and light':'Extended view distance · HDR unavailable on this device'):
      prefs.quality==='Performance'?'Shorter detail range · Lower GPU load':'Standard lighting · Adaptive detail'
    $('#radioVoice').value=prefs.radio
    $('#fov').value=prefs.fov
    $('#fovValue').textContent=prefs.fov+'°'
    const auto=samplesFor(renderer,hostAA,touch)
    aa.options[0].textContent='Auto · '+(auto?auto+'×':'Off')
    aa.disabled=!max&&!hdr
    for(const option of aa.options)option.disabled=option.value==='taa'?!hdr:Number(option.value)>max
    const selected=antialias()
    aa.value=selected==='taa'?'taa':!max?'0':typeof selected==='boolean'?'auto':String(Math.min(max,selected))
    for(const k of ['look','aim']){
      const input=$('#'+k)
      input.value=prefs[k]
      input.setAttribute('aria-valuetext',prefs[k]+'%')
      $('#'+k+'Value').textContent=prefs[k]+'%'
    }
  }
  aa.onchange=()=>{prefs.aa=aa.value;save()}
  $('#quality').onchange=e=>{
    prefs.quality=e.target.value
    prefs.aa={Performance:'0',Balanced:'auto',High:hdr?'taa':'4'}[prefs.quality]
    show();save()
  }
  $('#resolution').onchange=e=>{prefs.dynamic=e.target.value==='auto';save()}
  $('#radioVoice').onchange=e=>{prefs.radio=e.target.value;save()}
  $('#fov').oninput=e=>{prefs.fov=e.target.valueAsNumber;$('#fovValue').textContent=prefs.fov+'°'}
  $('#fov').onchange=save
  for(const k of ['look','aim']){
    const input=$('#'+k)
    input.oninput=()=>{prefs[k]=input.valueAsNumber;show()}
    input.onchange=save
  }
  $('#defaults').onclick=()=>{Object.assign(prefs,defaults);show();save()}
  return {show,antialias,prefs,label,capture,logical:code=>logicalKey(prefs,code),sensitivity:zoom=>speed(prefs,zoom)}
}
