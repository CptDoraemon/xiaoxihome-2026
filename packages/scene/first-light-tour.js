// Developer soundstage. Cues exercise the same destruction, sector clocks,
// weapon reports and spatial mixer as live play, without moving the front line.
import {feedback} from './src/global/feedback.js'
import {soundscape} from './src/global/soundscape.js'
import {create,step} from './src/global/first-light.js'

export function soundTour(nav,render,cancel){
  const button=document.createElement('button')
  button.textContent='Sound tour'
  nav.prepend(button)
  let audio,raf
  function stop(){
    cancelAnimationFrame(raf)
    audio?.silence()
    button.textContent='Sound tour'
    button.removeAttribute('aria-pressed')
  }
  button.onclick=()=>{
    if(button.hasAttribute('aria-pressed')){stop();return}
    cancel()
    history.replaceState(null,'','#Sound')
    const advance=tourClock()
    audio??=soundscape(new AudioContext())
    audio.resume()
    audio.prepare(advance(0).m.field.prepareSounds)
    button.setAttribute('aria-pressed','true')
    const stages=['Deck','Bridge','Hangar','Engines','Shutdown']
    const start=performance.now()
    function run(now){
      const t=(now-start)/1000
      const {m,cam,i}=advance(t)
      button.textContent='Stop · '+stages[i]
      audio.tick(m,cam)
      render(i===4?{...m,t:18}:m,cam)
      if(t<24)raf=requestAnimationFrame(run)
      else stop()
    }
    run(start)
  }
  nav.addEventListener('click',e=>{if(e.target!==button)stop()},true)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  return button
}

// Controlled drill after the insertion. Only the actors and their inputs are
// staged. The real controller owns both clocks, the doors and SAM shutdown.
export function deckDrill(m){
  const [left,right]=m.flags[0].targets
  const mate=m.units[4],guard=m.units[32]
  m.t=m.rush.until
  m.field.insert()
  for(const a of m.units)Object.assign(a,{hp:0,dead:Infinity,think:Infinity,input:{}})
  for(const v of m.field.escorts){v.hp=0;v.ready=Infinity}
  const place=(a,q,side)=>Object.assign(a,{x:q.x+side*1.47,y:q.y,z:0,vz:0,yaw:-side*Math.PI/2,
    pitch:-.35,hp:100,dead:0,input:{crouch:true}})
  place(m.me,left,-1)
  place(mate,right,1)
  place(guard,left,1)
  let frame=0
  return t=>{
    while(frame<Math.floor(t*60)){
      const s=frame++/60
      guard.input.use=s>=3.5&&s<7.6
      mate.input.use=s<3.25
      step(m,1/60,{use:s<3.25||s>=8&&s<11.25,crouch:true})
    }
    const ease=(start,seconds)=>{
      const u=Math.max(0,Math.min(1,(t-start)/seconds))
      return u*u*(3-2*u)
    }
    const shift=ease(12,10)-ease(29,4),gate=ease(35.3,2.7)
    const x=left.x+(right.x-left.x)*shift,y=left.y+(right.y-left.y)*shift
    const arc=Math.sin(Math.PI*shift)
    return {x:x+(m.field.view.x+24-x)*gate,y:y-5-5*arc+21*gate,z:19.8+10*arc+1.8*gate,
      yaw:0,pitch:-.54-.29*arc+.4*gate,roll:0,fov:58}
  }
}

// Developer-only snapshots. These views do not run combat or award tickets.
export function previewSector(m,count){
  m.rush.index=Math.min(count,m.flags.length-1)
  m.rush.secured=count
  m.field.objectives=count===m.flags.length?[]:[m.flags[count]]
  for(const team of m.orders)for(const squad of team)squad.p=m.flags[m.rush.index]
  m.flags.forEach((p,i)=>{
    p.owner=i<count?0:1
    for(const q of p.targets)Object.assign(q,{destroyed:i<count,owner:p.owner,
      armedAt:null,detonate:null,operator:null,elapsed:0})
  })
  m.field.syncHatches(m.flags)
}

export function tourClock(){
  const m=create({random:()=>.45}),{field,me}=m,X=field.view.x
  m.fx=feedback();m.traces=[]
  const cameras=[[-7,-146,19,-.08,.06],[16,-36,27.7,-.52,-.03],[-7,29,11,-.48,-.07],[0,96,5,.76,.01]]
  let cam,index=-1,frame=0,done=0
  const cues=[
    [1.8,()=>shot(1)],[2.1,()=>shot(1)],[5.7,()=>shot(-1)],[6.6,()=>breakPart('glass',p=>p.x<X+20&&p.y===-33)],
    [8.7,()=>shot(1)],[10.2,()=>breakPart('fuel',p=>p.x<X&&p.y<50)],
    [14,()=>shot(-1)],[15.1,()=>breakPart('valve',p=>p.x>X&&p.y===101)]
  ]
  for(const t of [4.6,4.98,5.36,9.35,9.7,13.36,13.72,16.8,17.18])cues.push([t,()=>field.footstep(m,me)])
  cues.sort((a,b)=>a[0]-b[0])
  function shot(side){m.fx.tool({x:cam.x+side*3,y:cam.y+3,z:cam.z},m.t,'M4A1',false)}
  function breakPart(kind,select){
    const target=field.panels.find(o=>o.kind===kind&&select(o))
    for(let i=0;i<3&&!target.gone;i++)field.hit(target,false,target,me,me)
  }
  return t=>{
    const i=t<4?0:t<8?1:t<13?2:t<18?3:4
    if(i===0){
      while(frame<Math.floor(t*60)){step(m,1/60);frame++}
    }else{
      if(!index){
        for(const v of m.vehicles)v.hp=0
        for(const a of m.units)if(a!==me)Object.assign(a,{hp:0,dead:100})
        m.shots.length=m.items.length=m.traces.length=0
        m.fx=feedback()
      }
      m.t=t
    }
    if(i<4){
      const [x,y,z,yaw,pitch]=cameras[i]
      cam={x:X+x,y:y+(t-[0,4,8,13][i])*.42,z,yaw,pitch,roll:0,fov:68}
      if(i)Object.assign(me,{x:cam.x,y:cam.y,z:0,yaw,v:null})
    }else{
      m.winner=0
      m.finale=Math.min(1,(t-18)/field.finale.duration)
      cam=field.finale.camera(m.finale)
    }
    if(index!==i){
      index=i
      if(i){
        const flag=m.flags[i-1]
        previewSector(m,i)
        field.captured(flag)
      }
    }
    while(done<cues.length&&t>=cues[done][0])cues[done++][1]()
    return {m,cam,i}
  }
}
