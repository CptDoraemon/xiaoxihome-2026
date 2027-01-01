import {drawCrossings} from './crossings.js'
import {airport,bridges,clearOfWorks,runway as strip,points,road,carrier} from './wake-data.js'
import {bearing,dist} from './config.js'
import {cabin} from './carrier-cabin.js'
import {cover} from './wake-layout.js'
import {outpost} from './outposts.js'
import {undergrowth} from './undergrowth.js'
import {apron,fuelTank} from './flightline.js'
import {deckHeight} from './wake-data.js'
import {gangways} from './wake-elevation.js'
import {ground,groundPitch} from './elevation.js'

const navy=0x273c49,iron=0x526773,steel=0x819596,glass=0x205264,trim=0xf7edd2,yellow=0xf5b537,red=0xd85a3d
export function island(parts){
  // Anchor complete structures as one rigid group, terrain dressing individually.
  let base=null
  const anchored=fn=>(x,y,z,...args)=>fn(x,y,z+(base??ground(x,y)),...args)
  const [box,hull,tube,oval,rock,leaf,shade]=['box','hull','tube','oval','rock','leaf','shade'].map(k=>anchored(parts[k]))
  const pane=anchored(parts.pane)
  let seed=789
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const sides=[-1,1]
  function palm(x,y){
    base=ground(x,y)
    tube(x,y,.244,.471,.471,.572,0x664632)
    parts.fragile={kind:'tree',x,y,z:base+.33}
    const h=5+random()*5,lean=(random()-.5)*.32,dx=h*Math.sin(lean),top=h*Math.cos(lean)
    tube(x+dx/2,y,top/2,.39,.39,h,0x936443,0,0,-lean)
    tube(x+dx*.14,y,top*.14,.49,.49,h*.28,0x74533f,0,0,-lean)
    oval(x+dx,y,top-.26,1,1,1.12,0x7e7136)
    const twist=random()*6.28
    for(let i=0;i<8;i++){
      const upper=i%2
      leaf(x+dx,y,top,1.05+random()*.38,3.15+random()*1.15,2.5,
        [0x17694c,0x71b63a,0x309044,0x9acf46][i%4],twist+i*.785,.47*upper+random()*.18)
    }
    base=null
    const sx=x+dx+top*.66,sy=y+top*.39
    shade(sx,sy,.055,9,6,1,0,1.07,groundPitch(sx,sy,1.07,6),groundPitch(sx,sy,1.07+Math.PI/2,9))
    shade(x,y,.009,2.6,2.4,1)
    parts.fragile=null
  }
  for(let i=1;i<road.length;i++){
    const a=road[i-1],b=road[i],angle=bearing(a,b),length=dist(a,b)
    const s=Math.sin(angle),c=Math.cos(angle)
    for(let j=4;j<length;j+=10){
      const x=a.x+s*j,y=a.y+c*j
      if(bridges.some(b=>dist(b,{x,y})<b.half+3))continue
      box(x,y,.052,.18,4,.014,trim,angle,groundPitch(x,y,angle,4))
      for(const side of sides){
        const off=side*(17+random()*44),px=x+off*c,py=y-off*s
        if(points.some(p=>dist(p,{x:px,y:py})<43)||!clearOfWorks(px,py,4))continue
        const bank=side*(7.4+3.8*Math.sin(j*4.21+side))
        const u=x+c*bank,v=y-s*bank
        if(Math.abs(bank)>6.6&&clearOfWorks(u,v,2)){
          rock(u,v,.025,.73,1.36,.29,0x8eaa44,angle)
          rock(u-.42,v-.33,.02,.41,.61,.31,0x678439,angle+.78)
          rock(u+.52,v+.41,.02,.44,.61,.36,0xa4b955,angle-.35)
        }
        if(random()<.31)palm(px,py)
        const size=1.2+random()*2.4
        if(random()<.67){
          rock(px-1,py,.22,size*1.5,size,size*.49,0x638d36,angle)
          rock(px+1,py,.29,size,size*1.5,size*.65,0x437939,angle+.7)
        }
        if(random()<.32){
          const u=side*(68+random()*9),sx=x+c*u,sy=y-s*u
          if(!clearOfWorks(sx,sy,2))continue
          rock(sx,sy,.09,size*1.47,size,size*.53,0xb39f80,angle)
          rock(sx+1,sy+1,.08,size*.74,size*.9,size*.33,0xd0bb92)
        }
      }
    }
  }
  // Groups of wind-bent palms frame the exposed beaches and bridgeheads.
  for(const [x,y] of [[-5,-270],[8,-274],[12,-265],[52,-279],[54,-285],
    [84,-282],[116,-284],[148,-303],[172,-304],[202,-312],[212,-317],
    [1,-347],[17,-361],[47,-369],[76,-385],[156,-384],[163,-392],
    [198,-400],[206,-405],[218,-396],[219,-359],[395,-448],[402,-449]]){
    if(ground(x,y)>1.6)palm(x,y)
  }
  for(const [n,s] of [[-46,0],[-52,14],[-43,21],[-39,78],[-44,88],
    [-50,94],[-52,138],[-50,148],[-41,223],[-36,232],[-52,249],[-33,267]]){
    const q=airport.at(n,s)
    palm(q.x,q.y)
  }
  undergrowth(parts)
  drawCrossings(parts)
  // Buildings and supplies stay on existing cover footprints.
  for(const o of cover){
    const {x,y,r,h,site}=o,size=1.8*r
    base=ground(x,y)
    if(o.tower)continue
    if(o.crane){
      tube(x,y,1.12,4.3,4.3,2.24,iron)
      box(x,y,6.53,2.62,2.62,9.1,yellow)
      box(x,y,10.6,3.86,4.26,1.05,navy)
      box(x,y,12.2,3.43,3.83,2.15,yellow)
      box(x,y,12.54,3.52,3.93,1.19,glass)
      box(x,y-2.91,13.27,3.14,4.4,2.02,iron)
      for(const k of sides){
        box(x+k*.95,y+7,15.75,.47,19,.71,yellow,0,.28)
        box(x+k*.95,y+7,17.76,.14,18.6,.14,navy,0,.07)
      }
      box(x,y,15.47,1.8,1.83,4.08,yellow)
      box(x,y+16,18.33,2.5,1.23,.84,iron)
      box(x,y+16,14.65,.11,.11,7.2,navy)
      box(x,y+16,11.12,.76,.94,1.12,yellow)
      continue
    }
    if(o.cargo){
      const a=o.yaw,color=x<100?0x247a85:x>300?0xb45337:0xcb8e31
      box(x,y,1.22,2.5,6,2.71,color,a)
      for(const s of sides){
        box(x,y,1.26+s*1.35,2.64,6.08,.104,iron,a)
        for(let j=-6;j<=6;j++){
          const u=s*1.26,v=j*.45
          box(x+u*Math.cos(a)+v*Math.sin(a),y+v*Math.cos(a)-u*Math.sin(a),1.3,.094,.14,2.52,color,a)
        }
      }
      continue
    }
    if(site===undefined)box(x,y,-.29,size*.92,size*.92,.62,0x817860)
    shade(x+.34*h,y+.21*h,.056,size*1.84,size*1.65,1)
    shade(x,y,.031,size*1.49,size*1.49,1)
    if(o.fuel){fuelTank(parts,o);continue}
    if(r<3){
      if(site===undefined){
        const angle=Math.atan2(y,x)
        for(let k=-1;k<=1;k++){
          const cx=x+k*Math.cos(angle)*.89,cy=y-k*Math.sin(angle)*.89
          hull(cx,cy,h*.38,.91,1.75,h*.76,0xa19c7f,angle)
          box(cx,cy,h*.82,.89,1.19,h*.36,0xc2b18b,angle)
          for(const d of sides)box(cx+d*.24*Math.cos(angle),cy-d*.24*Math.sin(angle),h*.84,.072,1.22,h*.37,0x716a50,angle)
        }
      }else{
        box(x,y,h*.5,size,size,h,0x697452)
        for(const s of sides){
          for(let i=-2;i<=2;i++)box(x+i*.68,y+s*(size*.5+.04),h/2,.08,.1,h,0x414e43)
          for(let i=0;i<2;i++)box(x+s*size*.5,y,h*(.15+.68*i),.12,size,.14,0x434e43)
        }
        box(x,y,h,size+.18,size+.18,.13,0x90967b)
      }
      continue
    }
    outpost(parts,o)
  }
  function runway(x,y,length,width,z,deck,boxPart=box){
    const box=boxPart
    box(x,y,z-.08,length,width,.16,deck?iron:0x555f63)
    for(const s of sides){
      const edge=y+s*(width/2-1)
      box(x,edge,z+.01,length,.34,.02,trim)
      for(let i=-4;i<=4;i++)box(x+s*(length/2-10),y+i*2,z+.01,10,.99,.02,trim)
      for(let i=-6;i<=6;i++){
        box(x+i*(deck?11:19),edge-s*2,z+.012,2.8,.18,.024,yellow)
        box(x+i*(deck?11:19),edge+s*.8,z+.056,.46,.33,.12,0x52d5ec)
      }
      for(const d of sides)box(x+s*(length/2-37),y+d*5,z+.014,13,2,.025,trim)
    }
    for(let i=-length*.4;i<(deck?-10:length*.45);i+=12)box(x+i,y,z+.018,6,.4,.025,deck?yellow:trim)
  }
  function pad(x,y,z,r){
    tube(x,y,z,r*2,r*2,.055,trim)
    tube(x,y,z+.033,2*r-.82,2*r-.82,.05,iron)
    for(const j of [-1,1])box(x+j*r*.28,y,z+.07,.73,r,.06,trim)
    box(x,y,z+.07,r*.6,.73,.06,trim)
  }
  base=ground(strip.x,strip.y)
  // Local +X follows the takeoff heading. Leave the coastal road clear
  // between the hangar and the two helipads.
  function paving(x,y,z,w,l,h,color){
    const q=airport.at(48+y,100-x)
    box(q.x,q.y,z,w,l,h,color,strip.yaw-Math.PI/2)
  }
  runway(0,0,strip.length,strip.width,.082,false,paving)
  for(const s of sides){
    for(let i=-10;i<=10;i++)paving(i*15,s*12.29,.143,.572,.443,.154,navy)
    for(let i=-2;i<=2;i++)paving(s*159,i*3,.125,.48,.45,.126,s>0?red:0x6eb959)
  }
  // Windsock at the edge of the hardstanding.
  const sock=airport.at(28,133)
  tube(sock.x,sock.y,3.55,.16,.16,7.1,iron)
  for(let j=0;j<6;j++){
    const r=.84-.086*j
    tube(sock.x+.38+j*.503,sock.y,7.06-j*.107,r,r,.533,j%2?trim:red,0,0,1.36)
  }
  paving(-83,-27,.038,84,28,.08,0x888e87)
  for(let j=-3;j<=3;j++){
    paving(-83+j*11,-27,.083,.061,27,.008,0x757a73)
    paving(-83+j*11,-24,.092,.19,11,.015,yellow)
    paving(-83+j*11,-29.5,.092,2.88,.19,.015,yellow)
  }
  paving(18,-27,.034,82,28,.08,0x888e87)
  for(const s of [64,100]){
    const q=airport.at(16,s)
    pad(q.x,q.y,.124,7.3)
  }
  function mast(x,y,h){
    tube(x,y,h+6,.48,.48,12,navy)
    for(let j=0;j<3;j++)box(x,y,h+3+j*2,7-j*1.5,.37,.29,steel)
    tube(x+2,y,h+6,.12,.12,6,trim)
    oval(x,y,h+12,.65,.65,.68,red)
  }
  // Airport control room and sun visor.
  const {x:tx,y:ty}=airport.at(-25,110)
  shade(tx+8,ty+5,.049,32,18,1,0,1)
  box(tx,ty,10,7.6,7.6,20,0xdedacf)
  box(tx,ty,2,8.5,8.5,4,steel)
  for(const s of sides){
    box(tx+s*3.8,ty,12,.25,2,16,glass)
    box(tx,ty+s*3.8,12,2,.25,16,glass)
  }
  for(const [z,w,h,color] of [[19,10,1,red],[20.4,12,1.9,trim],[21.6,15,.62,navy],[23.6,12,3.5,glass],[25.5,14,.34,red],[26,14.6,.61,trim]])
    (color===glass?pane:box)(tx,ty,z,w,w,h,color)
  for(const d of sides)for(let j=-6;j<=6;j+=3){
    box(tx+j,ty+d*6,23.6,.19,.2,3.5,steel)
    box(tx+d*6,ty+j,23.6,.2,.19,3.5,steel)
  }
  mast(tx+2,ty+1,26)
  oval(tx-3,ty-2,27.9,4,4,4,trim)
  // Carrier deck markings, island superstructure, radar and launch cradles.
  const {x,y}=carrier
  base=deckHeight
  // Keep detailed deck fittings together for frustum culling off the ship.
  parts.boxGroup=1
  const length=2*carrier.halfLength,beam=carrier.halfWidth,rail=y+carrier.runwayY
  parts.keel(x,y,0,length/290,beam/33,1,0xffffff)
  box(x,y,-1.12,length-4,2*beam-4,1.25,iron)
  for(const s of sides){
    box(x,y+s*22.68,-.63,length-1,.76,1.21,navy)
    box(x,y+s*23.11,-.51,length-2,.098,.21,trim)
    box(x,y+s*21.2,-1.82,length-9,1.37,.33,steel)
    for(let j=-7;j<=7;j++){
      const u=x+j*10
      box(u,y+s*20.25,-2.35,.43,5.52,.51,steel,0,s*.58)
      box(u,y+s*21.81,-1.33,.13,.14,.89,trim)
      box(u+2,y+s*22.98,-.89,.74,.37,.34,j%3?yellow:red)
      if(j<-6||j>5)continue
      box(u,y+s*17.31,-5.43,8.57,.39,5.1,iron)
      box(u,y+s*17.58,-5.63,7.93,.18,4.43,j%4?steel:navy)
      box(u,y+s*17.63,-8.05,9.2,1.13,.39,navy)
      for(let k=-2;k<=2;k++){
        box(u+k*1.5,y+s*17.83,-4.27,1.1,.13,.55,j%4?glass:yellow)
        box(u+k*1.5,y+s*18.09,-7.53,.085,.09,.93,trim)
      }
      box(u,y+s*18.09,-7.1,8.98,.082,.08,trim)
      if(j%3===0){
        box(u,y+s*19.37,-3.93,6.32,2.67,.32,navy)
        for(let k=-2;k<=2;k++){
          tube(u+k*1.19,y+s*19.52,-3.21,1.07,1.07,2.27,0xe1dfc9,0,Math.PI/2)
          tube(u+k*1.19,y+s*20.11,-3.21,1.12,1.12,.158,iron,0,Math.PI/2)
        }
      }
    }
    for(const u of [x-43,x+15,x+48]){
      box(u,y+s*22.4,-1.34,9.6,5.6,1.5,steel)
      tube(u,y+s*23.2,-.29,3.3,3.3,1.12,iron)
      oval(u,y+s*23.2,.64,2.49,2.49,2.94,trim)
      box(u,y+s*25.19,-.08,9.34,.105,.106,yellow)
      for(let k=-2;k<=2;k++)box(u+2.24*k,y+s*25.19,-.38,.094,.094,.67,navy)
    }
    for(const u of [x-55,x+48]){
      box(u,y+s*17.5,-4.23,9.5,4.1,.42,iron)
      for(const k of sides){
        tube(u+2.19*k,y+s*18,-3.54,1.25,1.25,1.32,navy)
        tube(u+2.19*k,y+s*18,-2.87,1.61,1.61,.23,steel)
        box(u+2.8*k,y+s*16.89,-5.86,2.67,.44,1.22,navy)
      }
    }
  }
  box(x,y,-.47,length,2*beam,1,steel)
  runway(x,rail,length-4,carrier.runwayWidth,.065,true)
  apron(parts)
  // One centreline catapult serves both jets.
  box(x+32,rail,.089,78,.84,.03,navy)
  box(x-3,rail,.146,2.6,.52,.096,yellow)
  for(const d of sides){
    box(x,y+(beam-1)*d,.12,length-3,.44,.17,yellow)
    for(let i=-7;i<=7;i++)box(x+i*10,y+d*(beam-1),.27,1.44,.54,.16,trim)
    box(x+32,rail+d*.323,.109,78,.087,.022,steel)
    for(let i=0;i<7;i++){
      const u=x+8+i*9
      box(u,rail+d*1.56,.094,.327,2.08,.049,trim,d*.87)
      box(u,rail+d*2.85,.094,.327,2.08,.049,trim,-d*.87)
    }
    for(let i=0;i<6;i++){
      box(x-58+i*3,rail+d*(1.47+i*.27),.087,31+i*2,.18,.036,i%2?0x42525d:0x465c67,.003*i)
    }
    for(let i=0;i<4;i++){
      const u=x-48+i*10
      if(d===1)box(u,rail,.139,.16,15.42,.088,navy)
      box(u,rail+7.6*d,.143,1.67,.73,.137,yellow)
    }
  }
  for(const px of gangways){
    box(px,y-beam+2,.085,7,4,.1,0xd59b38)
    for(let j=-2;j<=2;j++)box(px+j*1.31,y-beam+3.38,.162,.54,1.04,.04,navy,-.47)
    for(const s of sides)box(px+s*.67,y-beam+1.62,.162,.42,1.68,.04,trim,s*.78)
    const slope=Math.atan2(deckHeight,7.5)
    for(let j=0;j<30;j++)box(px,y-beam-j*.25,-j*deckHeight/30,3.6,.45,.18,j%5?steel:yellow)
    for(const s of sides){
      box(px+s*1.72,y-beam-3.75,-deckHeight/2,.24,16.4,.32,navy,0,slope)
      box(px+s*1.72,y-beam-3.75,1-deckHeight/2,.091,16.4,.13,yellow,0,slope)
      for(let j=0;j<10;j++)box(px+s*1.72,y-beam-j*.75,.46-j*deckHeight/10,.106,.117,1.11,iron)
    }
  }
  for(const px of [x+12,x+45])pad(px,y+12,.12,8.9)
  for(const b of cabin.panels)box(b.x,b.y,b.z-deckHeight+b.h/2,b.w,b.l,b.h,b.finish)
  for(const s of sides){
    const u=x+s*(carrier.halfLength-6)
    for(const k of sides){
      box(u,y+10+k*3.4,.077,7.4,.17,.052,yellow)
      box(u+k*3.6,y+10,.077,.17,6.8,.052,yellow)
    }
  }
  // Painted pennant number on both ends of the island, mirrored positions
  // so the stencil reads 07 when approached from either direction.
  for(const s of sides){
    const end=x-24+s*12.06
    box(end,y+13,6.12,.28,10.5,8.12,iron)
    const mark=(dy,z,w,h,a=0)=>box(end+s*.179,y+13+s*dy,z,.143,w,h,trim,0,s*a)
    for(const k of sides){
      mark(-2.21+1.395*k,6.12,.74,5.54)
      mark(-2.21,6.12+2.69*k,2.36,.74)
    }
    mark(2.12,8.81,3.56,.74)
    mark(2.23,5.985,.812,5.94,-.393)
    const wall=y+13+s*5.53
    for(let i=-2;i<=2;i++){
      box(x-24+i*4.6,wall,7.65,.23,.29,6.8,iron)
      box(x-24+i*4.6,wall,7.34,3.4,.18,1.07,glass)
      box(x-24+i*4.6,wall+s*.14,8.06,4.1,.74,.18,trim)
    }
    for(let i=-3;i<=3;i++){
      const dx=x+i*22
      box(dx,y+s*20.8,.062,16,.16,.024,trim)
      box(dx,y+s*21,.113,.23,3.02,.049,trim,.7)
    }
  }
  for(let i=0;i<3;i++){
    const z=12+i*4,w=12+i*.68,l=6.32+i*.48
    box(x-24,y+13,z-1.31,w*2+.67,l*2+.57,.79,iron)
    pane(x-24,y+13,z,w*2,l*2,2,glass)
    box(x-24,y+13,z+1.13,w*2+1.76,l*2+1.71,.56,0xc1c9bd)
    for(const s of sides){
      const wall=y+13+s*l,end=x-24+s*w
      box(x-24,wall,z+.54,w*2,.11,.39,0x497f8a)
      box(end,y+13,z+.54,.11,l*2,.39,0x497f8a)
      for(let j=-6;j<=6;j++)box(x-24+j*w/6,wall,z,.216,.21,2,iron)
      for(let j=-2;j<=2;j++)box(end,y+13+j*l/3,z,.21,.216,2,iron)
      if(i!==2)continue
      box(x-24,wall+s*.69,z+2.37,2*w+1.37,.12,.122,steel)
      box(end+s*.69,y+13,z+2.37,.12,2*l+1.37,.122,steel)
      for(let j=-6;j<=6;j++)box(x-24+j*(w+.69)/6,wall+s*.69,z+1.87,.106,.11,1,iron)
      for(let j=-2;j<=2;j++)box(end+s*.69,y+13+j*l/3,z+1.87,.11,.106,1,iron)
    }
  }
  mast(x-18,y+13,21.4)
  hull(x-28,y+13,24.16,6.5,5.53,5.54,iron)
  box(x-28,y+13,26.92,6.38,5.68,.36,steel)
  tube(x-28,y+13,28.51,1.85,1.85,3.05,navy)
  tube(x-28,y+13,29.86,3.17,3.17,.55,steel)
  for(const s of sides){
    const u=x-24+s*9
    tube(u,y+13,22.44,4.98,4.98,2.25,iron)
    tube(u,y+13,23.53,5.41,5.41,.415,steel)
    oval(u,y+13,24.79,5.47,5.47,5.65,trim)
    box(x-28,y+13+s*2.77,26.21,7.16,.18,.21,trim)
    for(let j=0;j<3;j++){
      box(x-28,y+13+s*2.67,23.09+j*.81,4.58,.3,.375,navy)
      const h=4.3+j*1.83
      tube(x-22+j*2.25,y+13+s*4.89,21.4+h/2,.154,.154,h,iron)
      tube(x-22+j*2.25,y+13+s*4.89,21.2+h,.19,.19,.52,trim)
    }
  }
}

export const scanner={x:carrier.x-28,y:carrier.y+13,z:30.15}
export function radar(parts,time){
  parts.pose({...scanner,z:deckHeight+scanner.z,yaw:time*.81})
  parts.tube(0,0,.41,2.08,2.08,.91,iron)
  parts.box(0,0,2.35,11.3,.56,3.36,navy)
  for(const s of [-1,1]){
    parts.box(0,0,2.35+s*1.72,11.74,.79,.25,steel)
    parts.box(s*5.73,0,2.35,.27,.79,3.38,trim)
    for(let j=-1;j<=1;j++)parts.box(0,s*.318,2.35+j*.87,11.31,.12,.158,steel)
  }
  for(let j=-4;j<=4;j++)parts.box(j*1.25,0,2.35,.139,.77,3.36,iron)
  parts.pose(null)
}
