import {clamp} from './config.js'
import {ground,altitude} from './elevation.js'

export const flareCooldown=10,protection=2
export function dispense(v,t,fx){
  if(!v.air||!v.hp||!v.flares||t<v.flare)return false
  v.flares--;v.flare=t+flareCooldown
  const jet=v.type==='jet',s=Math.sin(v.yaw),c=Math.cos(v.yaw)
  const speed=jet?v.speed*Math.cos(v.pitch):v.speed,strafe=v.strafe||0
  const e=v.decoy={x:v.x,y:v.y,z:altitude(v)+(jet?1.22:1.41),s,c,roll:v.roll||0,jet,t,broken:0,
    vx:s*speed+c*strafe,vy:c*speed-s*strafe,vz:v.climb||0}
  fx?.tool(e,t,'flares',!!v.seats[0]?.human)
  return true
}
export function intercepted(v,t){
  if(!v.flare||t>=v.flare-flareCooldown+protection)return false
  if(v.decoy){v.decoy.broken++;v.decoy.confirm=t+.85}
  v.threat=0
  return true
}

// A salvo is a single immutable flight pose plus a counter. Approximate
// drag analytically, so off-screen flares need no per-frame simulation.
export function flarePoint(e,side,i,time,out={}){
  const delay=i*.115,u=Math.max(0,time-delay)
  const lateral=side*(1.32+(15+i*4.5)*(1-Math.exp(-u*1.87)))
  const bank=e.roll*(e.jet?1:.7)
  const right=lateral*Math.cos(bank)
  const back=(e.jet?4.25:2.2)+(4.5+i*2)*(1-Math.exp(-u*2.6))
  const coast=delay+(1-Math.exp(-u*1.38))/1.38
  out.x=e.x+e.vx*coast+e.c*right-e.s*back
  out.y=e.y+e.vy*coast-e.s*right-e.c*back
  out.z=e.z+e.vz*coast-lateral*Math.sin(bank)+(i*3.55-6.6)*(1-Math.exp(-u*2.6))-u*u*4.6
  return out
}
export function drawFlares(p,v,now,camera,reduced,low){
  const e=v.decoy
  if(!e)return
  const age=now-e.t
  if(age<0||age>3.32)return
  const d=Math.hypot(e.x-camera.x,e.y+camera.z,e.z-camera.y)
  if(d>840)return
  const close=d<235&&!low&&!reduced
  for(const side of [-1,1])for(let i=0;i<(reduced?2:4);i++){
    const u=age-i*.115
    if(u<0)continue
    const at=flarePoint(e,side,i,age)
    const burn=clamp((2.02-u)*2.7,0,1)
    if(burn&&at.z>ground(at.x,at.y)){
      const size=(reduced?.62:1+.085*Math.sin(38*u+i))*burn*(1+Math.min(d,360)*.003)
      p.puff(at.x,at.y,at.z,4.3*size,6+.93*burn,4.3*size,0xff701d)
      p.glow(at.x,at.y,at.z,.92*size,.92*size,.92*size,0xffd785)
      if(close){
        const b=flarePoint(e,side,i,age-.085)
        const x=at.x-b.x,y=at.y-b.y,z=at.z-b.z
        const length=Math.hypot(x,y,z)
        if(length>.02)p.streak(at.x-x*.5,at.y-y*.5,at.z-z*.5,.086*size,length,.086*size,0xfff0a6,Math.atan2(x,y),Math.atan2(z,Math.hypot(x,y)))
        for(let j=1;j<=3;j++){
          const q=j*.033+(u%.031),tip=flarePoint(e,side,i,age-q)
          p.glow(tip.x+q*4*Math.sin(i+j),tip.y+q*3*Math.cos(j+side),tip.z-q*q*26,.15,.14,.16,0xffad40)
        }
      }
    }
    const samples=close?6:d<380?3:2
    for(let j=0;j<samples;j++){
      const life=(j+.5)*1.24/samples
      if(life>u||u-life>1.97)continue
      const w=flarePoint(e,side,i,age-life)
      if(w.z<ground(w.x,w.y))continue
      const r=.56+2.63*life+Math.min(d,250)*.002
      p.puff(w.x+.85*life,w.y,w.z+life*.83,r,.23*(1-life/1.25),r,life<.14?0xffd594:0xdfe4e0)
    }
  }
}

export function flarePanel(c,v,t,w,h,third,reduced,key){
  const e=v.decoy,age=e?t-e.t:Infinity,active=age<protection&&age>=0
  const wait=Math.max(0,v.flare-t)
  const msg=active?(e.broken?'MISSILE DEFEATED ×'+e.broken:'FLARES OUT')+'   '+(protection-age).toFixed(1)+'s':
    e?.confirm>t?'MISSILE DEFEATED ×'+e.broken:
    !v.flares?'FLARES EMPTY':wait?'FLARES  '+v.flares+'   /   '+wait.toFixed(1)+'s':key('KeyX')+'  FLARES  ×'+v.flares
  const x=w/2,y=Math.min(h*.295,143)
  c.save()
  if(!third&&!reduced&&age>=0&&age<.86){
    // The dispensers are behind the pilot. Show reflected light at the
    // canopy edges, never a second set of projectiles ahead of the nose.
    for(const side of [0,w]){
      const light=c.createRadialGradient(side,h*.65,0,side,h*.65,w*.31)
      light.addColorStop(0,'#ffb04b');light.addColorStop(1,'#ff762000')
      c.globalAlpha=.41*(1-age/.86)
      c.fillStyle=light;c.fillRect(0,0,w,h)
    }
    c.globalAlpha=1
  }
  if(active||wait||!v.flares){
    const tint=active&&e.broken||e?.confirm>t?'#84ffd4':'#ffd27b'
    c.fillStyle='#051a26d9';c.fillRect(x-99,y-13,198,26)
    c.fillStyle=tint;c.font='bold 12px monospace';c.textAlign='center';c.textBaseline='middle'
    c.fillText(msg,x,y)
    c.fillRect(x-99,y+11,198*(active?1-age/protection:1-wait/flareCooldown),2)
  }
  c.restore()
}
