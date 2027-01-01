import {airport,runway,carrier} from './wake-data.js'
import {deckHeight} from './wake-data.js'

const sides=[-1,1],navy=0x273b49,rubber=0x17232b,iron=0x53636b,cream=0xf5f0d9,
  yellow=0xfab830,red=0xd54832,silver=0x93a6a7

export function fuelTank(p,o){
  const {x,y,h}=o,z=o.top-h
  p.tube(x,y,z+h*.5,5.9,5.9,h,cream)
  p.tube(x,y,z+h*.562,5.95,5.95,.68,red)
  p.tube(x,y,z+h,6,6,.21,iron)
  p.tube(x,y,z+h+.19,1.29,1.29,.33,silver)
  for(const s of sides)p.tube(x+s*.39,y-3,z+h*.5,.084,.084,h+.7,iron)
  for(let j=0;j<12;j++)p.box(x,y-3.03,z+.25+j*.39,.84,.094,.079,iron)
  p.tube(x,y+3.72,z+.65,.53,.53,7.36,iron,0,0,Math.PI/2)
  p.tube(x,y+3.1,z+.65,.52,.52,1.3,iron,0,Math.PI/2)
}

export function apron(p){
  // Flush elevator, guides and tie-downs on the aft parking apron.
  const x=carrier.x-55,y=carrier.y+11
  const box=(u,v,h,...args)=>p.box(x+u,y+v,deckHeight+h,...args)
  const tube=(u,v,h,...args)=>p.tube(x+u,y+v,deckHeight+h,...args)
  box(0,0,.05,26.8,19.8,.055,navy)
  box(0,0,.086,26.37,19.39,.03,iron)
  for(const s of sides){
    box(0,s*9.16,.13,26.2,.76,.043,yellow)
    box(s*12.5,0,.13,.76,18,.043,yellow)
    for(let j=-10;j<=10;j++)box(j*1.189,s*9.16,.161,.46,.936,.036,navy,s*.58)
    for(let j=-7;j<=7;j++)box(s*12.5,j*1.17,.161,.939,.46,.036,navy,-s*.58)
  }
  p.detail=126
  for(let j=-3;j<=3;j++)for(let k=-2;k<=2;k++){
    tube(j*3.6,k*3.33,.122,.35,.35,.041,navy)
    box(j*3.6,k*3.33,.146,.27,.084,.043,silver)
  }
  // Tow tractor, low seat behind the drawbar and striped counterweight.
  const u=14,v=-2.5
  box(u,v,.52,4.27,1.86,.69,yellow)
  box(u-.94,v,1.047,2.3,1.81,.421,cream)
  box(u-.94,v,1.307,2.28,1.77,.13,yellow)
  box(u+1.89,v,1.04,.56,1.85,.532,yellow)
  box(u+.76,v,.95,.62,.74,.18,rubber)
  box(u+.43,v,1.24,.148,.749,.68,rubber,0,0,.11)
  tube(u+1.39,v,1.14,.084,.084,.53,iron,0,0,.31)
  tube(u+1.34,v,1.41,.458,.458,.075,rubber,0,0,.31)
  tube(u-1.84,v+.681,1.67,.08,.08,.74,iron)
  tube(u-1.84,v+.681,2.09,.236,.236,.245,red)
  for(const s of sides){
    for(const k of sides){
      tube(u+s*1.39,v+k*.947,.49,.918,.918,.336,rubber,0,Math.PI/2)
      tube(u+s*1.39,v+k*1.121,.49,.479,.479,.08,silver,0,Math.PI/2)
      tube(u+s*2.164,v+k*.66,.652,.224,.224,.106,cream,0,0,Math.PI/2)
    }
    for(let i=0;i<6;i++)box(u-1.743+.252*i,v+s*.92,1.074,.115,.079,.284,iron)
    box(u-3.26,v+s*.364,.419,2.41,.11,.142,iron,s*.273)
    box(u-2.161,v+s*.29,.539,.09,.252,.57,rubber,0,.42)
  }
  for(let i=0;i<3;i++)tube(u-1.54,v+2.56,.201+i*.299,.971,.971,.291,rubber)
  box(u-1.54,v+2.56,.95,.309,.263,.038,iron)
  p.detail=0
}

function marshal(p,x,y,yaw,coat,gesture){
  p.pose({x,y,z:deckHeight+.046,yaw})
  const {box,tube,oval}=p
  box(0,0,.882,.391,.28,.271,navy)
  tube(0,0,1.183,.56,.388,.594,coat)
  box(0,0,1.156,.465,.372,.061,cream)
  oval(0,0,1.599,.272,.264,.337,0xa97652)
  oval(0,0,1.699,.346,.358,.229,coat)
  box(0,.117,1.635,.253,.093,.107,rubber)
  for(const s of sides){
    box(s*.152,0,1.622,.083,.174,.19,navy)
    box(s*.103,0,1.679,.039,.357,.088,cream)
    tube(s*.138,0,.477,.195,.23,.818,navy,0,0,s*.091)
    box(s*.185,.048,.095,.182,.317,.187,rubber)
    box(s*.16,0,1.332,.056,.371,.26,cream)
    // Rotate both batons about the shoulders with a pause at the top.
    const a=gesture===null?-.98:.55+.821*Math.sin(gesture)
    const arm=(r,d,w,c)=>tube(s*(.242+r*Math.cos(a)),.048,1.361+r*Math.sin(a),w,w,d,c,0,0,s*(a-Math.PI/2))
    arm(.246,.554,.144,coat);arm(.548,.148,.127,navy)
    if(gesture!==null)arm(.764,.331,.082,0xff612c)
  }
  p.pose(null)
}

export function flightLine(p,t,camera,vehicles){
  const {x,y}=carrier
  const near=(u,v,h,r)=>Math.hypot(camera.position.x-u,camera.position.z+v,camera.position.y-h)<r
  if(near(x-70,y+12,deckHeight,164)){
    marshal(p,x-45,y+5,Math.PI+.56,yellow,t*2)
    marshal(p,x-50,y+6,1.86,0x4a9052,null)
    marshal(p,x-32,y+4,Math.PI,red,null)
  }
  if(near(x,y+carrier.runwayY,deckHeight,198)){
    const active=vehicles.some(v=>v.type==='jet'&&v.hp&&v.speed>7&&v.z<3&&Math.abs(v.x-x)<carrier.halfLength&&Math.abs(v.y-y)<carrier.halfWidth)
    for(const s of sides){
      const phase=(t*.323+1+s*.207)%1
      const strength=active?1:Math.max(0,Math.sin(phase*6.28))*.52
      if(strength<.035)continue
      for(let j=0;j<12;j++){
        const u=(t*.64+j*.385)%1,size=.78+2.65*u
        p.puff(x-4+j*.512+u*2.86,y+carrier.runwayY+s*.33+u*.711,deckHeight+.3+u*1.33,
          size,strength*(1-u)*.83,size*1.31,0xf3faff)
      }
    }
  }
  if(near(runway.x,runway.y,8,440)){
    const light=(s,n,w,c)=>{
      const q=airport.at(48+n,100-s)
      p.glow(q.x,q.y,8.24,w,w,.45,c)
    }
    for(const s of sides){
      for(let i=-10;i<=10;i++)light(i*15,s*12.29,.55,0x81ddff)
      for(let j=-2;j<=2;j++)light(s*159,j*3,.59,s===1?red:0x5df692)
    }
    const scan=Math.floor(t*12)%9
    for(const s of sides)light(s*(159-scan*3),0,.9,cream)
  }
}
