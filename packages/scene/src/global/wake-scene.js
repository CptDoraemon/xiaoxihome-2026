import {carrier} from './wake-data.js'
import {water} from './wake-water.js'
import {island,scanner,radar} from './island.js'
import {flightLine} from './flightline.js'
import {residue} from './residue.js'
import {weather} from './weather.js'

function boatArm(p){
  const dx=Math.max(0,Math.abs(p.x-carrier.x)-carrier.halfLength)
  const dy=Math.max(0,Math.abs(p.y-carrier.y)-carrier.halfWidth)
  return Math.max(4.1,Math.min(13,Math.hypot(dx,dy)-2))
}

export const terrain={
  water,build:island,grass:true,breakables:true,residue,weather,boatArm,
  draw(parts,m,camera,view,visible,time){
    if(visible(scanner,9))radar(parts,time)
    flightLine(parts,time,camera,m.vehicles)
  }
}
