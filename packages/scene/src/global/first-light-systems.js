import {clamp} from './config.js'
import {acousticPath} from './acoustics.js'

const ramp=(x,a,b)=>clamp((x-a)/(b-a),0,1)
const elapsed=(m,i)=>m.flags[i].owner===0?m.t-(m.flags[i].securedAt??m.t-30): -Infinity
export const endSeconds=6

// All damage, breaker delays and deluge state come from the replayable
// capture clock and panel timestamps. No timers live in the renderer.
export function shipState(m){
  const deck=elapsed(m,0),bridge=elapsed(m,1),hangar=elapsed(m,2)
  const end=m.winner===0?m.finale??0:0
  const mid=m.flags[1].x
  let deckPad,inboard=-Infinity,outboard=-Infinity,port=-Infinity,starboard=-Infinity
  for(const o of m.field?.panels??[]){
    if(o.deck==='flight')deckPad=o
    if(!o.gone)continue
    if(o.y<0&&(o.kind==='glass'||o.kind==='lamp')){
      if(o.x<mid)inboard=Math.max(inboard,o.brokenAt)
      else outboard=Math.max(outboard,o.brokenAt)
    }
    if(o.kind!=='fuel'||o.y>77)continue
    if(o.x<m.flags[0].x)port=Math.max(port,o.brokenAt)
    else starboard=Math.max(starboard,o.brokenAt)
  }
  const spray=(hangar>=0&&hangar<23)||m.t-Math.max(port,starboard)<14
  function power(x,y){
    if(end>0&&end>clamp((140-y)/315,0,.71))return 0
    if(y<-40)return 1
    if(y<22){
      if(bridge>=0)return .22
      const normal=deck>=0?.68:1
      // The chart table remains on its own feed until both devices blow.
      if(y>=-12||Math.abs(x-mid)<1)return normal
      if(m.flags[1].targets?.[x<mid?0:1]?.destroyed)return .22
      const age=m.t-(x<mid?inboard:outboard)
      if(age>=0&&age<3.2){
        // One dip, battery takeover, then a smooth return to mains.
        return .13+.29*ramp(age,.28,.65)+(normal-.42)*ramp(age,2.45,3.2)
      }
      return normal
    }
    if(y>77)return hangar>=0?.48:1
    if(m.t-(x<m.flags[0].x?port:starboard)<11)return .09
    if(bridge<0)return 1
    if(bridge<2.4)return .07
    return x<m.flags[0].x?.22:.76
  }
  return {deck,bridge,hangar,spray,power,end,deckPad}
}

export function shipAcoustics(m,X){
  const field=m.field
  const trace=acousticPath(field,{floor:field.floor,thinCover:c=>['glass','shield','lamp'].includes(c.kind)})
  function enclosure(a){
    if(a.z>=15.8&&a.x<X+13&&a.y>=-62&&a.y<22)return 0
    if(a.y>=22&&a.z>=15.8)return 0
    if(a.z>33)return 0
    return ramp(a.y,-57,-54)
  }
  field.filterEffects=true
  field.transmission=(a,b,step)=>{
    const path=trace(a,b,step)
    const walls=Math.abs(enclosure(a)-enclosure(b))
    const throughGlass=walls&&field.panels.some(p=>p.kind==='glass'&&p.gone&&
      Math.hypot(a.x-p.x,a.y-p.y,a.z-28)<6)
    const sealed=walls*(throughGlass?.23:1)
    return {gain:path.gain*(1-.56*sealed),cutoff:Math.min(path.cutoff,12000-10600*sealed)}
  }
  field.enginePath=(a,v)=>{
    const inside=enclosure(a)
    return {gain:(v.automatic?.94:1.12)*(1-.87*inside),cutoff:9500-8650*inside}
  }
  field.roomMix=a=>{
    const inside=enclosure(a),hangar=ramp(a.y,9,26)*(1-ramp(a.y,74,91))
    return {early:inside*(.48+.43*hangar),tail:inside*(.19+hangar*.47+.17*ramp(a.y,83,98))}
  }
  field.ambience=(a,state=m)=>{
    const {power,spray,end,deck,bridge}=shipState(state)
    const cabin=enclosure(a),outside=1-cabin
    const machinery=ramp(a.y,74,104)*cabin
    const hangar=ramp(a.y,9,26)*(1-ramp(a.y,74,90))*cabin
    let leak=0
    const panels=state.field?.panels??field.panels
    for(const p of panels)if(p.kind==='glass'&&p.gone)
      leak=Math.max(leak,1-Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z)/7)
    const at=(kind,gain,cutoff,pitch=1)=>({...a,kind,gain,cutoff,pitch,radius:1})
    const sources=[
      at('lift',state.winner===1&&state.finale!=null?.26*(1-state.finale*.8):0,3600,1.03),
      at('wind',.24*outside+.19*leak,1100+5400*Math.max(outside,leak)),
      at('surf',.21*outside+.074*leak,800+3700*outside),
      at('vent',cabin*(.095+.12*power(a.x,a.y)),3600,.96+.1*hangar),
      at('turbine',(.024+.065*cabin+.32*machinery)*(1-end),350+1300*machinery,1-.72*end),
      at('spray',spray?.21*hangar:0,7900),
      at('klaxon',deck>=0&&deck<6.2?.24:bridge>=0&&bridge<3?.15:0,3500)
    ]
    // Each live charge drives its own nearby ship alarm. Replays carry
    // the target clocks, even when there is no live Rush controller.
    const active=state.flags.find(p=>p.owner!==0)
    for(const q of active?.targets??[]){
      if(q.destroyed||q.armedAt==null)continue
      const urgent=1-ramp(q.detonate-state.t,0,6)
      sources.push({x:q.x,y:q.y,z:q.z+1,id:q.id,kind:'klaxon',radius:24,
        gain:.105+.065*urgent,pitch:1.13+.32*urgent,cutoff:3500})
    }
    for(const o of panels){
      if(o.kind==='platform'&&o.motion)sources.push({id:o,x:o.x,y:o.y,z:o.top,kind:'hydraulic',
        radius:37,gain:.38,pitch:o.motion>0?1.08:.89})
      if(!o.gone)continue
      const age=state.t-o.brokenAt
      if(o.kind==='valve'&&age<14)sources.push({...o,id:o,kind:'steam',radius:28,gain:.38*(1-ramp(age,10,14))})
      if(o.kind==='fuel'&&age<(o.y>77?14:5))sources.push({...o,id:o,kind:'fire',radius:32,gain:.4})
    }
    return sources
  }
  field.prepareSounds=['surf','wind','vent','turbine','steam','spray','hydraulic','liftUp','liftDown','fire','klaxon',
    // The first SAM volley triggers both escorts before the ropes drop.
    // Generate the 1.09 s decoy burst here, before its propagation delay expires.
    'bulkhead','breaker','shutdown','lift','gunship','flares','grate','stair',
    'grateDown','grateUp','stairDown','stairUp','magOut','magIn','boltShut','Suppressed M9','Suppressed QSZ-92',
    // Impacts beyond a broken bridge window can reach the sea. Generating
    // the long splash waveform on its first audible frame stalls the HUD.
    'swipe','glass','snap','blast','splash','water','sand','brassSoil','ring','whizz','support','sniper','rifle','smg','heavy','launch','metal','stone','brassMetal']
  field.captured=p=>{
    p.securedAt=m.t
    const own=kind=>m.fx?.tool?.(m.me,m.t,kind,true)
    own(p.i===3?'shutdown':'breaker')
    if(p.i<3)m.fx?.tool?.({x:X+(p.i<2?24:0),y:p.max,z:p.floor+2},m.t,'bulkhead',false)
  }
  field.captureNotice=(p,next)=>({
    source:'SHIP PA',text:['Deck breached. SAM offline.','Return downstairs. Deck lift online.',
      'Fire suppression active.'][p.i]+' '+(m.team?'Fall back to ':'Advance to ')+next.name+'.'
  })
  field.finale={duration:endSeconds,audio:true,camera:u=>{
    const k=u*u*(3-2*u)
    if(m.winner===0&&u<.34)return {x:X+2,y:97-6*u,z:5+u*4,yaw:-.08,pitch:.02,roll:0,fov:64}
    const v=m.winner===0?clamp((u-.34)/.66,0,1):k
    return {x:X+160+v*88,y:-204+v*34,z:65+v*71,yaw:-.66-v*.35,pitch:-.2-v*.25,roll:0,fov:52}
  }}
}
