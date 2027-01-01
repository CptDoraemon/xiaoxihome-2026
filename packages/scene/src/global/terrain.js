import {landscapeAt} from './landscapes.js'
import {dist,segment,coast,deck} from './config.js'
import {altitude,ground,surface,terrainHeight} from './elevation.js'
import {ceilingAt,slideShell,support,throughShell} from './structures.js'

const empty=[]
export function floorBelow(p,level=altitude(p)){
  let z=surface(p)
  for(const o of landscapeAt(p.x)?.interiors??empty){
    if(Math.abs(o.x-p.x)>o.r+2||Math.abs(o.y-p.y)>o.r+1)continue
    const h=support(o,p,level)
    if(h<=level+.31)z=Math.max(z,h)
  }
  return z
}
// Endpoints are in world metres. Also used to stop visible tracer streaks
// at the first ridge, ship side, or piece of cover.
export function obstruction(a,b,from,to,smoke=[],drop=0,contact,range){
  const minX=Math.min(a.x,b.x)-8,maxX=Math.max(a.x,b.x)+8
  const minY=Math.min(a.y,b.y)-8,maxY=Math.max(a.y,b.y)+8
  const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy
  let end=1
  const height=t=>from+(to-from)*t-drop*t*t
  function test(o){
    const extra=o.margin??(o.hangar?7:0)
    if(o.x<minX-extra||o.x>maxX+extra||o.y<minY-extra||o.y>maxY+extra)return
    if(o.shell){
      if(Math.min(from,to-drop)<=o.shell.high)end=throughShell(o,a,dx,dy,from,to-from,drop,end,contact)
      return
    }
    const t=segment(a,b,o)
    if(height(t)>(o.top??o.z+o.h))return
    const x=a.x+dx*t-o.x,y=a.y+dy*t-o.y
    const inside=o.r*o.r-x*x-y*y
    if(inside>0){
      const first=Math.max(0,t-Math.sqrt(inside/(d2||1)))
      if(first<end){
        end=first
        if(contact){contact.kind=o.kind;contact.o=o}
      }
    }
  }
  if(range?.clip)end=range.clip(a,b,from,to,drop,contact)
  else{
    const zone=landscapeAt(a.x)
    if(zone?.clipSpans&&Math.min(from,to-drop)<(zone.spanHeight??Infinity))end=zone.clipSpans(a,b,from,to-from,drop,end,contact)
    for(const o of zone?.obstacles??empty)test(o)
  }
  for(const o of smoke)if(o.kind==='smoke')test(o)
  if(Math.min(from,to-drop)>30)return end
  const n=Math.ceil(Math.sqrt(d2)/3)
  // A falling round can meet the ground in the last partial 3 m interval.
  const last=drop&&contact?n:n-1
  for(let i=1;i<=last&&i/n<=end;i++){
    const t=i/n
    if(height(t)<=terrainHeight(a.x+dx*t,a.y+dy*t)){
      if(!contact)return t
      contact.o=contact.kind=null
      let lo=(i-1)/n,hi=t
      for(let j=0;j<9;j++){
        const mid=(lo+hi)*.5
        if(height(mid)<=terrainHeight(a.x+dx*mid,a.y+dy*mid))hi=mid
        else lo=mid
      }
      return hi
    }
  }
  return end
}
export function blocked(a,b,smoke=[],from=altitude(a)+1.4,to=altitude(b)+1.4,range){
  return obstruction(a,b,from,to,smoke,0,null,range)<1
}
export function slide(p,r,level=altitude(p)){
  const zone=landscapeAt(p.x)
  zone?.slide?.(p,r,level)
  for(const o of zone?.cover??empty){
    if(Math.abs(o.x-p.x)>o.r+r+1.5||Math.abs(o.y-p.y)>o.r+r||level>(o.shell?.high??o.top))continue
    if(o.shell){slideShell(o,p,r,level);continue}
    const d=dist(p,o)||.01
    if(d<o.r+r){
      p.x=o.x+(p.x-o.x)*(o.r+r)/d
      p.y=o.y+(p.y-o.y)*(o.r+r)/d
    }
  }
}
// Sweep the same body collider at foot and chest height. Only vault when
// the upper path and a full landing footprint on the far side are clear.
export function vaultPath(a,range){
  const sx=Math.sin(a.yaw),sy=Math.cos(a.yaw),base=altitude(a)
  let edge=0,clear=0,low=!!range?.support
  for(let i=1;i<=36;i++){
    const d=i*.16,x=a.x+d*sx,y=a.y+d*sy
    const floor=ground(x,y)
    if(Math.abs(floor-base)>.63)return
    const touches=h=>{
      const p={x,y,z:h}
      if(range)range.slide(p,.42,undefined,range.support?.08:undefined)
      else slide(p,.42,floor+h)
      return Math.hypot(x-p.x,y-p.y)>.0001
    }
    if(touches(0)){
      if(touches(1.8))return
      if(low&&touches(1.045))low=false
      edge||=d
      clear=0
    }else if(edge){
      if(++clear>=2){
        const path={x:a.x,y:a.y,dx:d*sx,dy:d*sy,time:0,duration:.39+d*.078}
        if(range?.support){
          // Stay low through a missing shutter. The upper probe is a point,
          // not another standing soldier on top of the sill.
          path.lift=low?1.05:1.85
          const h=base+path.lift+1.6
          if(range.clip(a,{x,y},h,h)<1)return
        }
        return path
      }
    }else if(d>1.12)return
  }
}
function vault(a,dt){
  const v=a.vault,u=Math.min(1,(v.time+=dt)/v.duration)
  const s=Math.max(0,Math.min(1,(u-.23)/.54))
  const h=Math.min(1,u/.24,(1-u)/.24)
  a.x=v.x+v.dx*s;a.y=v.y+v.dy*s
  a.vz=0;a.z=(v.lift??1.85)*h*h*(3-2*h)
  if(u===1)a.vault=null
}
export function walk(a,input,dt,range){
  const {f=0,r=0,jump,run}=input
  const x=a.x,y=a.y,start=surface(a)
  const previous=start+a.z
  const grounded=!a.z||!a.vz&&(!range&&Math.abs(floorBelow(a)-previous)<.01||
    range?.support&&Math.abs(range.support(x,y,previous)-previous)<.01)
  a.swim=!start&&!a.z&&!deck(a)&&coast(a)>78
  const takeoff=jump&&!a.jumpHeld&&grounded&&!a.vault
  // A held crouch belongs to the old stance until the player releases it.
  // Resolve this before vaulting, movement speed and eye height are evaluated.
  if(a.human&&takeoff){
    a.prone=false
    a.ignoreCrouch=!!input.crouch
  }
  if(!input.crouch)a.ignoreCrouch=false
  const crouch=a.low=!!input.crouch&&!a.ignoreCrouch
  if(a.human){
    const stand=!a.swim&&!a.prone&&!crouch
    if(takeoff&&stand&&f>.5&&!a.reload)a.vault=vaultPath(a,range)
    if(a.vault){
      a.jumpHeld=!!jump;a.lean=0;a.burst=false
      return vault(a,dt)
    }
    const charge=a.stamina??1
    a.burst=!!(stand&&grounded&&input.burst&&f>.5&&!input.fire&&!input.zoom&&!a.reload&&charge>(a.burst?0:.35))
    a.stamina=Math.max(0,Math.min(1,charge+dt*(a.burst?-.56:.19)))
    const tilt=!a.burst&&!a.swim&&!a.prone&&grounded?input.lean||0:0
    a.lean=(a.lean||0)+(tilt-(a.lean||0))*(1-Math.exp(-dt*17))
    if(Math.abs(a.lean)<.001)a.lean=0
  }
  const speed=a.swim?3:a.prone?1.7:crouch?3:a.burst?10.4:run?8:5
  const d=speed*dt/Math.max(1,Math.hypot(f,r))
  a.x+=d*(f*Math.sin(a.yaw)+r*Math.cos(a.yaw))
  a.y+=d*(f*Math.cos(a.yaw)-r*Math.sin(a.yaw))
  const change=start-surface(a)
  if(change<-.65-a.z){a.x=x;a.y=y}
  // Keep a roughly 1.15 m step-over height with a shorter, firmer landing.
  // Flight, projectiles and parachutes have separate vertical motion.
  if(takeoff)a.vz=7.3
  a.jumpHeld=!!jump
  a.vz-=22*dt
  const offset=change>=-a.z-.65&&(a.z||change>.65)?change:0
  a.z=Math.max(0,a.z+offset+a.vz*dt)
  if(!a.z)a.vz=0
  if(range){
    range.slide(a,.42)
    if(range.support){
      // z stays terrain-relative for aiming, bodies and camera playback.
      // Snap short descents too, so descending a flight is not free fall.
      const ground=surface(a),level=range.support(a.x,a.y,previous)
      if(a.vz<=0&&(ground+a.z<=level||grounded&&previous-level<.34)){
        a.z=level-ground;a.vz=0
      }
      if(a.vz>0){
        const limit=range.headroom(a.x,a.y,previous)-ground-1.78
        if(a.z>limit){a.z=Math.max(0,limit);a.vz=0}
      }
    }
  }else{
    slide(a,.42,previous)
    const floor=surface(a),level=floorBelow(a,previous)
    if(level>floor&&a.vz<=0&&(floor+a.z<=level||grounded&&previous-level<.33)){
      a.z=level-floor;a.vz=0
    }
    if(a.vz>0)for(const o of landscapeAt(a.x)?.interiors??empty){
      const ceiling=ceilingAt(o,a,previous)-1.8-floor
      if(a.z>ceiling){a.z=Math.max(0,ceiling);a.vz=0}
    }
  }
  if(a.lean){
    const head={x:a.x+.64*a.lean*Math.cos(a.yaw),y:a.y-.64*a.lean*Math.sin(a.yaw)}
    const level=altitude(a)+(crouch?.93:1.5)
    if(blocked(a,head,[],level,level,range))a.lean=0
  }
}
