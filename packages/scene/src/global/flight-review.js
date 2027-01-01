import {missions} from './sorties.js'
import {friendly,hostile} from './factions.js'
import {rangeSite,rangeCarrier} from './training-data.js'
import {clamp} from './config.js'

const colors={gold:'#ffca65',mint:'#8cf4ce',red:hostile.hud,blue:'#aadfff'}
const time=t=>t.toFixed(2)+' s'
export function briefing(root,q,key,fly,change){
  root.hidden=false
  const tip={evasion:key('KeyX')+'   /   FLARES',dogfight:'1   GUN     ·     2   AAM     ·     '+key('KeyX')+'   FLARES',
    carrier:'↑   NOSE DOWN     ·     ↓   NOSE UP',strike:'3   BOMB     ·     '+key('Space')+'   RELEASE'}
  root.innerHTML=`<article class="mission"><small>TRAINING RANGE　 /　 AIRBORNE START</small>
    <h2>${q.title}</h2><p>${missions[q.id][1]}</p><strong>${tip[q.id]}</strong>
    <footer><button>Change station</button><button class="primary">Start flight</button></footer></article>`
  const [back,start]=root.querySelectorAll('button')
  back.onclick=change;start.onclick=fly;start.focus({preventScroll:true})
}
export function debrief(root,q,key,reduced,retry,change){
  const result=q.result,limit=result.duration
  root.hidden=false
  root.innerHTML=`<article class="flightReport">
    <header><div><small>FLIGHT REVIEW　 /　 ${q.title.toUpperCase()}</small>
    <h2 class="${result.pass?'positive':'negative'}">${result.label}</h2></div>
    <strong>${result.detail||time(limit)}</strong></header>
    <div class="flightData">
      <canvas aria-label="Overhead flight track with missile paths and flare releases"></canvas>
      <div class="events"><small>EVENT LOG</small>${q.events.map((e,i)=>
        `<button data-event="${i}"><time>${time(e.t)}</time><span style="color:${colors[e.tone]}">${e.label}</span></button>`).join('')}</div>
    </div>
    <div class="timeline"><button data-play></button><input type="range" min="0" max="${limit}" step="0.001" aria-label="Replay time"><output></output></div>
    <footer><button data-stations>${key('KeyB')}　Stations</button><button class="primary" data-again>${key('KeyT')}　Retry</button></footer>
  </article>`
  const $=s=>root.querySelector(s)
  const slider=$('input'),toggle=$('[data-play]'),canvas=$('canvas'),ctx=canvas.getContext('2d')
  const log=[...root.querySelectorAll('[data-event]')]
  const paths=[[q.flight,friendly.hud],[q.opponent,colors.red]]
  for(const [p,line] of q.weapons)paths.push([line,p.a.human?colors.blue:colors.red])
  const all=paths.flatMap(([line])=>line)
  if(q.goal)all.push(q.goal)
  const xs=all.map(p=>p.x),ys=all.map(p=>p.y)
  const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...ys),t=Math.max(...ys)
  let play=!reduced,now=play?0:limit,dirty=true
  function seek(position){
    now=position;play=false;dirty=true
  }
  log.forEach((button,i)=>button.onclick=()=>seek(q.events[i].t))
  slider.oninput=()=>seek(Number(slider.value))
  toggle.onclick=()=>{if(now>=limit)now=0;play=!play;dirty=true}
  $('[data-stations]').onclick=change;$('[data-again]').onclick=retry
  function draw(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(canvas.width!==w)canvas.width=w
    if(canvas.height!==h)canvas.height=h
    const scale=Math.max(.001,Math.min((w-58)/(r-l+115),(h-80)/(t-b+115)))
    const x=p=>w*.5+(p-(r+l)/2)*scale,y=p=>h*.5-(p-(b+t)/2)*scale
    function box(px,py,sx,sy,color){ctx.fillStyle=color;ctx.fillRect(px,py,sx,sy)}
    function label(str,px,py,color){
      ctx.fillStyle=color;ctx.font='bold 11px Consolas,monospace';ctx.fillText(str,px,py)
    }
    box(0,0,w,h,'#082331')
    box(x(rangeSite.x-310),y(440),620*scale,880*scale,'#224641')
    box(x(rangeCarrier.x-33),y(rangeCarrier.y+145),66*scale,290*scale,'#557078')
    const grid=Math.max(32,scale*200)
    for(let i=w/2%grid;i<w;i+=grid)box(i,0,1,h,'#80bac921')
    for(let i=h/2%grid;i<h;i+=grid)box(0,i,w,1,'#80bac921')
    if(q.goal){
      ctx.strokeStyle=colors.gold;ctx.beginPath();ctx.arc(x(q.goal.x),y(q.goal.y),7,0,Math.PI*2);ctx.stroke()
    }
    for(const [path,color] of paths){
      if(!path.length)continue
      ctx.strokeStyle=color
      for(const ghost of [true,false]){
        ctx.lineWidth=ghost?1:2;ctx.globalAlpha=ghost?.33:1
        ctx.beginPath()
        for(const pt of path){
          if(!ghost&&pt.t>now)break
          ctx.lineTo(x(pt.x),y(pt.y))
        }
        ctx.stroke()
      }
      const last=path.findLast(p=>p.t<=now)
      if(last&&(!path.done||now<=path.at(-1).t+.15)){
        box(x(last.x)-3,y(last.y)-3,6,6,color)
        if(path===q.flight)label(Math.round(last.z)+' m MSL',x(last.x)+10,y(last.y)+3,color)
      }
    }
    for(const e of q.events)if(e.label==='Flares released'&&e.t<=now){
      const p=q.flight.findLast(p=>p.t<=e.t)||q.flight[0]
      ctx.strokeStyle=colors.gold;ctx.beginPath();ctx.arc(x(p.x),y(p.y),6,0,Math.PI*2);ctx.stroke()
    }
    label('N ↑',14,20,colors.mint)
    label('YOU',14,h-11,friendly.hud);label('THREAT',58,h-11,colors.red)
    label('FLARES',122,h-11,colors.gold);label('STORES',188,h-11,colors.blue)
    const active=q.events.findLastIndex(e=>e.t<=now)
    log.forEach((button,i)=>button.classList.toggle('active',active===i))
    toggle.textContent=play?'Pause':now>=limit?'Replay':'Play'
    $('output').textContent=time(now)+' / '+time(limit)
    slider.value=now
  }
  return dt=>{
    if(play){now=Math.min(limit,now+dt);if(now===limit)play=false;dirty=true}
    if(dirty||canvas.width!==canvas.clientWidth||canvas.height!==canvas.clientHeight){draw();dirty=false}
  }
}
