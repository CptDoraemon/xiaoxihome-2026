import {rooms,roof} from './lemon-rooms.js'
import {stairFlight} from './storeys.js'

// The two shops overlook opposite market entrances. The ticket hall has
// an open roof, accessible from the quayside, clear of the ground doors.
export const upper=rooms.map(room=>{
  const {id,x,y,z,w,side:s}=room
  const level=z+3.78,dir=s||-1
  const x0=s?x+7.96*s:x-9.94,y0=y+4.05*dir
  const landingX=s?x:x-2.05
  const step={x:x0,y:y0,width:2.1,steps:21,dx:landingX-x0+dir*1.04,dy:0,
    start:s>0?10.21875:s<0?9.713636:2,end:level,landing:2.08,id}
  const parts=stairFlight(step)
  function add(kind,u,v,a,b,h,base=0,attr={}){
    const bottom=level+base
    parts.push({x:x+u,y:y+v,w:a,d:b,h,z:bottom,top:bottom+h,raised:true,kind,material:'stone',...attr})
  }
  add('deck',0,0,w,6,3.78-roof,roof-3.78,{deck:id})
  add('edge',landingX-x,5.02*dir,2.08,.16,.95)
  add('edge',landingX-x-dir*.956,4.05*dir,.168,2.04,.95)
  if(s){
    add('cornice',0,0,4.17,6.15,.27,2.95)
    add('facade',-1.84*s,0,.32,6,2.95)
    for(const t of [-1,1]){
      add('facade',1.84*s,t*2.18,.32,1.64,2.95)
      add('facade',t*1.31,2.84*s,.74,.32,2.95)
      add('facade',t*1.31,-2.84*s,.74,.32,2.95)
      add('edge',2.735*s,t*1.87,1.47,.22,.93)
    }
    add('sill',0,-2.84*s,1.88,.32,.89)
    for(const t of [-1,1])add('beam',0,2.84*t,1.88,.32,.46,2.49)
    add('beam',1.84*s,0,.32,2.72,.46,2.49)
    add('balcony',2.735*s,0,1.47,3.96,.235,-.235,{deck:id})
    for(const t of [-1,1])add('edge',3.36*s,t*1.63,.22,.36,1.17)
    add('barricade',3.36*s,0,.22,2.9,1.19,0,{breakable:true,material:'wood'})
  }else{
    for(const t of [-1,1]){
      add('edge',4.08*t,0,.24,6,.92)
      add('edge',2.86*t,2.88,2.24,.24,.98)
      add('post',t*3.55,-2.42,.17,.17,2.8,0,{material:'wood'})
      add('post',t*3.55,.48,.17,.17,2.8,0,{material:'wood'})
    }
    add('canopy',0,-.97,7.62,3.3,.125,2.8,{material:'wood'})
    add('edge',-3.55,-2.88,.82,.24,.94)
    add('edge',1.51,-2.88,5.14,.24,.94)
    add('barricade',0,2.88,3.48,.24,1.19,0,{breakable:true,material:'wood'})
  }
  const route=[
    {x:x0+dir*1.04,y:y0},{x:landingX,y:y0},
    {x:landingX,y:y+dir*.15},{x,y},
    {x:x+s*2.63,y:s?y:y+2.05}
  ]
  if(s)route.splice(2,1)
  return {id,room,parts,step,level,route,flag:s?'C':'D',side:s}
})
export const raised=upper.flatMap(site=>site.parts)

// Firing positions and approaches only. Occupancy, squad assignments,
// ammunition, checks for cover and target selection belong to the engine.
export const sectors=upper.map(({room:r,id,flag,route})=>{
  const {x,y,side:s}=r
  return {id,flag,route,team:s?Number(s<0):null,
    post:{...route.at(-1),storey:id},
    entries:(s?[s]:[-1,1]).map(side=>({
      side,stage:{x:x+side*(s?.1:2.25),y},
      exit:{x:x+side*(r.w/2+1.18),y},
      flank:{x:x+(s?0:1.85*side),y:y-3.86*side}
    }))}
})
