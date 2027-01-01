import {rangeSite} from './training-data.js'
import {clamp} from './config.js'
import {altitude} from './elevation.js'

// Local dimensions are shared with the range mesh. Collision queries use
// absolute positions, just like the Wake Island terrain and projectile paths.
export const walls=[]
function wall(kind,x,y,width,length,h,color){
  const cx=rangeSite.x+x
  walls.push({kind,x,y,width,length,h,color,left:cx-width/2,right:cx+width/2,
    front:y-length/2,back:y+length/2,top:h+rangeSite.height})
}
wall('vault',-93,-238,3.4,.68,1.28,0x7f8877)
for(let i=0;i<4;i++)wall('hangar',167,-81+77*i,38,55,10,0x818a83)
for(let i=0;i<12;i++)wall('container',-118+i*27,-361,23,8,4,i%3?0x425563:0xc14227)
for(let i=-2;i<=2;i++)for(const s of [-1,1])wall('divider',-100+i*18+8*s,-249,.21,10,3,0x425563)

export function slide(p,r){
  const z=altitude(p)
  for(const b of walls){
    if(z>b.top)continue
    const dx=p.x-clamp(p.x,b.left,b.right),dy=p.y-clamp(p.y,b.front,b.back)
    const d2=dx*dx+dy*dy
    if(d2>=r*r)continue
    if(d2){
      const scale=r/Math.sqrt(d2)-1
      p.x+=scale*dx;p.y+=scale*dy
    }else{
      // A parachute landing or a dismount can start inside the footprint.
      const edge=Math.min(p.x-b.left,b.right-p.x,p.y-b.front,b.back-p.y)
      if(edge===p.x-b.left)p.x=b.left-r
      else if(edge===b.right-p.x)p.x=b.right+r
      else p.y=edge===p.y-b.front?b.front-r:b.back+r
    }
  }
}
export function clip(a,b,from,to,drop,contact){
  const dx=b.x-a.x,dy=b.y-a.y
  let end=1
  for(const o of walls){
    if(Math.min(from,to-drop)>o.top)continue
    if(!dx&&(a.x<o.left||a.x>o.right)||!dy&&(a.y<o.front||a.y>o.back))continue
    const x1=dx?(o.left-a.x)/dx:0,x2=dx?(o.right-a.x)/dx:1
    const y1=dy?(o.front-a.y)/dy:0,y2=dy?(o.back-a.y)/dy:1
    let enter=Math.max(0,Math.min(x1,x2),Math.min(y1,y2))
    const exit=Math.min(end,Math.max(x1,x2),Math.max(y1,y2))
    if(enter>exit)continue
    const height=t=>from+(to-from)*t-drop*t*t
    if(height(enter)>o.top){
      if(height(exit)>o.top)continue
      let high=exit
      for(let i=0;i<12;i++){
        const mid=(enter+high)/2
        if(height(mid)>o.top)enter=mid
        else high=mid
      }
      enter=high
    }
    end=enter
    if(contact){contact.kind='metal';contact.o=o}
  }
  return end
}
