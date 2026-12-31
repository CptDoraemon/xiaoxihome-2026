import {clamp} from './config.js'
import {guns} from './vehicles.js'
import {machineGun} from './stations.js'

const mint='#90f5ce',amber='#ffc369',paper='#d3e8de',dark='#081818'
const deg=180/Math.PI
function line(c,x,y,u,v,color,width=1){
  c.strokeStyle=color;c.lineWidth=width
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function text(c,s,x,y,size,color=mint){
  c.font='bold '+size+'px Consolas, monospace'
  c.fillStyle=color
  c.fillText(s,x,y)
}
function dial(c,x,y,r,value,title,max){
  c.save();c.translate(x,y)
  c.strokeStyle='#587576';c.lineWidth=1.5
  c.beginPath();c.arc(0,0,r*.95,0,Math.PI*2);c.stroke()
  for(let i=0;i<=24;i++){
    c.save();c.rotate((i/24-.5)*4.45)
    line(c,0,-r*.866,0,-r*(i%4?.791:.681),i>20?amber:paper,i%4?1:2)
    c.restore()
  }
  c.save();c.rotate((clamp(value/max,0,1)-.5)*4.45)
  line(c,0,r*.086,0,-r*.807,'#ff9e52',2.4)
  c.restore()
  c.fillStyle='#506367';c.beginPath();c.arc(0,0,r*.092,0,Math.PI*2);c.fill()
  text(c,String(Math.round(value)),0,r*.322,r*.32,paper)
  text(c,title,0,r*.644,r*.181,amber)
  c.restore()
}
function relative(c,a,x,y,r){
  c.save();c.translate(x,y)
  const v=a.v,offset=v.yaw-a.yaw
  for(let i=0;i<36;i++){
    c.rotate(Math.PI/18)
    line(c,0,-r*.91,0,-r*(i%3?.85:.761),i%9?'#577672':paper,i%9?1:2)
  }
  c.save();c.rotate(offset)
  c.fillStyle='#45736a';c.fillRect(-.26*r,-.42*r,.52*r,.86*r)
  for(const s of [-1,1])line(c,s*.276*r,-.42*r,s*.276*r,.42*r,mint,r*.11)
  c.fillStyle=amber
  c.beginPath();c.moveTo(0,-r*.697);c.lineTo(-r*.135,-r*.49);c.lineTo(r*.135,-r*.49);c.fill()
  c.restore()
  c.rotate((v.seats[0]?.yaw??v.yaw)-a.yaw)
  line(c,0,0,0,-r*.79,paper,r*.07)
  c.fillStyle='#152e31';c.beginPath();c.arc(0,0,.191*r,0,Math.PI*2);c.fill()
  c.strokeStyle=mint;c.stroke()
  c.restore()
}
function attitude(c,v,x,y,r){
  c.save();c.translate(x,y)
  c.beginPath();c.arc(0,0,r*.874,0,Math.PI*2);c.clip()
  c.save();c.rotate(-v.roll);c.translate(0,v.pitch*r*1.41)
  c.fillStyle='#367384';c.fillRect(-2*r,-2*r,4*r,2*r)
  c.fillStyle='#845637';c.fillRect(-2*r,0,4*r,2*r)
  for(let i=-4;i<=4;i++){
    const y=r*i*.236,w=i?r*.232:r
    line(c,-w,y,w,y,paper)
  }
  c.restore()
  for(const s of [-1,1]){
    line(c,r*.21*s,0,r*.67*s,0,amber,3)
    line(c,r*.21*s,0,r*.21*s,.13*r,amber,3)
  }
  c.restore()
}
function sight(c,a,w,h,t,heavy){
  const heading=((a.yaw*deg)%360+360)%360
  const span=Math.min(w*.54,h*.684),x=w/2,y=h/2
  const tint=heavy?amber:mint
  c.shadowColor='#071a18';c.shadowBlur=2
  if(h>520){
    const y=Math.max(143,h*(heavy?.172:.181))
    for(let i=Math.ceil(heading/5)-5;i<heading/5+5;i++){
      const u=(i*5-heading)/50
      if(Math.abs(u)>.5)continue
      const px=x+span*u,hdg=((i*5)%360+360)%360
      line(c,px,y,px,y+(i%2?4:8),tint,1.5)
      if(!(i%2)&&Math.abs(u)>.061)text(c,String(hdg).padStart(3,'0'),px,y-10,11,tint)
    }
    c.fillStyle='#081b1ae0';c.fillRect(x-21,y-19,42,22)
    text(c,String(Math.round(heading)%360).padStart(3,'0'),x,y-7,15,tint)
    line(c,x,y+3,x-4,y+10,tint,2);line(c,x,y+3,x+4,y+10,tint,2)
  }
  const step=clamp(h*.021,9,19)
  const gap=heavy?10:16
  for(const s of [-1,1]){
    line(c,x+gap*s,y,x+step*4.7*s,y,tint,1.5)
    for(let i=1;i<=4;i++)line(c,x+step*i*s,y-3,x+step*i*s,y+(i%2?3:6),tint,1.25)
    line(c,x,y,x+6*s,y+6,tint,1.5)
    line(c,x+s*step*6.8,y-12,x+s*step*6.8,y+12,tint,1.5)
    line(c,x+s*step*6.8,y-12,x+s*step*6.1,y-12,tint,1.5)
  }
  if(!heavy){
    for(let i=1;i<=3;i++)line(c,x-step*i*.32,y+step*i,x+step*i*.32,y+step*i,tint,1.5)
    const wait=Math.max(0,a.next-t)
    if(wait>.12)text(c,'LOAD  '+wait.toFixed(1),x,y+step*4.2,12,amber)
  }
  c.shadowBlur=0
}

// Paint the gauges over their 3D bezels in the existing HUD pass.
export function stationDisplay(c,a,w,h,t){
  const v=a.v,air=v.air,gun=machineGun(a),periscope=!air||v.type==='gunship'&&a.seat
  c.save();c.textAlign='center';c.textBaseline='middle'
  if(periscope||gun){
    const lens=c.createRadialGradient(w/2,h*.48,h*.11,w/2,h*.48,Math.hypot(w,h)*.48)
    lens.addColorStop(0,'#b7fff000');lens.addColorStop(.7,'#79b8ad0f');lens.addColorStop(1,'#0111167d')
    c.fillStyle=lens;c.fillRect(0,0,w,h)
    sight(c,a,w,h,t,gun)
    const age=t-a.fired
    if(!gun&&age<.11){
      const flare=c.createRadialGradient(w/2,h*.545,0,w/2,h*.545,h*.42)
      flare.addColorStop(0,'#fff4bdd6');flare.addColorStop(.36,'#ffbe633e');flare.addColorStop(1,'#ff7e2300')
      c.globalAlpha=(1-age/.11)*(a.firedWeapon==='Cannon'?.81:.25)
      c.fillStyle=flare;c.fillRect(0,0,w,h);c.globalAlpha=1
    }
  }
  if(!gun&&w>=790&&h>440){
    const r=h*.062,cy=h*(air?.916:.902),dx=w*.19
    if(air)attitude(c,v,w*.5-dx,cy,r)
    else relative(c,a,w*.5-dx,cy,r)
    dial(c,w*.5+dx,cy,r,Math.hypot(v.speed,v.strafe)*3.6,'KM/H',air?180:60)
    const name=guns(a)?.[a.mount],count=v.ammo[name]
    const size=clamp(Math.min(h/64,w/83),10,16)
    const status=air&&!a.seat?'V/S '+(v.climb>0?'+':'')+v.climb.toFixed(1)+' M/S':
      a.next-t>.12?'LOADING  '+(a.next-t).toFixed(1):count===0?'EMPTY':'READY'
    text(c,name?name.toUpperCase()+(count!=null?'  '+count:''):'TRANSPORT',w*.5,cy-size*1.6,size,paper)
    text(c,status,w*.5,cy-size*.13,size*.9,status==='READY'||air?mint:amber)
    const q=clamp(1-(a.next-t)/4,0,1)
    const bar=w*.149
    c.fillStyle=dark;c.fillRect(w/2-bar/2,cy+size,bar,4)
    c.fillStyle=q<.97?amber:mint;c.fillRect(w/2-bar/2,cy+size,bar*q,4)
  }
  c.restore()
}
