import {clamp} from './config.js'
import {guns,mountState,mountWait,mountCooling,coolingTime} from './vehicles.js'
import {machineGun} from './stations.js'
import {gearExtension,jetPanel} from './jet.js'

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
// Use the existing HUD canvas for the three cockpit displays. Their bezels
// live in the camera-local model, with the same projection on both axes.
export function fighterDisplay(c,a,w,h,t){
  const {wide,offset,width,height,centre,y}=jetPanel(w,h)
  if(!wide)return false
  const v=a.v,cx=w/2,unit=clamp(Math.min(height*.103,width*.092),9,15)
  const gear=gearExtension(v)
  c.save()
  c.textAlign='center';c.textBaseline='middle'
  for(const s of [-1,0,1]){
    const x=cx+s*offset,l=s?width:centre
    c.fillStyle='#061b21';c.fillRect(x-l/2,y-height/2,l,height)
    line(c,x-l/2,y-height/2,x+l/2,y-height/2,'#649ba1')
  }
  const r=Math.min(height*.42,width*.32)
  attitude(c,v,cx-offset,y,r)
  for(let i=-6;i<=6;i++){
    const k=i*Math.PI/12
    line(c,cx-offset+.92*r*Math.sin(k),y-.92*r*Math.cos(k),
      cx-offset+r*Math.sin(k),y-r*Math.cos(k),i%2?mint:paper,1.3)
  }
  const sx=cx+offset
  c.save();c.translate(sx,y-height*.086)
  for(let i=0;i<=30;i++){
    c.save();c.rotate((i/30-.5)*4.56)
    const lit=i<=30*v.throttle
    line(c,0,-r*.9,0,-r*(i%5?.72:.61),lit?i>26?amber:mint:'#3e5c62',i%5?1.6:2.5)
    c.restore()
  }
  text(c,Math.round(v.throttle*100)+'%',0,0,unit*1.33,paper)
  text(c,'THR',0,unit*1.48,unit*.91,mint)
  c.restore()
  text(c,gear===1?'GEAR DOWN':gear===0?'GEAR UP':'IN TRANSIT',sx,y+height*.388,unit,gear===0||gear===1?mint:amber)
  const names=['GUN','AAM','BOMB','RKT','TOW']
  const step=(centre-12)/5
  const top=y-height*.198,high=height*.49
  text(c,'STORES     /     '+guns(a)[a.mount].toUpperCase(),cx,y-height*.35,unit,paper)
  guns(a).forEach((name,i)=>{
    const x=cx+(i-2)*step,sel=a.mount===i,count=v.ammo[name]
    c.fillStyle=sel?mint:'#123039';c.fillRect(x-step*.5+1,top,step-2,high)
    text(c,(i+1)+' '+names[i],x,top+high*.29,unit*.92,sel?dark:paper)
    const wait=mountWait(a,t,i)
    text(c,wait>.12?wait.toFixed(1)+'s':String(count),x,top+high*.7,unit*(wait>.12?.89:1.24),sel?dark:wait>.12||!count?amber:mint)
  })
  text(c,'FLR '+v.flares+'    /    AIRFRAME '+Math.ceil(v.hp)+'%',cx,y+height*.392,unit*.91,v.hp<30?amber:mint)
  c.restore()
  return true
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
  if(!heavy&&!mountCooling(a,t)){
    for(let i=1;i<=3;i++)line(c,x-step*i*.32,y+step*i,x+step*i*.32,y+step*i,tint,1.5)
    const wait=mountWait(a,t)
    if(wait>.12)text(c,'LOAD  '+wait.toFixed(1),x,y+step*4.2,12,amber)
  }
  c.shadowBlur=0
}

// Paint the gauges over their 3D bezels in the existing HUD pass.
export function stationDisplay(c,a,w,h,t){
  const v=a.v,air=v.air,gun=machineGun(a),periscope=!air||v.type==='gunship'&&a.seat
  c.save();c.textAlign='center';c.textBaseline='middle'
  if(v.type==='jeep'&&!a.seat){
    if(w>=640&&h>=320){
      const speed=Math.abs(v.speed),r=Math.min(.056*h,.031*w)
      dial(c,w*.4675,h*.846,r,speed*3.6,'KM/H',100)
      dial(c,w*.5425,h*.846,r,850+speed*122,'RPM',4500)
      const gear=speed<.4?'N':v.speed<0?'R':'D'+Math.ceil(speed/6.6)
      text(c,gear+'  '+(Math.round(v.yaw*deg)%360+360)%360+'°',w*.679,h*.835,clamp(h*.024,11,19))
    }
    c.restore()
    return
  }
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
    const wait=mountWait(a,t),state=mountState(a),vent=mountCooling(a,t)
    const status=air&&!a.seat?'V/S '+(v.climb>0?'+':'')+v.climb.toFixed(1)+' M/S':
      vent?'COOLING  '+coolingTime(vent):wait>.12?'LOADING  '+wait.toFixed(1):count===0?'EMPTY':'READY'
    text(c,name?name.toUpperCase()+(count!=null?'  '+count:''):'TRANSPORT',w*.5,cy-size*1.6,size,paper)
    text(c,status,w*.5,cy-size*.13,size*.9,status==='READY'||air?mint:amber)
    const q=vent?1-vent.remaining:wait>.12?clamp(1-wait/Math.max(.12,state.next-(state.fired??t)),0,1):1
    const bar=w*.149
    c.fillStyle=dark;c.fillRect(w/2-bar/2,cy+size,bar,4)
    c.fillStyle=q<.97?amber:mint;c.fillRect(w/2-bar/2,cy+size,bar*q,4)
  }
  c.restore()
}
