import {X} from './lemon-data.js'
import {parcels,floor} from './lemon-layout.js'

const sides=[-1,1],cream=0xfff1d5,navy=0x174275,pine=0x26655d,teak=0x954c2a,
  dark=0x492e2a,gold=0xffb443,rust=0xd95a2b,half=Math.PI/2

// Two existing blank shop walls overlooking A and E. Face their entrances
// towards the flags and keep the fittings out of the lanes on either side.
const shops=[[-88,11,-1],[95,-8,1]].map(([u,y,s])=>{
  const plot=parcels.find(b=>b.x===X+u&&b.y===y&&b.kind==='house')
  const v=y+s*plot.d/2
  return {plot,x:plot.x,y:v,z:floor(plot.x,v),s}
})

export function shopfront(p,b,side,doorway){
  const shop=shops.find(o=>o.plot===b&&o.s===side)
  if(!shop)return false
  const {x,y,z,s}=shop,juice=s<0,frame=juice?pine:navy,paint=juice?0xf7ab30:0x24899a
  function panel(u,v,k,w,d,h,color,pitch=0){
    p.box(x+u,y+v*s,z+k,w,d,h,color,0,s*pitch)
  }
  // Shutters beneath a timber balcony, shade and enamel sign.
  panel(0,.038,.33,b.w,.086,.68,frame)
  doorway(p,x-2.15,y,z+.045,s>0?0:Math.PI,true,frame,true)
  for(const u of [-2.15,1.39])doorway(p,x+u,y,b.top-2.29,s>0?0:Math.PI,false,frame,true)
  panel(0,.383,3.94,6.76,.87,.158,cream)
  panel(0,.847,4.68,6.8,.089,.088,frame)
  for(let j=-12;j<=12;j++)panel(j*.277,.843,4.31,.033,.047,.73,frame)
  for(const t of sides){
    panel(3.328*t,.436,4.68,.077,.82,.089,frame)
    panel(3.27*t,.25,3.749,.21,.57,.35,cream)
  }
  p.detail=0
  panel(.11,.097,3.432,4.94,.21,.918,frame)
  p.detail=86
  for(let j=-7;j<=7;j++){
    const color=j%2?paint:cream
    panel(j*.438,.616,2.762,.438,1.344,.08,color,-.266)
    panel(j*.438,1.248,2.514,.438,.084,.218,color)
    p.tube(x+j*.438,y+s*1.248,z+2.402,.427,.427,.083,color,0,half)
  }
  for(const t of sides){
    panel(3.104*t,.589,2.53,.092,1.229,.079,teak)
    panel(3.104*t,.342,2.204,.075,.089,.961,teak,-.813)
    panel(3.104*t,.05,1.92,.135,.118,.312,teak)
  }
  panel(1.045,.075,1.57,4.15,.183,1.887,frame)
  panel(1.045,.174,1.63,3.863,.049,1.52,0x243340)
  for(const t of sides)for(let j=0;j<9;j++)
    panel(1.045+t*1.829,.214,.972+j*.156,.326,.076,.131,paint)
  for(const k of [.934,1.592,2.241])panel(1.045,.224,k,3.34,.207,.084,teak)
  panel(1.045,.223,.844,4.39,.477,.175,cream)
  p.detail=50
  for(let j=0;j<4;j++){
    const u=-.127+j*.769
    if(juice){
      // Amber bottles with ceramic stoppers, fruit in wooden trays.
      for(let i=0;i<4;i++){
        const a=x+u+(i-1.5)*.158
        p.tube(a,y+s*.262,z+1.833,.131,.131,.41,i%2?0xffcc33:0xef8123)
        p.tube(a,y+s*.262,z+2.096,.064,.064,.134,cream)
        p.tube(a,y+s*.262,z+2.161,.081,.081,.049,frame)
        panel(a-x,.33,1.83,.091,.015,.136,cream)
        p.oval(a,y+s*.321,z+1.128,.157,.162,.204,i%2?gold:0xffe143,.12,.25,.82)
      }
      panel(u,.284,1.012,.726,.275,.199,j%2?teak:0xb97542)
      panel(u,.426,1.005,.62,.021,.042,0xd49152)
    }else{
      // Cork floats, copper end caps and rolls of sailcloth.
      const h=1.138+.066*(j%3)
      panel(u,.247,1.868,.032,.044,.716,dark)
      p.oval(x+u,y+s*.274,z+1.881,.274,.236,.427,j%2?rust:cream)
      p.tube(x+u,y+s*.274,z+1.875,.286,.286,.087,j%2?cream:navy)
      for(let i=-1;i<=1;i++){
        const a=x+u+i*.198
        p.tube(a,y+s*.298,z+h,.178,.178,.327+(j%3)*.132,[cream,rust,paint][i+1])
        p.tube(a,y+s*.298,z+1.112,.19,.19,.062,gold)
      }
    }
  }
  p.detail=86
  return true
}

// Both plinths use the original cover box. All timbers and fittings go
// through the same distance-batched renderer as the neighbouring houses.
const benches=parcels.filter(b=>b.kind==='sail')
const facing=b=>b.x>X+86?1:-1
export function bench(p,b){
  const {x,y,top:z,w,d}=b,s=facing(b),mast=x+2.716*s
  p.box(x,y,z-.189,w+.072,d+.072,.235,navy)
  p.box(x,y,z-.338,w+.041,d+.041,.052,gold)
  for(let i=-6;i<=6;i++)p.box(x+i*.461,y,z+.009,.45,d,.042,[teak,0xb46e43,0xbe8051][Math.abs(i%3)])
  p.tube(mast,y,z+3.15,.182,.182,6.34,teak)
  p.oval(mast,y,z+6.364,.202,.202,.252,gold)
  p.tube(x,y,z+1.263,.136,.136,5.72,teak,0,0,half)
  p.detail=50
  for(const k of [.19,1.25,5.99,6.231])p.tube(mast,y,z+k,.237,.237,.13,k===1.25?navy:gold)
  for(let i=-3;i<=3;i++){
    const a=mast-s*(.225+(i+3)*.838)
    p.tube(a,y,z+1.341,.044,.044,.294,dark)
    p.tube(a,y,z+1.263,.163,.163,.057,cream,0,0,half)
    p.tube(mast-s*.088,y,z+1.49+(i+3)*.738,.029,.029,.353,dark,0,0,half)
  }
  for(const t of sides){
    // Two stays with brass turnbuckles. Both terminate inside the bench.
    const rise=5.98,run=1.252
    p.tube(mast,y+t*run*.5,z+.038+rise*.5,.037,.037,Math.hypot(run,rise),navy,0,t*Math.atan2(run,rise))
    p.tube(mast,y+t*run,z+.077,.242,.242,.151,dark)
    p.tube(mast,y+t*1.171,z+.429,.087,.087,.417,gold,0,t*Math.atan2(run,rise))
    // Rolled striped canvas and wooden cradles on the other end.
    const u=x-s*1.636,v=y+t*.734
    for(const l of sides)p.box(u+l*.686,v,z+.118,.146,.924,.169,dark)
    for(let j=-1;j<=1;j++){
      const h=z+(j?.416:.786),color=j<0?navy:j?cream:rust
      p.tube(u,v+j*.239,h,.438,.438,1.982,color,0,0,half)
      for(const l of sides){
        p.tube(u+l*.681,v+j*.239,h,.465,.465,.104,0xe1ac60,0,0,half)
        p.tube(u+l*1.011,v+j*.239,h,.163,.163,.063,dark,0,0,half)
      }
    }
  }
  p.detail=0
}

function sailcloth(T){
  if(typeof document==='undefined')return null
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=1024
  const c=sheet.getContext('2d')
  c.fillStyle='#fff0ce';c.fillRect(0,0,1024,1024)
  const ink='#154676',aqua='#218392',ochre='#f0a329'
  function stroke(points,color,width){
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  // Stitched cotton panels, reef bands and rope edging.
  for(let y=88;y<980;y+=112){
    c.fillStyle=y%224===88?'#fcdfb9':'#fff6e0';c.fillRect(0,y,1024,112)
    stroke([[0,y],[1024,y]],'#89552d77',4)
    c.setLineDash([6,4]);stroke([[0,y+6],[1024,y+6]],'#8a512e9c',2);c.setLineDash([])
  }
  for(let i=0;i<256;i++){
    c.fillStyle=i%3?'#a37a3b17':'#fefbda88';c.fillRect(i*4,0,1,1024)
  }
  c.fillStyle=ink;c.fillRect(0,882,1024,142)
  c.fillStyle=aqua;c.fillRect(0,824,1024,39)
  c.fillStyle=ochre;c.fillRect(0,806,1024,9)
  c.fillStyle=ink;c.fillRect(0,0,1024,207)
  c.fillStyle='#de562e';c.fillRect(0,222,1024,35)
  const edge=[[32,32],[32,992],[992,992],[32,32]]
  stroke(edge,ink,55);stroke(edge,ochre,31);stroke(edge,'#ffedba',19)
  c.setLineDash([8,4]);stroke(edge,'#704a27',3);c.setLineDash([])
  // Sunset and waves. Kept inside the triangular UVs so the remainder
  // of the same sheet can carry both enamel shop signs.
  c.save();c.translate(290,605)
  for(let i=0;i<15;i++){
    c.save();c.rotate((i-7)*.212)
    stroke([[0,-125],[0,i%2?-183:-155]],ochre,16)
    c.restore()
  }
  c.fillStyle='#e4512b';c.beginPath();c.arc(0,0,110,Math.PI,Math.PI*2);c.fill()
  for(let i=0;i<3;i++){
    c.beginPath()
    for(let j=-166;j<=166;j++)c.lineTo(j,32+i*40+14*Math.sin(j*.056))
    c.strokeStyle=i===1?aqua:ink;c.lineWidth=19;c.stroke()
  }
  c.restore()
  for(const [i,title,sub] of [[0,'ΛΕΜΟΝΑΔΑ','L E M O N A D E'],[1,'ΙΣΤΙΟΡΑΦΕΙΟ','S A I L   L O F T']]){
    const y=24+i*122
    c.fillStyle=i?ink:'#185043';c.fillRect(520,y-5,492,104)
    c.strokeStyle='#ffd274';c.lineWidth=3;c.strokeRect(531,y+6,470,82)
    c.fillStyle='#fff6da';c.textAlign='center';c.font='bold 49px Georgia, serif';c.fillText(title,766,y+53,378)
    c.fillStyle='#ffca61';c.font='bold 20px Arial';c.fillText(sub,766,y+77)
    for(const x of [555,977]){
      c.beginPath();c.arc(x,y+46,10,0,Math.PI*2);c.fill()
    }
  }
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}

// One indexed cut per sail. Barycentric weights vanish on the seams so
// the corners, leech and both spars stay fixed as the cloth fills.
function canvasGeometry(T){
  const pos=[],uv=[],faces=[],wind=[]
  const n=26
  for(const b of benches){
    const s=facing(b)
    for(let j=0;j<=n;j++)for(let i=0;i<=n-j;i++){
      const a=i/n,h=j/n,k=pos.length/3
      const bow=27*a*h*(n-i-j)/n
      pos.push(b.x-X+s*(2.491-5.03*a),b.top+1.446+4.447*h,-b.y-bow*(.338+.046*Math.sin(36*h)))
      wind.push(0,0,-bow*.247)
      uv.push((32+960*a)/1024,(32+960*h)/1024)
      if(i+j===n)continue
      const next=k+n-j+1
      faces.push(k,k+1,next)
      if(i+j<n-1)faces.push(k+1,next+1,next)
    }
  }
  for(const [i,{x,y,z,s}] of shops.entries()){
    const k=pos.length/3
    for(const h of [0,1])for(const a of [0,1]){
      pos.push(x-X+.11+s*(.5-a)*4.79,z+3.432+(h-.5)*.858,-y-s*.212)
      wind.push(0,0,0)
      uv.push((525+a*482)/1024,1-(24+122*i+(1-h)*94)/1024)
    }
    faces.push(k,k+1,k+2,k+1,k+3,k+2)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.morphTargetsRelative=true
  g.morphAttributes.position=[new T.Float32BufferAttribute(wind,3)]
  g.setIndex(faces);g.computeVertexNormals()
  return g
}

// Helical hawsers wound around the open centres of the two reels.
function ropeGeometry(T){
  const pos=[],faces=[],colors=[],c=new T.Color()
  for(const b of benches)for(const side of sides){
    const x=b.x-X+facing(b)*.965,y=b.y+side*.706
    for(let j=0;j<=144;j++){
      const a=j*Math.PI/12,r=.515-.071*j/144
      c.setHex(j%3===0?0xa66e36:0xe2b56f)
      for(let i=0;i<8;i++){
        const angle=i*Math.PI/4,d=r+.053*Math.cos(angle),k=pos.length/3,u=i===7?k-7:k+1
        pos.push(x+d*Math.cos(a),b.top+.085+j*.00443+.053*Math.sin(angle),-y-d*Math.sin(a))
        colors.push(c.r,c.g,c.b)
        if(j<144)faces.push(k,k+8,u,u,k+8,u+8)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(faces);g.computeVertexNormals()
  return g
}

export function sailLoft(T,group,{day,sea}){
  const map=sailcloth(T)
  function add(name,g,params){
    const mat=new T.MeshLambertMaterial({side:T.DoubleSide,...params})
    if(day)mat.onBeforeCompile=shader=>day.receive(shader,sea)
    const mesh=new T.Mesh(g,mat)
    mesh.name=name;mesh.position.x=X;mesh.layers.enable(1);group.add(mesh)
    return mesh
  }
  const sails=add('Sail Loft canvas',canvasGeometry(T),{map})
  const coils=add('Sail Loft coils',ropeGeometry(T),{vertexColors:true})
  return {
    update(){
      const t=sea.time.value
      sails.morphTargetInfluences[0]=.5+.33*Math.sin(1.41*t)+.17*Math.sin(2.82*t)
    },
    dispose(){
      for(const mesh of [sails,coils]){mesh.geometry.dispose();mesh.material.dispose()}
      map?.dispose()
    }
  }
}
