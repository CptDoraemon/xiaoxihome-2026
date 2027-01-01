import {shooterFinish} from './shot-finish.js'
import {obstruction} from './terrain.js'
export function muzzleLight(T,group,field,reduced,name='Muzzle light'){
  // Keep the light count constant. Share a single short-range bounce between
  // visible muzzles instead of changing the lighting shader for each shot.
  const bounce=new T.PointLight(0xffb160,0,5.8,2)
  bounce.name=name
  group.add(bounce)
  return function flash(muzzles,time,viewer,level=field){
    bounce.intensity=0
    if(reduced?.matches)return
    let best=0
    for(const [a,tip] of muzzles){
      const dx=tip.x-viewer.x,dy=tip.y-viewer.y,d2=dx*dx+dy*dy
      if(d2>28*28||time<a.fired||time-a.fired>=.083)continue
      const k=(1-(time-a.fired)/.083)**2*shooterFinish(a).light,score=k/(1+d2*.09)
      if(score<=best)continue
      if(level?.clip?level.clip(viewer,tip,viewer.z,tip.z)<1:obstruction(viewer,tip,viewer.z,tip.z)<1)continue
      best=score
      bounce.position.set(tip.x,tip.z,-tip.y)
      // Camera-mounted firearms are much nearer than world-scale models.
      bounce.intensity=(a.human&&d2<.8?1.65:13)*k
    }
  }
}
