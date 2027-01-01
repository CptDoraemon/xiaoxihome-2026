import {X} from './lemon-data.js'
import {floor,parcels} from './lemon-layout.js'
import {rooms} from './lemon-rooms.js'

export const blueDoors=[[8.2,76.02],[13,78.01]]
export const pergolas=[5,12]
export const pillars=[-45.7,-40.3]

// The wood, outer leaves and fruit share the same branch tips.
function canopy(b,visit){
  for(const side of [-1,1]){
    const x=b.x+side*b.w*.27
    for(let i=0;i<11;i++){
      const a=i*2.4+side*.53,r=i===10?.12:i<6?.862:.648
      const z=b.top+(i===10?3.59:i<6?2.37:2.991)+.137*Math.cos(i*4.7)
      visit(x+r*Math.sin(a),b.y+r*Math.cos(a),z,x,a,i)
    }
  }
}
export function citrus(p,b){
  for(const s of [-1,1]){
    const x=b.x+s*b.w*.27
    p.tube(x,b.y,b.top+.021,Math.min(1.94,b.w*.42),Math.min(1.94,b.d*.82),.067,0x614331)
    p.tube(x,b.y,b.top+1.09,.264,.268,2.24,0x804a33)
    for(let i=0;i<5;i++){
      const a=i*1.257
      p.oval(x+.177*Math.sin(a),b.y+.177*Math.cos(a),b.top+.183,.146,.198,.65,0x663a2a,a,.73)
    }
  }
  canopy(b,(x,y,z,u,a,i)=>{
    const run=Math.hypot(x-u,y-b.y),rise=z-b.top-1.273
    p.tube((x+u)/2,(y+b.y)/2,z-rise*.5,.113,.112,Math.hypot(run,rise),0x774330,a,-Math.atan2(run,rise))
    p.oval(x,y,z,1.069,1.11,.943,i%3?0x385f37:0x52762c,a,.083,a)
    if(i===10)return
    for(let j=0;j<3;j++){
      const t=a+(j-1)*.77,h=z-.22-.261*Math.abs(Math.sin(18*i+j))
      const r=j===1?.606:.521,v=x+r*Math.sin(t),w=y+r*Math.cos(t)
      p.tube(v,w,h+.151,.024,.024,.163,0x776129)
      p.oval(v,w,h,.184,.176,.261,j===1?0xffe43b:0xffbc1e,a,.22,t*.024)
      p.oval(v,w,h-.126,.059,.059,.07,0xf3aa21)
    }
  })
  if(b.w>5)harvest(p,b)
}

// The two large planters in Lemon Court. Keep the harvest entirely on the
// existing stonework, with alternating terracotta and glazed rim stones.
function harvest(p,b){
  const {x,y,top:z}=b
  p.detail=50
  for(const s of [-1,1]){
    const u=x+s*b.w*.27
    for(let j=0;j<20;j++){
      const a=j*Math.PI/10
      p.box(u+Math.sin(a),y+Math.cos(a),z+.065,.307,.154,.166,
        j%4?0xc26a3f:0xf1ae64,a)
      if(j%4!==1)continue
      p.oval(u+.585*Math.sin(a),y+.585*Math.cos(a),z+.144,.194,.233,.186,
        j%3?0xffd22b:0xf99519,a,.917)
    }
    const v=y+s*.786
    p.box(x,v,z+.061,.913,.616,.081,0x743c23)
    for(const t of [-1,1]){
      for(const k of [.139,.272]){
        p.box(x,v+t*.298,z+k,.936,.044,.109,0xba7236)
        p.box(x+t*.455,v,z+k,.041,.549,.109,0xa75b2c)
      }
      for(const j of [-1,1])p.box(x+.399*t,v+.245*j,z+.198,.061,.065,.33,0x753d28)
    }
    for(let j=-1;j<=1;j++)for(let i=-2;i<=2;i++){
      const a=8*j+i+v
      p.oval(x+i*.161,v+j*.157,z+.248+Math.sin(a)*.033,.153,.162,.238,
        (i+j)%3?0xffdd26:0xffaa25,a,.454,a*.13)
    }
  }
  p.detail=0
}

// Folded leaves and three paper-thin bracts around a pale flower. Combine
// each garden in one mesh so the pergolas can cull independently of the bay.
export function hangingGardens(T,group,{day,sea}){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  if(day)mat.onBeforeCompile=shader=>day.receive(shader,sea)
  const meshes=[],tint=new T.Color()
  let seed=412
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=list=>list[Math.floor(rand()*list.length)]
  const leaf=[0x37642d,0x578435,0x809b49,0x28624b,0x33592d]
  const flowers=[0xcf1459,0xf32d80,0xe31966,0xfb5586,0xbd1457,0xfc829e]
  const pos=[],colors=[],indices=[]
  function point(x,y,z,k){
    pos.push(x,z,-y)
    colors.push(tint.r*k,tint.g*k,tint.b*k)
  }
  function petal(x,y,z,a,e,r,w,color){
    const n=pos.length/3
    const dx=Math.cos(a),dy=Math.sin(a),rise=Math.sin(e)*r,run=Math.cos(e)*r
    tint.setHex(color)
    point(x,y,z,.55)
    for(const s of [-1,1])point(x+dx*run*.45-s*dy*w,y+dy*run*.45+s*dx*w,z+rise*.45+r*.14,1)
    point(x+dx*run,y+dy*run,z+rise,1.23)
    point(x+dx*run*.44,y+dy*run*.44,z+rise*.44-r*.046,.76)
    indices.push(n,n+1,n+4,n+1,n+3,n+4,n+3,n+2,n+4,n+2,n,n+4)
  }
  function spray(x,y,z,scale){
    for(let i=0;i<10;i++){
      const a=i*2.4+rand()*.77,h=(rand()-.68)*2
      const r=(.156+rand()*.092)*scale
      petal(x,y,z,a,h,r,.345*r,pick(leaf))
      if(i%2)continue
      const u=x+.74*r*Math.cos(a),v=y+.74*r*Math.sin(a),b=z+.69*r*Math.sin(h)
      const color=pick(flowers)
      for(let j=0;j<3;j++)petal(u,v,b,a+j*2.094,(rand()-.4)*2.67,r*.46,r*.186,j?color:pick(flowers))
      if(i===2||i===6)petal(u,v,b,a,1,.037*scale,.012*scale,0xffedaa)
    }
  }
  // The stem joins successive points even where the flowers trail off.
  function vine(n,position,scale=1){
    let last
    for(let i=0;i<=n;i++){
      const [x,y,z]=position(i/n)
      if(last){
        tint.setHex(0x484d26)
        const j=pos.length/3
        for(const [u,v,h] of [last,[x,y,z]]){
          point(u-.017,v-.012,h-.014,.76)
          point(u+.017,v+.012,h+.014,1)
        }
        indices.push(j,j+1,j+2,j+2,j+1,j+3)
      }
      last=[x,y,z]
      spray(x,y,z,scale*(.66+rand()*.59)*Math.min(1,1.5-i/n))
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.setIndex(indices);g.computeVertexNormals()
    const mesh=new T.Mesh(g,mat)
    if(day)mesh.layers.enable(1)
    group.add(mesh);meshes.push(mesh)
    pos.length=colors.length=indices.length=0
  }
  for(const [u,y] of blueDoors){
    const x=X+u,z=floor(x,y+.8)
    for(let j=0;j<4;j++){
      vine(27,t=>[x+1.18-.148*j-(2.76-j*.29)*t**3+.1*Math.sin(13*t+j*3),
        y+.31+.137*Math.sin(t*15+j*2),z+.71+(2.33+.084*j)*Math.sin(t*1.94)+.07*Math.cos(22*t+j)],1.14)
    }
    for(let j=0;j<6;j++)vine(7,t=>[x+.94-j*.34+.09*Math.sin(t*5),y+.41+.07*Math.cos(5*t),
      z+3.07-t*(.29+.17*Math.cos(j*3))],.74)
  }
  finish()
  for(const y of pergolas){
    const h=floor(X-43,y)+3.4
    for(const u of pillars){
      const x=X+u
      for(let j=0;j<3;j++)vine(32,t=>[x+.21*Math.cos(t*17+j*2),y+4.42*t-2.21,
        h+.14+.12*Math.sin(t*21+j*2)],1.43)
      for(let j=0;j<9;j++){
        const len=j===0||j===8?1.79:.34+rand()*.52
        vine(Math.ceil(len*8),t=>[x+.14*Math.cos(t*8+j),y-1.76+j*.44+.13*Math.sin(t*6+j),h+.11-t*len],1.19)
      }
      for(const s of [-1,1])vine(15,t=>[x+Math.sign(-43-u)*t*1.71,
        y+s*1.8+.16*Math.cos(t*9),h+.13+.16*Math.sin(t*12)],1.15)
    }
  }
  finish()
  for(const {x,y,z,w,side} of rooms){
    for(const s of [-1,1])if(!side||s===side){
      for(const t of [-1,1])for(const strand of [-1,1]){
        const length=t===s?1.58:2.7
        vine(24,k=>[x+s*(w/2+.21+.21*(1-k)**6+.06*Math.sin(k*16)),
          y+t*2.14+strand*(.252-.18*k+.046*Math.sin((1-k)*17.28)),z+4.48-k*length],.92)
      }
    }
    finish()
  }
  for(const b of parcels)if(b.kind==='lemon'){
    canopy(b,(x,y,z)=>{
      for(let i=0;i<102;i++){
        const a=2.4*i,e=Math.asin((i+.5)/51-1),r=.5*Math.cos(e)
        const u=x+r*Math.cos(a),v=y+r*Math.sin(a),w=z+.42*Math.sin(e)
        petal(u,v,w,a+rand()-.5,e*.7+.5-rand(),.168+.174*rand(),.083,pick(leaf))
      }
    })
    // Low sage and white flowers between the roots. Do not change the
    // random sequence used for other trees or the vines around the shops.
    if(b.w>5)for(const s of [-1,1])for(let j=0;j<16;j++){
      const a=j*Math.PI/8,x=b.x+s*b.w*.27+.793*Math.cos(a),y=b.y+.793*Math.sin(a)
      for(let k=0;k<9;k++){
        const angle=2.4*k+a
        petal(x,y,b.top+.045,angle,.919+.482*Math.cos(k*7+j),.228+.101*Math.sin(5*j+k*2),
          .054,k%2?0x638948:0x40734f)
      }
      if(j%3)continue
      for(let k=0;k<5;k++)petal(x,y,b.top+.241,k*1.257,.32,.079,.034,0xfff8de)
      petal(x,y,b.top+.245,1,1.52,.056,.032,0xffbd24)
    }
    finish()
  }
  return ()=>{for(const mesh of meshes)mesh.geometry.dispose();mat.dispose()}
}
