import {angle,bearing,clamp,dist,segment} from './config.js'
import {board,crew,addVehicle,resetVehicle} from './vehicles.js'
import {leave} from './rules.js'
import {stations} from './mounts.js'
import {ground} from './elevation.js'
import {roadContacts} from './roadside.js'

// Roads are ordered west-to-east centrelines. Reverse the route at the
// opposite depot, so offsets, arrival checks and bot steering are local.
export function rideOptions(lines){
  return [{id:'foot',label:'On foot'},...lines.flatMap(({name,type,route},line)=>
    [...stations[type].map(s=>s.label),'Ride'].map((label,seat)=>({
      id:line+'-'+seat,label:label+' · '+name,type,line,route,seat,passenger:seat===stations[type].length
    })))]
}

export function motorPool(m,{lines,bases,width,release,drop,limit,options,obstacle}){
  const field=m.field
  const contact=obstacle&&roadContacts(field.boxes,obstacle)
  const exits=contact?[3.4,3.52,2.66,3.03,4.6]:[3.4,4.6]
  const steps=contact?[-2,0,2,-3,3,-1,1,-4,4]:[-2,0,2,-3,3]
  function reset(v){
    if(lines[v.line].armorScars)v.armorScars=[]
    v.departAt=m.t?m.t+5:release
    v.dropped=false;v.stopUntil=0;v.parkedAt=null
  }
  for(const side of [0,1])for(const [line,{path,type,route}] of lines.entries()){
    const way=side?path.slice().reverse():path,base=bases[side]
    const v=addVehicle(m,base,type,way[0].x-base.x,way[0].y-base.y,
      {yaw:bearing(way[0],way[1]),route,teamLock:side})
    Object.assign(v,{line,path:way,lockCrew:true})
    reset(v)
  }
  function padBlocked(v){
    return m.vehicles.some(b=>b!==v&&b.hp&&dist(b,v.pad)<7)||
      m.units.some(a=>a.hp&&Math.abs(v.pad.x-a.x)<4&&Math.abs(v.pad.y-a.y)<2.3)
  }
  function recover(v,dt){
    v.idle=crew(v)==null&&dist(v,v.pad)>4&&!m.units.some(a=>a.hp&&dist(v,a)<20)?v.idle+dt:0
    if(v.idle<60)return false
    v.idle=59
    if(padBlocked(v))return false
    resetVehicle(v);reset(v)
    return true
  }
  function project(v){
    let best=Infinity,point
    for(let i=1;i<v.path.length;i++){
      const a=v.path[i-1],b=v.path[i],t=segment(a,b,v)
      const x=a.x+t*(b.x-a.x),y=a.y+t*(b.y-a.y),d=(x-v.x)**2+(y-v.y)**2
      if(d<best){best=d;point={x,y,i}}
    }
    return point
  }
  // Separating axes for two 7 by 3.2 metre hulls. Adjacent vehicles
  // can pass each other even when their centres are less than 7 m apart.
  function intersects(v,b){
    const cs=Math.abs(Math.cos(v.yaw-b.yaw)),sn=Math.abs(Math.sin(v.yaw-b.yaw))
    const dx=v.x-b.x,dy=v.y-b.y
    for(const {yaw} of [v,b]){
      const x=Math.sin(yaw),y=Math.cos(yaw)
      if(Math.abs(dx*x+dy*y)>=3.5*(1+cs)+1.6*sn||Math.abs(dx*y-dy*x)>=1.6*(1+cs)+3.5*sn)return false
    }
    return true
  }
  function constrain(v,x,y){
    if(contact)contact(v)
    else{
      const p=project(v),d=dist(v,p)
      const side=Math.min(width/2-1.66,d)
      if(d>side){v.x=p.x+(v.x-p.x)*side/d;v.y=p.y+(v.y-p.y)*side/d}
    }
    if(limit(v)||m.vehicles.some(b=>b!==v&&b.hp&&dist(b,v)<7.8&&
      intersects(v,b)&&dist(b,v)<Math.hypot(x-b.x,y-b.y))){
      v.x=x;v.y=y;v.speed=0
    }
  }
  const access=(a,v)=>dist(a,v)<5.8&&field.clip(a,v,ground(a.x,a.y)+1.4,ground(v.x,v.y)+1.4)===1
  function exit(a){
    const v=a.v
    for(const s of [v.path[drop].y>field.view.y?-1:1,v.path[drop].y>field.view.y?1:-1]){
      for(const along of steps)for(const offset of exits){
        const x=v.x+Math.cos(v.yaw)*offset*s+Math.sin(v.yaw)*along
        const y=v.y-Math.sin(v.yaw)*offset*s+Math.cos(v.yaw)*along
        if(contact&&Math.abs(x-v.pad.x)<4&&Math.abs(y-v.pad.y)<2.3)continue
        if(m.vehicles.some(b=>b!==v&&b.hp&&Math.hypot(b.x-x,b.y-y)<4))continue
        if(!field.clear(x,y,.6)||!access({x,y},v)||m.units.some(b=>b.hp&&!b.v&&Math.hypot(x-b.x,y-b.y)<.88))continue
        leave(a);Object.assign(a,{x,y,z:0,input:{},think:m.t});return true
      }
    }
    return false
  }
  function waiting(a,o){
    if(o.line==null)return
    const v=m.vehicles.find(v=>v.model===a.team&&v.line===o.line&&v.hp&&dist(v,v.pad)<3&&!v.dropped)
    if(!v)return
    const slot=v.seats.findIndex((b,i)=>!b&&(o.seat===i||o.passenger&&i>=o.seat))
    if(slot>=0)return {v,slot}
  }
  field.redeploymentOptions=site=>site?.hq?options.filter(o=>o.line==null||waiting(m.me,o)):null
  field.boardAtSpawn=(a,id)=>{
    const place=waiting(a,options.find(o=>o.id===id)||{})
    return !!place&&board(a,place.v,place.slot)
  }
  // Keep spare positions available briefly for a respawning player.
  function reinforce(a){
    const v=m.vehicles.find(b=>b.model===a.team&&b.hp&&!b.dropped&&dist(b,b.pad)<3&&
      stations[b.type].some((_,i)=>!b.seats[i])&&lines[b.line].squads.includes(a.squad))
    if(!v||!field.deploy(a,bases[a.team]))return false
    if(!v.seats[0])v.departAt=Math.max(v.departAt,m.t+4)
    return board(a,v)
  }
  function prepare(){
    for(const v of m.vehicles)if(v.hp){
      if(!v.seats[0]){
        const substitute=v.seats.find(b=>b&&!b.human&&b.seat>=stations[v.type].length)??v.seats.find(b=>b&&!b.human)
        if(substitute)board(substitute,v,0)
      }
      if(v.dropped||dist(v,v.pad)>3||v.departAt>m.t+1&&m.t>release)continue
      for(const a of m.units){
        if(a.team!==v.model||a.human||!a.hp||a.v||a.down||!field.atBase(a))continue
        if(!m.t&&!lines[v.line].squads.includes(a.squad))continue
        if(!board(a,v))break
        if(!v.seats.includes(null))break
      }
    }
  }
  function plan(a,input={}){
    const v=a.v
    if(a.seat&&a.seat<stations[v.type].length){
      // At a long AI halt, send one idle gunner to the squad on foot.
      // Keep the window facing the objective manned and leave player crews alone.
      if(v.parkedAt!=null&&m.t-v.parkedAt>6&&!v.seats.some(b=>b?.human)&&!a.target&&
        m.t-a.fired>6&&v.seats[1]&&v.seats[2]){
        const goal=m.flags.find(p=>p.id===v.route)
        if(goal&&Math.sin(bearing(v,goal)-v.yaw)*(a.seat===1?-1:1)<0)exit(a)
      }
      return a.target?undefined:{}
    }
    if(a.seat){
      if(v.seats[0]?.human&&Math.abs(v.speed)<3&&project(v).i>=drop&&dist(v,v.pad)>50)v.dropped=true
      if(v.dropped)exit(a)
      return {}
    }
    const p=project(v),at=v.path[drop]
    if(!v.dropped&&(p.i>drop||dist(v,at)<5||v.stuck>1.4)){
      v.dropped=true;v.stopUntil=m.t+2
    }
    if(m.t<v.departAt)return {}
    if(m.t<v.stopUntil)return a.target?undefined:{}
    // Hold near a junction, leaving room for opposing fire and dismounts.
    const stop=drop+3
    if(p.i>stop||dist(v,v.path[stop])<6||v.stuck>2){
      v.parkedAt??=m.t
      return a.target?undefined:{}
    }
    v.parkedAt=null
    const goal=v.path[Math.min(stop,p.i+Number(dist(v,v.path[p.i])<6))]
    const turn=angle(bearing(v,goal)-v.yaw)
    if(!a.target){a.yaw=v.yaw;a.pitch=0}
    input.f=Math.abs(turn)>.75?.23:v.dropped?.47:.75
    input.r=clamp(turn*2.7/1.7,-1,1)
    // A target can change the turret aim without replacing the wheel inputs.
    if(!a.target)return input
  }
  return {reset,constrain,access,exit,plan,recover,padBlocked,prepare,reinforce}
}
