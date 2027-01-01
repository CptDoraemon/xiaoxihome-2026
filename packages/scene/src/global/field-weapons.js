import {weapons} from './config.js'
import {flash} from './flash.js'

// A fixed profile per inventory entry. Held and dropped weapons share the
// same silhouette and attachment points in the existing world batches.
const black=0x182127,steel=0x687680,iron=0x354451,olive=0x56644b,teal=0x425959
const half=Math.PI/2
const profiles=new Map()
function add(name,id,end,well,color,options={}){
  const pistol=id===8||id===9,launcher=id>=10
  profiles.set(name,{name,id,end,well,color,pistol,launcher,
    grip:pistol?.395:.161,center:pistol?.46:launcher?.27:.347,...options})
}
for(const [id,[name]] of weapons.entries()){
  const end=[.917,.857,.764,.834,1.025,.98,1.093,1.048,.603,.613][id]
  const color=[iron,teal,black,olive,olive,teal,0x745845,olive,steel,iron][id]
  add(name,id,end,id>7?.395:id%2?.054:.282,color)
  if(id>7)add('Suppressed '+name,id,end+.188,.395,color,{quiet:true})
}
add('M203',0,.917,.282,iron,{gl:true})
add('35mm',1,.857,.054,teal,{gl:true})
add('SRAW',10,.88,0,olive)
add('PF-98',11,.88,0,0x877556)
add('FIM-92',12,.88,0,0x536973)
add('QW-2',13,.88,0,0x566e56)
export const fieldProfile=name=>profiles.get(name)

// Level zero retains length, stock, grip and feed. Add optics, muzzle
// devices and finally animated mechanisms only when they resolve on screen.
export function fieldWeapon(p,spec,level,motion,pull=0,actor,age){
  const {id,end,well,color,pistol,launcher,gl,quiet,grip}=spec
  const {box,tube,hull}=p
  const close=level===2,bolt=motion?.bolt||0,cover=motion?.cover||0
  if(launcher){
    const x=-.083*pull,z=-.25*pull,w=id===11?.195:id===10?.167:.143
    tube(x,.275,z,w,w,1.21,color,0,half)
    for(const d of [-.244,.84])tube(x,d,z,w+.027,w+.027,.076,black,0,half)
    box(0,.172,-.121,.084,.115,.151,black)
    if(level){
      tube(-.092,.207,.097,.09,.09,.29,iron,0,half)
      box(-.055,.196,.047,.117,.164,.057,black)
      if(id>=12)tube(.097,.389,.064,.081,.081,.539,steel,0,half)
      if(close){
        for(const y of [.037,.624])tube(x,y,z,w+.009,w+.009,.027,id>=12?0x71becd:0xe4ad4a,0,half)
        if(id%2)for(let i=0;i<3;i++)tube(x,.404+i*.047,z,w+.012,w+.012,.022,iron,0,half)
        else box(x,.475,z+w*.5,.049,.263,.017,steel)
      }
    }
    if(actor)flash(p,x,.88,z,1.52,age,actor)
    return
  }
  box(0,grip,-.099,pistol?.058:.068,.098,pistol?.13:.143,black,0,-.17)
  if(pistol){
    box(0,.465,0,.064,.225,.061,black)
    box(0,.467-bolt,.032,.061,.222,.043,color)
    tube(0,(.51+end)/2,.025,quiet?.055:.032,quiet?.055:.032,end-.51,quiet?black:steel,0,half)
    if(close){
      box(0,.382-bolt,.058,.042,.021,.018,black)
      box(0,.532-bolt,.057,.021,.014,.014,black)
      if(id===8)tube(0,.464,.046,.022,.022,.096,black,0,half)
      box(-.067*pull,grip,-.169-.158*pull,.057,.079,.04+.13*pull,steel)
    }
  }else{
    const bull=id%2,heavy=id===4||id===5,long=id===6||id===7
    const start=id===2?.581:id===6?.606:.672
    box(0,.258,0,heavy?.117:.091,.361,.116,color)
    if(close&&id===6){
      hull(0,.019,-.046,.089,.264,.152,color,0,.16)
      box(0,-.114,-.073,.094,.026,.172,black,0,.16)
    }else hull(0,.027,-.021,.091,.206,bull?.154:.112,bull?color:black)
    if(id===5)tube(-.082*pull,well,-.145-.18*pull,.22,.22,.135,black,0,0,half)
    else box(-.082*pull,well,-.137-.18*pull,heavy?.151:.063,heavy?.173:.104,
      id===6?.095:id===2?.213:.185,heavy?0x626043:iron,0,id===2?.29:.12)
    tube(0,(.398+start)/2,0,.096,.096,start-.398,color,0,half)
    tube(0,(start+end)/2,0,id===3?.074:.04,id===3?.074:.04,end-start,black,0,half)
    if(gl)tube(0,.504,-.079,.092,.092,.367,black,0,half)
    if(level){
      tube(0,end-.047,0,id===3?.081:.061,id===3?.081:.061,.098,iron,0,half)
      if(bull&&!long){
        box(0,.244,.135,.073,.267,.042,black)
        for(const y of [.127,.36])box(0,y,.083,.061,.044,.083,color)
      }else{
        box(0,.204,.056,.071,.293,.039,black)
        tube(0,.212,.097+.079*cover,.084,.084,long?.358:.127,black,0,half-.61*cover)
      }
      if(close){
        if(id===4){
          box(0,.237,.061+.108*cover,.129,.237,.035,color,0,-.89*cover)
          for(let j=0;j<4;j++)tube(-.059-j*.021,.239,.034-j*.007,.018,.018,.087,0xdcb261,0,half)
        }else if(id===6){
          tube(.076,.17-bolt,.012+.032*(motion?.lift||0),.034,.034,.117,steel,0,0,half)
          tube(0,.088,.1,.116,.116,.057,iron,0,half)
        }else if(id===2)tube(0,.557,.044,.054,.054,.04,steel,0,half)
        else if(id===0){
          box(0,.01,.014,.068,.118,.056,iron)
          box(0,.666,.038,.023,.031,.104,black)
        }
        if(long){
          for(const y of [.121,.267])box(0,y,.086,.093,.023,.107,iron)
          tube(0,.352,.097,.113,.113,.082,black,0,half)
        }
        if(id===3)for(const y of [.671,.717])tube(0,y,0,.086,.086,.016,iron,0,half)
        if(heavy||long)for(const s of [-1,1])box(s*.059,.563,-.069,.021,.239,.025,black,0,.06)
        box(heavy?-.055:-.05,.206-bolt,.014,.017,.078,.027,steel)
        for(let i=0;i<3;i++)box(0,.445+i*.044,.042,.089,.021,.019,iron)
      }
    }
  }
  if(actor)flash(p,0,gl?.698:end,gl?-.079:pistol?.025:0,pistol?.48:.86,age,actor)
}

// Keep handheld gear readable without replicating the camera model per Bot.
export function fieldTool(p,kind,level,style){
  const {box,tube}=p
  if(kind==='knife'){
    box(0,.52,0,.029,.338,.047,steel)
    if(level)box(0,.387,0,.041,.109,.06,black)
  }else if(kind==='defib')for(const k of [-1,1]){
    box(k*.139,.474,-.075,.138,.078,.149,0xcabf95)
    if(level){
      box(k*.139,.518,-.075,.127,.017,.14,steel)
      box(k*.139,.452,.006,.076,.042,.019,k<0?0xd13f2d:0x217ea8)
    }
  }else if(kind==='binocular')for(const k of [-1,1])tube(k*.069,.36,.035,.106,.106,.225,black,0,half)
  else if(kind==='frag'||kind==='smoke'){
    tube(0,.322,-.045,.119,.119,kind==='smoke'?.198:.149,kind==='smoke'?steel:olive)
    if(level)box(0,.322,.061,.062,.038,.043,black)
  }else if(kind==='wrench'){
    box(0,.35,-.04,.053,.058,.245,0xc28b36)
    for(const k of [-1,1])box(k*.033,.35,.095,.036,.055,.081,steel)
  }else if(kind==='mine')tube(0,.337,-.037,.331,.331,.12,olive)
  else if(kind==='C4'||kind==='clay'){
    box(0,.338,-.054,.275,.117,.15,kind==='C4'?0xbda479:olive)
    if(level)box(0,.274,-.045,.107,.027,.077,black)
  }else{
    box(0,.339,-.067,.314,.224,.172,style.vest)
    if(level){
      if(kind==='med')for(const w of [.035,.114])box(0,.458,-.056,w,.014,.149-w,0xe3debd)
      for(const k of [-1,1])box(k*.112,.339,-.058,.036,.237,.184,black)
    }
  }
}
