import {axis,clamp,dist,segment} from './config.js'

export const carrier={id:'CV',name:'Carrier',halfLength:80,halfWidth:23,runwayY:-9,runwayWidth:20,x:-700,y:670,owner:0,r:40}
export const slips=[-60,-20,20,60]
export const deckHeight=14
// The attacker gets a landing grace period. The teams have distinct
// ticket loss curves for this layout.
export const scoring={grace:180,capture:[0,20,14,10,8],bleed:[[0,0,0,0,10,20,40],[0,0,0,0,0,5,10]]}
export const defenderBase='D'
export const points=[
  [120,600,25,'Village'],[265,200,30,'North Base'],[100,-335,40,'Harbor'],
  [500,-430,30,'Airfield'],[-250,-230,30,'South Base'],[-650,-115,25,'Beach']
].map(([x,y,r,name],i)=>({x,y,r,name,i,id:'ABCDEF'[i]}))
export const road=[5,4,2,3,1,0].map(i=>points[i])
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
export function shoreline(x,y){
  let d=roadDistance({x,y})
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
export const flightDeck=(x,y)=>Math.abs(x-carrier.x)<carrier.halfLength&&Math.abs(y-carrier.y)<carrier.halfWidth
