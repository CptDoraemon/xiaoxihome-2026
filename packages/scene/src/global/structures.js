import {clamp} from './config.js'

// Wake's buildings share a single list of solid panels for art, movement,
// line of sight and curved shots. Openings are gaps between panels.
export function buildShell(o){
  const {x,y,h,top,hangar}=o,base=top-h,w=hangar?14:4.5,l=hangar?9:4.5
  const panels=[]
  function panel(u,v,b,width,length,height,finish,part='wall'){
    panels.push({x:x+u,y:y+v,z:base+b,w:width,l:length,h:height,finish,part})
  }
  const wall=hangar?0x728991:[0xf2d299,0xd5d6c6,0xaac0bc,0xd9d3b0,0xcb8053,0xe4d2a9][o.site]
  const dark=0x455b64
  panel(0,0,h-.23,w*2+.22,l*2+.22,.23,dark,'roof')
  if(hangar){
    for(const s of [-1,1]){
      panel(s*(w-.14),0,-.4,.28,2*l,h+.4,wall)
      panel(s*11.5,-l,0,5,.34,h,wall)
    }
    panel(0,l,0,2*w,.28,h,wall)
    panel(0,-l,6.8,18,.34,h-6.8,dark)
    // The parked aircraft is static scenery, with a solid fuselage.
    panel(0,1.2,0,2.4,11,2.5,null,'display')
    // Approximate the pitched roof with short strips for parachute landings.
    for(const s of [-1,1])for(let j=0;j<8;j++){
      const u=(j+.5)*1.8
      panel(s*u,0,h,1.8,19.36,1.558-u*.085,null,'canopy')
    }
  }else{
    // Opposite entrances. The sill keeps feet inside, the open windows
    // pass rays at standing height. There is no invisible glass.
    for(const s of [-1,1]){
      const v=s*4.37
      panel(0,v,2.41,9,.26,h-2.41,wall)
      for(const k of [-1,1]){
        panel(k*1.277,v,-.3,.654,.26,2.71,wall)
        panel(k*4.004,v,-.3,.992,.26,2.71,wall)
        panel(k*2.556,v,-.3,1.905,.26,1.28,wall)
      }
      panel(s*4.37,0,-.3,.26,8.5,1.28,wall)
      panel(s*4.37,0,2.41,.26,8.5,h-2.41,wall)
      panel(s*4.37,0,.98,.26,1.66,1.43,wall)
      for(const k of [-1,1])panel(s*4.37,k*3.53,.98,.26,1.46,1.43,wall)
      panel(0,s*4.35,h,9,.23,.51,dark,'ledge')
    }
    panel(-4.35,0,h,.23,8.5,.51,dark,'ledge')
    panel(4.35,-1,h,.23,6.5,.51,dark,'ledge')
    // Solid stair flight on the east side with a landing level with the roof.
    const count=Math.ceil(h/.25),run=7.16/count
    for(let j=0;j<count;j++)
      panel(5.43,-4.5+(j+.5)*run,0,1.84,run,h*(j+1)/count,0x859596,'step')
    panel(5.43,3.58,0,1.84,1.84,h,dark,'step')
    panel(-3.73,-1.83,0,.92,2.31,.81,0x816444,'bench')
    panel(3.72,2.93,0,1.013,1.71,1.12,0x6d774b,'storage')
    if(o.site===0)for(const s of [-1,1])for(let j=0;j<6;j++){
      const dx=(j+.5)*.533
      panel(-.976+s*dx,0,h+3.108-dx*.304,.533,8.22,.24,null,'canopy')
    }
    if(o.landmark){
      const tower=(w,l,height,b=0,u=0)=>panel(-1.73+u,1.54,h+b,w,l,height,null,'display')
      switch(o.site){
        case 0:tower(2.54,2.54,5.72);break
        case 1:tower(5.1,5.1,5.4,14.91);break
        case 2:tower(2.88,3.52,2);break
        case 4:for(const s of [-1,1])tower(2.56,2.56,5.88,0,1.584*s);break
        case 5:tower(3.65,3.65,14.87);tower(2.94,2.94,2.55,14.87);break
      }
    }
  }
  const high=Math.max(...panels.map(b=>b.z+b.h))
  const raised=panels.filter(b=>b.part==='canopy'||b.part==='display')
  return {panels,w,l,base,high,raised}
}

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
    if(contact){contact.kind=o.cabin||b.part==='display'?'metal':'stone';contact.o=b}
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
  if(!o.hangar&&!o.cabin&&u>4.5&&u<6.36&&v>=-4.5&&v<=4.5){
    const count=Math.ceil(o.h/.25)
    return base+o.h*clamp(Math.floor((v+4.5)*count/7.16)+1,1,count)/count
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
  const {w,l,base,panels}=o.shell
  if(r>1){
    pushOutside(p,o.x,o.y,w*2,l*2,r)
    if(!o.hangar&&!o.cabin)pushOutside(p,o.x+5.43,o.y,1.84,9,r)
    return
  }
  const u=p.x-o.x,v=p.y-o.y
  if(!o.hangar&&!o.cabin&&u>4.5-r&&u<6.35+r&&Math.abs(v)<4.5+r){
    const height=base+o.h*clamp((v+4.5)/7.16,0,1)
    if(height>level+.35)pushOutside(p,o.x+5.43,o.y,1.84,9,r)
  }
  for(const b of panels){
    if(b.part==='step'||b.part==='roof'||b.part==='canopy'||level>=b.z+b.h-.001||level+1.77<=b.z)continue
    pushOutside(p,b.x,b.y,b.w,b.l,r)
  }
}
