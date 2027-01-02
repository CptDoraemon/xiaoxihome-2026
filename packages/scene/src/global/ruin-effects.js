// Visual only. Use absolute event ages for rewind, pause and round reset.
// Particles borrow the existing billboard batches, never the gameplay RNG.
export function ruinEffects(p,m,camera,time,{dust,burn,drift}){
  if(!time)return
  const floor=m.field.floor,eye=camera.position
  for(const b of m.field.structures){
    const age=time-(b.gone?b.brokenAt:b.crackedAt)
    if(!Number.isFinite(age)||age<0||age>=(b.gone?burn:1.25)||!b.gone&&b.crackedAt==null)continue
    const d=Math.hypot(eye.x-b.x,eye.z+b.y)
    if(d>96)continue
    const seed=b.structure*2.37
    if(!b.gone){
      // A flake and a short train of powder fall from each exposed seam.
      if(d>47)continue
      for(let j=0;j<12;j++){
        const side=j%2?-1:1,k=.291*Math.sin(j*7+seed)
        const t=age-.083*(j%4)
        if(t<0||t>=1)continue
        const x=b.x+(j%4<2?side*(b.w*.5+.18+t*.37):k*b.w)
        const y=b.y+(j%4<2?k*b.d:side*(b.d*.5+.18+t*.37))
        const z=b.top-1.14-t*t*5.5
        if(z<floor(x,y))continue
        p.box(x,y,z,.18,.06,.117,j%3?0xdbaa7c:0xead1b0,j,t*6,2*t)
        p.puff(x,y,z+.24,.58+t,.28*(1-t),.81+t,dust)
      }
      continue
    }
    if(age<.32)continue
    if(age<3.51&&d<66)for(let j=0;j<10;j++){
      const t=(age-.35-(j%3)*.118)/2.91
      if(t<=0||t>=1)continue
      const a=j*2.4+seed,r=.312+.497*(1-(1-t)**3)
      const x=b.x+Math.sin(a)*b.w*r+drift*t,y=b.y+Math.cos(a)*b.d*r
      const w=1.02+3.1*Math.sqrt(t)
      p.puff(x,y,floor(x,y)+.232+t*.712,w,.359*(1-t*t),w*.516,dust)
    }
    // Two low pockets of fire at the charred beams. The cross passage
    // remains readable while ash rises and drifts away from the opening.
    const fade=Math.min(1,(age-.32)*2.64,(burn-age)/5.5)
    for(const s of [-1,1]){
      const x=b.x+s*(b.fireOffset?.x??b.w*.246),y=b.y+s*(b.fireOffset?.y??b.d*.212),h=floor(x,y)+.217
      flamePocket(p,x,y,h,d,age,seed,s,fade,drift)
    }
  }
}

function flamePocket(p,x,y,h,d,age,seed,s,fade,drift){
  const phase=age+seed+3.39*s
  if(d<68){
    for(let j=-1;j<=1;j++){
      const wave=Math.sin(phase*8+j*3.6)+.53*Math.sin(phase*11+j)
      const size=(.694+wave*.152)*fade
      p.puff(x+j*.26+wave*.056,y,h+size*.4,size,2+.866*fade,size*1.65,0xff590c)
    }
    p.puff(x,y,h,2.782,4+fade*.34,2.564,0xff961f)
    if(d<36)for(let j=0;j<3;j++){
      const t=(age*.752+j*.333+seed)%1,r=.036*(1-t)*fade
      p.glow(x+.366*Math.sin(phase*3+j)+.418*t,y+.227*Math.cos(phase+j),
        h+.16+t*1.421,r,r,r*2.3,0xffab35)
    }
  }
  for(let j=0;j<4;j++){
    const t=(age*.288+j*.25+seed+s+1)%1
    const size=.827+1.83*t
    p.puff(x+drift*t*t+.186*Math.sin(phase+j),y+t*.51,h+.34+t*3.131,
      size,fade*.365*(1-t),size*1.39,0x443941)
  }
}

// Scenery fires never enter the damage or smoke-occlusion lists.
export function coverEffects(p,m,camera,time,sites,duration){
  if(!time||!m.field.props)return
  for(const [i,state] of m.field.props.entries()){
    if(!state.stage)continue
    const age=time-state.changed
    if(age<0||age>=duration)continue
    const {x,y,z}=sites[i]
    const d=Math.hypot(x-camera.position.x,y+camera.position.z)
    if(d>96)continue
    if(age<.62&&d<41)for(let j=0;j<9;j++){
      const h=state.point.z+age*(2.3+Math.cos(j*2.41))-7.1*age*age
      if(h<z-.66)continue
      p.box(state.point.x+age*Math.sin(j*17)*1.7,state.point.y+age*Math.cos(j*7)*1.9,
        h,.066,.012,.081,j%3?0x9cc3c5:0x536871,age*8,j+age*17,j*2)
    }
    if(state.stage===2){
      const fade=Math.min(1,age*4,(duration-age)/4)
      flamePocket(p,x,y,z,d,age,i*2.2,1,fade,1.97)
      if(d<58)for(let j=0;j<5;j++){
        const t=(age*.391+j*.2)%1,r=.683+t*1.71
        p.puff(x+t*t*1.29,y+.19*Math.cos(j+age),z+.46+t*2.86,
          r,.739*fade*(1-t),r*1.42,0x322d34)
      }
    }else if(age<6){
      const t=age%1.5/1.5
      p.puff(x+t*.24,y,z+t,.419+t,.37*(1-t)*(1-age/6),.8+t,0x918578)
    }
  }
}
