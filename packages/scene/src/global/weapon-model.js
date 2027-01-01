import {friendly} from './factions.js'
import {handheld,magnified} from './optics.js'
import {flash} from './flash.js'
import {angle,clamp,launcherPhase,pistolCycle} from './config.js'
import {equipped} from './equipment.js'
import {feed,mechanism,opticBase} from './firearms.js'
function ease(t,start,end){
  const k=clamp((t-start)/(end-start),0,1)
  return k*k*(3-2*k)
}
// Camera-local model. The reticle and all hit tests still use the world camera.
export function weaponModel(T,camera,geometry,reduced){
  const mount=new T.Group()
  camera.add(mount)
  const parts=geometry.batch(mount,{box:144,tube:78,oval:34,hull:8,cone:6,blade:3,flame:2,glow:10,puff:12,fabric:4},true,true)
  const {box,tube,oval,hull}=parts
  const black=0x172028,gun=0x34414a,rail=0x53616a,metal=0x819097,glove=0x3a423b
  const half=Math.PI/2
  let last,yaw=0,pitch=0,lagX=0,lagY=0,run=0,previous,casings=[]
  return (a,t,zoom,third,dt,pose)=>{
    mount.visible=handheld(a)&&(!a.v||!third)&&!a.drop&&!a.down&&!(zoom>.82&&magnified(a))&&!!a.ammo[a.slot]
    if(a.down||a.dead)mount.visible=!!(pose&&pose.lower<1&&!reduced&&a.slot<3&&a.fellAt!=null)
    if(!mount.visible){last=null;return}
    if(a.slot>=3){
      last=null
      equipped(parts,mount,a,t,zoom,reduced)
      return
    }
    const side=a.slot===1,long=!a.slot&&a.role===3,heavy=!a.slot&&a.role===2
    const launcher=a.slot===2&&a.role===1,grenade=a.slot===2&&a.role===0
    const cycle=launcherPhase(a,t)??0
    const swap=ease(cycle,.065,.335)-ease(cycle,.715,.99)
    const exchange=ease(cycle,.225,.47)-ease(cycle,.495,.745)
    const seat=ease(cycle,.675,.762)-ease(cycle,.762,.84)
    const age=a.firedSlot!=null&&a.firedSlot!==a.slot?Infinity:t-(a.fired??-10)
    const kick=Math.max(0,1-(side?age/pistolCycle:age*9))*(reduced?.25:1)
    const duration=a.ammo[a.slot]?.gun?.[7]
    const phase=duration&&a.reload?clamp(1-(a.reload-t)/duration,0,1):0
    const load=ease(phase,0,.2)-ease(phase,.82,1)
    const reach=ease(phase,.035,.217)-ease(phase,.698,.895)
    const pull=ease(phase,.22,.433)-ease(phase,.488,.679)
    const rack=ease(phase,.72,.8)-ease(phase,.8,.868)
    const manual=long&&!a.team
    const action=manual&&!reduced?ease(age,.235,.43)-ease(age,.51,.73):0
    const moving=!reduced&&!a.v&&(a.input?.f||a.input?.r)
    const walk=moving?Math.sin(t*(a.input.run?13:9)):0
    if(last!==a||previous!==a.slot||dt>.3){
      lagX=lagY=run=0;casings.length=0
      yaw=a.yaw;pitch=a.pitch
    }
    last=a;previous=a.slot
    const decay=Math.exp(-dt*14)
    lagX=clamp((lagX+angle(a.yaw-yaw))*decay,-.16,.16)
    lagY=clamp((lagY+a.pitch-pitch)*decay,-.11,.11)
    yaw=a.yaw;pitch=a.pitch
    const sprint=moving&&(a.input.run||a.burst)&&!a.low&&!a.swim&&!a.prone&&!a.reload&&!cycle&&age>.18
    run+=(Number(!!sprint)-run)*(1-decay)
    const k=.43
    mount.scale.setScalar(k)
    const low=1-zoom,swing=zoom*low
    const dip=run*low*(1-load),sway=reduced?0:low*(1-load)
    const hip=-.23+.006*walk*walk+.016*kick+.064*load
    const aimed=-(side?.079:launcher?.132:.118)+.003*kick
    mount.position.set(((.162*Math.min(1,camera.aspect)+walk*.008)*low+(launcher?.068:0)*zoom+.103*dip+.053*load-.139*lagX*sway)*k,
      (hip*low+aimed*zoom-.055*swing-.049*dip-.114*lagY*sway)*k,((-.265+.035*kick)*low+(-.333+.022*kick)*zoom-.101*load)*k)
    mount.rotation.set((.035+kick*.041)*low+kick*.009*zoom+.168*load-.18*dip-.28*lagY*sway,
      .104*low+.189*load+.49*dip+.34*lagX*sway,.012*low+.108*swing-.76*load-.29*dip,'YXZ')
    if(!reduced&&a.burst){mount.rotation.x+=.71*dip;mount.rotation.z-=.33*dip}
    if(a.vault)mount.position.y-=.19*Math.min(1,a.z)
    if(pose?.lower){
      mount.position.y-=.37*pose.lower
      mount.rotation.x-=.55*pose.lower
      mount.rotation.z-=.41*pose.lower
    }
    if(swap){
      const motion=reduced?.24:1
      mount.position.x+=k*.085*swap*motion
      mount.position.y-=k*(.084*swap+.031*seat)*motion
      mount.position.z-=k*.453*swap*motion
      mount.rotation.y+=.806*swap*motion
      mount.rotation.x+=.185*swap*motion
      mount.rotation.z-=.46*swap*motion
    }
    const sleeve=friendly.cloth
    const end=side?a.role===3?.493:.317:long?.96:heavy?.89:a.role===1?(a.team?.747:.674):a.team?.765:.792
    const grip=side?.198:.371
    const well=side?.089:heavy?.205:.187
    const dx=-(phase<.46?.11:.184)*pull,dy=.048*pull,dz=-(reduced?.159:.429)*pull
    const bolt=.081*rack+.048*kick
    if(duration)feed(parts,a,pull,phase,well,dx,dy,dz)
    // Cuff and support hand. Use a wrapped thumb and four padded knuckles.
    // The support hand carries the spent tube down, then lifts and locks
    // a fresh one against the fixed optic and firing unit.
    const travel=exchange*(reduced?.22:1)
    const handX=-(cycle<.48?.24:.34)*travel,handY=-.162*travel,handZ=-1.04*travel
    parts.pose({x:dx-.024*reach+.051*rack+handX,y:dy+(well-grip)*reach-.193*rack+handY,z:dz-.079*reach+.093*rack+handZ,yaw:0})
    parts.fabric(-.177,grip-.202,-.163,.159,.154,.414,sleeve,.57,-1.842)
    tube(-.126,grip-.128,-.134,.156,.156,.067,black,.51,1.29)
    box(-.181,grip-.103,-.097,.06,.083,.035,gun,.45,.25,-.58)
    box(-.191,grip-.102,-.082,.041,.061,.009,0x38656a,.45,.25,-.58)
    tube(-.099,grip-.081,-.112,.132,.132,.097,glove,.48,1.29)
    oval(-.072,grip,-.045,.112,.19,.135,glove)
    for(let j=0;j<4;j++){
      oval(-.034,grip+.072-j*.033,-.074,.139,.044,.059,black)
      oval(-.079,grip+.069-j*.033,-.057,.054,.039,.058,glove)
    }
    oval(-.067,grip-.021,.001,.052,.137,.057,glove,-.14,-.24)
    for(let i=0;i<3;i++)box(-.12,grip-.044+i*.038,-.019,.029,.018,.049,black,0,0,.51)
    parts.pose(null)
    if(launcher){
      const paint=a.aa?0x636e6f:a.team?0x81724f:0x596644
      const empty=!a.ammo[2].left||cycle>0&&cycle<.48
      parts.pose({x:handX,y:handY,z:handZ,yaw:.145*travel})
      tube(0,.293,0,.151,.151,.924,paint,0,half)
      for(const j of [-.023,.029,.61,.722])tube(0,j,0,.174,.174,.045,black,0,half)
      for(const j of [.053,.577,.691])tube(0,j,0,.163,.163,.018,a.aa?0x79bfd3:0xe2b34c,0,half)
      tube(0,-.156,0,.169,.169,.052,rail,0,half)
      tube(0,-.186,0,.137,.137,.012,black,0,half)
      if(!empty){
        tube(0,-.195,0,.111,.111,.015,paint,0,half)
        box(0,-.205,0,.071,.009,.013,metal)
      }
      box(0,.451,.079,.047,.128,.009,empty?black:0xffdf94)
      for(const s of [-1,1])box(s*.077,.301,0,.013,.165,.026,rail)
      parts.pose(null)
      box(.036,.284,-.076,.146,.326,.044,gun)
      // The optic stays bolted to the grip as the tube is removed.
      for(const y of [.166,.304]){
        box(.095,y,.023,.04,.053,.211,gun)
        box(.014,y,.103,.196,.053,.031,rail)
        tube(-.082,y,.114,.026,.026,.011,metal)
        box(.073,y,-.037,.042,.063,.018,rail)
      }
      box(.085,.255,.049,.038,.193,.039,gun)
      box(.069,.187,-.153,.082,.105,.163,black,0,-.17)
      oval(.103,.188,-.185,.131,.197,.158,glove)
      oval(.18,.052,-.273,.173,.433,.16,sleeve,-.36,.4)
      for(let i=0;i<3;i++)oval(.047,.22,-.122-i*.039,.112,.07,.041,black)
      box(-.064,.162,.045,.026,.09,.019,swap>.25||empty?0xcf612d:0x75c589)
      box(-.084,.21+.076*seat,-.053,.032,.104,.044,metal)
      for(let i=0;i<6;i++)box(0,.42+i*.024,.074,.062,.011,.018,rail)
      box(.056,.23,.056,.037,.269,.028,black)
      box(.034,.218,.072,.045,.128,.012,0xe2dbb3)
      for(let i=0;i<5;i++)box(.034,.18+i*.014,.079,.032,.005,.004,black)
      box(-.06,.236,-.072,.09,.131,.132,paint)
      if(a.aa){
        tube(.108,.35,.016,.083,.083,.52,gun,0,half)
        tube(.108,.088,.016,.069,.069,.014,0x44949f,0,half)
        for(let i=0;i<4;i++)tube(.108,.132+i*.015,.016,.092,.092,.009,black,0,half)
      }
      box(-.068,.221,.074,.073,.258,.076,gun)
      tube(-.068,.18,.132,.086,.086,.197,black,0,half)
      for(let i=0;i<4;i++)tube(-.068,.09+i*.017,.132,.095,.095,.009,rail,0,half)
      tube(-.068,.188,.189,.049,.049,.05,gun)
      tube(-.068,.078,.132,.068,.068,.01,0x276274,0,half)
      oval(-.083,.069,.142,.027,.008,.013,0x87d3d2)
    }else{
      const shell=a.team?0x394e53:0x444e50
      hull(0,.113,-.018,.098,side?.202:.38,.111,shell)
      box(0,.144-(side?bolt:0),.016,.083,side?.269:.424,.068,gun)
      mechanism(parts,a,end,kick,rack,action,load)
      if(!side){
        tube(0,.439,0,.093,.093,.327,black,0,half)
        for(let j=0;j<11;j++){
          tube(0,.306+j*.024,0,.101,.101,.014,gun,0,half)
          box(0,.303+j*.025,.054,.064,.015,.013,rail)
        }
        if(grenade||heavy)tube(0,.444,-.061,.087,.087,.355,gun,0,half)
        if(grenade){
          const slide=.076*Math.sin(Math.PI*Math.min(1,age/.78))
          for(let j=0;j<8;j++)tube(0,.359+.026*j+slide,-.071,.116,.116,.019,black,0,half)
          for(const y of [.596,.646])tube(0,y+slide,-.071,.122,.122,.023,rail,0,half)
          box(-.078,.281,.107,.018,.03,.204,gun)
          for(let i=0;i<5;i++)box(-.078,.261,.056+i*.031,.046,.008,.006,0xecc776)
          for(const s of [-1,1])box(.059*s,.344,-.026,.018,.189,.076,rail)
        }
        tube(0,(end+.549)/2,0,.043,.043,end-.549,rail,0,half)
        tube(0,end-.024,0,.061,.061,long?.168:.084,black,0,half)
        for(let j=0;j<4;j++)tube(0,end-.054+j*.017,0,.064,.064,.008,gun,0,half)
        for(let j=0;j<12;j++)box(0,.019+j*.023,.056,.071,.014,.017,j%3?gun:rail)
        if(low>.01){
          box(0,.563,.079-.082*zoom,.027,.025,.062,black)
          for(const s of [-1,1])box(s*.021,.561,.101-.082*zoom,.009,.018,.052,gun,0,0,-s*.18)
        }
      }
      if(long){
        box(0,.198,.071,.066,.153,.054,black)
        tube(0,.222,.12,.092,.092,.301,gun,0,half)
        for(const j of [.079,.163,.258,.364])tube(0,j,.12,.111,.111,.034,black,0,half)
        tube(0,.057,.12,.082,.082,.01,0x256275,0,half)
        oval(-.012,.049,.139,.033,.008,.012,0x68adbb)
        tube(0,.196,.184,.047,.047,.054,black)
      }else if(side){
        tube(0,(.234+end)*.5,0,.039,.039,end-.234,black,0,half)
        if(a.role===3)tube(0,end-.091,0,.068,.068,.182,gun,0,half)
        tube(0,end-.01,0,.045,.045,.021,black,0,half)
      }else{
        // Open reflex frame with recessed screws and a coated front edge.
        opticBase(parts,a,load)
        hull(0,.143,.075,.105,.147,.036,black)
        for(const s of [-1,1]){
          box(s*.046,.168,.118,.014,.05,.073,gun,0,0,s*.11)
          box(s*.039,.144,.117,.004,.005,.059,0x72b1af,0,0,s*.11)
          tube(s*.036,.066,.073,.014,.014,.019,metal,0,half)
          box(s*.035,.059,.073,.008,.002,.003,black)
          box(s*.056,.144,.106,.011,.046,.064,rail,0,0,s*.11)
          tube(s*.051,.121,.111,.009,.009,.013,metal,0,half)
          box(s*.051,.113,.111,.006,.002,.002,black)
        }
        box(0,.168,.155,.093,.048,.013,gun)
        box(0,.144,.161,.091,.005,.004,metal)
        parts.pose(null)
      }
    }
    const size=side?.33:launcher?.84:heavy?.69:.58
    const height=grenade?-.071:0,muzzle=grenade?.665:launcher?.755:end
    const ejection=(a.fired??-10)+(manual?.394:.016)
    if(!reduced&&duration&&age>=0&&t>=ejection&&t-ejection<.13&&casings.at(-1)!==ejection)casings.push(ejection)
    while(casings.length&&(t-casings[0]>.43||casings.length>6))casings.shift()
    for(const start of casings){
      const u=t-start
      const x=.058+u*(1.39+.17*Math.sin(start*134)),y=.161-u*.39,z=.028+u*(1.51-7.28*u)
      parts.pose({x,y,z,yaw:u*42},u*21,u*18)
      const l=side?.026:.046
      tube(0,0,0,.013,.013,l,0xe3ae51)
      tube(0,0,-l*.47,.015,.015,.004,0xffdc83)
      tube(0,0,l*.511,.01,.01,.002,black)
      parts.pose(null)
    }
    if(!reduced&&duration&&age>=.032&&age<.54)for(let j=0;j<4;j++){
      const u=age-.032-j*.042
      if(u>0)parts.puff(.14*u*Math.sin(j+3*age),end+.086+u*.48,height+u*.34,
        .061+u*.38,(.38-.59*u)*(1-.67*zoom),.082+.54*u,0xc3c8bf)
      if(j<2&&u>0)parts.puff(.055+u*.128,.154,.042+u*.24,.028+u*.13,.18*(1-u)*(1-zoom),.062+u*.27,0xb1b7b7)
    }
    // Fade the local plume before the spent tube leaves the mount.
    const plume=launcher?.29:.67
    if((launcher||grenade)&&age>=0&&age<plume){
      for(let i=0;i<9;i++){
        const u=age/plume,d=age*(.16+i*.12),r=(launcher?.22:.143)+u*.46
        parts.puff(d*Math.sin(i*2.4),muzzle+.131+d,height+d*Math.cos(i*2.4)+u*.18,r,(1-u)*.84,r*.81,0xd7cdb6)
      }
    }
    const lip=side||launcher||grenade?0:long?.06:.018
    flash(parts,0,muzzle+lip,height,size*(reduced?.45:1-.36*zoom),age,a)
  }
}
