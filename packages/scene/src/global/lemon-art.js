import {X,roads,streets,summit} from './lemon-data.js'
import {north,south,land,floor,parcels} from './lemon-layout.js'
import {build,cupolas} from './lemon-village.js'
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

function paving(T){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d')
  c.fillStyle='#eae6de';c.fillRect(0,0,512,512)
  for(let i=0;i<12;i++)for(let j=-1;j<=8;j++){
    const x=j*64+(i%2)*32,y=i*512/12,v=182+Math.round(30*Math.sin(i*8+(j+8)%8))
    c.fillStyle='rgb('+v+','+v+','+v+')'
    c.beginPath();c.roundRect(x+1,y+1,62,40.6,[6,3,5,4]);c.fill()
    c.lineWidth=1.85;c.strokeStyle='#64564844';c.stroke()
    c.beginPath();c.moveTo(x+6,y+2.4);c.lineTo(x+56,y+2.4)
    c.strokeStyle='#fff5db80';c.stroke()
    for(let k=0;k<21;k++){
      const q=i*89+((j+8)%8)*821+k*17
      c.fillStyle=k%3?'#88785e25':'#fff3ec55'
      c.fillRect(x+30+26*Math.sin(q*.9),y+20+16*Math.cos(q*1.54),1.5+k%3,1.3)
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return map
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
    for(const p of [path[4],path.at(-5)]){
      c.save();c.translate(p.x-X,p.y)
      for(const s of [-1,1]){
        c.fillStyle='#ffe6b5'
        for(let j=-3;j<=3;j++)c.fillRect(j*.68,s*3.05-.63,.37,1.26)
      }
      c.restore()
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}
const tint=(x,y)=>y>75?0xa29ca7:0xe8d2bd
function setup(T,scene,ambient,sun,reduced,context){
  scene.fog.color.setHex(0xffc7b4);scene.fog.density=.0032
  sun.color.setHex(0xffae79);sun.intensity=2.25
  ambient.color.setHex(0xfff7ff);ambient.groundColor.setHex(0xaebfff);ambient.intensity=2.26
  const group=new T.Group()
  scene.add(group)
  const disposeDomes=cupolas(T,group)
  const disposeLand=coastalGround(T,scene,context,{view:{x:X,y:0,halfWidth:160,halfLength:100},
    floor,land,boxes:parcels,tint,texture:paving,overlay:roadPaint})
  // Painted route signs use one texture atlas and one draw call.
  const disposeSigns=signs(T,group)
  return {dispose(){disposeDomes();disposeLand();disposeSigns?.();scene.remove(group)}}
}
function signs(T,group){
  if(typeof document==='undefined')return
  const labels=['A   LEMON COURT','B   BLUE CHAPEL','C   MARKET','D   FERRY','E   SAIL LOFT','☀   SUNSET   ↑','← B    •    C    •    D →','← D    •    C    •    B →']
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=1024
  const c=canvas.getContext('2d')
  labels.forEach((label,i)=>{
    c.fillStyle=i===5?'#ad502d':'#18528a';c.fillRect(0,128*i,512,128)
    c.strokeStyle='#fff0bb';c.lineWidth=4;c.strokeRect(6,128*i+6,500,116)
    c.fillStyle='#fff7da';c.textAlign='center';c.font='bold 49px Arial'
    c.fillText(label,256,128*i+80,460)
  })
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const vertices=[],uv=[]
  for(const [i,x,y,yaw,z] of [[0,-131.72,0,-1.57,10.53],[4,131.72,0,1.57,10.53],
    [6,-131.72,0,-1.57,9.65],[7,131.72,0,1.57,9.65],
    [1,-11.89,68.93,3.14,22.9],[2,12.73,6,1.57,12],[2,-12.73,-6,-1.57,12],
    [3,8.65,-65.75,0,4.65],[3,5.15,-72.32,3.14,4.65],[5,19.32,75,1.57,31.25],[5,-23.4,70,1.57,20.65]]){
    for(const [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
      vertices.push(X+x+(u-.5)*3.06*Math.cos(yaw),z+(v-.5)*.77,-y+(u-.5)*3.06*Math.sin(yaw))
      uv.push(1-u,1-(1+i-v)/8)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide})
  group.add(new T.Mesh(g,mat))
  return ()=>{map.dispose();g.dispose();mat.dispose()}
}
export const terrain={build,setup,customGround:true,actorRange:124,finish:{grain:.18,bias:.00048},flagScale:.5,sun:[-700,438,-266],
  skyFragment:sunsetSea(278,3),visibility:(T,scene)=>occlusion(T,scene,parcels,
    o=>o.kind==='house'?[o.z,o.top-.3]:null)}

export function backdrop(c,m,selected,route,w,h,{x,y,k,mini},{label,fill,white,gold}){
  fill(c,0,0,w,h,'#174961')
  c.save();c.lineJoin=c.lineCap='round'
  c.beginPath()
  for(let i=-158;i<=158;i+=2)c.lineTo(x(X+i),y(north(i)))
  for(let i=158;i>=-158;i-=2)c.lineTo(x(X+i),y(south(i)))
  c.closePath();c.lineWidth=7;c.strokeStyle='#378e99';c.stroke();c.fillStyle='#977e63';c.fill()
  for(const b of parcels)if(b.kind==='house'){
    const a=x(b.x-b.w/2),z=y(b.y+b.d/2)
    if(a<w&&z<h&&a+b.w*k>0&&z+b.d*k>0)fill(c,a,z,b.w*k,b.d*k,'#c9b593')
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
  if(!mini)label(c,'☀ SUNSET',x(summit.x),y(summit.y)-9,white,clamp(k*6,10,14))
  c.restore()
}
