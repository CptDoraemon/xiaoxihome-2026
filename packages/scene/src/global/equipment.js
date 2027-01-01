import {ramp} from './reload-motion.js'
import {reviveTime} from './rescue.js'
// All hand props use the same right / forward / up axes as the guns.
// The versions in flight and on the ground reuse the same silhouettes.
const black=0x19242a,steel=0x667680,edge=0xbccacf,olive=0x5b673f,dark=0x394632
const canvas=0x677656,web=0x363f31,latch=0x272c2c,brass=0xe4b44e,white=0xe8edce
const red=0xd44528,glass=0x1a586a,blue=0x64d5ed,half=Math.PI/2
const sides=[-1,1]
export function gearKind(a){
  return a.slot===3?a.role===3?'smoke':'frag':a.slot===4?['med','mine','ammo','C4'][a.role]:
    a.slot===5?['defib','wrench','clay','binocular'][a.role]:'knife'
}
function grenade(p,smoke,fine,pull=0){
  const {tube,oval,box}=p
  if(smoke){
    tube(0,0,0,.118,.118,.188,0x939d92)
    for(const s of sides)tube(0,0,s*.087,.129,.129,.014,steel)
    tube(0,0,.051,.121,.121,.021,white)
    box(0,-.059,-.012,.074,.008,.078,web)
    for(let i=0;i<3;i++)box(-.006,-.064,.008-i*.018,.048-i*.008,.003,.006,white)
  }else{
    oval(0,0,-.006,.148,.148,.187,olive)
    tube(0,0,.052,.119,.119,.027,0x73774b)
    if(fine){
      for(let i=-1;i<=1;i++)tube(0,0,i*.034-.006,i?.138:.15,i?.138:.15,.006,dark)
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6
        box(.071*Math.sin(a),.071*Math.cos(a),-.006,.006,.008,.084,dark,a)
      }
      tube(0,0,.066,.105,.105,.011,brass)
    }
  }
  tube(0,0,.095,.069,.069,.042,black)
  if(!fine)return
  box(.018,0,.118,.106,.048,.016,steel)
  box(.07,0,.056,.016,.05,.139,steel,0,0,.21)
  box(.078,0,.047,.008,.042,.071,edge,0,0,.21)
  pinRing(p,pull)
}
function pinRing(p,pull,release=0){
  const x=-.049-.156*pull-.28*release,z=.113+.071*pull-.57*release
  p.tube(x+.033,-.044-.075*pull,z-.022,.009,.009,.084,edge,0,0,half)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    p.box(x+.037*Math.sin(a),-.044-.075*pull,z+.037*Math.cos(a),
      .022,.007,.007,edge,0,0,-a)
  }
}
function pack(p,med,fine){
  const {box,hull,tube}=p
  const w=med?.39:.424,h=med?.2:.237
  const wrap=p.webbing??box
  wrap(0,0,0,w,.224,h,med?canvas:dark)
  if(fine){
    for(const s of sides){
      box(s*.181,-.118,0,.038,.026,h*.88,med?olive:canvas)
      box(s*.167,-.135,.039,.017,.013,.061,steel)
      box(s*.167,-.141,.011,.013,.012,.029,black)
      for(let i=0;i<10;i++)box(s*(.008+.016*i),-.117,-h*.422,.009,.004,.004,0xa5a686)
      box(s*.134,-.141,-.038,.022,.006,.042,med?canvas:olive)
      box(s*.129,.02,h*.5+.035,.008,.176,.002,latch)
    }
    if(med){
      box(0,0,h*.5+.035,.143,.124,.008,white)
      for(const w of [.034,.093])box(0,0,h*.5+.041,w,.127-w,.007,red)
    }else{
      for(let i=0;i<6;i++)box(-.065+.026*i,-.116,.079,.013,.009,.018,i<4?brass:white)
    }
  }
  hull(0,0,h*.46,w+.019,.24,.058,med?olive:0x65714a)
  wrap(0,0,.176,.172,.036,.022,web)
  for(const s of sides){
    box(.077*s,0,.148,.025,.036,.062,web)
    wrap(s*.134,0,.011,.034,.242,h+.042,web)
    box(s*.134,-.127,.012,.047,.016,.052,black)
    box(s*.134,-.137,.017,.033,.01,.012,steel)
    if(fine)for(const z of [-.063,.071])box(s*.19,-.031,z,.019,.17,.021,latch)
  }
  if(med){
    box(0,-.116,0,.145,.014,.134,white)
    for(const w of [.105,.037])box(0,-.126,0,w,.009,.142-w,red)
  }else{
    box(0,-.117,0,.146,.012,.114,black)
    for(let i=-2;i<=2;i++){
      tube(i*.024,-.135,.001,.017,.017,.074,brass)
      p.cone(i*.024,-.135,.047,.017,.017,.026,0xb77445)
    }
  }
}
function device(p,kind,fine,use){
  const {box,tube}=p
  if(kind==='mine'){
    tube(0,0,-.018,.372,.372,.095,dark)
    tube(0,0,.029,.34,.34,.04,olive)
    tube(0,0,.052,.245,.245,.012,brass)
    tube(0,0,.069,.216,.216,.029,web)
    tube(0,0,.086,.149,.149,.015,olive)
    if(fine){
      tube(0,0,.096,.096,.096,.007,black)
      tube(0,0,.101,.077,.077,.009,steel)
      box(0,0,.107,.049,.009,.004,black,1.4*use)
      for(let i=0;i<3;i++)box(-.041+.041*i,-.173,-.018,.026,.013,.02,brass)
    }
    for(let i=0;i<(fine?12:6);i++){
      const a=i*Math.PI/(fine?6:3)
      box(.167*Math.sin(a),.167*Math.cos(a),0,.024,.049,.071,web,a)
      if(fine)tube(.144*Math.sin(a),.144*Math.cos(a),.053,.014,.014,.01,steel)
    }
  }else if(kind==='clay'){
    for(let i=-3;i<=3;i++){
      const x=i*.044
      box(x,-x*x*.89,0,.048,.064,.145,olive,i*.077)
      if(fine)box(x,-x*x*.89-.034,0,.007,.009,.127,web,i*.077)
    }
    for(const s of sides){
      tube(s*.093,0,.08,.042,.042,.037,latch)
      for(const k of sides)tube(s*.103,0,-.135,.012,.012,.188,steel,0,k*(fine?.08+.4*use:.48),s*.25)
    }
    box(0,-.045,.011,.137,.012,.068,dark)
    for(const s of sides)box(s*.02,-.054,.013,.048,.009,.009,white,0,0,-s*.47)
    if(fine)for(const s of sides){
      box(.105*s,-.056,.022,.035,.016,.03,latch)
      tube(.105*s,-.066,.022,.016,.016,.01,brass,0,half)
      tube(.093*s,0,.103,.027,.027,.015,steel)
    }
  }else{
    for(const s of sides){
      box(s*.067,0,0,.125,.117,.176,0xbda479)
      const strap=p.webbing??box
      strap(0,0,s*.053,.276,.128,.041,web)
    }
    box(0,-.076,.011,.143,.04,.112,black)
    box(0,-.102,.023,.112,.012,.05,glass)
    box(-.027,-.11,.022,.039,.004,.016,blue)
    tube(.042,-.103,-.029,.019,.019,.016,red,0,half)
    if(fine)for(let i=-2;i<=2;i++)box(.011*i-.016,-.099,-.023,.006,.009,.016,steel)
    for(const s of sides){
      box(.066*s,-.064,.081,.013,.011,.088,s>0?red:brass,0,0,-s*.48)
      tube(s*.09,0,.105,.028,.028,.057,steel)
    }
  }
}
function tool(p,kind,use,charge=0){
  const {box,tube,hull,oval}=p
  if(kind==='knife'){
    tube(0,0,-.064,.052,.052,.181,web)
    for(let i=0;i<7;i++)tube(0,0,-.142+.022*i,.056,.056,.007,latch)
    box(0,0,.023,.133,.042,.022,black)
    p.blade(0,0,.183,.068,.016,.309,edge)
    p.blade(.004,-.004,.174,.054,.014,.292,steel)
    box(.004,-.009,.145,.019,.003,.149,0x455560)
    for(let i=0;i<7;i++)box(.035,0,.06+i*.012,.01,.018,.008,black,0,0,.41)
    for(const s of sides)tube(s*.042,-.019,.022,.013,.013,.008,edge,0,half)
    tube(0,0,-.163,.061,.061,.024,steel)
    box(-.017,-.008,.161,.003,.003,.167,0xd7eaf0)
  }else if(kind==='wrench'){
    box(0,0,-.035,.063,.054,.264,0xc28b36)
    for(let i=0;i<6;i++)box(0,0,-.153+i*.019,.069,.058,.008,black)
    box(0,0,.095,.073,.052,.183,steel)
    box(0,-.028,.099,.024,.005,.122,black)
    hull(0,0,.196,.152,.071,.089,edge)
    for(const s of sides)box(s*(.062-.009*use),0,.256,.041,.061,.105,steel,0,0,s*.16)
    for(let j=-2;j<=2;j++)tube(j*.009,-.036,.192,.029,.029,.006,j%2?black:steel,0,0,half)
    tube(0,-.039,.143,.027,.027,.017,edge,0,half)
    box(0,-.051,.143,.021,.006,.004,black,0,0,use*1.6)
    for(let i=0;i<8;i++)box(.024,-.029,.051+.01*i,.016-i%2*.009,.004,.003,edge)
  }else if(kind==='defib'){
    for(const s of sides){
      const x=s*(.184-.086*use)
      box(x,0,0,.094,.097,.163,black)
      box(x,0,.092,.126,.159,.077,0xcabf95)
      box(x,.071,.096,.135,.072,.083,steel)
      box(x,-.085,.097,.089,.018,.044,s<0?red:blue)
      box(x,-.099,.097,.044,.008,.011,white)
      if(s>0)box(x,-.1,.097,.011,.008,.034,white)
      box(x,-.08,.053,.107,.018,.029,black)
      for(let i=0;i<5;i++)box(x-.038+.019*i,-.092,.053,.012,.01,.013,
        charge>(i+.25)/5?charge>.93?0x7affb1:brass:0x3a5156)
      box(x,0,.134,.075,.077,.014,black)
      box(x,-.006,.146-.009*charge,.059,.057,.014,s<0?red:blue)
      for(let i=0;i<8;i++)tube(x+.018*Math.sin(i),0,-.094-i*.022,.018,.018,.033,black,0,0,Math.cos(i)*.58)
    }
  }else{
    box(0,0,0,.214,.129,.079,black)
    tube(0,-.041,.025,.061,.061,.091,steel,0,half)
    for(let i=0;i<10;i++)box(.03*Math.sin(i*.628+use),-.044,.025+.03*Math.cos(i*.628+use),
      .011,.079,.007,latch,0,0,-i*.628-use)
    for(const s of sides){
      const x=.101*s
      tube(x,.043,0,.151,.151,.26,dark,0,half)
      for(let j=0;j<4;j++)tube(x,.112+j*.018,0,.161,.161,.009,black,0,half)
      tube(x,-.093,0,.117,.117,.091,latch,0,half)
      tube(x,-.141,0,.096,.096,.021,steel,0,half)
      tube(x,-.153,0,.078,.078,.011,glass,0,half)
      oval(x-.014,-.16,.012,.041,.005,.018,blue)
      for(let i=0;i<3;i++)tube(x,-.136+.011*i,0,.143,.143,.007,latch,0,half)
      box(x,.012,.08,.038,.081,.013,steel)
    }
  }
}
export function prop(p,kind,fine=true,use=0){
  if(kind==='frag'||kind==='smoke')grenade(p,kind==='smoke',fine)
  else if(kind==='med'||kind==='ammo')pack(p,kind==='med',fine)
  else if(['mine','C4','clay'].includes(kind))device(p,kind,fine,use)
  else tool(p,kind,use)
}
export function placed(p,item,near){
  const {kind,x,y,z,yaw}=item
  if(!near){
    p.box(x,y,z+.111,.4,.26,.216,kind==='med'?canvas:olive,yaw)
    return
  }
  const h=kind==='clay'?.225:kind==='mine'?.069:kind==='C4'?.092:.126
  p.pose(item,0,0,0,z+h)
  prop(p,kind,false)
  p.pose(null)
}
function remote(p,press,ready){
  const {box,tube}=p
  box(0,0,0,.105,.083,.166,black)
  box(0,-.043,.018,.09,.011,.117,steel)
  box(0,-.051,.041,.076,.012,.039,latch)
  for(let i=-1;i<=1;i++)box(i*.019,-.058,.042,.011,.007,.016,ready?0x80e3ae:0xff8039)
  box(0,-.053,-.019,.069,.012,.056,latch)
  tube(0,-.064+.012*press,-.019,.042,.042,.018,red,0,half)
  tube(-.037,.017,.158,.013,.013,.166,black)
  for(let i=0;i<5;i++)tube(-.037,.017,.087+.009*i,.022,.022,.006,steel)
  box(.033,0,.086,.026,.042,.021,brass)
}

// The gesture is the result of a successful use. None of these clips
// consume ammo, delay a throw or complete a revive on their own.
export function equipped(p,mount,a,t,zoom,reduced,hands,items){
  const kind=gearKind(a),cast=kind==='frag'||kind==='smoke',pack=kind==='med'||kind==='ammo'
  const paddles=kind==='defib',scope=kind==='binocular',knife=kind==='knife',repair=kind==='wrench'
  const radio=kind==='C4',place=pack||kind==='mine'||kind==='clay'||radio
  const two=paddles||scope||place
  const age=a.gesture?.slot===a.slot&&a.gesture.time<=t?t-a.gesture.time:Infinity
  const trigger=radio&&a.gesture?.detonate
  const span=knife?.37:repair?.21:place?.35:cast?.51:.55
  const u=age<span?Math.sin(Math.PI*age/span):0
  const charge=paddles&&a.rescuing?.patient?.down?ramp(t-a.rescuing.start,0,reviveTime):
    paddles&&age<.16?1-ramp(age,.05,.16):0
  const motion=reduced?.19:1
  const use=Math.max(u,charge*.67)*motion
  const put=place&&!trigger?use:0
  const pull=cast?ramp(age,0,.067):0
  const swing=cast?use:0
  const sight=scope?zoom:ramp(zoom,.15,.98)*.49
  const narrow=Math.min(1,mount.parent.aspect)
  const offset=radio?.105:two?.038:.162
  const high=scope?-.173:kind==='mine'?-.201:paddles?-.218:-.18
  mount.scale.setScalar(.43)
  mount.position.set(.43*(offset*narrow*(1-sight)-use*(knife?.318:repair?.067:.032)),
    .43*(high*(1-sight)+.105*swing-.279*put-(repair?.073*use:0)+.03*charge),
    -.43*((pack||kind==='mine'?.684:radio?.597:two?.562:.518)+.235*put+.266*swing+
      (knife?.34:scope?-.14:repair?.184:.09)*use-.153*motion*sight))
  mount.rotation.set((kind==='mine'?.46:two?-.22:.043)*(1-sight)-.47*put-.54*swing-.21*use,
    .18*(1-sight)-.18*put,knife?.19+use*1.46:repair?-.28+.68*use:two?.041-.108*put:-.151-.41*use,'YXZ')
  const releasing=age<(cast?.073:.129)
  const held=releasing||age>span*.88||trigger||(!cast&&!place)
  const stocked=!!a.ammo[a.slot]?.left
  if(cast){
    if(held&&(stocked||age<.073))grenade(p,kind==='smoke',true,age<.073?pull:0)
    else if(age<.26)pinRing(p,1,ramp(age,.1,.28))
  }else if(place){
    if(held&&(stocked||releasing&&!trigger))prop(p,kind,true,put)
  }else tool(p,kind,use,charge)
  if(radio){
    p.pose({x:-.238,y:-.077,z:.012+.049*use,yaw:-.14},-.15,0)
    remote(p,trigger?u:0,items?.some(item=>item.kind==='C4'&&item.a===a&&item.end>t))
    p.pose(null)
  }
  const reach=pack?.216:kind==='mine'?.186:kind==='clay'?.162:scope?.159:paddles?.184-.086*use:
    radio?.153:cast?.072:.05
  const z=paddles?-.024:scope?-.048:cast?-.019:place?-.039:-.069
  const open=(!held||!stocked&&(cast||place)&&!releasing)?.87:0
  hands.grip(t,1,reach,-.016,z,open,charge)
  if(radio)hands.grip(t,-1,-.292,-.079,-.01+.049*use,0,trigger?u:0)
  else if(two)hands.grip(t,-1,-reach,-.016,z,open,charge)
  else if(cast&&age<.28){
    const release=ramp(age,.1,.28)
    hands.grip(t,-1,-.129-.156*pull-.28*release,-.073-.075*pull,.049+.071*pull-.57*release,.16+release*.7,1)
  }
  if(kind==='mine'&&held&&age<.073)p.box(.04,-.15,.064,.032,.014,.009,red)
  if(paddles&&age<.19&&!reduced){
    for(let i=0;i<11;i++)p.box((i-5)*.023,.103,.11+.013*Math.sin(i*4+t*87),.038,.006,.006,0xb4fbff,0,0,.69*Math.cos(i*4+t*87))
    p.glow(0,.131,.108,.34,.21,.115,blue)
  }
  if(repair&&age<.11&&!reduced){
    const k=1-age/.11
    for(let i=0;i<7;i++)p.glow(Math.sin(i*4)*age,.012,.257+Math.cos(i*4)*age,.011,.016,.046*k,brass,0,0,i*4)
  }
}
