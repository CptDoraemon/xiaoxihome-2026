import {shoreline} from './shoreline.js'
import {airport,bridges,runway,road,carrier} from './wake-data.js'
import {pier,slip} from './wake-elevation.js'

export function routeGoal(m,a,v){
  if(v?.route&&(v.type==='boat'||!v.landed&&m.t<55))return m.flags.find(p=>p.id===v.route)
  if(!v&&a.landing&&m.t<55&&a.landing.owner!==a.team)return a.landing
}

export function backdrop(c,m,selected,route,w,h,mapView,{label,fill,gold,blue,white}){
  const {mini}=mapView
  const {x:X,y:Y,k:s}=mapView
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
}
