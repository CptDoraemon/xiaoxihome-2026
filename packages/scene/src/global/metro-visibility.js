import {wallHeight} from './metro-layout.js'

// Only use opaque rectangular cores. Doorways and gaps between carriages
// never become blockers. A smashed panel stops blocking on the next frame.
function core(o){
  switch(o.kind){
    case 'wall':return [0,wallHeight(o.y)]
    case 'column':case 'screen':case 'train':case 'crate':case 'ad':case 'breach':
      return [o.z,o.top]
    case 'booth':return [o.z,o.z+3.17]
  }
}

export function visibility(T,field,scene){
  const faces=[],active=[],sphere=new T.Sphere()
  for(const o of field.boxes){
    const heights=core(o)
    if(!heights)continue
    const [low,high]=heights
    const box=new T.Box3(new T.Vector3(o.l,low,-o.n),new T.Vector3(o.r,high,-o.s))
    // A central cross section stays inside the model from either side.
    // The kiosk glazing is recessed, so inset both edges.
    const inset=o.kind==='booth'?.10:.025
    for(const alongX of [false,true]){
      const width=(alongX?o.d:o.w)*.5-inset
      if(width<.4)continue
      faces.push({o,box,alongX,width,low:low+.02,high:high-.02})
    }
  }
  // The station is created after the fixed geometry and before the first
  // moving batch. Retain layer 1 for casters in the separate sun pass.
  const regions=[]
  for(const mesh of scene.children)if(mesh.isInstancedMesh&&mesh.instanceMatrix.usage!==T.DynamicDrawUsage){
    if(!mesh.boundingBox)mesh.computeBoundingBox()
    const box=mesh.boundingBox
    const c=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()).multiplyScalar(.5)
    regions.push({mesh,box,x:c.x,y:-c.z,z:c.y,w:size.x,d:size.z,h:size.y})
  }
  let cx,cy,cz,frustum
  // Require the whole box behind one opaque face. At each edge use the
  // worst projection over both near and far depths of the candidate.
  function blocked(x,y,z,w,d,h){
    const dx=x-cx,dy=y-cy,dz=z-cz
    for(let i=0;i<active.length;i++){
      const f=active[i],depth=f.sign*(f.alongX?dx:dy),r=f.alongX?w:d
      if(depth-r<=f.depth)continue
      const u=f.alongX?dy:dx,span=f.alongX?d:w
      if(u-span<=f.l*depth+Math.abs(f.l)*r||u+span>=f.r*depth-Math.abs(f.r)*r)continue
      if(dz-h>f.b*depth+Math.abs(f.b)*r&&dz+h<f.t*depth-Math.abs(f.t)*r)return true
    }
    return false
  }
  function visible(x,y,z,r){
    sphere.center.set(x,z,-y);sphere.radius=r
    return frustum.intersectsSphere(sphere)&&!blocked(x,y,z,r,r,r)
  }
  function update(camera,view){
    cx=camera.position.x;cy=-camera.position.z;cz=camera.position.y
    frustum=view;active.length=0
    for(const f of faces){
      if(f.o.gone||!view.intersectsBox(f.box))continue
      const dx=f.o.x-cx,dy=f.o.y-cy
      const v=f.alongX?dx:dy,u=f.alongX?dy:dx,depth=Math.abs(v)
      if(depth<.08)continue
      f.depth=depth;f.sign=Math.sign(v)
      f.l=(u-f.width)/depth;f.r=(u+f.width)/depth
      f.b=(f.low-cz)/depth;f.t=(f.high-cz)/depth
      active.push(f)
    }
    for(const b of regions){
      if(view.intersectsBox(b.box)&&!blocked(b.x,b.y,b.z,b.w,b.d,b.h))b.mesh.layers.enable(0)
      else b.mesh.layers.disable(0)
    }
  }
  return {update,blocked,visible}
}
