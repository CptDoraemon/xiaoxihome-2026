import {X,floor,roofAt} from './metro-layout.js'
import {acousticPath} from './acoustics.js'

const street={early:0,tail:0},hall={early:.63,tail:.24},tunnel={early:.86,tail:.53}
export function roomMix(listener){
  const x=listener.x-X,y=listener.y
  if(!roofAt(x,y))return street
  return y>42||Math.abs(x)>27||y< -145?tunnel:hall
}

export const transmission=field=>acousticPath(field,{
  floor,thinCover:o=>o.kind==='glass'||o.kind==='wood'
})
