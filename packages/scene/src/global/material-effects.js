import {clamp} from './config.js'
import {effectBudget} from './render-quality.js'

const half=Math.PI/2
const sample=i=>.5+.5*Math.sin(81.37*i+1.2)
const colors={
  stone:[0xa1a7a8,0xd7dad7],ceramic:[0xc2d7dd,0xf5f6ed],metal:[0x869ba7,0xfde197],
  wood:[0x77503a,0xe9b26b],glass:[0x76bfcf,0xe2ffff]
}

export function materialEffects({floor,ceiling=()=>null,support}){
  return {markings,impact:impact.bind(null,support??floor),indoorBlast:indoorBlast.bind(null,support??floor,ceiling)}
}

// Deterministic, gravity-driven fragments. Each piece settles at the
// same position in play, replay and reduced motion without a particle pool.
export function fragment(p,o,time,start,x,y,height,w,d,h,color,yaw,pitch=0,roll=0){
  const age=time>0?time-start:Infinity
  const duration=Math.sqrt(2*height/9.81)
  const u=age<duration?Math.max(0,age/duration):1
  const z=o.z+.034+h*.48+height*(1-u*u)
  p.box(o.x+x*u,o.y+y*(.7+.3*u),z,w,d,h,color,yaw*u,
    pitch+(1-u)*3.1,roll+(1-u)*4.74)
}

function markings(p,m,view){
  const eye=view?.viewer||m.me
  let budget=effectBudget(view).marks
  const {local,remote}=m.fx.marks
  for(const list of [local,remote])for(let i=list.length-1;i>=0;i--){
    const e=list[i],age=m.t-e.time
    const life=e.markLife??24
    if(age<0||age>=life||e.panel?.gone||e.panel?.open&&e.z>e.panel.top+.04)continue
    const {x,y,z,nx,ny,nz,type}=e
    const d2=(x-eye.x)**2+(y-eye.y)**2
    if(d2>2500)continue
    if(view){
      if(!e.pitch&&(eye.x-x)*nx+(eye.y-y)*ny+(eye.z-z)*nz<-.05)continue
      if(!view.visible(x,y,z,.25))continue
    }
    const [rim,bright]=colors[type]??colors.stone,glass=type==='glass'
    const yaw=nx?half:0,pitch=nz?e.pitch||0:half
    const r=(type==='metal'?.092:glass?.105:.126)*Math.min(1,life-age)
    p.oval(x,y,z,r,r*.81,.022,rim,yaw,pitch)
    p.oval(x+nx*.006,y+ny*.006,z+nz*.006,r*.58,r*.61,.026,0x17212a,yaw,pitch)
    // Microchips become subpixel well before the crater does. A scope
    // increases the focal length, bringing that detail back at distance.
    const chips=view?Math.min(22,r*view.focal/effectBudget(view).chips):22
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

function impact(floor,p,e,t,close,detail=1){
  const {x,y,z,nx,ny,nz,type}=e
  const metal=type==='metal',glass=type==='glass',wood=type==='wood'
  const [rim,bright]=colors[type]??colors.stone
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
    if(h<floor(px,py,z))continue
    const w=(.028+.041*u)*k*(broken?1.8:1)
    if(metal)p.streak(px,py,h,.021*k,(.19+.31*u)*k,.02*k,i%3?0xff982e:bright,
      Math.atan2(vx,vy),Math.atan2(vz-15.2*t,Math.hypot(vx,vy)))
    else p.box(px,py,h,wood?w*.37:w,w*(wood?2.7:glass?1.66:1),w*(glass?.13:.45),
      i%3?bright:rim,a,t*(9+i),a+t*7)
  }
}

// A low flash and a lateral dust wave fit the rooms. Keep the open-air
// explosion on the street, and never emit smoke through the level above.
function indoorBlast(floor,ceiling,p,e,t,distance,simple=false){
  const {x,y,z}=e,roof=ceiling(x,y,z)
  if(roof==null)return false
  const base=floor(x,y,z)
  if(roof<=base)return false
  if(distance>92||t>2.7)return true
  const r=Math.min(5,e.r*.64),h=clamp(z,base+.16,roof-.36)
  const near=distance<42&&!simple
  // A pressure wave knocks loose ceiling grit a fraction after detonation.
  if(near&&t>.08&&t<1.8)for(let i=0;i<18;i++){
    const a=i*2.4,l=r*(.27+.67*sample(i)),u=t-.08-.28*sample(i+8)
    if(u<=0)continue
    const px=x+l*Math.cos(a),py=y+l*Math.sin(a)
      if(ceiling(px,py,z)!==roof)continue
      const bottom=floor(px,py,z),height=roof-.13-u*(.7+6*u)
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
    const height=low?floor(px,py,z)+.14+.49*t:h+.47+u+1.35*t
    p.puff(px,py,Math.min(roof-size*.4,height),size,k*(low?.64:.53),size*(low?.49:.94),low?0xc6c0b4:0x515254)
    if(near&&t<.72){
      const vz=2+8*u,d=t*(1+sample(i)*6)
      const z=h+t*(vz-9*t)
      if(z>base&&z<roof)p.box(x+d*Math.cos(a),y+d*Math.sin(a),z,.086,.12,.05,0x6d7477,a,t*12)
    }
  }
  return true
}
