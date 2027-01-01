import {clamp,dist,bearing} from './config.js'
import {weatherAt} from './weather.js'
import {vehicleTeam} from './vehicles.js'
import {teamColor,hostile,friendly} from './factions.js'
import {jetPanel} from './jet.js'

const cyan='#91f6dd',amber='#ffce70',coral='#ff8664'
function text(c,str,x,y,color=cyan,px=11){
  c.fillStyle=color;c.textBaseline='middle';c.textAlign='center'
  c.font='bold '+px+'px Consolas, monospace'
  c.fillText(str,x,y)
}
function circle(c,x,y,r){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.stroke()
}
function line(c,x,y,x1,y1){
  c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()
}
export function strain(c,w,h,v,reduced){
  if(reduced||v?.type!=='jet')return
  const g=v.gLoad??1,stress=clamp((Math.abs(g-1)-3)/6,0,1)
  if(!stress)return
  const fade=c.createRadialGradient(w*.5,h*.5,h*.11,w*.5,h*.5,Math.hypot(w,h)*.52)
  const tone=g>0?'#050b13':'#8b180c'
  fade.addColorStop(0,tone+'00');fade.addColorStop(.74,tone+'cc');fade.addColorStop(1,tone)
  c.save();c.globalAlpha=stress*.83;c.fillStyle=fade;c.fillRect(0,0,w,h);c.restore()
}

// The central screen toggles between the stores page and a heading-up scope.
// Both fit in the physical bezel at the lower edge of the cockpit.
function radarPage(c,m,w,h,alert,key,third){
  const p=jetPanel(w,h),overlay=third||!p.wide
  const a=m.me,v=a.v,night=!m.range&&weatherAt(m.t).dusk
  if(overlay&&!v.radar)return
  const centre=overlay?Math.min(w*.4,194):p.centre,height=overlay?Math.min(78,h*.2):p.height
  const cx=overlay?centre/2+10:w/2,y=overlay?(w<660?180:66)+height*.5:p.y
  c.save()
  if(night&&!overlay){
    c.shadowColor='#3effca';c.shadowBlur=10*night
    c.strokeStyle='#61e8bf';c.globalAlpha=.65*night
    for(const i of [-1,0,1]){const width=i?p.width:p.centre
      c.strokeRect(cx+i*p.offset-width/2,y-height/2,width,height)}
    c.globalAlpha=1;c.shadowBlur=0
  }
  if(v.radar){
    const r=Math.min(height*.43,centre*.19),left=cx-centre*.28,right=cx+centre*.2
    c.fillStyle='#041c21';c.fillRect(cx-centre/2,y-height/2,centre,height)
    c.strokeStyle='#306564';c.lineWidth=1
    circle(c,left,y,r);circle(c,left,y,r*.5)
    line(c,left-r,y,left+r,y);line(c,left,y-r,left,y+r)
    c.strokeStyle=friendly.hud;line(c,left-4,y+3,left,y-4);line(c,left+4,y+3,left,y-4)
    for(const b of m.vehicles){
      if(!b.hp||!b.air||b===v||!b.targetDrone&&!b.seats.some(Boolean))continue
      const d=dist(v,b)/850
      if(d>1)continue
      const az=bearing(v,b)-v.yaw
      c.fillStyle=teamColor(vehicleTeam(b),m.team)
      c.fillRect(left+r*d*Math.sin(az)-2,y-r*d*Math.cos(az)-2,4,4)
    }
    if(alert){
      c.strokeStyle=alert.count?coral:amber;c.lineWidth=2
      line(c,left,y,left+r*Math.sin(alert.az),y-r*Math.cos(alert.az))
    }
    text(c,centre<170?'850 M':'AIR  /  850 M',right,y-height*.29)
    text(c,alert?alert.clock+' O’CLOCK':'CLEAR',right,y,alert?amber:cyan,centre<170?9:11)
    text(c,'FLR '+v.flares+'   '+Math.ceil(v.hp)+'%',right,y+height*.28,cyan,centre<170?9:11)
  }
  if(!overlay)text(c,key('KeyN')+'  '+(v.radar?'STORES':'RADAR'),cx,y-height*.5-9,cyan,10)
  c.restore()
}

export function airOverlay(c,w,h,m,camera,T,third,alert,track,key){
  const a=m.me,v=a.v,cx=w/2,cy=h/2,compact=w<870||h<520
  c.save();c.lineWidth=1.6;c.shadowColor='#031a23';c.shadowBlur=3
  if(v.type==='jet'){
    const g=v.gLoad??1
    if(!compact||Math.abs(g)>4){
      const x=compact?cx-134:cx+141
      c.fillStyle='#08202acf';c.fillRect(x-27,76,54,24)
      text(c,g.toFixed(1)+' G',x,88,Math.abs(g)>4?amber:cyan,12)
    }
    radarPage(c,m,w,h,alert,key,third)
  }
  if(track){
    const {b,z,d,closing,lead}=track
    const project=(x,y,z)=>{
      const p=new T.Vector3(x,z,-y).project(camera)
      if(p.z<1&&Math.abs(p.x)<.96&&Math.abs(p.y)<.96)return [cx*(1+p.x),cy*(1-p.y)]
    }
    const current=project(b.x,b.y,z)
    if(current&&(third||current[1]<h*.69)){
      const [x,y]=current
      c.strokeStyle=hostile.hud
      for(const i of [-1,1])for(const j of [-1,1]){
        line(c,x+i*15,y+j*15,x+i*7,y+j*15)
        line(c,x+i*15,y+j*15,x+i*15,y+j*7)
      }
      // Keep identification above the aircraft, away from ground target labels.
      const lineY=y+(y>164?-31:31),lineX=clamp(x,68,w-68)
      c.fillStyle='#071d29cf';c.fillRect(lineX-59,lineY-10,118,20)
      text(c,Math.round(d)+'m  '+(closing>=0?'+':'')+Math.round(closing)+'m/s',lineX,lineY,hostile.hud)
      if(lead){
        const p=project(lead.x,lead.y,lead.z)
        if(p){
          c.strokeStyle=cyan
          const length=Math.hypot(x-p[0],y-p[1])
          if(length>24){
            const dx=(p[0]-x)/length,dy=(p[1]-y)/length
            line(c,x+dx*16,y+dy*16,p[0]-dx*7,p[1]-dy*7)
          }
          circle(c,p[0],p[1],6)
        }
      }
    }
  }
  if(alert){
    const tint=alert.count?coral:amber
    const r=compact?48:88,y=cy-(compact?42:63)
    const msg=(alert.level===3?'BREAK':alert.level===2?'MISSILE':'LOCK')+
      '  /  '+alert.clock+' O’CLOCK  /  '+Math.round(alert.range)+' m'+(alert.count?'  '+key('KeyX'):'')
    c.fillStyle='#0a1722e8';c.fillRect(cx-132,y-11,264,22)
    text(c,msg,cx,y,tint,compact?10:11)
    c.translate(cx,cy);c.rotate(alert.az)
    c.strokeStyle=tint;c.lineWidth=3
    c.beginPath();c.arc(0,0,r,-1.82,-1.32);c.stroke()
    line(c,-7,-r-4,0,-r-12);line(c,0,-r-12,7,-r-4)
  }
  c.restore()
}

// Match the depth of the gun cue to the target, including camera parallax.
export function bore(a,lead){
  const flat=lead.length*Math.cos(a.pitch)
  return {x:a.x+Math.sin(a.yaw)*flat,y:a.y+Math.cos(a.yaw)*flat,z:lead.height+lead.length*Math.sin(a.pitch)}
}
