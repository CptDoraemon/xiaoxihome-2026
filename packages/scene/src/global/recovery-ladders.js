import {clamp,dist,nearest} from './config.js'
import {kill} from './rules.js'

// Attach to the map's post-movement boundary. Ladders use absolute deck
// heights and a clear exit pad. Countdown starts on contact with the water.
export function recoveryLadders(m,ladders,{seconds=6,reach=1.8,climb=2.4}={}){
  function update(a){
    const state=a.overboard??={ladder:nearest(a,ladders,()=>true,Infinity)}
    if(!state.ladder)throw Error('Recovery area has no ladders')
    if(state.start!=null){
      const u=clamp((m.t-state.start)/climb,0,1)
      const {x,y,height,exit}=state.ladder
      Object.assign(a,{x,y,z:u*height,vz:0,swim:false})
      if(u===1){
        Object.assign(a,exit,{z:0,overboard:null})
      }
      return
    }
    if(a.z>0&&state.until==null)return
    state.until??=m.t+seconds
    a.swim=true
    a.prone=false
    state.ladder=nearest(a,ladders,()=>true,Infinity)
    if(dist(a,state.ladder)<=reach)state.start=m.t
    else if(m.t>=state.until-1e-7){
      a.overboard=null
      kill(m,a,null,'Overboard')
    }
  }
  return update
}

export function drawLadders(g,ladders,{reach=0}={}){
  const previous=g.detail
  g.detail=reach
  for(const p of ladders){
    const yaw=Math.atan2(p.exit.x-p.x,p.exit.y-p.y)
    const dx=Math.cos(yaw),dy=-Math.sin(yaw)
    for(const side of [-1,1]){
      g.box(p.x+side*.63*dx,p.y+side*.63*dy,p.height/2,.12,.12,p.height+2,0xffbb18,yaw)
    }
    for(let z=.1;z<p.height;z+=.48)g.box(p.x,p.y,z,1.34,.12,.09,0xffc827,yaw)
    g.box(p.x,p.y,p.height+.06,1.8,1.6,.14,0xf5b42e,yaw)
  }
  g.detail=previous
}

export function recoveryHint(c,m,w,h){
  const a=m.me,state=a.overboard
  if(!state||!a.hp)return
  const p=state.ladder
  const relative=Math.atan2(p.x-a.x,p.y-a.y)-a.yaw
  const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(relative*4/Math.PI)%8+8)%8]
  const text=state.start!=null?'CLIMBING':state.until==null?'OVERBOARD':
    arrow+'   LADDER   '+Math.ceil(dist(a,p))+' m     /     '+Math.max(0,state.until-m.t).toFixed(1)+' s'
  c.save()
  c.translate(w/2,h*.69)
  c.fillStyle='#0b1e30ed';c.fillRect(-126,-17,252,34)
  c.textAlign='center';c.fillStyle='#ffd456';c.font='bold 16px sans-serif'
  c.fillText(text,0,5)
  c.restore()
}
