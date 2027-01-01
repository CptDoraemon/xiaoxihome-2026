// Hull details live in the same moving frame as the crew and gun mounts.
import {teamStyle} from './factions.js'
import {steer} from './jeep.js'
import {flotation} from './flotation.js'
const ink=0x14222b,rubber=0x29383c,iron=0x475e67,steel=0x8b9c9f,trim=0xd4ddcf,
  amber=0xffb143,mint=0x77f4ca,red=0xff512c,foam=0xd9faff,half=Math.PI/2,sides=[-1,1]

function helm(p,v,color,near,driver,turn){
  const {box,tube}=p
  const speed=Math.min(1,Math.abs(v.speed)/24)
  p.hull(0,-1.117,.868,1.12,.563,.608,color)
  box(0,-1.04,1.31,1.05,.27,.29,iron)
  if(!near)return
  // The top of the instrument hood stays below the driver's sight line.
  for(const s of sides){
    box(.54*s,-1.13,1.23,.053,.43,.48,steel,0,-.27)
    box(.54*s,-1.065,1.48,.062,.45,.046,rubber)
  }
  p.joint(0,-1.27,1.304,0,-.44,0,()=>{
    box(0,.045,0,1.04,.16,.336,rubber)
    box(0,-.056,.174,1.075,.241,.041,ink)
    for(const s of sides){
      const x=.305*s
      box(x,-.048,.005,.292,.04,.254,ink)
      box(x,-.074,.005,.244,.018,.209,0x155065)
      if(!driver)continue
      for(let i=0;i<7;i++){
        const dx=x-.09+.03*i,lit=i/7<speed
        if(s===1)box(dx,-.087,-.062+i*.008,.021,.009,.04+i*.016,lit?i===6?amber:mint:iron)
        else{
          box(dx,-.087,0,.003,.009,.19,0x3e8491)
          box(x,-.087,-.09+.03*i,.224,.009,.003,0x3e8491)
        }
      }
      if(s===-1){
        p.joint(x,-.094,0,0,0,-v.yaw,()=>{
          for(const k of sides)box(k*.017,0,0,.012,.011,.073,mint,0,0,k*.48)
        })
        box(x,-.09,.089,.016,.007,.016,amber)
      }
      for(const k of sides)box(x+k*.131,-.068,.1,.012,.012,.012,steel)
      box(s*.479,-.066,.062,.027,.04,.054,s<0?red:mint)
      box(s*.479,-.066,-.032,.027,.04,.054,steel)
    }
    tube(0,-.05,.029,.257,.257,.048,steel,0,half)
    tube(0,-.08,.029,.222,.222,.023,ink,0,half)
    if(driver){
      for(let i=0;i<=12;i++){
        const a=-2.32+i*.387
        box(.091*Math.sin(a),-.095,.029+.091*Math.cos(a),.007,.009,i%3?.014:.027,i<10?trim:red,0,0,-a)
      }
      const a=speed*4.64-2.32
      box(.042*Math.sin(a),-.104,.029+.042*Math.cos(a),.011,.008,.095,amber,0,0,-a)
      tube(0,-.111,.029,.027,.027,.016,steel,0,half)
    }
  })
  // Hub, spokes, indexed rim and a fore/aft throttle lever.
  tube(0,-1.47,1.182,.088,.088,.28,iron,0,1.18)
  const angle=turn*.96
  p.joint(0,-1.579,1.224,0,-.58,0,()=>{
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8+angle
      box(.204*Math.sin(a),0,.204*Math.cos(a),.086,.034,.036,i?ink:amber,0,0,-a)
    }
    for(let i=0;i<3;i++){
      const a=angle+(i*2/3+1)*Math.PI
      box(.113*Math.sin(a),0,.113*Math.cos(a),.038,.018,.168,steel,0,0,-a)
    }
    tube(0,0,0,.121,.121,.057,rubber,0,half)
    tube(0,-.033,0,.073,.073,.014,steel,0,half)
    if(v.seats[0])for(const s of sides){
      const grip=s*1.27+angle
      const x=.204*Math.sin(grip),z=.204*Math.cos(grip)
      p.oval(x,-.038,z,.136,.102,.147,ink,0,0,-grip)
      for(let j=-1;j<=2;j++){
        const a=grip+j*.119
        p.box(.226*Math.sin(a),-.019,.226*Math.cos(a),.023,.082,.054,iron,0,0,-a)
      }
      p.oval(x*.782,-.019,z*.782,.064,.091,.067,rubber)
    }
  })
  if(v.seats[0])for(const s of sides){
    const grip=s*1.27+angle,h=.204*Math.cos(grip)
    const wx=.204*Math.sin(grip),wy=-1.579+Math.sin(.58)*h,wz=1.224+Math.cos(.58)*h
    const ex=s*.286+wx*.18,ey=-1.942+h*.32,ez=1.16+h*.35
    const sleeve=teamStyle(v.seats[0].team,p.viewerTeam).cloth
    arm(p,s*.208,-2.15,1.408,ex,ey,ez,.164,sleeve)
    arm(p,ex,ey,ez,wx,wy-.028,wz,.139,sleeve)
  }
  box(.408,-1.492,1.027,.18,.292,.137,iron)
  p.joint(.408,-1.49,1.068,0,-v.speed*.022,0,()=>{
    box(0,0,.09,.04,.043,.185,steel)
    box(0,0,.191,.152,.07,.068,ink)
    box(0,0,.225,.108,.047,.008,red)
  })
}

function arm(p,x,y,z,u,v,h,w,color){
  const dx=u-x,dy=v-y,dz=h-z
  p.fabric((x+u)/2,(y+v)/2,(z+h)/2,w,w,Math.hypot(dx,dy,dz)+.058,color,
    Math.atan2(dx,dy),-Math.atan2(Math.hypot(dx,dy),dz))
}

function outboard(p,x,turn,stripe,near){
  const {box,tube}=p
  box(x,-3.13,.47,.74,.38,.61,iron)
  p.joint(x,-3.31,.64,-turn*.4,0,0,()=>{
    p.cabin(0,-.31,.168,.937,1.26,1.066,rubber)
    box(0,-.315,.038,.955,1.114,.18,ink)
    box(0,-.385,-.635,.328,.46,1.08,iron)
    if(!near)return
    box(0,-.29,.614,.56,.75,.079,iron,0,-.045)
    for(let j=0;j<4;j++)box(0,-.49+j*.117,.666,.47,.064,.04,ink)
    for(const k of sides){
      box(k*.443,-.364,.19,.038,.805,.1,stripe,0,.17)
      box(k*.435,-.436,.29,.047,.604,.028,steel,0,.17)
    }
    box(0,-.889,.204,.604,.114,.32,iron)
    for(let i=0;i<3;i++)box(0,-.954,.146+i*.072,.466,.024,.039,ink)
    box(0,-.911,.018,.76,.063,.084,stripe)
    box(0,-.922,-.063,.56,.05,.039,trim)
    box(0,-.41,-.812,.58,.79,.041,ink)
    tube(0,-.4,-1.058,.189,.189,.81,ink,0,half)
  })
}

export function rib(p,v,t,color,stripe,near,base,viewer,reduced){
  const {box,tube,oval}=p
  const power=Math.min(1,Math.abs(v.speed)/24),direction=Math.sign(v.speed)
  const turn=steer(v,t),impact=flotation(v,t,reduced).impact
  // Invert the existing tapered shell so its wide face supports the deck.
  p.armour(0,.19,.075,3.47,7.16,1.056,iron,0,0,Math.PI)
  box(0,-2.95,.046,2.69,.53,.99,iron)
  box(0,-.026,.525,2.85,5.993,.169,0x4d605d)
  box(0,-2.945,.688,2.94,.19,.39,iron)
  box(0,-2.954,.901,2.96,.228,.052,steel)
  if(near)for(let j=-4;j<=4;j++)box(0,j*.61,.612,2.69,.023,.012,rubber)
  for(const s of sides){
    tube(1.54*s,-.38,.343,.748,1.125,6.68,rubber,0,half)
    oval(1.54*s,-3.71,.343,.74,.67,1.121,rubber)
    tube(.855*s,3.298,.613,.75,.75,1.818,rubber,-s*1.056,half+.125)
    oval(1.53*s,2.907,.518,.742,.744,.752,rubber)
    tube(1.54*s,-1.66,.343,.763,1.148,.618,stripe,0,half)
    if(near){
      box(1.91*s,-.35,.375,.043,6.63,.089,ink)
      for(let j=-3;j<=2;j++){
        tube(1.54*s,j+.02,.343,.786,1.17,.106,iron,0,half)
        box(1.546*s,j+.02,.919,.128,.097,.094,steel)
        // Sagging grab lines and moulded handholds.
        for(const k of sides)box(1.546*s,j+.52+k*.249,.934,.028,.516,.028,0xc2b898,0,k*.119)
        box(1.822*s,j+.52,.789,.063,.294,.067,ink)
      }
      box(1.546*s,3,.91,.133,.084,.094,steel)
      for(const k of sides)tube(s*1.543,-1.664+k*.207,.343,.776,1.16,.037,trim,0,half)
      box(s*.939,-2.673,.772,.505,.375,.33,0x827956)
      box(s*.939,-2.673,.952,.532,.404,.056,0xa09670)
      for(const k of sides)box(s*.939+k*.148,-2.673,.78,.048,.42,.414,ink)
      box(s*1.198,-2.174,1.19,.061,1.267,.069,iron,0,-1.019)
    }
    outboard(p,s*.59,turn,stripe,near)
    tube(s*1.21,-2.46,1.331,.086,.086,1.556,steel)
    const lamp=s===1?0x7ad9b2:red
    oval(s*1.21,-2.46,2.133,.146,.154,.138,lamp)
    if(near){
      p.glow(s*1.21,-2.46,2.133,.294,.294,.265,lamp)
      if(power>.08){
        // Soft spray stays below the crew's line of sight at full speed.
        for(let i=0;i<13;i++){
          const u=(i*.618+t*(.88+power*.84))%1,spread=.56+.31*Math.sin(i*7.61)
          const x=s*(1.63+u*power*(1.03+spread)),y=direction*(2.31-u*6.9+Math.cos(i*5.3))
          const h=(3.38+impact*4.2)*u*(1-u)*spread*power
          p.puff(x,y,h-base,.69+u*.51,.72*power*(1-u),.56+spread*.39,foam)
          if(i%2)box(x+s*.16,y,h*1.43-base,.043,.139,.039,foam,-s*.29,.3-u*.88)
        }
        if(direction>0)for(let i=0;i<5;i++){
          const u=(i*.2+t*1.94)%1
          p.puff(s*(.59+.32*u)+turn*u*.89,-3.85-u*2.26,.048+power*u*(1-u)-base,1.15+u,.77*power*(1-u),.8,foam)
        }
      }
    }
  }
  oval(0,3.705,.695,.888,.744,.746,rubber)
  box(0,-2.46,2.04,2.49,.1,.095,steel)
  box(0,-2.46,2.14,.51,.31,.15,ink)
  tube(-.61,-2.46,2.64,.04,.04,1.28,ink)
  if(near){
    box(0,-2.01,.824,.458,.471,.419,iron)
    box(0,-2.01,1.048,.52,.54,.111,ink)
    box(0,-2.324,1.21,.53,.118,.342,rubber,0,.09)
    if(v.seats[0])for(const s of sides){
      box(s*.14,-1.796,1.107,.222,.422,.19,color)
      box(s*.14,-1.614,.9,.176,.222,.391,iron)
      box(s*.14,-1.541,.689,.184,.314,.156,ink)
    }
    tube(-.61,-2.46,2.148,.098,.098,.184,steel)
    tube(.524,-2.46,2.184,.071,.071,.294,iron)
    tube(.524,-2.46,2.342,.163,.163,.131,trim)
    // Four white bands on the flotation ring mounted to the aft rail.
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8
      box(-.898+.269*Math.sin(a),-2.628,1.548+.269*Math.cos(a),.134,.105,.111,i%4?0xfb6628:trim,0,0,-a)
    }
    box(-.898,-2.582,1.922,.076,.213,.275,iron)
  }
  p.joint(0,.14,.104,0,0,0,()=>helm(p,v,color,near,!!viewer&&viewer===v.seats[0],turn))
}
