import {barrelHeat,hotSteel,hotTube} from './barrel-heat.js'
import {tracks} from './armor.js'
import {mountedFlash} from './flash.js'
import {carrierSeats} from './mounts.js'

const steel=0x394448,edge=0x788581,black=0x1b2429,rubber=0x242a28,glass=0x103249,
  glint=0x69c3cc,lamp=0xffe7a6,half=Math.PI/2,sides=[-1,1]

// A hull's pitch and roll affect the ring under the gun, not its line of sight.
function mount(p,v,i,pitch,roll,draw){
  const station=carrierSeats[i],gun=v.seats[i]
  const yaw=gun?gun.yaw-v.yaw:station.yaw
  p.joint(station.x,station.y,station.z-.06,0,0,roll,()=>{
    p.joint(0,0,0,0,-pitch,0,()=>p.joint(0,0,0,yaw,0,0,draw))
  })
}

// An initial rearward stroke followed by the longer recuperator return.
// Travel is measured from the barrel's rest position in metres.
export function barrelTravel(age){
  if(!(age>=0&&age<.178))return 0
  if(age<.026)return .232*Math.sin(half*age/.026)
  const k=(age-.026)/.152
  return .232*(1-k)**2*(1+2*k)
}
function pressure(p,age,recoil){
  if(!(age>=0&&age<.219))return
  const k=age/.219,r=.089+1.086*Math.sqrt(k),fade=(1-k)**2
  for(let i=0;i<9;i++){
    const a=i*Math.PI*2/9
    const w=.237+.547*k
    p.puff(r*Math.sin(a),3.36+.952*k-recoil,r*Math.cos(a),w,.782*fade,w,0xe2d5bb)
  }
  for(const s of sides){
    const w=.18+.61*k
    p.puff(s*(.214+.712*k),3.157-recoil+.4*k,.17*k,w,.49*fade,w*.91,0xc7b69f)
  }
}
function turret(p,v,paint,trim,stripe,near,t,reduced,pitch,roll){
  const {box,tube,hull}=p,driver=v.seats[0],age=t-driver?.fired
  const fired=driver?.firedWeapon==='Autocannon'
  const recoil=reduced?0:v.armorScars?(fired?barrelTravel(age):0):age>=0&&age<.18?.16*(1-age/.18)**2:0
  tube(0,0,-.422,1.93,1.89,.134,black)
  tube(0,0,-.333,1.83,1.83,.138,trim)
  hull(0,-.14,.012,1.91,2.01,.639,paint)
  box(0,-1.036,-.022,1.47,.27,.44,trim)
  box(0,-1.179,.02,1.37,.026,.119,stripe)
  for(const s of sides){
    hull(s*.664,.59,.026,.59,.875,.54,trim,s*.14)
    box(s*.66,.938,.033,.53,.126,.48,paint,s*.14,-.26)
    if(!near)continue
    // Outward-canted smoke banks and their caps.
    for(let i=0;i<3;i++){
      const x=s*(.907+i*.036),y=.285-i*.213
      tube(x,y,.13,.148,.148,.376,steel,0,.51,-s*.67)
      tube(x+s*.116,y+.069,.27,.16,.16,.062,black,0,.51,-s*.67)
    }
    box(s*.83,-.59,.145,.23,.74,.32,trim)
    for(const y of [-.82,-.47])box(s*.86,y,.145,.24,.044,.34,steel)
  }
  box(.43,-.07,.495,.487,.667,.427,trim)
  box(.43,.274,.495,.433,.04,.32,black)
  box(.43,.298,.495,.337,.019,.228,glass)
  if(near){
    box(.43,.313,.558,.31,.015,.051,glint)
    box(.43,-.02,.739,.548,.783,.077,paint)
    tube(-.4,-.29,.37,.764,.764,.09,steel)
    tube(-.4,-.29,.44,.706,.706,.08,paint)
    box(-.4,-.29,.527,.254,.062,.109,steel)
    for(let i=0;i<5;i++)box(-.6+i*.3,-1.185,-.098,.049,.018,.049,edge)
    for(const s of sides)box(.43+s*.132,.305,.348,.047,.025,.037,edge)
  }
  // Limit the external model against the actual deck slope. Aiming and
  // shot simulation still use the driver's unmodified sight direction.
  let elevation=driver?.pitch??0
  if(v.armorScars&&driver){
    const a=driver.yaw-v.yaw,s=Math.sin(a),c=Math.cos(a)
    const deck=pitch*c-roll*s
    elevation=Math.max(elevation,deck-.108-.111*s*s)
  }
  p.joint(0,.29,0,0,elevation,0,()=>{
    tube(0,.411,0,.569,.569,.6,black,0,0,half)
    box(0,.675,0,.488,.699,.423,steel)
    const heat=barrelHeat(v,0,t)
    hotTube(p,0,1.976-recoil,0,.142,2.413,steel,heat)
    tube(0,1.187-recoil,0,.244,.244,.674,trim,0,half)
    tube(0,3.076-recoil,0,.211,.211,.434,hotSteel(black,heat*.74),0,half)
    if(near){
      for(const y of [.95,1.25,1.49,2.76,3.25])tube(0,y-recoil,0,y<1.55?.266:.218,y<1.55?.266:.218,.064,steel,0,half)
      for(let i=0;i<3;i++)box(0,2.953-recoil+.092*i,0,.216,.043,.098,0x090d10)
      tube(0,3.298-recoil,0,.134,.134,.01,0x07090b,0,half)
      box(.312,.97,.08,.115,.67,.118,black)
    }
    if(near&&v.armorScars){
      for(const s of sides){
        tube(s*.167,1.264,0,.081,.081,.795,black,0,half)
        tube(s*.167,1.773-recoil,0,.046,.046,.578,edge,0,half)
      }
      tube(0,2.022-recoil,0,.168,.168,.142,black,0,half)
      box(0,2.022-recoil,0,.394,.083,.07,steel)
      if(fired&&!reduced)pressure(p,age,recoil)
    }
    mountedFlash(p,0,3.3-recoil,0,reduced?.57:1.45,age,driver,'Autocannon')
  })
}

function port(p,v,i,t,reduced){
  const gunner=v.seats[i],age=t-gunner?.fired
  p.joint(0,0,0,0,gunner?.pitch??0,0,()=>{
    p.box(0,.23,0,.174,.54,.155,steel)
    hotTube(p,0,.554,0,.075,.664,black,barrelHeat(v,i,t))
    p.tube(0,.852,0,.096,.096,.119,steel,0,half)
    p.box(0,.694,.075,.035,.053,.119,black)
    mountedFlash(p,0,.918,0,reduced?.33:.764,age,gunner,'Window LMG')
  })
}

function deck(p,v,paint,trim,stripe){
  const {box,tube}=p
  // Raised louvres over the power pack and counterweighted roof hatches.
  box(.56,1.982,1.973,1.03,1.195,.073,black)
  for(let j=0;j<11;j++)box(.56,1.46+j*.102,2.03,.925,.058,.072,trim,0,.27)
  tube(-.634,1.912,1.992,.981,1.04,.133,steel)
  tube(-.634,1.912,2.079,.902,.98,.093,paint)
  for(let i=-1;i<=1;i++){
    box(-.634+i*.253,2.295-.055*Math.abs(i),2.147,.219,.225,.165,trim,i*.27)
    box(-.634+i*.27,2.41-.055*Math.abs(i),2.159,.185,.037,.098,glass,i*.27)
  }
  for(const s of sides){
    box(s*.55,-1.832,1.973,.994,1.286,.058,black)
    box(s*.55,-1.832,2.026,.952,1.25,.069,paint)
    for(const y of [-2.25,-1.42])box(s*.996,y,2.071,.18,.196,.084,trim)
    box(s*.35,-1.955,2.097,.057,.265,.082,steel)
    tube(s*1.106,-2.5,2.088,.191,.191,.326,black)
    tube(s*1.106,-2.5,2.26,.124,.124,.143,edge)
    tube(s*1.106,-2.565,3.065,.026,.026,1.52,black,0,-.083)
    // Recessed rear ramp, hinges, grab handles and tail lamps.
    box(s*.539,-3.19,1.14,1.04,.112,1.423,trim)
    box(s*.537,-3.255,1.135,.932,.078,1.297,paint)
    box(s*.531,-3.309,1.537,.65,.096,.26,steel)
    box(s*.531,-3.365,1.537,.51,.035,.164,glass)
    box(s*.53,-3.391,1.573,.46,.016,.038,glint)
    box(s*.221,-3.36,1.07,.22,.062,.04,black)
    for(const z of [.688,1.248])box(s*1.01,-3.312,z,.222,.126,.1,steel)
    box(s*1.302,-3.196,1.159,.323,.207,.537,black)
    for(let i=0;i<3;i++)box(s*1.302,-3.312,1.31-i*.146,.214,.04,.086,[0xffac33,0xcb2c24,0xedede0][i])
    box(s*1.302,-3.164,.63,.461,.24,.63,rubber)
    box(s*.78,-3.369,.438,.336,.262,.143,steel)
    box(s*1.382,-2.288,1.664,.29,1.074,.333,trim)
    for(const y of [-2.56,-2.006])box(s*1.381,y,1.671,.31,.057,.36,steel)
  }
  box(0,-3.16,1.897,2.94,.159,.098,steel)
  box(0,-3.251,1.9,.925,.026,.095,stripe)
  for(let i=-1;i<=1;i++)box(i*.335,-3.362,.784,.212,.063,.098,trim)
}

// Project the incoming direction onto the first armour face. Restrict
// marks to solid plates, clear of the firing ports and turret traverse.
function scarring(p,v){
  for(const hit of v.armorScars){
    const {time,blast,heavy}=hit
    const u=Math.sin(hit.angle),f=Math.cos(hit.angle)
    const radius=blast?.382:heavy?.144:.074
    const noise=Math.sin(time*281.77),offset=Math.cos(time*167.56)
    const scale=radius*(1+.113*noise)
    function gouge(x,y,z,yaw){
      const dx=Math.sin(yaw),dy=Math.cos(yaw)
      p.tube(x,y,z,scale,scale*.86,.021,heavy?0x51382a:0x887764,yaw,half)
      p.tube(x+.015*dx,y+.015*dy,z,scale*.66,scale*.6,.016,0x1b1617,yaw,half)
      if(heavy)for(let j=-1;j<=1;j++){
        const a=noise+j*2.094
        p.box(x+.022*dx+dy*.54*scale*Math.cos(a),y+.022*dy-dx*.54*scale*Math.cos(a),
          z+.54*scale*Math.sin(a),scale*.403,.021,scale*.1,j?0x46362b:edge,yaw,0,a)
      }
    }
    if(Math.abs(u)*3.25>Math.abs(f)*1.615){
      const panel=Math.max(-2,Math.min(2,Math.round(1.83*f/Math.abs(u))))
      const broken=v.hp<40&&panel===(u>0?-1:1)
      gouge(Math.sign(u)*(broken?1.638:1.681),panel*.88+noise*.121,1.131+offset*.063,Math.sign(u)*half)
    }else if(f>0)gouge(u*1.8+noise*.154,3.539,1.312,0)
    else gouge(Math.sign(u||1)*.518+noise*.264,-3.303,1.111+.156*offset,Math.PI)
  }
}

// Shared running gear, separate sprung upper hull and stabilised mounts.
export function carrierModel(p,v,paint,stripe,near,pitch,roll,ride,t,reduced){
  const {box,hull,tube}=p,trim=v.model?0x364f50:0x887152
  for(const s of sides)tracks(p,v,s,near,paint,trim,pitch,roll,.795)
  box(0,0,.948,2.66,6.22,.891,trim)
  p.joint(0,0,ride?.heave??0,0,ride?.pitch??0,ride?.bank??0,()=>{
    box(0,-.266,1.416,2.939,5.786,.898,paint)
    box(0,-.26,1.88,2.813,5.785,.143,paint)
    box(0,2.89,1.624,2.846,1.293,.16,paint,0,-.49)
    box(0,3.061,1.061,2.797,.803,.59,trim,0,.55)
    box(0,3.437,1.306,2.877,.19,.151,steel)
    box(0,3.19,1.584,1.225,.097,.189,stripe,0,-.49)
    for(const s of sides){
      box(s*1.39,-.07,1.176,.478,6.418,.252,steel)
      hull(s*1.25,2.697,1.383,.518,.984,.51,paint,s*.099,-.3)
      box(s*1.216,3.345,1.492,.483,.19,.273,black)
      box(s*1.216,3.45,1.492,.358,.049,.163,lamp)
      box(s*1.472,-1.16,1.631,.108,.98,.453,steel)
      box(s*1.531,-1.16,1.631,.025,.739,.295,glass)
      box(s*1.562,.511,1.589,.193,1.553,.387,trim)
      box(s*1.667,.511,1.575,.035,1.215,.219,stripe)
      if(!near)continue
      for(let i=-3;i<=3;i++){
        const y=i*.88,damaged=v.hp<40&&i===(s>0?-1:1)
        if(damaged){
          if(v.armorScars){
            box(s*1.639,y,1.17,.042,.779,.258,black)
            box(s*1.706,y+.046,.942,.098,.691,.319,0x55493c,0,.254,s*.369)
            for(const j of sides)tube(s*1.665,y+j*.289,1.233,.068,.068,.146,edge,0,0,half)
          }
          continue
        }
        box(s*1.612,y,1.129,.125,.816,.471,i%3?paint:trim,0,i===3?-.14:0)
        for(const d of sides)box(s*1.682,y+.275*d,1.29,.031,.068,.064,steel)
      }
      for(const y of [-1.51,-.82])box(s*1.558,y,1.642,.042,.054,.292,edge)
      box(s*1.532,-1.16,1.872,.19,1.058,.063,paint)
      for(let i=0;i<3;i++)box(s*1.46,1.486+i*.278,1.73,.11,.211,.15,glass)
      for(const d of sides)box(s*1.216+d*.087,3.48,1.492,.023,.045,.193,steel)
      tube(s*.927,3.411,1.019,.179,.179,.221,steel,0,half)
      box(s*.927,3.495,.949,.175,.131,.063,black)
    }
    if(near)deck(p,v,paint,trim,stripe)
    if(near&&v.armorScars)scarring(p,v)
  })
  mount(p,v,0,pitch,roll,()=>turret(p,v,paint,trim,stripe,near,t,reduced,pitch,roll))
  for(const i of [1,2])mount(p,v,i,pitch,roll,()=>port(p,v,i,t,reduced))
}
