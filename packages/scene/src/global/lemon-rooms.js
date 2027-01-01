import {X} from './lemon-data.js'

// Exact ground-floor footprints. The two market shops mirror one another.
// A shop's sign faces the fountain. Both short ends stay open to the lanes.
export const rooms=[
  {id:'bakery',x:X-18,y:9,z:10,side:1,w:4,color:0xb5492d,trim:0xe7a13a},
  {id:'cafe',x:X+18,y:-9,z:10,side:-1,w:4,color:0x166866,trim:0x2e9e90},
  {id:'ferry',x:X+7,y:-69,z:2,side:0,w:8.4,color:0x184c8c,trim:0x468bc0}
]
export const opening=2.48,wall=.4,roof=3.08,depth=6
export const ceilings=rooms.map(({x,y,z,w})=>[x-X-w/2,x-X+w/2,y-depth/2,y+depth/2,z+roof,z+3.78])
export const lintels=[]
for(const {x,y,z,w,side} of rooms)for(const s of [-1,1]){
  const u=x-X+(side?0:-1.85*s),gap=side?1.02:1.25,v=y+s*(depth-wall)/2
  lintels.push([u-gap,u+gap,v-wall/2,v+wall/2,z+2.71,z+roof])
  if(!side||s===side){
    const edge=x-X+s*(w-wall)/2
    lintels.push([edge-wall/2,edge+wall/2,y-opening/2,y+opening/2,z+2.67,z+roof])
  }
}

export function roomParts(){
  const parts=[]
  for(const room of rooms){
    const {id,x,y,z,w,side}=room
    function part(u,v,width,d,h=roof,kind='pier'){
      const breakable=kind==='shutters'
      parts.push({room:id,x:x+u,y:y+v,w:width,d,z,h,top:z+h,kind,breakable,
        material:breakable||kind==='counter'?'wood':'stone'})
    }
    for(const s of [-1,1]){
      // Side bays, with permanent masonry to support the lintels.
      const u=s*(w-wall)/2
      if(!side||side===s){
        for(const t of [-1,1])part(u,t*(depth+opening)/4,wall,(depth-opening)/2)
        part(u,0,wall,opening,2.67,'shutters')
      }else part(u,0,wall,depth)
      // Main entrances and their reveals. Ferry entries are staggered.
      const edge=w/2-wall,center=side?0:-1.85*s,gap=side?1.02:1.25
      for(const t of [-1,1]){
        const end=center+t*gap
        part((t*edge+end)/2,s*(depth-wall)/2,edge-t*end,wall)
      }
    }
    if(side)part(-side*1.28,0,.66,3.96,1.02,'counter')
    else{
      part(1.84,2.22,3.12,.76,1.08,'counter')
      part(-1.98,-2.3,2.95,.6,.53,'bench')
    }
  }
  return parts
}
