import {friendly,hostile,teamColor} from './factions.js'
import {crew} from './vehicles.js'

export const defaultView={x:0,y:0,halfWidth:1200,halfLength:1200}

// North-up minimaps can share the static drawing across frames. Cache just
// the visible neighbourhood plus a pan margin, never an entire large map.
export function cachedBackdrop(paint,revision){
  const layers=new WeakMap()
  return (c,m,selected,route,w,h,view,style)=>{
    const doc=c.canvas?.ownerDocument
    if(!view.mini||!doc||!w||!h)return paint(c,m,selected,route,w,h,view,style)
    const {k}=view,{x,y}=m.me,key=revision(m)
    let layer=layers.get(m.field)
    const pad=64
    if(!layer||layer.key!==key||layer.w!==w||layer.h!==h||layer.k!==k||
       Math.abs(x-layer.x)*k>=pad||Math.abs(y-layer.y)*k>=pad){
      const canvas=layer?.canvas??doc.createElement('canvas')
      canvas.width=Math.ceil(w)+2*pad;canvas.height=Math.ceil(h)+2*pad
      const ctx=canvas.getContext('2d')
      if(!ctx)return paint(c,m,selected,route,w,h,view,style)
      paint(ctx,m,selected,route,canvas.width,canvas.height,
        projection(m,canvas.width,canvas.height,true),style)
      layer={canvas,w,h,k,x,y,key}
      layers.set(m.field,layer)
    }
    const sx=(layer.canvas.width-w)/2+(x-layer.x)*k
    const sy=(layer.canvas.height-h)/2-(y-layer.y)*k
    c.drawImage(layer.canvas,sx,sy,w,h,0,0,w,h)
  }
}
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
  return {k,x:u=>w/2+(u-cx)*k,y:v=>h/2-(v-cy)*k-(mini?0:9),mini,view,width:w}
}

// Maps draw their own backgrounds and captions. Keep visibility, faction
// colours, clickable spawn diamonds and order markers consistent here.
export function overlay(c,m,team,base,{x,y,k,mini,view,width:mapWidth},style){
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
  if(!mini&&view?.smoke){
    const {helper,min,max}=view.smoke
    const px=x(helper.x),py=y(helper.y)
    c.save()
    c.strokeStyle='#c4f1f2';c.lineWidth=1.5;c.setLineDash([4,5])
    c.beginPath()
    for(const r of [min,max]){
      c.moveTo(px+r*k,py);c.arc(px,py,r*k,0,Math.PI*2)
    }
    c.fillStyle='#a0e7e716';c.fill('evenodd');c.stroke()
    c.fillStyle='#112933ed';c.fillRect(px-24,py+8,48,14)
    text(c,'SMOKE',px,py+15,'#c4f1f2',10)
    c.restore()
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
    if(style.paired){
      // Keep the dot on the exact target position. Extend labels outwards so
      // the two identifiers remain legible even at the overview scale.
      const other=sites[0]===p?sites[1]:sites[0]
      const left=other?p.x<other.x||p.x===other.x&&p===sites[0]:px>mapWidth/2
      const tone=p.armedAt!=null?gold:tint
      const width=mini?22:28,height=mini?15:19
      if(px<0||px>mapWidth)continue
      const edge=left?px<width+4:px>mapWidth-width-4
      const cx=edge?Math.max(width/2,Math.min(mapWidth-width/2,px)):px+(left?-1:1)*(width/2+4)
      const cy=edge?py+(left?-1:1)*(height/2+4):py
      rect(px-2,py-2,4,4,tone)
      rect(cx-width/2,cy-height/2,width,height,tone)
      rect(cx-width/2+1.5,cy-height/2+1.5,width-3,height-3,inner)
      text(c,p.id,cx,cy,white,mini?10:12)
      const arrow=mini&&level?.(me,p)
      if(arrow)text(c,arrow,cx,cy-14,white,12)
      continue
    }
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
