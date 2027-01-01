import {casting,gunFinish,rubber,polymer,metal,polished,glass} from './armory.js'
import {launcherBody,launchTube} from './launchers.js'

const ink=0x131c22,dark=0x202b34,graphite=0x34434f,steel=0x647582,
  teal=0x3c5757,moss=0x626b47,sage=0x808467,sides=[-1,1]

// One source of local attachment positions for the moving parts and shell.
// Index follows the weapon table. The underbarrel sight uses its host rifle.
const wells=[.213,-.032,.219,-.036,.205,-.058,.19,-.035,.089,.089]
const grips=[.053,.134,.055,.139,.053,.143,.053,.139,.097,.097]
const ends=[.792,.765,.674,.747,.89,.89,.96,.96,.317,.317]
const patterns=Array.from({length:12},(_,key)=>{
  const suppressed=key>=10,id=suppressed?key-2:key
  return {id,well:wells[id],grip:grips[id],end:suppressed?.493:ends[id],suppressed}
})
export function fittings(a){
  return patterns[(a.slot===1?a.role===3?10:8:2*a.role)+a.team]
}

function sideLabel(p,i,x,y,z,length=136,h=17){
  const a=y+length/2,b=y-length/2
  p.stamp(i,[[x,a,z],[x,b,z],[x,b,z+h],[x,a,z+h]])
}
function spine(p,start,count,z=54){
  p.block(0,start+(count-1)*11,z-6,61,count*22,13,ink,metal,2)
  for(let j=0;j<count;j++){
    const y=start+22*j
    p.profile([[y-7,76,z-2,z+9,3],[y+7,76,z-2,z+9,3]],j%4?graphite:0x495c68,metal)
  }
}
function barrel(p,end,r=27){
  p.turn(0,0,[[455,21],[end-77,20],[end-72,r],[end-61,r],[end-59,r-3],[end-54,r-3],
    [end-52,r],[end+14,r],[end+18,r-3],[end+18,15],[end-12,14]],dark)
  for(const s of sides)for(let i=0;i<3;i++)
    p.block(s*r*.958,end-39+i*17,0,4,10,21,ink,rubber)
  p.turn(0,0,[[end-78,23],[end-75,r+1],[end-72,r+1]],steel)
}
function bipod(p,start,length){
  for(const s of sides){
    p.block(s*52,start,-43,36,61,44,graphite,metal,7)
    p.pin(s*71,start,-43,14)
    p.turn(s*57,-58,[[start,13],[start+length-35,12],[start+length-31,16],[start+length,16]],dark)
    for(let j=0;j<5;j++){
      const y=start+36+j*10
      p.turn(s*57,-58,[[y,14],[y+6,14]],steel,metal,8)
    }
    p.block(s*57,start+length,-63,40,30,38,ink,rubber,6)
  }
}
function handle(p,start,end,color){
  // Clear gap and two swept supports below the optic.
  for(const s of sides){
    p.profile([[start,20,26,41],[start+16,20,21,64],[start+44,20,23,64]],color,polymer,s*34)
    p.profile([[end-45,18,19,67],[end-19,18,17,64],[end,18,11,26]],color,polymer,s*34)
    p.pin(s*44,start+29,40,7)
  }
  p.block(0,(start+end)*.5,61,93,end-start-21,18,color,polymer,4)
  p.block(0,(start+end)*.5,70,59,end-start-30,4,steel)
}
function bullpup(p,id,color){
  const w=id===3?103:117
  p.profile([[-205,w-8,-97,4],[-142,w,-89,24],[32,w,-79,22],
    [101,103,-53,24],[235,91,-36,20],[304,89,-40,19]],color)
  p.block(0,-204,-43,w,25,117,ink,rubber,5)
  p.block(0,-62,22,w+3,252,19,dark,polymer,4)
  p.block(0,well(id),-65,99,122,39,dark,polymer,6)
  for(const s of sides){
    p.block(s*w*.49,-52,-19,7,172,28,ink,metal,1.4)
    p.pin(s*w/2,-157,-34,10)
    p.pin(s*54,71,-18)
    p.block(s*48,230,-15,9,73,10,dark)
  }
  sideLabel(p,id,-w*.5-2,-46,-59,144,18)
  if(id===1||id===3)sideLabel(p,id===1?11:15,-w*.5-2,-46,-74,96,12)
  if(id!==7)handle(p,8,id===3?301:339,color)
}
const well=id=>Math.round(wells[id]*1000)
function m4(p){
  p.turn(0,-6,[[-220,34],[-50,34],[-46,42],[-31,42],[-28,37],[18,37]],dark)
  p.profile([[-241,103,-131,24],[-204,111,-118,31],[-134,103,-71,31],[-84,91,-42,26]],graphite)
  p.block(0,-237,-57,109,22,164,ink,rubber,4)
  p.block(0,-115,-58,39,92,21,ink,polymer,3)
  p.block(0,125,-15,108,301,114,graphite,metal,14)
  p.turn(0,16,[[-23,38],[266,40],[286,46],[306,46]],0x43515d)
  p.block(0,well(0),-65,99,122,36,dark,metal,5)
  p.block(0,-20,34,148,27,19,dark,metal,4)
  for(const s of sides){
    p.block(s*58,-22,36,28,33,14,steel,metal,3)
    p.pin(s*54,1,-26,11)
    p.pin(s*54,244,-42,9)
    p.block(s*51,174,5,16,165,32,ink,metal,3)
  }
  sideLabel(p,0,-55,153,-35)
  sideLabel(p,11,-55,192,-60,91,12)
  sideLabel(p,10,-55,57,-57,78,11)
  p.turn(0,0,[[272,47],[304,54],[316,54],[331,49],[570,46],[588,42]],ink)
  for(let j=0;j<4;j++)p.turn(0,0,[[281+j*9,55],[286+j*9,55]],graphite,metal,12)
  spine(p,5,26,56)
  for(const s of sides){
    for(let i=0;i<8;i++){
      const y=340+31*i
      p.block(s*46,y,0,25,22,50,graphite,metal,4)
      p.block(s*59,y,5,3,13,19,ink,rubber)
      p.block(s*35,y,34,17,21,13,0x4a5862)
    }
    p.profile([[570,13,5,20],[599,14,5,84],[615,14,5,84],[639,14,5,20]],dark,metal,s*17)
  }
  p.block(0,606,86,8,12,31,steel)
  barrel(p,792,31)
}
function qbz(p){
  bullpup(p,1,teal)
  p.profile([[255,92,-40,14],[317,110,-73,25],[480,106,-55,33],[557,81,-30,27]],0x294348)
  p.turn(0,0,[[521,41],[539,48],[550,48],[563,27],[600,24]],dark)
  for(const s of sides)for(let j=0;j<6;j++){
    p.block(s*48,327+32*j,17,13,21,18,ink,rubber,2)
    p.block(s*54,325+32*j,-24,9,10,38,teal,polymer,1)
  }
  p.block(0,296,-93,45,33,103,teal,polymer,6)
  p.block(0,235,-139,36,155,18,teal,polymer,3)
  p.block(0,570,47,32,33,79,graphite,metal,4)
  barrel(p,765,26)
}
function mp5(p){
  p.turn(0,7,[[-77,41],[-59,46],[-38,46],[-32,42],[317,42],[324,33]],graphite)
  p.block(0,126,-37,94,307,80,dark,polymer,10)
  p.block(0,well(2),-69,81,96,47,graphite,metal,5)
  for(const s of sides){
    p.block(s*46,-46,-4,16,271,16,steel,metal,2)
    p.pin(s*49,-26,-35,10)
    p.pin(s*48,168,-51)
  }
  p.block(0,-191,-44,93,31,133,ink,rubber,6)
  sideLabel(p,2,-48,87,-55,113)
  p.turn(0,24,[[236,22],[531,22],[558,25]],steel)
  p.turn(0,-11,[[281,48],[317,63],[475,56],[515,48],[526,40]],dark,polymer,18)
  for(let i=0;i<4;i++)p.turn(0,-11,[[304+i*12,63],[309+i*12,63]],ink,rubber)
  p.block(0,555,39,34,27,75,graphite,metal,5)
  p.turn(0,72,[[539,27],[562,27],[562,19],[539,19],[539,27]],ink,metal,16,true)
  p.block(0,551,61,5,12,32,steel)
  p.block(0,-22,46,80,59,24,graphite,metal,4)
  for(let i=0;i<12;i++){
    const a=Math.PI*i/6
    p.block(31*Math.cos(a),-23+31*Math.sin(a),66,12,11,21,steel)
  }
  p.block(0,-23,62,58,55,20,ink)
  spine(p,52,8)
  barrel(p,674,24)
}
function qcw(p){
  bullpup(p,3,0x495659)
  p.profile([[261,90,-31,22],[309,112,-73,29],[404,110,-67,30],[488,82,-34,25]],dark)
  for(let i=0;i<7;i++)p.block(0,315+19*i,-17,112-i*2,8,85,0x39494c,polymer,1.5)
  p.block(0,303,-83,52,37,95,dark,rubber,7)
  p.turn(0,0,[[455,38],[468,46],[504,46],[517,40],[728,40],[747,35],[747,13],[719,12]],graphite)
  for(let i=0;i<6;i++)p.turn(0,0,[[491+8*i,44],[495+8*i,44]],ink)
  p.turn(0,0,[[687,41],[716,41]],dark,rubber)
}
function support(p,id){
  if(id===4){
    p.profile([[-228,94,-146,12],[-181,112,-105,24],[-28,87,-49,18]],moss)
    p.block(0,-224,-67,106,34,165,ink,rubber,7)
    p.block(0,132,-36,146,372,139,0x485443,metal,11)
    for(const s of sides){
      p.block(s*73,134,-45,9,334,20,graphite,metal,2)
      for(let i=0;i<4;i++)p.pin(s*74,8+80*i,-12,9)
    }
    sideLabel(p,4,-74,132,-75)
    p.turn(0,12,[[284,44],[522,41],[584,34]],graphite)
    p.block(0,412,-41,131,222,79,moss,polymer,11)
    for(let i=0;i<7;i++)p.block(0,332+i*27,-41,138,12,77,0x474f34,polymer,2)
    for(const y of [312,518])p.block(-52,y,45,18,24,100,steel,metal,3)
    p.turn(-52,91,[[294,16],[306,23],[517,23],[535,16]],ink,rubber)
    for(let i=0;i<9;i++)p.turn(-52,91,[[332+18*i,24],[339+18*i,24]],graphite,polymer,10)
  }else{
    bullpup(p,5,0x596042)
    p.profile([[252,102,-55,16],[383,119,-61,32],[570,98,-46,27],[614,76,-32,15]],moss)
    for(let i=0;i<9;i++){
      p.block(0,326+i*29,26,70,16,16,ink,rubber,3)
      for(const s of sides)p.block(s*55,326+i*29,-10,13,14,53,0x3b4635,polymer,2)
    }
    p.block(0,612,34,52,39,115,graphite,metal,6)
  }
  p.turn(0,-38,[[438,26],[708,21],[729,27],[757,27]],dark)
  bipod(p,id===4?539:586,id===4?290:227)
  barrel(p,890,34)
}
function marksman(p,id){
  if(id===6){
    p.profile([[-249,122,-128,11],[-166,130,-96,24],[-71,98,-85,32],
      [5,88,-106,13],[71,92,-71,7],[161,106,-89,-9],[299,112,-83,-8],
      [517,96,-59,2],[609,78,-37,2]],sage)
    p.block(0,-241,-62,124,25,154,ink,rubber,5)
    p.block(0,-117,24,107,143,32,moss,rubber,6)
    p.turn(0,14,[[-28,36],[231,35],[245,41],[315,41],[345,28],[597,24]],graphite)
    p.turn(0,14,[[209,38],[262,38]],steel,polished)
    sideLabel(p,6,-57,218,-52)
    sideLabel(p,14,-57,218,-68,106,13)
    for(const s of sides)for(let i=0;i<3;i++)p.pin(s*55,175+i*56,-25)
    p.block(0,well(6),-72,92,128,41,moss,metal,6)
  }else{
    bullpup(p,id,0x455a55)
    p.profile([[252,103,-54,29],[341,117,-54,34],[568,83,-34,23]],dark)
    for(let j=0;j<8;j++){
      p.block(0,313+32*j,9,113-3*j,21,21,ink,rubber,4)
      p.block(0,312+32*j,32,65,16,14,graphite,metal,2)
    }
    p.block(0,128,46,64,294,34,graphite,metal,5)
    bipod(p,509,304)
  }
  p.turn(0,0,[[466,31],[696,26],[888,23],[928,31],[1015,31],[1020,25],[1020,15],[994,14]],dark)
  for(let j=0;j<5;j++)p.turn(0,0,[[924+16*j,33],[932+16*j,33]],graphite)
  spine(p,42,13,60)
  // Faceted ocular bell, focus ring and coated, recessed rear element.
  p.turn(0,120,[[39,55],[45,62],[97,62],[121,46],[296,46],[354,71],[425,71],[432,65]],dark,metal,24)
  p.turn(0,120,[[20,55],[26,64],[52,64]],ink,rubber,24)
  p.turn(0,120,[[17,47],[19,53],[28,53]],graphite,metal,24)
  p.turn(0,120,[[15,41],[17,45]],0x13556a,glass,24)
  if(id===7){
    p.turn(0,120,[[-1,63],[7,65],[33,64],[33,49],[-1,49],[-1,63]],0x30433e,rubber,24,true)
    p.turn(0,120,[[8,66],[13,66],[13,63],[8,63],[8,66]],steel,metal,24,true)
  }else p.turn(0,120,[[53,63],[58,63]],0xcca85f,metal,24)
  for(const y of [83,121,263,306])p.turn(0,120,[[y-5,55],[y+6,55]],steel)
  for(let j=0;j<20;j++){
    const a=j*Math.PI/10
    p.block(62*Math.cos(a),69,120+62*Math.sin(a),9,29,9,graphite,rubber)
  }
  p.block(0,198,179,59,65,42,ink,metal,6)
  for(let j=0;j<9;j++){
    const y=172+6*j
    p.block(-31,y,182,6,3,26,j%3?graphite:steel)
    p.block(31,y,182,6,3,26,j%3?graphite:steel)
  }
  for(const y of [128,260]){
    p.block(0,y,86,131,32,39,graphite,metal,5)
    p.pin(-66,y,84,9)
  }
  p.stamp(13,[[-26,181,201],[26,181,201],[26,208,201],[-26,208,201]])
}
function sidearm(p,id,suppressed){
  const open=id===8
  p.profile([[16,78,-47,11],[44,91,-53,9],[122,86,-38,7],[222,71,-29,7],[271,67,-19,8]],open?graphite:teal,open?metal:polymer)
  p.block(0,97,-116,74,88,144,ink,rubber,8)
  for(const s of sides){
    for(let j=0;j<8;j++)p.block(s*37,91,-59-14*j,6,64,6,graphite,rubber)
    p.pin(s*43,61,-29,8)
  }
  sideLabel(p,id,-44,115,-25,92,13)
  p.turn(0,27,[[79,20],[127,23],[141,19],[302,19],[316,22],[317,12],[287,11]],open?steel:graphite,polished,18)
  p.turn(0,-3,[[164,13],[276,13]],ink)
  if(suppressed){
    p.turn(0,27,[[291,25],[309,37],[473,37],[493,32],[493,11],[474,10]],dark)
    for(let j=0;j<5;j++)p.turn(0,27,[[308+9*j,39],[312+9*j,39]],graphite)
    p.turn(0,27,[[432,38],[466,38]],ink,rubber)
  }
  if(open){
    p.block(0,9,31,21,31,35,steel,metal,4)
    p.turn(0,48,[[-11,11],[9,11]],dark)
  }else for(let j=0;j<3;j++)p.block(0,216+22*j,-27,60,11,12,graphite)
}
function slide(p,id){
  const open=id===8,color=open?0x485762:0x27383e
  p.block(0,52,31,89,69,54,color,metal,8)
  p.block(0,264,31,82,35,54,color,metal,8)
  if(!open){
    p.block(0,208,31,84,98,55,color,metal,7)
    p.block(0,128,48,54,79,12,steel,polished,2)
  }
  for(const s of sides){
    p.block(s*33,166,open?19:25,20,183,open?33:43,color,metal,4)
    for(let j=0;j<(open?7:9);j++)p.block(s*45,32+j*7,29,4,4,33,ink)
    p.block(s*27,44,65,16,25,20,ink,metal,3)
    p.block(s*27,31,66,7,2,7,0xd9ffa5,polymer)
    if(open)p.block(s*46,53,28,10,39,14,graphite,metal,2)
    else for(let j=0;j<5;j++)p.block(s*42,204+j*8,28,4,4,31,steel)
  }
  p.block(0,258,66,11,22,17,ink,metal,2)
  p.block(0,246,69,6,3,7,0xff9654,polymer)
  p.block(0,16,31,46,7,31,ink,metal,1)
  for(let j=0;j<4;j++)p.block(0,12,21+6*j,35,3,2,steel)
}

function reflex(p,id){
  const compact=id===2||id===3,hood=id===4||id===5
  const housing=[graphite,teal,0x37424b,0x486264,0x515941,moss][id]
  const accent=id%2?0x67c8bf:0xe9ad59
  const outline=compact?Array.from({length:20},(_,i)=>{
    const angle=(i+.5)*Math.PI/10
    return [48*Math.cos(angle),45*Math.sin(angle)]
  }):hood?[[-53,-43],[53,-43],[53,27],[37,49],[-37,49],[-53,27]]:
    [[-52,-39],[52,-39],[47,33],[38,43],[-38,43],[-47,33]]
  const rear=compact?99:125,front=compact?208:182
  p.block(0,139,73,102,159,22,ink,metal,4)
  p.block(0,118,81,93,146,19,housing,metal,4)
  p.aperture(118,outline,[[rear,.96],[rear+4,1.04],[front-5,1.04],[front,1],[front,.8],
    [rear+3,.8],[rear,.84],[rear,.96]],housing)
  p.aperture(118,outline,[[rear-1,.93],[rear-1,.83],[rear+4,.795],[rear+6,.81],[rear-1,.93]],ink,rubber)
  p.aperture(118,outline,[[front-20,.802],[front-20,.77],[front-13,.77],[front-13,.802],[front-20,.802]],0x558c90,polished)
  if(compact){
    for(const y of [112,124,185,197])p.aperture(118,outline,[[y,1.01],[y,1.10],[y+6,1.10],[y+6,1.01],[y,1.01]],ink)
    p.turn(0,162,[[134,8],[174,8]],steel)
  }
  for(const s of sides){
    const x=s*(hood?55:51)
    p.block(x,145,101,16,55,hood?68:50,ink,rubber,3)
    p.block(x,147,102,19,39,hood?59:39,housing,metal,3)
    p.pin(x+s*11,148,106,13)
    p.turn(x,93,[[112,7],[125,7]],steel,metal,10)
    p.block(x,111,93,9,2,3,ink)
    p.turn(s*34,78,[[39,8],[51,8]],ink)
    p.block(s*34,38,78,9,2,2,steel)
    p.block(s*28,79,91,18,33,6,dark,rubber,1)
    p.block(s*28,77,95,10,2,1,0xd2d5c2)
  }
  p.block(28,77,95,2,10,1,0xd2d5c2)
  p.block(0,44,78,49,7,15,ink,polymer,1)
  p.block(0,39,78,20,4,4,accent)
  // Recess the rear brightness buttons into the housing, with a ribbed
  // adjustment wheel and a separate steel lip on the outer shroud.
  for(const side of sides){
    p.block(32*side,89,93,23,37,5,ink,rubber,1)
    for(let j=0;j<3;j++)p.block(32*side,94+j*4,96,16,2,2,graphite)
  }
  for(let j=0;j<6;j++)p.block(-62,129+6*j,105,9,3,19,j%2?steel:graphite)
  p.block(0,rear+14,hood?169:compact?166:163,compact?23:59,11,3,steel)
  const z=id%2?74:67
  p.stamp(id,[[-38,12,z],[38,12,z],[38,40,z],[-38,40,z]])
  p.block(0,26,z-4,82,36,7,housing,metal,1)
  p.stamp(12,[[-21,84,91],[21,84,91],[21,103,91],[-21,103,91]])
}

export function receivers(T,mount,tile,window){
  const material=gunFinish(T,tile),models=new Map()
  window?.cut(material)
  let current
  function make(spec){
    const {id,suppressed}=spec
    const p=casting(T)
    if(spec.launcher)launcherBody(p,spec)
    else if(id===0)m4(p)
    else if(id===1)qbz(p)
    else if(id===2)mp5(p)
    else if(id===3)qcw(p)
    else if(id<6)support(p,id)
    else if(id<8)marksman(p,id)
    else sidearm(p,id,suppressed)
    if(id<6&&id!==4)reflex(p,id)
    const body=new T.Mesh(p.build(),material)
    body.name=spec.launcher?spec.name+' controls':'Receiver '+id
    mount.add(body)
    let top
    if(id>7||id===4){
      const moving=casting(T)
      if(spec.launcher)launchTube(moving,spec)
      else if(id===4)reflex(moving,id)
      else slide(moving,id)
      top=new T.Mesh(moving.build(),material)
      top.name=spec.launcher?spec.name+' tube':id===4?'Feed cover optic':'Slide '+id
      mount.add(top)
    }
    return {body,top,spec}
  }
  return {
    show(spec,bolt,load,offset){
      if(current?.spec!==spec){
        if(current){
          current.body.visible=false
          if(current.top)current.top.visible=false
        }
        current=models.get(spec)
        if(!current&&spec){
          current=make(spec)
          models.set(spec,current)
        }
        if(current)current.body.visible=true
      }
      if(current?.top){
        const {top}=current
        top.visible=true
        if(spec.launcher){
          top.position.set(offset.x,offset.z,-offset.y)
          top.rotation.y=-offset.yaw
        }else if(spec.id===4){
          // Pivot the optic with the existing feed cover.
          const angle=-.89*load,c=Math.cos(angle),s=Math.sin(angle)
          top.rotation.x=angle
          top.position.set(0,.048*(1-c)-.287*s,-.287*(1-c)-.048*s)
        }else top.position.z=bolt
      }
    },
    dispose(){
      material.dispose()
      for(const {body,top} of models.values()){
        body.geometry.dispose()
        top?.geometry.dispose()
      }
    }
  }
}
