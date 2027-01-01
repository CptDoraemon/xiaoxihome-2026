// Original transit graphics. All lettering and illustrations live on one
// sheet generated when the Metro world opens. No image requests or text meshes.
import {X,roofAt} from './metro-layout.js'
import {eastServiceEntry} from './metro-data.js'
import {levels} from './metro-chart.js'

const navy='#0b212d',cream='#fff3d9',jade='#46d8c3',gold='#ffbd53',coral='#ff8952'
const lineColors={A:coral,B:gold,C:jade}
export const displays=[[0,8,13.94],[0,-8,13.94],[-8,73,8.13],[8,73,8.13]]
export const service=[[33,10],[37,46],[40,-48],[-36.5,-78]]

export function stationPrint(T,group,field,signs,canvas){
  if(!canvas)return
  const width=canvas.width=1536,height=canvas.height=2048
  const c=canvas.getContext('2d'),cursor=[0,0,0]
  const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const text=(name,x,y,size,color=cream,max=500,align='left',face='Arial')=>{
    c.fillStyle=color;c.textAlign=align;c.font='bold '+size+'px '+face
    c.fillText(name,x,y,max)
  }
  const disc=(x,y,r,color)=>{
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  function panel(h,bg,draw){
    const k=cursor.indexOf(Math.min(...cursor)),x=k*512,y=cursor[k]
    cursor[k]+=h
    if(cursor[k]>height)throw Error('Metro sign atlas overflow')
    c.save();c.translate(x,y)
    c.beginPath();c.rect(0,0,512,h);c.clip()
    fill(0,0,512,h,bg);draw();c.restore()
    // Inset the UV rectangle so signs never sample a neighbouring row.
    return [(x+4)/width,(512-8)/width,1-(y+h-4)/height,(h-8)/height]
  }
  const groups=[[],[],[]],ads=[]
  // Surface normals use the same east / north convention as gameplay.
  function face(tile,x,y,z,w,h,nx,ny,batch=0){
    const data=groups[Number(batch)]
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
      const s=(u-.5)*w
      data.push(x-ny*s,z+(v-.5)*h,-y-nx*s,tile[0]+u*tile[1],tile[2]+v*tile[3])
    }
  }
  const signTiles=new Map()
  function signTile(id,name,down){
    const key=id+name+down
    if(!signTiles.has(key))signTiles.set(key,panel(96,navy,()=>{
      fill(10,10,76,76,lineColors[id])
      text(id,48,69,57,navy,72,'center')
      text(name,105,63,43,cream,269)
      fill(390,17,2,62,'#42707b')
      text(levels[id],442,61,36,lineColors[id],78,'center')
      text(down?'↓':'↑',488,64,47,cream,34,'center')
    }))
    return signTiles.get(key)
  }
  for(const [id,name,x,y,z,side] of signs){
    const normal=side?-1:1
    face(signTile(id,name,Math.abs(y)<50&&!!side),X+x,y+normal*.018,z,5.7,1.07,0,normal)
    if(Math.abs(y)===17||y===47){
      const reverse=y===47?signTile('C','Platforms',false):signTile('B','Ticket Hall',!side)
      face(reverse,X+x,y-normal*.168,z,5.7,1.07,0,-normal)
    }
  }

  const [,,south,north]=eastServiceEntry,entryY=(south+north)/2
  const signZ=roofAt(28,entryY)-.87
  face(signTile('C','East Service',false),X+23.82,entryY,signZ,5.7,1.07,-1,0)
  face(signTile('A','Café Street',false),X+25.24,entryY,signZ,5.7,1.07,1,0)

  const coast=panel(224,'#116d81',()=>{
    disc(387,92,70,'#ffbb57')
    for(let i=0;i<8;i++){
      const x=232+i*46
      fill(x,74+(i*37)%74,39,144,i%2?'#164253':'#225261')
      for(let j=0;j<4;j++)fill(x+4,88+j*20+(i*37)%74,23,5,j%2?gold:jade)
    }
    for(let i=0;i<6;i++)fill(0,165+i*10,512,10,['#f6d07d','#ef985f','#459d9d','#147484','#125668',navy][i])
    text('HARBOUR',22,70,53);text('AFTER SIX',22,122,50)
    text('NIGHT FERRY    /    PIER 04',24,151,17)
  })
  const cafe=panel(224,'#843925',()=>{
    disc(384,113,124,'#dc7247');disc(417,108,41,cream);disc(417,108,25,'#dc7247')
    disc(360,127,63,cream);fill(297,78,126,54,cream);disc(360,92,51,'#562b23')
    disc(360,92,42,'#bb693b');disc(351,84,28,'#f2c483')
    text('MORNING',23,78,49);text('ROAST',23,136,60)
    text('CAFÉ   /   STREET LEVEL',25,188,20,gold)
  })
  const route=panel(224,navy,()=>{
    text('RIVER LINE',21,52,34);text('M2',473,53,33,jade,70,'right')
    fill(0,106,512,10,jade)
    for(const [x,n,label] of [[58,'A','Café Street'],[242,'B','Ticket Hall'],[442,'C','Platform']]){
      disc(x,111,29,lineColors[n]);text(n,x,123,33,navy,44,'center')
      text(label,x,178,20,cream,108,'center')
    }
    fill(20,198,472,2,'#315364')
  })
  const posters=[coast,route,cafe]
  const shopNames=['SORA    /    CAFÉ','PAPER    &    INK','NORTH    ROAST']
  const shops=shopNames.map((name,i)=>panel(88,['#743929','#144d4a','#342837'][i],()=>{
    fill(12,10,488,2,gold);fill(12,75,488,2,gold)
    text(name,256,59,36,cream,456,'center','Georgia')
  }))
  const menu=panel(320,'#183437',()=>{
    text('CAFÉ MENU',256,67,47,cream,428,'center','Georgia')
    fill(35,90,442,3,gold)
    for(const [i,n] of ['Espresso','Cappuccino','Cold brew','Croissant'].entries()){
      text(n,40,136+48*i,32);text(['3.00','4.50','4.00','3.75'][i],466,136+48*i,32,gold,110,'right')
    }
  })
  const terminal=panel(130,navy,()=>{
    fill(12,12,106,106,jade)
    text('M',65,97,86,navy,90,'center')
    text('RIVER STREET',139,65,45)
    text('M2    /    METRO STATION',142,101,23,jade)
  })
  const stationName=panel(116,navy,()=>{
    text('M2',24,79,54,jade)
    text('RIVER STREET',126,74,47,cream,367)
    fill(10,97,492,6,jade)
  })
  const board=panel(168,'#0b1b23',()=>{
    fill(10,9,492,35,'#2c535c')
    text('DEPARTURES',21,35,22);text('DUE IN',490,35,19,cream,120,'right')
    for(const [i,title] of ['01  Harbour East','02  Old Town'].entries()){
      const y=89+55*i
      text(title,24,y,30,gold,340,'left','monospace')
      text(i?'06 MIN':'02 MIN',482,y,28,gold,133,'right','monospace')
      fill(20,y+11,470,2,'#2c4247')
    }
  })
  const alert=panel(168,'#241b18',()=>{
    fill(10,9,492,35,'#8e381a')
    text('EMERGENCY POWER',24,35,23)
    text('SERVICE SUSPENDED',22,94,41,gold,468,'left','monospace')
    text('Follow the amber lights',23,141,29)
  })
  const ticket=panel(84,'#152c3c',()=>{
    text('TICKETS',254,61,53,gold,469,'center')
  })
  const fares=panel(232,'#0b2331',()=>{
    text('FARES',24,55,39);text('M2',482,54,37,jade,100,'right')
    fill(24,72,464,4,jade)
    text('Single ride',24,132,36);text('3.25',484,132,37,gold,120,'right')
    text('Day pass',24,190,36);text('9.00',484,190,37,gold,120,'right')
  })
  const rail=panel(76,'#111f28',()=>{
    text('M2',22,54,39,jade);text('HARBOUR EAST',109,54,36,gold,377,'left','monospace')
  })
  const metal=panel(94,'#182c33',()=>{
    for(let i=0;i<9;i++)fill(16,9+9*i,480,3,'#546574')
  })
  const restricted=panel(128,'#ffb338',()=>{
    text('MAINTENANCE',256,63,50,navy,463,'center')
    text('SERVICE ACCESS   /   04',256,103,26,navy,460,'center')
  })
  const windows=panel(256,'#1c4254',()=>{
    const g=c.createLinearGradient(0,0,0,256)
    g.addColorStop(0,'#213846');g.addColorStop(.46,'#39637a');g.addColorStop(1,'#192f40')
    fill(0,0,512,256,g)
    for(let x=0;x<510;x+=134)fill(x,28,109,6,'#9eb5ba')
    for(let x=0;x<580;x+=69){
      fill(x,126,60,116,'#192e41');fill(x+7,135,45,14,'#376779')
    }
    c.transform(1,0,-.42,1,0,0)
    for(const x of [132,155,391])fill(x,0,x===155?63:13,256,'#d8f6ff24')
  })
  const book=panel(286,'#204342',()=>{
    text('NEW',256,86,65,cream,425,'center','Georgia')
    text('EDITIONS',256,153,65,cream,426,'center','Georgia')
    fill(50,184,412,4,gold)
    text('BOOKS   •   PRINTS',256,246,34,gold,442,'center')
  })
  const shopWindows=[false,true].map(books=>panel(304,'#172636',()=>{
    const g=c.createLinearGradient(0,0,0,304)
    g.addColorStop(0,'#1b2935');g.addColorStop(.42,books?'#4d5950':'#724a37');g.addColorStop(1,'#242637')
    fill(0,0,512,304,g)
    for(const x of [89,359]){
      fill(x-3,0,6,37,navy);disc(x,52,27,navy);fill(x-30,51,60,8,gold)
      for(let i=1;i<=6;i++)disc(x,69,8*i,'#ffd17714')
    }
    for(let i=0;i<3;i++){
      const y=149+51*i
      fill(0,y,512,13,'#2a2324');fill(0,y,512,4,'#b08155')
      for(let j=0;j<(books?29:9);j++){
        const x=12+j*(books?17:56),h=30+(i*9+j*5)%15
        const col=[cream,'#904e3a','#508786','#b48855','#ca7f53'][(i*2+j*3)%5]
        if(books){fill(x,y-h,15,h,col);fill(x+1,y-h+5,13,3,navy)}
        else{fill(x,y-h,34,h,col);fill(x,y-h+4,34,5,navy);fill(x+10,y-h+14,14,9,cream)}
      }
    }
    fill(0,0,512,304,'#0d29415a')
    c.transform(1,0,-.49,1,0,0)
    for(const x of [91,125,394,495])fill(x,0,x===125?103:19,304,'#d0efff1f')
  }))

  let boardIndex=0
  for(const b of field.boxes){
    const {x,y,z,w,d,kind}=b
    if(kind==='ad'){
      ads.push(b)
      for(const s of [-1,1])face(posters[boardIndex++%3],x,y+s*(d/2+.063),z+1.19,w-.29,1.73,0,s,2)
    }
    if(kind==='column')for(const s of [-1,1])
      face(y>40?stationName:route,x,y+s*(d/2+.018),z+1.93,w-.09,y>40?.32:.56,0,s)
    if(kind==='facade'&&b.h>5){
      const s=Math.sign(X-x),index=(Math.round((-y-61)/12)+(s<0?1:0))%3
      face(shops[index],x+s*(w/2+.037),y,z+4.59,5.74,.98,s,0)
      for(const j of [-1,1])
        face(shopWindows[Number(index===1)],x+s*(w/2+.077),y+j*1.31,z+2,2.6,2.54,s,0)
      face(index===1?book:menu,x+s*(w/2+.106),y+.88,z+1.82,1.14,.84,s,0)
    }
    if(kind==='train'&&d>6)for(const s of [-1,1]){
      face(rail,x+s*(w/2+.063),y,z+3.085,2.62,.402,s,0)
      for(const k of [-1.5,-.5,.5,1.5])
        face(windows,x+s*(w/2+.048),y+1.86*k,z+2.17,1.72,1.21,s,0)
    }
    if(kind==='screen'||kind==='locker')for(const s of [-1,1])
      face(metal,x,y+s*(d/2+.017),z+1.84,Math.min(w-.23,3.2),.6,0,s)
    if(kind==='booth')for(const s of [-1,1]){
      face(ticket,x,y+s*2.786,z+3.44,2.56,.43,0,s,true)
      face(ticket,x+s*2.786,y,z+3.44,2.56,.43,s,0,true)
      face(fares,x+s*1.18,y+s*2.469,z+2.37,1.74,.79,0,s,true)
      face(fares,x+s*2.469,y-s*1.18,z+2.37,1.74,.79,s,0,true)
    }
  }
  face(terminal,X,-44.12,24.14,16.7,4.18,0,-1)
  for(const [x,y,z] of displays){
    for(const tile of [board,alert])for(const s of [-1,1])face(tile,X+x,y+s*.154,z,5.07,1.62,0,s,2)
  }
  for(const y of [54,72,90])for(const s of [-1,1])face(stationName,X+s*12.86,y,8.16,5.55,1.29,-s,0)
  for(const [x,y] of service)for(const s of [-1,1])
    face(restricted,X+x,y+s*.111,roofAt(x,y)-1.78,3.64,.9,0,s)

  const atlas=new T.CanvasTexture(canvas)
  atlas.colorSpace=T.SRGBColorSpace
  atlas.anisotropy=4
  const material=new T.MeshBasicMaterial({map:atlas,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  const meshes=groups.map(data=>{
    const attr=new T.InterleavedBuffer(new Float32Array(data),5)
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.InterleavedBufferAttribute(attr,3,0))
    geometry.setAttribute('uv',new T.InterleavedBufferAttribute(attr,2,3))
    const mesh=new T.Mesh(geometry,material)
    group.add(mesh)
    return mesh
  })
  const booth=field.boxes.find(b=>b.kind==='booth')
  // Two faces per sign, six vertices each. Switch just the indices when
  // power changes or the supporting cover is destroyed. Reuse the atlas.
  const variable=meshes[2].geometry
  const index=new T.BufferAttribute(new Uint16Array(12*(ads.length+displays.length)),1)
  variable.setIndex(index)
  let count
  function include(i){
    for(let j=0;j<12;j++)index.array[count++]=i*12+j
  }
  let previous=-1
  return {update(dark){
    let mask=0
    for(let i=0;i<ads.length;i++)if(ads[i].gone)mask|=1<<i
    for(let i=0;i<displays.length;i++){
      const [x,y]=displays[i]
      if(dark||field.outageAt(X+x,y))mask|=1<<(ads.length+i)
    }
    if(mask!==previous){
      count=0
      for(let i=0;i<ads.length;i++)if(!ads[i].gone)include(i)
      for(let i=0;i<displays.length;i++)include(ads.length+2*i+((mask>>>(ads.length+i))&1))
      variable.setDrawRange(0,count);index.needsUpdate=true
      previous=mask
    }
    meshes[1].visible=!booth.gone
    material.color.setScalar(dark?.5:1)
  },dispose(){
    for(const mesh of meshes)mesh.geometry.dispose()
    material.dispose();atlas.dispose()
  }}
}
