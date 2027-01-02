import {landscapeAt} from './landscapes.js'

// Projectiles and swimmers query the floor. Ground may include raised
// surfaces such as a crossing above water. Unregistered space is flat.
export function terrainHeight(x,y){
  return landscapeAt(x)?.floor(x,y)??0
}
export function ground(x,y){
  const zone=landscapeAt(x)
  return zone?.ground?.(x,y)??zone?.floor(x,y)??0
}
// Boats, occupants and swimmers follow the sea under a span.
export const surface=o=>o.type==='boat'||o.v?.type==='boat'||o.swim&&!o.v?
  terrainHeight(o.x,o.y):ground(o.x,o.y)
export const altitude=o=>surface(o)+(o.z||0)
export function groundPitch(x,y,yaw,span,height=ground){
  const dx=Math.sin(yaw)*span*.5,dy=Math.cos(yaw)*span*.5
  return Math.atan2(height(x+dx,y+dy)-height(x-dx,y-dy),span)
}