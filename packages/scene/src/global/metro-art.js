import {X,floor,rooms,roofAt,baseAt} from './metro-layout.js'
import {teamStyle} from './factions.js'
import {spec} from './metro-data.js'

const ink=0x172938,steel=0x466070,graphite=0x263843,ice=0xc1cdd1,paper=0xf2edce
const amber=0xffb035,teal=0x19bab8,red=0xe05c3d
const level=(x,y)=>floor(X+x,y)
function surfaces(p,tint){
  const {box}=p
  // Merge adjacent floor strips first. There are no coplanar overlaps at
  // doorways. The top face of each ramp follows the collision plane.
  const ends=[...new Set([...rooms.flatMap(r=>r.slice(2)),-94,-84,-66,-56,-52,-47,-20,-19,22,42,46])].sort((a,b)=>a-b)
  for(let i=1;i<ends.length;i++){
    const a=ends[i-1],b=ends[i],y=(a+b)/2
    const row=rooms.filter(r=>r[2]<=a&&r[3]>=b).sort((u,v)=>u[0]-v[0])
    const spans=[]
    for(const [l,r] of row){
      const last=spans.at(-1)
      if(last&&l<=last[1])last[1]=Math.max(r,last[1])
      else spans.push([l,r])
    }
    for(const [l,r] of spans){
      const cuts=[l,...[-27,-25,-15,-6,6,27].filter(i=>i>l&&i<r),r]
      for(let j=1;j<cuts.length;j++){
        const x=(cuts[j]+cuts[j-1])/2,w=cuts[j]-cuts[j-1]
        const low=level(x,a),high=level(x,b),z=(low+high)/2
        const slope=Math.atan2(high-low,b-a)
        const h=roofAt(x,y),street=!h
        const paint=street?Math.abs(x)<6?0x575b61:0xa39584:y>46?0x61737e:0x758587
        box(X+x,y,z-.18/Math.cos(slope),w,Math.hypot(b-a,high-low)+.01,.36,paint,0,slope)
        if(h)box(X+x,y,h+.23,w,b-a,.45,0x364e5e)
      }
    }
  }
  // Wall below the elevated café gallery.
  box(X-15.18,-75,16.75,.36,26,3.5,0x955b45)
  for(const [y,z] of [[46,10],[-20,16]]){
    box(X,y,z+3.16,88,.36,6.32,steel)
    box(X,y,z+.22,88,.44,.28,tint(y))
  }
  // Three recessed portals connect the open street and the upper hall.
  for(const s of [1,-1]){
    const y=s>0?-43:-145
    box(X,y,24.7,51,1.88,7.8,0x174554)
    for(const z of [21,27.9])box(X,y,z,51.4,2.11,.34,0xd08b56)
    for(let x=-24;x<=24;x+=2)box(X+x,y,24.7,.18,2,6.4,steel)
  }
  for(const x of [-16,0,16]){
    box(X+x,-44,20.76,10,3.47,.31,graphite)
    p.streak(X+x,-45.7,20.59,9.64,.12,.14,0xffd89e)
  }
}
function architecture(p,o,tint){
  const {x,y,w,d,z,h,kind}=o,{box}=p
  p.boxGroup=Math.floor((y+202)/44)
  const exterior=y< -43&&y> -145
  if(kind==='wall'){
    const tall=exterior?27:y>47?11:y>0?17:23
    box(x,y,tall/2,w,d,tall,exterior?0xa48671:0x71808a)
    const along=w>d,span=Math.max(w,d),segments=Math.ceil(span/4)
    for(let i=0;i<segments;i++){
      const k=(i+.5-segments/2)*span/segments,px=x+(along?k:0),py=y+(along?0:k)
      const base=floor(px,py)
      const beam=(width,height,size,color)=>box(px,py,base+height,along?width:w+.086,along?d+.086:width,size,color)
      beam(span/segments-.02,.47,.94,steel)
      beam(span/segments-.02,2.31,.23,tint(py))
      beam(.13,2.65,5.32,graphite)
      if(exterior){
        beam(span/segments*.72,5.5,2.24,0x334c5b)
        beam(span/segments*.72,9.15,2.24,0x405764)
        beam(span/segments*.84,4.25,.19,paper)
      }
    }
    return
  }
  const paint={screen:steel,locker:0x396074,seat:0x9b5b38,ad:ink,train:0xd4d9d1,
    column:0x9ba7a8,facade:0xaa7053,barrier:0xc6b6a2,crate:0x817458,turnstile:steel}[kind]
  box(x,y,z+h/2,w,d,h,paint||steel)
  if(kind==='train'){
    box(x,y,z+2.17,w+.047,d*.87,1.29,0x184058)
    box(x,y,z+.95,w+.055,d,.44,teal)
    for(let i=-1;i<=1;i++)box(x,y+d*.24*i,z+2.17,w+.071,.073,1.34,ink)
    box(x,y,z+.22,w+.035,d,.44,graphite)
    box(x,y,z+3.38,w+.084,d,.12,teal)
    if(d>6)for(const s of [-1,1]){
      box(x,y+s*2.8,z+.4,w+.15,1.35,.21,ink)
      box(x,y+s*3.93,z+1.94,w+.09,.14,3.28,steel)
    }
  }else if(kind==='facade'){
    box(x,y,z+2.03,w+.1,d-.35,2.64,0x304959)
    for(const s of [-1,0,1])box(x,y+s*1.71,z+2.03,w+.14,.115,2.66,0xebe8d4)
    for(let i=-5;i<=5;i++)box(x,y+i*.53,z+3.71,2.83,.52,.18,i%2?0x9b3d32:paper,0,0,x>X?-.19:.19)
  }else if(kind==='column'||kind==='locker'||kind==='screen'){
    box(x,y,z+.44,w+.08,d+.08,.88,graphite)
    box(x,y,z+2.62,w+.11,d+.11,.47,tint(y))
    box(x,y,z+h-.21,w+.23,d+.23,.42,steel)
  }else if(kind==='ad'){
    box(x,y,z+1.2,w-.36,d+.056,1.66,tint(y))
    for(let i=0;i<3;i++)box(x-.31*i,y,z+1.61-i*.26,w*.67-.44*i,d+.09,.1,paper)
  }else{
    for(const k of [-1,1]){
      box(x+w*.38*k,y,z+h*.5,.13,d+.042,h+.054,graphite)
      box(x,y,z+h*(.5+.37*k),w+.04,d+.024,.085,ink)
    }
    if(kind==='turnstile')box(x,y,z+h+.04,w-.26,d-.26,.09,teal)
  }
}
function build(p,field,lights,viewer){
  // The station lines have fixed wayfinding colours. Headquarters use the
  // same ownership and viewer palette as their deployment markers.
  const tint=y=>{
    const owner=baseAt({y})
    if(owner!=null)return teamStyle(owner,viewer).paint
    return y>36?teal:y< -38?0xe98445:amber
  }
  lights.length=0
  surfaces(p,tint)
  for(const b of field.boxes)if(!b.breakable)architecture(p,b,tint)
  const {box,tube}=p
  p.detail=92
  // Station floor joints, edge warnings, ceiling baffles and luminous rails.
  for(let j=-98;j<=98;j++){
    const y=j*2,street=y< -44&&y> -145
    p.boxGroup=20+Math.floor(y/42)
    if(street){
      if(j%3===0)box(X,y,15.024,.16,3,.027,0xedcf92)
      for(const s of [-1,1])box(X+5.55*s,y,15.026,.106,2,.043,0xf5d690)
      if(y===-100||y===-56)for(let i=-5;i<=5;i++)if(i)box(X+i,y,15.045,.5,3.62,.036,paper)
    }
    for(const [l,r,a,b] of rooms){
      if(y<=a||y>=b||street&&l<27&&r> -26)continue
      const x=(l+r)/2,z=level(x,y),length=r-l,cap=roofAt(x,y)
      if(!cap)continue
      if(j%3===0){
        box(X+x,y,cap-.14,length,.27,.25,graphite)
        for(let dx=l+2.6;dx<r-1.2;dx+=6){
          box(X+dx,y,cap-.36,1.26,3.38,.18,steel)
          lights.push({x:X+dx,y,z:cap-.49})
        }
      }
      if(Math.abs(y)<19||Math.abs(y)>49)box(X+x,y,z+.012,length,.024,.016,0x495b63)
    }
  }
  for(const [y,len,width,z] of [[0,40,42,9],[73,49,24,3],[173,50,42,3],[-173,50,42,15]]){
    p.boxGroup=20+Math.floor(y/42)
    for(let x=-width/2;x<=width/2;x+=3)box(X+x,y,z+.011,.024,len,.014,0x516069)
    for(const s of [-1,1]){
      box(X+s*3,y,z+.026,.15,len,.029,tint(y))
      box(X+s*3.22,y,z+.025,.055,len,.027,paper)
    }
  }
  for(const [,,x,y,z,side] of signs){
    p.boxGroup=20+Math.floor(y/42)
    const py=y+(side?1:-1)*.075
    box(X+x,py,z,5.81,.14,1.18,ink)
    const top=roofAt(x,y)||20.72
    if(top>z)for(const s of [-1,1])box(X+x+s*2.04,py,(z+top)/2,.08,.08,top-z,steel)
  }
  for(const s of [-1,1]){
    p.boxGroup=21
    for(const k of [-1,1])box(X+16*s+k*.8,71,3.05,.12,54,.09,ink)
    box(X+s*12,71,3.035,.43,54,.04,amber)
    for(let i=0;i<24;i++)box(X+s*11.26,46+i*2.18,3.027,.72,.22,.03,paper)
    for(const y of [55,73,91]){
      box(X+s*16,y,6.81,4.66,16.1,.32,ice)
      box(X+s*16,y,6.53,1.84,15.7,.079,0xffffdb)
      for(const j of [-1,1])tube(X+s*16,y+j*4.4,4.76,.09,.09,3.52,amber)
      for(const j of [-1,1]){
        const x=X+s*16
        box(x,y+7.86*j,6.25,4.57,.25,.63,ink)
        box(x,y+7.86*j,3.12,4.57,.25,.18,steel)
        for(const k of [-1,1]){
          p.streak(x+k*1.7,y+7.99*j,6.25,.48,.04,.22,j<0?0xff6438:paper)
          box(x+k*2.1,y+5*j,6.4,.46,2.18,.27,teal)
          box(x+k*2.1,y+5*j,3.055,.46,2.18,.08,amber)
        }
      }
    }
    // Office blocks, glazed storefronts and roofline.
    p.boxGroup=18
    for(const y of [-135,-121,-107,-94,-80,-66,-52]){
      box(X+26.5*s,y,26,3,13.89,22,0x936350)
      for(let j=0;j<4;j++)for(let k=-2;k<=2;k++)
        box(X+24.86*s,y+k*2.6,25+j*3.1,.3,1.82,2.02,(j+k)%3?0x315268:0xe7b976)
    }
    for(const y of [-87,-62,-116]){
      const x=X+s*13
      tube(x,y,18.12,.143,.143,6.22,ink)
      box(x-s*.83,y,21.11,1.82,.17,.16,graphite)
      box(x-s*1.51,y,21.01,.86,.66,.22,paper)
    }
  }
  for(const [l,r,a,b] of spec.ramps){
    const x=(l+r)/2,span=b-a
    p.boxGroup=20+Math.floor(a/42)
    for(let i=0;i<span*2;i++){
      const y=a+(i+.5)*.5
      box(X+x,y,level(x,y)+.021,r-l-.18,.098,.045,graphite,0,-.24)
    }
    for(const k of [l+.22,r-.22]){
      const pitch=Math.atan2(-6,span)
      for(const [height,w,color] of [[.5,.25,steel],[1.07,.35,ink],[.96,.31,amber]])
        box(X+k,(a+b)/2,level(x,(a+b)/2)+height,w,Math.hypot(span,6),height===.5?.88:.095,color,0,pitch)
    }
  }
  p.detail=0;p.boxGroup=0
}

// Platform signboards share a generated atlas. They belong to this map's
// scene and release all GPU resources on leaving the map.
const signs=[
    ['A','Café Street',0,-43,18.94,0],['B','Ticket Hall',0,-45,19.42,1],
    ['B','West Entry',-16,-45,19.42,1],['B','East Entry',16,-45,19.42,1],
    ['A','Street Exit',0,-17,13.6,0],['C','Platforms',0,17,13.6,1],
    ['B','Ticket Hall',-7,47,8,0],['B','Ticket Hall',7,47,8,0],
    ['B','West Stairs',-20,47,8,0],['C','Northbound',0,92,8,1],['C','Platform',0,92.2,8,0],
    ['C','Platform',8,144,8,0],['A','Café Street',8,-145,20,1],
    ['B','West Alley',-36,-146,19,1],['A','East Service',34,67,7.3,1],
    ['C','East Service',35,-67,19.2,0],['B','Ticket Hall',0,110,8,0],
    ['A','Café Street',-3,-166,18.4,1],['C','Platform',-3,166,6.5,0]
]
function station(T,scene,ambient,sun,field){
  const group=new T.Group()
  scene.add(group)
  scene.fog.color.setHex(0x91a8b3)
  scene.fog.density=.0102
  const geo=new T.BufferGeometry()
  let atlas,mat
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=96*signs.length
    const c=canvas.getContext('2d')
    const verts=[],uv=[]
    signs.forEach(([letter,name,x,y,z,side],i)=>{
      const top=i*96,paint={A:'#ed754c',B:'#ffbe46',C:'#40d5cf'}[letter]
      c.fillStyle='#0a212e';c.fillRect(0,top,512,96)
      c.fillStyle=paint;c.fillRect(8,top+8,80,80)
      c.fillStyle='#0b1d2b';c.font='bold 58px Arial';c.fillText(letter,26,top+69)
      c.fillStyle='#f4fff3';c.font='bold 43px Arial';c.fillText(name,109,top+63,323)
      c.fillText('↑',450,top+63)
      for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        verts.push(X+x+(a-.5)*(side?1:-1)*5.7,z+(b-.5)*1.07,-y)
        uv.push(a,1-(i+1-b)/signs.length)
      }
    })
    atlas=new T.CanvasTexture(canvas);atlas.colorSpace=T.SRGBColorSpace
    geo.setIndex(null);geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    mat=new T.MeshBasicMaterial({map:atlas})
    group.add(new T.Mesh(geo,mat))
  }
  // Project the actor's silhouette onto each intervening corridor entrance.
  // Keep partially visible soldiers, including on the side routes.
  const gates=[-144,-113,-42,-22,22,42,113,144].map(y=>({
    y,gaps:rooms.filter(([,,s,n])=>y>s&&y<n)
  }))
  let cx,cy,above
  return {hidden(a){
    if(above||Math.abs(a.y-cy)<5)return false
    const dx=a.x-X-cx,dy=a.y-cy,margin=1.8*(1+Math.abs(dx/dy))
    for(const gate of gates){
      const f=(gate.y-cy)/dy
      if(f<=0||f>=1||Math.abs(a.y-gate.y)<2)continue
      const x=cx+dx*f
      if(!gate.gaps.some(([l,r])=>x>=l-margin&&x<=r+margin))return true
    }
    return false
  },update(camera){
    cx=camera.position.x-X;cy=-camera.position.z;above=camera.position.y>22
    const outside=camera.position.z>45&&camera.position.z<145&&Math.abs(camera.position.x-X)<26
    const dark=field.dark&&!outside
    ambient.intensity=dark?1.04:outside?1.85:2.34
    ambient.color.setHex(dark?0xffac77:outside?0xfff6e1:0xd9f4ff)
    sun.intensity=dark?.44:outside?2.45:1.1
    scene.fog.density=outside?.008:.011
  },dispose(){scene.remove(group);geo.dispose();atlas?.dispose();mat?.dispose()}}
}
function draw(p,m,camera,field,lights){
  if(!field.dark)for(const b of lights)if(Math.abs(camera.position.z+b.y)<65)
    p.streak(b.x,b.y,b.z,.98,3.23,.074,0xdffaff)
  for(const o of field.boxes){
    if(!o.breakable)continue
    const {x,y,z,h,d,w,kind}=o
    if(o.gone){
      if(kind==='booth'){
        p.box(x,y,z+.038,w,d,.076,graphite)
        for(let i=0;i<12;i++)p.box(x+Math.sin(4*i)*2,y+Math.cos(i)*2,z+.13,.83,.23,.09,i%4?steel:amber,i)
      }
      continue
    }
    if(kind==='glass'){
      p.box(x,y,z+h/2,w,d,h,0x31728a)
      for(const t of [.07,.54,.57,.94])p.box(x,y,z+t*h,w+.037,d+.037,.076,t===.54?paper:steel)
      for(const s of [-1,0,1])p.box(x+s*(w-.19)/2,y+s*(d-.19)/2,z+h/2,.3,.3,h,ink)
    }else if(kind==='booth'){
      p.box(x,y,z+.69,w,d,1.38,steel)
      p.box(x,y,z+2.29,w-.14,d-.14,1.8,0x1c526d)
      p.box(x,y,z+1.41,w+.4,d+.4,.11,paper)
      p.streak(x,y,z+3.18,w+.15,d+.15,.07,0xffe3a7)
      for(const t of [-1,0,1]){
        p.box(x+t*2.42,y,z+2.29,.12,d,1.79,ink)
        p.box(x,y+t*2.42,z+2.29,w,.12,1.79,ink)
      }
      p.box(x,y,z+3.44,w+.52,d+.52,.46,amber)
      for(const s of [-1,1])for(const t of [-1,1])p.box(x+s*2.32,y+t*2.32,z+2.2,.21,.21,2,graphite)
    }else{
      p.box(x,y,z+h/2,w,d,h,kind==='wood'?0xb7804a:graphite)
      for(let i=-2;i<=2;i++)p.box(x+i*.68,y,z+1.65,.3,d+.1,2.2,field.armed?red:amber,0,0,.33)
    }
  }
  for(const f of m.flags){
    const base=f.floor,color=teamStyle(f.owner,m.team).paint
    const x=f.x+(f.id==='B'?3:0)
    p.tube(x,f.y,base+2.35,.098,.098,4.7,steel)
    p.box(x+.8,f.y,base+3.84,1.58,.069,1.03,color)
    for(const s of [-1,1]){
      p.box(f.x,f.y+s*f.length/2,base+.04,f.width,.096,.044,color)
      p.box(f.x+s*f.width/2,f.y,base+.04,.096,f.length,.044,color)
    }
  }
  // Emergency strips remain visible under reduced light and never strobe.
  if(field.dark)for(let y=-188;y<=192;y+=6){
    if(Math.abs(camera.position.z+y)>58)continue
    for(const [l,r,a,b] of rooms)if(y>a&&y<b)for(const x of [l+.31,r-.31])
      p.glow(X+x,y,level(x,y)+.49,.21,2.6,.085,0xff6c33)
  }
}
export function terrain(field,viewer){
  const lights=[]
  return {site:{x:X,y:0,w:45,l:200,height:3},field:'',bank:'0.',markings:'',
    build:p=>build(p,field,lights,viewer),station:(...args)=>station(...args,field),draw:(...args)=>draw(...args,field,lights)}
}
