import {X} from './lemon-data.js'
import {floor} from './lemon-layout.js'

function surface(size){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  return canvas.getContext('2d')
}
function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function tooth(c,x,y,w,h,s){
  // Keep the stone edges independent of how often this tile is drawn.
  const rng=random(s),chip=()=>1+rng()*Math.min(7,w*.135)
  c.beginPath()
  c.moveTo(x+chip(),y);c.lineTo(x+w-chip(),y+1)
  c.lineTo(x+w,y+chip());c.lineTo(x+w-1,y+h-chip())
  c.lineTo(x+w-chip(),y+h);c.lineTo(x+chip(),y+h-1)
  c.lineTo(x+1,y+h-chip());c.lineTo(x,y+chip())
  c.closePath();c.fill()
  c.lineWidth=1.4;c.strokeStyle='#28203356';c.stroke()
  c.beginPath();c.moveTo(x+6,y+1.6);c.lineTo(x+w-6,y+2.1)
  c.strokeStyle='#fff8dd77';c.lineWidth=1.65;c.stroke()
}
function grit(c){
  const {width:w,height:h}=c.canvas
  const image=c.getImageData(0,0,w,h),pixels=image.data,rng=random(7093)
  for(let i=0;i<pixels.length;i+=4){
    const g=(rng()-.5)*29+(rng()<.034?-32:0)
    for(let j=0;j<3;j++)pixels[i+j]+=g
  }
  c.putImageData(image,0,0)
}
export function paving(T){
  if(typeof document==='undefined')return
  const c=surface(768),rng=random(186)
  c.fillStyle='#f5ecde';c.fillRect(0,0,768,768)
  // Repeat the straddling slab on both edges with identical chips.
  for(let i=0;i<13;i++){
    const count=i%3===1?8:10,step=768/count,shift=11+rng()*(step-22)
    const edge=Array.from({length:count},(_,j)=>j*step+shift+(rng()-.5)*20)
    for(let j=-1;j<count;j++){
      const k=(j+count)%count,seed=111349+i*17+k
      const x=edge[k]+(j<0?-768:0),y=i*768/13
      const w=edge[(k+1)%count]+(j===count-1?768:0)-x
      const v=174+Math.round(45*Math.sin(seed*19.6)**2)
      c.fillStyle='rgb('+v+','+(v-4)+','+(v+3)+')'
      tooth(c,x+1.7,y+1.64,w-3.4,55.8,seed)
      const r=random(seed*133)
      for(let n=0;n<16;n++){
        c.fillStyle=n%3?'#56463526':'#fffee94d'
        c.fillRect(x+6+r()*(w-12),y+6+r()*45,1+r()*3,1+r()*1.55)
      }
      if(seed%5)continue
      c.beginPath();c.moveTo(x+w*.43,y+2)
      for(let k=1;k<6;k++)c.lineTo(x+w*.43+k*3+r()*8,y+2+k*4.6)
      c.lineWidth=.94;c.strokeStyle='#33253c5a';c.stroke()
    }
  }
  grit(c)
  const map=new T.CanvasTexture(c.canvas)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return map
}

const navy='#194e77',ivory='#fff1d4',gold='#e69d48',slate='#56617a'
function compass(c){
  // Inlaid eight-point wind rose and a broken tessera border.
  c.save();c.translate(256,256)
  for(const [r,color] of [[254,slate],[250,ivory],[245,navy],[219,ivory],[215,gold],[212,ivory],[129,navy],[123,gold],[119,ivory]]){
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  }
  for(let i=0;i<48;i++){
    c.rotate(Math.PI/24)
    c.fillStyle=i%2?gold:ivory
    c.beginPath();c.moveTo(-12,222);c.lineTo(0,242);c.lineTo(12,222);c.fill()
  }
  for(let i=0;i<16;i++){
    c.rotate(Math.PI/8)
    for(const s of [-1,1]){
      c.fillStyle=i%2?(s===1?gold:'#b26036'):(s===1?'#348695':navy)
      c.beginPath();c.moveTo(0,102);c.lineTo(s*24,128);c.lineTo(0,i%2?179:209);c.fill()
    }
  }
  c.strokeStyle='#fff6d89e';c.lineWidth=1.28
  c.save();c.rotate(-.43)
  c.fillStyle=navy;c.beginPath();c.ellipse(-6,6,85,58,0,0,2*Math.PI);c.fill()
  c.fillStyle=gold;c.beginPath();c.ellipse(-6,6,79,52,0,0,2*Math.PI);c.fill()
  c.fillStyle='#ffdc64';c.beginPath();c.ellipse(-13,14,71,43,0,0,2*Math.PI);c.fill()
  c.fillStyle='#28755d';c.beginPath();c.moveTo(63,40)
  c.quadraticCurveTo(12,32,-24,85);c.quadraticCurveTo(42,90,63,40);c.fill()
  c.fillStyle=ivory
  for(const [x,y] of [[-50,-9],[-31,-18],[-13,-21]]){c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fill()}
  c.restore()
  for(let i=0;i<18;i++){
    const r=114+i*8
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
    for(let j=0;j<r*.6;j++){
      c.rotate(10.45/r)
      c.fillStyle='#ffeedb8f';c.fillRect(-.5,r,1.15,8)
    }
  }
  c.restore()
}

// A rope border around a gold anchor, fired into small blue tiles.
function anchor(c){
  c.save();c.clearRect(516,256,244,256);c.translate(638,384)
  for(const [r,color] of [[120,navy],[117,ivory],[111,navy],[92,ivory],[88,'#286d83']]){
    c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  }
  c.save()
  for(let j=0;j<48;j++){
    c.rotate(Math.PI/24)
    c.beginPath();c.ellipse(0,101,4.7,9.7,.66,0,Math.PI*2)
    c.fillStyle=j%4?ivory:gold;c.fill()
  }
  c.restore()
  for(const [w,color] of [[17,navy],[11,gold]]){
    c.strokeStyle=color;c.lineWidth=w;c.lineCap='round'
    c.beginPath();c.arc(0,-55,13,0,Math.PI*2);c.stroke()
    c.beginPath();c.moveTo(0,-42);c.lineTo(0,64)
    c.moveTo(-33,-22);c.lineTo(33,-22)
    c.moveTo(-55,17);c.bezierCurveTo(-45,70,45,70,55,17);c.stroke()
  }
  c.fillStyle=gold
  for(const s of [-1,1]){
    c.beginPath();c.moveTo(s*60,-2);c.lineTo(s*70,28);c.lineTo(s*35,20);c.fill()
  }
  c.beginPath();c.arc(0,0,87,0,Math.PI*2);c.clip()
  c.lineWidth=.86;c.strokeStyle='#fff8d883'
  for(let j=-84;j<=84;j+=7){
    c.beginPath();c.moveTo(-88,j);c.lineTo(88,j);c.moveTo(j,-88);c.lineTo(j,88);c.stroke()
  }
  c.restore()
}

export function stairway(visit){
  for(let i=0;i<78;i++){
    const u=11.8-i*.48,x=X+u,y=78.18+Math.max(0,u-5)*.38
    visit(x,y,floor(x,y),i)
  }
}

// Local mosaics share one atlas. Treads follow the exact stepped geometry.
// Flat medallions and runners only sit on level stretches of the survey.
export function inlays(T,group,{day,sea}){
  if(typeof document==='undefined')return
  const c=surface(1024),rng=random(963)
  c.fillStyle=ivory;c.fillRect(0,0,1024,1024)
  c.clearRect(0,0,512,512)
  compass(c)
  for(let i=0;i<7;i++){
    const y=518+72*i
    c.fillStyle='#dfcfc0';c.fillRect(0,y,1024,69)
    c.fillStyle='#8a7770';c.fillRect(0,y,1024,2)
    let x=0
    for(let j=0;j<12;j++){
      const w=j===11?1024-x:73+rng()*21
      c.fillStyle=[slate,'#67627a','#78798b','#565872','#6f7084'][Math.floor(rng()*5)]
      tooth(c,x+2,y+3,w-4,58,Math.floor(10000*rng()))
      x+=w
    }
    for(let j=0;j<64;j++){
      c.fillStyle=j%2?'#aeb0b4':slate
      c.fillRect(j*16,y+63,14.5,4.5)
    }
  }
  for(let i=0;i<2;i++){
    const x=516+i*255
    c.fillStyle=navy;c.fillRect(x,0,244,512)
    c.fillStyle=ivory;c.fillRect(x+9,0,226,512)
    c.strokeStyle=i?navy:'#429097';c.lineWidth=17
    for(let j=0;j<(i?2:1);j++){
      c.save();c.translate(x,j*256)
      c.beginPath();c.moveTo(206,0);c.lineTo(206,216);c.lineTo(49,216)
      c.lineTo(49,97);c.lineTo(113,97);c.lineTo(113,156);c.lineTo(155,156)
      c.lineTo(155,42);c.lineTo(40,42);c.lineTo(40,0);c.stroke()
      c.fillStyle=gold;c.fillRect(99,235,44,14)
      c.restore()
    }
  }
  anchor(c)
  grit(c)
  const positions=[],uv=[]
  function slab(x,y,z,w,d,u,v,tw,th,turn=false){
    for(const [i,j] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
      positions.push(x+w*(i-.5),z,-y-d*(j-.5))
      uv.push((u+tw*(turn?j:i))/1024,1-(v+th*(turn?i:j))/1024)
    }
  }
  stairway((x,y,z,i)=>slab(x,y,z+.071,.48,3.5,1,518+72*(i%7),1022,69,true))
  slab(X,0,10.013,8.84,8.84,0,0,512,512)
  slab(X-86,-8,8.014,5.67,5.67,0,0,512,512)
  slab(X+86,8,8.014,5.67,5.67,516,262,244,244,true)
  slab(X-43,.9,10.013,2.48,2.48,0,0,512,512)
  for(const s of [-1,1]){
    for(let i=0;i<26;i++)slab(X-43+s*2.381,1.2945+i*.411,10.012,.386,.411,516,0,244,256)
    for(let i=0;i<18;i++)slab(X-7.65+i*.9,s*4.629,10.012,.9,.38,771,0,244,512,true)
  }
  const map=new T.CanvasTexture(c.canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({map,alphaTest:.43,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  if(day)mat.onBeforeCompile=shader=>day.receive(shader,sea)
  group.add(new T.Mesh(g,mat))
  return ()=>{g.dispose();mat.dispose();map.dispose()}
}
