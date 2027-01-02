import {bandWidth,registerLandscape} from './landscapes.js'
import {clamp} from './config.js'
import {boxField} from './box-field.js'
import {gridNavigation} from './navigation.js'
import {rush} from './rush.js'
import {rushStatus} from './rush-hud.js'
import {trajectory} from './field-artillery.js'
import {barrage} from './barrage.js'
import {destruction} from './destruction.js'
import {siegeDamage,siegeAcoustics} from './starfall-siege.js'
import {passage} from './passage.js'
import {terrain,backdrop,fortPlan} from './starfall-art.js'
import {siegeHistory,bridgeGuide} from './starfall-chart.js'
import {terraces} from './terraces.js'
import {wallWalk,patrolLoop} from './wall-walk.js'
import {planScale as k,onPlan,widthAt,bastions,circuit,crest,strips,roofs,merlons,crossings} from './starfall-fort.js'
import {kill} from './rules.js'
import {altitude} from './elevation.js'
export {step} from './rush.js'

const X=5*bandWidth
const point=(x,y)=>({x:X+x*k,y:y*k})
const ramp=(y,start,length)=>clamp((y-start)/length,0,1)
const scaledPath=path=>path.map(onPlan)
const scaledBastions=bastions.map(b=>({...b,origin:onPlan(b.origin),length:b.length*k,
  width:b.width*k,pads:b.pads.map(scaledPath)}))
const upper=terraces(scaledBastions)
const entries=bastions.map(b=>{
  const [x,y]=b.origin,[dx,dy]=b.axis
  return {...point(x+dx*(b.length+3),y+dy*(b.length+3)),stage:b.stage}
})
const fixedDeck=[...strips,...roofs,...crossings.flatMap(b=>[b.platform,...b.aprons])].map(scaledPath)
const islands=terraces(crossings.map((b,stage)=>({stage,pads:[b.platform,b.aprons[1]].map(scaledPath),top:crest})))
const waypoints=circuit.map(([x,y])=>({...point(x,y),wall:true}))
function floor(x,y){
  const dx=(x-X)/k
  y/=k
  if(y>68&&y<72&&Math.abs(dx)<4)return 4-Math.min(1.45,(4-Math.abs(dx))*.5)
  if(dx< -22&&dx> -28&&y>123&&y<130)
    return 4+6*ramp(y,127,18)+Math.min(1,(y-123)*.32,(130-y)*.3,(3-Math.abs(dx+25))*.42)
  if(y>256||Math.abs(dx)>=34){
    const region=upper.find(x-X,y*k)
    if(region)return region.z(x-X,y*k)
  }
  if(dx>22&&dx<28&&y>101&&y<155)return 4-4*ramp(y,101,10)+10*ramp(y,135,20)
  return 4+6*ramp(y,127,18)-6*ramp(y,185,18)
}
const planFloor=(x,y)=>floor(X+(x-X)*k,y*k)
const release=registerLandscape(X,{floor,dry:()=>true})
if(import.meta.hot)import.meta.hot.dispose(release)

function layout(){
  const boxes=[]
  function add(kind,x,y,w,d,h,z=planFloor(X+x,y),raised=false){
    const b={kind,...point(x,y),w:w*k,d:d*k,h,z,raised}
    boxes.push(b)
    return b
  }
  for(const s of [-1,1]){
    // Protected deployment bays, staggered traversal cover.
    for(const y of [-36,24,44,88,172,206,254])add('revetment',s*15,y,15,2,2.65)
    for(const y of [-24,-11,12,64,82,117,146,166,218,230,251]){
      const x=y===117?12:y===64?24:y===146?15:y===230?20:9
      add('bags',s*x,y,5,2,1.25)
    }
    for(const y of [-29,-5,17,54,72,96,180,212,243,268])add('crate',s*30,y,4,4,2.4)
    for(const y of [-17,6,80,151,234])add('crate',s*6,y,3,2,1.55)
    for(let i=0;i<7;i++)add('rampart',s*(37-i),49+i*3,11,3,6+i*.25)
    // Covered approaches share the curtain with the gatehouse and mine.
    add('arch',s*12.5,132,11,12,5,12,true)
    add('rampart',s*34,128,4,54,18,-1)
    for(const y of [184,206,235,253])add('bags',s*47,y,8,2,1.25)
    if(s<0)add('house',s*51,220,9,14,7)
    else{
      for(const side of [-1,1]){
        add('pier',51+side*4,220,1,14,5)
        for(const end of [-1,1])add('pier',51+side*2.7,220+end*6.5,1.6,1,5)
      }
      add('barracksRoof',51,220,9,14,1,9,true).breakable=true
    }
    for(const y of [-37,-21,-5])add('bags',s*(y===-21?40:34),y,9,2,1.25)
    add('house',s*33,239,12,48,9)
    add('roof',s*24,239,6,48,.6,8.6,true)
    for(let y=216;y<=262;y+=6)add('column',s*21,y,1.1,1.1,4.6)
    add('house',s*23,277,25,8,8)
  }
  // Hollow demi-lune. A protected nose, side doors and a rear bridge.
  for(let i=0;i<10;i++){
    const w=3+i*2.65,y=49+i*2
    if(i<3)add('ravelin',0,y,w,2,6+i*.18)
    else{
      add('ravelin',0,y,w,2,2+i*.18,8,true)
      for(const s of [-1,1]){
        const x=s*(w/2-1.15)
        if(i>=6&&i<=7)continue
        if(i===4||i===5){
          add('sill',x,y,2.3,2,1)
          add('lintel',x,y,2.3,2,1.95,6.05,true)
        }else add('pier',x,y,2.3,2,4)
      }
    }
  }
  Object.assign(add('drawbridge',0,70,8,4,.18,3.82,true),{deck:'bridge',breakable:true})
  for(const s of [-1,1])add('bridgeRail',s*4,70,.48,4,1.08).breakable=true
  for(const b of bastions){
    const [x,y]=b.gun,[u,v]=b.post
    add('emplacement',x,y,7,7,2.15,b.top)
    const [sx,sy]=b.spawn
    for(const sign of [-1,1]){
      add('bags',sx+sign*6,sy,5,1.7,1.18,b.top)
      add('crate',sx+sign*7,sy+5,3,3,2,b.top)
    }
    add('bags',u+Math.sign(u)*4,v-1,5,1.7,1.15,b.top)
    const [dx,dy]=b.axis
    for(const sign of [-1,1])for(let j=.5;j<b.length;j++){
      const cx=b.origin[0]+dx*j-sign*dy*5
      const cy=b.origin[1]+dy*j+sign*dx*5
      add('rail',cx,cy,dx?1:.5,dy?1:.5,(b.top-b.base)*j/b.length+1,b.base)
    }
  }
  // The gate leaf can fall without removing support under the wall walk.
  for(const s of [-1,1])add('pier',s*5.5,133,3,20,12.9,3)
  add('gate',0,133,8,20,3.9,12,true)
  const door=add('portcullis',0,124,8,2,8,4)
  door.breakable=true
  add('breastwork',-25,126.5,6,1.2,8,3.8).breakable=true
  // Casemate overlooking the west arch. Sills follow the rising causeway.
  add('rampart',-25,132,14,12,4,11.8,true)
  add('pier',-31,132,2,12,8.8,3)
  for(const y of [127,129,131,133,135,137]){
    if(y===127||y===133||y===137)add('pier',-19,y,2,2,8.8,3)
    else{
      const z=planFloor(X-19,y)
      add('sill',-19,y,2,2,z-2,3)
      add('lintel',-19,y,2,2,9.55-z,z+2.25,true)
    }
  }
  for(const s of [-1,1])add('pier',-25+s*4,127,2,2,8.8,3)
  add('tower',0,250,8,8,11)
  add('fountain',0,239,5,5,1.05)
  add('bags',0,-2,5,2,1.35)
  add('crate',0,157,4,3,1.5)
  for(const x of [20,30])add('rampart',x,128,4,54,18,-1)
  add('vault',25,123,6,28,13,4,true)
  for(let i=0;i<7;i++)add('vault',25,138+i*2,6,2,12-i,6+i,true)
  add('rock',23.1,119,2.2,2,4,0)
  add('rock',26.9,134,2.2,2,4,0)
  const plug=add('plug',25,127,6,1,4,0)
  for(const b of boxes){
    if(b.y>=101*k&&b.y<=155*k&&['gate','vault','arch','rampart'].includes(b.kind))
      b.h=Math.min(b.h,crest-b.z-(['rampart','gate'].includes(b.kind)?.45:.06))
  }
  const spans=crossings.map(({id,side,mid,end,y},i)=>{
    const span=add('timberSpan',side*mid,y,12,6,.52,crest-.52,true)
    const post={...point(side*end,y),wall:true}
    const home={...point(side*crossings[i].start,y),wall:true}
    for(const s of [-1,1])add('bags',side*end,y+s*4.6,4,1.4,1.24,crest,true)
    return Object.assign(span,{id,side,index:i,post,home,deck:'span',breakable:true})
  })
  const wall=wallWalk({x:X,top:crest,strips:fixedDeck,entries,spans,landings:scaledBastions.flatMap(b=>b.pads),
    bounds:{y:210*k,halfLength:140*k,halfWidth:155*k,spacing:k}})
  wall.slabs(boxes)
  for(const {x,y,yaw} of merlons){
    if(y===131&&Math.abs(x)<4){
      add('battlement',x,y,2.8,1.44,1.38,crest,true).breakable=true
      continue
    }
    for(const k of [-.78,0,.78])
      add('merlon',x+k*Math.cos(yaw),y-k*Math.sin(yaw),1.24,1.24,1.38,crest,true)
  }
  const view={x:X,y:157*k,halfWidth:190*k,halfLength:235*k,scale:(w,h,z=1)=>Math.min(w/380,(h-24)/478)*z/k,miniScale:w=>w/100}
  const field=boxField({...view,boxes,floor,levels:true,area:(x,y,feet)=>y>=-56*k&&y<=275*k&&Math.abs(x)<=widthAt(y/k)*k||!!upper.find(x,y)||feet>=crest-.32&&wall.onDeck(x+X,y)})
  const bridge=boxes.find(b=>b.kind==='drawbridge')
  const navFloor=(x,y)=>!bridge.gone&&Math.abs(x-X)<4*k&&y>=68*k&&y<=72*k?4:floor(x,y)
  field.nav=gridNavigation({...view,y:141*k,halfWidth:150*k,halfLength:202*k,spacing:k,clear:field.clear,floor:navFloor,cacheSize:96})
  field.panels=[door,...boxes.filter(b=>b!==door&&b.breakable)]
  field.spans=spans
  field.ring=wall
  field.wallNav=wall.attach(field)
  function site(s,team,y){
    const x=s*15,pads=[]
    // The south revetment covers the middle three rows. Add a rear
    // rank inside the playable edge so both 16-person waves fit.
    const rows=!team&&y===-33?5:4
    for(let i=-4;i<=4;i++)for(let j=0;j<rows;j++){
      const q=point(x+i*1.6,y+(team?1:-1)*j*1.6)
      if(field.clear(q.x,q.y,.7))pads.push(q)
    }
    return {...point(x,y),id:s<0?'W':'E',team,hq:true,name:s<0?'Sea flank':'East flank',pads}
  }
  const stages=[
    ['Glacis',0,-33,42,24,14,[-18,-12],[-16,13]],
    ['Ravelin',78,35,97,22,16,[-21,60],[-18,85]],
    ['Gatehouse',160,101,188,24,16,[-12,132],[-4,175]],
    ['Belfry',240,186,257,20,18,[-11,220],[-18,247]]
  ].map(([name,y,from,to,w,d,front,rear],i)=>{
    // Both approaches reach their device before crossing the defender line.
    const targets=[-1,1].map(s=>{
      const q=point(s*9,y+[-2,-2,-3,-3][i])
      return {...q,z:floor(q.x,q.y)}
    })
    const posts=[]
    for(const x of [-8,-4,0,4,8])for(const dy of [-5,0,5]){
      const q=point(x,y+dy)
      if(field.clear(q.x,q.y,1))posts.push(q)
    }
    const zones=([x,y])=>[-1,1].map(s=>point(s*x,y))
    return {...point(0,y),id:'ABCD'[i],name,w:w*k,d:d*k,from:from*k,to:to*k,min:(from-8)*k,max:(to+7)*k,floor:planFloor(X,y),posts,targets,
      via:[-1,1].map(s=>point(s*[19,19,12,24][i],[-14,68,142,227][i])),
      sites:[from,to].map((v,t)=>[-1,1].map(s=>site(s,t,v))),
      guns:[{...point(-46,-64),z:8.29,length:5.34,yaw:0,pitch:.52},
        {...point(...bastions[2].gun),z:19.25,length:5.14,yaw:Math.PI,pitch:.42}],
      zones:[zones(rear),zones(front)]}
  })
  for(const p of stages){
    p.shelters=[]
    for(const b of boxes){
      if(!['bags','revetment','crate','pier'].includes(b.kind)||b.y<p.min||b.y>p.max||b.z>=crest)continue
      for(const s of [-1,1]){
        const q={x:b.x,y:b.y+s*(b.d/2+1)}
        if(q.y>=p.min&&q.y<=p.max&&field.clear(q.x,q.y,.6))p.shelters.push(q)
      }
    }
  }
  // The two crossfire positions make the gate the longest approach.
  // The shared Rush transition restores the normal reserve cap at D.
  Object.assign(stages[2],{reinforcements:112,reserveCap:178})
  for(const [j,b] of bastions.entries()){
    const [x,y]=b.spawn,pads=[]
    for(let dx=-3;dx<=3;dx+=1.5)for(const dy of [-3,-1.5,0,1.5,3]){
      const q=point(x+dx,y+dy)
      if(field.clear(q.x,q.y,.6)&&floor(q.x,q.y)===b.top)pads.push(q)
    }
    stages[b.stage].sites[1].push({...point(x,y),id:'B'+(j+1),hq:true,team:1,name:b.name+' bastion',pads,guard:8+j})
  }
  Object.assign(field,{view,point,floor,upper,backdrop,markers:{distance:140,height:3,unit:45,medic:22},
    assignSite(a,p,list){
      if(!a.team||p.i<2)return
      if(!a.human&&(a.i===16||a.i===17)){
        const post=list.find(s=>s.guard===(p.i===2?(a.i===16?8:12):10))
        if(post)return post
      }
      return (!a.human&&list.find(s=>s.guard===a.i))||list[(a.i+a.deaths)%2]
    },
    terrain:terrain(X,boxes,planFloor),brief:t=>t?'Defend both targets. Hold E to disarm. Seal the east tunnel.':'Hold E to arm both targets. Guard each fuse until it blows. Save tickets.',
    constrain(a,p){
      const x=a.x-X,y=a.y
      if(p.i>=2&&(upper.find(x,y)?.stage<=p.i||wall.constrain(a)))return
      const by=clamp(y,stages[0].min,p.max),width=widthAt(by/k)*k
      const bx=clamp(x,-width,width)
      if(bx===x&&by===y)return
      const edge=p.i>=2&&upper.nearest(x,y,p.i,(x-bx)**2+(y-by)**2)
      a.x=X+(edge?edge[0]:bx)
      a.y=edge?edge[1]:by
    }})
  return {field,stages,plug}
}

export function create(options={}){
  const {field,stages,plug}=layout()
  const {ring:wall,spans}=field
  siegeAcoustics(field)
  const m=rush(options,field,stages,{tickets:245,bonus:84,cap:158,waves:[6,18],attackClearance:12,squadRadio:true})
  siegeDamage(m)
  const tunnel=field.passage=passage(m,plug,{stage:2,handles:[point(25,125.5),point(25,128.5)]})
  field.aimBattery=trajectory
  const guns=field.barrage=barrage(m)
  field.finale={duration:4.8,audio:true,camera:t=>{
    const s=clamp((t-.17)/.83,0,1),u=s*s*(3-2*s)
    return {...point(-13-23*u,224-138*u),z:20+175*u,yaw:.46-.28*u,pitch:.18-1.413*u,roll:0,fov:51+18*u}
  }}
  const [door]=field.panels
  const panel=kind=>field.panels.find(b=>b.kind===kind)
  const bridge=panel('drawbridge'),west=panel('breastwork'),roof=panel('barracksRoof')
  const repairTime=25
  const outside=(a,b)=>!!islands.find(a.x-X,a.y,b.index)&&wall.contains(a)
  field.history=siegeHistory(m,fortPlan)
  field.guide=bridgeGuide(m,bridge,outside)
  const siege={hits:1,blastHits:{siege:1,default:0},volume:true,material:'stone',blocks:false}
  const damage=destruction(m,field,{targets:field.panels,
    types:{portcullis:{...siege,hits:2,material:'wood'},breastwork:siege,barracksRoof:siege,
      drawbridge:{...siege,material:'wood'},battlement:siege,
      timberSpan:{...siege,material:'wood',hits:2,blastRadius:4,blastHits:{siege:2,C4:2,at:2,default:1}}},
    onBreak(o,explosion,source){
      if(o.kind==='timberSpan'){
        field.history.log(o.id+' bridge collapsed',o,'bridge')
        field.wallNav.refreshBox(o)
        for(const a of m.units)if((a.hp||a.down)&&a.x>o.l&&a.x<o.r&&a.y>=o.s&&a.y<=o.n&&altitude(a)>=crest-.33)
          kill(m,a,source,'Bridge collapse')
        field.notice={source:'RUSH',text:o.id+' bridge down · repairs in '+repairTime+'s',until:m.t+5}
        return
      }
      if(o===bridge){
        for(const rail of field.panels)if(rail.kind==='bridgeRail')rail.gone=true
        field.nav.refreshBox(o)
      }else if(o.kind==='battlement')field.wallNav.openBox(o)
      else if(!o.raised)field.nav.openBox(o)
      const text={portcullis:'Gate breached · centre open',breastwork:'West breach open',drawbridge:'Bridge down · use flanks',
        battlement:'Parapet hit',barracksRoof:'East barracks exposed'}[o.kind]
      if(o.kind!=='battlement')field.history.log(text,o,'breach')
      field.notice={source:'RUSH',text,until:m.t+5}
    }})
  field.supportTarget=(p,team)=>{
    const target=(x,y,z)=>({...point(x,y),z,kind:'siege'})
    if(p.i===1&&team&&!bridge.gone)return target(0,62.8,4.4)
    if(p.i===2){
      if(!team&&door.hits&&!west.gone)return target(-25,125,7)
      if(!team&&door.gone&&field.panels.some(b=>b.kind==='battlement'&&!b.gone))return target(0,131,17)
      if(!team&&!door.gone)return target(0,122,6)
    }
    if(p.i===3&&!team&&!roof.gone)return target(51,220,10)
    if(p.i>=2&&team){
      const b=spans.find(b=>!b.gone&&m.t-(b.repairedAt??-Infinity)>35&&
        m.units.some(a=>a.hp&&!a.team&&outside(a,b)))
      if(b)return {x:b.x,y:b.y,z:crest+.15,kind:'siege',span:b.id}
    }
  }
  field.blast=damage.blast
  field.barrageImpact=q=>{
    if(q.kind==='siege')damage.blast(q,4)
    else field.blastProps(q,5)
  }
  let bell=0
  // One lookout per bastion. Release the posts when the point needs help.
  const patrol=patrolLoop(waypoints)
  const lookouts=bastions.map(b=>({...point(...b.post),stage:b.stage}))
  const entered=new WeakMap()
  const sorties=new WeakMap()
  field.approach=(a,p,lane)=>{
    if(p.i>=2&&wall.contains(a)){
      const warning=guns.salvo?.targets.find(q=>q.span)
      if(warning){
        const b=spans.find(b=>b.id===warning.span)
        if(Math.abs(a.x-b.x)<12&&Math.abs(a.y-b.y)<4)
          return (a.x-b.x)*b.side>0?b.post:b.home
      }
      const cut=spans.find(b=>b.gone&&outside(a,b))
      if(cut)return cut.post
    }
    const escape=guns.escape(a)
    if(escape&&!wall.contains(a))return escape
    if(m.rush.progress<.75){
      if(p.i===1&&a.team&&a.i===6)return point(0,58)
      if(p.i===1&&!a.team&&a.i>=12&&a.i<16&&a.y<73*k){
        const x=(a.x-X)/k
        if(Math.abs(x)<4&&a.y>59*k)entered.set(a,a.deaths)
        if(!entered.has(a)||entered.get(a)!==a.deaths)return point(0,62)
        if(!bridge.gone)return point(0,74)
        // Split the squad between the portals once the bridge falls.
        const side=(a.i%2?1:-1)
        return point(side*14,a.y<64*k&&Math.abs(x)<11?62:74)
      }
      if(p.i===2&&a.team&&a.i===6)return point(-21,130)
      if(p.i===2&&!a.team&&a.i>=8&&a.i<12&&a.y<144*k)
        return point(west.gone&&(a.i%2||!door.gone)?-25:door.gone?0:-12,145)
    }
    if(p.i>=2&&m.rush.progress<.75){
      if(a.i===16||a.i===17){
        const b=spans[(p.i-2)*2+a.i-16]
        let trip=sorties.get(a)
        if(!trip||trip.b!==b||trip.life!==a.deaths){
          trip={b,life:a.deaths,back:false}
          sorties.set(a,trip)
        }
        if(!b.gone){
          const goal=trip.back?b.home:b.post
          if(wall.contains(a)&&Math.hypot(a.x-goal.x,a.y-goal.y)<2)trip.back=!trip.back
          return trip.back?b.home:b.post
        }
      }
      // Leave at least one fixed post in each sector. Patrol from a manned
      // bastion, never pull the attack wave away from its capture zone.
      if(a.team&&a.i===(p.i===2?8:9)&&wall.contains(a))return patrol(a,p.i===2?1:-1)
      if(!a.team&&a.i===15)return patrol(a,-1)
    }
    if(a.team&&p.i>=2&&m.rush.progress<.75){
      const index=a.i-8
      const post=lookouts[index]
      if(post?.stage===p.i)return post
    }
    const route=tunnel.goal(a)
    if(route)return route
    if(p.i===2&&Math.abs(a.x-plug.x)<3&&a.y>plug.n)return
    const via=p.via[lane]
    return !a.team&&a.y<via.y-1?via:null
  }
  field.captured=()=>{guns.reset();tunnel.reset(true)}
  field.afterStep=(m,dt,staging)=>{
    for(const b of spans)if(b.gone&&m.t>=b.brokenAt+repairTime){
      Object.assign(b,{gone:false,hits:0,brokenAt:null,repairedAt:m.t})
      field.wallNav.refreshBox(b)
      field.history.log(b.id+' bridge restored',b,'repair')
      field.notice={source:'RUSH',text:b.id+' bridge restored',until:m.t+4}
    }
    if(m.winner!=null)for(const delay of [0,1.32,2.64])
      m.fx?.tool?.({...point(0,250),z:19},m.t+delay,'bell',false)
    if(staging||m.t<m.rush.until||m.winner!=null){guns.reset();return}
    if(m.rush.index===3&&bell<3&&m.t>=m.rush.until+bell*2.6){
      m.fx?.tool?.({...point(0,250),z:17},m.t,'bell',false)
      bell++
    }
    guns.update()
    // One spatial warning per projectile, without modifying its flight.
    for(const q of guns.salvo?.targets??[])if(!q.whistled&&q.at-m.t<.71){
      q.whistled=true
      m.fx?.tool?.({...q,z:q.z+4},m.t,'shellFall',false)
    }
    const open=!!plug.gone
    tunnel.update(dt)
    if(!!plug.gone!==open)field.history.log(open?'East tunnel sealed':'East tunnel opened',plug,open?'counter':'breach')
  }
  field.status=(c,m,w,h)=>{
    rushStatus(c,m,w,h)
    guns.status(c,w,h)
    tunnel.status(c,w,h)
    const b=spans.find(b=>b.gone&&outside(m.me,b))??
      spans.find(b=>b.gone&&Math.hypot(m.me.x-b.x,m.me.y-b.y)<38)
    if(b){
      c.save();c.fillStyle='#142532e8';c.fillRect(w/2-135,130,270,23)
      c.fillStyle='#ffda82';c.font='bold 12px sans-serif';c.textAlign='center'
      const tip=field.guide.tip(b)
      c.fillText(b.id+' BRIDGE  /  REPAIR '+Math.ceil(b.brokenAt+repairTime-m.t)+' s'+(tip?'  ·  '+tip:''),w/2,146,260)
      c.restore()
    }
  }
  return m
}
