import {clamp} from './config.js'

// Sweep the horizontal footprint first, then intersect the vertical interval
// on the rising and falling portions of the same shot parabola.
export function throughShell(o,a,dx,dy,from,rise,drop,end,contact){
  for(const b of o.shell.panels){
    let lo=0,hi=end
    const x=b.x-a.x,y=b.y-a.y
    if(dx){
      const t=x/dx,r=Math.abs(b.w/(2*dx))
      lo=Math.max(lo,t-r);hi=Math.min(hi,t+r)
    }else if(Math.abs(x)>b.w/2)continue
    if(hi<lo)continue
    if(dy){
      const t=y/dy,r=Math.abs(b.l/(2*dy))
      lo=Math.max(lo,t-r);hi=Math.min(hi,t+r)
    }else if(Math.abs(y)>b.l/2)continue
    if(hi<lo)continue
    const z=from+lo*(rise-drop*lo)
    if(z<b.z||z>b.z+b.h){
      const below=z<b.z,target=below?b.z:b.z+b.h
      if(!drop){
        if(!rise)continue
        const u=(target-from)/rise
        if(u<lo||u>hi)continue
        lo=u
      }else{
        const det=rise*rise-4*drop*(target-from)
        if(det<0)continue
        const u=(rise+(below?-1:1)*Math.sqrt(det))/(2*drop)
        if(u<lo||u>hi)continue
        lo=u
      }
    }
    if(lo>=end)continue
    end=lo
    if(contact){contact.kind=b.part==='display'?'metal':o.shell.material??'stone';contact.o=b}
  }
  return end
}

function pushOutside(p,x,y,w,l,r){
  const dx=p.x-x,dy=p.y-y
  const u=w/2+r-Math.abs(dx),v=l/2+r-Math.abs(dy)
  if(u<=0||v<=0)return
  if(u<v)p.x+=dx<0?-u:u
  else p.y+=dy<0?-v:v
}

export function support(o,p,level){
  const u=p.x-o.x,v=p.y-o.y,{w,l,base,raised}=o.shell
  let floor=Math.abs(u)<=w+.11&&Math.abs(v)<=l+.11&&level>=o.top-.28?o.top:-Infinity
  for(const b of raised){
    if(Math.abs(p.x-b.x)>b.w*.5||Math.abs(p.y-b.y)>b.l*.5||level<b.z+b.h-.28)continue
    floor=Math.max(floor,b.z+b.h)
  }
  if(floor>-Infinity)return floor
  const stairs=o.shell.stairs
  if(stairs&&u>stairs.left&&u<stairs.right&&Math.abs(v)<=stairs.depth){
    const count=Math.ceil(o.h/.25)
    return base+o.h*clamp(Math.floor((v+stairs.depth)*count/stairs.run)+1,1,count)/count
  }
  return -Infinity
}

export function ceilingAt(o,p,level){
  if(Math.abs(p.x-o.x)>o.shell.w||Math.abs(p.y-o.y)>o.shell.l)return Infinity
  if(level<o.top)return o.shell.ceiling??o.top-.23
  for(const b of o.shell.raised){
    if(b.part==='canopy'&&level<b.z&&Math.abs(p.x-b.x)<=b.w*.5&&Math.abs(p.y-b.y)<=b.l*.5)return b.z
  }
  return Infinity
}

export function slideShell(o,p,r,level){
  const {w,l,base,panels,stairs}=o.shell
  if(r>1){
    pushOutside(p,o.x,o.y,w*2,l*2,r)
    if(stairs)pushOutside(p,o.x+stairs.center,o.y,stairs.width,stairs.depth*2,r)
    return
  }
  const u=p.x-o.x,v=p.y-o.y
  if(stairs&&u>stairs.left-r&&u<stairs.edge+r&&Math.abs(v)<stairs.depth+r){
    const height=base+o.h*clamp((v+stairs.depth)/stairs.run,0,1)
    if(height>level+.35)pushOutside(p,o.x+stairs.center,o.y,stairs.width,stairs.depth*2,r)
  }
  for(const b of panels){
    if(b.part==='step'||b.part==='roof'||b.part==='canopy'||level>=b.z+b.h-.001||level+1.77<=b.z)continue
    pushOutside(p,b.x,b.y,b.w,b.l,r)
  }
}
