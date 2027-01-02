import {bastions,planScale as k,crest,coast} from './starfall-fort.js'
import {tents,campTents} from './starfall-siege.js'
import {fleet} from './starfall-land.js'

const ivory=0xffebbb,blue=0x216b86,red=0xb13828,iron=0x283839
// One set of strokes for the painted pennants and the chart, clockwise
// from the engineers. A shape as well as colour identifies each battery.
const badges=[
  [0xb44225,[[-1,-.55,0,.55],[0,.55,1,-.55]]],
  [0x176c76,[[-.75,-.8,.75,.8],[-.75,.8,.75,-.8]]],
  [0xa97211,[[-1,.55,-.62,-.6],[-.62,-.6,.62,-.6],[.62,-.6,1,.55],[0,-.6,0,.88]]],
  [0x374d86,[[-.48,-.84,-.48,.84],[.48,-.84,.48,.84]]],
  [0x8e2c42,[[-.88,0,0,.81],[0,.81,.88,0],[.88,0,0,-.81],[0,-.81,-.88,0]]]
]
export function standard(g,i,x,y){
  const [color,lines]=badges[i]
  g.box(x-1.55,y,22.02,3.1,.1,1.86,color)
  g.box(x-.21,y,22.02,.19,.14,1.86,ivory)
  for(const s of [-1,1])g.box(x-3.36,y,22.02+s*.55,1.26,.1,.63,color,0,0,-s*.34)
  for(const [a,b,u,v] of lines){
    g.box(x-1.7+(a+u)*.4,y,22.02+(b+v)*.37,Math.hypot((u-a)*.8,(v-b)*.74)+.12,.18,.2,
      ivory,0,0,Math.atan2((v-b)*.74,(u-a)*.8))
  }
  return color
}
export function insignia(c,i,scale,mini){
  const [color,lines]=badges[i]
  c.save();c.translate(...bastions[i].gun)
  const r=(mini?4.3:5.3)/scale
  c.scale(r,r)
  c.lineJoin='round';c.lineCap='round'
  c.beginPath();c.moveTo(-1.55,1.34);c.lineTo(1.55,1.34);c.lineTo(1.45,-.87)
  c.lineTo(0,-1.82);c.lineTo(-1.45,-.87);c.closePath()
  c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fill()
  c.strokeStyle='#16232b';c.lineWidth=.65;c.stroke()
  c.strokeStyle='#ffefc3';c.lineWidth=.21;c.stroke()
  c.beginPath()
  for(const [a,b,u,v] of lines){c.moveTo(a,b);c.lineTo(u,v)}
  c.lineWidth=.36;c.stroke()
  c.restore()
}

// Keep the flagpoles and rear supply stations on the existing revetments.
// The ravelin and command post use the masts built with their architecture.
const posts=[[-15,24,6.65,5.8],[0,52,15.09,2.75],[15,172,12.65,5.8],[7,317,crest+2,8.5]]
export function poles(g,X){
  for(const [i,[x,y,z,h]] of posts.entries())if(i===0||i===2){
    g.tube(X+x,y,z+h/2,.2,.2,h,iron)
    g.oval(X+x,y,z+h,.42,.42,.36,0xddae51)
    for(const a of [.22,.66,1.1])g.tube(X+x,y,z+a,.44,.44,.28,0xac7b39)
  }
}

export function handover(flag,now,reduced){
  const age=flag.owner===0?reduced?10:Math.max(0,now-(flag.securedAt??now-10)):-1
  return {age,attacking:age>=1.4,rise:age<0?1:Math.min(1,Math.abs(age-1.4)/1.4)}
}

const foam=[]
for(let i=0;i<11;i++){
  const [a,b]=coast[i],[u,v]=coast[i+1]
  const n=Math.ceil(Math.hypot(a-u,b-v)/13)
  for(let j=0;j<n;j++)foam.push([a+(u-a)*(j+.5)/n,b+(v-b)*(j+.5)/n,Math.atan2(u-a,v-b)])
}
const flutter=(t,i)=>.23*Math.sin(t*3.2-i*.82)+.1*Math.sin(t*5.6-i*.37)

export function signals(g,X,m,view,t){
  const seen=(x,y,z,r)=>!view||view.visible(X+x*k,y*k,z,r)
  const box=(x,...args)=>g.box(X+x,...args)
  const economy=view?.economy
  // Simulation time freezes on the winning tick. Keep the final command
  // standard in sync with the bell tower as the camera climbs.
  const elapsed=m.finale?m.finale*m.field.finale.duration:0
  if(t)t+=elapsed
  for(const [i,[x,y,z,h]] of posts.entries()){
    if(!seen(x,y,z+2,i===1?33:11))continue
    const p=m.flags[i],{age,attacking,rise}=handover(p,m.t+elapsed,!t)
    const tall=i===3,step=tall?.61:.51,height=tall?2.18:i===1?1.39:1.82
    const centre=z+height*.5+.19+(h-height-.53)*rise
    let prior=0
    for(let j=0;j<8;j++){
      const next=flutter(t+i,j+1),u=x+(j+.5)*step
      const w=(prior+next)*.5,delta=next-prior,width=Math.hypot(step,delta)
      const yaw=-Math.atan2(delta,step),roll=Math.atan2(delta*.29,width)
      const l=height*(1-.026*j)
      box(u,y+w,centre+w*.29,width+.055,.1,l,j===1?ivory:attacking?blue:red,yaw,0,roll)
      if(j>=2)box(u,y+w,centre+w*.29,width+.056,.125,.17,ivory,yaw,0,roll)
      prior=next
    }
    if(i>0&&m.flags[i-1].owner===0&&p.owner!==0){
      // A burning metal basket marks the next line from either approach.
      const bx=x-(i===1?1.98:i===3?1.07:2.55),base=i===1?14.01:z
      g.tube(X+bx,y,base+.53,.86,.86,1.18,iron)
      for(const a of [.17,.83,1.16])g.tube(X+bx,y,base+a,1.29,1.29,.13,0xb36d29)
      for(let j=0;j<4;j++){
        const s=t*5+j*1.52
        g.cone(X+bx+.27*Math.sin(j*4),y+.26*Math.cos(j*4),base+1.54+.18*Math.sin(s),
          .62,.62,1.22+.43*Math.sin(s),j%2?0xff8129:0xffda5a,s,0,.24*Math.cos(s))
      }
      g.glow(X+bx,y,base+1.55,3.2,3.2,3.84,0xff7424)
      if(t)for(let j=0;j<(economy?2:4);j++){
        const a=(t*.36+j*.27)%1
        g.puff(X+bx+a*a*2,y,base+2.4+a*5.41,1.2+a,.7*(1-a),2+a,0x60524c)
      }
    }
    if(i<3&&age>=3){
      // Establish the field station one load at a time, below the crest.
      const u=i===1?15:x,v=i===1?88:y,b=i===1?6.65:z
      for(let j=0;j<3&&age>=3+j*1.35;j++){
        const a=u-2+j*2
        box(a,v,b+.36,1.62,1.27,.72,0x705538)
        for(const s of [-1,1])box(a+s*.53,v,b+.37,.14,1.3,.75,iron)
        box(a,v,b+.62,1.17,1.34,.16,blue)
        if(j===2){
          g.tube(X+a,v,b+1,.57,.57,1.45,0xbea479,Math.PI/2,Math.PI/2)
          box(a+.65,v,b+1.59,.06,.06,2,iron)
        }
      }
    }
  }
  for(const s of [-1,1])for(const [i,[u,y]] of tents.entries()){
    const x=s*u
    if(!seen(x,y,6,7)||m.field?.props?.[campTents[Number(s>0)][i]]?.stage)continue
    if(view?.viewer&&Math.hypot(view.viewer.x-X-x*k,view.viewer.y-y*k)>64)continue
    for(let j=0;j<5;j++){
      const w=flutter(t+i,j)
      box(x+s*(j+.5)*.38,y+4.19+w*.63,8.74+w*.12,.44,.08,.78,j===1?ivory:blue,s*.23*Math.cos(3.2*t-j*.82))
    }
    for(const a of [-1,1])box(x+a*1.31,y+4.22+.19*Math.sin(t*2+i),5.3,.8,.12,2.82,0xffebbf,0,.13*Math.sin(t*2+i),a*.28)
  }
  if(!t)return
  for(const [i,[x,y,yaw]] of foam.entries()){
    if(!seen(x,y,0,13))continue
    const a=(t*.31+i*.57)%1,d=3+(1-a)*6,l=Math.sin(Math.PI*a)
    const u=x-d*Math.cos(yaw),v=y+d*Math.sin(yaw)
    box(u,v,.16+.21*l,.91*l,9.3*l,.13,0xbad5c9,yaw)
    if(!economy)box(u-.59,v+1.52,.17,.42*l,6.7*l,.11,0xe2eee3,yaw+.085)
  }
  for(const [i,[x,y,a]] of fleet.entries()){
    if(!seen(x,y,7,25))continue
    const dt=(t+11*i)%23,u=x+4*Math.sin(a),v=y+4*Math.cos(a)
    if(dt<.32)g.glow(X+u,v,2.6,7,7,5,0xffb342)
    if(dt<4)for(let j=0;j<4;j++)g.puff(X+u+dt*(2+j*.82),v+j*1.4,2.7+dt*j,4+dt,1-dt*.25,4+dt,0xaca89f)
  }
  // A small flock takes wing at the harbour after each battery report.
  const age=(t+11)%23
  if(age>11||!seen(-166,202,22,66))return
  for(let i=0;i<7;i++){
    const u=Math.max(0,age-i*.16),x=-167+u*6+i*1.13,y=203+u*2.2-i*3.61
    const z=5+2.6*u+2*Math.sin(u*.38+i),beat=.6*Math.sin(10*u+i)
    for(const s of [-1,1])box(x+s*.54*Math.cos(beat),y,z+.39*Math.sin(beat),1.12,.31,.09,0xfff1cb,.21*s,0,s*beat)
  }
}
