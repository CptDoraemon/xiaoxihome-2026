import {projection} from './tactical-map.js'

// Store changes, not frame samples. Each entry can reconstruct the map on
// its own, even if a bridge has been repaired or the tunnel resealed since.
export function rushHistory(m,{capture,restore,paint}){
  const f=m.field,events=[]
  function log(label,point,kind='action'){
    const index=m.rush.index
    events.push({label,kind,index,x:point.x,y:point.y,t:m.t,tickets:m.tickets[0],
      owned:m.flags.map(p=>p.owner),map:capture(f),targets:m.flags[index].targets.map(q=>
        q.destroyed?'destroyed':q.armedAt!=null?'armed':'live')})
  }
  function snapshot(e){
    return {t:e.t,team:m.team,rush:{index:e.index},
      flags:m.flags.map(({id,name,x,y,w,d,i,min,max,targets})=>({id,name,x,y,w,d,i,min,max,owner:e.owned[i],
        targets:targets.map(({x,y,id})=>({x,y,id}))})),
      field:restore(f,e.map)}
  }
  function draw(c,e,w,h){
    const state=snapshot(e),view=projection(state,w,h,false)
    paint(c,state,w,h,view)
    const {x,y}=view
    c.save()
    c.lineJoin='round';c.lineCap='round'
    c.beginPath()
    for(const p of state.flags.slice(0,e.index+1))c.lineTo(x(p.x),y(p.y))
    c.strokeStyle='#112730';c.lineWidth=6;c.stroke()
    c.strokeStyle='#8ce9d6';c.lineWidth=3;c.stroke()
    const active=state.flags[e.index]
    for(const [i,q] of active.targets.entries()){
      const color={live:'#ffdf86',destroyed:'#31434d',armed:'#ff6636'}[e.targets[i]]
      c.fillStyle=color;c.strokeStyle='#102836';c.lineWidth=1.5
      c.beginPath();c.arc(x(q.x),y(q.y),4,0,Math.PI*2);c.fill();c.stroke()
    }
    c.beginPath();c.arc(x(e.x),y(e.y),10,0,Math.PI*2)
    c.strokeStyle='#0c202b';c.lineWidth=4;c.stroke()
    c.strokeStyle=e.kind==='counter'?'#ffab89':'#fff3be';c.lineWidth=2;c.stroke()
    c.restore()
  }
  log('Assault begins',m.flags[0],'start')
  return {log,events,snapshot,draw,show:showHistory}
}

function clock(t){
  return Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
}

// A contested device can change hands dozens of times. Leave enough time
// to read each highlight and keep every event accessible on the scrubber.
export function highlights(events){
  if(events.length<=12)return events.map((_,i)=>i)
  const keep=new Set([0,events.length-1])
  for(const [i,e] of events.entries())if(e.kind==='capture')keep.add(i)
  for(const kind of ['counter','bridge','breach','repair','charge']){
    const i=events.findLastIndex(e=>e.kind===kind)
    if(i>=0)keep.add(i)
  }
  for(const [i,e] of events.entries()){
    if(keep.size>=12)break
    if(e.kind==='charge'&&e.targets.includes('destroyed'))keep.add(i)
  }
  return [...keep].sort((a,b)=>a-b)
}

// One discrete update per event. No timers or listeners on the document.
function showHistory(root,m,reduced,interact){
  const {events,draw}=m.field.history
  const section=document.createElement('section')
  section.className='rush-history'
  section.innerHTML=`<canvas width="620" height="500" aria-label="Sector progression"></canvas>
    <div><small>SECTOR HISTORY</small><div class="history-stops"></div>
    <strong></strong><output></output>
    <div class="history-bar"><button aria-label="Previous event">‹</button>
    <input type="range" min="0" step="1" aria-label="Battle events">
    <button aria-label="Next event">›</button></div></div>`
  root.append(section)
  const c=section.querySelector('canvas').getContext('2d')
  c.scale(2,2)
  const slider=section.querySelector('input'),[back,next]=section.querySelectorAll('button')
  const stops=section.querySelector('.history-stops'),buttons=[]
  const title=section.querySelector('strong'),time=section.querySelector('output')
  const end=events.length-1,frames=highlights(events)
  slider.max=end
  let index=-1,manual=false
  for(const p of m.flags){
    const button=document.createElement('button'),at=events.findIndex(e=>e.index===p.i)
    button.textContent=p.id
    button.title=p.name;button.disabled=at<0
    button.onclick=()=>select(at)
    buttons.push(button);stops.append(button)
  }
  function select(i,auto=false){
    if(!auto){manual=true;interact()}
    if(i===index||i<0||i>end)return
    index=i
    const e=events[i]
    back.disabled=!i;next.disabled=i===end;slider.value=i
    const name=m.flags[e.index].name
    title.textContent=e.label
    time.textContent=clock(e.t)+'  ·  '+name+'  ·  '+e.tickets+' ATK'
    slider.setAttribute('aria-valuetext',time.textContent+' '+e.label)
    buttons.forEach((b,j)=>{b.dataset.state=j===e.index?'current':e.owned[j]===0?'taken':''})
    draw(c,e,310,250)
  }
  slider.oninput=()=>select(+slider.value)
  back.onclick=()=>select(index-1);next.onclick=()=>select(index+1)
  select(reduced?end:0,true)
  return elapsed=>{
    if(!manual&&!reduced)select(frames[Math.min(frames.length-1,Math.floor(elapsed/1.25))],true)
  }
}
