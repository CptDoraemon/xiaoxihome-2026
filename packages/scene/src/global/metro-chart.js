import {rooms,X,floor,baseAt} from './metro-layout.js'
import {teamColor} from './factions.js'
import {projection,overlay} from './tactical-map.js'
const gold='#ffcf6e',white='#f5fbf8'
export const levels={A:'L0',B:'L−1',C:'L−2'}
export function levelArrow(a,b){
  // Compare the floors, not the soldier's pose or jump height.
  const dz=(b.floor??floor(b.x,b.y))-floor(a.x,a.y)
  return dz>2?'↑':dz< -2?'↓':''
}
export const metroScale=(w,h,zoom=1)=>Math.min((w-32)/158,(h-54)/405)*zoom
function text(c,s,x,y,ink=white,size=12,align='center'){
  c.fillStyle=ink;c.font='bold '+size+'px Arial,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
}
export function plan(c,m,team,base,w,h,mini,view){
  const field=m.metro
  const color=t=>teamColor(t,team)
  const mapView=projection(m,w,h,mini,view)
  const {x,y,k}=mapView
  function rect(left,top,width,height,paint){c.fillStyle=paint;c.fillRect(left,top,width,height)}
  rect(0,0,w,h,'#091e2b')
  for(let j=-220;j<=220;j+=20){
    rect(x(X+j),0,1,h,'#84b5b716')
    rect(0,y(j),w,1,'#84b5b716')
  }
  for(const [l,r,s,n] of rooms){
    const tone=l>=29||r<=-27?'#376775':s>42?'#38576a':n< -40?'#716459':'#4c6567'
    rect(x(X+l),y(n),(r-l)*k,(n-s)*k,tone)
  }
  for(const b of field.boxes){
    if(b.gone||b.kind==='wall')continue
    rect(x(b.l),y(b.n),Math.max(1,b.w*k),Math.max(1,b.d*k),b.kind==='breach'&&field.armed?gold:'#152b39')
  }
  for(const p of field.bases)rect(x(X-22),y(p.y+16),44*k,32*k,color(p.team)+'60')
  for(const p of m.flags){
    rect(x(p.x-p.width/2),y(p.y+p.length/2),p.width*k,p.length*k,color(p.owner)+'35')
    c.strokeStyle=color(p.owner);c.lineWidth=1;c.strokeRect(x(p.x-p.width/2),y(p.y+p.length/2),p.width*k,p.length*k)
  }
  if(field.armed){
    const gate=field.boxes.find(b=>b.kind==='breach')
    const px=x(gate.x),py=y(gate.y),ink=field.open?'#66f8ce':gold
    if(field.open){
      // The line follows the unlocked fourth stair, from the hall to C.
      c.strokeStyle=ink;c.lineWidth=mini?2:3
      c.beginPath();c.moveTo(px,y(14));c.lineTo(px,y(44));c.lineTo(x(X+11),y(46));c.stroke()
    }else rect(x(gate.l),py-2,Math.max(4,gate.w*k),4,ink)
    c.beginPath();c.arc(px,py,mini?4:6,0,Math.PI*2)
    c.fillStyle='#0b2130';c.fill();c.strokeStyle=ink;c.lineWidth=2;c.stroke()
    if(!mini){
      const tx=px+Math.max(16,12*k),ty=y(32)
      c.lineWidth=1;c.beginPath();c.moveTo(px+5,py-4);c.lineTo(tx,ty);c.stroke()
      rect(tx,ty-9,94,18,'#091e2bf5')
      text(c,field.open?'NORTH  ·  OPEN':'BREACH HERE',tx+47,ty,ink,10)
    }
  }
  if(!mini&&w>460){
    for(const [label,l,n] of [['EAST SERVICE',42,60],['WEST ALLEY',-40,-124],['ESCALATORS',-8,33],['CAFÉ ROW',-23,-105]]){
      const left=l<0,dx=left?-1:1
      c.strokeStyle='#789295';c.beginPath();c.moveTo(x(X+l),y(n));c.lineTo(x(X+l)+dx*23,y(n)-9);c.stroke()
      text(c,label,x(X+l)+dx*28,y(n)-9,'#93b6bf',10,left?'right':'left')
    }
    text(c,'N  ↑',w-32,24)
  }
  return overlay(c,m,team,base,mapView,{
    sites:[...field.bases,...m.flags],text,white,gold,inner:'#0b2130',
    radius:13,font:12,unitsOnTop:true,pinRadius:10,playerTip:9,
    caption(p,px,py,tint){
      const left=p.id==='C'||p.id==='A'
      const dx=left?-1:1
      const width=p.hq?95:114
      rect(px+(left?-width-22:22),py-10,width,20,'#091e2bf2')
      text(c,p.hq?p.name:levels[p.id]+'   '+p.name,px+dx*(22+width/2),py,tint,12)
    }
  })
}
export function status(c,m,w){
  const a=m.me,field=m.metro
  const box=(x,y,a,b,color='#061d2bef')=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
  const level=floor(a.x,a.y)
  const zone=a.x-X>29?'EAST SERVICE':a.x-X< -28?'WEST ALLEY':baseAt(a)===1?'TUNNEL HQ':baseAt(a)===0?'OFFICES HQ':
    a.y>21&&a.y<46?a.x-X< -15?'WEST STAIRS':'ESCALATORS':level<=3?'PLATFORM':level>=15?'CAFÉ STREET':'TICKET HALL'
  const code=level>=15?levels.A:level<=3?levels.C:level===9?levels.B:level>9?'L0 / L−1':'L−1 / L−2'
  const msg=field.armed&&!field.open?'BREACH AVAILABLE   /   B NORTH':field.dark?'EMERGENCY POWER':
    code+'   ·   '+(a.y< -19&&a.y> -52&&Math.abs(a.x-X)<20?'STREET ACCESS':zone)
  if(w>=700){box(13,63,214,23);text(c,msg,120,75,gold,11)}
}
export const cameras=[-73,0,73].flatMap((y,i)=>[-1,1].map(s=>{
  const dx=(i===2?2:8)*s
  return {name:'ABC'[i]+'  /  '+(s<0?'01':'02'),x:X+dx,y:y+s*13,z:floor(X,y)+4.6,
    pitch:-.26,yaw:Math.atan2(-dx,-s*13),roll:0,fov:79}
}))
