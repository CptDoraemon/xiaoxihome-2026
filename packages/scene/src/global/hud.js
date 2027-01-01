import {shoreline} from './shoreline.js'
import {airport,bridges,runway,road,carrier,dist,rules,classes,launcherPhase,clamp} from './config.js'
import {fleet,guns,crew,vehicleTeam,pendingPad,mountWait,rocketSeconds} from './vehicles.js'
import {factions,friendly,hostile,teamColor,captureBar} from './factions.js'
import {airTrack,warning} from './air-systems.js'
import {airOverlay,bore,strain} from './flight-hud.js'
import {weapon,reticlePoint} from './combat.js'
import {surface as groundLevel,altitude,pier,slip} from './elevation.js'
import {seatedView,machineGun,seatFov} from './stations.js'
import {stationDisplay,fighterDisplay} from './station-displays.js'
import {handheld,optics} from './optics.js'
import {flarePanel} from './flares.js'
import {skipFrame,fatalDuration} from './casualty.js'
import {rescueInfo} from './rescue.js'
const red=hostile.hud,blue=friendly.hud,gold='#ffce60',white='#f3faf7'
export const clock=s=>[Math.floor(s/60),Math.floor(s%60)].map(n=>String(Math.max(n,0)).padStart(2,'0')).join(':')
function surface(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
  const c=canvas.getContext('2d')
  c.clearRect(0,0,w,h)
  return {c,w,h}
}
function rescuePanel(c,aid,x,y,width){
  if(!aid)return
  const w=Math.min(width-12,280),active=aid.progress!=null
  const color=active||aid.inbound?'#8cfed3':'#d2e0e6'
  fill(c,x-w/2,y-15,w,30,'#051921f0')
  label(c,aid.text,x,y-1,color,width<360?11:13)
  if(active){
    fill(c,x-w/2,y+12,w,3,'#34525c')
    fill(c,x-w/2,y+12,w*aid.progress,3,color)
  }
}
function label(c,text,x,y,color=white,size=13,align='center'){
  c.fillStyle=color;c.font='bold '+size+'px Arial, sans-serif';c.textAlign=align;c.textBaseline='middle'
  c.fillText(text,x,y)
}
function fill(c,x,y,w,h,color='#071d29df'){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
export function mapScale(w,h,zoom=1){return Math.max(.015,Math.min(w/1780,(h-75)/1320))*zoom}
export function chart(canvas,m,team,selected,route,view){
  const {c,w,h}=surface(canvas)
  return map(c,m,team,selected,w,h,false,route,view)
}
function map(c,m,team,selected,w,h,mini,route,view){
  if(m.field?.plan)return m.field.plan(c,m,team,selected,w,h,mini,view)
  const a=m.me,s=mini?.32:mapScale(w,h,view?.zoom)
  const X=x=>w/2+(x-(mini?a.x:view?.x??-125))*s,Y=y=>h/2-(y-(mini?a.y:view?.y??98))*s-(mini?0:9)
  fill(c,0,0,w,h,'#0c303e')
  for(let i=-2200;i<=2200;i+=200){
    fill(c,X(i),0,1,h,'#40758255');fill(c,0,Y(i),w,1,'#40758255')
  }
  c.lineJoin='round'
  const line=(a,b,width,color)=>{
    c.lineWidth=Math.max(1,width*s);c.strokeStyle=color
    c.beginPath();c.moveTo(X(a.x),Y(a.y));c.lineTo(X(b.x),Y(b.y));c.stroke()
  }
  for(const {color,loops} of shoreline()){
    c.beginPath()
    for(const loop of loops){
      c.moveTo(X(loop[0].x),Y(loop[0].y))
      for(let i=1;i<loop.length;i++)c.lineTo(X(loop[i].x),Y(loop[i].y))
      c.closePath()
    }
    c.fillStyle=color;c.fill()
  }
  for(let i=1;i<road.length;i++)line(road[i-1],road[i],5,'#ced2ad')
  c.lineCap='butt'
  for(const b of bridges){
    const a=b.at(0,-b.half),end=b.at(0,b.half)
    line(a,end,Math.max(b.width,4/s),'#f8bc5e')
    line(a,end,Math.max(10,1.6/s),'#304654')
  }
  for(const p of [...pier,slip])fill(c,X(p.x-p.w/2),Y(p.y+p.l/2),p.w*s,p.l*s,'#acbdbe')
  fill(c,X(carrier.x-carrier.halfLength),Y(carrier.y+carrier.halfWidth),2*carrier.halfLength*s,2*carrier.halfWidth*s,'#90a5a6')
  line(airport.at(48,100-runway.length/2),airport.at(48,100+runway.length/2),runway.width,'#163943')
  c.lineCap='round'
  const routes=selected===carrier&&!m.t?['F','A']:selected&&route?[route]:[]
  for(const id of routes){
    const dest=m.flags.find(p=>p.id===id)
    c.save();c.strokeStyle=id===route?gold:blue;c.lineWidth=id===route?2.5:1.5;c.setLineDash([5,6])
    c.beginPath();c.moveTo(X(selected.x),Y(selected.y));c.lineTo(X(dest.x),Y(dest.y));c.stroke()
    if(id===route){
      c.setLineDash([]);c.beginPath();c.arc(X(dest.x),Y(dest.y),21,0,Math.PI*2);c.stroke()
    }
    c.restore()
  }
  if(!mini){
    label(c,'N',w-25,22);label(c,'↑',w-25,45,white,22)
    label(c,'LAGOON',X(-220),Y(160),'#6babb3',15)
    fill(c,w-200*s-20,h-25,200*s,2,white);label(c,'200 m',w-100*s-20,h-38)
  }
  for(const v of m.vehicles)if(v.hp){
    const occupants=crew(v)
    if(occupants==null||occupants===team||v.mark>m.t)fill(c,X(v.x)-3,Y(v.y)-3,6,6,teamColor(occupants??v.model,team))
  }
  for(const b of m.units)if((b.hp||b.down)&&(b.team===team||b.mark>m.t))fill(c,X(b.x)-2,Y(b.y)-2,4,4,teamColor(b.team,team))
  const hits=[]
  for(const p of [carrier,...m.flags]){
    const x=X(p.x),y=Y(p.y),r=mini?9:14
    hits.push({x,y,p})
    c.save();c.translate(x,y);c.rotate(.785)
    fill(c,-r,-r,2*r,2*r,teamColor(p.owner,team));fill(c,2-r,2-r,2*r-4,2*r-4,'#0b2330')
    if(selected?.id===p.id){c.lineWidth=2;c.strokeStyle=gold;c.strokeRect(-r-4,-r-4,2*r+8,2*r+8)}
    c.restore()
    label(c,p.id,x,y,white,mini?10:14)
    if(!mini){
      fill(c,x-39,y+22,78,20);label(c,p.name,x,y+32,white,12)
    }
  }
  if(a.hp&&(mini||m.t>0)){
    c.save();c.translate(X(a.x),Y(a.y));c.rotate(a.yaw)
    c.fillStyle=blue;c.strokeStyle=white;c.lineWidth=1.5
    c.beginPath();c.moveTo(0,-10);c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath();c.fill();c.stroke();c.restore()
  }
  for(const p of [m.command,m.ping,view?.pin])if(p&&(p===view?.pin||p.until>m.t)){
    const x=X(p.x),y=Y(p.y),color=p===m.ping?red:p===m.command?blue:gold
    c.strokeStyle=color;c.lineWidth=2;c.beginPath();c.arc(x,y,mini?6:11,0,Math.PI*2);c.stroke()
    if(!mini)label(c,p.label||'PIN',x,y-20,color,12)
  }
  return hits
}
export function objective(m){
  const a=m.me,v=a.v
  const driver=v?.seats[0]
  if(v?.route&&(v.type==='boat'||!v.landed&&m.t<55))return m.flags.find(p=>p.id===v.route)
  if(!v&&a.landing&&m.t<55&&a.landing.owner!==a.team)return a.landing
  const lead=driver||a
  return m.orders[lead.team][lead.squad].p
}
export function nextVehicle(m,goal){
  let next
  for(const v of m.vehicles){
    if(v.base.owner!==m.team||!pendingPad(v))continue
    const priority=v.base===goal?0:v.base===m.flags[3]&&v.air?1:2
    if(!next||priority<next.priority||priority===next.priority&&v.ready<next.v.ready)
      next={v,priority}
  }
  if(!next)return ''
  const {v}=next
  const status=v.blocked?'Pad blocked':Math.ceil(Math.max(0,v.ready-m.t))+'s'
  return v.base.id+'  /  '+fleet[v.type][m.team]+'  ·  '+status
}
function orderPanel(c,m,p,r,h,compact){
  const x=12,y=h-r-20,width=compact?164:204
  const action=p.owner===m.team?'HOLD':'TAKE',timer=nextVehicle(m,p)
  const top=y-(timer?68:47)
  fill(c,x,top,width,y-top)
  fill(c,x,top,3,22,teamColor(p.owner,m.team))
  label(c,action+' '+p.id+'  '+p.name,x+9,top+12,gold,compact?11:13,'left')
  label(c,Math.round(dist(m.me,p))+' m',x+width-7,top+12,white,11,'right')
  label(c,factions[m.team]+'  '+p.count[m.team],x+9,top+34,blue,11,'left')
  label(c,factions[1-m.team]+'  '+p.count[1-m.team],x+width-7,top+34,red,11,'right')
  if(timer){
    fill(c,x+6,top+45,width-12,1,'#345058')
    label(c,timer,x+9,top+56,white,11,'left')
  }
}
export function overFlightGauges(x,y,w,h){
  const dx=Math.abs(x-w/2)
  if(dx<142&&y<128)return true
  return w>=870&&h>=520&&Math.abs(dx-Math.min(w*.24,282))<98&&Math.abs(y-h/2)<84
}
function instruments(c,w,h,a,third,t){
  const v=a.v,compact=w<870||h<520
  const mint='#9effda',deg=180/Math.PI
  const heading=(Math.round(v.yaw*deg)%360+360)%360
  const nose=Math.round(v.pitch*deg),bank=Math.round(v.roll*deg)
  // z follows the surface. The climb rate is measured in the world frame,
  // so crossing a slope in level flight must not move the vertical needle.
  const climb=Math.round(v.climb*10)/10
  const rate='V/S '+(climb>0?'+':'')+climb.toFixed(1)+' m/s'
  const height=Math.round(v.z)+' m'
  const tone=climb< -3&&v.z< -2*climb?gold:mint
  const cx=w*.5,cy=h*.5
  c.save()
  c.shadowBlur=2;c.shadowColor='#03282a'
  fill(c,cx-104,76,208,compact?41:24,'#092830be')
  label(c,'HDG '+String(heading).padStart(3,'0')+'°    P '+nose+'°    R '+bank+'°',cx,88,mint,12)
  if(compact)label(c,'AGL '+height+'    '+rate,cx,107,tone,11)
  if(!compact){
    // Fixed ticks show the target axis. The ladder follows the horizon.
    c.save();c.translate(cx,cy-(third?h*.104:0));c.rotate(-(third?v.chaseRoll:v.roll))
    for(let i=-90;i<=90;i+=10){
      const y=(v.pitch*deg-i)*h*.012
      if(Math.abs(y)>h*.146)continue
      for(const s of [-1,1]){
        const x=s*57
        fill(c,x,y,s*(i?29:46),1.5,mint)
        fill(c,x,y,1.5,i<0?-4:4,mint)
        if(i)label(c,String(i),s*102,y,mint,10)
      }
    }
    c.restore()
    const offset=Math.min(w*.24,282)
    for(const s of [-1,1]){
      const x=cx+s*offset
      fill(c,x-39,cy-16,78,32,'#08202acf')
      label(c,s<0?Math.round(Math.hypot(v.speed,v.strafe)*3.6)+' km/h':height,x,cy,s<0?mint:tone)
      label(c,s<0?'SPEED':'AGL',x,cy-28,mint,11)
      for(let j=-5;j<=5;j++)if(Math.abs(j)>1)fill(c,x-s*40,cy+j*14,-s*(j%2?8:15),1.5,mint)
      if(s>0){
        const y=cy-68*Math.max(-1,Math.min(1,climb/(v.type==='jet'?80:22)))
        fill(c,x-41,y-1.5,18,3,tone)
        fill(c,x-33,cy+22,104,21,'#08202acf')
        label(c,rate,x+19,cy+33,tone,11)
      }
    }
  }
  c.restore()
  if(v.type!=='jet')return
  if(!third&&fighterDisplay(c,a,w,h,t))return
  const short=h<490&&w>=600
  const width=short?Math.min(315,w-(w<720?340:440)):compact?Math.min(315,w-22):Math.min(448,w-500)
  const top=short?h-58:compact?h-198:h-83,left=cx-width/2-(short?40:0)
  const names=compact?['GUN','AAM','BOMB','RKT','TOW']:['GATLING','AAM','BOMB','ROCKETS','TOW']
  fill(c,left,top,width,compact?35:70)
  guns(a).forEach((name,i)=>{
    const size=width/5,x=left+size*i,selected=i===a.mount
    if(selected)fill(c,x+1,top+1,size-2,32,mint)
    const wait=mountWait(a,t,i)
    label(c,(i+1)+' '+names[i],x+size/2,top+(wait>.12?10:17),selected?'#062c31':white,compact?10:11)
    if(wait>.12)label(c,wait.toFixed(1)+'s',x+size/2,top+24,selected?'#062c31':gold,10)
  })
  if(!compact)label(c,'LMB / Space Fire  ·  RMB Zoom  ·  E Bail out  ·  C View  ·  X Flares',cx,top+52,white,12)
}
function descentPanel(c,w,h,a){
  const open=a.drop.open,width=Math.min(360,w-22),x=(w-width)/2,y=h-(w<850?204:103)
  fill(c,x,y,width,72)
  fill(c,x,y,4,72,open?'#77dfbc':gold)
  label(c,open?'PARACHUTE   /   WASD Steer':'FREEFALL   /   SPACE Open parachute',w/2,y+21,open?'#77dfbc':gold,14)
  label(c,'ALT '+Math.ceil(a.z)+' m     '+(a.vz>0?'↑':'↓')+' '+Math.abs(a.vz).toFixed(1)+' m/s     C View',w/2,y+49,white,13)
}
function seekerDisplay(c,a,t,camera,T,w,h){
  const v=a.tracking
  const lost=v&&a.reacquiring,ready=v&&!lost&&t>=a.lock
  const tone=ready?'#85ffbd':lost?'#ff8665':gold
  const progress=v?Math.min(1,Math.max(0,1-(a.lock-t)/a.lockDuration)):0
  const cx=w/2,cy=h/2
  let status='SCAN   /   AIM AT AIRCRAFT'
  if(v){
    const p=new T.Vector3(v.x,altitude(v)+1.55,-v.y).project(camera)
    if(p.z<1&&Math.abs(p.x)<.96&&Math.abs(p.y)<.94){
      const x=cx*(1+p.x),y=cy*(1-p.y),size=ready?19:29-progress*9
      for(const s of [-1,1])for(const j of [-1,1]){
        fill(c,x+s*size,y+j*size,-10*s,2,tone)
        fill(c,x+s*size,y+j*size,2,-10*j,tone)
      }
    }
    const d=Math.round(Math.hypot(dist(a,v),altitude(a)-altitude(v)))
    status=(lost?'REACQUIRE':ready?'LOCKED':('LOCKING  '+Math.round(100*progress)+'%'))+'   /   '+d+' m'
  }
  const y=cy+Math.min(h*.153,101)
  fill(c,cx-99,y-14,198,27)
  label(c,status,cx,y-2,tone,12)
  fill(c,cx-99,y+10,198*progress,3,tone)
}
// Keep incoming fire at the edges, behind the sights and all text.
export function incoming(c,w,h,a,t,pressure,reduced){
  if(reduced||!a.hp)return
  const damage=Math.min(1,Math.max(0,((a.hit||0)-t)/.4))
  const miss=pressure?pressure.strength*Math.max(0,1-(t-pressure.time)/.42):0
  if(!damage&&!miss)return
  const hit=damage>=miss*.62,angle=(hit?a.from:pressure.bearing)-a.yaw
  const x=w*(.5+.54*Math.sin(angle)),y=h*(.5-.54*Math.cos(angle))
  const g=c.createRadialGradient(x,y,0,x,y,Math.min(w,h)*.55)
  g.addColorStop(0,hit?'#ec4229':'#18232b')
  g.addColorStop(1,hit?'#cb321000':'#192b3800')
  c.save()
  c.globalAlpha=hit?.55*damage:.48*miss
  fill(c,0,0,w,h,g)
  c.restore()
}
// Leave the centre transparent for attitude, lock bearing and aiming cues.
export function threatFrame(c,w,h,level,t,reduced){
  if(!level)return
  const missile=level>1,tint=missile?'#ff3925':'#ffb322'
  const pulse=reduced?1:.81+.19*Math.cos(t*(level===3?10:missile?7:4))
  const size=Math.min(w,h)*(missile?.17:.115)
  c.save()
  for(const horizontal of [true,false]){
    const span=horizontal?w:h
    const glow=c.createLinearGradient(0,0,horizontal?span:0,horizontal?0:span)
    glow.addColorStop(0,tint)
    glow.addColorStop(size/span,tint+'00')
    glow.addColorStop(1-size/span,tint+'00')
    glow.addColorStop(1,tint)
    c.globalAlpha=pulse*(missile?.58:.38)
    fill(c,0,0,w,h,glow)
  }
  c.globalAlpha=pulse
  c.lineWidth=missile?9:6;c.strokeStyle=tint
  c.strokeRect(0,0,w,h)
  c.restore()
}
function conquestPanel(c,m,x){
  const viewer=m.team,total=m.field?.tickets??rules.tickets,limit=m.field?.limit??rules.time
  fill(c,x-147,10,294,64)
  for(const team of [viewer,1-viewer]){
    const dx=team===viewer?-1:1,tint=teamColor(team,viewer),cx=x+dx*105
    label(c,factions[team].toUpperCase(),cx,21,tint,10)
    label(c,Math.max(0,Math.ceil(m.tickets[team])),cx,39,tint,19)
    fill(c,x+dx*72,51,dx*65,3,'#385563')
    fill(c,x+dx*72,51,dx*65*Math.max(0,m.tickets[team])/total,3,tint)
    if(m.loss[team])label(c,'−'+m.loss[team]+' / min',cx,64,tint,10)
  }
  label(c,clock(Math.ceil(limit-m.t)),x,28,white,17)
  const spacing=Math.min(32,134/m.flags.length)
  for(const p of m.flags){
    const cx=x+((p.hudIndex??p.i)-(m.flags.length-1)/2)*spacing
    label(c,p.id,cx,50,teamColor(p.owner,viewer),14)
    const level=m.field?.levelArrow?.(m.me,p)
    if(level)label(c,level,cx+10,49,white,11)
    fill(c,cx-spacing*.41,63,spacing*.82,3,'#526670')
    const bar=captureBar(p.bar,viewer)
    fill(c,cx,63,bar*spacing*.41,3,bar<0?blue:red)
  }
}
export function hud(canvas,m,big,third,camera,T,zoom,reduced=false,key=k=>k.replace(/^Key/,''),held=0){
  const {c,w,h}=surface(canvas),a=m.me,t=m.t,v=a.v,x=w/2,y=h/2
  if(a.dead){
    const k=Math.min(1,(t-a.fellAt)/fatalDuration)
    fill(c,0,0,w,h,'rgba(7,14,21,'+(.18+.64*k)+')')
    label(c,'KILLED IN ACTION',x,y-12,white,19)
    label(c,a.deathReason,x,y+16,gold,14)
    return
  }
  if(big){
    if(m.range)m.range.map(c,m,w,h,false)
    else map(c,m,a.team,null,w,h,false)
    return
  }
  const compact=w<720,r=compact?104:Math.min(194,h*.29)
  const pilot=v?.air&&!a.seat,alert=pilot&&warning(m,v)
  const track=pilot&&v.type!=='lift'&&(!a.mount||v.type==='jet'&&a.mount===1)&&airTrack(m,a)
  strain(c,w,h,v,reduced)
  incoming(c,w,h,a,t,m.fx?.pressure,reduced)
  const lens=a.slot<3||a.slot===5&&a.role===3
  const sight=handheld(a)&&zoom>.6&&lens&&!a.down&&!a.drop
  const interior=!third&&seatedView(a)
  const optic=interior&&(v.type==='tank'||v.type==='gunship'&&a.seat||machineGun(a))
  if(interior)stationDisplay(c,a,w,h,t)
  if(handheld(a)&&zoom>0&&lens)optics(c,a,w,h,zoom)
  if(v?.air)threatFrame(c,w,h,alert?.level||(v.threat>t?2:v.lock>t?1:0),t,reduced)
  c.save();c.translate(12,h-r-12);c.beginPath();c.rect(0,0,r,r);c.clip()
  if(m.range)m.range.map(c,m,r,r,true)
  else map(c,m,a.team,null,r,r,true)
  c.restore()
  if(m.range)m.range.hud(c,m,w,h,camera,T,r,track?.b)
  else orderPanel(c,m,objective(m),r,h,compact)
  const jet=v?.type==='jet'
  let crossX=x,crossY=y
  const vec=new T.Vector3()
  const name=weapon(a),bomb=jet&&name==='Bomb'
  const dropCue=!third&&(name==='Cannon'||name==='Rockets')
  if(v&&(third&&!sight||bomb||dropCue)&&name){
    const point=track?.lead?bore(a,track.lead):reticlePoint(m,a)
    vec.set(point.x,point.z,-point.y).project(camera)
    if(vec.z<=1&&Number.isFinite(vec.x+vec.y)){
      crossX=x*(1+vec.x)
      crossY=y*(1-vec.y)
    }
    if(!bomb&&point.vehicle&&Math.hypot(dist(a,point),point.z-altitude(a))<10){
      fill(c,crossX-58,crossY-39,116,19)
      label(c,'LINE BLOCKED',crossX,crossY-29,gold,11)
    }
    // Preserve the fixed periscope markings. A small hollow circle indicates
    // an impact far enough off that axis to matter, especially at high zoom.
    if(dropCue){
      if(Math.hypot(crossX-x,crossY-y)>5&&Math.abs(vec.y)<.65){
        c.save();c.strokeStyle='#98fbd3';c.lineWidth=1.5
        c.beginPath();c.arc(crossX,crossY,4,0,Math.PI*2);c.stroke()
        c.restore()
      }
      crossX=x;crossY=y
    }
    if(bomb){
      const outside=vec.z>1||Math.abs(vec.x)>.94||Math.abs(vec.y)>.91
      if(outside){
        crossX=x;crossY=h*.678
        label(c,'IMPACT OUT OF VIEW',x,crossY,gold,12)
      }else{
        c.strokeStyle='#98fbd3';c.lineWidth=1.6
        c.beginPath();c.arc(crossX,crossY,13,0,Math.PI*2);c.stroke()
        label(c,'IMPACT',crossX,crossY+24,'#98fbd3',11)
      }
    }
  }
  if(zoom>0&&v&&!handheld(a)){
    const factor=Math.tan((third?72:seatFov(a))*Math.PI/360)/Math.tan(camera.fov*Math.PI/360)
    c.save();c.globalAlpha=zoom
    if(!optic)for(const s of [-1,1])for(const k of [-1,1]){
      const dx=crossX+s*53,dy=crossY+k*33
      fill(c,dx,dy,-s*12,1.6,'#94f8cf')
      fill(c,dx,dy,1.6,-k*10,'#94f8cf')
    }
    fill(c,crossX+63,crossY+22,46,20)
    label(c,factor.toFixed(1)+'×',crossX+86,crossY+32,'#94f8cf',11)
    c.restore()
  }
  if(!m.range)conquestPanel(c,m,x)
  m.field?.status?.(c,m,w,h)
  if(!compact)m.events.filter(e=>t-e.t<7).forEach((e,i)=>{
    const y=29+i*23
    fill(c,w-216,y-11,204,22)
    label(c,e.killer,w-120,y,teamColor(e.source,m.team),12,'right')
    label(c,'×',w-108,y,white,12)
    label(c,e.victim,w-96,y,teamColor(e.target,m.team),12,'left')
  })
  const occupied=[]
  function marker(p,text,color,z,level=''){
    vec.set(p.x,z+groundLevel(p),-p.y).project(camera)
    if(vec.z>1||vec.z<0||Math.abs(vec.x)>.97)return
    const px=x*(1+vec.x),py=y*(1-vec.y)
    if(jet&&!third&&py>h*.71)return
    if(v?.air&&!a.seat&&overFlightGauges(px,py,w,h))return
    if(interior&&(py>h*.69||py<Math.max(168,h*.255)||Math.abs(vec.x)>(optic?.595:.698)))return
    if(Math.abs(px-crossX)<(text.length>1?82:25)&&Math.abs(py-crossY)<(text.length>1?40:23))return
    if(py<75&&Math.abs(px-x)<180||py>h-r-90&&px<240)return
    if(text.length>1){
      if(occupied.some(pos=>Math.abs(pos.x-px)<70&&Math.abs(pos.y-py)<19))return
      occupied.push({x:px,y:py})
      fill(c,px-34,py-9,68,18,'#071d29ba')
    }
    label(c,text,px-(level&&text.length>1?6:0),py,color,12)
    if(level)label(c,level,px+(text.length>1?24:10),py,white,13)
  }
  const markers=m.field?.markers
  if(!m.range)for(const p of m.field?.objectives??m.flags){
    const d=dist(p,a)
    if(d>20&&d<(markers?.distance??Infinity))marker(p,p.id+'  '+Math.round(d)+'m',teamColor(p.owner,m.team),markers?.height??16,m.field?.levelArrow?.(a,p))
  }
  for(const p of [m.command,m.ping])if(p?.until>t)marker(p,p.label+' '+Math.round(dist(p,a))+'m',p===m.ping?red:blue,3)
  for(const b of m.units)if(b!==a&&!b.dead&&(!b.v||b.v!==v&&b.v.seats.find(Boolean)===b)&&(b.team===a.team||b.mark>t)){
    const range=b.down&&markers?.medic!=null?a.role===0&&b.team===a.team?markers.medic:0:markers?.unit??400
    if(dist(a,b)<range)marker(b,b.down?'✚':'◆',teamColor(b.team,m.team),b.z+2.4,b.team===a.team&&m.field?.levelArrow?.(a,b))
  }
  for(const b of m.vehicles)if(b.hp&&!b.targetDrone&&(b.mark>t||!crewPresent(b)&&dist(b,a)<100))marker(b,fleet[b.type][b.model],teamColor(vehicleTeam(b),m.team),b.z+5)
  const p=m.flags.find(p=>m.field?.inside?.(a,p)??dist(a,p)<p.r)
  if(p&&!v?.air&&!a.drop){
    const bar=captureBar(p.bar,m.team)
    const action=p.count[0]===p.count[1]?'CONTESTED':p.owner===m.team?'DEFEND':'CAPTURE'
    fill(c,x-101,81,202,42)
    label(c,p.id+'  '+(markers?.showAction?action:p.name),x,95,teamColor(p.owner,m.team))
    label(c,p.count[m.team],x-82,95,blue)
    label(c,p.count[1-m.team],x+82,95,red)
    fill(c,x-86,110,172,5,'#435963')
    fill(c,x,110,bar*86,5,bar<0?blue:red)
    fill(c,x-1,107,2,11,white)
  }
  if(a.hit>t){
    c.save();c.translate(x,y);c.rotate(a.from-a.yaw)
    c.strokeStyle=red;c.lineWidth=5
    c.beginPath();c.arc(0,0,76,-1.94,-1.2);c.stroke()
    fill(c,-2,-86,4,8,red);c.restore()
  }
  c.shadowBlur=0
  if(v?.air&&!a.seat){
    instruments(c,w,h,a,third,t)
    airOverlay(c,w,h,m,camera,T,third,alert,track,key)
    flarePanel(c,v,t,w,h,third,reduced,key)
  }
  if(a.drop)descentPanel(c,w,h,a)
  // The scope already has its own centre lines. Use the Hankou reticle
  // everywhere else, preserving the third-person vehicle aim projection.
  const hit=a.confirm>t
  if(a.hp&&!a.drop&&(hit||!sight&&!optic&&!bomb)){
    c.save()
    c.translate(Math.round(crossX),Math.round(crossY))
    const pulse=hit&&!reduced?Math.min(1,(a.confirm-t)/.18):0
    if(hit)c.rotate(Math.PI/4)
    c.shadowColor='#071129';c.shadowBlur=2
    for(let arm=0;arm<4;arm++){
      fill(c,hit?5+4*pulse:3,-1,hit?8:7,2,hit?'#ff693f':'#78ffd6')
      if(hit)fill(c,5+4*pulse,-1,3,2,white)
      c.rotate(Math.PI/2)
    }
    c.restore()
  }
  const seeker=['FIM-92','QW-2','SAM'].includes(weapon(a))
  const cycle=handheld(a)?launcherPhase(a,t):null
  if(seeker&&cycle===null&&!a.down&&!a.drop)seekerDisplay(c,a,t,camera,T,w,h)
  const aid=a.down||a.slot===5&&!a.v?rescueInfo(m,a):null
  if(a.down){
    const top=Math.min(h-94,y+Math.min(107,h*.14)),width=210
    const pulse=reduced?0:Math.max(0,Math.sin(t*4.8))**6
    const vignette=c.createRadialGradient(x,y,0,x,y,Math.hypot(x,y))
    vignette.addColorStop(.24,'#20090500')
    vignette.addColorStop(1,'rgba(70,9,7,'+(.55+.17*pulse)+')')
    c.fillStyle=vignette;c.fillRect(0,0,w,h)
    fill(c,x-width/2,top-32,width,30,'#200e13e6')
    label(c,'DOWNED   ·   '+Math.ceil(a.down-t)+'s',x,top-17,'#ffab90',14)
    fill(c,x-width/2,top,width,36,'#051421f0')
    label(c,'Hold '+key('Space')+' to skip',x,top+18,white,14)
    skipFrame(c,x-width/2,top,width,36,held)
    rescuePanel(c,aid,x,top+60,w)
    return
  }
  if(aid)rescuePanel(c,aid,x,y+59,w)
  if(!aid&&a.recovery&&t-a.recovery.at<2.1){
    const age=t-a.recovery.at
    c.save()
    if(!reduced)c.globalAlpha=clamp((2.1-age)*2,0,1)
    fill(c,x-108,y+69,216,28,'#061f25e8')
    label(c,'Revived by '+a.recovery.medic,x,y+83,'#8cfed3',13)
    c.restore()
  }
  const warn=a.outside?'Return to combat '+Math.ceil(10-a.outside):v?.threat>t?'Missile! '+key('KeyX')+' Flares':v?.lock>t?'Lock warning':v?.landed?'Beach reached · '+key('KeyE')+' to exit':seeker?'':a.tracking&&a.lock>t?'Locking…':a.tracking?'Locked':''
  if(warn&&(!alert||a.outside)){
    fill(c,x-120,y-68,240,28)
    label(c,m.field?.boundaryWarning&&a.outside?m.field.boundaryWarning+'   '+Math.ceil(m.field.grace-a.outside)+'s':warn,x,y-54,gold)
  }
  if(!v&&!a.drop&&a.stamina<.999){
    fill(c,x-46,y+52,92,4)
    fill(c,x-46,y+52,92*a.stamina,4,a.stamina<.35?gold:'#8df5d5')
  }
  const item=a.ammo[a.slot],ammo=guns(a)?v.ammo[weapon(a)]??'∞':item.left===Infinity?'∞':item.left+(item.gun?' / '+item.reserve:'')
  const bx=w-(compact?196:252)
  if(v){
    const slots=guns(a)
    if(!jet&&slots?.length){
      const slotWidth=(w-bx-12)/slots.length
      slots.forEach((name,i)=>{
        const left=bx+i*slotWidth,active=a.mount===i
        fill(c,left,h-156,slotWidth-1,24,active?'#9ae7ce':'#071d29df')
        const wait=mountWait(a,t,i)
        const caption=(i+1)+'  '+name.toUpperCase()+(wait>.12?'  '+wait.toFixed(1)+'s':'')
        label(c,caption,left+slotWidth*.5,h-144,active?'#0c292a':wait>.12?gold:white,slotWidth<112?10:11)
      })
    }
    const status=v.type==='aa'?a.mount?(v.vent>t?'COOLING  '+(v.vent-t).toFixed(1)+' s':'HEAT   '+Math.round(v.ciwsHeat*100)+'%'):
      v.ammo.SAM?'SURFACE TO AIR':'RELOAD  '+Math.max(0,v.refill-t).toFixed(1)+' s':
      Math.round(Math.hypot(v.speed,v.strafe)*3.6)+' km/h'+(v.air?'   MSL '+Math.round(altitude(v))+' m   '+key('KeyX')+' ×'+v.flares:'')
    fill(c,bx,h-130,w-bx-12,23);label(c,status,bx+14,h-118,white,compact&&v.air?11:12,'left')
    if(v.type==='aa'&&a.mount){
      const width=w-bx-126
      fill(c,bx+106,h-120,width,5,'#456066')
      fill(c,bx+106,h-120,width*v.ciwsHeat,5,v.ciwsHeat>.78?red:gold)
    }
    if(jet){
      fill(c,bx,h-154,w-bx-12,23)
      label(c,'THR '+Math.round(v.throttle*100)+'%',bx+14,h-142,gold,12,'left')
      fill(c,bx+84,h-145,w-bx-112,5,'#39515b')
      fill(c,bx+84,h-145,(w-bx-112)*v.throttle,5,gold)
    }
  }
  fill(c,bx,h-106,w-bx-12,94)
  label(c,v?fleet[v.type][v.model]+'   '+v.seats.map((b,i)=>b===a?'◆':b?'●':'○').join(' '):classes[a.role]+'  /  '+(a.slot+1),bx+14,h-86,white,13,'left')
  const station=a.seat?'Passenger':v?.air?'Pilot':'Driver'
  const pods=v?.type==='gunship'&&!a.seat
  const podLabel=pods&&(v.rocketReady>t?'Reload  '+(v.rocketReady-t).toFixed(1)+'s':v.ammo.Rockets<14?'Rockets  ['+key('KeyR')+']':'')
  label(c,podLabel||(a.reload||cycle!==null?'Reloading':weapon(a)||station+' · Unarmed'),bx+14,h-60,gold,15,'left')
  if(pods){
    const progress=v.rocketReady>t?14*(1-(v.rocketReady-t)/rocketSeconds):v.ammo.Rockets
    const pitch=(w-bx-43)/14
    for(let i=0;i<14;i++)fill(c,bx+14+i*pitch+(i>=7?4:0),h-46,pitch-2,4,
      i<progress?v.rocketReady>t?gold:'#92e6d4':'#38515b')
  }
  if(cycle!==null){
    fill(c,bx+14,h-46,w-bx-40,3,'#435963')
    fill(c,bx+14,h-46,(w-bx-40)*cycle,3,gold)
  }
  label(c,weapon(a)?String(ammo):'',w-24,h-60,white,16,'right')
  const hp=Math.ceil(v?v.hp:a.hp)
  fill(c,bx+14,h-33,hp*1.08,5,hp<30?red:'#77dfbc');label(c,'+ '+hp,w-24,h-31,white,14,'right')
  if(!compact&&!jet&&!a.drop&&(!interior||machineGun(a))){
    const near=m.vehicles.find(b=>b.hp&&!b.targetDrone&&dist(a,b)<12&&Math.abs(altitude(a)-altitude(b))<4)
    const hint=v?(guns(a)?.length===0?key('F2')+(v.air?' / '+key('F3'):'')+' Gunner · Hold RMB Zoom · '+key('KeyE')+' Exit':
      'LMB / '+key('Space')+' Fire · Hold RMB Zoom · '+(v.seats.length>1?key('F1')+'–'+key('F'+v.seats.length)+' Seat':key('KeyC')+' View')):
      near?key('KeyE')+' Enter '+fleet[near.type][near.model]:key('KeyF')+' Sprint · '+key('KeyG')+'/'+key('KeyH')+' Lean · '+key('KeyM')+' Map · '+(m.range?key('KeyB')+' Station':key('KeyY')+' Radio')
    fill(c,x-164,h-46,328,28);label(c,hint,x,h-32,white,12)
  }
}
function crewPresent(v){return v.seats.some(Boolean)}
