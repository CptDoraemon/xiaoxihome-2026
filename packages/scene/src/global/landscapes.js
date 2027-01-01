// Physics also samples bare coordinates (terrain mesh, rays, foot IK).
// Each lazy map owns one non-overlapping east-west band. The centre band
// is the outdoor fallback. There is no mutable "current map" to reset.
export const bandWidth=8192
const zones=new Map()
export function registerLandscape(origin,landscape){
  const band=origin/bandWidth
  if(!Number.isInteger(band)||!band||typeof landscape.floor!=='function')
    throw Error('Expected a landscape with a floor and a nonzero band origin')
  if(zones.has(band)&&zones.get(band).floor!==landscape.floor)
    throw Error('Landscape band already in use: '+origin)
  zones.set(band,landscape)
}
export function landscapeAt(x){
  if(Math.abs(x)<bandWidth/2)return
  return zones.get(Math.floor(x/bandWidth+.5))
}
