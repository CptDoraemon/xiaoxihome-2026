import {clamp} from './config.js'
import {registerLandscape} from './landscapes.js'
import {boxField} from './box-field.js'
import {X,sites,streets,roads} from './lemon-data.js'
import {rooms,roomParts,lintels} from './lemon-rooms.js'
import {raised} from './lemon-upper.js'
import {checkpoints} from './lemon-police.js'

// Terraces meet level courtyards. The stair above the church descends
// west along the cliff and returns to the village on either side of B.
export function floor(x,y){
  const u=x-X,t=clamp((155-Math.abs(u))/65,0,1)
  let h=10-2*clamp((Math.abs(u)-50)/22,0,1)
  if(y< -12)h+= (4-h)*clamp((-y-12)/22,0,1)-2*clamp((-y-42)/12,0,1)
  if(y>12)h+=(15-h)*clamp((y-12)/24,0,1)+5*clamp((y-38)/16,0,1)
  let z=8+(h-8)*t
  if(y>54&&u> -45&&u<44){
    const rise=Math.min(10,(u+33)*.225,(43-u)*.49,(y-54)*.4)
    const east=clamp((u-1)/17,0,1)
    z+=Math.max(0,rise)*Math.max(clamp((y-74+east*18)/(6+east*19),0,1),clamp((y-74)/2.6,0,1))
  }
  return z
}
const release=registerLandscape(X,{floor})
import.meta.hot?.dispose(release)
export const north=u=>Math.min(89-11*(u/158)**2-44*(Math.abs(u)/158)**4+2*Math.cos(u*.09),
  81.8+Math.min(8,Math.max(0,u-5)*.37)-Math.min(25,Math.max(0,-37-u)*.68))
export const south=u=>-85+18*(u/158)**2+38*(u/158)**4-2*Math.cos(u*.08)
export const land=(u,y,r=0)=>Math.abs(u)<158-r&&y<north(u)-r&&y>south(u)+r
export const walls=119
const home=x=>Math.abs(x-X)>=walls?Number(x>X):null
export const baseAt=p=>home(p.x)
function boundary(a,b){
  if(home(a.x)===home(b.x))return 1
  const sign=home(a.x)==null?Math.sign(b.x-X):Math.sign(a.x-X)
  return clamp((X+sign*walls-a.x)/(b.x-a.x),0,1)
}

// Reserve the whole street cross section before packing terraced parcels.
// This survey is static; only collision state belongs to a particular round.
function town(){
  const cells=new Set(),key=(u,y)=>u+512*y
  function open(x,y,r){
    for(let u=Math.floor((x-r)/2)*2;u<=x+r;u+=2)
      for(let v=Math.floor((y-r)/2)*2;v<=y+r;v+=2)
        if((u+1-x)**2+(v+1-y)**2<(r+1.15)**2)cells.add(key(u,v))
  }
  for(const path of [...streets,...roads])for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)*2)
    for(let j=0;j<=n;j++)open(a.x-X+(b.x-a.x)*j/n,a.y+(b.y-a.y)*j/n,roads.includes(path)?5.8:2.15)
  }
  for(const p of sites)for(let u=-p.width/2;u<=p.width/2;u+=2)
    for(let v=-p.length/2;v<=p.length/2;v+=2)open(p.x-X+u,v+p.y,1.35)
  for(const s of [-1,1]){
    for(let y=-20;y<=20;y+=4)open(138*s,y,11)
    for(const q of [-1,1])open(60*s,38*q,8)
  }
  const boxes=[]
  function add(u,y,w,d,h,kind,extra=0){
    const x=X+u,top=floor(x,y)+h
    const z=Math.min(floor(x-w/2,y-d/2),floor(x+w/2,y+d/2),top-h)-.22-extra
    boxes.push({x,y,w,d,z,h:top-z,kind,top})
  }
  function vacant(u,y){
    if(cells.has(key(u,y))||!land(u+1,y+1,4))return false
    if(y>=66&&u>=-47&&u<32||y>=56&&u>=-23&&u<26)return false
    return true
  }
  for(let y=-82;y<86;y+=2)for(let u=-154;u<154;u+=2){
    if(!vacant(u,y))continue
    let w=2,d=2
    while(w<10&&vacant(u+w,y))w+=2
    outer:while(d<10){
      for(let i=0;i<w;i+=2)if(!vacant(u+i,y+d))break outer
      d+=2
    }
    if(w<4||d<4)continue
    for(let i=0;i<w;i+=2)for(let j=0;j<d;j+=2)cells.add(key(u+i,y+j))
    const high=(u*11+y*7)%5===0||w>=8&&d>=8
    const height=(high?6.65:3.65)+.43*Math.sin(u*5+y)
    add(u+w/2,y+d/2,w-.035,d-.035,y>56?Math.min(4.2,height):height,'house',1.1)
  }
  // Keep the skyline to the right of the dome open.
  add(-10,72.5,9,7,5.15,'chapel')
  add(-8,67,3,3.2,7.6,'bell')
  add(15,75,8,6,6,'house',4)
  add(8.6,74,4.2,4,9.1,'house',6)
  add(16,64,7,7,5,'house',2)
  add(1.9,60.6,1.28,5,2.26,'stone')
  add(-22.8,59,1.3,7,3.3,'stone')
  add(-1,71,6,6,3.7,'house',4)
  add(-3,74.9,3.6,2.2,1.05,'stone',5)
  add(21,7,4,1.24,1.14,'crate')
  add(-24,70,1,6,1.1,'stone')
  for(const s of [-1,1]){
    add(s*130,0,3,11,4.6,'house')
    add(s*114,2*s,4,5,3.7,'house')
    add(s*12,5*s,1.35,7,2.9,'stone')
    for(const t of [-1,1]){
      add(s*8,t*6,6.2,2,1.14,'stall')
      add(s*86+7*t,s*8+5*t,6,3,1.24,s<0?'lemon':'sail')
      add(s*86-9*t,s*8+7*t,3,2,1.38,'crate')
      add(s*110,17*t,5,2,1.6,'crate')
    }
  }
  add(0,0,3.65,3.65,.88,'fountain')
  add(0,0,1,1,2.4,'spring')
  for(const s of [-1,1])add(12*s,-s,1.35,1.1,2.9,'stone')
  add(17,-61,4,2,1.58,'crate')
  add(2,-61,3,2,1.1,'crate')
  add(19,-70,5,2,1.1,'crate')
  add(-15,60,5,1.3,1.1,'stone')
  add(-2,66,2,3,1.6,'lemon')
  // The seawall is continuous, including the two ends of the island.
  for(let u=-157;u<=157;u+=2)for(const y of [north(u)-1,south(u)+1])
    add(u,y,2.04,2.1,1.02,'parapet')
  for(const u of [-157,157])for(let y=south(u);y<north(u);y+=2)
    add(u,y,2,2.04,1.3,'parapet')
  // Keep parcel numbering stable for the rest of the village.
  for(const room of rooms)if(room.side){
    const b=boxes.find(b=>b.kind==='house'&&b.x===room.x&&b.y===room.y)
    b.interior=true
  }
  // Closed buildings only. Their footprint order also keys the static
  // render layers, map and replay. The positions never depend on a round.
  const plots=[[-73,8],[73,-8],[-50,-10],[36,-10],[-7,17],[17,-27],[-4,42],[38,-65]]
  let next=0
  for(const b of boxes)if(b.kind==='house'&&!b.interior&&plots.some(([x,y])=>b.x===X+x&&b.y===y)){
    b.structure=next++
    b.breakable=true
  }
  if(next!==plots.length)throw Error('Check the Lemon Bay demolition plots')
  return boxes
}
export const parcels=town()
export const shoulders=checkpoints(parcels,floor)
export function layout(){
  const roofs=[...lintels,[-12.7,-11.3,-2,1.6,12.68],[11.3,12.7,-1.6,2,12.68]]
  const boxes=parcels.filter(b=>!b.interior).concat(roomParts(),raised,shoulders.boxes).map(b=>({...b}))
  const space=boxField({x:X,levels:true,ceilings:roofs,minCeiling:4.67,halfWidth:160,halfLength:100,floor,area:land,boundary,boxes})
  space.ceiling=(x,y,z=floor(x,y))=>{
    const h=space.headroom(x,y,z)
    return Number.isFinite(h)?h:null
  }
  const push=space.slide
  space.slide=(a,r,z,height)=>{
    const u=clamp(a.x-X,-155,155)
    a.x=X+u;a.y=clamp(a.y,south(u)+2.5,north(u)-2.5)
    push(a,r,z,height)
  }
  return space
}
