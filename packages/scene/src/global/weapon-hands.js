import {friendly} from './factions.js'
import {ramp} from './reload-motion.js'

// All lengths are camera-local. Joints share endpoints, including while
// transitioning between the fore-end, the feed and the operating handle.
const pad=0x1c2729,trim=0x10191c,hide=0x465044,cloth=0x59614e,stitch=0x909279,steel=0x65747c
const mix=(a,b,k)=>a+(b-a)*k
const reach=[1,.99,.92,.8]
const rest=[.389,.401,.373,.376,.425,.426,.413,.396,.128,.122]
function link(draw,x,y,z,u,v,w,r,color,overlap=.012){
  const dx=u-x,dy=v-y,dz=w-z,d=Math.hypot(dx,dy)
  draw((u+x)*.5,(v+y)*.5,(w+z)*.5,r,r,Math.hypot(d,dz)+overlap,color,Math.atan2(dx,dy),-Math.atan2(d,dz))
}

// The watch rides a slanted strap on the back of the wrist. Its second
// hand uses match time, so pausing the world also pauses the dial.
function watch(p,t){
  const {tube,box}=p
  tube(0,0,0,.105,.105,.023,trim)
  tube(0,0,.012,.097,.097,.014,steel)
  tube(0,0,.021,.087,.087,.009,0x0b2428)
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    box(.035*Math.sin(a),.035*Math.cos(a),.027,.004,j%3?.005:.011,.002,j%3?stitch:0xbaded5,a)
  }
  for(const [a,l,c] of [[t*.00174+1.12,.019,0xefffe4],[t*.10472,.033,0xffaf45]]){
    box(Math.sin(a)*l*.5,Math.cos(a)*l*.5,.029,.004,l,.002,c,a)
  }
  tube(0,0,.032,.009,.009,.004,0xd8ebde)
}

// Local palm faces inward. Blend the grip into an open, staggered set of
// fingers for a vault, a lid press or a charging-handle slap.
function support(p,arm,x,y,z,angle,roll,open){
  const {box,oval}=p
  const palm=p.pose({x,y,z,yaw:-.055*open},angle,roll)
  oval(-.012,-.012,-.008,.107,.19,.121,hide)
  oval(-.046,.003,-.002,.065,.136,.1,cloth)
  box(-.073,.001,.008,.019,.101,.058,pad,0,0,-.17)
  for(let i=0;i<5;i++)box(-.082,.034-i*.018,.022,.004,.009,.003,stitch)
  for(let i=0;i<4;i++){
    const f=.061-i*.035,tip=reach[i],r=.038-(i===3?.005:0)
    const fan=open*(1.5-i)*.018
    const knuckleX=-.032+open*.025,knuckleY=f+open*(.047-f*.59)
    const mx=mix(.036,.007,open)+fan,my=knuckleY+.007+open*.051*tip
    const hx=mix(.102,.011,open)+fan*2,hy=my+open*.058*tip
    const tx=mix(.115,.014,open)+fan*2.5,ty=hy+open*.036*tip
    const h=-.05+.042*open
    oval(knuckleX,knuckleY,-.025,r*1.23,.042,.063,pad)
    link(oval,knuckleX,knuckleY,-.029,mx,my,h,r,hide,.023)
    link(oval,mx,my,h,hx,hy,h+.006,r*.96,pad,.021)
    link(oval,hx,hy,h+.006,tx,ty,h+.037-.033*open,r*.87,cloth,.024)
    oval(knuckleX-.015,knuckleY,-.014,.026,.027,.038,trim)
  }
  link(oval,-.021,-.064,.017,.009,-.022,.059,.059,hide,.026)
  link(oval,.009,-.022,.059,.017+.045*open,.048,.062-.05*open,.045,cloth,.024)
  oval(.015+.045*open,.043,.067-.05*open,.037,.048,.026,pad)
  arm(palm,-1)
}
function firing(p,arm,s,grip,launcher){
  const {oval,box}=p
  const move=s.handBolt
  const side=s.name==='M9'||s.name==='QSZ-92'
  const x=mix(launcher?.114:.069,.196-.021*s.lift,move)
  const y=mix(grip-.026,.087-s.bolt,move)
  const z=mix(launcher?-.181:-.124,.005+.064*s.lift,move)
  const palm=p.pose({x,y,z,yaw:-.14*move},-.48*move,.24*move)
  oval(0,0,0,.099,.153,.149,hide)
  oval(.037,.021,.002,.051,.121,.093,pad)
  for(let i=0;i<3;i++){
    const dz=.009-i*.034
    const tip=-.103+.029*move+.007*i
    link(oval,.01,.048,dz,-.039,.078,dz,.037,hide,.022)
    link(oval,-.039,.078,dz,tip,.071,dz,.036,trim,.019)
    link(oval,tip,.071,dz,tip-.009,.032,dz,.033,cloth,.018)
    oval(.025,.055,dz,.034,.035,.044,trim)
  }
  // The index finger straightens alongside the frame during a reload.
  const safe=s.load,flex=s.trigger*(1-safe)
  const ty=.105-.017*flex+.046*safe-.046*move
  const tx=-.066+.053*safe+.012*move
  link(oval,0,.027,.043,-.017,.082,.055,.038,cloth,.024)
  link(oval,-.017,.082,.055,tx,ty,.055,.034,pad,.023)
  link(oval,tx,ty,.055,tx-.024,ty-.013*(1-safe)+.019*safe,.052,.03,hide,.018)
  const release=side&&s.empty?s.release:0
  const thumb=-.071+.043*move
  link(oval,.012,-.044,.032,thumb,-.009,.061-.032*move,.051,hide,.027)
  link(oval,thumb,-.009,.061-.032*move,-.119+.068*move,.051+.024*release,.067+.02*release-.052*move,.044,cloth,.023)
  box(.062,.018,.004,.009,.057,.037,pad)
  arm(palm,1)
}

function poseHands(p,arm,a,s,spec,travel,vault,crawl){
  const launcher=!spec,side=a.slot===1,grip=launcher?.187:spec.grip
  firing(p,arm,s,grip,launcher)
  const left=side?-.108:launcher?-.094:spec.id===4?-.084:-.074
  let x=left+travel.x,y=(launcher?.371:rest[spec.id])+travel.y
  let z=(side?-.148:launcher?-.066:spec.id===4?-.081:-.051)+travel.z
  let angle=side?1.14:0,roll=0,open=0
  if(s.breech){
    const {reach:feed,travel,open:slide,loaded}=s.breech
    const reach=loaded?feed:0
    x=mix(-.081,-.072-.105*travel,reach)
    y=mix(.408+.139*slide,.385-.079*travel,reach)
    z=mix(-.109,-.107-.329*travel,reach)
    angle=reach*.81
  }
  if(crawl&&!side){
    y+=.036*crawl
    roll+=.114*crawl
  }
  if(s.t){
    const belt=s.name==='M249',drum=s.name==='QBB-95'
    const reach=s.reach
    x=mix(x,(belt?-.159:drum?-.133:side?-.053:-.067)+s.dx,reach)
    y=mix(y,spec.well+s.dy+.016,reach)
    z=mix(z,(side?-.217:belt||drum?-.157:-.153)+s.dz,reach)
    angle=mix(angle,1.38+.13*s.pull,reach)
    roll=-.22*s.pull
    if(belt){
      // Follow the handle around the same hinge as the sight, clear the
      // tray, then press the belt into place before closing the lid.
      const theta=s.cover*.89
      x=mix(x,-.147,s.place)
      y=mix(y,.21,s.place)
      z=mix(z,.113,s.place)
      x=mix(x,-.122,s.handle)
      y=mix(y,.287-.245*Math.cos(theta)+.054*Math.sin(theta),s.handle)
      z=mix(z,.048+.054*Math.cos(theta)+.245*Math.sin(theta),s.handle)
      open=.64*s.place+.51*s.handle
      angle-=theta*s.handle
    }else if(s.handle){
      const slap=s.name==='MP5',k=s.handle
      x=mix(x,slap?-.115:-.103,k)
      y=mix(y,(slap?.371:.156)-s.bolt,k)
      z=mix(z,slap?.049+.043*s.lift:.02,k)
      open=slap?s.release*.83:0
    }else if(s.release&&s.name!=='M24'){
      const tap=s.release
      x=mix(x,side?-.078:-.095,tap)
      y=mix(y,s.empty?grip+.036:spec.well,tap)
      z=mix(z,s.empty?-.036:side?-.229:-.288,tap)
      open=(s.empty?.22:.76)*tap
    }
  }
  if(vault){
    x=mix(x,-.326,vault);y=mix(y,.513,vault);z=mix(z,.216,vault)
    angle=mix(angle,.66,vault);roll=mix(roll,1.08,vault);open=vault
  }
  support(p,arm,x,y,z,angle,roll,open)
}

// Sleeves bridge a moving wrist and a camera-local elbow below the frame.
// Align the cuff to that segment independently of the palm's changing pitch.
export function createHands(T,mount,p,reduced){
  const inverse=new T.Matrix4(),basis=new T.Matrix4(),angles=new T.Euler()
  const wrist=new T.Vector3(),along=new T.Vector3(),up=new T.Vector3(),right=new T.Vector3()
  let time=0
  function arm(palm,side){
    wrist.set(side*.021,-.017,.059).applyMatrix4(palm)
    along.set(side*.355,-.565,-.202).multiplyScalar(mount.scale.x).applyMatrix4(inverse).sub(wrist)
    const length=Math.max(.14,along.length())
    along.normalize()
    up.set(side*.44,.73,.85).transformDirection(inverse)
    right.crossVectors(up,along).normalize()
    up.crossVectors(along,right)
    basis.makeBasis(right,up,along)
    angles.setFromRotationMatrix(basis,'YXZ')
    p.pose({x:wrist.x,y:-wrist.z,z:wrist.y,yaw:-angles.y},angles.x,-angles.z)
    const half=Math.PI/2
    p.fabric(0,-(length+.08)*.5,0,.177,.177,length-.047,friendly.cloth,0,half)
    p.oval(0,0,0,.119,.132,.118,hide)
    p.tube(0,-.037,0,.134,.134,.05,cloth,0,half)
    p.tube(0,-.076,0,.154,.154,.061,pad,0,half)
    p.tube(0,-.105,0,.161,.161,.015,trim,0,half)
    p.tube(0,-.132,0,.174,.174,.031,friendly.cloth,0,half)
    p.box(0,-.082,.074,.084,.058,.009,trim)
    if(side<0)p.joint(0,-.08,.076,0,0,0,()=>watch(p,time))
    p.pose(null)
  }
  function begin(t){
    time=reduced?0:t
    mount.updateMatrix()
    inverse.copy(mount.matrix).invert()
  }
  function draw(a,t,s,spec,travel,vault,crawl){
    begin(t)
    poseHands(p,arm,a,s,spec,travel,vault,crawl)
  }
  // Tool grips share the firearm cuffs, wristwatch and elbow anchors. Fingers
  // curl around the near edge of a pack or open as an object leaves the hand.
  draw.grip=(t,side,x,y,z,open=0,pinch=0)=>{
    begin(t)
    const palm=p.pose({x,y,z,yaw:side*.1},-.24*open,side*.15*open)
    p.oval(side*.014,0,0,.11,.151,.136,hide)
    p.box(side*.052,-.006,.005,.024,.091,.087,pad,0,.12)
    for(let j=0;j<4;j++){
      const h=.038-j*.028,w=.03-j*.001,f=reach[j],bend=open*f
      const k=-side*(.059-.025*bend)
      const v=-.049+.09*bend
      p.oval(0,-.037,h,.055,.054,w*1.16,cloth)
      link(p.oval,0,-.043,h,k,v,h,w,pad,.019)
      link(p.oval,k,v,h,k-side*(.036-.027*bend),v+.035+.034*bend,h,w,hide,.016)
    }
    link(p.oval,0,-.024,.057,-side*.047,.001,.086,.048,cloth,.016)
    link(p.oval,-side*.047,.001,.086,-side*.082,.05,.078-.028*pinch,.042,pad,.026)
    arm(palm,side)
  }
  return draw
}

export function vaultReach(a){
  if(!a.vault)return 0
  const u=a.vault.time/a.vault.duration
  return ramp(u,.01,.27)-ramp(u,.59,.96)
}
