import {clamp,dist} from './config.js'
import {ground,groundPitch} from './elevation.js'
import {water} from './feedback.js'
import {casePose} from './shot-finish.js'
import {rotorDrive} from './rotorcraft.js'
import {effectBudget} from './render-quality.js'

const amber=0xff952d,fire=0xff4811,steel=0x333637,ash=0x282a29,dust=0xc4a67a,mist=0xddeff0
const hash=i=>.5+.5*Math.sin(421.19*i+1.651)
const half=Math.PI/2

function burst(p,e,age,close){
  const {x,y,z,r,sea}=e
  if(e.compact){
    const fade=1-age/.46
    if(fade<=0)return
    if(age<.115){
      const size=r*(.41+age*3)*(1-age/.115)
      p.glow(x,y,z+.15,size,size,size,0xffba4c)
      p.puff(x,y,z+.1,size*1.6,2+fade,size*1.6,fire)
    }
    for(let i=0;i<(close?6:3);i++){
      const phase=i*2.4+e.time,reach=age*(1+hash(i)*4)
      const a=x+Math.cos(phase)*reach,b=y+Math.sin(phase)*reach
      const h=z+.09+age*(.72+hash(i+55)*2.9)
      const radius=(.18+age*1.64)*fade**.4
      p.puff(a,b,h,radius,.44*fade,radius,sea?mist:dust)
      if(close&&age<.19)p.glow(a,b,h,.075,.075,.09,amber)
    }
    return
  }
  const base=sea?0:ground(x,y),u=age/(sea?2.3:4.4)
  const low=z-base<r
  if(!sea&&age<.52){
    const k=1-age/.52,d=r*(.6+2.8*Math.sqrt(age))*k
    p.puff(x,y,z+r*.32,3.74*d,4+.55*k,3.74*d,amber)
    if(low)p.ripple(x,y,base+.145,2.86*d,2.86*d,2+.64*k,amber,0,
      groundPitch(x,y,0,2*d),groundPitch(x,y,half,2*d))
    p.puff(x,y,z+r*.27,d*2,2+.97*k,d*1.76,0xff7214)
    for(let j=0;j<(close?13:6);j++){
      const t=2.4*j,rad=r*(.084+.77*age)*(.47+hash(j)),size=d*(.44+.55*hash(j+34))
      p.puff(x+rad*Math.sin(t),y+rad*Math.cos(t),z+rad*(.81+hash(j+2)),size,2+k,size*1.17,j%3?fire:amber)
    }
  }
  if(low&&age<(sea?2.23:.71)){
    const t=age/(sea?2.23:.71),size=r*(.69+3.4*t)
    p.ripple(x,y,base+.146,size,size,.72*(1-t),sea?mist:0xffd18e,0,sea?0:groundPitch(x,y,0,size),sea?0:groundPitch(x,y,half,size))
    if(!sea&&close&&age<.45){
      const wave=r*(.48+6.7*Math.sqrt(age/.45))
      p.ripple(x,y,base+.185,wave,wave,.46*(1-age/.45),0xffeac2,0,
        groundPitch(x,y,0,wave),groundPitch(x,y,half,wave))
    }
    for(let j=0;j<(close?13:6);j++){
      const a=j*2.4,rad=size*.45,d=r*(.41+.44*hash(j+1))
      p.puff(x+rad*Math.sin(a),y+rad*Math.cos(a),base+.14+r*t*.32,d,.79*(1-t),d*.7,sea?mist:dust)
    }
  }
  if(sea){
    // Columns of different initial velocities break into spray and fall back.
    for(let i=0;i<(close?25:9);i++){
      const a=2.4*i,d=r*(.091+age*.47)*hash(i),h=(4+Math.sqrt(r)*4.82*hash(i+3))*age-7.4*age*age
      if(h<0)continue
      const w=.31+r*.27*(1-u)
      p.puff(x+d*Math.sin(a),y+d*Math.cos(a),h*.78,w*1.8,.86*(1-u),h+1,mist)
      p.oval(x+1.5*d*Math.sin(a),y+1.5*d*Math.cos(a),h*1.38,.129,.135,.315,0xe4faff)
    }
  }else if(age>.17&&u<1){
    // Skip fully transparent smoke during the initial flash.
    const density=clamp((age-.17)*3,0,1)*(1-u*u)*.79
    for(let i=0;i<(close?14:6);i++){
      const a=2.4*i,d=r*hash(i)*(.15+.74*u),k=hash(i+8)
      const w=r*(.24+.57*k+u*.97)
      p.puff(x+d*Math.sin(a)+age*1.36,y+d*Math.cos(a),z+r*(.096+k*.5+u*(.83+1.06*k)),w,density,w*1.157,i%2?0x383635:0x56514d)
    }
  }
  if(!close||sea||age>1.75)return
  for(let i=0;i<31;i++){
    const a=2.4*i,vy=4+hash(i+32)*13,d=age*(1.7+hash(i+13)*11)
    const h=z+vy*age-9.8*age*age,dx=x+d*Math.sin(a),dy=y+d*Math.cos(a)
    if(h<ground(dx,dy))continue
    if(i%3&&age<.71)p.streak(dx,dy,h,.049,.95,.063,i%2?amber:0xffda7e,a,Math.atan2(vy-19.6*age,6))
    else p.box(dx,dy,h,.15,.23,.079,steel,a+age*8,age*16)
  }
}

function impact(p,e,t,close){
  const {x,y,z,type}=e,sea=type==='water',metal=type==='metal'
  if(close&&e.mark){
    const wall=e.yaw!=null,h=z
    const r=wall?.124:type==='sand'?.21:.157
    const yaw=e.yaw||0,angle=wall?half:e.flat?0:groundPitch(x,y,0,.23)
    const roll=wall||e.flat?0:groundPitch(x,y,half,.23)
    const rim=metal?0xa3a9a3:type==='stone'?0x827e73:type==='sand'?0xb99867:0x685037
    p.oval(x,y,h,r,r*.9,.019,rim,yaw,angle,roll)
    p.oval(x,y,h,r*(metal?.49:.72),r*.59,.029,metal?0x1a2225:ash,yaw,angle,roll)
    if(type==='stone'&&e.own){
      for(let j=0;j<3;j++){
        const u=j*2.09+e.time,dx=Math.cos(u)*r*.51,dy=Math.sin(u)*r*.51
        p.oval(x+dx*Math.cos(yaw),y-dx*Math.sin(yaw)+(wall?0:dy),h+(wall?dy:0),
          .038,.047,.018,rim,yaw,angle,roll)
      }
    }
  }
  if(t>.46)return
  const k=1-t/.46
  if(sea)p.ripple(x,y,.054,.28+t*3,.28+t*3,k,mist)
  if(metal&&t<.085)p.glow(x,y,z,.8,.8,.8,amber)
  p.puff(x+t*.59,y,z+t*(sea?1.6:1),.32+1.86*t,.74*k,sea?.81+2*t:.34+t*1.42,sea?mist:metal?0xa8aca9:dust)
  if(!close)return
  for(let i=0;i<(metal?11:6);i++){
    const a=i*2.4+e.time,d=t*(metal?5:sea?1.1:1.91)*(.3+hash(i)),v=1+hash(i+11)*(sea?5:3.7)
    const h=v*t-9*t*t
    if(h<0)continue
    const u=x+Math.sin(a)*d,w=y+Math.cos(a)*d
    if(metal)p.streak(u,w,z+h,.024*k,.32*k,.022*k,i%2?amber:0xffec93,a,Math.atan2(v-18*t,4))
    else p.box(u,w,z+h,.049*k,.058*k,sea?.175*k:.046*k,sea?mist:type==='stone'?0x97897b:0x8f7043,a,t*11)
  }
}

function wreck(p,w,t){
  const age=t-w.time,fall=w.land?clamp(age/(w.land-w.time),0,1):1
  const x=w.x+(w.dx||0)*fall,y=w.y+(w.dy||0)*fall
  const z=w.z+((w.floor??w.z)-w.z)*fall*fall
  const sea=w.sea&&fall===1,left=w.end-t,fade=clamp(left/2,0,1)
  const sink=sea?(4-left)*.7:(1-fade)*3.3
  const pitch=fall<1?-fall*1.7:groundPitch(x,y,w.yaw,5)-.091
  const roll=fall<1?w.roll+fall*4.8:sea?.15+sink*.28:.17
  p.pose({x,y,yaw:w.yaw+.47*fall},pitch,roll,.8,z-sink)
  const {box,tube,hull,oval}=p
  if(w.type==='tank'){
    for(const s of [-1,1]){
      box(1.47*s,0,.55,.87,5.6,.969,ash)
      for(let j=-2;j<=2;j++)tube(s*1.911,j*1.04,.53,.841,.841,.151,steel,0,0,half)
    }
    hull(0,0,1.134,3.62,6.99,1.31,steel)
    hull(.497,-.69,2.02,3.27,3.55,1.126,0x4a433a,.64,.19,.28)
    tube(2.32,2.01,1.604,.226,.226,5.615,ash,.64,half-.17)
  }else if(w.type==='jet'||w.type==='lift'||w.type==='gunship'){
    oval(0,.311,1.066,2.364,8.961,2.31,ash)
    hull(0,-3.885,1.24,1.209,4.482,1.1,steel,0,-.18)
    box(.241,-5.706,2.17,.32,1.72,2.47,steel,0,.12,.42)
    if(w.type==='jet')for(const s of [-1,1])box(s*2.11,-1.334,.821,3.9,2.776,.254,steel,s*.4,0,-s*.137)
    else box(0,0,2.297,7.63,.169,.122,ash,.72,.2,.32)
  }else if(w.type==='boat'){
    hull(0,0,.383,3.2,6.441,1.34,ash)
    box(.243,-1.516,1.142,1.24,1.014,.825,steel)
  }else{
    hull(0,0,.81,2.427,4.8,1.181,ash)
    box(.228,-.46,1.316,2.071,2.362,.704,steel,0,.14,.112)
    for(const s of [-1,1])for(const j of [-1,1])tube(s*1.167,j*1.49,.493,1.061,1.061,.36,ash,0,0,half)
  }
  p.pose(null)
  if(sea){p.ripple(x,y,.094,9,9,fade*.49,mist);return}
  if(fall===1)p.shade(x,y,z+.101,6,9,1,0,w.yaw+.47,pitch)
  const heat=clamp((left-7)/6,0,1)
  for(let i=0;i<10;i++){
    const u=(t*.363+i*.61)%1,r=1.42+u*4.302
    p.puff(x+u*3.73+.78*Math.cos(i*7.2),y+Math.sin(i*6.9),z+2.49+u*9.3,r,(1-u)*fade*.77,r*1.19,ash)
  }
  if(heat)for(let i=0;i<10;i++){
    const f=(i*.62+t*1.77)%1
    p.puff(x+Math.cos(i*8)*1.29,y+Math.sin(i*8)*1.71,z+1.61+f*2.2,1.55,2+heat*(1-f),2.32,i%3?fire:amber)
  }
}

export function battlefield(p,m,view,reduced=false){
  if(!m.fx)return
  const t=m.t
  for(const w of m.fx.wrecks)if(dist(m.me,w)<725)wreck(p,w,t)
  const eye=view?.viewer||m.me
  if(!reduced)for(const shell of m.fx.brass??[]){
    if(t-shell.time<.24||dist(shell,eye)>18)continue
    const q=casePose(shell,t)
    if(!q||view&&!view.visible(q.x,q.y,q.z,.12))continue
    p.tube(q.x,q.y,q.z,.019,.019,shell.short?.031:.058,0xdfaf5c,q.turn,q.pitch)
  }
  m.field?.markings?.(p,m,view)
  const limits=effectBudget(view)
  let budget=limits.impacts,bursts=limits.bursts
  for(let i=m.fx.events.length-1;i>=0;i--){
    const e=m.fx.events[i],age=t-e.time
    if(age<0)continue
    const d=dist(e,eye)
    if(d>(e.kind==='blast'?940:188))continue
    if(e.kind==='blast'){
      if(view&&!view.visible(e.x,e.y,e.z,Math.max(10,e.r*2.5)))continue
      const simple=view&&(d>32||bursts--<=0)
      if(!m.field?.indoorBlast?.(p,e,age,d,simple))burst(p,e,age,d<182&&!simple)
      continue
    }
    if(view&&!view.visible(e.x,e.y,e.z,e.kind==='impact'?1+age*7:e.kind==='case'?2:.7))continue
    if(e.kind==='panel'){
      // A loose armour panel spins, bounces and settles into the ground.
      const drop=Math.max(0,e.z-ground(e.x,e.y)-.081)
      const hit=(3.2+Math.sqrt(10.24+36*drop))/18
      const u=Math.min(hit,age),bounce=clamp(age-hit,0,.32)
      const x=e.x+e.vx*u,y=e.y+e.vy*u,floor=ground(x,y)+.081
      if(age>hit&&water(x,y))continue
      const z=age<hit?Math.max(floor,e.z+3.2*u-9*u*u):floor+2.88*bounce-9*bounce*bounce
      const spin=age<hit?e.side*u*10:groundPitch(x,y,e.yaw,1.16)
      p.box(x,y,z,.46,1.16,.117,steel,e.yaw+u*4,spin,age<hit?half+u*6:0)
    }else if(e.kind==='impact'){
      if(m.field?.impact){
        if(age<.46&&d<90&&(budget>0||e.own)){
          budget--;m.field.impact(p,e,age,d<42,e.own||!view||d<limits.debris?1:.4)
        }
        continue
      }
      if((e.mark&&d<83||age<.46)&&budget>0){
        budget--;impact(p,e,age,d<87)
      }
    }else if(e.kind==='fabric'&&d<65&&budget>0){
      budget--
      const u=age/.19
      p.puff(e.x,e.y,e.z+.13*u,.23+.32*u,.51*(1-u),.26+.47*u,0xd7caab)
    }else if(e.kind==='case'&&!e.own&&d<27){
      const x=e.x+Math.cos(e.yaw)*(.34+age*2.1),y=e.y-Math.sin(e.yaw)*(.34+age*2.1)
      p.box(x,y,e.z+age*(1.8-8*age),.035,.071,.029,0xe6ac49,age*17,age*11)
    }else if(e.kind==='dust'){
      const u=age/.65
      p.puff(e.x,e.y,e.z-.73+u,6.1+7*u,.36*(1-u),2.1+u,dust)
    }
  }
}

export function wash(p,v,t,reduced=false){
  const carrier=v.type==='ifv'&&v.armorScars&&!reduced
  const speed=Math.abs(v.speed),track=v.type==='tank'||carrier
  if((track||v.type==='jeep')&&speed>1.8){
    const s=Math.sin(v.yaw),c=Math.cos(v.yaw),k=Math.min(1,speed/13)
    for(let i=0;i<14;i++){
      const u=(t*1.28+i*.618)%1,side=(i%2?1:-1)*((track?1.51:1.18)+u*.68)
      const d=-Math.sign(v.speed)*((track?2.7:1.612)+u*speed*.65)
      const x=v.x+side*c+d*s,y=v.y-side*s+d*c,h=ground(x,y),r=(.58+2.146*u)*(track?1.3:1)
      if(h>0)p.puff(x,y,h+.23+u*.86,r,k*(carrier?.36:.53)*(1-u),r*.714,dust)
      if(carrier&&i<6&&speed>4){
        const q=.047+.026*Math.cos(i*7.72)
        p.box(x,y,h+.026+u*(1-u)*1.32*k,q,q*.74,q*.63,0x957d6c,u*7,i,t*5)
      }
    }
  }
  if(!['gunship','lift'].includes(v.type)||v.z>27)return
  const rpm=rotorDrive(v,t).speed
  if(rpm<.1)return
  const k=(1-v.z/27)*rpm*rpm,sea=water(v.x,v.y)
  const offset=Math.min(.49,v.z*.031)
  const vx=Math.sin(v.yaw)*v.speed+Math.cos(v.yaw)*v.strafe
  const vy=Math.cos(v.yaw)*v.speed-Math.sin(v.yaw)*v.strafe
  const cx=v.x-offset*vx,cy=v.y-offset*vy
  for(let i=0;i<27;i++){
    const a=i*2.4+t*.31,u=(t*1.06+i*.389)%1,d=(4.5+u*10.41)*(.82+k*.36)
    const x=cx+Math.sin(a)*d,y=cy+Math.cos(a)*d
    const r=2.8+u*3.2
    p.puff(x,y,ground(x,y)+.176+1.6*u,r,k*.49*Math.sin(Math.PI*u),r*.544,sea?mist:dust)
  }
  if(sea){
    for(let j=0;j<3;j++){
      const u=(t*.69+j/3)%1,r=8+u*23
      p.ripple(cx,cy,.16,r,r,4+k*.38*(1-u),mist)
    }
    for(let j=0;j<14;j++){
      const a=j*2.4,u=(t*1.49+j*.618)%1,d=6.7+u*7
      p.puff(cx+Math.sin(a)*d,cy+Math.cos(a)*d,.15+k*u*(1-u)*4,
        1.642,k*(1-u)*.68,.43+.7*k,mist)
    }
  }
}
