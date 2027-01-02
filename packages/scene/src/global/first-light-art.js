import {cabinPoint} from './insertion-flight.js'
import {deckPrints} from './first-light-outfit.js'
import {trunkFittings,hatch,indicator} from './first-light-trunk.js'
import {glazed,roofs} from './first-light-island.js'
import {drawAssaultLadders} from './assault-ladders.js'
import {bridgeDisplays} from './first-light-bridge.js'
import {shipSigns} from './first-light-signs.js'
import {shell,galleries} from './first-light-hull.js'
import {markings,island,sweep,airPark} from './first-light-deck.js'
import {occlusion} from './visibility.js'
import {shipState,endSeconds,wreckHeat} from './first-light-systems.js'
import {fittings,mechanisms} from './first-light-cabins.js'
import {vehicle} from './fleet-models.js'
import {escort} from './naval-group.js'
import {dawn} from './first-light-sky.js'
import {drawLadders} from './recovery-ladders.js'
import {altitude} from './elevation.js'

const escorts=[{x:-144,y:118,length:136,beam:16},{x:166,y:260,length:136,beam:16},
  {x:-236,y:-96,length:182,beam:27,supply:true}]
const steel=0x566577,ink=0x202f41,light=0xbacbd2,yellow=0xffb51e,orange=0xe5571e,teal=0x288482
// Build one silhouette per sector. The overlay still draws units and flags live.
const charts=new WeakMap()
function chart(field){
  const sectors=[new Path2D(),new Path2D(),new Path2D(),new Path2D()]
  sectors[0].rect(-37,-163,74,101)
  const bridge=sectors[1]
  bridge.rect(5,-62,30,50)
  bridge.rect(5,-12,8,34)
  bridge.rect(-1,-8,6,30)
  sectors[2].rect(-26,22,52,55)
  sectors[3].rect(-21,77,42,72)
  const cover=new Path2D(),sam=new Path2D()
  for(const b of field.boxes){
    if(b.kind==='wall'&&b.d>2||b.kind==='step')continue
    const path=b.kind==='sam'?sam:cover
    path.rect(b.x-field.view.x-b.w/2,b.y-b.d/2,b.w,b.d)
  }
  const result={sectors,cover,sam}
  charts.set(field,result)
  return result
}
export function backdrop(c,m,selected,route,w,h,{k,x,y}){
  c.fillStyle='#0c3346';c.fillRect(0,0,w,h)
  c.save();c.translate(x(m.field.view.x),y(0));c.scale(k,-k)
  const {sectors,cover,sam}=charts.get(m.field)??chart(m.field)
  for(const p of m.flags){
    c.fillStyle=p.i===m.rush.index?'#506878':'#233e50'
    c.fill(sectors[p.i])
    if(p.i===m.rush.index)for(const q of p.targets){
      c.fillStyle=q.destroyed?'#182833':q.armedAt!=null?'#ff6c45':'#ffbe4166'
      c.fillRect(q.x-m.field.view.x-2.35,q.y-2.35,4.7,4.7)
    }
  }
  c.fillStyle='#122b3e';c.fill(cover)
  c.fillStyle=m.rush.index?'#122b3e':'#ff7355';c.fill(sam)
  if(m.rush.index===1)for(const r of m.field.assaultRoutes){
    c.fillStyle=r.built===1?'#77efcc':'#ffc944'
    c.fillRect(r.x-m.field.view.x-1,r.y-.72,1+4*r.built,1.44)
  }
  if(!m.rush.index){
    c.fillStyle='#ffc944'
    for(const ladder of m.field.ladders)c.fillRect(ladder.x-m.field.view.x-1.2,ladder.y-1.5,2.4,3)
  }
  c.restore()
  if(w<280||h<330)return
  // Annotate the ship profile only at overview scale, outside the playable area.
  const line=x(m.field.view.x+40)
  if(line+104>w||k>h/280)return
  c.save()
  c.textAlign='left';c.textBaseline='middle'
  for(const p of m.flags){
    const py=y(p.y)
    c.fillStyle=p.i===m.rush.index?'#ffce68':p.owner===0?'#70d8ca':'#92acc1'
    c.fillRect(line,py-1,11,2)
    c.font='bold 12px sans-serif'
    c.fillText('0'+(p.i+1)+'   '+p.name.toUpperCase(),line+16,py-6,w-line-18)
    c.font='10px sans-serif'
    const pair=p.targets.map(q=>q.id+' '+(q.destroyed?'×':q.armedAt==null?'○':Math.max(0,Math.ceil(q.detonate-m.t))+'s'))
    c.fillText(p.owner===0?'CLEARED':p.i===m.rush.index?pair.join('   '):'LOCKED',line+16,py+9)
  }
  c.restore()
}
export function terrain(X,boxes,floor,limits,ladders,axis,landing,stages,panels){
  const shipSpeed={value:1},fleetTravel={value:0}
  function interior(g,below){
    const box=(x,...args)=>g.box(X+x,...args)
    for(let i=below?22:-62;i<(below?149:22);i++){
      const y=i+.5,h=floor(X,y),w=limits(y),cx=axis(y)
      const roof=!below&&roofs.find(([lo,hi])=>i>=lo&&i<hi)
      const top=roof?roof[2]:below?h+6.7:i< -52?17.1:15.55
      const stair=h!==floor(X,i),bridge=i>=-40&&i<-12
      if(!below&&i>=-12)break
      if((below||i>=-56)&&(!stair||below)){
        box(cx,y,h-.31,w*2,1.02,.62,stair?0x677887:bridge?0x354455:0x465662)
        if(stair)box(cx,i+.06,h+.01,2*w,.09,.03,0x99a7b0)
      }
      for(const s of [-1,1]){
        const edge=cx+s*w
        if(i< -56){
          if(s>0)box(edge,y,16.48,.18,1.01,.98,steel)
          continue
        }
        if(s<0&&i< -53)continue
        if(!stair||below)box(edge-s*.46,y,h+.02,.23,1,.04,yellow)
        if(stair&&below){
          box(cx+s*3.6,y,h+.05,.16,1,.09,yellow)
          box(edge-s*.47,y,h+1,.14,1.2,.14,orange)
        }
        const bottom=Math.min(15.8,h-1)
        if(glazed(s,i)){
          box(edge,y,(bottom+h+1)/2,.6,1.02,h+1-bottom,0x788994)
          if(i%2===0)box(edge,i,h+2.45,.48,.105,3,ink)
          box(edge,y,h+4.35,.64,1.03,.95,0x758692)
          box(edge,y,h+3.96,.68,1.02,.12,ink)
        }else{
          box(edge,y,(bottom+top)/2,.56,1.02,top-bottom,below?steel:0x788994)
          if(i%4===0){
            box(edge-s*.32,y,h+2.2,.34,.46,4.4,ink)
            box(edge-s*.51,y,h+2.5,.09,.26,1.4,i>77?orange:teal)
          }
        }
      }
      if(below&&i<30){
        box(-6.5,y,top,39,1.04,.45,ink)
        box(23.5,y,top,5,1.04,.45,ink)
      }else if(below)box(cx,y,top,w*2+1,1.04,stair?.74:.45,ink)
      if(i>=-40&&i%5===0&&(i<22||i>=30)){
        box(cx,y,top-.28,w*2,.4,.33,steel)
        if(![-30,-20,40,55,70,100,120,140].includes(i))
          for(const s of [-1,1])box(cx+6*s,y,top-.48,3.6,.46,.1,ink)
      }
    }
    if(!below){
      for(const [i,[lo,hi,z]] of roofs.entries()){
        box(24,(lo+hi)/2,z+.25,22.7,hi-lo,.5,0x536572)
        const prev=i?roofs[i-1][2]:20.8
        if(prev!==z)box(24,lo,(z+prev)/2,22.56,.36,Math.abs(prev-z),0x798995)
      }
    }
    if(!below)trunkFittings(g,X)
    fittings(g,X,below)
    props(g,false,below)
    if(!below)return
    box(0,149,6,43,1,8,steel)
    for(const s of [-1,1]){
      box(s*15,52,15.1,1,43,.5,orange)
      for(let i=0;i<6;i++)box(s*(17+i*.55),119,9,.37,49,.38,i%2?orange:light)
    }
  }
  function build(g){
    drawLadders(g,ladders,{reach:92})
    props(g,true)
  }
  function props(g,deck,below,only){
    for(const b of only?[only]:boxes){
      if(!only&&b.breakable||b.kind==='platform'||b.kind==='hatch'||b.kind==='coaming'||b.kind==='landingDeck')continue
      if((b.y<-62)!==deck||b.kind==='wall'&&b.d>2)continue
      if(!deck&&(b.y>=22)!==below)continue
      const {x,y,z,w,d,h,kind}=b
      const part=(dx,dy,dz,...args)=>g.box(x+dx,y+dy,z+dz,...args)
      if(kind==='bulkhead'){
        part(0,0,h/2,w,d,h,0x657984)
        if(y>=-56&&y<=-40)for(const s of [-1,1]){
          part(0,s*(d/2+.015),.98,w,.035,.19,teal)
          part(0,s*(d/2+.015),.22,w,.039,.33,ink)
        }
      }else if(kind==='step'||kind==='landing'){
        part(0,0,h/2,w,d,h,steel)
        if(kind==='step')part(0,0,h,w,.07,.03,yellow)
        else for(const s of [-1,1]){
          if(s<0&&b.deck==='gallery32'&&y>52)continue
          part(s*1.75,0,h+1,.09,d,.09,yellow)
          part(s*1.75,0,h+.48,.07,d,.07,yellow)
          for(let i=-d/2;i<=d/2;i+=2)part(s*1.75,i,h+.5,.07,.07,1,yellow)
        }
      }else if(kind==='rail'){
        for(const dz of [.24,.96])part(0,0,dz,w,.1+d,.12,yellow)
        for(let u=-Math.max(w,d)/2;u<=Math.max(w,d)/2;u+=2)
          part(w>d?u:0,w>d?0:u,.52,.11,.11,1.04,steel)
      }else if(kind==='wall'&&y===-62){
        part(0,0,h/2,w,d,h,steel)
        part(0,0,h,w,.58,.12,yellow)
        for(let i=1;i<w;i+=2)part(i-w/2,-.28,.72,.32,.09,1.42,ink,0,0,.42)
      }else if(kind==='turbine'){
        g.tube(x,y,z+2.6,5.6,5.2,d,teal,0,Math.PI/2)
        for(let i=-12;i<=12;i+=3)g.tube(x,y+i,z+2.6,5.95,5.6,.34,0x175251,0,Math.PI/2)
        g.tube(x,y-13,z+2.6,2,2,2,light,0,Math.PI/2)
        part(0,0,.32,6,26,.64,ink)
        for(const s of [-1,1]){
          g.tube(x+s*2.25,y-13,z+2.95,.35,.35,5.6,orange)
          g.tube(x+s*2.25,y-13.22,z+2.85,1,1,.2,ink,0,Math.PI/2)
          for(let i=0;i<6;i++)part(s*2.25+.39*Math.sin(i*Math.PI/3),-13.4,2.85+.39*Math.cos(i*Math.PI/3),.18,.22,.18,yellow)
        }
      }else if(kind==='hoist'){
        // Cable drum, twin falls and a slung pallet beneath the bridge crane.
        for(const s of [-1,1]){
          g.tube(x+s*.31,y,13.52,.068,.068,1.67,light)
          g.tube(x+s*.29,y-.32,12.63,.23,.23,.14,ink,0,Math.PI/2)
          part(s*.56,0,2.82,.063,.073,1.64,yellow,0,0,-s*.61)
          part(s*.96,0,1.28,.12,d+.06,1.97,yellow)
        }
        part(0,0,3.62,1,.59,.48,yellow)
        part(0,0,.39,w,d,.21,ink)
        part(0,0,1.34,w-.12,d-.12,1.78,0x4c6566)
        for(const dy of [-.76,.76])for(const h of [.62,1.94])part(0,dy,h,w,.07,.09,light)
        part(0,-.77,1.43,.58,.055,.44,yellow)
        part(0,-.81,1.45,.185,.05,.18,ink,0,0,.785)
      }else if(kind==='jet'){
        // Folded outer panels keep the aircraft inside its cover footprint.
        const span=w/2-.27,len=d/13.7,paint=y>0?0x83949d:0xa6b6bd
        const aft=-.052*d,tail=aft-5.91*len
        g.wing(x,y+aft,z,w/11.82,len,.97,paint)
        g.oval(x,y+aft+2.5*len,z+2.4,1.08,3.15*len,1.18,0x153749)
        g.tube(x,y+tail,z+1.45,1.29,1.29,.66,steel,0,Math.PI/2)
        g.tube(x,y+tail-.34,z+1.45,1.04,1.04,.09,ink,0,Math.PI/2)
        for(const s of [-1,1]){
          part(s*span,aft-2.66*len,2.36,.16,2.16*len,1.72,paint,0,.23,-s*.15)
          part(s*(span+.1),aft-2.86*len,3.08,.18,1.97*len,.22,orange,0,.23,-s*.15)
          part(s*.71,aft-4.31*len,2.44,.19,2.16*len,1.48,paint,0,.35,-s*.32)
          part(s*.91,aft-4.48*len,3.02,.22,2.01*len,.21,yellow,0,.35,-s*.32)
          part(s*1.28,aft-5.13*len,1.63,1.63,1.15*len,.16,paint,s*.36)
          part(s*.74,aft+.62,1.75,.48,.8,.62,ink,0,-.16)
        }
        for(const s of [-1,0,1]){
          const px=s*.88,py=aft+(s?-1.82:3.43)*len
          g.tube(x+px,y+py,z+.76,.14,.14,.94,steel)
          g.tube(x+px,y+py,z+.34,.68,.68,.27,ink,0,0,Math.PI/2)
          g.tube(x+px,y+py,z+.34,.32,.32,.3,light,0,0,Math.PI/2)
          for(const k of [-1,1])part(px,py+k*.36,.095,.43,.2,.19,yellow)
        }
        // Tie each main strut down inside the existing aircraft footprint.
        for(const s of [-1,1]){
          const run=span-1.13
          part(s*(.88+run/2),aft-1.82*len,.51,Math.hypot(run,.86),.062,.062,light,0,0,-s*Math.atan2(.86,run))
          part(s*(span-.25),aft-1.82*len,.11,.39,.39,.14,yellow)
          part(s*(span-.12),aft-2.62*len,2.81,.14,1.46,.14,ink,0,.23,-s*.15)
        }
      }else if(kind==='crate'&&y===-26){
        // Geometry for the plotting table and bridge desks is batched together.
        continue
      }else if(kind==='console'){
        if(y<0)continue
        part(0,0,.6,w,d,1.2,ink)
        for(let i=-1;i<=1;i++){
          part(i*w*.29,0,1.21,w*.25,1.4,.18,yellow)
          if(y>90){
            part(i*w*.29,-.32,1.34,w*.27,.48,.4,steel)
            g.tube(x+i*w*.29,y-.59,z+1.38,.36,.36,.1,0xffcc69,0,Math.PI/2)
            part(i*w*.29,-.65,1.43,.022,.02,.15,ink,0,0,i*.53)
          }
          if(i)part(i*w*.29,-1,.89,.42,.08,.18,orange)
          for(let j=0;j<4;j++)part(i*w*.29+(j-1.5)*.19,-.79,1.25,.125,.16,.11,j===3?orange:light)
        }
        part(0,-1.007,.66,1.48,.025,1.02,steel)
      }else{
        part(0,0,h/2,w,d,h,kind==='crate'?0x35567d:kind==='tractor'?orange:steel)
        for(const s of [-1,1])part((w/2-.25)*s,0,h/2,.24,d+.05,h+.04,kind==='shield'?yellow:ink)
        if(kind==='shield'){
          for(const side of [-1,1]){
            part(0,side*.53,1.79,8.55,.09,.115,ink)
            for(const dx of [-3.45,3.45]){
              part(dx,side*.55,.22,.57,.14,.44,ink)
              part(dx,side*.54,1.51,.53,.11,.093,light)
            }
          }
        }
        if(kind==='crate'){
          for(const s of [-1,1]){
            for(const h0 of [.18,1.42])part(0,s*1.51,h0,w,.06,.08,steel)
            part(1,s*1.515,1,.84,.06,.28,light)
            part(-1,s*1.515,.79,.26,.06,1.48,0x274562)
          }
        }
        if(kind==='tractor'){
          // Tow eye, radiator guards, operator seat and beacon.
          part(0,-1.62,.35,.83,.32,.28,ink)
          g.tube(x,y-1.82,z+.33,.21,.21,.3,yellow)
          part(.7,0,1.8,1.9,2,.18,ink)
          part(.7,-.66,2.14,1.06,.23,.68,ink)
          part(-1.22,0,1.79,.92,2,.22,steel)
          part(.7,-.02,1.92,.98,.78,.22,ink)
          part(.7,.4,2.22,1,.16,.78,ink,0,-.18)
          part(.71,-.54,2.2,.61,.085,.065,ink)
          part(.71,-.52,2.03,.078,.078,.41,steel,0,.38)
          for(const dx of [-.62,.62]){
            part(.7+dx,-.65,2.37,.063,.085,.57,steel)
            part(.7+dx,-.65,2.65,.24,.089,.22,light)
          }
          part(0,-1.57,.55,3.78,.18,.22,ink)
          part(0,-1.7,.58,.61,.22,.29,steel)
          part(0,-1.825,.58,.38,.055,.13,ink)
          g.tube(x-1.22,y-.64,z+2,.23,.23,.29,yellow)
          part(.7,.6,2.02,1.9,.36,.75,steel)
          for(const s of [-1,1]){
            part(s*1.55,-1.51,1.22,.45,.08,.22,0xffe884)
            part(s*1.55,-1.57,1.22,.31,.067,.16,light)
            for(let i=-2;i<=2;i++)part(1.998*s,i*.37,1.21,.062,.15,.35,ink,0,.26)
            for(const offset of [-1,1]){
              g.tube(x+s*1.85,y+offset,z+.54,1.08,1.08,.56,ink,0,0,Math.PI/2)
              g.tube(x+s*2.16,y+offset,z+.54,.62,.62,.12,steel,0,0,Math.PI/2)
            }
          }
        }
      }
    }
  }
  // Rotor drive integrates per airframe. Reuse display poses across
  // successive film frames without changing the vehicles in the match.
  const flyby=new WeakMap()
  function transport(v){
    if(!flyby.has(v))flyby.set(v,{...v,seats:[],hp:100})
    return flyby.get(v)
  }
  function draw(g,m,camera,culling,visible,t){
    const end=m.finale??0
    t+=end*endSeconds
    sweep(g,X,(m.flags[1].securedAt??(m.flags[1].owner===0?0:t))*.72)
    for(const side of [-1,1]){
      const flash=Math.sin(t*3)>0
      g.glow(X+side*35,-149,16.62,.46,.46,.46,side<0?0xff4b34:0x50fcab)
      if(flash&&m.flags[1].owner!==0)g.glow(X+24+side*9.4,-25,58,.72,.72,.72,0xff4436)
    }
    for(let j=0;j<10;j++){
      const wave=Math.sin(t*5-j*.77)
      g.box(X+16+.35*wave,-25-j*.52,57.8-j*.08+.08*wave,.09,.62,2.2,j<3?0xf1d998:0x20597a,.46*Math.cos(t*5-j*.77))
    }
    if(!end&&m.t<12){
      // Unarmed deck handlers clear the forward parking apron.
      for(let i=0;i<5;i++){
        const u=t-i*.53
        if(u>8)continue
        const x=X-7-i*1.3,y=-53+i*3+Math.max(0,u)*4.45
        const swing=Math.sin(u*12)
        g.box(x,y,17.04,.46,.33,.64,i%2?orange:yellow,0,-.2)
        g.oval(x,y+.11,17.58,.38,.39,.41,light)
        for(const s of [-1,1]){
          g.box(x+s*.13,y+s*.27*swing,16.44,.18,.22,.87,ink,0,s*.69*swing)
          g.box(x+s*.32,y-s*.18*swing,17.05,.15,.17,.64,steel,0,-s*.86*swing)
        }
      }
      for(let i=0;i<2;i++){
        const x=X+8.54-i,y=-50.75+i*19
        g.glow(x,y,17.54,1.16,1.16,1.16,0xff944c)
        for(let j=0;j<7;j++){
          const u=(t*1.74+j/7)%1
          g.puff(x+u*2.6,y-10*u,17.54+u*.5,1+2*u,.27*(1-u),1+u,0xb1c3c7)
        }
      }
    }
    mechanisms(g,X,m,t,shipState(m))
    drawAssaultLadders(g,m.field?.assaultRoutes)
    if(end&&m.winner===0){
      // Back from the holding pattern. Draw only, never restart flight AI.
      let i=0
      for(const v of m.vehicles)if(v.type==='lift'&&i<3){
        const side=i-1,u=Math.min(1,Math.max(0,(end-.22-i*.027)/.72))
        const left=(1-u)**2,x=side*24+(61+side*5)*left,y=-134-102*left-(side===1?0:19)
        const z=26+25*left+Math.abs(side)*3-floor(X+x,y)
        vehicle(g,Object.assign(transport(v),{x:X+x,y,z,pitch:-.08+.21*u,roll:-.18*(1-u),
          yaw:-.56*(1-u),speed:27*(1-u)}),t,false,16,null,false)
        i++
      }
      for(const [x,y,z] of [[25,-27,42],[12,100,17],[-8,92,16]])for(let i=0;i<15;i++){
        const k=(i/15+end*.68)%1,r=7+22*k
        g.puff(X+x-23*k,y-48*k,z+59*k,r,.86*(1-k),r,0x202936)
        if(i<3)g.glow(X+x+i,y,z+1+Math.sin(i+t*6),6,6,6,orange)
      }
    }else if(m.finale!=null&&m.winner===1){
      for(const v of m.vehicles)if(v.type==='lift'){
        const x=v.pad.x-X
        vehicle(g,Object.assign(transport(v),{x:X+x*2+44+end*75,y:v.pad.y+42-end*35,z:48+end*32,yaw:2.05}),t,false,0,null,false)
      }
    }
    hatch(g,X,m)
    if(m.flags[1].owner!==0){
      for(const x of [7,11]){
        g.box(X+x,-16,17.3,4,.22,2.6,steel)
        for(const z of [16.25,18.31])g.box(X+x,-16.13,z,3.9,.06,.11,yellow)
        g.glow(X+x,-16.19,18.12,.25,.16,.22,0xff4831)
      }
    }
    if(m.flags[2].owner!==0)for(let i=-2;i<=2;i++){
      g.box(X+i*10.4,76.6,12.2,10.41,.37,6.4,steel)
      g.box(X+i*10.4,76.39,10.05,10.2,.12,.17,yellow)
    }
    for(const v of m.vehicles){
      if(v.hp&&v.type==='lift'&&m.t<15){
        const start=v.ropeAt??(5+v.id%2*3)
        const extension=Math.max(0,Math.min(1,(m.t-start+1)*1.65,(15-m.t)*1.6))
        for(const s of [-1,1]){
          const {x,y,z:top}=cabinPoint(v,s*2,0,2.88)
          const length=extension*(top-16.04)
          const arm=cabinPoint(v,s*1.75,0,2.88)
          const lamp=m.t<start?orange:0x56ffbb
          g.box(arm.x,arm.y,arm.z,.68,.12,.14,steel,v.yaw,v.pitch,v.roll)
          g.box(x,y,top,.15,.21,.16,lamp,v.yaw)
          g.glow(x,y,top,.45,.6,.47,lamp)
          if(length>.02){
            g.tube(x,y,top-length/2,.065,.065,length,ink)
            g.tube(x,y,top-length+.13,.084,.084,.23,yellow)
          }
        }
      }
      if(v.type==='aa'&&v.hp>0&&m.flags[0].owner!==0){
        const locked=v.automatic?.target
        const color=locked?0xff4727:0xffbe44
        for(const s of [-1,1]){
          g.box(v.x+s*1.66,v.y-1.98,17.06,.52,.14,.135,color)
          if(locked&&Math.sin(t*9)>0)g.glow(v.x+s*1.66,v.y-2,17.1,.85,.8,.76,color)
        }
      }
      if(v.type==='aa'&&v.hp<=50){
        if(!v.hp){
          // A buckled mount remains inside the original base footprint.
          const z=altitude(v)
          g.box(v.x,v.y,z+1.3,3.2,2,1,ink,.4,.24)
          g.tube(v.x,v.y,z+1.67,1.75,1.75,.78,0x32383e,.4,.39)
          for(const s of [-1,1]){
            g.box(v.x+s*.94,v.y,z+1.73,.78,2.6,.77,0x373d42,.25,s*.29,s*.53)
            g.tube(v.x+s*.58,v.y-.74,z+2.16,.19,.19,2.43,ink,.31,1.16)
          }
          g.oval(v.x,v.y,16.063,5.7,5.1,.052,0x2e3033)
          const heat=wreckHeat(v,t)
          if(!heat)continue
          for(let i=0;i<7;i++){
            const u=(t*.91+i/7)%1,scale=(1-u)*heat
            const x=v.x+.73*Math.sin(i*3),y=v.y+.62*Math.cos(i*4)
            g.puff(x,y-u,z+1.86+u*2.2*heat,.48+scale,scale,.54+scale*1.3,i%2?0xffb22d:0xff5824)
            g.glow(x,y,z+1.9+u,1.4*scale,scale,1.75*scale,0xff8224)
          }
        }
        const heat=v.hp?.27:wreckHeat(v,t)
        for(let i=0;i<7;i++){
          const u=(t*.27+i/7)%1,r=1+u*4*heat
          g.puff(v.x-u*u*2,v.y-u*u*7,altitude(v)+2+u*(4+7*heat),r,(1-u)*(.38+heat*.45),r,0x30343d)
        }
      }
    }
  }
  function setup(T,scene,ambient,sun,reduced,{fixed,sea,day}){
    // The hull and decks coexist for live play and replay.
    const emergency=new T.Color(0xff7750)
    const deck=new T.Group(),rooms=new T.Group(),body=shell(T)
    body.position.x=X
    deck.add(body)
    const displays=bridgeDisplays(T,deck,X,{day,sea})
    const prints=deckPrints(T,deck,X,panels,stages)
    const signs=shipSigns(T,deck,X,boxes,floor,{day,sea})
    scene.add(deck,rooms)
    const screen=new T.Group()
    deck.add(screen)
    fixed(g=>{for(const ship of escorts)escort(g,X,ship)},screen)
    fixed(g=>{
      galleries(g,X)
      markings(g,X)
      // Six non-colliding touchdown marks with recessed guide lamps.
      for(const {x,y} of landing)for(const s of [-1,1])for(const d of [-1,1]){
        g.box(x+s*7.25,y+d*4,16.045,1.54,.115,.022,light)
        g.box(x+s*8,y+d*3.25,16.045,.115,1.54,.022,light)
        g.tube(x+s*8,y+d*4,16.067,.31,.31,.084,ink)
        g.tube(x+s*8,y+d*4,16.115,.19,.19,.042,0x7be8ce)
      }
      island(g,X)
      airPark(g,X)
    },deck)
    fixed(g=>interior(g,false),deck)
    fixed(g=>interior(g,true),rooms)
    // Build once. A replay can move in either direction independently of
    // the live panel identity, so keep the stable snapshot index here.
    const stores=[]
    for(const [index,b] of panels.entries()){
      if(!['jet','tractor','hoist'].includes(b.kind))continue
      const group=new T.Group()
      fixed(g=>props(g,false,true,b),group)
      rooms.add(group)
      stores.push({index,group})
    }
    for(const group of [deck,rooms])group.traverse(child=>child.layers.enable(1))
    return {
      // The inclined tunnel hides everything past the lower sill from the stern.
      // Use the eye position only, independent of captures and playback direction.
      update(camera,frustum,m){
        const state=m&&shipState(m)
        if(m){
          for(const {index,group} of stores)group.visible=!m.field?.panels?.[index]?.gone
          signs?.update(m)
          const info={flags:m.flags,field:m.field,power:state.power,indicator:indicator(m.flags,state.deckPad)}
          displays?.update(info);prints?.update(info)
        }
        // From inside the bridge the forward bulkhead and solid deck
        // occlude every lower bay. Keep them visible from the lift shaft.
        const eye=camera.position
        const bridge=eye.x>X+13&&eye.x<X+35&&eye.y>=26&&eye.y<31&&eye.z>=12&&eye.z<=40
        rooms.visible=!bridge&&eye.z<42&&eye.y<34
        if(ambient&&m){
          const indoor=camera.position.z<56&&camera.position.y<32&&!(camera.position.x<X+13&&camera.position.y>15.7)
          const {power}=state
          const {x,z}=camera.position
          const center=z>12&&z<40?X+24:X
          const mix=Math.min(1,Math.max(0,(x-center+3)/6))
          const light=indoor?power(center-6,-z)*(1-mix)+power(center+6,-z)*mix:1
          const lower=indoor&&z< -21
          ambient.color.set(lower?0xd4edff:0xfff9f1).lerp(emergency,(1-light)*(lower?.66:1))
          ambient.intensity=lower?1.37+.81*light:.58+1.18*light
        }
        const stop=m?.winner===0?m.finale??0:0
        shipSpeed.value=1-stop
        // Sea scroll is 10 m/s. Integrate the difference in speed while
        // the carrier coasts to a halt, in metres relative to its bow.
        fleetTravel.value=.5*10*endSeconds*stop*stop
        screen.position.z=-fleetTravel.value
        if(sea&&m?.finale)sea.time.value+=endSeconds*m.finale*(1-.5*stop)
      },
      dispose(){
        scene.remove(deck,rooms)
        displays?.dispose();signs?.dispose();prints?.dispose()
        body.geometry.dispose()
        body.material.dispose()
      }
    }
  }
  // Restrict visibility tests to opaque, correctly sized cover. Painted
  // aircraft and the hollow deckhouse do not enclose their collision boxes.
  const solids=new Set(['shield','crate','column','partition','wall'])
  const visibility=(T,scene)=>occlusion(T,scene,boxes,b=>{
    if(!solids.has(b.kind)||b.kind==='wall'&&b.d>2)return
    return [b.z,b.top]
  })
  // The transports cross the parallel-sided stern before the angled deck.
  const rotorDeck={height:16,edge:(x,y)=>Math.min(37-Math.abs(x-X),y+166,171-y)}
  return {setup,visibility,rotorDeck,batches:{window:32},customGround:true,customFlags:true,skyUniforms:{shipSpeed,fleetTravel},skyFragment:dawn(X,[{x:0,y:-5,length:322,beam:42},...escorts]),sun:[-440,125,-550],build,draw}
}
