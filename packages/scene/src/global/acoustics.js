import {clamp} from './config.js'

// Bind geometry once per match. Source and listener use map coordinates.
export function acousticPath(field,{floor,thinCover=()=>false}){
  return transmission.bind(null,field,floor,thinCover)
}

// Only trace sounds that will actually have a voice. End just short of
// impacts so a round striking the near face is audible on the listener's side.
function transmission(field,floor,thinCover,listener,source,step){
  const level=floor(source.x,source.y),here=floor(listener.x,listener.y)
  const height=step?level+.45:source.z
  const cover={}
  const hit=field.clip(listener,source,listener.z,height,0,cover)
  const blocked=hit<.999
  const thin=blocked&&thinCover(cover)
  const floors=clamp((Math.abs(level-here)-1.5)/4.5,0,2)
  const gain=(blocked?thin?.66:step?.22:.34:1)/(1+floors*.57)
  const cutoff=(blocked?thin?3200:step?850:1250:12000)/(1+floors*1.9)
  return {gain,cutoff}
}
