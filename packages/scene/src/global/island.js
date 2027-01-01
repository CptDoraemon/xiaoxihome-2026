import {bearing,dist,points,road,carrier} from './config.js'
import {cover} from './terrain.js'
import {outpost} from './outposts.js'
import {undergrowth} from './undergrowth.js'
import {apron,fuelTank} from './flightline.js'
import {deckHeight,gangways,ground,groundPitch} from './elevation.js'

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
        [0x347341,0x80ad3f,0x4b8e39,0x96b939][i%4],twist+i*.785,.47*upper+random()*.18)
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
      box(x,y,.052,.18,4,.014,trim,angle,groundPitch(x,y,angle,4))
      for(const side of sides){
        const off=side*(17+random()*44),px=x+off*c,py=y-off*s
        if(points.some(p=>dist(p,{x:px,y:py})<43)||Math.abs(px-100)<178&&Math.abs(py+335)<38)continue
        const bank=side*(7.4+3.8*Math.sin(j*4.21+side))
        const u=x+c*bank,v=y-s*bank
        if(Math.abs(bank)>6.6&&(Math.abs(u-100)>178||Math.abs(v+350)>36)){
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
          rock(sx,sy,.09,size*1.47,size,size*.53,0xb39f80,angle)
          rock(sx+1,sy+1,.08,size*.74,size*.9,size*.33,0xd0bb92)
        }
      }
    }
  }
  undergrowth(parts)
  // Buildings and supplies stay on existing cover footprints.
  for(const o of cover){
    const {x,y,r,h,site}=o,size=1.8*r
    base=ground(x,y)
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
  function runway(x,y,length,width,z,deck){
    box(x,y,z-.08,length,width,.16,deck?iron:0x555f63)
    for(const s of sides){
      const edge=y+s*(width/2-1)
      box(x,edge,z+.01,length,.34,.02,trim)
      for(let i=-4;i<=4;i++)box(x+s*(length/2-10),y+i*2,z+.01,10,.99,.02,trim)
      for(let i=-6;i<=6;i++){
        box(x+i*19,edge-s*2,z+.012,2.8,.18,.024,yellow)
        box(x+i*19,edge+s*.8,z+.056,.46,.33,.12,0x52d5ec)
      }
      for(const d of sides)box(x+s*(length/2-37),y+d*5,z+.014,13,2,.025,trim)
    }
    for(let i=-length*.4;i<length*.45;i+=12)box(x+i,y,z+.018,6,.4,.025,deck?yellow:trim)
  }
  function pad(x,y,z,r){
    tube(x,y,z,r*2,r*2,.055,trim)
    tube(x,y,z+.033,2*r-.82,2*r-.82,.05,iron)
    for(const j of [-1,1])box(x+j*r*.28,y,z+.07,.73,r,.06,trim)
    box(x,y,z+.07,r*.6,.73,.06,trim)
  }
  base=ground(100,-350)
  box(100,-350,-1.97,325,25,4,0x706f64)
  runway(100,-350,325,25,.082,false)
  for(const s of sides){
    for(let i=-10;i<=10;i++)box(100+i*15,-350+s*12.29,.143,.572,.443,.154,navy)
    for(let i=-2;i<=2;i++)box(100+s*159,-350+i*3,.125,.48,.45,.126,s>0?red:0x6eb959)
  }
  // Windsock at the edge of the hardstanding.
  tube(73,-373,3.55,.16,.16,7.1,iron)
  for(let j=0;j<6;j++){
    const r=.84-.086*j
    tube(73.38+j*.503,-373,7.06-j*.107,r,r,.533,j%2?trim:red,0,0,1.36)
  }
  box(130,-372,.038,84,21,.08,0x888e87)
  for(let j=-3;j<=3;j++){
    box(130+j*11,-372,.083,.061,20,.008,0x757a73)
    box(130+j*11,-369,.092,.19,11,.015,yellow)
    box(130+j*11,-374.5,.092,2.88,.19,.015,yellow)
  }
  for(const x of [112,145])pad(x,-355,.124,7.3)
  function mast(x,y,h){
    tube(x,y,h+6,.48,.48,12,navy)
    for(let j=0;j<3;j++)box(x,y,h+3+j*2,7-j*1.5,.37,.29,steel)
    tube(x+2,y,h+6,.12,.12,6,trim)
    oval(x,y,h+12,.65,.65,.68,red)
  }
  // Airport control room and sun visor.
  base=ground(146,-296)
  shade(154,-291,.049,32,18,1,0,1)
  box(146,-296,10,7.6,7.6,20,0xdedacf)
  box(146,-296,2,8.5,8.5,4,steel)
  for(const s of sides){
    box(146+s*3.8,-296,12,.25,2,16,glass)
    box(146,-296+s*3.8,12,2,.25,16,glass)
  }
  for(const [z,w,h,color] of [[19,10,1,red],[20.4,12,1.9,trim],[21.6,15,.62,navy],[23.6,12,3.5,glass],[25.5,14,.34,red],[26,14.6,.61,trim]])
    (color===glass?pane:box)(146,-296,z,w,w,h,color)
  for(const d of sides)for(let j=-6;j<=6;j+=3){
    box(146+j,-296+d*6,23.6,.19,.2,3.5,steel)
    box(146+d*6,-296+j,23.6,.2,.19,3.5,steel)
  }
  mast(148,-295,26)
  oval(143,-298,27.9,4,4,4,trim)
  // Carrier deck markings, island superstructure, radar and launch cradles.
  const {x,y}=carrier
  base=deckHeight
  // Keep detailed deck fittings together for frustum culling off the ship.
  parts.boxGroup=1
  parts.keel(x,y,0,1,1,1,0xffffff)
  box(x,y,-1.12,286,62,1.25,iron)
  for(const s of sides){
    box(x,y+s*32.68,-.63,289,.76,1.21,navy)
    box(x,y+s*33.11,-.51,288,.098,.21,trim)
    box(x,y+s*31.2,-1.82,281,1.37,.33,steel)
    for(let j=-13;j<=13;j++){
      const u=x+j*10
      box(u,y+s*30.25,-2.35,.43,5.52,.51,steel,0,s*.58)
      box(u,y+s*31.81,-1.33,.13,.14,.89,trim)
      box(u+2,y+s*32.98,-.89,.74,.37,.34,j%3?yellow:red)
      if(j<-11||j>9)continue
      box(u,y+s*27.31,-5.43,8.57,.39,5.1,iron)
      box(u,y+s*27.58,-5.63,7.93,.18,4.43,j%4?steel:navy)
      box(u,y+s*27.63,-8.05,9.2,1.13,.39,navy)
      for(let k=-2;k<=2;k++){
        box(u+k*1.5,y+s*27.83,-4.27,1.1,.13,.55,j%4?glass:yellow)
        box(u+k*1.5,y+s*28.09,-7.53,.085,.09,.93,trim)
      }
      box(u,y+s*28.09,-7.1,8.98,.082,.08,trim)
      if(j%3===0){
        box(u,y+s*29.37,-3.93,6.32,2.67,.32,navy)
        for(let k=-2;k<=2;k++){
          tube(u+k*1.19,y+s*29.52,-3.21,1.07,1.07,2.27,0xe1dfc9,0,Math.PI/2)
          tube(u+k*1.19,y+s*30.11,-3.21,1.12,1.12,.158,iron,0,Math.PI/2)
        }
      }
    }
    for(const u of [x-115,x+25,x+105]){
      box(u,y+s*32.4,-1.34,9.6,5.6,1.5,steel)
      tube(u,y+s*33.2,-.29,3.3,3.3,1.12,iron)
      oval(u,y+s*33.2,.64,2.49,2.49,2.94,trim)
      box(u,y+s*35.19,-.08,9.34,.105,.106,yellow)
      for(let k=-2;k<=2;k++)box(u+2.24*k,y+s*35.19,-.38,.094,.094,.67,navy)
    }
    for(const u of [x-113,x+104]){
      box(u,y+s*27.5,-4.23,9.5,4.1,.42,iron)
      for(const k of sides){
        tube(u+2.19*k,y+s*28,-3.54,1.25,1.25,1.32,navy)
        tube(u+2.19*k,y+s*28,-2.87,1.61,1.61,.23,steel)
        box(u+2.8*k,y+s*26.89,-5.86,2.67,.44,1.22,navy)
      }
    }
  }
  box(x,y,-.47,290,66,1,steel)
  runway(x,y-11,286,36,.065,true)
  apron(parts)
  for(const d of sides){
    box(x,y+32*d,.12,287,.44,.17,yellow)
    for(let i=-13;i<=13;i++)box(x+i*10,y+d*32,.27,1.44,.54,.16,trim)
    // Flush launch rails, touchdown wear and arresting wires.
    const rail=y-11+d*9.84
    box(x+65,rail,.083,142,.84,.03,navy)
    for(const s of sides)box(x+65,rail+s*.323,.109,142,.087,.022,steel)
    box(x-3,rail,.146,2.6,.52,.096,yellow)
    for(let i=0;i<7;i++){
      const u=x+17+i*14
      box(u,rail+d*1.56,.094,.327,2.08,.049,trim,d*.87)
      box(u,rail+d*2.85,.094,.327,2.08,.049,trim,-d*.87)
    }
    for(let i=0;i<6;i++){
      box(x-82+i*3,y-11+d*(1.47+i*.27),.087,31+i*2,.18,.036,i%2?0x42525d:0x465c67,.003*i)
    }
    for(let i=0;i<4;i++){
      const u=x-62+i*12
      if(d===1)box(u,y-11,.139,.16,29.42,.088,navy)
      box(u,y-11+14.6*d,.143,1.67,.73,.137,yellow)
    }
  }
  for(const px of gangways){
    box(px,y-29,.085,7,8,.1,0xd59b38)
    for(let j=-2;j<=2;j++)box(px+j*1.31,y-25.83,.162,.54,1.51,.04,navy,-.47)
    for(const s of sides)box(px+s*.67,y-29,.162,.42,2.09,.04,trim,s*.78)
    const slope=Math.atan2(deckHeight,7.5)
    for(let j=0;j<30;j++)box(px,y-33-j*.25,-j*deckHeight/30,3.6,.45,.18,j%5?steel:yellow)
    for(const s of sides){
      box(px+s*1.72,y-36.75,-deckHeight/2,.24,16.4,.32,navy,0,slope)
      box(px+s*1.72,y-36.75,1-deckHeight/2,.091,16.4,.13,yellow,0,slope)
      for(let j=0;j<10;j++)box(px+s*1.72,y-33-j*.75,.46-j*deckHeight/10,.106,.117,1.11,iron)
    }
  }
  for(const px of [x+12,x+45])pad(px,y+16,.12,8.9)
  box(x-50,y+21,9.56,36,11,19.12,steel)
  box(x-50,y+21,1,36.32,11.4,1.88,iron)
  // Painted pennant number on both ends of the island, mirrored positions
  // so the stencil reads 07 when approached from either direction.
  for(const s of sides){
    const end=x-50+s*18.06
    box(end,y+21,6.12,.28,10.5,8.12,iron)
    const mark=(dy,z,w,h,a=0)=>box(end+s*.179,y+21+s*dy,z,.143,w,h,trim,0,s*a)
    for(const k of sides){
      mark(-2.21+1.395*k,6.12,.74,5.54)
      mark(-2.21,6.12+2.69*k,2.36,.74)
    }
    mark(2.12,8.81,3.56,.74)
    mark(2.23,5.985,.812,5.94,-.393)
    const wall=y+21+s*5.53
    for(let i=-2;i<=2;i++){
      box(x-50+i*6.5,wall,5.55,.23,.29,11,iron)
      box(x-47+i*6.5,wall,7.34,4.45,.18,1.07,glass)
      box(x-47+i*6.5,wall+s*.14,8.06,5.1,.74,.18,trim)
      box(x-47+i*6.5,wall,2.24,2.45,.27,4.49,iron)
      box(x-47+i*6.5,wall+s*.16,2.24,1.92,.18,4.12,0xaebbb7)
      box(x-47+i*6.5,wall+s*.298,3.16,1.13,.156,.72,navy)
      box(x-46.4+i*6.5,wall+s*.314,1.91,.38,.198,.124,yellow)
      box(x-47+i*6.5,wall+s*.35,4.83,2.73,.89,.16,iron)
    }
    for(let i=-5;i<=5;i++){
      const dx=x+i*24
      box(dx,y+s*30.8,.062,16,.16,.024,trim)
      box(dx,y+s*31,.113,.23,3.02,.049,trim,.7)
    }
  }
  for(let i=0;i<3;i++){
    const z=12+i*4,w=18+i*.68,l=6.32+i*.48
    box(x-50,y+21,z-1.31,w*2+.67,l*2+.57,.79,iron)
    pane(x-50,y+21,z,w*2,l*2,2,glass)
    box(x-50,y+21,z+1.13,w*2+1.76,l*2+1.71,.56,0xc1c9bd)
    for(const s of sides){
      const wall=y+21+s*l,end=x-50+s*w
      box(x-50,wall,z+.54,w*2,.11,.39,0x497f8a)
      box(end,y+21,z+.54,.11,l*2,.39,0x497f8a)
      for(let j=-6;j<=6;j++)box(x-50+j*w/6,wall,z,.216,.21,2,iron)
      for(let j=-2;j<=2;j++)box(end,y+21+j*l/3,z,.21,.216,2,iron)
      if(i!==2)continue
      box(x-50,wall+s*.69,z+2.37,2*w+1.37,.12,.122,steel)
      box(end+s*.69,y+21,z+2.37,.12,2*l+1.37,.122,steel)
      for(let j=-6;j<=6;j++)box(x-50+j*(w+.69)/6,wall+s*.69,z+1.87,.106,.11,1,iron)
      for(let j=-2;j<=2;j++)box(end+s*.69,y+21+j*l/3,z+1.87,.11,.106,1,iron)
    }
  }
  mast(x-42,y+21,21.4)
  hull(x-54,y+21,24.16,6.5,5.53,5.54,iron)
  box(x-54,y+21,26.92,6.38,5.68,.36,steel)
  tube(x-54,y+21,28.51,1.85,1.85,3.05,navy)
  tube(x-54,y+21,29.86,3.17,3.17,.55,steel)
  for(const s of sides){
    const u=x-50+s*14
    tube(u,y+21,22.44,4.98,4.98,2.25,iron)
    tube(u,y+21,23.53,5.41,5.41,.415,steel)
    oval(u,y+21,24.79,5.47,5.47,5.65,trim)
    box(x-54,y+21+s*2.77,26.21,7.16,.18,.21,trim)
    for(let j=0;j<3;j++){
      box(x-54,y+21+s*2.67,23.09+j*.81,4.58,.3,.375,navy)
      const h=4.3+j*1.83
      tube(x-46+j*2.25,y+21+s*4.89,21.4+h/2,.154,.154,h,iron)
      tube(x-46+j*2.25,y+21+s*4.89,21.2+h,.19,.19,.52,trim)
    }
  }
}

export const scanner={x:carrier.x-54,y:carrier.y+21,z:30.15}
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
