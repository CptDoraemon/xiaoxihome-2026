import {floor,roofAt,X,treadAt} from './metro-layout.js'
import {boxNormal} from './surfaces.js'
import {materialEffects} from './material-effects.js'

export const materialsFX=materialEffects({floor,ceiling:(x,y)=>roofAt(x-X,y)||null})
const materials={
  wall:'stone',column:'ceramic',barrier:'stone',facade:'stone',
  wood:'wood',crate:'wood',seat:'wood',glass:'glass',train:'metal',
  turnstile:'metal',screen:'metal',locker:'metal',breach:'metal',ad:'glass',booth:'metal'
}

// Locate the struck face in station space. The collision boxes exclude trim,
// recessed ticket windows and the raised train floors.
export function surface(point,o){
  const {x,y,z}=point
  if(o?.kind==='light')return {x,y,z,nx:0,ny:0,nz:-1,type:'glass',mark:false,panel:o}
  if(!o){
    const base=floor(x,y),roof=roofAt(x-X,y)
    if(Math.abs(z-base)<.15){
      const ramp=Math.atan2(floor(x,y+.1)-floor(x,y-.1),.2)
      const train=Math.abs(Math.abs(x-X)-16)<2.13&&[55,73,91].some(v=>Math.abs(v-y)<7.89)
      const tread=treadAt(x,y)
      return {x,y,z:tread==null?base+(train?.124:.024):tread+.017,pitch:tread==null?ramp:0,nx:0,ny:0,nz:1,
        type:train||tread!=null?'metal':roof?'ceramic':'stone',mark:true}
    }
    // The HQ safety plane and vertical roof transitions are not flat ceilings.
    return {...point,z:z-.014,nx:0,ny:0,nz:-1,type:'stone',mark:Math.abs(z-roof)<.025}
  }
  const {nx,ny,nz}=boxNormal(point,o)
  let type=materials[o.kind],lift=.016
  const h=z-o.z
  if(!nz){
    if(o.kind==='train'&&nx){
      lift=.048
      if(h>1.56&&h<2.78&&Math.abs(y-o.y)<o.d*.43)type='glass'
    }else if(o.kind==='facade'&&nx&&h>.72&&h<3.35){
      type='glass';lift=.085
    }else if(o.kind==='booth'&&h>1.47&&h<3.14){
      type='glass'
      const side=Math.abs(nx?y-o.y:x-o.x)
      if(side>.1&&side<2.22)lift=-.021
    }else if(o.kind==='wall'||o.kind==='column'||o.kind==='ad'||o.kind==='wood'||o.kind==='breach')lift=.058
    else if(o.kind==='turnstile')lift=nx?.065:.119
    else lift=.036
  }else if(nz>0&&o.kind==='turnstile')lift=.096
  return {x:x+nx*lift,y:y+ny*lift,z:z+nz*lift,nx,ny,nz,type,mark:o.kind!=='glass',
    panel:o.breakable?o:undefined}
}
