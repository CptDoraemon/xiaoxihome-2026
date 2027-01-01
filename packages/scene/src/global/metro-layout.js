import {spec} from './metro-data.js'
import {clamp} from './config.js'
import {registerStationFloor} from './elevation.js'

export const X=spec.origin
export const point=([x,y])=>({x:X+x,y})
export const axis=s=>(150-s)*4/3
const ease=(x,n)=>clamp(x/n,0,1)
export function floor(x,y){
  const l=x-X
  if(l< -15&&l>=-25&&y< -56&&y> -94)return 15+3.6*ease(Math.min(-56-y,94+y),10)
  if(y>0)return 9-6*ease(y-22,l< -15?24:20)
  return 9+6*ease(-y-(Math.abs(l)<6?20:19),Math.abs(l)<6?27:33)
}
registerStationFloor(floor)
// The collision ramp is smooth. Anchor visual decals to the horizontal
// tread above the hit instead of cutting through its leading edge.
export const treadCount=40,treadRise=3/treadCount+.012
export function treadAt(x,y){
  for(const [l,r,a,b] of spec.ramps){
    if(x-X<l+.27||x-X>=r-.27||y<a||y>=b)continue
    const depth=(b-a)/treadCount
    return floor(x,a+(Math.floor((y-a)/depth)+.5)*depth)+treadRise
  }
}
export function inside(a,p){
  if(Math.abs(a.x-p.x)>p.width/2||Math.abs(a.y-p.y)>p.length/2)return false
  const z=floor(a.x,a.y)+a.z-p.floor
  return z>=0&&z<p.height
}
export const baseAt=a=>a.y>spec.front?1:a.y< -spec.front?0:null
function validateGeometry(data){
  if(!Number.isFinite(data.origin))throw Error('Metro map · invalid origin')
  for(const key of ['rooms','ramps']){
    const rows=data[key]
    if(!Array.isArray(rows)||!rows.length)throw Error('Metro map · invalid '+key)
    for(const [i,row] of rows.entries()){
      if(!Array.isArray(row)||row.length!==4||!row.every(Number.isFinite)||row[0]>=row[1]||row[2]>=row[3]||
        row[0]<-data.halfWidth||row[1]>data.halfWidth||row[2]<-data.halfLength||row[3]>data.halfLength)
        throw Error('Metro map · invalid '+key+'.'+i)
    }
  }
}
validateGeometry(spec)
export const rooms=spec.rooms
const obstacles=[]
function wall(x,y,w,d,h,kind='wall',z=floor(X+x,y)){
  obstacles.push({x:X+x,y,w,d,z,h,kind})
}
// Subdivide the union perimeter only at true changes in coverage. This
// keeps both the ray tests and the mesh free of walls across junctions.
const area=(x,y)=>rooms.some(([l,r,s,n])=>x>=l&&x<r&&y>=s&&y<n)
for(const vertical of [true,false]){
  const count=vertical?spec.halfLength:spec.halfWidth
  for(const k of new Set(rooms.flatMap(r=>vertical?r.slice(0,2):r.slice(2)))){
    let start,sign=0
    for(let j=-count;j<=count;j++){
      const edge=j===count?0:vertical?
        area(k-.1,j+.5)-area(k+.1,j+.5):area(j+.5,k-.1)-area(j+.5,k+.1)
      if(edge===sign)continue
      if(sign){
        const mid=(start+j)/2,line=k+.25*sign
        wall(vertical?line:mid,vertical?mid:line,vertical?.5:j-start,vertical?j-start:.5,28,'wall',.1)
      }
      start=j;sign=edge
    }
  }
}
// Both headquarters have screened spawn bays and two exit lanes.
for(const s of [-1,1]){
  wall(-1,s*165,15,1.2,5,'screen')
  wall(-16,s*155,9,1,4,'screen')
  wall(15,s*155,9,1,4,'screen')
  for(const x of [-17,17])wall(x,s*180,2,10,3,'locker')
  for(const x of [-14,9])for(const y of [116,129,141]){
    const side=y===129?-1:1
    wall(x+side*(x<0?2:4),s*y,1.6,4.6,2.45,'crate')
  }
  wall(-2,s*104,6,1.6,3.6,'screen')
  for(const x of [-12,12])wall(x,s*101,2.3,2,1.36,'crate')
}
// Walk-through train cars with breaks between carriages.
for(const x of [-16,16])for(const y of [55,73,91]){
  for(const side of [-1,1]){
    wall(x+side*2.1,y,.28,8,3.65,'train')
    for(const j of [-1,1])wall(x+side*2.1,y+j*7,.28,1.9,3.65,'train')
  }
  wall(x+1.3,y,1.04,6.7,.82,'seat')
}
for(const x of [-6,6])for(const y of [62,80,95])wall(x,y,1.25,1.25,6.8,'column')
for(const [x,y] of [[0,51],[-2,68],[2,88],[-22,86],[22,57],[0,-54],[-7,-60],[6,-84],[-7,-87],[0,-95]]){
  wall(x,y,4,1.24,2.18,'ad')
}
for(const x of [-20,-7,7]){
  wall(x-1.8,32,1.1,2.1,1.25,'barrier')
  wall(x+1.7,37,.85,1.55,1.06,'barrier')
}
wall(18,21,6.1,1.2,7,'breach')
for(const x of [-16,16])wall(x,-42,2.6,1.2,1.35,'barrier')
for(const s of [-1,1]){
  for(const y of [-15,-5,5,15])wall(s*10,y,1.2,1.2,6.9,'column')
  wall(s*5,0,1.2,4,1.16,'turnstile')
  wall(s*16,s*9,3.6,1,2.45,'ad')
  wall(s*4,s*11,3.1,1.4,1.27,'crate')
  wall(s*7,-47,3.8,2.4,1.9,'crate')
  for(const y of [-85,-73,-61]){
    wall(s*15,y,.68,6,5.4,'facade',15)
    wall(s*22,y,2.5,1.35,1.2,'seat')
  }
  wall(s*9,-70,2,3,1.38,'crate')
}
wall(-15,-79,.6,6,3.9,'facade',15)
wall(-15,-67,.6,6,3.9,'facade',15)
wall(15,-79,.24,5,3.3,'glass')
wall(-1,-76,3,1.6,1.25,'seat')
wall(-1,0,5,5,3.68,'booth')
wall(-19,11,4,.3,3,'wood')
wall(9,-13,3,.25,2.7,'glass')
for(let i=0;i<10;i++)wall(-36.5+(i%2?2:-2),-18-i*14,2.4,3,2.6,'crate')
for(const [x,y] of [[35,57],[39,38],[31,-5],[41,-43],[38,-60]])wall(x,y,1.6,2.5,2.65,'crate')
// Cross-lane baffles and waist-high cover break up straight firing lines.
for(const [x,y,w] of [[10,49,6],[-10,50,6],[0,82,4],[10,-59,5],[-10,-82,4],[11,9,3],[-11,-9,3]]){
  wall(x,y,w,1.1,1.1,'barrier')
}
// Closed roof bands. The gap in the middle band is open to the street.
// The same extents drive the mesh, light placement and projectile tests.
export const ceilings=[[-45,45,46,200,10],[-45,45,-20,46,16],[-45,45,-43,-20,22],
  [-45,-27,-145,-43,22],[27,45,-145,-43,22],[-45,45,-200,-145,22]]
export const roofAt=(x,y)=>ceilings.find(([l,r,s,n])=>x>=l&&x<r&&y>=s&&y<n)?.[4]
export const wallHeight=y=>y< -43&&y> -145?27:y>47?11:y>0?17:23
// Spatial hash shared by body collision, gunfire, bot perception and spawning.
const cell=8
const key=(x,y)=>Math.floor((x-X)/cell)+32*Math.floor(y/cell)
const destructible=new Set(['wood','glass','booth','breach','ad'])
export function layout(){
  const bins=new Map(),boxes=obstacles.map((o,i)=>({...o,i,l:o.x-o.w/2,r:o.x+o.w/2,s:o.y-o.d/2,n:o.y+o.d/2,
    top:o.z+o.h,breakable:destructible.has(o.kind)||o.kind==='crate'&&o.h<2,gone:false}))
  // The underside of each fitting is a shot target, never a navigation obstacle.
  const lights=[],rows=new Map()
  for(let y=-192;y<=192;y+=6)for(const [l,r,s,n] of rooms){
    if(y<=s||y>=n||y< -44&&y> -145&&l<27&&r> -26)continue
    const cap=roofAt((l+r)/2,y)
    if(!cap)continue
    const z=cap-.49
    if(!rows.has(z))rows.set(z,new Map())
    const level=rows.get(z)
    if(!level.has(y))level.set(y,[])
    for(let dx=l+2.6;dx<r-1.2;dx+=6){
      const b={x:X+dx,y,z,i:lights.length,kind:'light',breakable:true,gone:false,off:false}
      lights.push(b);level.get(y).push(b)
    }
  }
  for(const o of boxes)for(let i=Math.floor((o.l-X-.8)/cell);i<=Math.floor((o.r-X+.8)/cell);i++)
    for(let j=Math.floor((o.s-.8)/cell);j<=Math.floor((o.n+.8)/cell);j++){
      const k=i+32*j
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(o)
    }
  const empty=[]
  function clear(x,y,r=.5){
    if(!area(x-X,y))return false
    for(const b of bins.get(key(x,y))||empty)if(!b.gone&&x>b.l-r&&x<b.r+r&&y>b.s-r&&y<b.n+r)return false
    return true
  }
  function slide(a,r,z=floor(a.x,a.y)+a.z){
    for(const b of bins.get(key(a.x,a.y))||empty){
      if(b.gone||z>=b.top||a.x<=b.l-r||a.x>=b.r+r||a.y<=b.s-r||a.y>=b.n+r)continue
      const dx=a.x-b.x,dy=a.y-b.y
      if(b.w/2-Math.abs(dx)<b.d/2-Math.abs(dy))a.x=dx>0?b.r+r:b.l-r
      else a.y=dy>0?b.n+r:b.s-r
    }
  }
  // Grid traversal stops at the first opaque hit. Positions and heights
  // along a parabolic shot use the same normalized time as lineOfFire.
  let sequence=0
  function clip(a,b,z,end,drop=0,contact){
    const dx=b.x-a.x,dy=b.y-a.y,dz=end-z
    const ix=dx?1/dx:0,iy=dy?1/dy:0,sx=dx>0?1:-1,sy=dy>0?1:-1
    let i=Math.floor((a.x-X)/cell),j=Math.floor(a.y/cell)
    let tx=dx?(X+(i+(dx>0))*cell-a.x)*ix:Infinity
    let ty=dy?((j+(dy>0))*cell-a.y)*iy:Infinity
    const id=++sequence
    let hit=1,object
    // Fire entering from outside a headquarters stops at its rear bay.
    for(const s of [-1,1])if(a.y*s<spec.front&&b.y*s>172)hit=(s*172-a.y)/dy
    if(Math.max(z,end)>=10)for(const [l,r,s,n,h] of ceilings){
      if(Math.max(z,end)<h)continue
      if(!dx&&(a.x<X+l||a.x>X+r)||!dy&&(a.y<s||a.y>n))continue
      const lo=Math.max(0,dx?(X+(dx>0?l:r)-a.x)*ix:0,dy?((dy>0?s:n)-a.y)*iy:0)
      const hi=Math.min(hit,dx?(X+(dx>0?r:l)-a.x)*ix:hit,dy?((dy>0?n:s)-a.y)*iy:hit)
      if(lo>hi)continue
      if(z+lo*(dz-drop*lo)>=h)hit=lo
      else if(dz>0){
        const t=drop?(dz-Math.sqrt(dz*dz-4*drop*(h-z)))/(2*drop):(h-z)/dz
        if(t>=lo&&t<=hi)hit=t
      }
    }
    if(contact&&dz>0&&end>9.47)for(const [height,level] of rows){
      const rise=height-.037-z
      if(rise<=0||rise>=dz*hit)continue
      const t=2*rise/(dz+Math.sqrt(dz*dz-4*drop*rise))
      if(!(t<hit))continue
      const y=a.y+dy*t,row=Math.round(y/6)*6
      if(Math.abs(y-row)>1.615)continue
      for(const b of level.get(row)||empty)if(!b.gone&&Math.abs(a.x+dx*t-b.x)<.49){
        hit=t;object=b;break
      }
    }
    for(let step=0;step<80;step++){
      for(const o of bins.get(i+32*j)||empty){
        if(o.gone||o.test===id)continue
        o.test=id
        let low=0,high=hit
        if(dx){low=Math.max(0,((dx>0?o.l:o.r)-a.x)*ix);high=Math.min(hit,((dx>0?o.r:o.l)-a.x)*ix)}
        else if(a.x<o.l||a.x>o.r)continue
        if(dy){low=Math.max(low,((dy>0?o.s:o.n)-a.y)*iy);high=Math.min(high,((dy>0?o.n:o.s)-a.y)*iy)}
        else if(a.y<o.s||a.y>o.n)continue
        if(low>high||low>=hit)continue
        const h=z+low*(dz-drop*low)
        if(h>o.top){
          if(z+high*(dz-drop*high)>o.top)continue
          low=drop?(dz+Math.sqrt(dz*dz+4*drop*(z-o.top)))/(2*drop):(o.top-z)/dz
        }else if(h<o.z&&z+high*(dz-drop*high)<o.z)continue
        hit=low;object=o
      }
      if(Math.min(tx,ty)>=hit)break
      if(tx<ty){i+=sx;tx+=Math.abs(ix)*cell}else{j+=sy;ty+=Math.abs(iy)*cell}
    }
    if(contact&&object){contact.kind=object.kind;contact.o=object}
    return hit
  }
  return {boxes,lights,slide,clear,clip}
}

export function validate(data,field){
  const fail=key=>{throw Error('Metro map · invalid '+key)}
  if(data.version!==1)fail('version')
  for(const k of ['capture','cap','front','grace','near','sight','hold','restock','limit','halfWidth','halfLength','duration','blackout'])
    if(!(Number.isFinite(data[k])&&data[k]>0))fail(k)
  for(const size of [16,24,32]){
    if(!(data.tickets?.[size]>0))fail('tickets.'+size)
    for(const key of ['east','west','wait'])if(!Number.isInteger(data.squads?.[size]?.[key])||data.squads[size][key]<1)
      fail('squads.'+size+'.'+key)
  }
  if(![0,1,2,3].every(i=>data.bleed?.[i]>=0))fail('bleed')
  validateGeometry(data)
  if(!Array.isArray(data.flags)||data.flags.length!==3)fail('flags')
  for(const [i,f] of data.flags.entries()){
    if(f?.id!=='ABC'[i]||!f.name||![f.s,f.width,f.height,f.length].every(n=>Number.isFinite(n)&&n>0)||
      Math.abs(axis(f.s))+f.length/2>data.halfLength||f.width>2*data.halfWidth)fail('flags.'+i)
    if(!Array.isArray(f.pads)||f.pads.length<8)fail('flags.'+i+'.pads')
    for(const [j,p] of f.pads.entries())if(!Array.isArray(p)||!field.clear(X+p[0],p[1]))fail('flags.'+i+'.pads.'+j)
  }
  for(const k of ['east','west','north','south']){
    const path=data.routes?.[k]
    if(!Array.isArray(path)||path.length<2)fail('routes.'+k)
    for(const [i,p] of path.entries())if(!Array.isArray(p)||!field.clear(X+p[0],p[1],.42))fail('routes.'+k+'.'+i)
  }
}
