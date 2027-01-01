import {clamp} from './config.js'
import {eyeBlend,eyeRadius,ramp} from './sight-window.js'
import {seatFov} from './stations.js'

// Reticles stay on the same optical axis as aim(). The world is rendered
// once through the chosen FOV. Lens coatings and markings occupy the HUD.
export const handheld=a=>!a.v||(a.v.type==='boat'||a.v.type==='jeep')&&a.seat>=2
export const magnified=a=>(!a.slot||a.slot===5)&&a.role===3||a.slot===2&&a.role===1
const ease=x=>x*x*(3-2*x)
const focal=fov=>Math.tan(fov*Math.PI/360)
// Zoom is render-only. Holding and releasing use the same curve in opposite
// directions, including a reversal partway through shouldering the weapon.
export function zoomLens(reduced){
  let phase=0,seatPhase=0,player,vehicle,seat,slot
  function reset(){phase=seatPhase=0}
  function update(a,third,held,dt,cycling=false,fovSetting=72){
    const hand=handheld(a),v=a.v,weapon=hand?a.slot:null
    if(a!==player||v!==vehicle||a.seat!==seat||slot!==weapon)reset()
    player=a;vehicle=v;seat=a.seat;slot=weapon
    const enabled=!a.down&&!a.dead&&!a.drop
    const long=hand&&magnified(a),duration=long?.255:hand?.178:.235
    // Lower the optic for a tube change without pulling the camera out of
    // a passenger seat. Releasing aim still eases back to the chase view.
    const advance=(p,up)=>!enabled?0:reduced?Number(up):clamp(p+dt*(up?1:-1.24)/duration,0,1)
    phase=advance(phase,held&&!cycling)
    seatPhase=v&&hand?advance(seatPhase,held):phase
    const zoom=ease(phase),seatZoom=ease(seatPhase)
    const base=third||seatFov(a)===72?fovSetting:seatFov(a)
    const target=hand?(long?a.role===3?a.slot===5?21:16:29:a.slot>2?59:43):v.type==='tank'?(a.seat?27:18):v.type==='aa'?22:a.seat?29:37
    // A uniform change in log focal length avoids a sudden final snap at 16°.
    const fov=zoom===0?base:zoom===1?target:
      360/Math.PI*Math.atan(focal(base)**(1-zoom)*focal(target)**zoom)
    return {zoom,seatZoom,fov,third:third&&!(v&&hand&&seatZoom>.34)}
  }
  return {update,reset}
}

function reflection(c,r,a,round){
  const slant=Math.sin(a.yaw||0),tilt=Math.sin(a.pitch||0)
  const x=r*slant*.27,y=r*tilt*.3
  const wash=c.createLinearGradient(-r+x,-r+y,r*.55+x,r+y)
  wash.addColorStop(0,'#6de9ff46');wash.addColorStop(.22,'#7fd4d317')
  wash.addColorStop(.39,'#c7e8fa04');wash.addColorStop(.87,'#21426916');wash.addColorStop(1,'#6073a637')
  c.fillStyle=wash;c.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6)
  c.strokeStyle='#c7feff5c';c.lineWidth=Math.max(.9,r*.023)
  c.beginPath()
  if(round)c.arc(0,0,r*.95,3.56+slant*.28,4.33+slant*.28)
  else{c.moveTo(-r*.81+x*.4,-r*.77);c.lineTo(-r*.24+x,-r*.77)}
  c.stroke()
}

function reflex(c,a,h){
  const pistol=a.slot===1,compact=a.role===1,heavy=a.role===2
  const color=a.team?'#ff8644':'#ff4b39'
  c.save()
  if(!pistol){
    const r=h*(compact?.077:heavy?.086:.079)
    c.save()
    c.beginPath()
    if(compact)c.arc(0,0,r,0,Math.PI*2)
    else{
      c.moveTo(-r*1.12,r);c.lineTo(-r,-r*.67);c.lineTo(-r*.78,-r)
      c.lineTo(r*.78,-r);c.lineTo(r,-r*.67);c.lineTo(r*1.12,r)
    }
    c.clip();reflection(c,r,a,compact);c.restore()
  }
  // The emitter pattern changes by weapon. Keep the point exactly at (0,0).
  const k=Math.max(.9,Math.min(h/720,1.65))
  c.scale(k,k)
  c.strokeStyle=color;c.lineWidth=1.5
  c.shadowColor='#ff431a';c.shadowBlur=3
  if(!pistol){
    c.beginPath()
    if(compact){
      if(a.team){c.moveTo(-6,10);c.lineTo(0,4);c.lineTo(6,10)}
      else for(const s of [-1,1]){c.moveTo(s*7,0);c.lineTo(s*12,0)}
    }else if(heavy){
      c.arc(0,0,13,Math.PI*.75,Math.PI*2.25)
      for(const s of [-1,1]){c.moveTo(s*16,0);c.lineTo(s*21,0)}
      c.moveTo(0,8);c.lineTo(0,16)
    }else if(a.team){
      for(const s of [-1,1]){c.moveTo(s*12,6);c.lineTo(s*5,0);c.lineTo(s*12,-6)}
    }else for(let i=0;i<4;i++){
      const b=i*Math.PI/2
      c.moveTo(10*Math.cos(b+.17),10*Math.sin(b+.17))
      c.arc(0,0,10,b+.17,b+Math.PI/2-.17)
    }
    c.stroke()
  }
  c.beginPath();c.arc(0,0,pistol?1.7:1.55,0,Math.PI*2)
  c.strokeStyle='#380e09ae';c.lineWidth=1.35;c.stroke()
  c.fillStyle=color;c.fill()
  c.restore()
}
export function optics(c,a,w,h,zoom=1){
  const x=w/2,y=h/2
  c.save();c.translate(x,y)
  const binoculars=a.role===3&&a.slot===5
  const blend=binoculars?ramp(zoom,.55,1):magnified(a)?eyeBlend(zoom):ramp(zoom,.65,.95)
  if(!blend){c.restore();return}
  c.globalAlpha=blend
  c.shadowBlur=0
  if(a.role===3&&a.slot===5){
    const r=Math.min(h*.382,w*.282)*(.76+.24*blend)
    c.fillStyle='#030810fa'
    c.beginPath();c.rect(-w,-h,2*w,2*h)
    const d=.57*r,theta=Math.acos(.57)
    c.moveTo(0,-Math.sin(theta)*r)
    c.arc(-d,0,r,-theta,theta,true)
    c.arc(d,0,r,Math.PI-theta,Math.PI+theta,true)
    c.fill('evenodd')
    c.strokeStyle='#253738';c.lineWidth=8;c.stroke()
    c.fillStyle='#253730'
    for(let i=-10;i<=10;i++){
      const k=i%5?4:9
      c.fillRect(i*r*.079,-k,1,k*2)
      if(i)c.fillRect(-k,i*r*.056,k*2,1)
    }
    c.fillStyle='#102322';c.font='bold 13px monospace';c.textAlign='center'
    c.fillText('RECON   /   4×',0,.68*r)
    c.restore();return
  }
  if(!magnified(a)){
    reflex(c,a,h)
    c.restore();return
  }
  // The last few frames move the scope rim outward while the eye shadow
  // recedes. Use the actual viewport instead of assuming a 16:9 display.
  const radius=h*eyeRadius(zoom,w/h)
  c.scale(radius/200,radius/200)
  const ring=(size,width,color)=>{
    c.beginPath();c.arc(0,0,size,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  c.fillStyle='#03090dfa'
  c.beginPath();c.rect(-5000,-5000,10000,10000);c.arc(0,0,200,0,Math.PI*2);c.fill('evenodd')
  for(const angle of [0,Math.PI/2,-Math.PI/2]){
    c.save();c.rotate(angle)
    rect(-36,-258,72,42,'#1f292f')
    for(let j=-33;j<34;j+=5)rect(j,-255,2,25,'#41505a')
    rect(-32,-227,64,3,'#6d7b80')
    c.restore()
  }
  const metal=c.createLinearGradient(-134,-215,131,189)
  for(const [n,col] of [[0,'#a5b2b3'],[.18,'#445660'],[.35,'#162128'],[.8,'#0a1115'],[1,'#49565c']])metal.addColorStop(n,col)
  ring(223,36,metal);ring(235,8,'#111b20');ring(213,9,'#10191f')
  for(let j=0;j<2;j++){
    c.beginPath()
    for(let i=0;i<100;i++){
      if((i%5===0)!==!!j)continue
      const a=i*Math.PI/50,x=Math.sin(a),y=Math.cos(a)
      c.moveTo(x*237,y*237);c.lineTo(x*(j?226:230),y*(j?226:230))
    }
    c.lineWidth=2.4;c.strokeStyle=j?'#9da69e':'#37474f';c.stroke()
  }
  for(const s of [-1,1]){
    c.beginPath();c.arc(0,0,218,s*.74-.13,s*.74+.13)
    c.strokeStyle=a.team?'#77b9aa':'#f6bc63';c.lineWidth=2.5;c.stroke()
  }
  ring(204,8,metal);ring(199,4,'#050e11');ring(196,.89,'#6eaaa5')
  c.save();c.beginPath();c.arc(0,0,196,0,Math.PI*2);c.clip()
  const open=ramp(zoom,.5,.81)
  const glass=c.createRadialGradient(-7-49*(1-open),-8+21*(1-open),38,0,0,199)
  glass.addColorStop(0,'#75dfff02');glass.addColorStop(.68,'#49778d11')
  glass.addColorStop(.9,'#1327355c');glass.addColorStop(1,'#050d17ee')
  rect(-202,-202,404,404,glass)
  if(open<1){
    c.save()
    c.globalAlpha=ramp(zoom,.49,.59)
    const iris=c.createRadialGradient(0,0,0,0,0,200)
    iris.addColorStop(Math.max(0,open-.24),'#04101800')
    iris.addColorStop(open,'#070f17ff')
    iris.addColorStop(Math.min(1,open+.18),'#07121b89')
    rect(-202,-202,404,404,iris)
    c.restore()
  }
  const sniper=a.role===3
  c.save()
  c.globalAlpha*=.27
  reflection(c,196,a,true)
  c.restore()
  const ink='#0d1819',lit=a.team?'#ff8b43':'#ff5636'
  c.globalAlpha*=open
  if(sniper){
    // Fine duplex with dots on the manual rifle and an open chevron
    // with short range bars on the self-loader.
    for(let i=0;i<4;i++){
      c.save();c.rotate(i*Math.PI/2)
      if(!a.team||i%2===0){
        rect(4,-.45,186,.9,ink)
        rect(115,-2.2,81,4.4,ink)
        for(let j=1;j<=6;j++){
          if(a.team)rect(j*16-.5,-3,1,6,ink)
          else{c.beginPath();c.arc(j*16,0,j%2?1.1:1.65,0,Math.PI*2);c.fill()}
        }
      }
      c.restore()
    }
    if(a.team){
      for(let i=0;i<5;i++){
        c.beginPath();c.moveTo(-7,i*23+8);c.lineTo(0,i*23);c.lineTo(7,i*23+8)
        c.strokeStyle=i?ink:lit;c.lineWidth=i?1.2:1.85;c.stroke()
      }
      rect(-1.4,114,2.8,81,ink)
    }
    for(let i=1;i<=4;i++){
      const row=i*(a.team?23:24)
      rect(-10-i*5,row+6,7,1,ink);rect(3+i*5,row+6,7,1,ink)
    }
  }else{
    for(const s of [-1,1]){
      rect(12*s,-.54,182*s,1.08,ink)
      rect(115*s,-2.2,81*s,4.4,ink)
      for(let j=1;j<=6;j++)rect(j*15*s,-3,1,6,ink)
      for(const k of [-1,1]){
        rect(36*s,31*k,-10*s,1.6,ink);rect(36*s,31*k,1.6,-10*k,ink)
      }
    }
    if(a.aa){
      c.beginPath();c.arc(0,0,51,0,Math.PI*2)
      c.strokeStyle='#284946bc';c.lineWidth=1;c.stroke()
    }else for(let i=1;i<=4;i++)rect(-i*5,i*17,10*i,1.15,ink)
  }
  if(!a.team||!sniper){rect(-.55,-5,1.1,10,ink);rect(-5,-.55,10,1.1,ink)}
  rect(-1.12,-1.12,2.24,2.24,lit)
  c.restore();c.restore()
}
