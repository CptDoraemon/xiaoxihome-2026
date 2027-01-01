import {friendly} from './factions.js'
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
function grenade(p,smoke,fine){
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
  tube(-.015,0,.111,.021,.021,.078,edge,0,half)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    box(-.049+.037*Math.sin(a),-.044,.113+.037*Math.cos(a),.022,.006,.006,edge,0,0,-a)
  }
}
function pack(p,med,fine){
  const {box,hull,tube}=p
  const w=med?.39:.424,h=med?.2:.237
  box(0,0,0,w,.224,h,med?canvas:dark)
  hull(0,0,h*.46,w+.019,.24,.058,med?olive:0x65714a)
  box(0,0,.176,.172,.036,.022,web)
  for(const s of sides){
    box(.077*s,0,.148,.025,.036,.062,web)
    box(s*.134,0,.011,.034,.242,h+.042,web)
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
function device(p,kind,fine){
  const {box,tube}=p
  if(kind==='mine'){
    tube(0,0,-.018,.372,.372,.095,dark)
    tube(0,0,.029,.34,.34,.04,olive)
    tube(0,0,.052,.245,.245,.012,brass)
    tube(0,0,.069,.216,.216,.029,web)
    tube(0,0,.086,.149,.149,.015,olive)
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
      for(const k of sides)tube(s*.103,0,-.135,.012,.012,.188,steel,0,k*.48,s*.25)
    }
    box(0,-.045,.011,.137,.012,.068,dark)
    for(const s of sides)box(s*.02,-.054,.013,.048,.009,.009,white,0,0,-s*.47)
  }else{
    for(const s of sides){
      box(s*.067,0,0,.125,.117,.176,0xbda479)
      box(0,0,s*.053,.276,.128,.041,web)
    }
    box(0,-.076,.011,.143,.04,.112,black)
    box(0,-.102,.023,.112,.012,.05,glass)
    box(-.027,-.11,.022,.039,.004,.016,blue)
    tube(.042,-.103,-.029,.019,.019,.016,red,0,half)
    for(const s of sides){
      box(.066*s,-.064,.081,.013,.011,.088,s>0?red:brass,0,0,-s*.48)
      tube(s*.09,0,.105,.028,.028,.057,steel)
    }
  }
}
function tool(p,kind,use){
  const {box,tube,hull,oval}=p
  if(kind==='knife'){
    tube(0,0,-.064,.052,.052,.181,web)
    for(let i=0;i<7;i++)tube(0,0,-.142+.022*i,.056,.056,.007,latch)
    box(0,0,.023,.133,.042,.022,black)
    p.blade(0,0,.183,.068,.016,.309,edge)
    p.blade(.004,-.004,.174,.054,.014,.292,steel)
    box(.004,-.009,.145,.019,.003,.149,0x455560)
    for(let i=0;i<7;i++)box(.035,0,.06+i*.012,.01,.018,.008,black,0,0,.41)
  }else if(kind==='wrench'){
    box(0,0,-.035,.063,.054,.264,0xc28b36)
    for(let i=0;i<6;i++)box(0,0,-.153+i*.019,.069,.058,.008,black)
    box(0,0,.095,.073,.052,.183,steel)
    box(0,-.028,.099,.024,.005,.122,black)
    hull(0,0,.196,.152,.071,.089,edge)
    for(const s of sides)box(s*(.062-.009*use),0,.256,.041,.061,.105,steel,0,0,s*.16)
    for(let j=-2;j<=2;j++)tube(j*.009,-.036,.192,.029,.029,.006,black,0,0,half)
  }else if(kind==='defib'){
    for(const s of sides){
      const x=s*(.184-.086*use)
      box(x,0,0,.094,.097,.163,black)
      box(x,0,.092,.126,.159,.077,0xcabf95)
      box(x,.071,.096,.135,.072,.083,steel)
      box(x,-.085,.097,.089,.018,.044,s<0?red:blue)
      box(x,-.099,.097,.044,.008,.011,white)
      if(s>0)box(x,-.1,.097,.011,.008,.034,white)
      for(let i=0;i<8;i++)tube(x+.018*Math.sin(i),0,-.094-i*.022,.018,.018,.033,black,0,0,Math.cos(i)*.58)
    }
  }else{
    box(0,0,0,.214,.129,.079,black)
    tube(0,-.041,.025,.061,.061,.091,steel,0,half)
    for(const s of sides){
      const x=.101*s
      tube(x,.043,0,.151,.151,.26,dark,0,half)
      for(let j=0;j<4;j++)tube(x,.112+j*.018,0,.161,.161,.009,black,0,half)
      tube(x,-.093,0,.117,.117,.091,latch,0,half)
      tube(x,-.141,0,.096,.096,.021,steel,0,half)
      tube(x,-.153,0,.078,.078,.011,glass,0,half)
      oval(x-.014,-.16,.012,.041,.005,.018,blue)
    }
  }
}
export function prop(p,kind,fine=true,use=0){
  if(kind==='frag'||kind==='smoke')grenade(p,kind==='smoke',fine)
  else if(kind==='med'||kind==='ammo')pack(p,kind==='med',fine)
  else if(['mine','C4','clay'].includes(kind))device(p,kind,fine)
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
export function equipped(p,mount,a,t,zoom,reduced){
  const kind=gearKind(a),two=['med','ammo','mine','clay','defib','binocular'].includes(kind)
  const age=a.gesture?.slot===a.slot?t-a.gesture.time:Infinity
  const span=kind==='knife'?.37:kind==='wrench'?.21:.55
  const u=age<span?Math.sin(Math.PI*age/span):0
  const press=kind==='defib'&&a.rescuing?.patient?.down?Math.min(1,(t-a.rescuing.start)*4):0
  const use=Math.max(u,press)*(reduced?.25:1),cast=a.slot===3,slash=kind==='knife'
  const dip=cast?-.19*use:slash?-.042*use:.111*use
  mount.scale.setScalar(.43)
  mount.position.set(.43*((two?.072:.199)*(1-zoom)-use*(slash?.34:.081)),
    .43*(-.195+zoom*.149-dip),-.43*((two?.586:.498)+use*(slash?.34:.146)))
  mount.rotation.set((two?-.29:.043)*(1-zoom)-.42*use, .19*(1-zoom),slash?.19+use*1.46:two?.043:-.151-use*.41,'YXZ')
  const glove=0x303c37,sleeve=friendly.cloth
  const held=!cast||age<.073||age>.466
  if(held)prop(p,kind,true,use)
  for(const s of two?sides:[1]){
    const x=s*(kind==='defib'?.184-.086*use:kind==='med'||kind==='ammo'?.213:two?.175:cast?.059:.034)
    const z=two&&kind!=='defib'?-.052:-.069
    p.oval(x+s*.1,-.156,z-.133,.143,.418,.14,sleeve,-s*.57,.56)
    p.oval(x+s*.014,-.013,z,.106,.151,.132,glove)
    for(let i=0;i<4;i++)p.oval(x-s*.021,two&&kind!=='defib'?-.115:-.063,z+.033-i*.026,.103,.058,.035,latch)
    p.oval(x+s*.01,-.057,z+.052,.048,.092,.061,glove,-.47*s,.16)
  }
  if(kind==='defib'&&age<.19){
    for(let i=0;i<11;i++)p.box((i-5)*.023,.103,.11+.013*Math.sin(i*4+t*87),.038,.006,.006,0xb4fbff,0,0,.69*Math.cos(i*4+t*87))
    p.glow(0,.131,.108,.34,.21,.115,blue)
  }
  if(kind==='wrench'&&age<.11){
    const k=1-age/.11
    for(let i=0;i<7;i++)p.glow(Math.sin(i*4)*age,.012,.257+Math.cos(i*4)*age,.011,.016,.046*k,brass,0,0,i*4)
  }
}
