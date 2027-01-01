import {clamp} from './config.js'
import {blocked} from './terrain.js'
import {spawn,kill} from './rules.js'
import {eye} from './ballistics.js'
import {spec} from './metro-data.js'
import {layout,inside,baseAt,X,axis,floor,point,validate} from './metro-layout.js'

export function configure(m,size=32){
  const field=layout()
  validate(spec,field)
  const tickets=spec.tickets[size]
  field.squads=spec.squads[size]
  if(!tickets)throw Error('Metro map · invalid team size')
  m.tickets=[tickets,tickets]
  m.flags=spec.flags.map((p,i)=>{
    const y=axis(p.s)
    return {...p,i,hudIndex:spec.flags.length-1-i,x:X,y,floor:floor(X,y),r:p.width/2,count:[0,0],bar:0,owner:null,
      pads:p.pads.map(point),since:0}
  })
  const hall=m.flags[1]
  const bases=['Offices','Tunnel'].map((name,team)=>({x:X,y:team?178:-178,id:'HQ',name,team,hq:true,
    pads:Array.from({length:32},(_,i)=>point([(i%8-3.5)*2.8,(team?1:-1)*(175+Math.floor(i/8)*4)]))}))
  for(const base of bases)for(const [i,p] of base.pads.entries()){
    if(!field.clear(p.x,p.y)||baseAt(p)!==base.team)throw Error('Metro map · invalid '+base.name+'.pads.'+i)
  }
  const mates=m.units.map(unit=>({unit,id:'◆',name:unit.name}))
  const stats={longest:0,sweep:0,deaths:0,hall:0,respawns:0,early:0,crossings:0,bypass:0}
  const log=[]
  const event=(type,data)=>log.push({type,t:m.t,...data})
  function change(team,amount,source){
    m.tickets[team]=Math.max(0,m.tickets[team]-amount)
    event('TicketsChanged',{team,source,value:m.tickets[team]})
  }
  function death(a,k){
    stats.deaths++
    const inHall=inside(a,hall),early=a.respawned&&m.t-a.born<=5
    if(inHall)stats.hall++
    if(early)stats.early++
    event('PlayerDied',{name:a.name,by:k?.name,team:a.team,x:a.x-X,y:a.y,inHall,early})
  }
  function safe(p,side){
    if(!field.clear(p.x,p.y,.55))return false
    const z=floor(p.x,p.y)+1.5
    for(const b of m.units)if(b.hp&&b.team!==side){
      const d=Math.hypot(b.x-p.x,b.y-p.y)
      if(d<spec.near||d<spec.sight&&!blocked(p,b,[],z,eye(b),field))return false
    }
    return true
  }
  function choose(site,side,index){
    if(!site)return null
    if(site.hq)return site===bases[side]?site.pads[index%32]:null
    if(site.unit){
      const a=site.unit
      if(!a.hp||a.team!==side||a.outside)return null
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
    if(m.me.dead)for(const p of mates)if(p.unit!==m.me&&p.unit.team===side&&p.unit.hp&&choose(p,side,0)){
      p.x=p.unit.x;p.y=p.unit.y;options.push(p)
    }
    return options
  }
  function deploy(a,site){
    const p=choose(site,a.team,a.i+a.deaths*3)
    if(!p)return false
    const respawned=!!a.dead
    if(respawned){
      stats.respawns++
      change(a.team,1,'redeploy')
    }
    a.aa=false
    spawn(m,a,p)
    Object.assign(a,{...p,yaw:a.team?Math.PI:0,born:m.t,respawned,via:null,
      originFlag:null,passedHall:false,usedEast:false,stuckAt:null,stalled:0,goal:null,memory:null})
    event('PlayerRedeployed',{name:a.name,team:a.team,site:site.unit?.name||site.id,respawned})
    return true
  }
  function enter(a,dt){
    const enemy=baseAt(a)===1-a.team
    a.outside=enemy?a.outside+dt:0
    if(a.outside>=spec.grace-1e-7){kill(m,a,null,'Enemy headquarters');return}
    if(a.x-X>29&&Math.abs(a.y)<8)a.usedEast=true
    if(inside(a,hall))a.passedHall=true
    const end=a.y>0?m.flags[2]:m.flags[0]
    if(end!==a.originFlag&&inside(a,end)){
      if(a.originFlag){
        const bypass=a.usedEast&&!a.passedHall
        stats.crossings++;if(bypass)stats.bypass++
        event('RouteCompleted',{unit:a.name,from:a.originFlag.id,to:end.id,bypass})
      }
      a.originFlag=end;a.usedEast=a.passedHall=false
    }
  }
  const canRefill=a=>!inside(a,hall)||a.lastGrenade==null||m.t-a.lastGrenade>=spec.restock
  // A blown fitting stays broken. Only its immediate neighbours trip,
  // then reset on the match clock, independently of the scheduled blackout.
  const outages=new Set()
  const outageAt=(x,y)=>{
    for(const b of outages)if((b.x-x)**2+(b.y-y)**2<12**2)return true
    return false
  }
  function switchLights(){
    for(const b of field.lights)b.off=outageAt(b.x,b.y)
    field.lightRevision++
  }
  let lastNotice=-30
  function station(text,local){
    if(local&&(m.t-lastNotice<15||(m.me.x-local.x)**2+(m.me.y-local.y)**2>36**2))return
    field.notice={text,until:m.t+6}
    lastNotice=m.t
  }
  const resistance={light:1,ad:4,glass:1,wood:6,crate:10,booth:24}
  function breakPanel(o,explosion=false){
    if(o.gone)return
    o.gone=true
    event('PanelBroken',{kind:o.kind,id:o.i})
    if(o.kind==='breach'){
      field.open=true
      station('Service gate open. Keep clear of the passage.')
    }
    if(o.kind==='light'){
      o.until=m.t+8
      outages.add(o);switchLights()
      station('Local power failure. Follow the amber lights.',o)
    }
    // A bullet already scheduled its own sound and debris at arrival.
    if(explosion)m.fx?.impact({x:o.x,y:o.y,z:o.z+(o.h||0)*.5,nx:0,ny:0,nz:o.kind==='light'?-1:0,
      type:o.kind==='breach'?'metal':o.kind==='wood'||o.kind==='crate'?'wood':'glass',panel:o},m.t,false)
    if(o.kind!=='light')field.refresh?.()
  }
  function blast(p,r){
    for(const b of field.lights)if(!b.gone&&Math.abs(b.y-p.y)<=r&&
      (p.x-b.x)**2+(p.y-b.y)**2+(p.z-b.z)**2<=r*r)breakPanel(b,true)
    for(const o of field.boxes)if(o.breakable&&!o.gone&&(o.kind!=='breach'||field.armed)&&
      Math.hypot(Math.max(0,Math.abs(p.x-o.x)-o.w/2),Math.max(0,Math.abs(p.y-o.y)-o.d/2),Math.abs(p.z-o.z-1))<=r)breakPanel(o,true)
  }
  function hit(o){
    if(!o.gone&&resistance[o.kind]&&o.breakable&&(o.hits=(o.hits||0)+1)>=resistance[o.kind])breakPanel(o)
  }
  function control(dt){
    if(m.t>=4&&m.t-dt<4&&lastNotice<0)station('For your safety, stay clear of the tracks.')
    const n=[0,0]
    for(const p of m.flags){
      const c=p.count
      c[0]=c[1]=0
      for(const a of m.units)if(a.hp&&!a.down&&inside(a,p))c[a.team]++
      const net=clamp(c[1]-c[0],-spec.cap,spec.cap)
      if(net)p.bar=clamp(p.bar+net*dt/spec.capture,-1,1)
      else if(!c[0]){
        const goal=p.owner==null?0:p.owner*2-1
        p.bar+=clamp(goal-p.bar,-dt/spec.capture,dt/spec.capture)
      }
      const old=p.owner
      if(Math.abs(p.bar)<1e-8)p.bar=0
      if(Math.abs(p.bar)>=1-1e-8){p.bar=Math.sign(p.bar);p.owner=Number(p.bar>0)}
      else if(old!=null&&p.bar*(old*2-1)<=0)p.owner=null
      if(old!==p.owner){
        if(p===hall&&old!=null)stats.longest=Math.max(stats.longest,m.t-p.since)
        event('FlagOwnerChanged',{flag:p.id,owner:p.owner,previous:old})
        p.since=m.t
        for(const a of m.units)if(a.hp&&a.team===Number(net>0)&&inside(a,p)){
          a.score+=p.owner==null?100:200
          if(a.human&&m.report&&p.owner!=null)m.report.captures++
        }
      }
      if(p.owner!=null)n[p.owner]++
    }
    if(hall.owner!=null){
      const hold=m.t-hall.since
      stats.longest=Math.max(stats.longest,hold)
      if(!field.armed&&hold>=spec.hold){
        field.armed=true;event('BreachActivated',{flag:'B'})
      }
    }
    const dark=m.t>=spec.blackout&&m.t<spec.blackout+spec.duration
    if(field.dark!==dark){
      field.dark=dark;event('LightingChanged',{dark})
      station(dark?'Emergency power active. Follow the amber lights.':'Station power restored.')
    }
    let expired=false
    for(const b of outages)if(m.t>=b.until){outages.delete(b);expired=true}
    if(expired)switchLights()
    if(n.includes(3))stats.sweep+=dt
    for(let i=0;i<2;i++){
      const rate=spec.bleed[n[1-i]]
      if(rate!==m.loss[i])event('BleedChanged',{team:i,rate})
      m.loss[i]=rate
      m.tickets[i]=Math.max(0,m.tickets[i]-rate*dt/60)
      if(m.tickets[i]<1e-7)m.tickets[i]=0
    }
    if(m.t>=spec.limit-1e-7||!m.tickets[0]||!m.tickets[1]){
      m.winner=Math.abs(m.tickets[0]-m.tickets[1])<1e-6?2:Number(m.tickets[1]>m.tickets[0])
      event('MatchEnded',{winner:m.winner,tickets:m.tickets.slice(),...stats})
    }
  }
  Object.assign(field,{inside,log,stats,bases,mates,death,available,choose,deploy,enter,control,safe,blast,hit,
    outageAt,lightRevision:0,
    canRefill,dark:false,armed:false,open:false,tickets,front:spec.front,grace:spec.grace,limit:spec.limit})
  m.field=m.metro=field
  return field
}
