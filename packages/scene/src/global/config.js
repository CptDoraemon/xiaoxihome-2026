import {landscapeAt,registerLandscape} from './landscapes.js'

export const rules={hz:60,tickets:500,time:1800,grace:180,down:15,respawn:10,deploy:15,result:20,
  capture:[0,20,14,10,8],bleed:[[0,0,0,0,10,20,40],[0,0,0,0,0,5,10]],
  difficulty:[[.9,1.4,.12,120],[.5,.9,.22,180],[.25,.5,.35,250]]}
export const carrier={id:'CV',name:'Carrier',halfLength:80,halfWidth:23,runwayY:-9,runwayWidth:20,x:-700,y:670,owner:0,r:40}
export const slips=[-60,-20,20,60]
// Disjoint map coordinates keep terrain, shadow and projectile queries
// independent of a global active-map switch.
export const rangeSite={x:8192,y:0,w:310,l:440,height:3}
export const rangeCarrier={x:rangeSite.x+655,y:100}
export const practiceDeck=(x,y)=>Math.abs(x-rangeCarrier.x)<33&&Math.abs(y-rangeCarrier.y)<145
export function rangeEdge(x,y){
  return Math.max(Math.abs(x-rangeSite.x)-rangeSite.w,Math.abs(y-rangeSite.y)-rangeSite.l)
}
export const deckHeight=14
registerLandscape(rangeSite.x,{
  floor:(x,y)=>rangeEdge(x,y)<=0?rangeSite.height:practiceDeck(x,y)?deckHeight:0,
  coast:(x,y)=>Math.max(0,78+rangeEdge(x,y)),deck:practiceDeck
})
export const defenderBase='D'
export const points=[
  [120,600,25,'Village'],[265,200,30,'North Base'],[100,-335,40,'Harbor'],
  [500,-430,30,'Airfield'],[-250,-230,30,'South Base'],[-650,-115,25,'Beach']
].map(([x,y,r,name],i)=>({x,y,r,name,i,id:'ABCDEF'[i]}))
export const road=[5,4,2,3,1,0].map(i=>points[i])
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const bearing=(a,b)=>Math.atan2(b.x-a.x,b.y-a.y)
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
export const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function nearest(a,list,filter=()=>true,range=Infinity){
  let found
  for(const p of list)if(filter(p)){
    const d=dist(a,p)
    if(d<range){found=p;range=d}
  }
  return found
}
export function segment(a,b,p){
  const x=b.x-a.x,y=b.y-a.y
  return clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1)
}
// Local n runs right of the road, s follows it. The same bases are used
// for artwork, aircraft headings, bridge lanes and the Pacific shader.
function axis(a,b,d=0){
  const yaw=bearing(a,b),u=Math.sin(yaw),v=Math.cos(yaw)
  const x=a.x+d*u,y=a.y+d*v
  return {x,y,u,v,yaw,
    at:(n,s)=>({x:x+v*n+u*s,y:y-u*n+v*s}),
    side:(px,py)=>(px-x)*v-(py-y)*u,
    along:(px,py)=>(px-x)*u+(py-y)*v}
}
export const airport=axis(points[3],points[1])
export const runway={...airport.at(48,100),yaw:airport.yaw+Math.PI,length:325,width:25}
export function onRunway(x,y,pad=0){
  return Math.abs(airport.side(x,y)-48)<runway.width/2+pad&&Math.abs(airport.along(x,y)-100)<runway.length/2+pad
}
export const bridges=[70,80,100].map((gap,i)=>{
  const a=road[i+1],b=road[i+2]
  return {...axis(a,b,i===2?370:dist(a,b)/2),a,b,gap,index:i,half:gap/2+10,width:i===1?20:18,z:8}
})
export function roadDistance(p){
  let best=Infinity
  for(let i=1;i<road.length;i++){
    const a=road[i-1],b=road[i],t=segment(a,b,p)
    const dx=p.x-a.x-t*(b.x-a.x),dy=p.y-a.y-t*(b.y-a.y)
    best=Math.min(best,dx*dx+dy*dy)
  }
  return Math.sqrt(best)
}
// Smoothly join the runway apron and round the mouths of the channels.
// The GPU repeats these distance operations in pacific.js.
function blend(a,b,k){
  const h=Math.max(0,k-Math.abs(a-b))
  return Math.min(a,b)-h*h/(4*k)
}
export function coast(p){
  const zone=landscapeAt(p.x)
  if(zone?.coast)return zone.coast(p.x,p.y)
  let d=roadDistance(p)
  const {x,y}=p
  if(d>40&&d<145){
    const margin=clamp(Math.min((d-40)/28,(145-d)/30,(x+550)/180,(500-y)/180),0,1)
    d+=margin*(6*Math.sin(.032*x+.027*y)+4*Math.cos(.051*y-.022*x)+2*Math.cos(.086*x+.043*y))
  }
  if(x>300&&y<0){
    const side=airport.side(x,y)-48,end=Math.max(0,Math.abs(airport.along(x,y)-100)-runway.length/2)
    d=blend(d,43+Math.sqrt(side*side+end*end),30)
  }
  for(const b of bridges){
    const n=Math.abs(b.side(x,y))
    if(n<178)d=-blend(-d,-Math.min(178-n,78+b.gap/2-Math.abs(b.along(x,y))+.002*n*n),42)
  }
  return d
}
export function clearOfWorks(x,y,pad=0){
  if(x>300&&y<0){
    const n=airport.side(x,y),s=airport.along(x,y)
    if(n> -61-pad&&n<85+pad&&s> -90-pad&&s<291+pad)return false
  }
  if(Math.abs(x-100)<144+pad&&Math.abs(y+312)<76+pad)return false
  return !bridges.some(b=>Math.abs(b.along(x,y))<b.half+15+pad&&Math.abs(b.side(x,y))<97+pad)
}
export const deck=p=>landscapeAt(p.x)?.deck?.(p.x,p.y)??(Math.abs(p.x-carrier.x)<carrier.halfLength&&Math.abs(p.y-carrier.y)<carrier.halfWidth)
export const classes=['Assault','Engineer','Support','Recon']
// Player sidearms are tap-fired. The weapon table keeps the Bot cadence.
export const pistolCycle=1/15
// The tube swap occupies the existing one-second interval between shots.
// Store it on the slot so changing weapons cannot restart it or add ammo.
export const launcherSeconds=1
export function launcherPhase(a,t){
  if(a.role!==1||a.slot!==2)return null
  const end=a.ammo[2].ready
  return end>t+1e-8?clamp(1-(end-t)/launcherSeconds,0,1):null
}
export const roster=[0,1,2,3,0,1,0,3,0,1,2,3,0,1,2,0,0,1,2,3,0,1,2,3,0,1,2,3,0,1,0,0]
export const weapons=[
  ['M4A1',25,18,50,150,700,30,2.3,6],['QBZ-97',26,19,50,150,650,30,2.5,6],
  ['MP5',22,13,20,70,800,30,2.1,5],['QCW-05',20,12,20,70,850,50,2.6,3],
  ['M249',24,18,60,180,750,200,5.5,3],['QBB-95',25,19,60,180,650,80,3.8,6],
  ['M24',95,80,150,400,45,5,3.5,8],['Type 88',55,45,150,400,150,10,2.8,5],
  ['M9',25,14,15,50,350,15,1.6,3],['QSZ-92',25,14,15,50,350,15,1.6,3]
]
export function kit(team,role,aa){
  const main=weapons[role*2+team],side=weapons[8+team]
  return [
    [main[0],main[6],main],[(role===3?'Suppressed ':'')+side[0],15,side],
    role===0?[team?'35mm':'M203',3]:role===1?[aa?(team?'QW-2':'FIM-92'):(team?'PF-98':'SRAW'),aa?3:4]:null,
    [role===3?'Smoke':'Frag',role===1?1:2],
    [['Medkit',Infinity],['AT mine',3],['Ammo pack',Infinity],['C4',3]][role],
    [['Defibrillator',3],['Repair tool',Infinity],['Claymore',2],['Binoculars',Infinity]][role],['Knife',Infinity]
  ].map(k=>k&&({name:k[0],max:k[1],left:k[1],gun:k[2],reserve:k[2]?k[1]*(k[2][8]-1):0,ready:0}))
}
