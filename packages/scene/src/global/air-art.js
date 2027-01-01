import {teamStyle} from './factions.js'
import {soldier} from './troops.js'
import {frame} from './geometry.js'
import {altitude} from './elevation.js'
import {jetPanel} from './jet.js'

const dark=0x202d36,edge=0x516276,canvas=0xebe5cb
function line(p,x,y,z,tx,ty,tz,size,color){
  const dx=tx-x,dy=ty-y,dz=tz-z
  const length=Math.hypot(dx,dy,dz)
  p.tube((x+tx)/2,(y+ty)/2,(z+tz)/2,size,size,length,color,
    Math.atan2(dx,dy),-Math.atan2(Math.hypot(dx,dy),dz))
}
export function airborne(parts,a,t){
  const {inflation:k}=a.drop
  const p=frame(parts,a,a.yaw,altitude(a)),style=teamStyle(a.team,parts.viewerTeam)
  const suit=style.cloth,stripe=style.paint
  soldier(p,a,true,0,0,.22)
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
  return (v,third,seat,screen)=>{
    root.visible=v?.type==='jet'&&!third&&!seat
    if(!root.visible)return
    const w=screen.clientWidth||screen.width,h=screen.clientHeight||screen.height
    const panel=jetPanel(w,h),tan=Math.tan(camera.fov*Math.PI/360)
    root.scale.set(.32*tan*camera.aspect,.32*tan,.32)
    const black=0x101a21,steel=0x61737e
    // At depth one, the edges are at ±1 on both axes. Align the display
    // glass to the HUD even when the host renders at a reduced resolution.
    p.box(0,1.16,-.932,2.72,.254,.736,black)
    p.hull(0,1.12,-.738,1.81,.173,.367,dark)
    p.box(0,1.028,-.553,1.34,.091,.043,edge)
    p.box(0,1.017,-.568,1.33,.109,.042,black)
    p.box(0,1.041,-.501,.514,.147,.07,dark)
    for(let i=-4;i<=4;i++)p.box(i*.049,1.016,-.461,.03,.061,.014,black)
    const z=1-2*panel.y/h
    for(const s of [-1,0,1]){
      const x=2*s*panel.offset/w,l=2*(s?panel.width:panel.centre)/w
      p.box(x,1.032,z,l+.04,.087,.394,black)
      p.box(x,1.007,z,l+.022,.048,.348,edge)
      p.box(x,.994,z,l+.005,.037,.326,0x0b1f24)
      for(let i=-2;i<=2;i++){
        p.box(x+i*l*.18,.985,z+.187,.02,.031,.021,steel)
        p.box(x+i*l*.18,.967,z+.188,.013,.007,.011,!s&&v.seats[0].mount===i+2?0xffc14a:black)
        if(!panel.wide){
          const lit=s<0?i+2<Math.ceil(v.hp/20):s>0?i+2<Math.round(v.throttle*5):v.seats[0].mount===i+2
          p.box(x,.966,z+i*.049,l*.7,.012,.012,lit?0x3fa892:black)
        }
      }
    }
    for(const s of [-1,1]){
      const bow=[[1.22,-.6],[1.01,.235],[.754,.655],[.396,.937],[0,1.069]]
      for(let i=1;i<bow.length;i++){
        const [x,z]=bow[i-1],[u,b]=bow[i]
        line(p,x*s,1,z,u*s,1,b,.069,black)
        line(p,x*s*.97,.996,z*.97,u*s*.97,.996,b*.97,.012,steel)
      }
      for(let j=0;j<3;j++){
        const x=s*(.89-.098*j)
        p.box(x,1.02,-.628,.081,.094,.067,j===2?black:dark)
        p.box(x,.969,-.619,.045,.01,.009,j===2?0xffba4b:steel)
      }
      line(p,.269*s,1.057,-.564,.319*s,1.057,-.196,.023,edge)
      p.box(.317*s,1.052,-.202,.026,.032,.049,steel)
      p.box(.279*s,1.04,-.508,.05,.096,.089,black)
      p.box(.291*s,1.007,-.498,.016,.015,.039,steel)
    }
  }
}
