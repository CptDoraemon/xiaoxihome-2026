import {clamp} from './config.js'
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

export function optics(c,a,w,h,zoom=1){
  const x=w/2,y=h/2
  c.save();c.translate(x,y)
  const start=magnified(a)?.55:.73
  const blend=ease(clamp((zoom-start)/(1-start),0,1))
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
    if(a.slot!==1){
      const r=h*.081
      const lens=c.createLinearGradient(0,-r,0,r)
      lens.addColorStop(0,'#7bf4fa32');lens.addColorStop(.45,'#68cdd40b');lens.addColorStop(1,'#24577935')
      c.fillStyle=lens
      c.beginPath()
      if(a.role===1)c.arc(0,0,r,0,Math.PI*2)
      else{
        c.moveTo(-r*1.12,r);c.lineTo(-r,-r*.67);c.lineTo(-r*.78,-r)
        c.lineTo(r*.78,-r);c.lineTo(r,-r*.67);c.lineTo(r*1.12,r)
      }
      c.fill()
      c.shadowColor='#ff4323';c.shadowBlur=6
      c.strokeStyle='#ff665c';c.lineWidth=1.6
      c.beginPath();c.arc(0,0,Math.max(8,h*.012),.22,Math.PI-.22);c.stroke()
    }
    c.fillStyle='#ff4232'
    c.beginPath();c.arc(0,0,2.3,0,Math.PI*2);c.fill()
    c.restore();return
  }
  // A rubber eyecup, knurled zoom ring and stepped metal retaining rings.
  const radius=Math.min(w*.425,h*.391)*(.64+.36*blend)
  c.scale(radius/200,radius/200)
  const ring=(size,width,color)=>{
    c.beginPath();c.arc(0,0,size,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  c.fillStyle='#03090ded'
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
  for(let i=0;i<120;i++){
    c.save();c.rotate(i*Math.PI/60)
    rect(-1.4,-238,2.8,10,i%5?'#344246':'#849291')
    c.restore()
  }
  ring(204,8,metal);ring(199,4,'#050e11');ring(196,.89,'#6eaaa5')
  c.save();c.beginPath();c.arc(0,0,196,0,Math.PI*2);c.clip()
  const glass=c.createRadialGradient(-19,-24,42,0,0,201)
  glass.addColorStop(0,'#77dfff04');glass.addColorStop(.74,'#2b677224')
  glass.addColorStop(.93,'#17334272');glass.addColorStop(1,'#08151bea')
  rect(-202,-202,404,404,glass)
  const ink='#101817'
  for(let i=0;i<4;i++){
    c.save();c.rotate(i*Math.PI/2)
    rect(5,-.44,193,.88,ink)
    rect(104,-2,96,4,ink)
    for(let j=1;j<=6;j++){
      const length=j%2?4:8
      rect(j*15-.58,-length/2,1.16,length,ink)
    }
    c.restore()
  }
  if(a.role===3){
    for(let j=1;j<=4;j++){
      rect(-j*6,30*j-.42,12*j,.84,ink)
      c.fillStyle=ink;c.font='7px monospace';c.fillText(String(j*2),j*6+5,30*j+2)
    }
  }else{
    for(const s of [-1,1])for(const k of [-1,1]){
      rect(36*s,31*k,-10*s,1.6,ink);rect(36*s,31*k,1.6,-10*k,ink)
    }
  }
  rect(-.5,-5,1,10,ink);rect(-5,-.5,10,1,ink)
  rect(-1.05,-1.05,2.1,2.1,'#e24524')
  c.restore();c.restore()
}
