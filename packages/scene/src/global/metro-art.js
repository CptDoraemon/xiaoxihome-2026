import {X,floor,rooms,roofAt,baseAt,wallHeight,treadCount,treadRise} from './metro-layout.js'
import {visibility} from './metro-visibility.js'
import {teamStyle} from './factions.js'
import {spec} from './metro-data.js'
import {stationPrint,displays,service} from './metro-graphics.js'

const ink=0x172938,steel=0x466070,graphite=0x263843,ice=0xc1cdd1,paper=0xf2edce
const amber=0xffb035,teal=0x19bab8,red=0xe05c3d
const level=(x,y)=>floor(X+x,y)
function surfaces(p,tint){
  const {box}=p
  // Merge adjacent floor strips first. There are no coplanar overlaps at
  // doorways. The top face of each ramp follows the collision plane.
  const ends=[...new Set([...rooms.flatMap(r=>r.slice(2)),-94,-84,-66,-56,-52,-47,-20,-19,22,42,46])].sort((a,b)=>a-b)
  for(let i=1;i<ends.length;i++){
    const a=ends[i-1],b=ends[i],y=(a+b)/2
    p.boxGroup=Math.floor((y+202)/44)
    const row=rooms.filter(r=>r[2]<=a&&r[3]>=b).sort((u,v)=>u[0]-v[0])
    const spans=[]
    for(const [l,r] of row){
      const last=spans.at(-1)
      if(last&&l<=last[1])last[1]=Math.max(r,last[1])
      else spans.push([l,r])
    }
    for(const [l,r] of spans){
      const cuts=[l,...[-27,-25,-15,-6,6,27].filter(i=>i>l&&i<r),r]
      for(let j=1;j<cuts.length;j++){
        const x=(cuts[j]+cuts[j-1])/2,w=cuts[j]-cuts[j-1]
        const low=level(x,a),high=level(x,b),z=(low+high)/2
        const slope=Math.atan2(high-low,b-a)
        const h=roofAt(x,y),street=!h
        const paint=street?Math.abs(x)<6?0x575b61:0xa39584:y>46?0x61737e:0x758587
        box(X+x,y,z-.18/Math.cos(slope),w,Math.hypot(b-a,high-low),.36,paint,0,slope)
        if(h)box(X+x,y,h+.23,w,b-a,.45,0x364e5e)
      }
    }
  }
  // Wall below the elevated café gallery.
  box(X-15.23,-75,16.72,.37,25.9,3.55,0x955b45)
  for(const [y,z] of [[46,10],[-20,16]]){
    box(X,y,z+3.16,88,.36,6.32,steel)
    box(X,y,z+.22,87.92,.44,.28,tint(y))
  }
  // Three recessed portals connect the open street and the upper hall.
  for(const s of [1,-1]){
    const y=s>0?-43:-145
    box(X,y,24.7,50.93,1.88,7.8,0x174554)
    for(const z of [21,27.9])box(X,y,z,51.4,2.11,.34,0xd08b56)
    for(let x=-24;x<=24;x+=2)box(X+x,y,24.7,.154,2,6.4,steel)
  }
  for(const x of [-16,0,16]){
    box(X+x,-44,20.76,10,3.47,.31,graphite)
    p.streak(X+x,-45.7,20.59,9.64,.12,.14,0xffd89e)
  }
}
function architecture(p,o,tint){
  const {x,y,w,d,z,h,kind}=o,{box}=p
  p.boxGroup=Math.floor((y+202)/44)
  const exterior=y< -43&&y> -145
  if(kind==='wall'){
    const tall=wallHeight(y)
    const along=w>d,span=Math.max(w,d),segments=Math.ceil(span/4)
    // Stagger perpendicular end caps where a wall turns a corner.
    const seam=along?.048:.032
    box(x,y,(tall-seam)/2,along?w+seam:w+.014,along?d+.014:d+seam,tall+seam,exterior?0xa48671:0x71808a)
    for(let i=0;i<segments;i++){
      const k=(i+.5-segments/2)*span/segments,px=x+(along?k:0),py=y+(along?0:k)
      const run=span/segments
      const start=floor(px,along?py:py-run/2),end=floor(px,along?py:py+run/2)
      const base=(start+end)/2,slope=Math.atan2(end-start,run)
      // Distinct trim depths keep uprights clear of wall stripes.
      const beam=(width,height,size,color,trim=.08)=>box(px,py,base+height,along?width:w+trim,along?d+trim:width/Math.cos(slope),size,color,0,width>.5?slope:0)
      beam(run-.02,.46,.96,steel)
      beam(run-.02,2.31,.23,tint(py),.11)
      beam(.13,2.65,5.32,graphite,.17)
      if(exterior){
        beam(run*.72,5.5,2.24,0x334c5b)
        beam(run*.72,9.15,2.24,0x405764)
        for(const h of [5.5,9.15]){
          box(px,py,base+h,along?.106:w+.145,along?d+.145:.106,2.26,graphite)
          box(px,py,base+h+.33,along?run*.74:w+.125,along?d+.125:run*.74,.1,graphite)
        }
        beam(run*.84,4.25,.19,paper)
      }
    }
    return
  }
  const paint={screen:steel,locker:0x396074,seat:0x9b5b38,ad:ink,train:0xd4d9d1,
    column:0x9ba7a8,facade:0xaa7053,barrier:0xc6b6a2,crate:0x817458,turnstile:steel}[kind]
  box(x,y,z+h/2,w,d,h,paint||steel)
  if(kind==='train'){
    box(x,y,z+2.17,w+.047,d*.87,1.29,0x184058)
    box(x,y,z+.95,w+.055,d-.05,.44,teal)
    for(let i=-1;i<=1;i++)box(x,y+d*.24*i,z+2.17,w+.071,.073,1.34,ink)
    box(x,y,z+.23,w+.035,d-.07,.42,graphite)
    box(x,y,z+3.38,w+.084,d-.075,.12,teal)
    if(d>6)for(const s of [-1,1]){
      box(x,y+s*2.8,z+.4,w+.15,1.35,.21,ink)
      box(x,y+s*3.95,z+1.94,w+.105,.16,3.28,steel)
    }
  }else if(kind==='facade'){
    box(x,y,z+2.03,w+.1,d-.35,2.64,0x304959)
    for(const s of [-1,0,1])box(x,y+s*1.71,z+2.03,w+.14,.115,2.66,0xebe8d4)
    for(let i=-5;i<=5;i++)box(x,y+i*.53,z+3.71,2.83,.52,.18,i%2?0x9b3d32:paper,0,0,x>X?-.19:.19)
  }else if(kind==='column'||kind==='locker'||kind==='screen'){
    box(x,y,z+.45,w+.08,d+.08,.86,graphite)
    box(x,y,z+2.62,w+.11,d+.11,.47,tint(y))
    box(x,y,z+h-.19,w+.23,d+.23,.42,steel)
  }else if(kind==='ad'){
    box(x,y,z+1.19,w-.23,d+.07,1.79,steel)
    box(x,y,z+.13,w+.08,d+.07,.23,graphite)
    p.streak(x,y,z+2.095,w-.3,d+.055,.034,paper)
  }else{
    for(const k of [-1,1]){
      box(x+w*.38*k,y,z+h*.5,.13,d+.042,h+.054,graphite)
      box(x,y,z+h*(.5+.37*k),w+.04,d+.024,.085,ink)
    }
    if(kind==='turnstile')box(x,y,z+h+.04,w-.26,d-.26,.09,teal)
  }
}
// Fixed fittings stay inside existing cover, on its faces or overhead.
// Keep the gaps between cars and all platform doors open at ground level.
function furniture(p,field){
  const {box,tube,streak,shade}=p
  const brass=0xb78a4f,slate=0x263740,silver=0xaabac1,oak=0xa3643c
  for(const [u,y,z] of displays){
    const x=X+u,h=roofAt(u,y)-z
    p.boxGroup=Math.floor((y+202)/44)
    box(x,y,z,5.26,.26,1.8,ink)
    box(x,y,z-.94,5.36,.31,.09,silver)
    for(const s of [-1,1])box(x+s*1.84,y,z+h*.5,.08,.08,h,ink)
  }
  for(const [u,y] of service){
    const z=roofAt(u,y)-1.78
    p.boxGroup=Math.floor((y+202)/44)
    box(X+u,y,z,3.79,.2,1.03,graphite)
    for(const s of [-1,1])box(X+u+s*1.52,y,z+.9,.08,.08,1.78,steel)
  }
  for(const s of [-1,1])for(const y of [54,72,90]){
    p.boxGroup=6
    box(X+s*13,y,8.16,.26,5.77,1.46,ink)
    for(const j of [-1,1])box(X+s*13,y+j*2.09,9.33,.12,.12,1.34,steel)
  }
  // Near-detail sets are instanced by zone by the host's scenery batcher.
  p.detail=64
  for(const b of field.boxes){
    const {x,y,z,w,d,h,kind}=b
    if(kind==='wall'||b.breakable)continue
    p.boxGroup=30+Math.floor((y+200)/48)
    if(Math.abs(y)<18||Math.abs(y)>53&&!(x<X-15&&y<0))
      shade(x,y,z+.024,w*1.5+1.2,d*1.54+1.12,1,0)
    if(kind==='column'){
      box(x,y,z+.19,w+.27,d+.27,.35,ink)
      box(x,y,z+.58,w+.1,d+.1,.044,silver)
      for(const j of [2.31,2.94])box(x,y,z+j,w+.13,d+.13,.06,brass)
      for(const i of [-1,1])for(const j of [-1,1])box(x+i*(w/2+.019),y+j*(d/2+.019),z+3.48,.086,.086,6.08,steel)
      box(x,y,z+h-.68,w+.18,d+.18,.24,graphite)
      box(x,y,z+h-.38,w+.48,d+.48,.35,slate)
    }else if(kind==='turnstile'){
      for(const s of [-1,1]){
        box(x,y+s*1.86,z+.57,.9,.38,1.05,ink)
        box(x,y+s*2.065,z+.77,.54,.08,.34,slate)
        box(x,y+s*1.45,z+1.24,.58,.59,.14,graphite,0,-s*.23)
        streak(x,y+s*1.48,z+1.318,.39,.27,.019,0x87ffc9,0,-s*.23)
        for(const k of [-1,1])streak(x+k*.063,y+s*2.11,z+.77,.04,.026,.19,0x7cffb3,0,0,.69*k)
        box(x+s*.61,y,z+.59,.05,2.89,.8,0x466b7d)
        box(x+s*.647,y,z+.68,.025,2.83,.071,paper)
      }
    }else if(kind==='seat'&&y>40){
      for(let i=-3;i<=3;i++){
        box(x,y+i*.92,z+.817,.89,.86,.09,i===3?amber:teal)
        box(x+.46,y+i*.92,z+.77,.09,.88,.17,ice)
        box(x+.48,y+i*.92,z+.79,.11,.855,.19,0x23677a,0,0,-.09)
      }
    }else if(kind==='seat'){
      for(let i=-3;i<=3;i++)box(x,y+d*i/7,z+h,w-.04,d/8,.09,i%2?oak:0xc18b5a)
      for(const s of [-1,1])box(x+s*w*.448,y,z+h/2,.086,d+.09,h+.12,graphite)
    }else if(kind==='crate'){
      for(const j of [-1,1]){
        box(x+j*w*.36,y,z+h+.02,.085,d+.04,.052,ink)
        box(x,y+j*(d/2+.026),z+h*.63,w*.38,.03,.31,0xd8c196)
        for(let i=-2;i<=2;i++)box(x+i*.092,y+j*(d/2+.049),z+h*.645,.053,.023,.18,steel)
      }
    }else if(kind==='barrier'){
      for(const j of [-1,1]){
        box(x+j*w*.36,y,z+h*.56,w*.125,d+.11,h*.34,amber)
        box(x,y+j*(d*.5+.026),z+.17,w+.09,.13,.16,steel)
      }
    }else if(kind==='locker'){
      for(const s of [-1,1])for(let j=-2;j<=2;j++){
        box(x+s*1.035,y+j*1.9,z+1.43,.06,1.81,1.91,0x4b6c7f)
        box(x+s*1.098,y+j*1.9+.69,z+1.25,.067,.11,.33,silver)
        for(let i=0;i<4;i++)box(x+s*1.08,y+j*1.9,z+1.93+i*.086,.039,1.03,.037,slate)
      }
    }
  }
  p.boxGroup=40
  for(const y of [-10,0,10]){
    box(X,y,15.41,19.2,.53,.72,steel)
    box(X,y,15.04,19.12,.41,.054,brass)
  }
  // The ticket hall has a coffered ceiling, brass rails and tiled skirting.
  for(const s of [-1,1]){
    box(X+s*10,0,15.35,1.58,41,.77,graphite)
    for(const k of [-1,1])box(X+s*10+k*.79,0,15.09,.09,40.92,.15,brass)
    for(const y of [-10,0,10]){
      const x=X+s*21.91
      if(s<0&&y===-10)continue
      for(let j=-3;j<=3;j++)box(x,y+j*1.27,10.24,.22,1.21,.42,j%2?0x36535f:0x234754)
    }
    for(let j=0;j<12;j++)box(X+s*(3.66+j*.405),0,15.5,.125,39.8,.66,j%3?0x73564a:0x946343)
  }
  // Train interiors, door jambs, grab loops and recessed roof equipment.
  p.boxGroup=41
  for(const s of [-1,1])for(const y of [55,73,91]){
    const x=X+s*16
    box(x,y,3.07,4.26,15.44,.08,0x445866)
    box(x,y,6.42,.11,15.77,.18,graphite)
    for(const j of [-1,1]){
      box(x+j*.52,y,6.445,.36,15.67,.11,ice)
      streak(x+j*.52,y,6.381,.26,15.52,.036,0xe6ffff)
    }
    box(x,y,7.08,3.33,9,.36,steel)
    for(let k=-5;k<=5;k++)box(x,y+k*.53,7.276,2.47,.2,.067,graphite)
    for(const j of [-1,1]){
      box(x+j*1.62,y,6.61,.21,15.47,.19,ink)
      box(x+j*.77,y,6.35,.062,14.95,.062,amber)
      for(let i=-4;i<=4;i++){
        const py=y+1.55*i,u=x+j*.77
        box(u,py,6.22,.037,.051,.26,ink)
        for(const k of [-1,1])box(u+k*.066,py,6.03,.029,.04,.215,amber,0,0,k*.67)
        box(u,py,5.96,.253,.041,.032,amber)
      }
      for(const k of [-1,1]){
        for(const l of [4.04,6.014]){
          box(x+k*2.1,y+j*l,4.68,.4,.09,3.26,ink)
          box(x+k*2.1,y+j*l,4.74,.42,.114,.35,amber)
        }
        box(x+k*2.1,y+j*5,6.22,.392,1.86,.12,graphite)
        streak(x+k*2.1,y+j*5,6.219,.41,1.52,.056,0x89ffbb)
        box(x+k*2.1,y+j*7.52,4.13,.406,.079,2.01,silver)
      }
      for(const dx of [-.165,.165])box(x+j*1.17+dx,y,3.126,.069,15.7,.022,paper)
    }
  }
  // Ventilation and colour-coded cable runs follow the service routes.
  p.boxGroup=42
  for(const [u,lo,hi] of [[-36.5,-161,-4],[37,24,73],[33,-24,20],[40,-73,-31],[-14,112,145],[9,112,145]]){
    for(let y=lo;y<hi;y+=4){
      const d=Math.min(hi-y,4),cy=y+d/2,z=level(u,cy)
      const pitch=Math.atan2(level(u,y+d)-level(u,y),d)
      for(const s of [-1,1]){
        box(X+u+s*1.78,cy,z+.021,.105,d/Math.cos(pitch),.03,amber,0,pitch)
        box(X+u+s*2.34,cy,z+.016,.62,d/Math.cos(pitch),.026,graphite,0,pitch)
        box(X+u+s*2.3,cy,z+4.13,.106,.09,1.66,ink)
      }
      for(const [dx,h,color] of [[-2.3,3.28,steel],[-2.3,3.64,0xd58942],[2.3,3.5,0x426a78]]){
        const a=level(u,y),b=level(u,y+d)
        box(X+u+dx,cy,(a+b)/2+h,.23,Math.hypot(d,b-a),.23,color,0,Math.atan2(b-a,d))
        box(X+u+dx,cy,z+h,.31,.16,.32,ink)
      }
    }
  }
  // Trim the open street with cornices, glazed windows and café light boxes.
  p.boxGroup=43
  for(const y of [-87,-62]){
    const wire=x=>20.11+.006*x*x
    for(let i=-12;i<=12;i++){
      const z=wire(i)
      box(X+i,y,z,1.023,.036,.036,ink,0,0,.012*i)
      box(X+i,y,z-.106,.034,.035,.212,graphite)
      box(X+i,y,z-.2,.116,.116,.09,ink)
      streak(X+i,y,z-.31,.15,.15,.141,i%3?0xffd084:0xfff4d7)
    }
  }
  for(const s of [-1,1]){
    for(const y of [-135,-121,-107,-94,-80,-66,-52]){
      const x=X+s*24.67
      for(let j=0;j<4;j++){
        box(x,y,23.82+j*3.1,.52,13.91,.22,0xd1ad88)
        for(let i=-2;i<=2;i++){
          box(x,y+i*2.6,25+j*3.1,.205,.087,2.07,0x273442)
          box(x,y+i*2.6,25.37+j*3.1,.25,1.92,.107,0x273442)
        }
      }
      box(x,y,36.73,.93,13.93,.62,0x734639)
      for(const k of [-1,1])box(x,y+k*6.66,29.53,.7,.56,14.28,0xb58867)
    }
    for(const y of [-85,-73,-61]){
      const x=X+15*s
      box(x,y,20.23,1.24,6.38,.22,0xe4ba84)
      box(x,y,18.55,3.05,5.74,.084,brass)
      for(const k of [-1,1]){
        box(x,y+k*2.12,20.42,.74,1.52,.29,graphite)
        for(let i=-2;i<=2;i++){
          const a=Math.sin(i*4+y)*.16
          box(x+a,y+k*2.12+i*.31,20.74+a,.51,.44,.46+a,i%2?0x527346:0x759446,i*.38,.09,-.13)
        }
        box(x,y+k*2.76,16.76,.93,.142,3.58,0x934933)
        streak(x-s*.44,y+k*2.44,17.58,.053,.33,.41,0xffcc79)
        box(x-s*.45,y+k*2.44,17.82,.14,.49,.09,ink)
      }
    }
    for(const y of [-87,-62,-116]){
      const x=X+s*13
      shade(x,y,15.028,2.4,2.4,1,0)
      tube(x,y,15.34,.31,.38,.68,slate)
      tube(x,y,20.61,.17,.17,.19,brass)
      streak(x-s*1.51,y,20.87,.75,.54,.055,0xffe8ac)
    }
  }
  p.detail=0;p.boxGroup=0
}
function build(p,field,lights,viewer){
  // The station lines have fixed wayfinding colours. Headquarters use the
  // same ownership and viewer palette as their deployment markers.
  const tint=y=>{
    const owner=baseAt({y})
    if(owner!=null)return teamStyle(owner,viewer).paint
    return y>36?teal:y< -38?0xe98445:amber
  }
  surfaces(p,tint)
  for(const b of field.boxes)if(!b.breakable)architecture(p,b,tint)
  furniture(p,field)
  const {box,tube}=p
  p.detail=92
  for(const b of lights){
    p.boxGroup=20+Math.floor(b.y/42)
    box(b.x,b.y,b.z+.13,1.26,3.38,.154,steel)
  }
  // Station floor joints, edge warnings, ceiling baffles and luminous rails.
  for(let j=-98;j<=98;j++){
    const y=j*2,street=y< -44&&y> -145
    p.boxGroup=20+Math.floor(y/42)
    if(street){
      if(j%3===0)box(X,y,15.024,.16,3,.027,0xedcf92)
      for(const s of [-1,1])box(X+5.55*s,y,15.026,.106,1.996,.043,0xf5d690)
      if(y===-100||y===-56)for(let i=-5;i<=5;i++)if(i)box(X+i,y,15.045,.5,3.62,.036,paper)
    }
    for(const [l,r,a,b] of rooms){
      if(y<=a||y>=b||street&&l<27&&r> -26)continue
      const x=(l+r)/2,z=level(x,y),length=r-l,cap=roofAt(x,y)
      if(!cap)continue
      if(j%3===0)box(X+x,y,cap-.14,length,.27,.25,graphite)
      if(Math.abs(y)<19||Math.abs(y)>49)box(X+x,y,z+.009,length,.024,.014,0x495b63)
    }
  }
  for(const [y,len,width,z] of [[0,40,42,9],[73,49,24,3],[173,50,42,3],[-173,50,42,15]]){
    p.boxGroup=20+Math.floor(y/42)
    for(let x=-width/2;x<=width/2;x+=3)box(X+x,y,z+.016,.024,len-.04,.019,0x516069)
    for(const s of [-1,1]){
      box(X+s*3,y,z+.026,.15,len,.029,tint(y))
      box(X+s*3.22,y,z+.025,.055,len,.027,paper)
    }
  }
  for(const [,,x,y,z,side] of signs){
    p.boxGroup=20+Math.floor(y/42)
    const py=y+(side?1:-1)*.075
    box(X+x,py,z,5.81,.14,1.18,ink)
    const top=roofAt(x,y)||20.72
    if(top>z)for(const s of [-1,1])box(X+x+s*2.02,py,(z+top)/2,.08,.08,top-z,steel)
  }
  for(const s of [-1,1]){
    p.boxGroup=21
    for(const k of [-1,1])box(X+16*s+k*.8,71,3.05,.12,54,.09,ink)
    box(X+s*12,71,3.035,.43,54,.04,amber)
    for(let i=0;i<24;i++)box(X+s*11.26,46+i*2.18,3.027,.72,.22,.03,paper)
    for(const y of [55,73,91]){
      box(X+s*16,y,6.81,4.66,16.1,.32,ice)
      box(X+s*16,y,6.53,1.84,15.7,.079,0xffffdb)
      for(const j of [-1,1])tube(X+s*16,y+j*4.4,4.74,.09,.09,3.43,amber)
      for(const j of [-1,1]){
        const x=X+s*16
        box(x,y+7.86*j,6.25,4.64,.25,.63,ink)
        box(x,y+7.86*j,3.12,4.64,.25,.18,steel)
        for(const k of [-1,1]){
          p.streak(x+k*1.7,y+7.99*j,6.25,.48,.04,.22,j<0?0xff6438:paper)
          box(x+k*2.1,y+5*j,6.4,.46,2.18,.27,teal)
          box(x+k*2.1,y+5*j,3.055,.46,2.18,.08,amber)
        }
      }
    }
    // Office blocks, glazed storefronts and roofline.
    p.boxGroup=18
    // Recess the shell behind the street wall at x = ±25.
    box(X+26.7*s,-93.5,26,3,96.89,22,0x936350)
    for(const y of [-135,-121,-107,-94,-80,-66,-52]){
      for(let j=0;j<4;j++)for(let k=-2;k<=2;k++)
        box(X+24.86*s,y+k*2.6,25+j*3.1,.3,1.82,2.02,(j+k)%3?0x315268:0xe7b976)
    }
    for(const y of [-87,-62,-116]){
      const x=X+s*13
      tube(x,y,18.12,.143,.143,6.22,ink)
      box(x-s*.83,y,21.11,1.82,.17,.16,graphite)
      box(x-s*1.51,y,21.01,.86,.66,.22,paper)
    }
  }
  for(const [l,r,a,b] of spec.ramps){
    const x=(l+r)/2,span=b-a
    p.boxGroup=20+Math.floor(a/42)
    // Match each landing to the colour of the destination on the sign.
    for(const dir of [-1,1]){
      const edge=dir===1?a:b,paint=a>0?(dir>0?teal:amber):(dir>0?amber:0xe98445)
      const z=level(x,edge)+.052
      for(const side of [-1,1]){
        box(X+x+side*1.28,edge-dir*1.78,z,.145,3.56,.022,paint)
        for(const gap of [.94,1.74,2.54])
          box(X+x+side*.3,edge-dir*gap,z,.78,.202,.021,paint,side*dir*.61)
      }
    }
    const steps=treadCount,depth=span/steps
    for(let i=0;i<steps;i++){
      const y=a+(i+.5)*depth,z=level(x,y)
      // Treads cover the high edge of the sloped collision plane.
      box(X+x,y,z+treadRise-.101,r-l-.54,depth,.202,i%2?0x485966:0x566774)
      box(X+x,y+depth*.5-.046,z+treadRise+.01,r-l-.57,.082,.022,i%10?0x9eafb2:amber)
      for(const s of [-1,1])box(X+x+s*((r-l)/2-.51),y-.046,z+treadRise+.011,.104,depth-.092,.022,tint(y))
    }
    for(const k of [l+.22,r-.22]){
      const pitch=Math.atan2(-6,span)
      for(const [height,w,color] of [[.5,.25,steel],[1.07,.35,ink],[.96,.31,amber],[.18,.28,graphite]])
        box(X+k,(a+b)/2,level(x,(a+b)/2)+height,w,Math.hypot(span,6),height===.5?.88:.095,color,0,pitch)
      for(let i=0;i<=8;i++){
        const y=a+span*i/8,z=level(x,y)
        box(X+k,y,z+.54,.27,.115,1.05,ink)
        p.streak(X+k,y,z+.77,.291,.28,.073,0xffe598,0,pitch)
        if(i%2===1){
          const mount=X+k+Math.sign(k-x)*.15
          box(mount,y,z+3.93,.17,.35,1.98,ink)
          p.streak(mount,y,z+3.93,.187,.28,1.81,0xceeeff)
        }
      }
    }
  }
  p.detail=0;p.boxGroup=0
}

// Platform signboards share a generated atlas. They belong to this map's
// scene and release all GPU resources on leaving the map.
export const signs=[
    ['A','Café Street',0,-43,18.94,0],['B','Ticket Hall',0,-45,19.42,1],
    ['B','West Entry',-16,-45,19.42,1],['B','East Entry',16,-45,19.42,1],
    ...[-16,0,16].map(x=>['A','Street Exit',x,-17,13.6,0]),
    ...[-20,-7,7].map(x=>['C','Platforms',x,17,13.6,1]),
    ['B','Ticket Hall',-7,47,8,0],['B','Ticket Hall',7,47,8,0],
    ['B','West Stairs',-20,47,8,0],['C','Northbound',0,92,8,1],['C','Platform',0,92.2,8,0],
    ['C','Platform',8,144,8,0],['A','Café Street',8,-145,20,1],
    ['B','West Alley',-36,-146,19,1],['A','East Service',34,67,7.3,1],
    ['C','East Service',35,-67,19.2,0],['B','Ticket Hall',0,110,8,0],
    ['A','Café Street',-3,-166,18.4,1],['C','Platform',-3,166,6.5,0]
]
// A single transparent batch projects soft pools below the ceiling lights.
// Static vertices follow the floor on both grades. Emergency power changes
// two uniforms without recompiling materials or creating point lights.
function lightPools(T,group,lights){
  const xyz=[],uv=[],lamps=[],bands=[]
  for(const lamp of lights){
    const {x,y}=lamp
    const start=level(x-X,y-3),end=level(x-X,y+3)
    if(Math.abs(start+end-2*level(x-X,y))>.06)continue
    const row=Math.floor(y/12)
    if(bands.at(-1)?.row!==row)bands.push({row,box:new T.Box3(),first:lamps.length})
    const bounds=bands.at(-1).box
    bounds.expandByPoint(new T.Vector3(x-3.6,start+.048,-y+3))
    bounds.expandByPoint(new T.Vector3(x+3.6,end+.048,-y-3))
    lamps.push(lamp)
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
      xyz.push(x+u*3.6,(start+end+v*(end-start))*.5+.048,-y-3*v)
      uv.push(u,v)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const index=new T.BufferAttribute(new Uint16Array(lamps.length*6),1)
  geometry.setIndex(index)
  const material=new T.ShaderMaterial({
    uniforms:{tint:{value:new T.Color()},strength:{value:0}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 coord;
      void main(){
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 coord;
      uniform vec3 tint;
      uniform float strength;
      void main(){
        float d=dot(coord,coord);
        float broad=1.-smoothstep(0.,1.,d);
        float sheen=1.-smoothstep(0.,.21,abs(coord.x));
        float lamp=(1.-smoothstep(.28,.75,abs(coord.y)))*sheen;
        gl_FragColor=vec4(tint,strength*(broad*.70+lamp*.36));
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Metro floor lighting'
  group.add(mesh)
  let revision
  return {update(dark,version,frustum){
    if(version!==revision){
      revision=version
      let n=0
      for(let k=0;k<bands.length;k++){
        const band=bands[k],end=bands[k+1]?.first??lamps.length
        band.start=n
        for(let i=band.first;i<end;i++)if(!lamps[i].gone&&!lamps[i].off)
          for(let j=0;j<6;j++)index.array[n++]=6*i+j
        band.end=n
      }
      index.needsUpdate=true
    }
    // Keep one draw and the same index buffer on turns. Skip the prefix
    // and suffix of rows outside the camera volume.
    let start,end
    for(const band of bands)if(frustum.intersectsBox(band.box)){
      start??=band.start;end=band.end
    }
    mesh.visible=start!=null&&end>start
    if(mesh.visible)geometry.setDrawRange(start,end-start)
    material.uniforms.tint.value.setHex(dark?0xff7135:0xcceeff)
    material.uniforms.strength.value=dark?.079:.108
  },dispose(){geometry.dispose();material.dispose()}}
}
function station(T,scene,ambient,sun,reduced,field,lights){
  const group=new T.Group()
  scene.add(group)
  // Keep the light count constant. Share a single short-range bounce between
  // visible muzzles instead of changing the lighting shader for each shot.
  const bounce=new T.PointLight(0xffb160,0,5.8,2)
  bounce.name='Metro muzzle light'
  group.add(bounce)
  scene.fog.color.setHex(0x91a8b3)
  scene.fog.density=.0102
  const print=stationPrint(T,group,field,signs,typeof document!=='undefined'&&document.createElement('canvas'))
  const pools=lightPools(T,group,lights)
  const view=visibility(T,field,scene),fine=new WeakSet()
  const viewer={x:0,y:0,z:0}
  let cy,distance,forward
  view.viewer=viewer
  return {culling:view,hidden(a,z){
    const r=a.down||a.dead?2.5:1.65
    return view.blocked(a.x,a.y,z+1,r,r,1.23)
  },detailed(a,z){
    // Screen-space detail with hysteresis. Aiming and high-resolution
    // displays automatically bring back the small kit and weapon parts.
    const depth=(viewer.x-a.x)*forward[8]+(viewer.z-z-1)*forward[9]+(a.y-cy)*forward[10]
    if(depth<distance)fine.add(a)
    else if(depth>distance*1.15)fine.delete(a)
    return fine.has(a)
  },flash(muzzles,time){
    bounce.intensity=0
    if(reduced?.matches)return
    let best=0
    for(const [a,tip] of muzzles){
      const dx=tip.x-viewer.x,dy=tip.y-cy,d2=dx*dx+dy*dy
      if(d2>28*28||time-a.fired>=.083)continue
      const k=Math.max(0,1-(time-a.fired)/.083)**2,score=k/(1+d2*.09)
      if(score<=best||field.clip(viewer,tip,viewer.z,tip.z)<1)continue
      best=score
      bounce.position.set(tip.x,tip.z,-tip.y)
      bounce.intensity=13*k
    }
  },update(camera,frustum,quality,height){
    cy=-camera.position.z
    viewer.x=camera.position.x;viewer.y=cy;viewer.z=camera.position.y
    view.update(camera,frustum)
    forward=camera.matrixWorld.elements
    view.focal=.5*height*camera.projectionMatrix.elements[5]
    distance=1.8*view.focal/(quality==='High'?32:quality==='Performance'?78:54)
    view.economy=quality==='Performance'
    const outside=camera.position.z>45&&camera.position.z<145&&Math.abs(camera.position.x-X)<26
    const dark=(field.dark||field.outageAt(viewer.x,cy))&&!outside
    print?.update(field.dark)
    pools.update(field.dark,field.lightRevision,frustum)
    ambient.intensity=dark?1.04:outside?1.85:2.34
    ambient.color.setHex(dark?0xffac77:outside?0xfff6e1:0xd9f4ff)
    sun.intensity=dark?.44:outside?2.45:1.1
    scene.fog.density=outside?.008:.011
  },dispose(){scene.remove(group);print?.dispose();pools.dispose()}}
}
function draw(p,m,camera,view,field,lights,reduced){
  for(const b of lights)if(Math.abs(camera.position.z+b.y)<65){
    if(b.off&&!field.dark){
      const z=level(b.x-X,b.y)+.075
      if(view.visible(b.x,b.y,z,1.3))p.glow(b.x,b.y,z,.45,1.62,.09,0xff7927)
    }
    if(!view.visible(b.x,b.y,b.z,1.86))continue
    if(!field.dark&&!b.off&&!b.gone)p.streak(b.x,b.y,b.z,.98,3.23,.074,0xdffaff)
    if(b.off&&!field.dark)p.streak(b.x,b.y,b.z-.02,.14,1.76,.054,0xff802f)
    if(b.gone){
      for(const s of [-1,1])p.box(b.x+.24*s,b.y+.81*s,b.z-.14,.04,.83,.044,ink,0,.39*s)
    }
  }
  for(const [u,y,z] of displays){
    if(Math.abs(camera.position.z+y)>60||!view.visible(X+u,y,z,2.9))continue
    const emergency=field.dark||field.outageAt(X+u,y)
    const phase=reduced?.matches?1:.5+.5*Math.cos(3*m.t+y)
    const amberPulse=0xff5022+(Math.round(86*phase)<<8)
    for(const s of [-1,1]){
      p.streak(X+u,y+s*.16,z-.844,4.97,.035,.038,emergency?amberPulse:teal)
      if(!emergency)p.streak(X+u-2.41+4.82*phase,y+s*.166,z-.844,.19,.038,.045,paper)
    }
  }
  for(const o of field.boxes){
    if(!o.breakable)continue
    const {x,y,z,h,d,w,kind}=o
    if(!view.visible(x,y,z+h*.5,Math.max(w,d,h)*.9+1))continue
    if(o.gone){
      if(kind==='ad'||kind==='crate'||kind==='glass'){
        if(kind==='ad')p.box(x,y,z+.048,w,d,.095,graphite)
        for(let i=0;i<8;i++)p.box(x+w*.47*Math.sin(i*17),y+(d+.5)*.48*Math.cos(i*7),
          z+(kind==='ad'?.12:.042),.18+i*.042,.14,.036,kind==='crate'?0x866342:i%2?ice:steel,i*7)
      }
      if(kind==='booth'){
        p.box(x,y,z+.038,w,d,.076,graphite)
        for(let i=0;i<12;i++)p.box(x+Math.sin(4*i)*2,y+Math.cos(i)*2,z+.13,.83,.23,.09,i%4?steel:amber,i)
      }
      continue
    }
    if(kind==='ad'||kind==='crate'){
      architecture(p,o)
      if(kind==='crate')for(const s of [-1,1]){
        p.box(x+s*w*.36,y,z+h+.02,.085,d+.04,.052,ink)
        p.box(x,y+s*(d/2+.026),z+h*.63,w*.38,.03,.31,0xd8c196)
      }
    }else if(kind==='glass'){
      p.box(x,y,z+h/2,w,d,h,0x31728a)
      // Reflect the street lights across each pane without using a second camera.
      const along=w>d
      for(let i=-1;i<=1;i++){
        const k=i*1.23
        p.box(x+(along?k*.6:0),y+(along?0:k),z+h*.51,along?.124:w+.017,along?d+.017:.15,h*.72,
          i===0?0x548d9b:0x47859a,0,along?0:.23,along?-.23:0)
      }
      for(const t of [.07,.54,.57,.94])p.box(x,y,z+t*h,w+.037,d+.037,.076,t===.54?paper:steel)
      for(const s of [-1,0,1])p.box(x+s*(w-.19)/2,y+s*(d-.19)/2,z+h/2,.3,.3,h+.05,ink)
    }else if(kind==='booth'){
      p.shade(x,y,z+.024,9.3,9.3,1,0)
      p.box(x,y,z+.69,w,d,1.38,steel)
      p.box(x,y,z+.21,w+.08,d+.08,.39,ink)
      p.box(x,y,z+1.03,w+.04,d+.04,.079,amber)
      p.box(x,y,z+2.29,w-.14,d-.14,1.8,0x264963)
      p.box(x,y,z+1.41,w+.4,d+.4,.11,0xd3a071)
      p.streak(x,y,z+3.18,w+.15,d+.15,.07,0xffe3a7)
      for(const t of [-1,0,1]){
        p.box(x+t*2.42,y,z+2.29,.12,d,1.79,ink)
        p.box(x,y+t*2.42,z+2.29,w,.12,1.79,ink)
      }
      p.box(x,y,z+3.44,w+.52,d+.52,.46,amber)
      p.box(x,y,z+3.69,w+.57,d+.57,.07,graphite)
      for(const s of [-1,1]){
        p.box(x,y+s*2.439,z+2.86,4.8,.024,.075,ice)
        p.box(x+s*2.439,y,z+2.86,.024,4.8,.075,ice)
        for(const [dx,dy] of [[0,s],[s,0]]){
          const u=x+dx*2.49-dy*1.23,v=y+dy*2.49+dx*1.23
          p.box(u,v,z+1.77,dx?.19:.91,dy?.19:.91,.51,ink)
          p.streak(u+dx*.102,v+dy*.102,z+1.78,dx?.02:.73,dy?.02:.73,.31,0x4ec2bd)
          p.box(u+dx*.109,v+dy*.109,z+1.85,dx?.035:.42,dy?.035:.42,.037,0xe9fff7)
          p.box(u,v,z+1.22,dx?.1:.59,dy?.1:.59,.114,ink)
        }
      }
      for(const s of [-1,1])for(const t of [-1,1])p.box(x+s*2.32,y+t*2.32,z+2.2,.21,.21,2,graphite)
    }else{
      p.box(x,y,z+h/2,w,d,h,kind==='wood'?0xb7804a:graphite)
      for(let i=-2;i<=2;i++)p.box(x+i*.68,y,z+1.65,.3,d+.1,2.2,field.armed?red:amber,0,0,.33)
    }
  }
  for(const f of m.flags){
    if(!view.visible(f.x,f.y,f.floor+2.5,Math.max(f.width,f.length)))continue
    const base=f.floor,color=teamStyle(f.owner,m.team).paint
    const x=f.x+(f.id==='B'?3:0)
    p.tube(x,f.y,base+2.35,.098,.098,4.7,steel)
    p.tube(x,f.y,base+.16,.42,.6,.3,graphite)
    p.tube(x,f.y,base+.39,.19,.26,.22,steel)
    p.tube(x,f.y,base+4.69,.173,.17,.15,paper)
    for(let i=0;i<8;i++){
      const phase=i*.72
      p.box(x+.12+i*.2,f.y+.097*Math.sin(phase),base+3.97-.017*i,.226,.055,1.09,color,
        -.336*Math.cos(phase),0,-.076)
    }
    for(const s of [-1,1]){
      p.box(f.x,f.y+s*f.length/2,base+.04,f.width,.096,.044,color)
      p.box(f.x+s*f.width/2,f.y,base+.04,.096,f.length,.044,color)
    }
  }
  // Emergency strips remain visible under reduced light and never strobe.
  if(field.dark)for(let y=-188;y<=192;y+=6){
    if(Math.abs(camera.position.z+y)>58)continue
    for(const [l,r,a,b] of rooms)if(y>a&&y<b)for(const x of [l+.31,r-.31]){
      const z=level(x,y)+.49
      if(view.visible(X+x,y,z,1.5))p.glow(X+x,y,z,.21,2.6,.085,0xff6c33)
    }
  }
}
export function terrain(field,viewer){
  const lights=field.lights
  let reduced
  return {site:{x:X,y:0,w:45,l:200,height:3},field:'',bank:'0.',markings:'',
    build:p=>build(p,field,lights,viewer),
    station:(T,scene,ambient,sun,motion)=>{
      reduced=motion
      return station(T,scene,ambient,sun,motion,field,lights)
    },draw:(...args)=>draw(...args,field,lights,reduced)}
}
