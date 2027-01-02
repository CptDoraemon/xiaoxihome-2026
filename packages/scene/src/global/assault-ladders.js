import {clamp,dist} from './config.js'
import {advanceOnFoot} from './navigation.js'

const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const climbTime=3.8,buildTime=3
// Routes use world coordinates. A ladder is baked into neither the wall
// nor the nav grid. Its assigned squad walks to the foot via the grid.
export function assaultLadders(m,routes,stage){
  const field=m.field,normal=field.ai.plan
  const candidates=m.units.filter(a=>!a.human&&!a.team&&a.role===1)
  const team=m.units.filter(a=>!a.human&&!a.team&&a.role!==1)
  const jobs=new Map()
  routes.forEach((r,i)=>{
    if(!r.pane)throw Error('Assault ladder needs a breakable window')
    Object.assign(r,{built:0,crew:candidates[i],breacher:team[i],rider:null,yaw:Math.atan2(r.exit.x-r.x,r.exit.y-r.y)})
    for(const a of [r.crew,r.breacher])if(a)jobs.set(a,r)
    r.wait={x:r.x-2.25*Math.sin(r.yaw),y:r.y-2.25*Math.cos(r.yaw)}
    field.nav.reachable(m.flags[stage].sites[0][0].pads[0],r)
  })
  field.assaultRoutes=routes
  function assignment(a){
    if(m.rush.index!==stage||a.v||!a.hp||a.dead)return
    const route=jobs.get(a)
    if(!route||a.x>=route.exit.x-1&&a.y>route.y+4)return
    return route
  }
  function move(a,r){
    const input={}
    // Leave the base clear until the engineer has released the ladder.
    const goal=a===r.breacher&&r.built<1?r.wait:r
    if(!a.climbing&&!a.erecting)advanceOnFoot(m,a,input,goal,.58,dist(a,goal)<3)
    return input
  }
  field.ai.plan=(game,a,p,order,input)=>{
    if(a.climbing)return {}
    const r=assignment(a)
    return r?move(a,r):normal(game,a,p,order,input)
  }
  // No teleport on stage change. Complete an in-flight vault, and keep
  // installed ladders available to stragglers walking up from the deck.
  function ascend(a,r,input){
    const c=a.climbing,stop=.76
    let u=(m.t-c.start)/climbTime
    if(c.returnAt!=null)u=stop-(m.t-c.returnAt)/climbTime
    else if(u>=stop){
      // A ladder alone never breaks glass. Stop below the sill until
      // the climber strikes it, or someone else clears it from the deck.
      if(!r.pane.gone){
        c.wait??=m.t
        u=stop
        if(a.human&&input?.f<0)c.returnAt=m.t
        else if(a.human?input?.fire:m.t-c.wait>=.42){
          m.fx?.tool?.({x:a.x,y:a.y,z:r.pane.z+1},m.t,'swipe',a.human)
          field.hit(r.pane,false,r.pane,a,a)
        }
      }
      if(r.pane.gone&&c.wait!=null){
        c.start=m.t-stop*climbTime
        c.wait=null;u=stop
      }
    }
    const rise=clamp(u/.81,0,1),vault=smooth((u-.81)/.19)
    const x=r.x+(r.pane.x-r.x)*.68*rise-.3*Math.sin(r.yaw)
    const y=r.y+(r.pane.y-r.y)*.68*rise-.3*Math.cos(r.yaw)
    a.x=x+(r.exit.x-x)*vault;a.y=y+(r.exit.y-y)*vault
    const lip=r.exit.z+1.07
    const z=r.z+(lip-r.z)*rise-(lip-r.exit.z)*smooth((vault-.76)/.24)
    a.z=z-field.floor(a.x,a.y);a.vz=0
    c.phase=(z-r.z)*Math.PI/.38
    a.yaw=r.yaw;a.pitch=.2*(1-vault)
    a.low=a.prone=a.burst=false
    if(u>=1||c.returnAt!=null&&u<=0){
      a.climbing=null;r.rider=null;jobs.delete(a)
      a.input={};a.think=0;a.stuckAt=null
    }
  }
  let near
  function update(dt,staging,input){
    near=null
    if(m.rush.index<stage)return
    for(const r of routes){
      const a=r.crew
      if(a)a.erecting=false
      if(r.rider){
        if(r.rider.hp)ascend(r.rider,r,input)
        else{r.rider.climbing=null;r.rider=null}
      }
      if(r.built<1&&a&&assignment(a)===r&&dist(a,r)<1.25&&!a.z){
        a.erecting=true;a.yaw=r.yaw;a.input={}
        r.built=Math.min(1,r.built+dt/buildTime)
        if(r.built===1){
          jobs.delete(a)
          a.erecting=false;a.think=0;a.input={}
          m.fx?.tool?.(r,m.t,'metal',false)
        }
      }
      if(!m.me.team&&m.me.hp&&!m.me.v&&!m.me.climbing&&dist(m.me,r)<1.8&&Math.abs(field.floor(m.me.x,m.me.y)+m.me.z-r.z)<.6)near=r
      if(!r.rider&&near===r&&input?.use&&r.built===1&&!staging)start(m.me,r)
    }
    if(m.rush.index!==stage)return
    for(const [a,r] of jobs){
      if(!assignment(a)||a.climbing)continue
      if(staging){
        if(!a.ladderPlan||a.ladderPlan<=m.t){
          a.input=move(a,r);a.ladderPlan=m.t+.14;a.think=m.t+.16
        }
      }else if(a===r.breacher&&!r.rider&&r.built===1&&dist(a,r)<1.32&&!a.z)start(a,r)
    }
  }
  function start(a,r){
    r.rider=a;a.erecting=false;a.vault=null
    a.climbing={start:m.t};a.input={}
    ascend(a,r)
  }
  function hint(c,w,h){
    if(!near&&!m.me.climbing)return
    const climb=m.me.climbing
    const text=climb?.returnAt!=null?'DESCENDING':climb?.wait!=null?'FIRE · BREAK GLASS   /   S · BACK':
      climb?'CLIMBING':near.built<1?'ENGINEER   '+Math.floor(100*near.built)+'%':
      near.rider?'LADDER IN USE':m.t<m.rush.until?'WAIT FOR ADVANCE':(field.useKey??'E')+'   /   CLIMB TO BRIDGE'
    c.save();c.fillStyle='#071928ea';c.fillRect(w/2-120,h*.65,240,30)
    c.font='bold 13px sans-serif';c.fillStyle='#ffd16b';c.textAlign='center'
    c.fillText(text,w/2,h*.65+20);c.restore()
  }
  return {update,hint,available:a=>a===m.me&&!!near}
}

export function drawAssaultLadders(g,routes){
  for(const r of routes??[]){
    const yaw=r.yaw,dx=Math.sin(yaw),dy=Math.cos(yaw)
    const rise=r.exit.z+1.1-r.z
    const reach=Math.hypot(r.pane.x-r.x,r.pane.y-r.y)*.68
    const length=Math.hypot(reach,rise),pitch=Math.atan2(reach,rise)
    const span=length*smooth(r.built)
    if(span<.05)continue
    const bar=(across,along,w,d,h,color)=>{
      const f=along*Math.sin(pitch)
      g.box(r.x+dx*f+dy*across,r.y+dy*f-dx*across,r.z+along*Math.cos(pitch),w,d,h,color,yaw,-pitch)
    }
    for(const s of [-1,1])bar(s*.47,span/2,.102,.15,span,0xe9af3d)
    for(let z=.3;z<span;z+=.38)bar(0,z,.96,.12,.078,0x9faeb6)
    if(span>.4)for(const s of [-1,1])bar(s*.47,span-.2,.13,.17,.38,0x20303b)
  }
}
