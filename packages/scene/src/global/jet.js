import {clamp} from './config.js'

// Dashboard dimensions in CSS pixels, shared by the 3D bezels and HUD.
export function jetPanel(w,h){
  const wide=w>=960&&h>=520
  const span=wide?Math.min(w-536,h*1.18):w*.74
  return {wide,offset:span*.387,width:span*.222,height:h*.157,centre:span*.46,y:h*.883}
}

// Retract according to clearance above the deck / runway. This animation
// never changes lift, ground contact or the point at which the jet takes off.
export function gearExtension(v){
  const k=clamp((v.z-1)/23,0,1)
  return 1-k*k*(3-2*k)
}

const alloy=0xb3bdb9,iron=0x43515a,black=0x1d242b
const half=Math.PI/2
export function landingGear(p,v,near,paint){
  const down=gearExtension(v)
  if(!down)return
  for(const side of [-1,0,1]){
    const x=side*.96,y=side?-1.56:3.01
    const angle=(1-down)*half
    // Nose wheel folds aft. The two main struts tuck toward the keel.
    p.joint(x,y,1.17,0,side?0:-angle,-side*angle,()=>{
      p.tube(0,0,-.409,.112,.112,.84,alloy)
      p.tube(0,0,-.83,.66,.66,.28,black,0,0,half)
      if(!near)return
      p.tube(0,0,-.224,.173,.173,.387,iron)
      p.tube(0,.125,-.281,.081,.081,.618,alloy,0,.42)
      for(const s of [-1,1]){
        p.tube(s*.148,0,-.83,.379,.379,.026,alloy,0,0,half)
        p.tube(s*.168,0,-.83,.214,.214,.027,iron,0,0,half)
      }
    })
    if(near&&side){
      const door=down*1.17
      p.box(x+side*(.36-.28*Math.cos(door)),y,.91-.28*Math.sin(door),.56,1.12,.05,paint,0,0,side*door)
    }
  }
}

// Smooth servo motion in render time. Sample the real pilot controls, without
// feeding visual deflections back into the flight simulation or its RNG.
const surfaces=new WeakMap()
export function deflection(v,t){
  const input=v.seats[0]?.input
  let q=surfaces.get(v)
  if(!q||t<q.t){
    q={pitch:0,roll:0,yaw:0,t}
    surfaces.set(v,q)
  }
  const k=1-Math.exp(-18*(t-q.t))
  q.pitch+=((input?.pitch||0)*.34-q.pitch)*k
  q.roll+=((input?.roll||0)*.38-q.roll)*k
  q.yaw+=((input?.r||0)*.34-q.yaw)*k
  q.t=t
  return q
}
