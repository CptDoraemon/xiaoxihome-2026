import {airport,carrier,points,runway,slips} from './wake-data.js'
import {bearing,deck} from './config.js'
import {addVehicle} from './vehicles.js'

export function airService(m,v,side){
  return !side&&deck(v)||m.flags[3]?.owner===side&&Math.abs(airport.side(v.x,v.y)-27)<41&&Math.abs(airport.along(v.x,v.y)-100)<170
}

export function pads(m){
  function add(base,type,x,y,route){
    const air=type==='jet'||type==='lift'||type==='gunship'
    let yaw
    if(air&&base.id==='D')yaw=runway.yaw
    if(type==='aa'&&base===carrier)yaw=Math.sign(x)*Math.PI/2
    if(type==='boat'&&route)yaw=bearing({x:base.x+x,y:base.y+y},points.find(p=>p.id===route))
    addVehicle(m,base,type,x,y,{route,yaw,priority:air&&base!==carrier?1:2,teamLock:air?(base===carrier?0:1):undefined})
  }
  for(const offset of [-62,-20])add(carrier,'jet',offset,carrier.runwayY)
  add(carrier,'gunship',12,12);add(carrier,'lift',45,12)
  const d=m.flags[3]
  function stand(type,n,s){
    const q=airport.at(n,s)
    add(d,type,q.x-d.x,q.y-d.y)
  }
  stand('jet',48,175);stand('jet',48,202)
  stand('gunship',16,64);stand('lift',16,100)
  for(const [i,x] of slips.entries())add(carrier,'boat',x,-carrier.halfWidth-13,i<2?'F':'A')
  for(const p of m.flags){
    add(p,'jeep',6,0,p.id==='D'?'B':undefined)
    if(p.id==='D')add(p,'jeep',-6,0,'C')
    if(p.i&&p.i!==5)add(p,'tank',-11,2,p.id==='D'?'C':undefined)
    if(p.i===2)add(p,'aa',-16,11)
    if(p===d)stand('aa',-17,-14)
  }
  for(const end of [-1,1])add(carrier,'aa',end*(carrier.halfLength-6),10)
}
