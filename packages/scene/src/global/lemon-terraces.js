import {upper} from './lemon-upper.js'
import {fragment} from './material-effects.js'
import {X} from './lemon-data.js'

const chalk=0xfff7e4,milk=0xfffafa,blue=0x1b4888,clay=0xb35230,
  teak=0x914729,oak=0xb37443,brass=0xf3ae38,dark=0x353550,ink=0x342724
const sides=[-1,1],half=Math.PI/2

// The same solid spans carry boots and stop bullets. Only the surface
// finishes, joinery, lamps and the fabric hem live in the art pass.
export function terraces(p,flowers,rand){
  const {box,tube}=p
  for(const {room,parts,step,level:z} of upper){
    const {x,y,color,side:s,trim}=room
    const paint=s>0?0xffd1a4:s<0?0xbde1de:chalk
    const direction=Math.sign(step.dx)
    let i=0
    for(const b of parts){
      const {kind,x:u,y:v,w,d,h,z:base,top}=b
      if(kind==='barricade')continue
      if(kind==='step'){
        i++
        box(u,v,base+h*.5,w-.001,d,h,chalk)
        box(u,v,top-.022,w+.018,d+.068,.054,i%2?0xbbb4af:0xcbc0ae)
        box(u-direction*w*.463,v,top-.063,.029,d-.07,.04,color)
        for(const t of sides)box(u,v+t*(d/2-.079),top+.042,w,.18,.123,milk)
        if(i%5===1)for(const t of sides)
          box(u,v+t*(d/2+.008),top-.132,.117,.024,.117,trim,0,0,.785)
        continue
      }
      if(kind==='deck'){
        box(u,v,top-.053,w,d,.104,0xd5c8b0)
        continue
      }
      if(kind==='canopy'){
        box(u,v,top-.062,w,d,.125,0xffe3b4)
        for(let j=-7;j<=7;j++){
          const a=u+j*w/15,tint=j%2?milk:blue
          box(a,v,top+.024,w/15,d,.05,tint)
          for(const t of sides)box(a,v+t*d*.5,top-.084,w/15,.09,.22,tint)
          if(j%2)box(a,v,base-.059,.114,d+.16,.135,teak)
        }
        continue
      }
      const wood=kind==='post',wall=kind==='facade'
      box(u,v,base+h*.5,w,d,h,wood?teak:wall?paint:chalk)
      if(kind==='beam'||kind==='landing'||kind==='balcony'){
        box(u,v,base+.054,w+.056,d+.055,.078,color)
      }
      if(kind==='edge'||kind==='sill'){
        box(u,v,top-.054,w+.062,d+.062,.11,milk)
        box(u,v,top-.138,w+.023,d+.023,.046,trim)
      }
      if(wood){
        for(const height of [.34,2.49])box(u,v,base+height,w+.03,d+.03,.076,brass)
        box(u,v,base+.125,.31,.31,.25,blue)
      }
      if(wall){
        box(u,v,z+.176,w+.026,d+.026,.352,color)
        box(u,v,z+.421,w+.033,d+.033,.049,trim)
        box(u,v,z+2.813,w+.049,d+.049,.143,chalk)
      }
    }
    // Alternating pale stone squares and inlaid terra-cotta floor borders.
    p.detail=50
    const n=s?6:14
    for(let j=0;j<n;j++)for(let k=0;k<10;k++){
      const u=x+(j-(n-1)*.5)*.53,v=y+(k-4.5)*.52
      const edge=j===0||j===n-1||k===0||k===9
      box(u,v,z+.009,.516,.504,.022,edge?color:(j+k)%2?0xe5bd8e:0xf1d9ac)
      if(edge)box(u,v,z+.022,.176,.176,.009,chalk,.785)
    }
    if(s){
      // Inset juliet window, hinged shutters, turned lamp and an open
      // arcade framing the opposing balcony over the fountain.
      for(const t of sides){
        const v=y+t*1.354
        box(x+1.84*s,v,z+1.236,.49,.099,2.462,chalk)
        box(x+2.067*s,v,z+1.243,.116,.157,2.48,color)
        box(x+2.08*s,v,z+2.34,.26,.31,.167,milk)
        box(x+2.064*s,y+1.86*t,z+1.369,.118,.774,2.064,color)
        for(let j=0;j<10;j++)box(x+2.139*s,y+1.86*t,z+.54+j*.184,.088,.644,.131,trim,0,0,s*.21)
        for(const a of sides){
          box(x+.945*t,y+2.84*a,z+1.222,.094,.43,2.47,color)
          box(x+.964*t,y+2.84*a,z+2.321,.17,.506,.177,milk)
        }
        // Painted voussoirs stop just outside the clear opening.
        for(let j=0;j<6;j++){
          const a=(j+.5)*Math.PI/12
          box(x+2.049*s,y+1.32*t*Math.sin(a),z+2.405+.394*Math.cos(a),
            .135,.135+.214*Math.cos(a),.148,j%2?milk:chalk,0,-t*.28*a)
        }
        for(let j=-1;j<=1;j++)box(x+.99*t,y+j*1.69,z+2.896,1.42,.141,.137,teak)
        const h=z+3.27
        box(x+t*1.9,y,h,.19,6.04,.28,milk)
        box(x,y+t*2.9,h,3.72,.19,.28,milk)
        flowers(p,x+2.75*s,y+t*1.847,z+.93,rand,.64)
      }
      box(x,y,z+3.098,4.284,6.241,.087,color)
      box(x,y,z+3.186,4.36,6.33,.11,chalk)
      for(let j=-1;j<=1;j++){
        const a=y+j*1.39
        box(x-1.65*s,a,z+1.62,.113,1.13,1.531,teak)
        box(x-1.576*s,a,z+1.62,.042,1.035,1.414,chalk)
        // Small seascape prints on the inside back wall.
        const u=x-1.544*s
        box(u,a,z+1.64,.034,.88,1.275,[0xffbe8e,0xa9d0df,0xf8ad93][1+j])
        box(u+.027*s,a,z+1.34,.03,.88,.675,[blue,0x338eac,0x244a73][1+j])
        tube(u+.048*s,a-.169,z+1.986,.283,.283,.026,brass,0,0,half)
        for(let k=0;k<5;k++)box(u+.051*s,a+.21*Math.cos(k*9),z+1.17+k*.092,.022,.28,.024,milk)
      }
      tube(x,y,z+2.8,.024,.024,.31,ink)
      p.cone(x,y,z+2.59,.387,.387,.17,brass)
      p.oval(x,y,z+2.5,.166,.166,.16,0xffda84)
    }else{
      for(const t of sides){
        box(x,y-.97+1.42*t,z+2.68,7.5,.15,.15,oak)
        for(let j=-4;j<=4;j++)box(x+j*.78,y-.97+1.47*t,z+2.56,.049,.061,.287,brass)
        for(let j=0;j<4;j++)tube(x+t*3.55,y-2.42,z+.47+j*.06,.265,.265,.063,0xf1cb89)
      }
    }
    p.detail=0
  }
}

// Planks splinter separately. The top three fall first. The rest stay
// usable as low cover until the remaining bolts give way.
export function timber(p,b,time,near){
  const {x,y,z,w,d,open,gone}=b,alongX=w>d,span=Math.max(w,d)
  function plank(u,v,h,a,c,l,tint,angle=0){
    p.box(x+(alongX?u:v),y+(alongX?v:-u),z+h,a,c,l,tint,alongX?0:half,0,angle)
  }
  if(!gone){
    const h=open?.64:1.19
    for(const s of sides)plank(s*(span/2-.09),0,h/2,.136,.248,h,teak)
    plank(0,0,h*.5,span,.143,h,ink)
  }
  for(let i=0;i<6;i++){
    const h=i<3?.103+i*.214:.733+(i-3)*.182
    const tint=[oak,0xaf693e,0xe5a65b,0xae633e,oak,0xefbe7e][i]
    if(gone||open&&i>=3){
      if(!near)continue
      const inward=alongX?-1:Math.sign(x-X)
      for(const s of sides){
        const a=s*span*.23,c=inward*(.25+.119*i+.14*s)
        fragment(p,b,time,i<3?b.brokenAt:b.openedAt??b.brokenAt,alongX?a:c,alongX?c:a,h,
          span*.42,.118,.054,tint,(alongX?0:half)+.17*s*i,.032,.032)
      }
    }else{
      plank(0,0,h,span,.21,i<3?.204:.174,tint)
      if(near)for(const s of sides)for(const t of sides)
        plank(s*(span/2-.098),t*.13,h,.037,.024,.041,dark)
    }
  }
  if(!gone&&near)for(const t of sides){
    plank(0,t*.126,.32,span*.87,.021,.032,dark)
    if(!open)plank(0,t*.125,.822,span*.87,.046,.092,teak,.142)
  }
  if(!near)return
  if(open||gone){
    const age=time>0?time-(b.brokenAt??b.openedAt):Infinity
    if(age>=0&&age<.61){
      const u=age/.61
      p.puff(x,y,z+(gone?.32:.79)+u*.46,.27+2.37*u,.53*(1-u),.3+u,0xd6a476)
    }
    // The two boards leave split fibres and a short end around each bolt.
    for(const s of sides){
      const base=gone?0:.64
      for(let j=0;j<4;j++){
        const a=.114+.044*j
        plank(s*(span*.5-a*.49),.01,base+.039+.04*j,a,.139,.042,
          j%2?teak:oak,s*(j*.13-.17))
      }
      plank(s*(span*.5-.074),0,base+.074,.13,.206,.153,teak)
    }
  }
  if(b.hits&&!gone)for(let i=0;i<Math.min(6,b.hits);i++)for(const t of sides){
    const u=Math.cos(i*4.54)*.73,h=(open?.367:.933)+.125*Math.sin(i)
    plank(u,t*.113,h,.236,.014,.018,ink,.079*i)
    plank(u+.119,t*.114,h+.022,.101,.013,.015,teak,-.277)
    plank(u-.093,t*.113,h-.012,.071,.018,.041,ink,-.23)
  }
}
