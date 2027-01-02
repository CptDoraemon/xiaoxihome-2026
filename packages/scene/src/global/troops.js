import {fieldProfile,fieldWeapon,fieldTool} from './field-weapons.js'
import {gearKind} from './equipment.js'
import {handling} from './reload-motion.js'
import {clamp,launcherPhase,rules} from './config.js'
import {altitude,ground} from './elevation.js'

import {teamStyle} from './factions.js'
import {braceDuration,riseDuration} from './casualty.js'
const boot=0x202c30,gun=0x29343c,steel=0x62747a,strap=0x393e35,khaki=0xa79c79
const sides=[-1,1],half=Math.PI/2
const blend=(a,b,u)=>a+(b-a)*u
const sat=x=>clamp(x,0,1)
const ease=x=>sat(x)**2*(3-2*sat(x))

// Shared by the landing crew, parachutists and troops on foot. Coordinates
// are relative to the pelvis, so packs and webbing turn with the torso.
function jacket(p,a,near,x,y,z){
  const style=teamStyle(a.team,p.viewerTeam)
  const {box,hull,fabric}=p
  const uniform=style.cloth,vest=style.vest,edge=style.trim
  fabric(x,y,z+.25,.472,.346,.523,uniform)
  hull(x,y,z+.274,.471,.367,.411,vest)
  fabric(x,y+.023,z+.532,.226,.221,.207,vest)
  box(x,y,z+.041,.418,.302,.084,strap)
  if(!near)return
  const pack=a.role===2?.219:a.role===3?.105:.16
  hull(x,y-.187-pack*.36,z+.267,.369,pack,.407,vest)
  box(x,y-.187-pack*.83,z+.323,.317,.062,.205,edge)
  box(x,y-.2-pack*.94,z+.327,.207,.041,.055,style.paint)
  for(const s of sides){
    box(x+s*.139,y-.2-pack*.81,z+.239,.031,.068,.349,strap)
    box(x+s*.139,y-.2-pack*.88,z+.208,.046,.067,.046,khaki)
    box(x+s*.158,y+.154,z+.382,.063,.064,.32,strap,0,.146,s*.09)
    box(x+s*.16,y+.189,z+.344,.066,.029,.056,edge)
    box(x+s*.216,y-.029,z+.062,.079,.127,.146,vest)
    box(x+s*.216,y-.029,z+.107,.094,.138,.037,edge)
  }
  for(let j=-1;j<=1;j++){
    box(x+j*.113,y+.193,z+.19,.104,.101,.165,strap)
    box(x+j*.113,y+.21,z+.214,.099,.093,.115,edge)
    box(x+j*.113,y+.26,z+.236,.094,.015,.03,vest)
  }
  box(x,y+.177,z+.379,.192,.042,.066,gun)
  box(x,y+.203,z+.379,.129,.017,.026,style.paint)
  if(a.role===0){
    box(x,y-.23-pack,z+.165,.119,.026,.034,0xffefdc)
    box(x,y-.23-pack,z+.165,.034,.026,.117,0xffefdc)
  }else if(a.role===1){
    p.tube(x-.18,y-.267,z+.318,.087,.087,.741,0x4f5a3b)
    for(const k of sides)p.tube(x-.18,y-.267,z+.318+k*.316,.102,.102,.058,boot)
  }else if(a.role===2){
    box(x,y-.229-pack,z+.114,.277,.096,.112,0x5d6441)
    for(const s of sides)box(x+s*.084,y-.281-pack,z+.114,.036,.013,.111,khaki)
  }else{
    box(x-.158,y-.253,z+.356,.093,.094,.2,gun)
    box(x-.158,y-.251,z+.601,.013,.014,.379,boot,0,.096)
    fabric(x,y,z+.49,.48,.381,.117,vest)
  }
}
function helmet(p,a,near,x,y,z){
  const style=teamStyle(a.team,p.viewerTeam)
  const {box,oval}=p,vest=style.vest,edge=style.trim
  oval(x,y,z,.272,.292,.329,a.i%3?0xb98055:0x915e42)
  oval(x,y-.006,z+.12,.359,.389,.239,vest)
  box(x,y+.134,z+.043,.289,.078,.089,boot)
  if(!near)return
  p.fabric(x,y-.007,z+.113,.358,.391,.081,edge)
  box(x,y-.193,z+.1,.168,.047,.077,gun)
  box(x,y-.219,z+.099,.085,.012,.019,khaki)
  box(x,y+.157,z+.107,.319,.104,.033,vest)
  box(x,y+.191,z+.152,.092,.036,.081,gun)
  oval(x,y+.093,z-.061,.275,.189,.167,strap)
  for(const s of sides){
    box(x+s*.071,y+.174,z+.045,.127,.023,.063,0x246073,s*.117)
    box(x+s*.071,y+.188,z+.059,.093,.009,.012,0x96d3d8,s*.117)
    box(x+s*.156,y,z+.077,.041,.222,.053,boot)
    oval(x+s*.153,y,z-.004,.093,.14,.163,gun)
    box(x+s*.197,y,z-.004,.024,.082,.081,vest)
  }
  box(x-.144,y+.097,z-.053,.018,.232,.019,gun,-.28,-.34)
  box(x-.103,y+.198,z-.084,.059,.039,.039,boot)
}

// Vehicle seats and the harness supply their own lower body and weapon.
export function soldier(p,a,near,x,y,z,weapon){
  const style=teamStyle(a.team,p.viewerTeam)
  const hip=z+.52
  jacket(p,a,near,x,y,hip)
  helmet(p,a,near,x,y+.047,hip+.716)
  if(a.drop||weapon==='helm')return
  for(const s of sides){
    const reach=s===1?.246:.483
    const wx=weapon?weapon.side+s*.061:x+s*.18
    const wy=weapon?y+reach*Math.cos(weapon.pitch):y+.527
    const wz=weapon?weapon.height+reach*Math.sin(weapon.pitch)-.073:hip+.221
    const ex=x+s*.29,ey=y+.125,ez=hip+.306
    limb(p.fabric,x+s*.208,y,hip+.472,ex,ey,ez,.17,style.cloth)
    p.box(x+s*.248,y+.061,hip+.388,.174,.192,.058,style.paint,0,.53)
    limb(p.fabric,ex,ey,ez,wx,wy,wz,.132,style.cloth)
    if(near)p.oval(wx,wy,wz,.125,.154,.118,boot)
  }
}

// Each segment starts and ends at a shared joint. The cylinder's local +Z
// (up) points at the proximal joint. Its narrower end meets the wrist/ankle.
function limb(draw,x,y,z,u,v,h,width,color,depth=width){
  const dx=x-u,dy=y-v,dz=z-h,r=Math.hypot(dx,dy)
  draw((x+u)/2,(y+v)/2,(z+h)/2,width,depth,Math.hypot(r,dz)+.057,color,
    Math.atan2(dx,dy),-Math.atan2(r,dz))
}

function legs(p,a,q,near,hipY,hipZ,flat,fall){
  const style=teamStyle(a.team,p.viewerTeam)
  const {fabric,box,hull}=p
  const {f,r,phase,low,sprint}=q
  const moving=Math.min(1,Math.hypot(f,r)),air=sat(-q.contact*4)*(1-flat)
  const step=(.352+.1*sprint-.152*low)*(1-.55*flat)
  for(const s of sides){
    const swing=Math.sin(phase)*s,raise=Math.max(0,Math.cos(phase)*s)
    const footX=s*(.154+.077*low+.112*flat)+r*swing*step
    const footY=a.climbing?.22:blend(-s*.108*(1-moving)+f*swing*step-air*(.245+s*.163),
      -.983+fall*s*.086+.125*s*flat*moving*Math.sin(phase),flat)
    const px=a.x+footX*q.c+footY*q.s,py=a.y+footY*q.c-footX*q.s
    const slope=near&&!a.z?clamp(ground(px,py)-q.floor,-.23,.23):0
    const ankle=a.climbing?.29+.18*s*Math.sin(a.climbing.phase):.107+slope+(.185+sprint*.14)*raise*moving*(1-.75*flat)+air*(.157+s*.092)
    if(near&&!a.z&&!a.swim&&ankle-slope<.195)
      p.shade(footX,footY,q.contact+slope,.427,.509,1,0)
    const lift=Math.sqrt(Math.max(.003,.41**2-((hipZ-ankle)**2+(hipY-footY)**2)*.25))
    const kneeX=blend((s*.126+footX)*.5+s*low*.054,s*(.23+.18*raise*moving),flat)
    const kneeY=(hipY+footY)*.5+lift*(1-flat)
    const kneeZ=blend((hipZ+ankle)*.51+air*.118,.125+slope*.47,flat)
    limb(fabric,s*.111,hipY,hipZ,kneeX,kneeY,kneeZ,.202,style.cloth,.223)
    limb(fabric,kneeX,kneeY,kneeZ,footX,footY,ankle,.157,style.cloth,.177)
    const pitch=-.55*moving*raise-.67*flat
    hull(footX,footY+.042,ankle-.012,.16,.286,.162,boot,s*.07,pitch)
    if(!near)continue
    box(footX,footY+.043,ankle-.081,.165,.295,.048,0x141e24,s*.07,pitch)
    box(footX,footY,ankle+.048,.163,.178,.085,strap)
    hull(kneeX,kneeY+.076*(1-flat),kneeZ-.031*flat,.152,.123,.174,style.vest,0,-flat)
    box(kneeX,kneeY+.139*(1-flat),kneeZ-.076*flat,.096,.039,.088,strap,0,-flat)
    box((s*.111+kneeX)/2+s*.091,(hipY+kneeY)/2,(hipZ+kneeZ)/2,.065,.127,.16,style.trim,0,-flat)
  }
}

function carry(p,a,q,t,near,sy,sz,flat,fall,hit,level){
  const style=teamStyle(a.team,p.viewerTeam)
  const {box,oval}=p,slot=a.slot,spec=fieldProfile(a.ammo[slot]?.name)
  if(a.climbing||a.erecting){
    const cycle=a.climbing?Math.sin(a.climbing.phase):Math.sin(t*8)
    for(const k of sides){
      const z=sz+.12+cycle*k*.26,x=k*.28
      limb(p.fabric,k*.204,sy,sz,k*.31,.22,z-.19,.16,style.cloth)
      limb(p.fabric,k*.31,.22,z-.19,x,.45,z,.132,style.cloth)
      oval(x,.45,z,.15,.15,.15,boot)
    }
    if(spec)p.joint(.24,sy-.24,sz-.04,.4,-1.16,0,()=>fieldWeapon(p,spec,level,null,0,a,1))
    return
  }
  if(a.rappel||a.cabinSide){
    // The rope is just inboard of the shoulder. Stagger both grips
    // vertically and sling the weapon against the vest during descent.
    const side=Math.sign(a.rappel||a.cabinSide)
    for(const k of sides){
      const z=sz+(k===side?.31:.06),x=-side*.24
      const ex=k*.31,ey=sy+.2
      limb(p.fabric,k*.204,sy,sz,ex,ey,sz-.09,.168,style.cloth)
      limb(p.fabric,ex,ey,sz-.09,x,.32,z,.136,style.cloth)
      oval(x,.32,z,.15,.16,.14,boot)
    }
    if(spec)p.joint(.165*side,sy+.19,sz-.1,side*.7,-1.15,0,()=>fieldWeapon(p,spec,level,null,0,a,1))
    return
  }
  const pistol=slot===1,launcher=spec?.launcher
  const paddles=slot===5&&a.role===0
  const age=a.firedSlot!=null&&a.firedSlot!==slot?Infinity:t-a.fired
  const recoil=sat(1-age/.124)
  const duration=a.ammo[slot]?.gun?.[7]
  const phase=a.reload&&duration?1-(a.reload-t)/duration:launcherPhase(a,t)??0
  const load=ease(phase*5)-ease((phase-.79)*4.76)
  const motion=level===2&&duration&&(phase||age<.9||!a.ammo[slot].left)?handling(a,t,age,false):null
  const pull=motion?.pull??(ease((phase-.21)*5)-ease((phase-.5)*5))
  const sprint=q.sprint*(1-flat)*sat((age-.15)*6)*(1-load)
  const yaw=-.84*sprint-.37*load-.89*fall
  const pitch=blend((a.rescuing?-.77:a.pitch||0)+.073*recoil-.23*sprint-.23*hit,.25,load)*(1-fall)
  const gx=(paddles?0:.132)+.165*fall,gy=sy+.113-.067*recoil+.102*sprint,gz=sz+.021+.101*flat-.082*load-.122*sprint-.179*fall+(launcher?.099:0)
  const c=Math.cos(pitch),s=Math.sin(pitch),cs=Math.cos(yaw),sn=Math.sin(yaw)
  const grip=spec?.grip??.161,well=launcher?.282:spec?.well??.282
  for(const k of sides){
    const support=k<0
    const bolt=!support&&motion?.handBolt
    const f=paddles?.405:support?blend(pistol?.445:.48,well,load):bolt?blend(grip,.17-motion.bolt,bolt):grip
    const dz=paddles?-.075:(support?-.046-.11*load-.18*pull:bolt?-.103+.144*bolt:-.103)*(1-.9*fall)
    const forward=f*c-dz*s,across=paddles?k*.139:support?-.05-.082*pull:.027
    const wx=gx+forward*sn+across*cs,wy=gy+forward*cs-across*sn,wz=gz+f*s+dz*c
    const ex=k*(.299+.079*flat)+wx*.25,ey=blend(sy,wy,support?.55:.19)-.071*(1-flat)
    const ez=Math.max(.097,(sz+wz)*.5-.235-.047*flat)
    limb(p.fabric,k*.204,sy,sz,ex,ey,ez,.168,style.cloth)
    limb(p.fabric,ex,ey,ez,wx,wy,wz,.135,style.cloth)
    box((k*.204+ex)/2,(sy+ey)/2,(sz+ez)/2,.181,.177,.064,style.paint,0,.26)
    if(near){
      oval(ex,ey,ez,.151,.162,.156,style.vest)
      oval(wx,wy,wz,.122,.153,.135,boot,yaw,pitch)
      for(let j=-1;j<=1;j++)box(wx-.032,wy+j*.033,wz-.017,.091,.027,.061,strap,yaw,pitch)
    }
  }
  p.joint(gx,gy,gz,yaw,pitch,0,()=>{
    if(spec)fieldWeapon(p,spec,level,motion,pull,a,age)
    else if(slot>2)fieldTool(p,gearKind(a),level,style)
  })
}

// Visual state belongs to a map. Never write render interpolation back to
// the simulation. A distant actor returning to view starts in its new stance.
export function infantry(model){
  const poses=new WeakMap()
  return (a,t,near,reduced,foot,level=near?1:0,parts=model)=>{
    let q=poses.get(a)
    const down=!!(a.down||a.dead),still=down||reduced
    const input=a.input||{},f=still?0:a.rollout||input.f||0,r=still?0:input.r||0
    const scale=1/Math.max(1,Math.hypot(f,r))
    const prone=Number(!!(a.prone||a.swim||down)),low=Math.max(Number(!!a.low&&!prone),.68*(a.brace||0))
    const sprint=Number(!!(input.run&&(f||r)&&!low&&!prone))
    const dt=q?t-q.time:1
    if(!q||dt<0||dt>.35||reduced){
      q={phase:a.i*1.71+9*t,low,prone,fall:Number(down),f:f*scale,r:r*scale,sprint}
      poses.set(a,q)
    }else{
      const k=1-Math.exp(-dt*15)
      q.f=blend(q.f,f*scale,k);q.r=blend(q.r,r*scale,k)
      q.sprint=blend(q.sprint,sprint,k);q.low=blend(q.low,low,k)
      q.prone=blend(q.prone,prone,1-Math.exp(-dt*(down?6:11)))
      q.fall=blend(q.fall,Number(down),1-Math.exp(-dt*8))
      q.phase+=dt*(9+4*q.sprint-3*q.prone)
    }
    const rising=a.recovery&&t-a.recovery.at
    if(!reduced&&!down&&a.recovery&&rising<riseDuration){
      const lift=ease((rising-braceDuration)/(riseDuration-braceDuration))
      q.low=blend(1,low,lift);q.prone=prone*lift;q.fall=0
      q.f*=lift;q.r*=lift;q.sprint*=lift
    }
    const body=a.climbing||a.cabinYaw?{x:a.x,y:a.y,yaw:a.climbing?.yaw??a.yaw+a.cabinYaw}:a
    q.time=t;q.floor=ground(a.x,a.y);q.c=Math.cos(body.yaw);q.s=Math.sin(body.yaw)
    q.contact=a.cabinSide?0:foot-q.floor-a.z
    const flat=q.prone,fall=q.fall,move=Math.min(1,Math.hypot(q.f,q.r))
    const hit=!reduced&&a.hit>t?Math.sin(Math.PI*sat((a.hit-t)/.4))**3:0
    const lean=-.123-.119*q.sprint-.192*q.low-1.166*flat+.217*hit
    const hipY=-.086*q.low-.49*flat-.09*hit
    const hipZ=blend(.861-.395*q.low+.051*move*Math.cos(q.phase*2),a.swim?.074:.227,flat)
    const sy=hipY-.466*Math.sin(lean),sz=hipZ+.466*Math.cos(lean)
    parts.pose(body,a.cabinPitch||0,a.cabinRoll||0,0,altitude(a))
    legs(parts,a,q,near,hipY,hipZ,flat,fall)
    parts.joint(0,hipY,hipZ,0,lean,.38*fall,()=>jacket(parts,a,near,0,0,0))
    const headZ=sz+.223-.115*flat-.167*fall
    parts.joint(.034-.165*fall,sy+.068+.124*flat,headZ,0,(a.rescuing?-.77:a.pitch||0)*.62-.38*fall,.36*fall,
      ()=>helmet(parts,a,near,0,0,0))
    carry(parts,a,q,t,near,sy,sz,flat,fall,hit,level)
    parts.pose(null)
  }
}
export function ragdoll(p,a,r,t,near,level=near?1:0){
  const style=teamStyle(a.team,p.viewerTeam)
  const [hip,chest,head]=r.nodes,dx=chest.x-hip.x,dy=chest.y-hip.y
  const yaw=Math.atan2(-dx,-dy),pitch=Math.atan2(Math.hypot(dx,dy),chest.z-hip.z)
  p.pose({...hip,yaw},pitch)
  jacket(p,a,near,0,0,0)
  p.pose({...head,yaw},pitch)
  helmet(p,a,near,0,0,0)
  p.pose(null)
  // A living casualty briefly raises the free hand. Keep the physics
  // nodes untouched so the gesture does not pull the body along the floor.
  const wave=a.down&&near&&t-r.start>.75?Math.max(0,Math.sin((t-r.start-.75)*1.87))**2:0
  const hand=r.nodes[5],elbow=r.nodes[4]
  const wrist=wave?{x:blend(hand.x,elbow.x,wave),y:blend(hand.y,elbow.y,wave),z:blend(hand.z,elbow.z+.31,wave)}:hand
  function segment(k,w,color){
    const u=r.nodes[k],v=k===4?wrist:r.nodes[k+1]
    limb(p.fabric,u.x,u.y,u.z,v.x,v.y,v.z,w,color)
  }
  for(const i of [3,9]){
    segment(i,.169,style.cloth);segment(i+1,.137,style.cloth)
    segment(i+3,.205,style.cloth);segment(i+4,.164,style.cloth)
    for(const k of [i+2,i+5]){
      const j=k===5?wrist:r.nodes[k],foot=k===i+5
      p.hull(j.x,j.y,j.z,foot?.18:.118,foot?.296:.16,foot?.162:.107,boot,a.yaw)
    }
  }
  const spec=fieldProfile(r.weapon)
  if(!spec)return
  const gunAt=r.nodes[15],age=Math.min(1,t-r.start),spin=gunAt.z>gunAt.floor+.018?age*9:0
  const thickness=spec.launcher?(spec.id>=12?.137:.112):spec.pistol?.033:spec.id===4?.076:spec.id===5?.068:.051
  const z=gunAt.z+(thickness-gunAt.r)*sat(1-(gunAt.z-(gunAt.floor??0))/.15)
  p.pose({...gunAt,z,yaw:r.yaw+age*2.4},spin,half)
  p.joint(0,-spec.center,0,0,0,0,()=>fieldWeapon(p,spec,level))
  p.pose(null)
}
export const fallen=(a,t)=>a.dead&&a.hit>a.dead-rules.respawn&&t<a.dead-rules.respawn+1.2&&a.z<.5
