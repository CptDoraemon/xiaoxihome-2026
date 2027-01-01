import {airport,bridges,clearOfWorks,points,road} from './wake-data.js'
import {landscape} from './wake-elevation.js'
import {cabin} from './carrier-cabin.js'
import {clipSpans,railSlide,boatObstacle} from './crossings.js'
import {dist,bearing,coast} from './config.js'
import {surface} from './elevation.js'
import {buildShell} from './wake-buildings.js'
import {slideShell} from './structures.js'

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

Object.assign(landscape,{
  interiors,buildings,cover,obstacles:[...cover,cabin],boatObstacle,
  clipSpans,
  slide(p,r,level){
    railSlide(p,r,level)
    if(Math.abs(cabin.x-p.x)<19+r&&Math.abs(cabin.y-p.y)<6+r)slideShell(cabin,p,r,level)
  }
})
