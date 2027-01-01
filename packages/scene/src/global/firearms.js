import {friendly} from './factions.js'
// Local coordinates of the view model only. Do not use these to set weapon
// range, rate of fire or shot timing.
const ink=0x141d24,steel=0x65757b,plate=0x394851,brass=0xd5a456,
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
      const z=.1-u*u*4.7
      tube(-u,.01,z,.021,.021,.105,brass,0,half)
      tube(-u,-.042,z,.023,.023,.004,0x92724d,0,half)
      tube(-u,-.045,z,.009,.009,.003,0xdabe79,0,half)
      p.cone(-u,.074,z,.019,.019,.029,0xb56e40,0,half)
      box(-u,-.006,z+.002,.026,.015,.025,ink)
    }
  }else{
    const slim=a.role===1,w=side?.054:slim?.057:.078,l=side?.071:slim?.077:.108
    const curve=side||a.role===3?0:slim?a.team?.048:.287:.189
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
    if(fresh){
      tube(0,-.006,.014,.022,.022,.066,brass,0,half)
      p.cone(0,.033,.014,.021,.021,.026,0xba693e,0,half)
    }
  }
  p.pose(null)
}

export function mechanism(p,a,grip,kick,rack,cycle,load){
  const {box,tube}=p
  const side=a.slot===1,long=a.role===3,heavy=a.role===2,smg=a.role===1
  const bolt=side?.048*kick+.081*rack:long&&!a.team?.137*cycle+.092*rack:.047*kick+.07*rack
  const accent=a.team?0x4cc3c5:0xffb34b
  // Firing grip, guard, trigger and the second gloved hand.
  box(0,grip,-.121,.07,.096,.172,ink,0,-.223)
  box(0,grip+.077,-.064,.017,.019,.051,steel,0,-.36+kick*.42)
  box(0,grip+.119,-.057,.027,.013,.086,ink,0,.18)
  box(0,grip+.077,-.096,.034,.094,.014,ink)
  p.oval(.061,grip-.033,-.133,.113,.158,.162,glove)
  p.fabric(.141,grip-.142,-.212,.151,.151,.299,friendly.cloth,-.53,1.12)
  for(let i=0;i<3;i++)p.oval(.011,grip+.044,-.121-i*.031,.115,.065,.037,ink)
  p.oval(.014,grip+.08,-.073,.092,.038,.037,glove)
  if(side){
    box(-.044,.118,-.018,.014,.06,.015,steel)
    box(-.049,.081,-.019,.008,.021,.008,accent)
    return
  }
  box(-.063,grip+.015,-.024,.018,.046,.011,ink,0,-.35)
  box(-.061,grip+.031,-.01,.006,.019,.006,accent)
  box(-.05,.152,.011,.008,.168,.035,ink)
  box(-.057,.156-bolt,.012,.011,.079,.027,steel)
  for(let j=0;j<4;j++)box(-.065,.129-bolt+j*.016,.012,.01,.006,.022,plate)
  if(long){
    if(!a.team){
      const angle=.95*(cycle+rack)
      tube(.074,.106-bolt,.014,.029,.029,.121,steel,0,0,half-angle)
      p.oval(.071+.052*Math.cos(angle),.106-bolt,.014+.053*Math.sin(angle),.05,.051,.05,ink)
    }else box(.069,.102-bolt,.019,.068,.026,.024,steel)
    for(const y of [.126,.313]){
      box(0,y,.084,.117,.034,.046,plate)
      tube(0,y,.12,.123,.123,.029,ink,0,half)
    }
    tube(-.071,.225,.128,.064,.064,.057,ink,0,0,half)
    for(let i=0;i<5;i++)tube(-.09,.225,.12+i*.005,.044,.044,.003,steel)
  }else if(heavy){
    // A hinged cover and a linked belt on the box-fed model.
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
  }else if(smg&&!a.team){
    box(-.068,.371-bolt,.043,.071,.027,.028,steel)
  }else if(!a.team){
    box(-.065,.165-bolt,.019,.044,.027,.019,steel)
    box(-.049,.282,-.024,.027,.043,.06,plate)
  }
}
