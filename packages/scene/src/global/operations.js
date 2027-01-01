import {clamp,dist} from './config.js'
import {crew} from './vehicles.js'
import {chart,mapScale} from './hud.js'

export function report(){
  return {rounds:0,hits:0,longest:0,chain:0,streak:0,captures:0,revives:0,assists:0,damage:0,destroyed:0}
}
export function summary(m){
  const a=m.me,r=m.report
  const awards=[
    [r.longest>=150,'Long shot'],[r.streak>=5,'Unstoppable'],[r.captures>=2,'Pathfinder'],
    [r.revives>=2,'Lifesaver'],[r.destroyed>0,'Vehicle hunter'],[r.assists>=3,'Wingman']
  ].filter(([ok])=>ok).map(([,name])=>name)
  const stats=[['Longest kill',a.kills?Math.round(r.longest)+' m':'—'],['Kill streak',r.streak],['Assists',r.assists],
    ['Infantry damage',Math.round(r.damage)],['Rounds fired',r.rounds],['Gun accuracy',r.rounds?Math.round(r.hits*100/r.rounds)+'%':'—'],
    ['Captures',r.captures],['Revives',r.revives],m.metro?['B longest hold',Math.round(m.metro.stats.longest)+' s']:['Vehicles destroyed',r.destroyed]]
  return '<small>AFTER ACTION REPORT</small><div class="stats">'+stats.map(([k,v])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+
    '</div><div class="awards">'+(awards.length?awards.map(n=>'<span>★ '+n+'</span>').join(''):'No medals earned')+'</div>'
}

export function locate(view,w,h,x,y){
  const s=(view.scale||mapScale)(w,h,view.zoom)
  return {x:view.x+(x-w/2)/s,y:view.y-(y-h/2+9)/s}
}
export function magnify(view,w,h,x,y,ratio){
  const pre=locate(view,w,h,x,y)
  view.zoom=clamp(view.zoom*ratio,1,8)
  const post=locate(view,w,h,x,y)
  view.x+=pre.x-post.x;view.y+=pre.y-post.y
}
const names={move:'Move',hold:'Defend',rally:'Regroup',danger:'Enemy',med:'Medic',ammo:'Ammo'}
export function issue(m,code,p){
  const a=m.me
  if(code==='clear'){m.command=m.ping=null;return 'Orders cleared.'}
  if(code==='danger'){
    // A blind ping marks terrain only. Never reveal a hidden enemy by clicking.
    let target
    for(const b of [...m.units,...m.vehicles]){
      if(b.hp&&b.mark>m.t&&(b.seats?crew(b):b.team)===1-a.team&&dist(p,b)<24&&(!target||dist(b,p)<dist(p,target)))target=b
    }
    if(target)target.mark=m.t+8
    m.ping={...p,code,label:target?'Contact':'Danger',until:m.t+12}
    return target?'Enemy contact marked.':'Watch this sector.'
  }
  const request=code==='med'||code==='ammo'
  const goal=request||code==='rally'?a:p
  const ready=m.units.filter(b=>!b.human&&b.team===a.team&&b.hp&&!b.v&&!b.drop&&
    (request?b.role===(code==='med'?0:2)&&b.ammo[4].ready<=m.t&&dist(b,a)<120:b.squad===a.squad))
  const helper=request?ready.sort((x,y)=>dist(a,x)-dist(a,y))[0]:null
  if(request&&!helper)return 'No '+(code==='med'?'medic':'ammo carrier')+' nearby.'
  m.command={code,x:goal.x,y:goal.y,helper,label:names[code],until:m.t+(request?22:38)}
  for(const b of ready)b.think=m.t
  if(request)return code==='med'?'Medic on the way.':'Bringing ammunition.'
  if(!ready.length)return 'Order sent. Awaiting infantry.'
  return {move:'Copy. Moving out.',hold:'Copy. Holding position.',rally:'Regrouping on you.'}[code]
}

export function commandPost($,on,prefs,close){
  const canvas=$('#tacMap'),panel=$('#tactics'),status=$('#radioLine')
  let view,drag,m,utterance
  function open(match,center){
    m=match
    if(prefs.radio==='Local voice')window.speechSynthesis?.getVoices()
    view={x:center?m.me.x:-125,y:center?m.me.y:98,zoom:center?3:1,pin:{x:m.me.x,y:m.me.y}}
    if(m.metro){
      view.scale=m.metro.scale
      if(!center){view.x=m.metro.x;view.y=0}
    }
    panel.hidden=false
    draw()
  }
  function hide(){panel.hidden=status.hidden=true;drag=m=null}
  function draw(){
    if(!m||panel.hidden)return
    const cx=m.metro?.x??0,w=m.metro?45:1200,h=m.metro?200:1200
    view.x=clamp(view.x,cx-w,cx+w);view.y=clamp(view.y,-h,h)
    chart(canvas,m,m.team,null,null,view)
    $('#scale').textContent=view.zoom.toFixed(1)+'×'
    $('#coords').textContent='E '+Math.round(view.pin.x-cx)+'   N '+Math.round(view.pin.y)+'   /   '+Math.round(dist(m.me,view.pin))+' m'
  }
  function zoom(k,x=canvas.clientWidth/2,y=canvas.clientHeight/2){
    magnify(view,canvas.clientWidth,canvas.clientHeight,x,y,k);draw()
  }
  $('#closer').onclick=()=>zoom(1.5)
  $('#wider').onclick=()=>zoom(1/1.5)
  $('#center').onclick=()=>{view.x=m.me.x;view.y=m.me.y;view.zoom=3;view.pin={x:view.x,y:view.y};draw()}
  $('#return').onclick=close
  on(canvas,'wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.22:1/1.22,e.offsetX,e.offsetY)})
  on(canvas,'pointerdown',e=>{
    if(e.button||drag)return
    canvas.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.offsetX,y:e.offsetY,cx:view.x,cy:view.y}
  })
  on(canvas,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.offsetX-drag.x,dy=e.offsetY-drag.y
    if(Math.hypot(dx,dy)<5&&!drag.moved)return
    const s=(view.scale||mapScale)(canvas.clientWidth,canvas.clientHeight,view.zoom)
    drag.moved=true;view.x=drag.cx-dx/s;view.y=drag.cy+dy/s
  })
  on(canvas,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    if(!drag.moved){
      const p=locate(view,canvas.clientWidth,canvas.clientHeight,e.offsetX,e.offsetY)
      const cx=m.metro?.x??0,w=m.metro?45:1200,h=m.metro?200:1200
      view.pin={x:clamp(p.x,cx-w,cx+w),y:clamp(p.y,-h,h)}
    }
    drag=null;draw()
  })
  on(canvas,'pointercancel',()=>drag=null)
  function announce(match,text,source='SQUAD'){
    match.call={text,source,until:match.t+4}
    const synth=window.speechSynthesis
    if(prefs.radio!=='Local voice'||!synth||!window.SpeechSynthesisUtterance||synth.speaking||synth.pending)return
    const voice=synth.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang))
    if(!voice)return
    const line=new SpeechSynthesisUtterance(text)
    line.voice=voice;line.rate=1.12;line.pitch=.88;line.volume=.65
    line.onend=line.onerror=()=>{if(utterance===line)utterance=null}
    utterance=line;synth.speak(line)
  }
  function silence(){
    if(utterance&&!window.speechSynthesis.pending)window.speechSynthesis.cancel()
    utterance=null
  }
  on($('#orders'),'click',e=>{
    const code=e.target.dataset.order
    if(!m||!code)return
    const line=issue(m,code,view.pin)
    announce(m,line)
    close()
  })
  function tick(match){
    const station=match.metro
    if(station?.notice?.until>match.t&&match.me.hp&&!(match.call?.until>match.t)){
      announce(match,station.notice.text,'STATION')
      match.fx?.tool(match.me,match.t,'stationAlert')
      station.notice=null
    }
    if(match.call?.until>match.t){
      const caption=(match.call.source||'SQUAD')+'   /   '+match.call.text
      if(status.hidden||status.dataset.call!==caption){
        status.hidden=false;status.dataset.call=caption;status.textContent=caption
      }
    }else status.hidden=true
  }
  return {open,hide,draw,tick,silence,announce}
}
