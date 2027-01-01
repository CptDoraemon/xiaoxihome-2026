import {floor,roofAt,X,treadAt} from './metro-layout.js'
import {clamp} from './config.js'

const half=Math.PI/2
const sample=i=>.5+.5*Math.sin(81.37*i+1.2)
const materials={
  wall:'stone',column:'ceramic',barrier:'stone',facade:'stone',
  wood:'wood',crate:'wood',seat:'wood',glass:'glass',train:'metal',
  turnstile:'metal',screen:'metal',locker:'metal',breach:'metal',ad:'glass',booth:'metal'
}
const colors={
  stone:[0xa1a7a8,0xd7dad7],ceramic:[0xc2d7dd,0xf5f6ed],metal:[0x869ba7,0xfde197],
  wood:[0x77503a,0xe9b26b],glass:[0x76bfcf,0xe2ffff]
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
  const dx=Math.abs(Math.abs(x-o.x)-o.w/2),dy=Math.abs(Math.abs(y-o.y)-o.d/2)
  const dz=Math.min(Math.abs(z-o.z),Math.abs(z-o.top))
  const flat=dz<=Math.min(dx,dy)
  const nx=!flat&&dx<dy?Math.sign(x-o.x):0,ny=!flat&&!nx?Math.sign(y-o.y):0
  const nz=flat?Math.sign(z-o.z-o.h/2):0
  let type=materials[o.kind],lift=.016
  const h=z-o.z
  if(!flat){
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

export function markings(p,m,view){
  const eye=view?.viewer||m.me
  let budget=view?.economy?24:48
  const {local,remote}=m.fx.marks
  for(const list of [local,remote])for(let i=list.length-1;i>=0;i--){
    const e=list[i],age=m.t-e.time
    if(age<0||age>=24||e.panel?.gone)continue
    const {x,y,z,nx,ny,nz,type}=e
    const d2=(x-eye.x)**2+(y-eye.y)**2
    if(d2>2500)continue
    if(view){
      if(!e.pitch&&(eye.x-x)*nx+(eye.y-y)*ny+(eye.z-z)*nz<-.05)continue
      if(!view.visible(x,y,z,.25))continue
    }
    const [rim,bright]=colors[type],glass=type==='glass'
    const yaw=nx?half:0,pitch=nz?e.pitch||0:half
    const r=(type==='metal'?.092:glass?.105:.126)*Math.min(1,24-age)
    p.oval(x,y,z,r,r*.81,.022,rim,yaw,pitch)
    p.oval(x+nx*.006,y+ny*.006,z+nz*.006,r*.58,r*.61,.026,0x17212a,yaw,pitch)
    // Microchips become subpixel well before the crater does. A scope
    // increases the focal length, bringing that detail back at distance.
    const chips=view?Math.min(22,r*view.focal/(view.economy?6:3.8)):22
    if((glass||type==='ceramic')&&d2<chips*chips)for(let j=0;j<4;j++){
      const seed=x+y+17*e.time+j,a=j*2.4+sample(seed)*1.6
      const l=r*(.21+sample(seed+4)*.55),d=r*.41+l*.31
      const u=Math.cos(a)*d,v=Math.sin(a)*d
      const px=x+(nx?0:u),py=y+(nx?u:nz?v:0),h=z+(nz?0:v)
      if(glass)p.box(px,py,h,l,nz?.006:.008,nz?.008:.006,bright,nz?-a:yaw,0,nx?-a:a)
      else p.oval(px,py,h,l*.73,l*.48,.013,j%2?rim:0x788a8c,yaw,pitch)
    }
    if(!--budget)return
  }
}

export function impact(p,e,t,close,detail=1){
  const {x,y,z,nx,ny,nz,type}=e
  const metal=type==='metal',glass=type==='glass',wood=type==='wood'
  const [rim,bright]=colors[type]
  const seed=e.time*17+x+y
  const k=1-t/.46,broken=e.panel?.gone
  if(metal&&t<.075)p.puff(x,y,z,.63,6+.72*k,.63,0xffae4e)
  if(!glass)p.puff(x+nx*t*.8,y+ny*t*.8,z+t*(.55+nz),.29+1.91*t,(metal?.33:.65)*k,.28+1.25*t,metal?0x8998a1:rim)
  if(!close)return
  const count=(broken?19:metal?10:7)*detail
  for(let i=0;i<count;i++){
    const a=i*2.4+seed,u=sample(seed+i),v=sample(i+9)
    const speed=(metal?6:3)*(.3+v),out=speed*(.41+u)
    const vx=nx?nx*out:Math.cos(a)*speed,vy=ny?ny*out:Math.sin(a)*speed
    const vz=nz?nz*out:Math.sin(a+.62)*speed+1.42
    const px=x+t*vx,py=y+t*vy,h=z+t*(vz-7.6*t)
    if(h<floor(px,py))continue
    const w=(.028+.041*u)*k*(broken?1.8:1)
    if(metal)p.streak(px,py,h,.021*k,(.19+.31*u)*k,.02*k,i%3?0xff982e:bright,
      Math.atan2(vx,vy),Math.atan2(vz-15.2*t,Math.hypot(vx,vy)))
    else p.box(px,py,h,wood?w*.37:w,w*(wood?2.7:glass?1.66:1),w*(glass?.13:.45),
      i%3?bright:rim,a,t*(9+i),a+t*7)
  }
}

// A low flash and a lateral dust wave fit the rooms. Keep the open-air
// explosion on the street, and never emit smoke through the level above.
export function indoorBlast(p,e,t,distance,simple=false){
  const {x,y,z}=e,roof=roofAt(x-X,y)
  if(!roof)return false
  if(distance>92||t>2.7)return true
  const r=Math.min(5,e.r*.64),base=floor(x,y),h=clamp(z,base+.16,roof-.36)
  const near=distance<42&&!simple
  // A pressure wave knocks loose ceiling grit a fraction after detonation.
  if(near&&t>.08&&t<1.8)for(let i=0;i<18;i++){
    const a=i*2.4,l=r*(.27+.67*sample(i)),u=t-.08-.28*sample(i+8)
    if(u<=0)continue
    const px=x+l*Math.cos(a),py=y+l*Math.sin(a)
    if(roofAt(px-X,py)!==roof)continue
    const bottom=floor(px,py),height=roof-.13-u*(.7+6*u)
    if(height>bottom+.08)p.box(px,py,height,.045+.08*sample(i),.09,.025,0xb1b0a3,a,u*9,a-u*12)
    if(i%3===0&&u<1.3){
      const w=.34+1.68*u
      p.puff(px,py,Math.max(bottom+.51,roof-.33-w*.5-u*u*2.3),w,.57*(1-u/1.3),w*1.27,0xc9c5b9)
    }
  }
  if(t<.36){
    const k=1-t/.36,size=r*(.53+Math.sqrt(t)*1.48)*k
    p.puff(x,y,h+.44,size*2.8,6+.85*k,size*2.3,0xff882a)
    for(let i=0;i<(simple?3:7);i++){
      const a=i*2.4,l=r*(.05+.9*t)*sample(i)
      p.puff(x+l*Math.cos(a),y+l*Math.sin(a),Math.min(roof-.3,h+.25+i*.15),size,2+k,size*.91,i%2?0xff791d:0xff4315)
    }
  }
  for(let i=0;i<(near?14:6);i++){
    const a=i*2.4,u=sample(i+8),low=i%2===0
    const s=low?1.38:2.7,k=1-t/s
    if(k<=0)continue
    const l=r*(.41+u)*(1-Math.exp(-t*(low?4:1.1)))
    const px=x+l*Math.cos(a),py=y+l*Math.sin(a)
    const size=r*(.46+.31*u+.76*t/s)
    const height=low?floor(px,py)+.14+.49*t:h+.47+u+1.35*t
    p.puff(px,py,Math.min(roof-size*.4,height),size,k*(low?.64:.53),size*(low?.49:.94),low?0xc6c0b4:0x515254)
    if(near&&t<.72){
      const vz=2+8*u,d=t*(1+sample(i)*6)
      const z=h+t*(vz-9*t)
      if(z>base&&z<roof)p.box(x+d*Math.cos(a),y+d*Math.sin(a),z,.086,.12,.05,0x6d7477,a,t*12)
    }
  }
  return true
}
