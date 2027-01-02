// Seconds of forced cooling after a sustained burst.
export const coolingSeconds={mount:2.5,ciws:1.65,crew:3}
import {landscapeAt} from './landscapes.js'

export const rules={hz:60,tickets:500,time:1800,down:15,respawn:5,deploy:15,result:20,
  difficulty:[[.9,1.4,.12,120],[.5,.9,.22,180],[.25,.5,.35,250]]}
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
export function axis(a,b,d=0){
  const yaw=bearing(a,b),u=Math.sin(yaw),v=Math.cos(yaw)
  const x=a.x+d*u,y=a.y+d*v
  return {x,y,u,v,yaw,
    at:(n,s)=>({x:x+v*n+u*s,y:y-u*n+v*s}),
    side:(px,py)=>(px-x)*v-(py-y)*u,
    along:(px,py)=>(px-x)*u+(py-y)*v}
}
export const coast=p=>landscapeAt(p.x)?.coast?.(p.x,p.y)??0
export const deck=p=>landscapeAt(p.x)?.deck?.(p.x,p.y)??false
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
