import {friendly} from './factions.js'
// Local coordinates of the view model only. Do not use these to set weapon
// range, rate of fire or shot timing.
const ink=0x141d24,steel=0x65757b,plate=0x394851,brass=0xd5a456,edge=0x93a2a3,
  glove=0x3a423b,half=Math.PI/2,sides=[-1,1]

export function feed(p,a,pull,phase,well,x,y,z){
  const {box,tube}=p,side=a.slot===1,belt=!side&&a.role===2
  const shell=a.team?0x4b6063:0x425057
  const fresh=phase>.46
  const length=side?.147:belt?.166:a.role===3?.12:.211
  p.pose({x,y:y+well,z:z-.046,yaw:pull*.24},pull*.118,.208*pull)
  if(belt&&a.team){
    tube(0,0,-.091,.211,.211,.131,ink,0,half)
    for(const s of sides)tube(0,.064*s,-.091,.218,.218,.019,shell,0,half)
    tube(0,-.081,-.091,.118,.118,.022,plate,0,half)
    tube(0,-.096,-.091,.053,.053,.015,steel,0,half)
    for(let j=0;j<8;j++){
      const u=j*Math.PI/4
      box(.083*Math.sin(u),-.076,-.091+.083*Math.cos(u),.012,.014,.04,steel,0,0,-u)
    }
  }else if(belt){
    box(-.035,0,-.088,.195,.203,.17,0x6d7148)
    box(-.035,0,-.026,.207,.214,.031,0x464e34)
    for(const s of sides)box(-.035+s*.063,0,-.096,.027,.211,.16,0x343e2d)
    box(-.035,-.104,-.09,.083,.01,.039,0xc0b794)
    // Leave the feed tray empty between the old and new pack.
    if(phase<.31||fresh)for(let i=0;i<7;i++){
      const u=i*.023
      tube(-u,.01,.1-u*u*4.7,.021,.021,.105,brass,0,half)
      box(-u,-.006,.102-u*u*4.7,.026,.015,.025,ink)
    }
  }else{
    const w=side?.054:.078,l=side?.071:.108,curve=side||a.role===3?0:a.role===1?.103:.189
    for(let i=0;i<3;i++){
      const u=(i+.5)/3
      const dy=curve*length*u*u
      box(0,dy,-length*u,w,l,length*.363,shell,0,-curve*2*u)
      for(const k of sides)box(-w*.5,dy+k*l*.231,-length*u,.007,.013,length*.369,steel,0,-curve*2*u)
      box(0,dy-l*.5,-length*u,w*.53,.005,length*.361,ink,0,-curve*2*u)
    }
    box(0,curve*length,-length,w+.009,l+.012,.018,ink,0,-2*curve)
  }
  if(pull>.1){
    box(0,0,.002,.064,.083,.018,ink)
    if(fresh)tube(0,0,.014,.022,.022,.083,brass,0,half)
  }
  p.pose(null)
}

export function mechanism(p,a,end,kick,rack,cycle,load){
  const {box,tube,hull}=p
  const side=a.slot===1,long=a.role===3,heavy=a.role===2,smg=a.role===1
  const chassis=a.team?0x485a5b:long?0x6b7155:heavy?0x464c3e:0x36454e
  const bolt=side?.048*kick+.081*rack:long&&!a.team?.137*cycle+.092*rack:.047*kick+.07*rack
  const accent=a.team?0x4cc3c5:0xffb34b
  // Firing grip, guard, trigger and the second gloved hand.
  const grip=side?.097:.053
  box(0,grip,-.121,.07,.096,.172,ink,0,-.223)
  box(0,grip+.077,-.064,.017,.019,.051,steel,0,-.36+kick*.42)
  box(0,grip+.119,-.057,.027,.013,.086,ink,0,.18)
  box(0,grip+.077,-.096,.034,.094,.014,ink)
  p.oval(.061,grip-.033,-.133,.113,.158,.162,glove)
  p.fabric(.141,grip-.142,-.212,.151,.151,.299,friendly.cloth,-.53,1.12)
  for(let i=0;i<3;i++)p.oval(.011,grip+.044,-.121-i*.031,.115,.065,.037,ink)
  p.oval(.014,grip+.08,-.073,.092,.038,.037,glove)
  if(side){
    // The sights and extractor ride on the slide.
    p.pose({x:0,y:-bolt,z:0,yaw:0})
    hull(0,.149,.034,.088,.263,.049,chassis)
    for(const s of sides){
      for(let j=0;j<7;j++)box(s*.043,.045+j*.009,.024,.005,.005,.049,ink,0,-.24)
      box(s*.027,.048,.067,.013,.028,.021,ink)
      box(s*.027,.032,.068,.007,.004,.007,0xccf4b7)
    }
    box(0,.177,.057,.055,.075,.011,steel)
    box(0,.174,.064,.034,.041,.003,ink)
    box(0,.242,.067,.011,.023,.019,ink)
    box(0,.23,.071,.006,.005,.008,accent)
    box(0,.015,.022,.051,.014,.038,ink)
    p.pose(null)
    box(-.044,.118,-.018,.014,.06,.015,steel)
    box(-.049,.081,-.019,.008,.021,.008,accent)
    return
  }
  // Machined sides, a recessed selector and clamping screws.
  for(const k of sides){
    box(k*.049,.139,-.027,.011,.28,.041,chassis)
    box(k*.05,.057,.035,.013,.156,.015,steel)
    for(const y of [.011,.094,.235]){
      tube(.056*k,y,-.023,.019,.019,.01,ink,0,0,half)
      tube(.062*k,y,-.023,.01,.01,.005,edge,0,0,half)
    }
  }
  box(-.063,.068,-.024,.018,.046,.011,ink,0,-.35)
  box(-.061,.084,-.01,.006,.019,.006,accent)
  box(-.05,.152,.011,.008,.168,.035,ink)
  box(-.057,.156-bolt,.012,.011,.079,.027,steel)
  for(let j=0;j<4;j++)box(-.065,.129-bolt+j*.016,.012,.01,.006,.022,plate)
  if(long){
    hull(0,.303,-.045,.109,.563,.079,chassis)
    box(-.058,.127-bolt,.013,.023,.083,.021,steel)
    const angle=.95*(cycle+rack)
    tube(.074,.106-bolt,.014,.029,.029,.121,steel,0,0,half-angle)
    p.oval(.071+.052*Math.cos(angle),.106-bolt,.014+.053*Math.sin(angle),.05,.051,.05,ink)
    for(const y of [.126,.313]){
      box(0,y,.084,.117,.034,.046,plate)
      tube(0,y,.12,.123,.123,.029,ink,0,half)
    }
    tube(-.071,.225,.128,.064,.064,.057,ink,0,0,half)
    for(let i=0;i<5;i++)tube(-.09,.225,.12+i*.005,.044,.044,.003,steel)
  }else if(heavy){
    // A hinged cover and a linked belt on the box-fed model.
    hull(0,.137,-.029,.148,.381,.125,chassis)
    if(!a.team){
      p.pose({x:0,y:.287,z:.048,yaw:0},-load*.89)
      box(0,-.151,0,.138,.305,.033,plate)
      for(let j=0;j<4;j++)box(0,-.265+j*.039,.02,.115,.022,.015,steel)
      box(0,-.156,-.019,.099,.242,.009,ink)
      box(0,-.115,-.029,.039,.174,.017,steel)
      box(0,-.212,-.029,.104,.034,.017,plate)
      tube(0,0,0,.043,.043,.167,steel,0,0,half)
      for(const k of sides){
        box(k*.063,-.172,-.021,.009,.24,.017,steel)
        tube(k*.036,-.071,-.029,.025,.025,.019,plate)
      }
      p.pose(null)
    }
    for(const k of sides){
      tube(.063*k,.684,-.049,.021,.021,.331,steel,0,half-.123)
      box(.063*k,.531,-.072,.038,.061,.028,ink)
    }
  }else if(smg){
    tube(0,.419,.012,.096,.096,.256,plate,0,half)
    for(let j=0;j<7;j++)box(-.046,.334+.027*j,.014,.017,.016,.046,ink)
    if(a.team)tube(0,end-.094,0,.08,.08,.187,plate,0,half)
    else box(-.068,.371-bolt,.043,.071,.027,.028,steel)
  }else{
    for(let j=0;j<6;j++){
      box(-.05,.327+.038*j,.006,.017,.026,.051,chassis)
      box(-.059,.327+.038*j,.011,.008,.016,.019,ink)
    }
    if(a.team){
      hull(0,.045,-.016,.122,.237,.109,chassis)
      box(-.061,.037,.018,.008,.155,.024,ink)
      box(0,.283,.064,.076,.087,.046,plate)
    }else{
      box(-.065,.165-bolt,.019,.044,.027,.019,steel)
      box(-.049,.282,-.024,.027,.043,.06,plate)
    }
  }
}

// The reflex sight rides the feed cover as it opens. Rotate the whole
// optic around its hinge without moving the barrel or firing origin.
export function opticBase(p,a,load){
  if(!a.team&&a.role===2&&load){
    const angle=-.89*load,c=Math.cos(angle),s=Math.sin(angle)
    p.pose({x:0,y:.287*(1-c)+.048*s,z:.048*(1-c)-.287*s,yaw:0},angle)
  }
  p.box(0,.092,.079,.078,.078,.021,plate)
  for(let j=0;j<4;j++)p.box(0,.082-j*.01,.092,.057,.005,.006,steel)
  p.box(0,.053,.079,.026,.008,.007,a.team?0x4cc3c5:0xffb34b)
}
