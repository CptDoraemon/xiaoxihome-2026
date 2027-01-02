import {barrelHeat,hotSteel,hotTube} from './barrel-heat.js'
import {helicopter,rotorDrive} from './rotorcraft.js'
import {landingGear,deflection} from './jet.js'
import {launcherPhase} from './config.js'
import {armor} from './armor.js'
import {rib} from './rib.js'
import {steer} from './jeep.js'
import {carrierModel} from './ifv.js'
import {wheelOffset} from './running-gear.js'
import {burner} from './airstream.js'
import {flotation} from './flotation.js'
import {frame} from './geometry.js'
import {vehicleTeam} from './vehicles.js'
import {teamStyle} from './factions.js'
import {soldier} from './troops.js'
import {altitude,groundPitch} from './elevation.js'
import {boatSeat,boatEye} from './ballistics.js'
import {flash,mountedFlash} from './flash.js'
import {gearKind} from './equipment.js'
import {fieldProfile,fieldWeapon,fieldTool} from './field-weapons.js'
import {handling} from './reload-motion.js'

const yellow=0xffcb57,ink=0x19262e,rubber=0x243035,iron=0x41515a,steel=0x82969a,glass=0x164453,
  light=0xffe7a6,red=0xef5530,white=0xe5e9dc,half=Math.PI/2,sides=[-1,1]
function boat(parts,v,t,color,stripe,near,base,viewer,reduced){
  const {box,tube}=parts
  rib(parts,v,reduced?0:t,color,stripe,near,base,viewer,reduced)
  tube(0,2.35,1.05,.17,.17,1.1,iron)
  tube(0,2.35,1.53,.41,.41,.16,steel)
  if(!v.seats[1]){
    box(0,2.5,1.67,.24,.79,.21,ink)
    tube(0,3.23,1.73,.093,.093,1,ink,0,half)
  }
  v.seats.forEach((a,i)=>{
    if(!a)return
    const {x,y}=boatSeat(i)
    if(!i){if(a!==viewer)soldier(parts,a,near,x,y,.52,near?'helm':null);return}
    const gunner=i===1
    const age=t-a.fired,kick=Math.max(0,1-age/.15)||0
    const reload=a.reload?Math.sin(Math.PI*(a.reload-t)/(a.ammo[a.slot]?.gun?.[7]||2)):gunner?0:Math.sin(Math.PI*(launcherPhase(a,t)??0))
    const pose={x,y,yaw:a.yaw-v.yaw,z:0}
    const lift=gunner?.08:boatEye(i)-1.73
    if(near){
      box(x,y,.73+lift*.5,.44,.51,.31+lift,iron)
      box(x,y,.89+lift,.47,.53,.099,rubber)
      for(const s of sides){
        box(x+s*.14,y+.243,.952+lift,.218,.482,.189,color)
        box(x+s*.14,y+.44,.823+lift*.53,.19,.197,.27+lift,iron,0,-.08)
        box(x+s*.14,y+.51,.689,.202,.317,.163,ink)
      }
    }
    const height=gunner?1.71:boatEye(i)-.15,side=gunner?0:.15,pitch=a.pitch+kick*.064-reload*.48
    if(a!==viewer)soldier(frame(parts,pose),a,near,0,-kick*.086,.36+lift-kick*.046,{height,side,pitch})
    if(!gunner&&a===viewer)return
    if(!gunner){
      const spec=fieldProfile(a.ammo[a.slot]?.name)
      const shot=a.firedSlot!=null&&a.firedSlot!==a.slot?Infinity:age
      const motion=near&&a.ammo[a.slot]?.gun?handling(a,t,shot,reduced):null
      parts.joint(x+side*Math.cos(pose.yaw),y-side*Math.sin(pose.yaw),height,pose.yaw,pitch,-reload*.42,()=>{
        if(spec)fieldWeapon(parts,spec,near?1:0,motion,reload,a,shot)
        else fieldTool(parts,gearKind(a),near?1:0,teamStyle(a.team,parts.viewerTeam))
      })
      return
    }
    // The turret keeps its own weapon regardless of the gunner's class.
    parts.joint(x,y,height,pose.yaw,pitch,-reload*.42,()=>{
      const recoil=kick*.085,end=1.52-recoil
      parts.box(side,.39-recoil,0,.21,.69,.19,ink)
      hotTube(parts,side,end-.33,0,.092,.68,iron,barrelHeat(v,1,t))
      parts.box(side,.49-recoil,0-.146,.134,.18,.198,0x706c43)
      if(near){
        parts.box(side,.46-recoil,.075,.079,.286,.067,iron)
        parts.tube(side,end-.046,0,.092,.092,.14,ink,0,half)
        for(const s of sides){
          parts.box(side+s*.108,.352-recoil,0-.078,.107,.28,.11,rubber,0,.19)
          parts.box(s*.071,.762,.052,.036,.045,.16,iron)
        }
        parts.box(-.167,.456-recoil,-.066,.215,.32,.248,0x77734e)
        parts.box(-.17,.456-recoil,.063,.226,.338,.037,iron)
        for(let j=0;j<6;j++){
          parts.box(-.076-j*.032,.448-recoil,.113-j*.005,.027,.146,.032,0xd3a456)
          parts.box(0,.813+j*.081-recoil,.044,.075,.034,.037,rubber)
        }
      }
      mountedFlash(parts,side,end+.036,0,1.55,age,a,'GPMG')
      if(near&&age<.19)parts.box(side+.24+age*2,.32,.06+age*(2-10*age),.028,.072,.028,yellow,t*23)
    })
  })
}
function aircraft(p,v,t,color,stripe,near,reduced){
  if(v.type!=='jet')return helicopter(p,v,t,stripe,near,reduced)
  const {box,hull,tube,oval,cone}=p
  const j10=v.model===1
  const canopy=j10?0x234d6e:0x235264
  const servo=near?deflection(v,t):null
  {
    // Forward is +Y. The fighter variants have different tail and foreplane layouts.
    const flex=reduced||!near||!v.z?0:Math.min(1,v.speed/90)*(.014*Math.sin(t*62)+
      ((v.gLoad??1)-1)*(.013+.004*Math.sin(t*41)))
    p.wing(0,0,0,1,1,1,color,0,0,0,flex)
    hull(0,2.61,2.23,1.56,3.81,.31,iron,0,-.113)
    p.glazing(0,2.71,2.344,1.424,3.56,1.36,canopy,0,-.114)
    tube(0,-5.63,1.46,1.46,1.46,2.44,iron,0,half)
    tube(0,-6.88,1.46,1.22,1.22,.09,ink,0,half)
    tube(0,-6.94,1.46,.93,.93,.07,v.speed>39?0xff943f:iron,0,half)
    burner(p,v,t,near,reduced)
    if(near){
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6
        box(.69*Math.sin(a),-6.48,1.46+.69*Math.cos(a),.29,.76,.103,j%2?iron:steel,0,0,-a)
      }
      for(let j=0;j<5;j++)box(0,-1.73-j*.21,2.34,.85,.092,.046,iron)
      box(0,1.29,2.67,.142,1.21,.123,iron,0,.38)
      box(0,3.04,2.99,.71,.089,.072,iron,0,-.114)
      tube(0,7.64,1.51,.053,.053,.33,iron,0,half)
      tube(-.61,5.67,1.62,.135,.135,2.21,iron,0,half)
      tube(-.61,6.654,1.62,.177,.177,.304,ink,0,half)
      hull(-.577,5.04,1.609,.312,1.185,.39,color,-.112)
      const pilot=v.seats[0]
      if(pilot?.mount===0)flash(p,-.61,6.81,1.62,2.2,t-pilot.fired,pilot)
    }
    for(const s of sides){
      box(s*5.69,-3.41,1.64+flex,.44,1.92,.21,stripe)
      if(j10){
        if(s===1){
          hull(0,.665,.955,1.532,3.454,.849,color,0,.063)
          box(0,2.374,1.02,1.193,.091,.536,ink,0,.06)
        }
      }else{
        hull(s*1.15,.7,1.31,.872,3.12,.862,color,s*.08)
        box(s*1.245,2.225,1.26,.658,.076,.553,ink,s*.08,0,-s*.17)
      }
      const elevator=servo?(j10?servo.pitch:-servo.pitch)-s*servo.roll*.35:0
      hull(s*1.5,j10?2.37:-5.59,1.82,2.86,1.55,.16,color,s*.45,elevator)
      if(!j10||s===1){
        const x=j10?0:s*1.2
        box(x,-4.78,2.75,.22,2.35,2.94,color,-.04*s,.38,j10?0:-s*.31)
        box(j10?0:x+s*.43,-5.25,4.02,.24,2.38,.34,stripe,-.04*s,.38,j10?0:-s*.31)
        if(near)p.joint(j10?0:x+s*.245,-5.94,3.13,servo.yaw,.38,j10?0:-s*.31,()=>{
          box(0,-.17,0,.152,.51,1.68,steel)
          box(0,-.39,.24,.157,.065,.72,stripe)
        })
      }
      if(near){
        box(s*.492,3.02,2.641,.076,.091,.84,iron,0,-.114,-s*.454)
        box(s*.742,2.69,2.228,.093,3.13,.112,iron,0,-.113)
        box(s*.859,3.36,1.765,.048,.741,.059,stripe,-s*.106)
        box(s*.872,3.12,1.869,.05,.231,.06,white,-s*.106)
        for(let i=0;i<3;i++)box(s*(.764-.033*i),4.076+i*.186,1.611,.049,.093,.131,iron,-s*.17)
        // Hinged flaperons follow the sweep of the trailing edge.
        p.joint(s*3.78,-3.88,1.614+flex*.52,s*.21,-s*servo.roll-servo.pitch*.44,s*flex*.32,()=>{
          box(0,-.201,0,2.83,.485,.139,steel)
          box(0,-.407,.013,2.83,.07,.15,iron)
          for(const k of [-1,1])box(k*1.01,.04,0,.15,.39,.192,color)
        })
        box(s*2.99,-3.36,1.776,4.32,.054,.02,iron,s*.196)
        box(s*3.14,-.6,1.777,.092,5.39,.027,steel,-s*.91)
        box(s*3.78,-1.6,1.773,.52,1.81,.035,stripe,-s*.9)
        box(s*4.36,-2.73,1.76,.52,.63,.029,white)
        box(s*.94,-1.82,2.13,.115,3.41,.14,iron,s*.04)
        box(s*1.51,-.31,1.43,.214,3.57,.54,color,s*.091)
        for(let n=0;n<4;n++)box(s*1.63,.05+n*.22,1.55,.081,.104,.27,ink,0,.24)
        if(!j10)box(s*1.52,-4.94,3.49,.239,.91,.119,white,-.04*s,.38,-s*.31)
        for(const k of [2.69,4.37]){
          if(v.ammo.AAM<=(k>3?2:0)+(s>0?1:0))continue
          box(k*s,-2,1.22,.15,1.03,.56,iron)
          tube(k*s,-1.83,.92,.34,.34,3.68,white,0,half)
          cone(k*s,.34,.92,.34,.34,.73,white,0,-half)
          box(k*s,-3.28,.92,.76,.55,.12,white)
        }
        const lamp=s>0?0x55d9af:red
        oval(s*5.84,-2.47,1.72+flex,.21,.37,.14,lamp)
        p.glow(s*5.84,-2.47,1.72+flex,.64,.99,.64,lamp)
        if(v.ammo.Bomb>(s>0?1:0))oval(s*1.85,-1.09,.92,.53,2.71,.53,0x586545)
      }
    }
  }
  landingGear(p,v,near,color)
}
function airDefense(p,v,t,color,stripe,near){
  const {tube,box,hull,oval}=p,operator=v.seats[0]??v.automatic
  const turn=(operator?.yaw??v.yaw)-v.yaw,pitch=operator?.pitch??.27
  const age=t-(operator?.fired??-10),gun=operator?.firedWeapon==='CIWS'
  const heat=barrelHeat(v,0,t,1)
  const spin=gun?Math.max(0,1-age/.41):0
  tube(0,0,.3,4.32,4.32,.59,iron)
  tube(0,0,.684,3.428,3.428,.23,ink)
  tube(0,0,.98,2.838,2.838,.51,color)
  for(const s of sides)for(const j of sides){
    box(s*1.562,j*1.209,.331,1.44,.58,.461,steel,s*j*.44)
    tube(s*2,j*1.454,.164,.667,.667,.328,ink)
    if(near){
      tube(s*2,j*1.454,.422,.273,.273,.388,iron)
      tube(s*2,j*1.454,.63,.301,.301,.069,yellow)
    }
  }
  if(near)for(let i=0;i<16;i++){
    const angle=i*Math.PI/8
    tube(1.91*Math.sin(angle),1.91*Math.cos(angle),.623,.082,.082,.068,steel)
  }
  p.joint(0,0,0,turn,0,0,()=>{
    hull(0,-.295,1.495,2.43,2.614,.926,color)
    if(near){
      box(0,.958,1.435,1.34,.166,.52,iron)
      for(let j=-2;j<=2;j++)box(0,1.051,1.435+j*.084,1.15,.039,.036,ink)
      box(0,-1.601,1.391,1.24,.212,.515,iron)
      for(const s of sides)box(.409*s,-1.714,1.453,.25,.045,.124,operator?stripe:ink)
    }
    for(const s of sides){
      box(s*.728,.017,2.011,.264,1.346,1.121,steel)
      tube(s*.796,.023,2.42,.776,.776,.32,iron,0,0,half)
      box(s*1.045,-.715,1.56,.44,1.19,.57,iron)
    }
    tube(0,-1.298,2.21,.53,.53,1.64,ink)
    tube(0,-1.298,3.166,1.487,1.487,.64,white)
    oval(0,-1.298,3.49,1.484,1.484,1.04,white)
    tube(0,-1.298,2.899,1.558,1.558,.151,stripe)
    p.joint(0,0,2.42,0,pitch,0,()=>{
      for(const s of sides){
        const x=s*1.38
        box(x,-.18,0,.833,1.34,.785,iron)
        tube(x,0,0,.724,.724,3.98,color,0,half)
        for(const y of [-1.96,-1.137,.824,1.907])tube(x,y,0,.778,.778,.118,steel,0,half)
        tube(x,2.025,0,.649,.649,.069,ink,0,half)
        if(v.ammo.SAM>(s>0?1:0))p.cone(x,2.151,0,.477,.477,.387,white,0,-half)
        if(!gun&&operator?.firedWeapon==='SAM'&&s===(v.ammo.SAM?1:-1))
          flash(p,x,2.34,0,2.61,age,operator)
        if(near){
          box(x,-.311,.407,.51,1.246,.062,stripe)
          tube(x,1.686,0,.748,.748,.094,yellow,0,half)
          tube(x,-2.023,0,.631,.631,.09,ink,0,half)
          tube(x,-2.077,0,.452,.452,.057,iron,0,half)
          box(x+s*.394,-.178,0,.079,1.06,.352,steel)
          for(let j=-2;j<=2;j++)box(x+s*.44,j*.18-.178,0,.018,.077,.235,ink)
        }
      }
      tube(0,-.062,0,.879,.879,1.687,iron,0,half)
      tube(0,.777,0,.621,.621,.711,steel,0,half)
      box(0,.133,.583,.508,.554,.411,ink)
      box(0,.413,.583,.402,.017,.28,glass)
      if(near)for(let i=0;i<6;i++){
        const angle=i*Math.PI/3+spin*8.47
        const x=.181*Math.cos(angle),z=.181*Math.sin(angle)
        hotTube(p,x,2.04,z,.103,2.122,ink,heat)
        tube(x,3.054,z,.117,.117,.128,hotSteel(steel,heat*.72),0,half)
      }
      else hotTube(p,0,2.04,0,.425,2.12,ink,heat)
      for(const y of [1.25,2.115,2.873])tube(0,y,0,.546,.546,.149,iron,0,half)
      mountedFlash(p,0,3.175,0,2.02,age,operator,'CIWS')
    })
  })
}
function ground(parts,p,v,color,stripe,near,t){
  const {box,hull,tube,oval}=p,aa=v.type==='aa'
  if(aa)return airDefense(p,v,t,color,stripe,near)
  {
    box(0,0,.64,2.36,4.53,.45,ink)
    hull(0,0,1.09,2.59,4.85,.86,color)
    box(0,-.51,1.89,2.24,2.84,1.07,glass)
    box(0,-.52,2.46,2.49,3.03,.2,color)
    box(0,.93,1.96,.089,.096,.88,iron)
    hull(0,1.53,1.43,2.27,1.59,.3,color)
    box(0,2.31,1.13,1.17,.16,.56,ink)
    box(0,2.4,.77,2.79,.28,.22,iron)
    for(const s of sides){
      box(s*.93,2.26,1.26,.46,.18,.27,light)
      box(s*.96,-2.29,1.11,.32,.1,.22,red)
      box(s*1.17,-.45,1.54,.13,2.89,.42,color)
      box(s*1.24,-.41,1.56,.066,2.89,.15,stripe)
      for(let j=-1;j<=1;j++)box(s*1.14,j*1.34-.5,1.99,.12,.16,.82,color)
      for(const j of sides){
        box(1.27*s,1.5*j,1.27,.56,1.46,.18,color)
      }
    }
    if(near){
      for(let i=-3;i<=3;i++)box(i*.15,2.4,1.12,.064,.047,.43,steel)
      // Slatted intake, split doors, hinges, running boards and mirror arms.
      box(0,1.39,1.572,1.32,.56,.059,ink)
      for(let i=-3;i<=3;i++)box(0,1.39+i*.075,1.616,1.24,.041,.023,iron)
      box(0,-2.414,.717,2.71,.158,.186,iron)
      for(const s of sides){
        box(s*1.382,-.01,.742,.332,1.85,.105,iron)
        box(s*1.329,.724,1.89,.456,.072,.067,iron)
        box(s*1.551,.722,2.028,.29,.113,.375,ink)
        box(s*1.551,.658,2.028,.245,.021,.314,steel)
        box(s*1.284,-.493,1.38,.027,.037,.828,iron)
        box(s*.913,2.401,1.264,.541,.051,.05,iron)
        box(s*.872,1.608,1.584,.12,.283,.063,iron)
        for(const y of [-1.161,.15]){
          box(s*1.258,y,1.746,.068,1.197,.072,iron)
          box(s*1.298,y-.384,1.659,.067,.241,.063,ink)
          for(const z of [1.409,1.63])box(s*1.297,y+.414,z,.055,.131,.084,iron)
        }
      }
      tube(.41,-2.34,1.48,1.17,1.17,.47,rubber,0,half)
      tube(.41,-2.59,1.48,.6,.6,.081,steel,0,half)
      tube(-.98,-1.89,2.77,.045,.045,2.48,ink)
    }
    tube(0,0,2.58,1.25,1.25,.22,iron)
    const gunner=v.seats[1]
    box(0,0,2.89,.37,.49,.54,iron)
    p.joint(0,0,3.25,(gunner?.yaw??v.yaw)-v.yaw,gunner?.pitch||0,0,()=>{
      box(0,.23,-.06,.29,1.12,.29,ink)
      hotTube(p,0,1.22,0,.11,1.16,ink,barrelHeat(v,1,t))
      mountedFlash(p,0,1.8,0,1.61,t-gunner?.fired,gunner,'HMG')
    })
  }
}
function wheels(p,v,near,pitch,roll,t){
  const turn=steer(v,t)
  for(const s of sides)for(const j of sides){
    const dy=near?wheelOffset(v,1.24*s,1.5*j,pitch,roll):0
    const yaw=j>0?turn*(.419+.056*s*turn):0
    p.joint(1.24*s,1.5*j,.62+dy,yaw,0,0,()=>{
      p.tube(0,0,0,1.22,1.22,.55,rubber,0,0,half)
      p.tube(.29*s,0,0,.7,.7,.11,steel,0,0,half)
      p.tube(.35*s,0,0,.35,.35,.057,iron,0,0,half)
      if(!near)return
      const spin=-v.travel/.61
      for(let i=0;i<3;i++)p.box(.356*s,0,0,.018,.627,.066,iron,0,spin+i*1.047)
      for(let i=0;i<14;i++){
        const a=spin+i*Math.PI/7
        p.box(0,-.597*Math.sin(a),.597*Math.cos(a),.574,.154,.066,ink,0,a)
      }
    })
  }
}
// Only used for silhouettes below a small projected size. Keep the
// body, turret, wing or rotor and team stripe recognizable through haze.
export function distantVehicle(p,v,t,reduced){
  const type=v.type,jet=type==='jet',tank=type==='tank',boat=type==='boat'
  const paint=v.air?0x85979b:v.model?0x597271:0xbda478
  const stripe=teamStyle(vehicleTeam(v),p.viewerTeam).paint
  p.pose(v,v.pitch||0,v.roll||0,v.air?1.6:0,altitude(v))
  if(jet){
    p.wing(0,0,0,1,1,1,paint)
    for(const s of sides)p.box(s*1.32,-5,2.45,.22,2.9,2.35,stripe,0,0,s*.31)
  }else if(v.air){
    p.oval(0,.21,1.95,type==='lift'?3.51:2.15,8.54,2.63,paint)
    p.box(0,-5.5,2.48,.58,6.92,.51,paint)
    p.box(0,-8.39,3.16,.21,1.25,2.14,stripe)
    for(const a of [0,half])p.box(0,0,4.21,16,.26,.097,ink,a+(reduced?0:rotorDrive(v,t).angle))
  }else if(boat){
    p.hull(0,0,.42,3.24,7.2,1.1,iron)
    p.box(0,-.95,1.19,1.61,1.24,1.18,stripe)
  }else{
    const len=tank?7.78:type==='ifv'?6.6:4.9
    p.box(0,0,.98,tank?4:2.67,len,1.42,paint)
    p.box(0,-.46,2.01,tank?3:2.26,2.98,1.1,type==='jeep'?glass:paint)
    p.box(0,-.49,2.6,2.4,2.92,.17,stripe)
    for(const s of sides)p.box(s*(tank?1.66:1.08),0,.43,.75,len,.84,ink)
    if(tank)p.joint(0,.31,2.1,(v.seats[0]?.yaw??v.yaw)-v.yaw,v.seats[0]?.pitch||0,0,
      ()=>p.box(0,2.68,0,.32,5.4,.32,iron))
  }
  p.pose(null)
}
export function vehicle(parts,v,t,near,floor,viewer,reduced){
  const rideOnSea=v.type==='boat'?flotation(v,t,reduced):null
  const vibration=near&&v.air&&v.type!=='jet'&&!reduced?rotorDrive(v,t).speed*.014*Math.sin(t*39):0
  const contact=v.type==='tank'&&parts.tankSurface?.(v)
  const base=contact?contact(v.x,v.y)+.022:rideOnSea?rideOnSea.heave:altitude(v)+vibration
  const p=frame(parts,v,v.yaw,base)
  const color=v.air?(v.model?0x748f9f:0x9ba6a6):(v.model?0x57767a:0xbca276)
  const stripe=teamStyle(vehicleTeam(v),parts.viewerTeam).paint
  if(v.type==='boat'){
    parts.pose(v,rideOnSea.pitch,rideOnSea.bank,.52,base)
    boat(parts,v,t,color,stripe,near,base,viewer,reduced)
    parts.pose(null)
  }else{
    const size=v.air?9:v.type==='tank'?5.4:4.1
    if(v.z<12&&!contact&&!v.deckFall)parts.shade(v.x+.41,v.y+.24,floor,size,size*1.61,1,0,v.yaw,groundPitch(v.x,v.y,v.yaw,size))
    if(near&&v.type==='tank'&&!contact&&!v.deckFall){
      const yaw=v.yaw,pitch=groundPitch(v.x,v.y,yaw,size)
      parts.shade(v.x+1.02,v.y+.65,floor+.005,7.1,10.4,1,0,yaw,pitch,groundPitch(v.x,v.y,yaw+half,4))
      for(const d of sides){
        const x=v.x+d*1.58*Math.cos(yaw),y=v.y-d*1.58*Math.sin(yaw)
        parts.shade(x,y,floor+.019,1.974,8.832,1,0,yaw,pitch)
      }
    }
    if(v.air){
      parts.pose(v,v.pitch,v.roll,v.type==='jet'?1.55:1.8,base)
      aircraft(parts,v,t,color,stripe,near,reduced)
      parts.pose(null)
    }else{
      const pitch=groundPitch(v.x,v.y,v.yaw,size,contact||undefined)
      const roll=-groundPitch(v.x,v.y,v.yaw+half,3,contact||undefined)
      parts.pose(v,pitch,roll,0,base)
      const ride=reduced?null:v.ride
      if(v.type==='tank')armor(parts,v,t,near,stripe,pitch,roll,ride,contact||undefined)
      else if(v.type==='ifv')carrierModel(parts,v,color,stripe,near,pitch,roll,ride,t,reduced)
      else{
        if(v.type==='jeep')wheels(parts,v,near,pitch,roll,t)
        if(ride)parts.joint(0,0,ride.heave,0,ride.pitch,ride.bank,()=>ground(parts,parts,v,color,stripe,near,t))
        else ground(parts,parts,v,color,stripe,near,t)
      }
      parts.pose(null)
    }
  }
  if(near&&v.type==='jeep'){
    for(const s of sides){
      const x=s*1.287,z=1.18
      p.box(x,-.663,z,.073,1.266,.527,0x33383a)
      if(v.hp>=(s>0?48:24)){
        p.box(x+s*.05,-.66,z,.092,1.187,.483,color)
        for(let j=-1;j<=1;j++)p.box(x+s*.105,-.66+j*.294,z,.04,.057,.374,iron)
      }else p.box(x+s*.056,-.23,z-.263,.085,.379,.288,0x473a2f,.16,.74,.14)
    }
  }
  if(v.hp<75){
    const jet=v.type==='jet',smoke=(75-v.hp)/75,hot=Math.max(0,1-v.hp/32)
    const clock=reduced?0:t
    const exhaust=jet?-5.94:v.type==='jeep'?1.49:v.type==='boat'?-3.04:-2
    const z=jet?1.87:v.type==='boat'?.98:v.air?2.28:1.74
    const n=near?9:4
    for(let j=0;j<n;j++){
      const u=(clock*.77+j/n)%1,r=(.476+u*2.69)*(.76+smoke)
      parts.puff(v.x+Math.sin(v.yaw)*(exhaust-u*v.speed*.74)+u*1.58,v.y+Math.cos(v.yaw)*(exhaust-u*v.speed*.74),
        base+z+u*(2.26+smoke*4.64),r,(1-u)*smoke*.86,r*1.25,v.hp>48?0x95a29f:v.hp>28?0x4b4f4c:0x262427)
    }
    if(hot>0){
      const x=v.x+Math.sin(v.yaw)*exhaust,y=v.y+Math.cos(v.yaw)*exhaust
      for(let j=0;j<(near?7:3);j++){
        const u=(clock*2.45+j*.618)%1
        parts.puff(x+.35*Math.sin(j*5),y+.31*Math.cos(j*5),base+z+hot*u*1.93,
          1.35-u*.77,2+hot*(1-u),.74+hot*1.61,j%2?0xff952d:0xff4211)
      }
      parts.glow(x,y,base+z,hot*3.1,hot*2.98,hot*3.72,0xff5c18)
    }
  }
}
