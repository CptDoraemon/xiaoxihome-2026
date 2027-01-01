import {blocked} from './terrain.js'
import {eye} from './ballistics.js'

// Optional safety policy for maps with explicit spawn pads. Resolve points
// again at deployment time: a flag or teammate may no longer be safe.
export function spawnPads(m,field,{bases,floor,near,sight,teammates=false}){
  const mates=teammates?m.units.map(unit=>({unit,id:'◆',name:unit.name})):null
  function safe(p,side){
    if(!field.clear(p.x,p.y,.55))return false
    const z=floor(p.x,p.y)+1.5
    for(const b of m.units)if(b.hp&&b.team!==side){
      const d=Math.hypot(b.x-p.x,b.y-p.y)
      if(d<near||d<sight&&!blocked(p,b,[],z,eye(b),field))return false
    }
    return true
  }
  function choose(site,side,index){
    if(!site)return null
    if(site.hq)return site===bases[side]?site.pads[index%site.pads.length]:null
    if(site.unit){
      const a=site.unit
      if(!mates||a===m.me||!a.hp||a.team!==side||a.outside||a.v)return null
      for(let j=0;j<8;j++){
        const theta=a.yaw+Math.PI+j*Math.PI/4
        const p={x:a.x+Math.sin(theta)*2.2,y:a.y+Math.cos(theta)*2.2}
        if(Math.abs(floor(p.x,p.y)-floor(a.x,a.y))<.9&&safe(p,side)&&field.clip(a,p,eye(a),floor(p.x,p.y)+1.5)===1)return p
      }
      return null
    }
    if(site.owner!==side||site.count[1-side])return null
    for(let j=0;j<site.pads.length;j++){
      const p=site.pads[(j+index)%site.pads.length]
      if(safe(p,side))return p
    }
    return null
  }
  function available(side){
    const options=[bases[side]]
    for(const p of m.flags)if(choose(p,side,0))options.push(p)
    if(mates&&m.me.dead)for(const p of mates)if(p.unit!==m.me&&p.unit.team===side&&p.unit.hp&&choose(p,side,0)){
      p.x=p.unit.x;p.y=p.unit.y;options.push(p)
    }
    return options
  }
  return {safe,choose,available,mates}
}
