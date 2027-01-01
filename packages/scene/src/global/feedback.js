import {altitude,ground,terrainHeight} from './elevation.js'
import {onRunway,clamp,deck,segment,coast,carrier} from './config.js'
import {eye,seatPosition} from './ballistics.js'
import {casualties} from './ragdoll.js'

// Presentation events are optional. No engine objects or match random numbers
// are used here. Positions are snapshots in map metres above sea level.
const push=(list,value,limit)=>{
  if(list.length>=limit)list.shift()
  list.push(value)
}
export const water=(x,y,z=Infinity)=>(z<1.5?!terrainHeight(x,y):!ground(x,y))&&!deck({x,y})&&coast({x,y})>78
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const sizes={tank:6.5,jeep:4,boat:4.8,aa:4,gunship:6,lift:6,jet:7}

// The damage volume is sampled at the target's centre. Start visible sparks
// on the near side of its hull, without changing where damage was evaluated.
function hullFace(start,point,v){
  const c=Math.cos(v.yaw),s=Math.sin(v.yaw)
  const dx=start.x-point.x,dy=start.y-point.y
  const across=Math.abs(dx*c-dy*s),along=Math.abs(dx*s+dy*c)
  const w=v.type==='tank'?2:v.type==='boat'?1.6:1.27
  const l=v.air?4.55:v.type==='tank'||v.type==='boat'?3.27:2.23
  const k=1/Math.max(1,across/w,along/l,Math.abs(start.z-point.z)/1.6)
  return {x:point.x+k*dx,y:point.y+k*dy,z:point.z+k*(start.z-point.z)}
}
function floorMark(point){
  const {x,y}=point
  const runway=onRunway(x,y)
  const height=deck(point)?Math.abs(y-carrier.y-carrier.runwayY)<carrier.runwayWidth/2?.072:.037:runway?.09:-.026
  return ground(x,y)+height
}

// Intersect visible box faces for bullet marks. Combat still uses the original
// round cover volumes. A miss at the corner produces chips but no floating decal.
function wallFace(origin,point,o){
  if(o.part){
    const dx=Math.abs(Math.abs(point.x-o.x)-o.w/2),dy=Math.abs(Math.abs(point.y-o.y)-o.l/2)
    const dz=Math.abs(Math.abs(point.z-o.z-o.h/2)-o.h/2)
    if(dz<=Math.min(dx,dy))return {...point,z:point.z+(point.z>o.z+o.h/2?.012:-.012),flat:true}
    return dx<dy?{...point,x:point.x+Math.sign(point.x-o.x)*.012,yaw:Math.PI/2}:
      {...point,y:point.y+Math.sign(point.y-o.y)*.012,yaw:0}
  }
  const dx=point.x-origin.x,dy=point.y-origin.y
  const w=.9*o.r,h=o.top-point.z
  let best=Infinity,face
  for(const axis of [0,1]){
    const d=axis?dy:dx
    if(!d)continue
    const sign=-Math.sign(d)
    const plane=(axis?o.y:o.x)+sign*w
    const f=(plane-(axis?origin.y:origin.x))/d
    if(f<0||f>best)continue
    const x=origin.x+dx*f,y=origin.y+dy*f
    if(Math.abs(axis?x-o.x:y-o.y)>w)continue
    const z=origin.z+(point.z-origin.z)*f
    if(z>o.top||z<o.top-o.h)continue
    const offset=o.r<3?.064:h>o.h-.81?.136:.022
    best=f;face={x:x+(axis?0:sign*offset),y:y+(axis?sign*offset:0),z,
      yaw:axis?0:Math.PI/2}
  }
  return face
}

export function feedback(){
  const events=[],sounds=[],wrecks=[],condition=new WeakMap()
  const marks={local:[],remote:[]}
  const pressure={time:-1,strength:0,bearing:0}
  const {bodies,fall,update}=casualties()
  let load
  function reload(a,cycle){
    const w=a.ammo[a.slot]
    load={end:cycle?w.ready:a.reload,slot:a.slot,duration:cycle||w.gun[7],cycle,index:0}
  }
  function sound(kind,p,time,own=false){
    if(sounds.length>=96&&kind!=='Cannon'&&kind!=='blast'){
      // Preserve delayed booms when rapid gunfire fills the queue.
      const i=sounds.findIndex(e=>e.kind!=='blast'&&e.kind!=='Cannon')
      if(i>=0)sounds.splice(i,1)
    }
    push(sounds,{kind,x:p.x,y:p.y,z:p.z,time,own},96)
  }
  function shot(a,name,time){
    const p={x:a.x,y:a.y,z:altitude(a)+1.5}
    sound(name,p,time,a.human)
    if(!a.v&&a.slot<2)push(events,{kind:'case',...p,yaw:a.yaw,time,end:time+.54,own:a.human},208)
    if(name==='Cannon')push(events,{...p,kind:'dust',time,r:3,end:time+.65},208)
  }
  function blast(p,r,time,secondary=false){
    const sea=p.z<1.5&&water(p.x,p.y,p.z)
    const size=clamp(r,2.5,12)
    push(events,{kind:'blast',x:p.x,y:p.y,z:p.z,r:size,time,end:time+(sea?2.3:4.4),sea,secondary},208)
    sound(sea?'splash':'blast',p,time)
  }
  function wreck(v,time,cause){
    condition.delete(v)
    if(cause==='abandoned')return
    const z=altitude(v),sea=water(v.x,v.y,z)
    const r=sizes[v.type]
    const o={type:v.type,x:v.x,y:v.y,z,yaw:v.yaw,r,time,sea,roll:v.roll||0}
    blast(o,r,time)
    if(v.air&&v.z>2){
      const fall=Math.min(5,Math.sqrt(v.z/10)),d=clamp(v.speed,-40,62)*fall*.59
      o.land=time+fall
      o.dx=Math.sin(v.yaw)*d;o.dy=Math.cos(v.yaw)*d
      o.floor=ground(o.x+o.dx,o.y+o.dy)
      o.sea=water(o.x+o.dx,o.y+o.dy)
    }
    o.end=v.targetDrone?time+5:(o.land||time)+(o.sea?4:19)
    if(!o.sea&&!v.targetDrone)o.cookoff=(o.land||time)+1.62+.13*(v.id%5||0)
    push(wrecks,o,10)
  }
  function impact(p,time,own){
    const e={...p,kind:'impact',time,own,end:time+(p.mark?6:.48)}
    push(events,e,208)
    sound(p.type,p,time)
    return e
  }
  function trace(s,hit,contact,surface){
    const {point,start,time,duration,player}=s
    if(!s.impact||contact.kind==='smoke')return
    if(hit&&!hit.seats&&!hit.v&&!hit.plate){
      const at=time+duration
      push(events,{...point,kind:'fabric',time:at,end:at+.19},208)
      return
    }
    if(!hit&&surface){
      const e=impact(surface(point,contact.o),time+duration,player)
      if(e.mark){
        // Leave the fast event queue after the chips settle. Bot fire
        // cannot evict the player's own marks during a crowded firefight.
        e.end=e.time+.48
        push(player?marks.local:marks.remote,e,player?24:72)
      }
      return
    }
    let type='soil',face=null
    if(hit||contact.kind==='metal')type='metal'
    else if(contact.o){
      type=contact.o.part?'stone':contact.o.site===undefined?'sand':contact.o.r<3?'metal':'stone'
      if(type!=='sand')face=wallFace(start,point,contact.o)
    }else if(water(point.x,point.y,point.z))type='water'
    else if(deck(point))type='metal'
    else if(coast(point)<4.7||onRunway(point.x,point.y,1))type='stone'
    else if(coast(point)>55)type='sand'
    const at=time+duration,p=face||(hit?.seats?hullFace(start,point,hit):point)
    const mark=!!face||(!hit&&!contact.o&&type!=='water'&&Math.abs(ground(p.x,p.y)-p.z)<.16)
    const z=mark&&!face?floorMark(p):p.z
    impact({...p,z,type,mark},at,player)
  }
  function advance(m){
    const t=m.t
    update(t,m.field?.slide?m.field:null)
    for(const v of m.vehicles||[]){
      const before=condition.get(v)??100
      if(before===v.hp)continue
      condition.set(v,v.hp)
      if(!v.hp||v.targetDrone)continue
      for(const threshold of [48,24])if(before>=threshold&&v.hp<threshold){
        const side=threshold===48?1:-1,c=Math.cos(v.yaw),s=Math.sin(v.yaw)
        const span=v.type==='tank'?2.04:1.33
        push(events,{kind:'panel',time:t,end:t+8,side,x:v.x+side*span*c-s,y:v.y-side*span*s-c,
          z:altitude(v)+1.5,yaw:v.yaw,vx:v.speed*s+side*c*3.1,vy:v.speed*c-side*s*3.1},208)
      }
    }
    for(let i=events.length-1;i>=0;i--)if(events[i].end<=t)events.splice(i,1)
    for(let i=wrecks.length-1;i>=0;i--){
      const w=wrecks[i]
      if(w.end<=t){wrecks.splice(i,1);continue}
      if(w.land&&t>=w.land&&!w.landed){
        w.landed=true
        blast({x:w.x+w.dx,y:w.y+w.dy,z:w.floor},w.r,t)
      }
      // Purely audiovisual. Never re-enter the damage or scoring loop.
      if(w.cookoff&&t>=w.cookoff){
        if(t-w.cookoff<.35)blast({x:w.x+(w.dx||0)+.57,y:w.y+(w.dy||0),z:(w.floor??w.z)+1.43},w.r*.62,t,true)
        w.cookoff=0
      }
    }
    const listener=m.me
    if(load){
      const end=load.cycle?listener.ammo[load.slot]?.ready:listener.reload
      if(end!==load.end||listener.slot!==load.slot||!listener.hp||load.cycle&&listener.v&&listener.seat<2)load=null
      else if(t>=load.end-load.duration*(1-[.215,.676,.807][load.index])){
        sound('reload',listener,t,true)
        if(++load.index===3)load=null
      }
    }
    const ear=seatPosition(listener)
    for(const s of m.traces||[]){
      if(s.player||s.passed)continue
      const f=segment(s.start,s.point,ear)
      if(f<=0||f>=1||t<s.time+f*s.duration)continue
      s.passed=true
      const x=s.start.x+(s.point.x-s.start.x)*f,y=s.start.y+(s.point.y-s.start.y)*f
      const z=s.start.z+(s.point.z-s.start.z)*f+s.drop*f*(1-f)
      const d=Math.hypot(ear.x-x,ear.y-y,eye(listener)-z)
      if(d>=4)continue
      sound('whizz',{x,y,z},t)
      // A transient peripheral cue only. Never change accuracy, camera
      // orientation, or the combat suppression timer for a near miss.
      if(d>=2.8||!listener.hp||s.source?.team===listener.team)continue
      const force=(1-d/2.8)*(s.heavy?1:.78)
      const residual=pressure.strength*clamp(1-(t-pressure.time)/.42,0,1)
      if(force>=residual*.55)pressure.bearing=Math.atan2(x-ear.x,y-ear.y)
      pressure.time=t;pressure.strength=Math.min(1,residual+force)
    }
  }
  function shake(p,t){
    let force=0
    for(const e of events){
      const age=t-e.time
      if(age<0||age>.59||e.kind!=='blast'&&e.kind!=='dust')continue
      const range=distance(p,e)
      force+=clamp(1-range/(e.r*9),0,1)*Math.exp(-age*6)*(e.kind==='dust'?.36:1)
    }
    return Math.min(1,force)
  }
  return {events,sounds,marks,wrecks,bodies,fall,pressure,shot,blast,wreck,impact,trace,advance,shake,reload,
    tool(a,time,name,own=true){sound(name,a,time,own)}}
}
