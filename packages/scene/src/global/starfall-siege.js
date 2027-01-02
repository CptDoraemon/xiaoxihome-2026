import {acousticPath} from './acoustics.js'
import {impactField} from './impact-field.js'
import {bastions,crest,planScale as k,widthAt} from './starfall-fort.js'

// The same sites drive static slots, explosion tests and replay indices.
export const tents=[[10,-70.4],[23,-71],[33,-66],[33,-75]]
export const wagons=[[-12,-62.2,.49],[21,-62.4,-.72]]
const sites=[]
function site(x,y,z,radius){
  const id=sites.length
  sites.push({x,y,z,radius})
  return id
}
export const campWagons=wagons.map(([x,y])=>site(x,y,5.4,2))
export const campTents=[-1,1].map(s=>tents.map(([x,y])=>site(s*x,y,5.65,3.6)))
export const banks=[],grove=[],standards=[]
for(const s of [-1,1]){
  for(const y of [-36,24,44,88])banks.push({x:s*15,y,id:site(s*15,y,5.75,4.2)})
  for(let y=-44;y<76;y+=16){
    const x=(widthAt(y)+5)*s
    grove.push({x,y,id:site(x,y,4.7,1.25)})
  }
  for(const y of [221,248])grove.push({x:s*16,y,id:site(s*16,y,5.38,1.2)})
}
for(const b of bastions){
  const [x,y]=b.gun
  standards.push(site(x,y,crest+2,2.62))
}

export function siegeDamage(m){
  const f=m.field,X=f.view.x
  f.props=sites.map(q=>({...f.point(q.x,q.y),z:q.z,stage:0,hits:0}))
  const stamp=impactField(f,(p,r)=>{
    const x=(p.x-X)/k,y=p.y/k,flat=f.floor(p.x,p.y)
    const deck=p.z>=crest-.22
    const surface=deck?crest:flat
    const span=p.span||f.spans.some(b=>Math.abs(p.x-b.x)<b.w/2+1&&Math.abs(p.y-b.y)<b.d/2+1)
    const ditch=Math.abs(x)<9&&y>63&&y<77
    const door=Math.abs(x)<5&&y>119&&y<126
    const kind=span||ditch||door||p.kind==='siege'&&x>42?'wood':
      y<101&&!deck||y>205&&y<261&&Math.abs(x)<18?'soil':'stone'
    // Avoid floating marks on raised masonry, stepped floors, destructible
    // surfaces, or across the mouths of the tunnel and bridge.
    let radius=0
    if(!deck&&!span&&!ditch&&Math.abs(p.z-flat)<1.6&&
      (y<96||y>104&&y<122&&Math.abs(x)<18||y>149&&y<181&&Math.abs(x)<18||
      y>207&&y<252&&Math.abs(x)<22)){
      radius=Math.min(3.5,r*.7)
    }
    return {kind,radius,surface}
  })
  f.blastProps=(p,r)=>{
    stamp(p,r,m.t)
    for(const [i,q] of f.props.entries()){
      if(q.stage||Math.abs(p.z-q.z)>r+1.2)continue
      if(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)>r+sites[i].radius)continue
      q.stage=1;q.hits=1;q.changed=m.t
    }
  }
}

const open={early:0,tail:0},vault={early:.61,tail:.21},mine={early:.87,tail:.45}
export function siegeAcoustics(f){
  const X=f.view.x
  const gallery=(x,y)=>x>22&&x<28&&y>101&&y<155
  f.roomMix=a=>{
    const x=(a.x-X)/k,y=a.y/k
    if(gallery(x,y)&&y>109&&y<151&&a.z<14)return mine
    if((Math.abs(x)<10&&y>54&&y<68&&a.z<8)||
      (y>123&&y<142&&a.z<12&&x<18&&x>-30))return vault
    return open
  }
  f.transmission=acousticPath(f,{floor:f.floor,thinCover:hit=>['crate','bags','revetment'].includes(hit.o?.kind)})
  const sea={...f.point(-82,22),z:2,kind:'surf',radius:111,gain:.24}
  const harbour={...f.point(-156,206),z:3,kind:'surf',radius:130,gain:.32,id:'harbour'}
  const rope={...f.point(-66,117),z:18,kind:'mooring',radius:34,gain:.085}
  const court={...f.point(0,239),z:5,kind:'fountain',radius:32,gain:.13}
  const wind={x:X,y:0,z:0,kind:'wind',radius:10,gain:0}
  const fire={...f.point(5,122),z:5,kind:'fire',radius:30,gain:.16}
  f.ambience=a=>{
    if(f.roomMix(a)===mine)return []
    wind.x=a.x;wind.y=a.y;wind.z=a.z
    wind.gain=a.z>crest?.069:.026
    return f.panels[0].gone?[sea,harbour,rope,court,wind,fire]:[sea,harbour,rope,court,wind]
  }
  f.prepareSounds=['surf','mooring','wind','bell','fountain','fire','stair','tile','turfStep','plankStep','shellFall']
  f.footstep=(state,a)=>{
    const x=(a.x-X)/k,y=a.y/k
    const height=f.floor(a.x,a.y)+a.z
    const plank=Math.abs(x)<4&&y>68&&y<72&&f.panels.some(b=>b.kind==='drawbridge'&&!b.gone)||
      height>=crest-.2&&f.spans.some(b=>!b.gone&&Math.abs(a.x-b.x)<b.w/2&&Math.abs(a.y-b.y)<b.d/2)
    const kind=plank?'plankStep':gallery(x,y)&&height<14?'stair':
      height>9||y>105||Math.abs(x)<10&&y>54&&y<68?'tile':'turfStep'
    state.fx.tool?.({x:a.x,y:a.y,z:height},state.t,kind,a.human)
  }
}
