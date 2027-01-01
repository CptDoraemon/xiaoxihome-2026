import {cabin} from './carrier-cabin.js'
import {landscapeAt} from './landscapes.js'
import {airport,bridges,clearOfWorks,points,road,dist,segment,bearing,coast,deck} from './config.js'
import {altitude,ground,surface,terrainHeight} from './elevation.js'
import {clipSpans,railSlide} from './crossings.js'
import {buildShell,ceilingAt,slideShell,support,throughShell} from './structures.js'
// The simulation and the renderer use the same footprints.
export const cover=[]
for(let i=1;i<road.length;i++){
  const a=road[i-1],b=road[i],n=Math.ceil(dist(a,b)/34),yaw=bearing(a,b)
  for(let j=1;j<n;j++){
    const off=10*(j%2?1:-1)
    const x=a.x+(b.x-a.x)*j/n+off*Math.cos(yaw),y=a.y+(b.y-a.y)*j/n-off*Math.sin(yaw)
    if(clearOfWorks(x,y,3))cover.push({x,y,r:1.7,h:1.3})
  }
}
for(const p of points)for(let j=0;j<8;j++){
  const t=j*Math.PI/4+.34,d=j%2?36:18
  const x=p.x+Math.sin(t)*d,y=p.y+Math.cos(t)*d
  if(coast({x,y})<7||p.i===2&&y<p.y||p.i===3)continue
  cover.push({x,y,r:j%2?5:2,h:j%2?[5,7,9,8,4,3][p.i]:1.6,site:p.i})
}
for(const x of [61,137])cover.push({x,y:-365,r:5,h:5,site:2})
cover.push({x:30,y:-297,r:15,h:9,site:2,hangar:true,warehouse:true})
cover.push({...airport.at(-36,54),r:5,h:6,site:3})
cover.push({...airport.at(-32,171),r:15,h:9,site:3,hangar:true})
cover.push({...airport.at(-25,110),r:4.4,h:26,tower:true,kind:'metal'})
for(const s of [201,209,217])cover.push({...airport.at(-28,s),r:2.95,h:4.8,site:3,fuel:true,kind:'metal'})
for(const [i,b] of bridges.entries())for(const end of [-1,1])for(const side of [-1,1]){
  const cargo=i===1
  cover.push({...b.at(side*13,end*(b.half+16)),r:cargo?2.9:1.7,h:cargo?2.6:1.3,cargo,yaw:b.yaw})
}
cover.push({x:78,y:-225,r:2.1,h:12,crane:true,kind:'metal'})
for(const [x,y] of [[68,-226],[88,-222],[113,-227],[69,-291],[124,-287],[157,-327],[177,-371],[25,-352],[92,-374]])
  cover.push({x,y,r:2.9,h:2.6,cargo:true,yaw:Math.PI/2})
export const buildings=cover.filter(o=>o.r>=5)
for(const o of cover){
  o.top=surface(o)+o.h
  if(o.r>=5){
    o.landmark=buildings.find(b=>b.site===o.site)===o
    o.shell=buildShell(o)
  }
}
export const interiors=[...buildings,cabin]
export function floorBelow(p,level=altitude(p)){
  let z=surface(p)
  if(landscapeAt(p.x))return z
  for(const o of interiors){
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
    const extra=o===cabin?12:o.hangar?7:0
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
    if(Math.min(from,to-drop)<9.2)end=clipSpans(a,b,from,to-from,drop,end,contact)
    for(const o of cover)test(o)
    test(cabin)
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
  railSlide(p,r,level)
  if(Math.abs(cabin.x-p.x)<19+r&&Math.abs(cabin.y-p.y)<6+r)slideShell(cabin,p,r,level)
  for(const o of cover){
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
  let edge=0,clear=0
  for(let i=1;i<=36;i++){
    const d=i*.16,x=a.x+d*sx,y=a.y+d*sy
    const floor=ground(x,y)
    if(Math.abs(floor-base)>.63)return
    const touches=h=>{
      const p={x,y,z:h}
      if(range)range.slide(p,.42)
      else slide(p,.42,floor+h)
      return Math.hypot(x-p.x,y-p.y)>.0001
    }
    if(touches(0)){
      if(touches(1.8))return
      edge||=d
      clear=0
    }else if(edge){
      if(++clear>=2)return {x:a.x,y:a.y,dx:d*sx,dy:d*sy,time:0,duration:.39+d*.078}
    }else if(d>1.12)return
  }
}
function vault(a,dt){
  const v=a.vault,u=Math.min(1,(v.time+=dt)/v.duration)
  const s=Math.max(0,Math.min(1,(u-.23)/.54))
  const h=Math.min(1,u/.24,(1-u)/.24)
  a.x=v.x+v.dx*s;a.y=v.y+v.dy*s
  a.vz=0;a.z=1.85*h*h*(3-2*h)
  if(u===1)a.vault=null
}
export function walk(a,input,dt,range){
  const {f=0,r=0,jump,run}=input
  const x=a.x,y=a.y,start=surface(a)
  const previous=start+a.z
  const grounded=!a.z||(!range&&!a.vz&&Math.abs(floorBelow(a)-previous)<.01)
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
  if(range)range.slide(a,.42)
  else{
    slide(a,.42,previous)
    const floor=surface(a),level=floorBelow(a,previous)
    if(level>floor&&a.vz<=0&&(floor+a.z<=level||grounded&&previous-level<.33)){
      a.z=level-floor;a.vz=0
    }
    if(a.vz>0)for(const o of interiors){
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
