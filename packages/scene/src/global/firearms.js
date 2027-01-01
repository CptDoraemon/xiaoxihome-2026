// Local coordinates of the view model only. Do not use these to set weapon
// range, rate of fire or shot timing.
const ink=0x141d24,steel=0x65757b,plate=0x394851,brass=0xd5a456,
  half=Math.PI/2,sides=[-1,1]

export function feed(p,a,s,well){
  const {pull,fresh,dx:x,dy:y,dz:z}=s
  const {box,tube}=p,side=a.slot===1,belt=!side&&a.role===2
  const shell=a.team?0x4b6063:0x425057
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
    // The loose belt stays near the tray until the cover clears it.
    for(let i=0;i<7;i++){
      const u=i*.023+(s.fresh?(1-s.links)*.163:0)
      if(!s.fresh&&i>=s.links*7)break
      if(u>.153)continue
      const z=.096-u*u*4.3+.012*s.place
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
    if(fresh||!s.empty){
      tube(0,-.006,.014,.022,.022,.066,brass,0,half)
      p.cone(0,.033,.014,.021,.021,.026,0xba693e,0,half)
    }
  }
  p.pose(null)
}

export function mechanism(p,a,grip,s){
  const {box,tube}=p
  const side=a.slot===1,long=a.role===3,heavy=a.role===2,smg=a.role===1
  const {bolt,trigger,cover,lift}=s
  const accent=a.team?0x4cc3c5:0xffb34b
  box(0,grip,-.121,.07,.096,.172,ink,0,-.223)
  box(0,grip+.077-.012*trigger,-.064,.017,.019,.051,steel,0,-.36+trigger*.42)
  box(0,grip+.119,-.057,.027,.013,.086,ink,0,.18)
  box(0,grip+.077,-.096,.034,.094,.014,ink)
  if(side){
    box(-.044,.118,-.018-.006*s.release,.014,.06,.015,steel,0,-.22*s.release)
    box(-.049,.081,-.019,.008,.021,.008,accent)
    // The chamber stays over the frame while the slide opens above it.
    box(0,.106,.046,.038,.055,.009,ink)
    box(.018,.115-bolt,.049,.009,.034,.009,steel)
    if(bolt>.006&&!s.empty)tube(.008,.105-.36*bolt,.049,.012,.012,.028,brass,0,half)
    return
  }
  box(-.063+.009*s.release,grip+.015,-.024,.018,.046,.011,ink,0,-.35)
  box(-.061,grip+.031,-.01,.006,.019,.006,accent)
  const port=heavy&&!a.team?.077:.057
  box(-port,.152,.011,.009,.168,.035,ink)
  box(-port-.006,.156-bolt,.012,.011,.079,.027,steel)
  for(let j=0;j<4;j++)box(-port-.014,.129-bolt+j*.016,.012,.01,.006,.022,plate)
  // Keep the extractor on the moving face. Let the bolt uncover the
  // next round only after a loaded magazine has reached the well.
  box(-port-.012,.189-bolt,.019,.008,.016,.008,0xa4aca8)
  if(bolt>.009&&(!s.empty||s.fresh&&s.pull<.08)&&s.cover<.1){
    const feed=.205-.27*Math.min(.08,bolt)
    tube(-port-.004,feed,.008,.014,.014,.039,brass,0,half)
    tube(-port-.004,feed-.018,.008,.017,.017,.003,0xf2cb7e,0,half)
  }
  if(long){
    if(!a.team){
      const angle=.95*lift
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
      p.pose({x:0,y:.287,z:.048,yaw:0},-cover*.89)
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
    box(-.068,.371-bolt,.043+.043*lift,.071,.027,.028,steel,0,0,-lift*.56)
  }else if(!a.team){
    box(-.065,.165-bolt,.019,.044,.027,.019,steel)
    box(-.049,.282,-.024,.027,.043,.06,plate)
  }
}
