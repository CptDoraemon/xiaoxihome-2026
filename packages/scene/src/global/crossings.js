import {bridges} from './wake-data.js'
import {clamp} from './config.js'
import {pier,quayAt,slip,onSlip} from './wake-elevation.js'
import {throughShell} from './structures.js'

// Store the spans in road coordinates. The deck is a solid slab, not a
// terrain column: small craft and projectiles can pass beneath it.
const concrete=0xb6b9ac,steel=0x425965,cream=0xfff2cf,amber=0xf7b431,asphalt=0x596369
const spans=bridges.map(b=>{
  const panels=[],edge=b.width/2
  function solid(x,y,z,w,l,h,color){
    panels.push({x,y,z,w,l,h,color,part:'display'})
  }
  solid(0,0,b.z-.7,b.width,2*b.half,.7,concrete)
  for(const side of [-1,1]){
    solid(side*(edge-.18),0,b.z,.36,2*b.half,1.09,concrete)
    for(const end of [-1,1])solid(side*5,end*b.gap*.29,-1,2,2.7,b.z,steel)
    if(b.index===1)solid(side*6,0,b.z,.54,b.half*2,.81,steel)
  }
  return {...b,shell:{panels}}
})
const dock={shell:{panels:pier.map(p=>({...p,z:3.5,h:.5,part:'display'}))}}

export function clipSpans(a,b,from,rise,drop,end,contact){
  const minX=Math.min(a.x,b.x),maxX=Math.max(a.x,b.x)
  const minY=Math.min(a.y,b.y),maxY=Math.max(a.y,b.y)
  if(maxX< -150||minX>445||minY> -12||maxY< -455)return end
  if(minX<=140&&maxX>=60&&minY<=-218&&maxY>=-283)
    end=throughShell(dock,a,b.x-a.x,b.y-a.y,from,rise,drop,end,contact)
  for(const s of spans){
    if(s.x<minX-72||s.x>maxX+72||s.y<minY-72||s.y>maxY+72)continue
    const p={x:s.side(a.x,a.y),y:s.along(a.x,a.y)}
    const t=throughShell(s,p,s.side(b.x,b.y)-p.x,s.along(b.x,b.y)-p.y,from,rise,drop,end,contact)
    if(t<end&&contact){
      const o=contact.o
      contact.o={...o,...s.at(o.x,o.y),yaw:s.yaw}
    }
    end=t
  }
  return end
}
export function boatObstacle(x,y){
  if(quayAt(x,y,1.6)||onSlip(x,y,1.6))return true
  for(const b of bridges){
    if(Math.abs(x-b.x)>42||Math.abs(y-b.y)>42)continue
    const s=Math.abs(b.along(x,y)),n=Math.abs(b.side(x,y))
    if(Math.abs(s-b.gap*.29)<3.1&&Math.abs(n-5)<2.8)return true
  }
  return false
}
export function railSlide(p,r,level){
  for(const b of bridges){
    if(level<b.z-.5||level>b.z+1.1||Math.abs(p.x-b.x)>75||Math.abs(p.y-b.y)>75)continue
    const n=b.side(p.x,p.y),s=b.along(p.x,p.y)
    if(Math.abs(s)>b.half||Math.abs(n)>b.width/2+2)continue
    const edge=b.width/2-r-.36
    let next=clamp(n,-edge,edge)
    if(b.index===1&&level<b.z+.81&&Math.abs(Math.abs(n)-6)<r+.27)
      next=Math.sign(n)*(Math.abs(n)>6&&r<1?6.27+r:5.73-r)
    if(next!==n)Object.assign(p,b.at(next,s))
  }
}

export function drawCrossings(p){
  for(const b of spans){
    const box=(n,s,z,w,l,h,c,pitch=0)=>{
      const q=b.at(n,s)
      p.box(q.x,q.y,z,w,l,h,c,b.yaw,pitch)
    }
    const edge=b.width/2,L=b.half*2,z=b.z
    for(const o of b.shell.panels)box(o.x,o.y,o.z+o.h/2,o.w,o.l,o.h,o.color)
    box(0,0,z+.013,11,L,.026,asphalt)
    for(let i=-b.half+4;i<b.half;i+=9)box(0,i,z+.051,.19,4,.041,cream)
    for(const k of [-1,1]){
      box(k*5.2,0,z+.047,.19,L,.034,amber)
      box(k*(edge-.18),0,z+1.14,.46,L,.12,b.index===2?0x297c8b:cream)
      box(k*(edge-1),0,z-1,.6,L,.68,steel)
      box(0,k*b.gap*.29,z-1.05,b.width,3.3,.68,steel)
      for(let j=-b.half+2;j<b.half;j+=5){
        box(k*(edge-.19),j,z+1.26,.49,.43,.2,amber)
        if(b.index===2){
          box(k*(edge-.17),j,z+1.58,.14,.15,1.04,steel)
          box(k*(edge-.17),j,z+2.06,.36,.49,.17,cream)
        }
      }
      if(b.index===1){
        const oxide=0xba5534
        box(k*6,0,z+7.2,.58,L,.61,oxide)
        for(let i=0;i<=10;i++){
          const s=-b.half+i*10
          box(k*6,s,z+3.85,.56,.57,6.86,oxide)
          if(k===1)box(0,s,z+7.27,12,.43,.36,steel)
          if(i<10)box(k*6,s+5,z+4,.39,11.92,.39,oxide,(i%2?-1:1)*Math.atan2(6.4,10))
        }
      }
      if(b.index===2){
        const s=b.half-7
        box(k*7.43,s,z+3.52,3.05,6.3,.21,0x257587)
        for(const d of [-1,1])box(k*8.67,s+d*2.8,z+2,.17,.17,3,cream)
      }
    }
  }
  for(const q of pier){
    p.box(q.x,q.y,3.75,q.w,q.l,.5,concrete)
    for(const k of [-1,1]){
      const x=q.x+k*(q.w/2-.49)
      p.box(x,q.y,4.04,.39,q.l,.08,amber)
      for(let y=q.y-q.l/2+2;y<q.y+q.l/2;y+=7)p.tube(x,y,4.34,.51,.51,.72,steel)
    }
  }
  for(let x=63;x<=137;x+=6){
    if(onSlip(x,-218,1))continue
    p.tube(x,-219,1.61,1.05,1.05,4.1,steel)
    p.box(x,-217.9,2.17,1.13,.69,3.57,0x273738)
    p.box(x,-217.9,3.42,1.18,.71,.35,amber)
  }
  const {x,y,w,l}=slip,slope=-Math.atan2(4,l),length=Math.hypot(4,l)
  p.box(x,y,1.78,w,length,.44,concrete,0,slope)
  for(const k of [-1,1])p.box(x+k*(w/2-.15),y,2.1,.3,length,.2,amber,0,slope)
  for(let i=-7;i<=7;i++)p.box(x,y+i,2.02-i*4/l,w-1,.16,.04,steel,0,slope)
}
