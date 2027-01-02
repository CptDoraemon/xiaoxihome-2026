import {X,roads,streets,summit} from './lemon-data.js'
import {north,south,land,floor,parcels,shoulders} from './lemon-layout.js'
import {policeSigns} from './lemon-police.js'
import {build} from './lemon-village.js'
import {cupolas} from './lemon-domes.js'
import {spring} from './lemon-fountain.js'
import {windmill} from './lemon-ridge.js'
import {sailLoft} from './lemon-loft.js'
import {anchorage} from './lemon-coast.js'
import {bays} from './lemon-shops.js'
import {hangingGardens,pillars,pergolas} from './lemon-gardens.js'
import {paving,inlays} from './lemon-stone.js'
import {rooms,wall,depth,opening} from './lemon-rooms.js'
import {interiorLight} from './interior-light.js'
import {ruinEffects,coverEffects} from './ruin-effects.js'
import {openings} from './lemon-masonry.js'
import {upper} from './lemon-upper.js'
import {sunsetSea} from './sunset-sea.js'
import {coastalGround} from './coastal-ground.js'
import {occlusion} from './visibility.js'
import {clamp} from './config.js'

export function ambience({x,y}){
  const shore=y>0?north(x-X):south(x-X)
  return [
    {kind:'surf',x,y:shore,z:1,radius:58,gain:.22},
    {kind:'mooring',x:X+15,y:-86,z:3,radius:53,gain:.19},
    {kind:'fountain',x:X,y:0,z:11.4,radius:28,gain:.105}
  ]
}

// A single terrain overlay follows the same road survey as vehicle steering.
function roadPaint(T){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=1920;canvas.height=1200
  const c=canvas.getContext('2d')
  c.translate(960,600);c.scale(6,-6)
  c.fillStyle='#ffffff';c.fillRect(-160,-100,320,200)
  c.lineJoin='round';c.lineCap='round'
  for(const path of roads){
    const route=new Path2D()
    for(const p of path)route.lineTo(p.x-X,p.y)
    function line(w,color){
      c.lineWidth=w;c.strokeStyle=color;c.stroke(route)
    }
    line(8.78,'#9d918b')
    line(8.44,'#ffdfa2')
    line(8,'#908f9f')
    line(6.6,'#878693')
    line(5.93,'#908f9f')
    line(2.37,'#858692')
    line(1.69,'#908f9f')
    c.setLineDash([1.56,2.71]);line(.179,'#efdfad');c.setLineDash([])
    for(const s of [-1,1]){
      const x=117.5*s,y=Math.sign(path[0].y)*24.8
      for(let i=-5;i<=5;i++){
        c.fillStyle=i%2?'#fff3d0':'#c94632'
        c.fillRect(x-.359,y+i*.75-.375,.718,.75)
      }
    }
    for(const p of [path[4],path.at(-5)]){
      c.save();c.translate(p.x-X,p.y)
      for(const s of [-1,1]){
        c.fillStyle='#ffe6b5'
        for(let j=-3;j<=3;j++)c.fillRect(j*.68,s*3.05-.63,.37,1.26)
      }
      c.restore()
    }
  }
  // Mineral stains and soft contact at the feet of the pergola and stalls.
  for(let i=0;i<260;i++){
    const x=Math.sin(i*4.81)*129,y=Math.cos(i*3.74)*73
    const stain=c.createRadialGradient(x,y,0,x,y,1.8+i%5)
    stain.addColorStop(0,i%2?'#a9876e3d':'#71869d36');stain.addColorStop(1,'#ab9a8300')
    c.fillStyle=stain;c.fillRect(x-6,y-6,12,12)
  }
  function contact(x,y,w,d){
    c.save();c.translate(x,y);c.scale(w,d)
    const shadow=c.createRadialGradient(0,0,.13,0,0,1)
    shadow.addColorStop(0,'#291e3599');shadow.addColorStop(.45,'#56365537')
    shadow.addColorStop(1,'#5d496400')
    c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore()
  }
  for(const x of pillars)for(const y of pergolas)for(const s of [-1,1])contact(x,y+s*1.72,.86,.79)
  for(const b of parcels)if(b.kind==='stall'||b.kind==='lemon'||b.kind==='sail'||b.kind==='stone'||b.kind==='crate')
    contact(b.x-X,b.y,b.w*.7+.64,b.d*.7+.83)
  for(const b of [...shoulders.cars,...shoulders.barriers]){
    c.save();c.translate(b.x-X,b.y);c.rotate(b.angle)
    if(b.police!=null){
      contact(0,0,3.79,1.841)
      if(!b.police)contact(.82,0,2.774,2.229)
    }else contact(0,0,2.778,.861)
    c.restore()
  }
  // Ground the permanent walls. Demolishable sites never bake a shadow
  // onto a path that might be open later in the round.
  for(const b of parcels)if(b.kind==='house'&&b.structure==null&&!b.interior){
    const u=b.x-X-b.w/2,v=b.y-b.d/2
    for(const r of [.24,.63,1.18]){
      c.fillStyle=r<.4?'#43223e25':r<1?'#613b5820':'#61405712'
      c.beginPath();c.roundRect(u-r,v-r,b.w+2*r,b.d+2*r,r*1.26);c.fill()
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
const tint=(x,y)=>y>75?0xa29ca7:0xe5dacd
function setup(T,scene,ambient,sun,reduced,context){
  scene.fog.color.setHex(0xffc7b4);scene.fog.density=.0032
  sun.color.setHex(0xffae79);sun.intensity=2.25
  ambient.color.setHex(0xfff7ff);ambient.groundColor.setHex(0xaebfff);ambient.intensity=2.26
  const group=new T.Group()
  scene.add(group)
  const disposeDomes=cupolas(T,group)
  const coast=anchorage(T,group,context)
  const disposeLand=coastalGround(T,scene,context,{view:{x:X,y:0,halfWidth:160,halfLength:100},
    floor,land,boxes:parcels,tint,texture:paving,overlay:roadPaint})
  // Painted route signs use one texture atlas and one draw call.
  const disposeSigns=signs(T,group)
  const police=policeSigns(T,group,shoulders,context)
  const disposeGardens=hangingGardens(T,group,context)
  const disposeInlays=inlays(T,group,context)
  const loft=sailLoft(T,group,context)
  const light=interiorLight(T,group,sun.position,rooms.map(({id,x,y,z,w,side})=>({
    id,x,y,z:z+.055,w:w-2*wall,d:depth-2*wall,
    doors:side?[0,0,1.02]:[-1.85,1.85,1.25],
    lamps:[side?.298*side:1.65,1.22,side?.298*side:-1.65,-1.22],
    window:{enabled:side!==1,width:opening,height:2.67,sill:.96,spacing:.132,
      panel:m=>m?.field.panels.find(b=>b.kind==='shutters'&&b.room===id&&b.x<x)}
  })))
  const water=spring(T,group,context.sea),mill=windmill(T,group,context)
  return {
    update(camera,frustum,m){
      water.update();mill.update();loft.update();coast.update();light.update(m);police?.update(m)
    },
    dispose(){
      coast.dispose();light.dispose();disposeDomes();disposeLand();disposeGardens();disposeInlays?.()
      police?.dispose();disposeSigns?.();water.dispose();mill.dispose();loft.dispose();scene.remove(group)
    }
  }
}
function signs(T,group){
  if(typeof document==='undefined')return
  const labels=['A   LEMON COURT','B   BLUE CHAPEL','C   MARKET','D   FERRY','E   SAIL LOFT','☀   SUNSET   ↑','← B    •    C    •    D →','← D    •    C    •    B →']
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=2048
  const c=canvas.getContext('2d')
  labels.forEach((label,i)=>{
    c.fillStyle=i===5?'#ad502d':'#18528a';c.fillRect(0,128*i,512,128)
    c.strokeStyle='#fff0bb';c.lineWidth=4;c.strokeRect(6,128*i+6,500,116)
    c.fillStyle='#fff7da';c.textAlign='center';c.font='bold 49px Arial'
    c.fillText(label,256,128*i+80,460)
  })
  for(const [j,title,subtitle,bg] of [
    [8,'ΦΟΥΡΝΟΣ','B A K E R Y   •   1 9 5 6','#922e18'],
    [9,'ΚΑΦΕΝΕΙΟ','C A F É   •   Λ Ε Μ Ο Ν Ι','#0e5658'],
    [10,'ΛΙΜΑΝΙ','O L D   F E R R Y','#174883']]){
    c.save()
    c.translate(0,j*128)
    c.fillStyle=bg;c.fillRect(0,0,512,128)
    c.strokeStyle='#ffd185';c.lineWidth=3;c.strokeRect(5,5,502,118)
    c.fillStyle='#ffefcf';c.font='bold 64px Georgia, serif';c.fillText(title,256,71,392)
    c.font='bold 23px Arial';c.fillText(subtitle,256,103,400)
    for(const x of [28,484]){
      c.beginPath()
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,r=i%2?5:14
        c.lineTo(x+r*Math.cos(a),64+r*Math.sin(a))
      }
      c.closePath();c.fill()
    }
    c.restore()
  }
  c.save()
  c.translate(0,11*128)
  c.fillStyle='#172c42';c.fillRect(0,0,512,256)
  c.fillStyle='#ffc85e';c.font='bold 32px Arial';c.fillText('ΑΝΑΧΩΡΗΣΕΙΣ   /   DEPARTURES',256,46,470)
  c.font='bold 30px monospace'
  for(const [j,line] of ['07:30   ΝΑΞΟΣ      A1','10:15   ΠΑΡΟΣ      B2','18:45   ΠΕΙΡΑΙΑΣ   A3'].entries()){
    c.fillStyle='#204263';c.fillRect(8,60+j*62,496,55)
    c.fillStyle='#fff0c9';c.fillText(line,256,98+j*62,474)
  }
  c.restore()
  const menus=[['Fresh daily','Olive loaf','Feta pie','Honey roll','Baklava'],['Specials','Greek coffee','Lemon soda','Frappe','Orange pie']]
  for(const [i,[name,...items]] of menus.entries()){
    c.save();c.translate(256*i,13*128)
    c.fillStyle='#1f3437';c.fillRect(0,0,256,384)
    c.strokeStyle='#d9cba6';c.lineWidth=3;c.strokeRect(8,8,240,368)
    c.fillStyle='#ffffde';c.font='italic bold 42px Georgia';c.fillText(name,128,74,213)
    c.fillStyle='#ebc683';c.fillRect(43,99,170,3)
    c.font='italic 32px Georgia'
    for(const [j,item] of items.entries())c.fillText(item,128,154+j*46,209)
    c.fillText('✦   ✦   ✦',128,345)
    c.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const vertices=[],uv=[]
  const boards=[]
  for(const [i,r] of rooms.entries())for(const s of [-1,1])if(!r.side||r.side===s){
    const x=r.x-X+s*(r.w/2+.15)
    boards.push([8+i,x,r.y,s*Math.PI/2,r.z+3.267,3.29,.705])
    if(r.side)boards.push([13,x-s*.028,r.y+s*2.12,s*Math.PI/2,r.z+1.56,.84,1.26,3,.5*i,.5])
  }
  boards.push([11,8.84,-66.503,Math.PI,3.942,3.24,1.38,2])
  for(const [i,x,y,yaw,z,w=3.06,h=.77,rows=1,col=0,span=1] of [...boards,[0,-131.72,0,-1.57,10.53],[4,131.72,0,1.57,10.53],
    [6,-131.72,0,-1.57,9.65],[7,131.72,0,1.57,9.65],
    [1,-11.89,68.93,3.14,22.9],[2,12.73,6,1.57,12],[2,-12.73,-6,-1.57,12],
    [3,8.65,-65.75,0,4.65],[3,5.15,-72.32,3.14,4.65],[5,19.32,75,1.57,31.25],[5,-23.4,70,1.57,20.65]]){
    for(const [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
      vertices.push(X+x+(u-.5)*w*Math.cos(yaw),z+(v-.5)*h,-y+(u-.5)*w*Math.sin(yaw))
      uv.push(col+(1-u)*span,1-(i+(1-v)*rows)/16)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide})
  group.add(new T.Mesh(g,mat))
  return ()=>{map.dispose();g.dispose();mat.dispose()}
}
const fire={dust:0xd1b9a2,burn:24,drift:1.72}
const engines=shoulders.cars.map(car=>({
  x:car.x+1.47*Math.cos(car.angle),y:car.y+1.47*Math.sin(car.angle),
  z:car.z+.91+1.47*car.slope
}))
function draw(p,m,camera,culling,visible,time){
  bays(p,m,camera,culling,visible,time)
  openings(p,m,camera,time)
  ruinEffects(p,m,camera,time,fire)
  coverEffects(p,m,camera,time,engines,19)
}
export const terrain={build,setup,draw,batches:{wall:1408},customGround:true,actorRange:124,finish:{grain:.18,bias:.00048},flagScale:.5,sun:[-700,438,-266],
  skyFragment:sunsetSea(278,3),visibility:(T,scene)=>occlusion(T,scene,parcels,
    o=>o.kind==='house'&&!o.interior&&o.structure==null?[o.z,o.top-.3]:null)}

export function backdrop(c,m,selected,route,w,h,{x,y,k,mini},{label,fill,white,gold}){
  fill(c,0,0,w,h,'#174961')
  c.save();c.lineJoin=c.lineCap='round'
  c.beginPath()
  for(let i=-158;i<=158;i+=2)c.lineTo(x(X+i),y(north(i)))
  for(let i=158;i>=-158;i-=2)c.lineTo(x(X+i),y(south(i)))
  c.closePath();c.lineWidth=7;c.strokeStyle='#378e99';c.stroke();c.fillStyle='#977e63';c.fill()
  for(const b of parcels)if(b.kind==='house'&&!b.interior){
    const a=x(b.x-b.w/2),z=y(b.y+b.d/2)
    const site=b.structure==null?null:m.field.structures[b.structure]
    if(site?.gone)continue
    if(a<w&&z<h&&a+b.w*k>0&&z+b.d*k>0){
      fill(c,a,z,b.w*k,b.d*k,site?'#eab57b':'#c9b593')
      if(site&&!mini){
        const mid=x(b.x)
        fill(c,mid-.7,z,1.4,b.d*k,'#885538')
      }
    }
  }
  for(const path of [...streets,...roads]){
    const road=roads.indexOf(path)
    c.beginPath()
    for(const q of path)c.lineTo(x(q.x),y(q.y))
    c.lineWidth=Math.max(2,k*(road<0?4:8));c.strokeStyle=road<0?'#ffe1a9':'#384b53';c.stroke()
    if(road>=0){
      c.setLineDash([6,5]);c.lineWidth=route===(road?'D':'B')?4:1;c.strokeStyle=gold;c.stroke();c.setLineDash([])
      for(const q of [path[4],path.at(-5)])fill(c,x(q.x)-3,y(q.y)-3,6,6,gold)
    }
  }
  // Leave the covered passages open on the chart. A breached wall
  // disappears here at the same time as it does on the street.
  for(const b of m.field.boxes)if(b.room&&!b.gone&&b.h>1.25)
    fill(c,x(b.l),y(b.n),Math.max(1.4,b.w*k),Math.max(1.4,b.d*k),b.breakable?gold:'#fff5dc')
  for(const {step} of upper){
    const u=x(step.x),v=y(step.y),d=Math.sign(step.dx)
    for(let j=0;j<5;j++)fill(c,u+j*step.dx*k/5-1,v-k,Math.max(1,k*.38),2*k,'#3c657c')
    if(!mini)label(c,d>0?'↗':'↖',u,v-5,white,clamp(3*k,11,17))
  }
  if(!mini)label(c,'☀ SUNSET',x(summit.x),y(summit.y)-9,white,clamp(k*6,10,14))
  c.restore()
}
