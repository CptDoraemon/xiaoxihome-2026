import {barrelHeat,hotSteel,hotTube} from './barrel-heat.js'
import {flash,barrelSteam} from './flash.js'
import {guns} from './vehicles.js'
import {jeepCabin} from './jeep.js'
import {cannonCycle} from './running-gear.js'
import {rotorDrive} from './rotorcraft.js'

const steel=0x53626a,edge=0x84918d,black=0x101a1f,ink=0x222d32,iron=0x43494a,rubber=0x1b2226
const frame=0x364248,light=0x98ead5,orange=0xf6993c,half=Math.PI/2,sides=[-1,1]
export const machineGun=a=>a.v?.type==='ifv'&&(a.seat===1||a.seat===2)||a.v?.type==='tank'&&a.seat===1||a.v?.type==='jeep'&&a.seat===1||a.v?.type==='lift'&&!!a.seat&&!!guns(a)?.length
export const seatedView=a=>a.v?.type==='ifv'||a.v?.type==='tank'||a.v?.type==='gunship'||a.v?.type==='lift'||a.v?.type==='jeep'&&!a.seat||machineGun(a)
export function seatFov(a){
  if(a.v?.type==='ifv')return a.seat?67:54
  if(a.v?.type==='tank')return a.seat?65:51
  return a.v?.type==='gunship'&&a.seat?47:72
}

// Pieces are placed in a camera-local frame. At depth one the four edges of
// the viewport are ±1, independent of the optic FOV and viewport aspect.
function consolePanel(p,air,wide){
  const {box,tube}=p
  const height=air?-.766:-.742
  box(0,1.182,-.932,2.74,.261,.73,black)
  box(0,1.083,-.833,2.36,.13,.441,ink)
  box(0,1.065,-.626,2.19,.118,.052,steel)
  box(0,1.038,-.584,2.18,.125,.048,rubber)
  box(0,1.038,-.561,2.18,.111,.009,edge)
  box(0,1.013,height,.481,.072,.302,rubber)
  box(0,.975,height,.441,.023,.263,steel)
  box(0,.961,height,.409,.021,.239,black)
  box(0,.948,height,.38,.013,.217,0x102b2d)
  for(const s of sides){
    const x=s*.352
    // Hooded round instruments, switches, rotary knobs and guard bars.
    for(const [r,d,c] of [[.152,1,black],[.141,.97,steel],[.128,.952,ink],[.116,.939,black]]){
      tube(x,d,height,2*r/wide,2*r,.038,c,0,half)
    }
    box(.565*s,.988,-.741,.167,.065,.279,frame)
    for(let j=0;j<3;j++){
      const h=-.67-j*.068
      box(.57*s,.943,h,.112,.038,.053,black)
      box(.574*s,.915,h,.026,.08,.017,edge,0,j===1?.32:-.26)
      box(.532*s,.921,h,.016,.027,.027,j===1?orange:light)
    }
    for(let j=0;j<7;j++)box(s*(.671+j*.036),.934,-.69,.014,.031,.146,black)
    for(const y of [-.654,-.808]){
      tube(.239*s,.939,y,.023/wide,.023,.041,edge,0,half)
      box(.239*s,.915,y,.012,.007,.004,black,0,0,.4*s)
    }
    box(.451*s,.927,-.88,.21,.105,.042,black)
    box(.451*s,.912,-.853,.208,.039,.008,steel)
    for(const j of sides)box(s*(.451+j*.105),.931,-.941,.025,.112,.152,steel)
  }
}
function armoredWindow(p,wide){
  const {box,tube}=p
  // Layered inner seal, thick bevel and retaining flange.
  box(0,1.091,1.015,2.65,.244,.596,ink)
  box(0,1.092,.744,2.44,.126,.112,steel)
  box(0,1.058,.67,2.24,.099,.062,black)
  box(0,1.014,.681,2.13,.078,.013,edge)
  box(0,.981,.819,1.114,.125,.157,rubber)
  for(const s of sides){
    box(.992*s,1.103,.043,.303,.273,2.181,ink)
    box(.897*s,1.064,.066,.104,.092,1.636,steel)
    box(.845*s,1.043,.052,.052,.089,1.536,black)
    box(.881*s,1.019,.078,.014,.042,1.164,edge)
    for(const k of sides){
      box(.813*s,1.057,k*.604+.02,.468,.107,.117,black,0,0,-s*k*.752)
      box(.838*s,1.023,k*.64+.02,.471,.114,.103,steel,0,0,-s*k*.752)
      box(.861*s,.995,k*.681+.02,.473,.111,.092,ink,0,0,-s*k*.752)
    }
    for(let j=-2;j<=2;j++){
      const h=.199*j+.072
      tube(.918*s,.972,h,.064/wide,.064,.025,rubber,0,half)
      tube(.918*s,.954,h,.042/wide,.042,.017,edge,0,half)
      box(.918*s,.944,h,.023/wide,.006,.006,black,0,0,j*.55)
    }
    box(.657*s,.965,.833,.152,.086,.134,frame)
    for(let i=0;i<5;i++)box(s*(.608+i*.024),.914,.838,.011,.04,.101,black)
    for(let j=0;j<7;j++)box(s*(.227+j*.041),.904,.801,.017,.052,.104,frame)
    box(.824*s,.914,-.318,.068,.089,.363,black)
    box(.833*s,.871,-.312,.027,.086,.277,frame)
  }
}

function breech(p,a,t,w,reduced){
  if(w<1.14)return
  const {box,tube}=p
  const {kick,open,push,feed,shell}=cannonCycle(a,t)
  const x=.501,z=-.426,y=.77-(reduced?0:kick*.078)
  // Fixed cradle, concentric steel sleeves, dropping wedge, loading tray
  // and rammer. Keep the entire mechanism below and right of the optic.
  box(x,.86,z-.071,.299,.229,.39,rubber)
  for(const s of sides){
    box(x+s*.129,.78,z-.055,.034,.181,.336,frame)
    tube(x+s*.128,.674,z+.063,.028/w,.028,.196,edge,0,half)
    box(x+s*.124,.683,z-.142,.024,.068,.144,iron)
  }
  for(const [d,off,color] of [[.327,0,steel],[.289,.032,ink],[.239,.052,edge],[.197,.068,black]])
    tube(x,y-off,z,d/w,d,.057,color,0,half)
  const gate=z-.19*open
  box(x,y-.108,gate,.222/w,.067,.217,iron)
  box(x,y-.148,gate,.169/w,.019,.151,steel)
  for(let j=-1;j<=1;j++)box(x,y-.16,gate+j*.032,.108/w,.017,.012,black)
  box(x+.111,.674,z-.036,.028,.052,.068,open>.01?orange:light)
  if(!shell&&feed<.01)return
  const u=x-.233*(1-feed),h=z-.131*(1-feed)
  box(u,.578,h-.073,.117,.352,.022,frame)
  if(shell){
    const d=.491+.318*push
    tube(u,d,h,.113/w,.113,.335,0xb08e4b,0,half)
    tube(u,d-.153,h,.123/w,.123,.038,0xffcd72,0,half)
    tube(u,d+.142,h,.095/w,.095,.09,0x656b44,0,half)
  }
  tube(u,.314+.316*push,h,.078/w,.078,.223,iron,0,half)
}

function cyclic(p,a,t,w,reduced){
  const v=a.v,input=a.input||{}
  const rpm=rotorDrive(v,t).speed
  const shake=reduced?0:.004*rpm*Math.sin(t*67)
  const x=.257+(input.roll||0)*.052+shake
  const y=.436-(input.pitch||0)*.043
  const h=-.312+(input.pitch||0)*.024+shake
  p.tube(x,y,h-.109,.055/w,.055,.246,ink,0,-.279,-(input.roll||0)*.21)
  p.box(x,y,h,.078/w,.063,.115,black,0,-.22)
  p.box(x-.012,y-.026,h+.047,.051/w,.021,.028,input.fire?light:orange)
  for(let i=0;i<4;i++)p.box(x+.007,y-.027,h-.013-i*.014,.095/w,.047,.014,iron)
  // Collective lever on the pilot's left, with a separate throttle collar.
  const lift=-.371+(input.f||0)*.045
  p.tube(-.271,.437,lift,.041,.041,.142,black,0,half-.061)
  for(let j=0;j<4;j++)p.tube(-.271,.401+j*.014,lift,.05,.05,.009,j?steel:orange,0,half)
}

function helicopterWindow(p,v,wide){
  const {box,tube}=p,attack=v.type==='gunship'
  box(0,1,1.005,2.41,.21,attack?.329:.233,black)
  box(0,1,.894,2.24,.123,.039,steel)
  for(const s of sides){
    const x=attack?.762:.827
    box(x*s,.975,.126,.073,.148,1.826,ink,0,0,-.133*s)
    box((x-.038)*s,.975,.126,.023,.145,1.826,black,0,0,-.133*s)
    box((x+.006)*s,.896,.126,.005,.013,1.824,edge,0,0,-.133*s)
    for(let j=-2;j<=2;j++)tube((x+.017+j*.038)*s,.891,.127+j*.283,.031/wide,.031,.02,steel,0,half)
    box(.693*s,1,.696,.616,.136,.069,rubber,0,0,-s*.683)
    box(.651*s,.887,.828,.373,.219,.234,ink,0,-.18)
    for(let i=0;i<6;i++){
      const x=s*(.498+.058*i)
      box(x,.756,.803,.042,.084,.073,i===2?orange:frame,0,-.18)
      box(x,.738,.756,.02,.042,.012,edge)
    }
    box(.436*s,.963,.888,.058,.1,.122,steel)
    if(attack){
      // Support rails for the transparent combiner glass.
      box(.223*s,.917,-.352,.017,.086,.409,steel,0,.18)
      box(.219*s,.914,-.14,.016,.074,.062,black)
    }else{
      box(.573*s,.901,-.505,.437,.153,.157,black,0,.14,s*.122)
      for(let i=0;i<5;i++)box(s*(.437+.053*i),.811,-.465+i*.006,.039,.044,.032,i?steel:orange)
    }
  }
}

function mounted(p,a,t,wide,reduced,cooling,shimmer){
  const {box,tube}=p,minigun=a.v.type==='lift',age=t-a.fired
  const kick=(Math.max(0,1-age*9)||0)*(reduced?0:1)
  const z=-.287+.017*kick,d=.771-.039*kick
  const heat=barrelHeat(a.v,a.seat,t)
  const paint=minigun?0x424e49:0x505f50
  for(const s of sides){
    if(minigun){
      box(.941*s,1,.01,.165,.131,2.31,paint)
      box(.858*s,.971,.01,.045,.092,2.31,rubber)
      box(.763*s,1,-.838,.901,.171,.319,paint,0,0,.26*s)
      for(let j=-3;j<=3;j++)tube(.868*s,.904,.228*j,.036/wide,.036,.038,steel,0,half)
    }else{
      box(.664*s,1.133,-.698,.942,.177,1.033,paint,0,0,-s*.192)
      box(.677*s,1.042,-.241,.91,.096,.047,ink,0,0,-s*.192)
      box(.276*s,1.004,-.487,.053,.101,.557,steel,0,0,-s*.192)
      for(let j=0;j<4;j++)tube((.359+j*.126)*s,.97,-.251-j*.024,.041/wide,.041,.051,ink,0,half)
    }
    box(.192*s,.496,-.373,.044,.133,.257,black,0,-.204)
    for(let j=0;j<6;j++)box(.192*s,.486,-.311-.022*j,.05,.138,.011,ink,0,-.204)
  }
  if(minigun)box(0,1,.97,2.248,.132,.281,ink)
  box(0,d,z-.125,.266,.526,.331,ink)
  box(0,d,z+.028,.232,.539,.052,steel)
  box(0,d-.072,z+.064,.108,.249,.049,black)
  for(let i=0;i<8;i++)box(0,d-.166+.027*i,z+.09,.123,.014,.013,frame)
  for(const s of sides){
    box(.055*s,d-.103,z+.115,.013,.047,.049,ink)
    tube(.074*s,d-.272,z-.081,.05/wide,.05,.034,steel,0,half)
    box(.074*s,d-.294,z-.081,.022,.006,.006,black,0,0,s*.47)
  }
  box(0,d-.267,z-.086,.092,.031,.046,black)
  for(let i=0;i<4;i++)box(0,d-.292,z-.17-i*.021,.175,.024,.011,frame)
  if(minigun){
    const phase=age<.24?(1-Math.exp(-18*age))*8:0
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3+phase
      hotTube(p,.055*Math.sin(a),1.313,z+.055*Math.cos(a),.035,1.257,black,heat)
    }
    for(const y of [1.08,1.76])tube(0,y,z,.165,.165,.116,hotSteel(steel,heat*.64),0,half)
  }else{
    hotTube(p,0,1.375,z,.089,1.152,black,heat)
    for(let j=0;j<6;j++)tube(0,.996+j*.099,z,.113,.113,.048,hotSteel(frame,heat*(.55+.063*j)),0,half)
    box(0,1.663,z+.077,.024,.037,.104,black)
    box(0,1.663,z+.136,.009,.028,.024,light)
  }
  box(-.438,.716,-.465,.217,.289,.297,paint)
  for(let i=0;i<11;i++){
    const x=.128+(i-kick)*.029
    const h=z-.036-.97*(x-.159)**2
    tube(-x,d,h,.027,.027,.236,0xc38c3f,0,half)
    tube(-x,d-.126,h,.029,.029,.025,0xf3c16d,0,half)
    box(-x,d-.027,h,.032,.044,.031,iron)
  }
  if(cooling)barrelSteam(p,0,1.951,z,t,cooling.amount,1.1)
  if(cooling&&shimmer)shimmer.set(.5,.5+.5*z/1.951,cooling.amount*.75)
  flash(p,0,1.951,z,reduced?.31:.715,age,a)
}
export function stationModel(T,camera,geo,reduced){
  const root=new T.Group()
  root.name='crew station'
  camera.add(root)
  const parts=geo.batch(root,{box:260,tube:80,flame:2,glow:8,puff:6},true)
  function draw(a,t,third,cooling,shimmer){
    root.visible=!!(!third&&seatedView(a))
    if(!root.visible)return
    const scale=Math.tan(camera.fov*Math.PI/360),w=camera.aspect
    root.scale.set(.252*w*scale,.252*scale,.252)
    root.position.set(0,0,0)
    if(a.v.air&&!reduced){
      const f=rotorDrive(a.v,t).speed*.00048
      root.position.set(f*Math.sin(t*73),f*Math.sin(t*91),0)
    }
    if(machineGun(a)){
      if(a.v.type==='ifv')armoredWindow(parts,w)
      return mounted(parts,a,t,w,reduced,cooling,shimmer)
    }
    if(a.v.type==='jeep')return jeepCabin(parts,a.v,t,w,reduced)
    if(a.v.type==='tank'||a.v.type==='ifv'||a.seat&&a.v.type==='gunship')armoredWindow(parts,w)
    else helicopterWindow(parts,a.v,w)
    consolePanel(parts,a.v.air,w)
    if(a.v.type==='tank')breech(parts,a,t,w,reduced)
    if(a.v.air&&!a.seat)cyclic(parts,a,t,w,reduced)
  }
  draw.root=root
  return draw
}
