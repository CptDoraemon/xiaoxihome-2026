import {createHands,vaultReach} from './weapon-hands.js'
import {handling,boltTimes,ramp as ease} from './reload-motion.js'
import {eye,seatPosition} from './ballistics.js'
import {obstruction} from './terrain.js'
import {handheld,magnified} from './optics.js'
import {flash} from './flash.js'
import {angle,clamp,launcherPhase} from './config.js'
import {equipped} from './equipment.js'
import {fittings,receivers} from './receivers.js'
import {feed,mechanism} from './firearms.js'
import {sightWindow} from './sight-window.js'
import {shotFinish} from './shot-finish.js'
// Only lower the render model. Keep centre ray, collision and shot timing
// independent of a short obstruction test at eye level.
export function wallClearance(a,field,reach){
  if(a.v||a.drop||a.vault||a.swim||a.down||a.dead)return 0
  const point=seatPosition(a),h=eye(a),d=reach*Math.cos(a.pitch)
  const end={x:point.x+Math.sin(a.yaw)*d,y:point.y+Math.cos(a.yaw)*d}
  const fraction=obstruction(point,end,h,h+reach*Math.sin(a.pitch),[],0,null,field)
  return 1-ease(fraction,.28,1)
}
// Camera-local model. The reticle and all hit tests still use the world camera.
export function weaponModel(T,camera,geometry,reduced,tile){
  const mount=new T.Group()
  camera.add(mount)
  const parts=geometry.batch(mount,{box:144,tube:102,oval:84,hull:8,cone:10,blade:3,flame:2,glow:10,puff:12,fabric:4},true,true)
  const window=sightWindow(mount)
  const models=receivers(T,mount,tile,window)
  const {box,tube,oval}=parts
  const hands=createHands(T,mount,parts,reduced)
  const black=0x172028,gun=0x34414a,rail=0x53616a,metal=0x819097
  const half=Math.PI/2
  const shimmer=new T.Vector3()
  let last,yaw=0,pitch=0,lagX=0,lagY=0,run=0,stride=0,gait=0,brake=0,wall=0,previous,casings=[]
  function draw(a,t,zoom,third,dt,pose,field,heat=0){
    shimmer.set(0,0,0)
    mount.visible=handheld(a)&&(!a.v||!third)&&!a.drop&&!a.down&&!(zoom>.82&&magnified(a))&&!!a.ammo[a.slot]
    if(a.down||a.dead)mount.visible=!!(pose&&pose.lower<1&&!reduced&&a.slot<3&&a.fellAt!=null)
    if(!mount.visible){last=null;return}
    const scope=magnified(a)&&a.slot<3
    window.update(scope?zoom:0,camera.aspect)
    if(a.slot>=3){
      last=null
      models.show(null)
      equipped(parts,mount,a,t,zoom,reduced)
      return
    }
    const side=a.slot===1,long=!a.slot&&a.role===3,heavy=!a.slot&&a.role===2
    const launcher=a.slot===2&&a.role===1,grenade=a.slot===2&&a.role===0
    const cycle=launcherPhase(a,t)??0
    const swap=ease(cycle,.065,.335)-ease(cycle,.715,.99)
    const exchange=ease(cycle,.225,.47)-ease(cycle,.495,.745)
    const seat=ease(cycle,.675,.762)-ease(cycle,.762,.84)
    const age=a.firedSlot!=null&&a.firedSlot!==a.slot?Infinity:t-(a.fired??-10)
    const s=handling(a,t,age,reduced)
    const {kick,load}=s,manual=long&&!a.team
    const duration=a.ammo[a.slot]?.gun?.[7]
    const moving=!reduced&&!a.v&&(a.input?.f||a.input?.r)
    const vault=reduced?0:vaultReach(a)
    if(last!==a||previous!==a.slot||dt>.3){
      lagX=lagY=run=stride=gait=brake=wall=0;casings.length=0
      yaw=a.yaw;pitch=a.pitch
    }
    last=a;previous=a.slot
    const decay=Math.exp(-dt*14)
    lagX=clamp((lagX+angle(a.yaw-yaw))*decay,-.16,.16)
    lagY=clamp((lagY+a.pitch-pitch)*decay,-.11,.11)
    yaw=a.yaw;pitch=a.pitch
    const sprint=moving&&(a.input.run||a.burst)&&!a.low&&!a.swim&&!a.prone&&!a.reload&&!cycle&&age>.18
    run+=(Number(!!sprint)-run)*(1-decay)
    const prior=stride
    stride+=(Number(!!moving)-stride)*(1-decay)
    gait+=Math.min(.07,dt)*stride*(a.prone?5.1:a.low?7.2:9+4*run)
    brake=brake*Math.exp(-dt*10)+Math.max(0,prior-stride)
    const desired=!reduced&&zoom<1&&!load?wallClearance(a,field,side?.76:long||launcher?1.22:1.08):0
    wall+=(desired-wall)*(1-Math.exp(-dt*19))
    const k=.43
    mount.scale.setScalar(k)
    const low=1-zoom,swing=zoom*low
    const sway=reduced?0:low*(1-load)
    const close=wall*sway,dip=run*sway*(1-wall)
    const walk=Math.sin(gait)*stride*(a.low?.68:1)*sway
    const breath=.004*Math.sin(t*1.94)*sway*(1-stride)
    const crawl=a.prone?sway:0,travelScale=reduced?.34:1
    const hip=-.226+.009*walk*walk+.016*kick+.077*load*travelScale
    const aimed=-(side?.079:launcher?.132:.118)+.003*kick
    const rear=a.team&&!side&&!launcher
    const cycleAway=s.handBolt*sway
    const coverMove=(s.handle+s.place*.55)*travelScale*Number(s.name==='M249')
    mount.position.set(((.153*Math.min(1,camera.aspect))*low+walk*.012+breath+(launcher?.068:0)*zoom+
      .103*dip+.054*close-.032*load*travelScale-.139*lagX*sway+.045*vault-.093*cycleAway)*k,
      (hip*low+aimed*zoom+breath-.055*swing-.049*dip-.114*lagY*sway-.081*close-.033*crawl-.014*brake*sway-.213*vault-.108*coverMove)*k,
      ((-.265+.035*kick)*low+(-.333+.022*kick)*zoom-(.14+(rear?.092:0))*load*travelScale+
        .068*close-.046*brake*sway+.013*walk*run-.104*cycleAway-.13*coverMove)*k)
    mount.rotation.set((.035+kick*.041)*low+kick*.009*zoom+.14*load*travelScale-.18*dip-.28*lagY*sway-
        .51*close+.06*brake*sway+breath-.27*vault,
      .104*low+s.twist*travelScale+.49*dip+.34*lagX*sway+.16*close+.012*walk,
      .012*low+.108*swing-s.tilt*travelScale-.29*dip-.19*close+.023*walk-.15*crawl-.34*vault+.29*cycleAway,'YXZ')
    if(!reduced&&a.burst){mount.rotation.x+=.71*dip;mount.rotation.z-=.33*dip}
    // Centre the actual eyepiece before the iris opens. The magnification
    // still follows the reversible zoom lens and never moves the aim ray.
    if(scope&&zoom>0){
      const align=ease(zoom,.04,.53),approach=ease(zoom,.32,.81)
      mount.position.x+=(k*(launcher?.068:0)-mount.position.x)*align
      mount.position.y+=(-k*(launcher?.132:.12)-mount.position.y)*align
      mount.position.z+=(k*(-.319+.116*approach)-mount.position.z)*align
      mount.rotation.x*=1-align
      mount.rotation.y*=1-align
      mount.rotation.z*=1-align
    }
    if(pose?.lower){
      mount.position.y-=.37*pose.lower
      mount.rotation.x-=.55*pose.lower
      mount.rotation.z-=.41*pose.lower
    }
    if(swap){
      const motion=reduced?.24:1
      mount.position.x+=k*.085*swap*motion
      mount.position.y-=k*(.084*swap+.031*seat)*motion
      mount.position.z-=k*.453*swap*motion
      mount.rotation.y+=.806*swap*motion
      mount.rotation.x+=.185*swap*motion
      mount.rotation.z-=.46*swap*motion
    }
    const spec=launcher?null:fittings(a)
    const end=spec?.end??.755
    models.show(spec,s.bolt,s.cover)
    if(spec)feed(parts,a,s,spec.well)
    const travel=exchange*(reduced?.22:1)
    const handX=-(cycle<.48?.24:.34)*travel,handY=-.162*travel,handZ=-1.04*travel
    hands(a,t,s,spec,{x:handX,y:handY,z:handZ},vault,crawl*walk)
    if(launcher){
      const paint=a.aa?0x636e6f:a.team?0x81724f:0x596644
      const empty=!a.ammo[2].left||cycle>0&&cycle<.48
      parts.pose({x:handX,y:handY,z:handZ,yaw:.145*travel})
      tube(0,.293,0,.151,.151,.924,paint,0,half)
      for(const j of [-.023,.029,.61,.722])tube(0,j,0,.174,.174,.045,black,0,half)
      for(const j of [.053,.577,.691])tube(0,j,0,.163,.163,.018,a.aa?0x79bfd3:0xe2b34c,0,half)
      tube(0,-.156,0,.169,.169,.052,rail,0,half)
      tube(0,-.186,0,.137,.137,.012,black,0,half)
      if(!empty){
        tube(0,-.195,0,.111,.111,.015,paint,0,half)
        box(0,-.205,0,.071,.009,.013,metal)
      }
      box(0,.451,.079,.047,.128,.009,empty?black:0xffdf94)
      for(const s of [-1,1])box(s*.077,.301,0,.013,.165,.026,rail)
      parts.pose(null)
      box(.036,.284,-.076,.146,.326,.044,gun)
      // The optic stays bolted to the grip as the tube is removed.
      for(const y of [.166,.304]){
        box(.095,y,.023,.04,.053,.211,gun)
        box(.014,y,.103,.196,.053,.031,rail)
        tube(-.082,y,.114,.026,.026,.011,metal)
        box(.073,y,-.037,.042,.063,.018,rail)
      }
      box(.085,.255,.049,.038,.193,.039,gun)
      box(.069,.187,-.153,.082,.105,.163,black,0,-.17)
      box(-.064,.162,.045,.026,.09,.019,swap>.25||empty?0xcf612d:0x75c589)
      box(-.084,.21+.076*seat,-.053,.032,.104,.044,metal)
      for(let i=0;i<6;i++)box(0,.42+i*.024,.074,.062,.011,.018,rail)
      box(.056,.23,.056,.037,.269,.028,black)
      box(.034,.218,.072,.045,.128,.012,0xe2dbb3)
      for(let i=0;i<5;i++)box(.034,.18+i*.014,.079,.032,.005,.004,black)
      box(-.06,.236,-.072,.09,.131,.132,paint)
      if(a.aa){
        tube(.108,.35,.016,.083,.083,.52,gun,0,half)
        tube(.108,.088,.016,.069,.069,.014,0x44949f,0,half)
        for(let i=0;i<4;i++)tube(.108,.132+i*.015,.016,.092,.092,.009,black,0,half)
      }
      box(-.068,.221,.074,.073,.258,.076,gun)
      tube(-.068,.18,.132,.086,.086,.197,black,0,half)
      for(let i=0;i<4;i++)tube(-.068,.09+i*.017,.132,.095,.095,.009,rail,0,half)
      tube(-.068,.188,.189,.049,.049,.05,gun)
      tube(-.068,.078,.132,.068,.068,.01,0x276274,0,half)
      oval(-.083,.069,.142,.027,.008,.013,0x87d3d2)
    }else{
      mechanism(parts,a,spec.grip,s)
      if(grenade){
        tube(0,.444,-.061,.087,.087,.355,gun,0,half)
        const slide=.076*Math.sin(Math.PI*Math.min(1,age/.78))
        for(let j=0;j<8;j++)tube(0,.359+.026*j+slide,-.071,.116,.116,.019,black,0,half)
        for(const y of [.596,.646])tube(0,y+slide,-.071,.122,.122,.023,rail,0,half)
        box(-.078,.281,.107,.018,.03,.204,gun)
        for(let i=0;i<5;i++)box(-.078,.261,.056+i*.031,.046,.008,.006,0xecc776)
        for(const s of [-1,1])box(.059*s,.344,-.026,.018,.189,.076,rail)
      }
    }
    const size=side?.33:launcher?.84:heavy?.69:.58
    const height=grenade?-.071:side?.027:0,muzzle=grenade?.665:launcher?.755:end
    const ejection=(a.fired??-10)+(manual?boltTimes.eject:.016)
    if(!reduced&&duration&&age>=0&&t>=ejection&&t-ejection<.13&&casings.at(-1)!==ejection)casings.push(ejection)
    while(casings.length&&(t-casings[0]>.24||casings.length>5))casings.shift()
    for(const start of casings){
      const u=t-start
      const x=.058+u*(1.39+.17*Math.sin(start*134)),y=.161-u*.39,z=.028+u*(1.51-7.28*u)
      parts.pose({x,y,z,yaw:u*42},u*21,u*18)
      const l=side?.026:.046
      tube(0,0,0,.013,.013,l,0xe3ae51)
      tube(0,0,-l*.47,.015,.015,.004,0xffdc83)
      tube(0,0,l*.511,.01,.01,.002,black)
      parts.pose(null)
    }
    if(!reduced&&duration){
      const quiet=!shotFinish(a.ammo[a.slot].name).ports
      if(age>=.032&&age<.54)for(let j=0;j<4;j++){
        const u=age-.032-j*.042
        if(u>0)parts.puff(.14*u*Math.sin(j+3*age),end+.06+u*.48,height+u*.34,
          .061+u*.38,(.38-.59*u)*(1-.73*zoom)*(quiet?.43:1),.082+.54*u,0xc3c8bf)
        if(j<2&&u>0)parts.puff(.055+u*.128,.154,.042+u*.24,.028+u*.13,.18*(1-u)*(1-zoom),.062+u*.27,0xb1b7b7)
      }
      // The wisps use a continuous clock. A new shot adds heat but never
      // resets the drift of smoke from previous rounds.
      const steam=ease(heat,.16,.95)*(1-.93*zoom)
      if(steam>.005)for(let j=0;j<5;j++){
        const u=(t*1.12+j*.2)%1
        const dx=.063*Math.sin(6*u+t*2.1)*u
        parts.puff(dx,end+.036+.18*u,height+.036+.33*u,.042+.18*u,
          steam*.24*Math.sin(u*Math.PI),.083+.32*u,0xc2ccc7)
      }
      const amount=ease(heat,.42,.96)*(1-zoom)*(1-load)
      if(amount>0){
        shimmer.set(0,height,-end).applyMatrix4(mount.matrix).applyMatrix4(camera.projectionMatrix)
        shimmer.set(.5+.5*shimmer.x,.5+.5*shimmer.y,amount)
      }
    }
    // Fade the local plume before the spent tube leaves the mount.
    const plume=launcher?.29:.67
    if((launcher||grenade)&&age>=0&&age<plume){
      for(let i=0;i<9;i++){
        const u=age/plume,d=age*(.16+i*.12),r=(launcher?.22:.143)+u*.46
        parts.puff(d*Math.sin(i*2.4),muzzle+.131+d,height+d*Math.cos(i*2.4)+u*.18,r,(1-u)*.84,r*.81,0xd7cdb6)
      }
    }
    const lip=side||launcher||grenade||spec.id===3?0:long?.06:.018
    flash(parts,0,muzzle+lip,height,size*(reduced?.45:1-.36*zoom),age,a)
  }
  return {draw,shimmer,dispose(){window.dispose();models.dispose()}}
}
