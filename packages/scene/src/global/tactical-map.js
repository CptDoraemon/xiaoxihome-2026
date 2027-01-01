import {friendly,hostile,teamColor} from './factions.js'
import {crew} from './vehicles.js'

export const defaultView={x:0,y:0,halfWidth:1200,halfLength:1200,homeX:-125,homeY:98}
export const mapScale=(w,h,zoom=1)=>Math.max(.015,Math.min(w/1780,(h-75)/1320))*zoom
export function locate(view,w,h,x,y){
  const s=(view.scale||mapScale)(w,h,view.zoom)
  return {x:view.x+(x-w/2)/s,y:view.y-(y-h/2+9)/s}
}

// Drawing, hit testing and zoom share the same world origin and inset.
export function projection(m,w,h,mini,view){
  const field=m.field?.view??defaultView
  const scale=view?.scale??field.scale??mapScale
  const k=mini?(field.miniScale?.(w,h)??.32):scale(w,h,view?.zoom)
  const cx=mini?m.me.x:view?.x??field.homeX??field.x
  const cy=mini?m.me.y:view?.y??field.homeY??field.y
  return {k,x:u=>w/2+(u-cx)*k,y:v=>h/2-(v-cy)*k-(mini?0:9),mini,view}
}

// Maps draw their own backgrounds and captions. Keep visibility, faction
// colours, clickable spawn diamonds and order markers consistent here.
export function overlay(c,m,team,base,{x,y,mini,view},style){
  const {text,white,gold,inner,sites,caption,unitsOnTop}=style
  const me=m.me,level=m.field?.levelArrow
  function rect(px,py,w,h,color){
    c.fillStyle=color;c.fillRect(px,py,w,h)
  }
  function units(){
    if(!m.t&&!style.previewUnits)return
    for(const a of m.units){
      if(a===me&&!style.previewUnits||!a.hp&&!a.down||a.team!==team&&!(a.mark>m.t))continue
      const selected=a===base?.unit,r=selected?4:2,px=x(a.x),py=y(a.y)
      if(selected)rect(px-r-1,py-r-1,r*2+2,r*2+2,gold)
      rect(px-r,py-r,r*2,r*2,teamColor(a.team,team))
      if(level&&a.team===team&&me.hp&&(selected||!mini&&a.squad===me.squad)){
        const arrow=level(me,a)
        if(arrow)text(c,arrow,px,py-8,white,10)
      }
    }
  }
  for(const v of m.vehicles)if(v.hp){
    const occupants=crew(v)
    if(occupants==null||occupants===team||v.mark>m.t)
      rect(x(v.x)-3,y(v.y)-3,6,6,teamColor(occupants??v.model,team))
  }
  if(!unitsOnTop)units()
  const hits=[]
  for(const p of sites){
    const px=x(p.x),py=y(p.y),r=style.radius-(mini?5:0)
    hits.push({x:px,y:py,p})
    const tint=teamColor(p.hq?p.team:p.owner,team)
    c.save();c.translate(px,py);c.rotate(.785)
    rect(-r,-r,2*r,2*r,tint);rect(2-r,2-r,2*r-4,2*r-4,inner)
    if(p===base||!p.hq&&base?.id===p.id){
      c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(-r-4,-r-4,2*r+8,2*r+8)
    }
    c.restore()
    text(c,p.id,px,py,white,style.font-(mini?4:0))
    if(mini&&!p.hq){
      const arrow=level?.(me,p)
      if(arrow)text(c,arrow,px+14,py,white,13)
    }
    if(!mini)caption(p,px,py,tint)
  }
  if(unitsOnTop)units()
  if(me.hp&&(m.t||mini&&style.previewUnits)){
    c.save();c.translate(x(me.x),y(me.y));c.rotate(me.yaw)
    c.fillStyle=friendly.hud;c.strokeStyle=white;c.lineWidth=1.5
    c.beginPath();c.moveTo(0,-(style.playerTip??10));c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath();c.fill();c.stroke();c.restore()
  }
  for(const p of [m.command,m.ping,view?.pin])if(p&&(p===view?.pin||p.until>m.t)){
    const px=x(p.x),py=y(p.y),tint=p===m.ping?hostile.hud:p===m.command?friendly.hud:gold
    c.strokeStyle=tint;c.lineWidth=2;c.beginPath();c.arc(px,py,mini?6:style.pinRadius??11,0,Math.PI*2);c.stroke()
    if(!mini)text(c,p.label||'PIN',px,py-2*(style.pinRadius??11)+2,tint,12)
  }
  return hits
}
