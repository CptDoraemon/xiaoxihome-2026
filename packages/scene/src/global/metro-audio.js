import {X,floor,roofAt} from './metro-layout.js'
import {clamp} from './config.js'

const street={early:0,tail:0},hall={early:.63,tail:.24},tunnel={early:.86,tail:.53}
export function roomMix(listener){
  const x=listener.x-X,y=listener.y
  if(!roofAt(x,y))return street
  return y>42||Math.abs(x)>27||y< -145?tunnel:hall
}

// Only trace sounds that will actually have a voice. End just short of
// impacts so a round striking the near face is audible on the listener's side.
export function transmission(field,listener,source,step){
  const level=floor(source.x,source.y),here=floor(listener.x,listener.y)
  const height=step?level+.45:source.z
  const cover={}
  const hit=field.clip(listener,source,listener.z,height,0,cover)
  const blocked=hit<.999
  const thin=blocked&&(cover.kind==='glass'||cover.kind==='wood')
  const floors=clamp((Math.abs(level-here)-1.5)/4.5,0,2)
  const gain=(blocked?thin?.66:step?.22:.34:1)/(1+floors*.57)
  const cutoff=(blocked?thin?3200:step?850:1250:12000)/(1+floors*1.9)
  return {gain,cutoff}
}
