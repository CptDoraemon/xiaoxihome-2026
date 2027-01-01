const standard={marks:48,impacts:44,bursts:3,chips:3.8,debris:16}
const economy={marks:24,impacts:22,bursts:1,chips:6,debris:9}
export const effectBudget=view=>view?.economy?economy:standard

// Projected sizes use the actual render target, including dynamic resolution
// and zoom. Keep the previous model between thresholds to avoid flicker.
export function renderDetail(){
  const fine=new WeakSet(),distant=new WeakSet()
  const viewer={x:0,y:0,z:0}
  let forward,actorDepth,vehiclePixels
  const view={viewer,update,detailed,farVehicle}
  function update(camera,height,quality,zoom=0){
    viewer.x=camera.position.x;viewer.y=-camera.position.z;viewer.z=camera.position.y
    forward=camera.matrixWorld.elements
    view.focal=.5*height*camera.projectionMatrix.elements[5]
    const high=quality==='High',low=quality==='Performance'
    view.economy=low
    view.range=(low?59:high?128:98)+182*zoom
    actorDepth=1.8*view.focal/(high?32:low?78:54)
    vehiclePixels=low?31:high?12:19
  }
  function detailed(a,z){
    const depth=(viewer.x-a.x)*forward[8]+(viewer.z-z-1)*forward[9]+(a.y-viewer.y)*forward[10]
    if(depth<actorDepth)fine.add(a)
    else if(depth>actorDepth*1.15)fine.delete(a)
    return fine.has(a)
  }
  function farVehicle(b,d,eligible){
    const size=view.focal*(b.air?15:b.type==='tank'||b.type==='boat'?8:5)/Math.max(1,d)
    if(eligible&&d>view.range*1.72&&size<vehiclePixels*(distant.has(b)?1.18:1)){
      distant.add(b)
      return true
    }
    distant.delete(b)
    return false
  }
  return view
}
