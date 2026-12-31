import {samplesFor} from './presentation.js'

const key='xiaoxihome.global-action.settings.v1'
const defaults={aa:'auto',look:100,aim:100}

// A private window or an embedded page may disallow storage.
export function loadSettings(host){
  let saved
  try{saved=JSON.parse(host.localStorage.getItem(key))}catch{}
  const prefs={...defaults}
  if(['auto','0','2','4'].includes(saved?.aa))prefs.aa=saved.aa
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
  const antialias=()=>prefs.aa==='auto'?hostAA!==false:Number(prefs.aa)
  function save(){
    try{window.localStorage.setItem(key,JSON.stringify(prefs))}catch{}
  }
  function show(){
    const auto=samplesFor(renderer,hostAA,touch)
    aa.options[0].textContent='Auto · '+(auto?auto+'×':'Off')
    aa.disabled=!max
    for(const option of aa.options)option.disabled=Number(option.value)>max
    aa.value=!max?'0':prefs.aa==='auto'?'auto':String(Math.min(max,Number(prefs.aa)))
    for(const k of ['look','aim']){
      const input=$('#'+k)
      input.value=prefs[k]
      input.setAttribute('aria-valuetext',prefs[k]+'%')
      $('#'+k+'Value').textContent=prefs[k]+'%'
    }
  }
  aa.onchange=()=>{prefs.aa=aa.value;save()}
  for(const k of ['look','aim']){
    const input=$('#'+k)
    input.oninput=()=>{prefs[k]=input.valueAsNumber;show()}
    input.onchange=save
  }
  $('#defaults').onclick=()=>{Object.assign(prefs,defaults);show();save()}
  return {show,antialias,sensitivity:zoom=>speed(prefs,zoom)}
}
