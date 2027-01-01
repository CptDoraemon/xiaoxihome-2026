import {occlusion} from './visibility.js'
import {wallHeight} from './metro-layout.js'

// Only use opaque rectangular cores. Doorways and gaps between carriages
// never become blockers. A smashed panel stops blocking on the next frame.
function core(o){
  switch(o.kind){
    case 'wall':return [0,wallHeight(o.y)]
    case 'column':case 'screen':case 'train':case 'crate':case 'ad':case 'breach':
      return [o.z,o.top]
    case 'booth':return [o.z,o.z+3.17,.10] // Recessed glazing.
  }
}

export function visibility(T,field,scene){
  return occlusion(T,scene,field.boxes,core)
}
