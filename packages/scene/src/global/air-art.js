import {soldier,teams} from './troops.js'
import {frame} from './geometry.js'
import {altitude} from './elevation.js'

const dark=0x202d36,edge=0x516276,canvas=0xebe5cb
function line(p,x,y,z,tx,ty,tz,size,color){
  const dx=tx-x,dy=ty-y,dz=tz-z
  const length=Math.hypot(dx,dy,dz)
  p.tube((x+tx)/2,(y+ty)/2,(z+tz)/2,size,size,length,color,
    Math.atan2(dx,dy),-Math.atan2(Math.hypot(dx,dy),dz))
}
export function airborne(parts,a,t){
  const {inflation:k}=a.drop
  const p=frame(parts,a,a.yaw,altitude(a)),stripe=teams[a.team]
  const suit=a.team?0x54798b:0xbca073
  soldier(p,a,t,true,0,0,.22,true)
  for(const s of [-1,1]){
    const knee=.27+.24*k,side=s*(.32-.14*k)
    line(p,s*.13,0,.81,side,knee,.47,.235,suit)
    line(p,side,knee,.47,side*1.22,knee-.18,.13,.192,dark)
    p.box(side*1.22,knee-.13,.102,.207,.34,.174,dark)
    line(p,s*.23,.04,1.22,s*(.86-k*.37),.03,1.47+.45*k,.156,suit)
    p.oval(s*(.86-k*.37),.03,1.47+.45*k,.18,.16,.223,dark)
    p.box(s*.19,.24,1.22,.069,.073,.53,dark)
  }
  if(!k)return
  const h=2.46+4.99*k,span=.24+4.25*k
  const drift=.2*Math.sin(t*1.9)*k
  // Each inflated cell has a contrasting leading edge, an inlet and a seam.
  for(let j=-6;j<=6;j++){
    const u=j/6,x=span*u+drift,z=h-1.64*k*u*u
    const w=span*.205,tilt=-.63*u
    const color=Math.abs(j)>4||!j?stripe:Math.abs(j)===4?canvas:0x394d4c
    p.oval(x,0,z,w*1.28,3.65*k,.89*k,color,0,.07,tilt)
    p.oval(x,1.37*k,z+.092*k,w,1.11*k,.58*k,color,0,.07,tilt)
    p.oval(x,1.873*k,z+.122*k,w*.72,.09*k,.247*k,dark,0,0,tilt)
    p.oval(x,-1.35*k,z-.085*k,w,1.09*k,.52*k,Math.abs(j)%3?color:canvas,0,0,tilt)
    if(j%2===0)for(const side of [-1,1]){
      const sx=(j<0?-1:1)*.43
      line(p,sx,.045,1.855,x,side*1.03*k,z-.187*k,.023,dark)
    }
  }
  for(const side of [-1,1])line(p,side*.185,.03,1.19,side*.43,.045,1.895,.076,dark)
}

// Camera-space cockpit. The chassis, canopy bows, switches and display
// occupy the lower periphery, leaving the central targeting area clear.
export function cockpit(T,camera,geo){
  const root=new T.Group()
  camera.add(root)
  const p=geo.batch(root,{box:110,tube:28,hull:12,oval:16},true)
  return (v,third,seat)=>{
    root.visible=v?.type==='jet'&&!third&&!seat
    if(!root.visible)return
    const w=Math.min(1.82,camera.aspect)
    root.scale.set(.75*w,.75,.75)
    p.hull(0,.61,-.451,1.12,.41,.431,dark)
    p.box(0,.532,-.251,.743,.22,.04,edge)
    for(const s of [-1,1]){
      p.box(s*.338,.448,-.294,.365,.29,.139,dark,0,.19,s*.21)
      p.box(s*.196,.439,-.237,.236,.061,.151,0x101f25,0,0,s*.09)
      p.box(s*.196,.407,-.236,.192,.018,.107,0x234948,0,0,s*.09)
      for(let j=-2;j<=2;j++)p.box(s*.196,.394,-.234+j*.016,.11+.015*j,.012,.005,0x54eec5,0,0,.061*s)
      for(let j=0;j<5;j++)p.box(s*(.117+.035*j),.404,-.169,.019,.014,.013,j===v.seats[0].mount?0xffba47:edge)
      line(p,.495*s,.574,-.367,.707*s,.987,.111,.059,dark)
      line(p,.707*s,.987,.111,.613*s,1.14,.527,.052,dark)
      line(p,.613*s,1.14,.527,.313*s,1.21,.852,.045,dark)
      line(p,.313*s,1.21,.852,0,1.22,.929,.041,dark)
      line(p,.129*s,.589,-.278,.154*s,.646,.018,.011,0x779ea0)
      p.box(.12*s,.485,-.211,.038,.122,.046,edge)
    }
    p.box(0,.431,-.212,.148,.076,.067,0x162528)
    p.box(0,.389,-.204,.112,.012,.009,0x63f3c8)
    p.box(0,.389,-.221,.084,.012,.005,0xffc54d)
  }
}
