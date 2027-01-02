import {barrelHeat,hotSteel,hotTube} from './barrel-heat.js'
import {flash,mountedFlash} from './flash.js'
import {clamp} from './config.js'
import {rail,cannonCycle} from './running-gear.js'

const dark=0x1c2529,iron=0x384448,rubber=0x242b29,rim=0x767e76,steel=0x909993
const glass=0x133540,glint=0x67b7bd,brass=0xd39d49,half=Math.PI/2,sides=[-1,1]

export function tracks(p,v,s,near,paint,trim,pitch,roll,width=1,sample){
  const x=s*1.51
  const box=width===1?p.box:(u,y,z,w,d,h,c,a,b)=>p.box(u*width,y,z,w*width,d,h,c,a,b)
  // The bottom run moves rearwards in hull space. Each belt travels a
  // different distance in a turn, even when the tank pivots on the spot.
  const travel=v.travel-x*width*v.yaw
  const wheel=(x,y,h,d,depth,c)=>p.tube(x*width,y,h,d,d,depth*width,c,0,0,half)
  if(!near){
    box(x,0,.61,.78,5.48,1.08,rubber)
    for(const j of sides)wheel(x,j*2.74,.61,1.08,.78,rubber)
    return
  }
  const height=rail(v,x*width,pitch,roll,sample)
  for(let i=-4;i<=4;i++){
    const y=i*.61,h=height(y)
    box(x,y,.642+h*.56,.758,.609,.97+h*-.84,rubber,0,Math.atan2(height(y+.3)-height(y-.3),.6))
  }
  for(const j of sides)wheel(x,j*2.74,.61+height(j*2.74),1.08,.78,rubber)
  const r=.548,span=5.48,loop=span*2+2*Math.PI*r,count=48
  for(let i=0;i<count;i++){
    let u=(loop*i/count-travel)%loop
    if(u<0)u+=loop
    const opposite=u>loop/2
    if(opposite)u-=loop/2
    const angle=clamp((u-span)/r,0,Math.PI)
    const flip=opposite?-1:1
    const y=flip*(Math.min(u,span)-span/2+r*Math.sin(angle))
    const z=.61-flip*r*Math.cos(angle)+height(y)
    // The skirts completely conceal the return run.
    if(z>1&&Math.abs(y)<2.72)continue
    const tangent=angle+Math.atan2(height(y+.15)-height(y-.15),.3)*Math.cos(angle)**2
    // Dirt rides the same link around the sprocket, independent of frame time.
    const soil=width===1&&(i*13+(s+1)*4)%17<6
    box(x,y,z,.846,.267,.104,soil?0x67503b:i%3?iron:0x434b4b,0,tangent)
    if(soil)box(x+s*.406,y,z,.059,.188,.126,i%2?0x967044:0x795837,0,tangent)
    box(x,y+.056*flip*Math.sin(tangent),z-.056*flip*Math.cos(tangent),.609,.178,.05,rubber,0,tangent)
  }
  const n=v.model?6:7
  for(let i=0;i<n;i++){
    const y=(i-(n-1)/2)*4.54/(n-1),d=v.model?.861:.734
    const hub=.51+height(y)
    wheel(s*1.903,y,hub,d,.11,dark)
    wheel(s*1.956,y,hub,d*.84,.092,trim)
    wheel(s*2.007,y,hub,d*.63,.046,paint)
    wheel(s*2.04,y,hub,d*.31,.06,iron)
    box(s*1.91,y-.14,(hub+.99)*.5,.116,Math.hypot(.28,.99-hub),.113,iron,0,Math.atan2(hub-.99,.28))
    // Match the lower rim to the rearward motion of the track. The three
    // spokes make a pivot readable when the belts run in opposite directions.
    const spin=-travel*2/d
    for(let j=0;j<3;j++){
      const a=spin+j*Math.PI*2/3
      box(s*2.045,y-.179*Math.sin(a),hub+.179*Math.cos(a),.037,.062,.175,trim,0,a)
    }
    box(s*2.079,y,hub,.016,.14,.046,rim,0,spin)
  }
  for(const j of sides){
    const hub=.716+height(2.867*j)
    wheel(s*1.927,2.867*j,hub,.65,.126,iron)
    wheel(s*1.994,2.867*j,hub,.476,.081,rim)
    wheel(s*2.04,2.867*j,hub,.303,.081,trim)
    for(let k=0;k<8;k++){
      const a=k*Math.PI/4-travel/.364
      const r=j<0?.347:.19
      box(s*(j<0?1.943:2.04),2.867*j-r*Math.sin(a),hub+r*Math.cos(a),
        j<0?.108:.035,.074,j<0?.12:.058,j<0?rim:iron,0,a)
    }
  }
}

function commander(p,v,t,bodyYaw,color,near){
  const gunner=v.seats[1],yaw=gunner?gunner.yaw-bodyYaw:0
  const heat=barrelHeat(v,1,t)
  const age=t-gunner?.fired,slide=Math.max(0,1-age*9)*.07||0
  p.tube(.65,-.52,2.672,1.02,1.02,.173,iron)
  p.tube(.65,-.52,2.78,.899,.899,.121,color)
  p.joint(.65,-.52,2.875,yaw,0,0,()=>{
    p.box(0,.1,.068,.36,.48,.304,dark)
    p.box(.159,.24,.12,.189,.27,.34,color)
    p.joint(0,.22,.254,0,gunner?.pitch||0,0,()=>{
      p.box(0,.04-slide,0,.211,.738,.225,iron)
      hotTube(p,0,.913-slide,0,.089,1.14,dark,heat)
      p.box(-.231,.137,-.07,.266,.456,.31,0x656141)
      if(near){
        for(const s of sides)p.box(s*.226,.376,.052,.217,.058,.37,color,-s*.22)
        p.box(0,.128,.157,.121,.24,.124,dark)
        p.box(0,.258,.16,.089,.014,.068,glass)
        for(let j=0;j<5;j++)p.tube(-.29+j*.054,.082,.109,.039,.039,.149,brass,0,half)
        for(const y of [.47,.59,.71,1.44])p.tube(0,y-slide,0,.116,.116,.072,hotSteel(iron,heat*.67),0,half)
      }
      mountedFlash(p,0,1.49-slide,0,1.61,age,gunner,'HMG')
    })
  })
}

function turret(p,v,t,near,paint,trim,accent,stripe,slope){
  const {box,tube,hull}=p,driver=v.seats[0],type98=v.model===1
  const yaw=driver?.yaw??v.yaw
  const fired=driver?.firedWeapon,age=t-driver?.fired
  const recoil=cannonCycle(driver,t,v).kick
  const pitch=(driver?.pitch||0)-slope
  tube(0,0,1.529,2.91,2.91,.281,iron)
  p.armour(0,-.115,2.075,type98?3.61:3.79,type98?4.36:4.81,type98?1.018:1.13,paint)
  box(0,-1.896,2.145,2.92,.852,.735,trim)
  box(0,-2.352,2.178,2.637,.067,.517,iron)
  if(!near)box(0,-2.412,2.204,.714,.079,.154,stripe)
  for(const s of sides){
    // Segmented explosive-reactive skirts on the Type 98, broad cheeks on the M1.
    if(type98){
      for(let j=0;j<3;j++){
        const y=.553+j*.456
        box(s*(1.503-j*.218),y,2.134-j*.071,.827,.481,.635, j===1?trim:paint,-s*.46,-.26,s*.19)
        if(near)box(s*(1.583-j*.218),y,2.445-j*.071,.58,.295,.046,accent,-s*.46,-.26,s*.19)
      }
    }else p.armour(s*1.189,1.172,2.039,1.181,2.006,.855,accent,-s*.37,-.105)
    box(s*1.696,-.485,2.058,.208,1.872,.653,trim)
    box(s*1.831,-.509,2.084,.094,.709,.17,stripe)
    tube(s*1.165,-1.463,3.323,.033,.033,2.217,dark,0,-.083,s*.041)
    if(!near)continue
    // Rear basket, stowage and paired smoke dischargers.
    for(let i=0;i<3;i++){
      box(s*1.812,-1.224+i*.647,2.233,.104,.583,.169,paint)
      tube(s*(1.697+i*.078),.363+i*.16,2.394,.158,.158,.423,iron,s*.77,-.81)
      tube(s*(1.808+i*.078),.474+i*.16,2.551,.139,.139,.047,dark,s*.77,-.81)
      box(s*(.338+i*.436),-2.629,2.204,.042,.052,.481,rim)
    }
    box(s*1.388,-2.338,2.231,.061,.626,.498,iron)
    box(s*.869,-2.468,2.238,.778,.299,.32,0x6d6d50)
    tube(s*1.165,-1.399,2.607,.107,.107,.417,iron)
  }
  if(near){
    // Mount the rails outside the posts and straps. Their rear faces used to
    // differ by only 1 mm, so the uprights bled through at chase distance.
    const railY=-2.673
    for(const z of [1.976,2.166,2.401])box(0,railY,z,2.876,.052,.053,iron)
    // Rolled canvas, straps and tool cases ride on the turret basket.
    for(const s of sides){
      const u=s*.81
      const cloth=type98?0x7c855e:0x8d774e
      if(s===1){
        tube(u,-2.341,2.572,.39,.39,1.036,cloth,0,0,half)
        for(const k of sides)tube(u+k*.345,-2.341,2.572,.416,.416,.062,iron,0,0,half)
      }else{
        box(u,-2.353,2.57,1.014,.465,.308,cloth)
        box(u,-2.353,2.734,1.055,.486,.059,trim)
        for(const k of sides)box(u+k*.29,-2.35,2.617,.052,.499,.316,iron)
        box(u,-2.612,2.624,.212,.025,.056,steel)
      }
      for(const j of [-1,1])box(u+j*.221,-2.617,2.227,.066,.075,.377,0x4d513e)
      tube(s*1.165,-1.43,2.77,.161,.161,.096,accent)
      box(s*1.766,-.73,2.374,.197,.74,.063,accent)
    }
    box(0,railY-.045,2.225,.69,.045,.201,iron)
    box(0,railY-.08,2.225,.539,.034,.107,stripe)
    tube(-.579,-.546,2.628,.99,.99,.123,trim)
    tube(-.579,-.546,2.703,.831,.831,.096,paint)
    for(const s of sides)box(-.583+s*.134,-.556,2.791,.055,.084,.083,iron)
    box(-.583,-.556,2.849,.321,.063,.048,rim)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      box(-.579+Math.cos(a)*.46,-.546+Math.sin(a)*.46,2.73,.083,.083,.068,iron,a)
    }
    for(let j=0;j<4;j++){
      box(-.619+j*.39,-1.51,2.603,.336,.312,.094,accent)
      box(-.619+j*.39,-1.51,2.652,.07,.255,.039,trim)
    }
    hull(-.716,.421,2.701,.755,.744,.446,trim)
    box(-.716,.799,2.728,.553,.062,.243,dark)
    box(-.716,.837,2.745,.427,.046,.183,glass)
    box(-.716,.862,2.796,.383,.01,.036,glint)
    box(-.716,.58,2.943,.749,.602,.055,accent)
    box(.429,.683,2.535,.62,.355,.184,trim)
    for(const j of [-1,0,1])box(.429+.17*j,.875,2.56,.138,.068,.104,glass)
  }
  commander(p,v,t,yaw,trim,near)
  // Recoil slides the inner barrel into the cradle, leaving the trunnions fixed.
  p.joint(0,1.399,2.138,0,pitch,0,()=>{
    box(0,.176,0,1.028,1.012,.681,trim)
    tube(0,.722,0,.553,.553,.533,iron,0,half)
    tube(0,2.957-recoil,0,.217,.217,4.558,trim,0,half)
    tube(0,1.814-recoil,0,.3,.3,1.953,paint,0,half)
    tube(0,2.993-recoil,0,.383,.383,.718,trim,0,half)
    tube(0,5.135-recoil,0,.296,.296,.333,iron,0,half)
    tube(0,5.312-recoil,0,.218,.218,.031,dark,0,half)
    hotTube(p,-.328,.893,0,.105,.842,iron,barrelHeat(v,0,t,1))
    if(near){
      for(const y of [1.22,2.56,3.27,4.835])tube(0,y-recoil,0,.322,.322,.066,iron,0,half)
      tube(0,5.273-recoil,0,.302,.302,.061,0x26292c,0,half)
      tube(0,5.332-recoil,0,.174,.174,.012,0x0b1013,0,half)
      tube(0,4.965-recoil,0,.302,.302,.036,steel,0,half)
      box(0,5.173-recoil,.172,.155,.167,.076,paint)
    }
    if(fired==='Cannon')flash(p,0,5.34-recoil,0,5.34,age,driver)
    mountedFlash(p,-.328,1.35,0,1.31,age,driver,'Coax')
  })
}

// Reuse the live model, including each faction's mantlet and barrel.
export function wreckTurret(p,w,t,near,drop){
  turret(p,w,t,near,w.model?0x42493d:0x685c49,0x3b3934,0x524d43,0x484339,
    (w.seats[0].pitch-.08)*drop)
}

export function armor(p,v,t,near,stripe,pitch,roll,ride,sample){
  const type98=v.model===1
  for(const s of sides)tracks(p,v,s,near,type98?0x637963:0xb6a178,type98?0x43554d:0x887755,pitch,roll,1,sample)
  if(!ride)return body(p,v,t,near,stripe,pitch,roll)
  p.joint(0,0,ride.heave,0,ride.pitch,ride.bank,()=>body(p,v,t,near,stripe,pitch+ride.pitch,roll-ride.bank))
}
function body(p,v,t,near,stripe,pitch,roll){
  const {box,tube}=p,type98=v.model===1
  const paint=type98?0x637963:0xb6a178,trim=type98?0x43554d:0x887755,accent=type98?0x859077:0xc7b287
  box(0,-.287,.872,2.92,5.932,.995,trim)
  p.armour(0,-.11,1.138,3.83,7.251,.932,paint)
  box(0,2.927,1.182,2.64,1.038,.42,paint,0,-.315)
  box(0,3.285,.722,2.687,.242,.535,trim,0,.56)
  box(0,-3.317,.968,2.986,.318,.907,trim)
  for(const s of sides){
    box(1.558*s,0,1.326,.966,6.78,.266,paint)
    box(1.599*s,3.226,1.117,.907,.453,.205,trim,0,-.55)
    box(1.418*s,3.245,1.479,.557,.359,.3,iron)
    box(1.418*s,3.443,1.479,.393,.058,.16,0xffebae)
    box(1.469*s,-3.446,1.265,.507,.094,.196,0xc54027)
    if(!near)continue
    // Keep the removable side plate in the sprung hull frame, clear of skirt bolts.
    box(s*2.162,-.663,1.327,.073,1.266,.527,0x33383a)
    if(v.hp>=(s>0?48:24)){
      box(s*2.212,-.66,1.327,.092,1.187,.483,paint)
      for(let j=-1;j<=1;j++)box(s*2.267,-.66+j*.294,1.327,.04,.057,.374,iron)
    }else box(s*2.218,-.23,1.064,.085,.379,.288,0x473a2f,.16,.74,.14)
    for(let j=-3;j<=3;j++){
      const y=j*.87
      box(s*2.011,y,1.165,.136,.824,.548,j%3?paint:trim,0,0,s*.109)
      box(s*2.084,y,1.356,.067,.389,.098,accent)
      box(s*2.089,y,1.046,.032,.722,.041,trim)
      const wear=(j*7+s*3+31)%5
      box(s*2.089,y+.301,1.166,.032,.021,.365,iron,0,0,s*.109)
      const crust=wear%2?0x795d41:0x5e4c3a
      box(s*2.094,y-.14+wear*.056,.939,.041,.17+wear*.069,.06+wear*.014,crust,0,.053*(wear-2))
      if(wear!==2)box(s*2.107,y+.11,.927,.048,.12+wear*.024,.057,0x93704e,0,s*.21)
      box(s*2.118,y+.276,1.224,.035,.073,.066,rim)
      box(s*2.115,y+.09-wear*.066,1.052,.015,.061+wear*.036,.021,steel,0,.09*j)
    }
    box(s*.965,3.459,.784,.243,.163,.154,dark)
    tube(s*.965,3.568,.784,.124,.124,.325,rim,0,0,half)
    // Ground-back weld across the rear plate, with chipped primer at the lugs.
    box(s*.67,-3.488,.63,1.23,.047,.032,iron)
    for(let i=0;i<5;i++)box(s*(.174+i*.21),-3.518,.638,.13,.026,.021,i%2?rim:trim)
    for(const k of [-1,1])box(s*(1.51+k*.246),-3.507,.626,.149,.04,.116,0x725338,0,0,s*k*.24)
    // Louvre faces sit outside the sloping rear plate, clear of the bumper.
    box(s*.603,-3.752,1.135,1.16,.078,.532,dark)
    for(let j=0;j<6;j++)box(s*.603,-3.803,.928+j*.081,1.08,.092,.038,j===5?steel:rim,0,.35)
    for(const k of sides)box(s*.603+k*.534,-3.83,1.14,.051,.056,.568,paint)
    box(s*.97,-3.72,.79,.24,.265,.16,iron)
    tube(s*.97,-3.879,.79,.117,.117,.32,steel,0,0,half)
    box(s*1.53,-3.46,.858,.752,.084,.61,rubber,0,-.12)
    box(s*1.53,-3.518,1.089,.74,.064,.097,trim)
    box(s*1.47,-3.519,1.293,.44,.062,.046,0xec8051)
    for(const k of sides)box(s*1.468+k*.266,-3.498,1.283,.042,.193,.265,iron)
    box(s*1.47,-3.497,1.415,.585,.186,.054,paint)
    box(.742*s,-2.825,1.605,1.13,1.17,.034,dark)
    for(const k of sides)box(s*.742+k*.43,-2.825,1.666,.041,1.193,.046,trim)
    for(let i=0;i<9;i++)box(.742*s,-3.321+.124*i,1.636,1.038,.063,.056,rim)
    for(let j=0;j<3;j++)box(s*(.73+j*.241),2.787,1.496,.204,.776,.104,j===2?trim:accent,0,-.21)
    box(1.8*s,3.228,1.488,.157,.254,.179,0xff8c34)
  }
  p.hull(0,2.537,1.504,1.067,.71,.273,trim)
  for(let i=-1;i<=1;i++)box(i*.255,2.826,1.585,.207,.135,.098,glass)
  const turn=(v.seats[0]?.yaw??v.yaw)-v.yaw
  const slope=Math.cos(turn)*pitch-Math.sin(turn)*roll
  p.joint(0,0,0,turn,0,0,()=>turret(p,v,t,near,paint,trim,accent,stripe,slope))
}
