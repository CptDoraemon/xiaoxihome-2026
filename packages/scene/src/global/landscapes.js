// Physics also samples bare coordinates (terrain mesh, rays, foot IK).
// Each lazy map owns one non-overlapping east-west band. The centre band
// follows the same contract as every other band. There is no mutable "current map" to reset.
export const bandWidth=8192
const zones=new Map()
export function registerLandscape(origin,landscape){
  const band=origin/bandWidth
  if(!Number.isInteger(band)||typeof landscape.floor!=='function')
    throw Error('Expected a landscape with a floor and a valid band origin')
  if(zones.has(band)&&zones.get(band).floor!==landscape.floor)
    throw Error('Landscape band already in use: '+origin)
  zones.set(band,landscape)
  // Hot reload may replace a map's floor function in the same JS realm.
  // Only the current owner can release the band.
  return ()=>{if(zones.get(band)===landscape)zones.delete(band)}
}
export function landscapeAt(x){
  return zones.get(Math.floor(x/bandWidth+.5))
}
