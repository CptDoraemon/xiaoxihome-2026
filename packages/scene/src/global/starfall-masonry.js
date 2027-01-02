import {planScale as scale,crest,bastions,crossings,merlons,circuit,bridgeMouth} from './starfall-fort.js'

const tau=Math.PI*2,gold='#e5b662',cream='#ffe4ad',ink='#202f37',red='#97382c'
export function paintFort(tile){
  let seed=1730
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(random()*a.length)]
  function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function disk(c,r,color,x=192,y=192){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
  }
  function poly(c,color,...points){
    c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.fillStyle=color;c.fill()
  }
  function radial(c,count,draw){
    c.save();c.translate(192,192)
    for(let i=0;i<count;i++){draw(i);c.rotate(tau/count)}
    c.restore()
  }
  function age(c,n,strength=.12){
    c.save();c.globalCompositeOperation='source-atop'
    for(let i=0;i<n;i++){
      c.globalAlpha=random()*strength
      rect(c,i%3?'#412c1e':'#fff4c4',random()*384,random()*384,1+random()*6,1+random()*3)
    }
    c.restore()
  }
  function star(c){
    radial(c,8,i=>{
      const r=i%2?82:118
      poly(c,cream,0,0,-19,-25,0,-r)
      poly(c,gold,0,0,19,-25,0,-r)
    })
    disk(c,21,ink);disk(c,14,gold);disk(c,7,cream)
  }
  tile('dial',c=>{
    for(const [r,col] of [[181,'#46362c'],[174,gold],[167,ink],[151,'#426065'],[148,ink],[110,gold],[107,'#2c464c']])disk(c,r,col)
    c.font='bold 26px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=cream
    radial(c,12,i=>c.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],0,-129))
    radial(c,60,i=>rect(c,gold,-2,-163,4,i%5?6:12))
    radial(c,12,()=>poly(c,'#426062',0,0,-10,-47,0,-98,10,-47))
    for(const [a,len] of [[-1,84],[.84,119]]){
      c.save();c.translate(192,192);c.rotate(a)
      poly(c,cream,-4,28,-5,-len+33,-11,-len+29,0,-len,11,-len+29,5,-len+33,4,28)
      c.restore()
    }
    disk(c,13,ink);disk(c,9,gold);age(c,800)
  })
  tile('rose',c=>{
    for(const [r,col] of [[181,'#6c5140'],[176,'#dec795'],[170,'#896847'],[165,'#c1a57c'],[146,'#3d6261'],[138,'#244246']])disk(c,r,col)
    radial(c,48,i=>{
      rect(c,'#806249',-1,-175,2,27)
      if(!(i%3))poly(c,'#934632',0,-169,5,-157,0,-148,-5,-157)
    })
    star(c);age(c,2900,.24)
  })
  for(const [name,col] of [['crimson',red],['marine','#235c60']])tile(name,c=>{
    poly(c,col,16,0,368,0,368,327,192,377,16,327)
    for(const x of [33,342])rect(c,gold,x,0,9,322)
    poly(c,gold,33,318,192,360,351,318,351,324,192,366,33,324)
    for(let j=0;j<10;j++)rect(c,j%2?'#00000010':'#ffffff0b',17+35*j,0,35,320)
    c.save();c.translate(0,88);c.scale(1,.48);star(c);c.restore();age(c,1550,.17)
  })
  tile('stone',c=>{
    rect(c,'#82664d',0,0,384,384)
    for(let j=0;j<10;j++)for(let i=-1;i<5;i++){
      const x=8+(i+j%2*.5)*92,y=8+j*36.8
      rect(c,'#ebcca1',x,y,91.6,36.5)
      rect(c,pick(['#c5a67e','#bfa17b','#cfaf87','#c5a680','#d3b78f']),x+1,y+1.6,90,34)
      for(let n=0;n<4;n++)rect(c,'#603a2312',x+random()*75,y+random()*34,random()*17,1+random()*3)
    }
    age(c,4800,.16)
  })
  tile('paving',c=>{
    rect(c,'#796b59',0,0,384,384)
    for(let j=-1;j<13;j++)for(let i=-1;i<7;i++){
      const x=8+(i+j%2*.5)*368/6,y=8+j*368/12
      rect(c,pick(['#b49c7f','#bcac91','#bda786','#b7a084','#c4b295','#af987b']),x+.55,y+.55,60.3,29.5)
      rect(c,'#ecdbb85c',x+1,y+1,59,1)
    }
    age(c,6300,.2)
  })
  tile('planks',c=>{
    rect(c,'#45322a',0,0,384,384)
    for(let j=-1;j<9;j++){
      const y=8+j*46
      rect(c,pick(['#93613d','#885736','#a9774c','#926547']),0,y,384,44)
      for(let k=0;k<46;k++)rect(c,pick(['#291a1930','#f7cf8c21']),random()*405-60,y+random()*42,12+random()*92,1+random()*2)
      for(const x of [36,348]){disk(c,4,ink,x,y+22);disk(c,2,'#90816d',x-1,y+21)}
    }
    age(c,2500)
  })
  tile('gate',c=>{
    rect(c,ink,0,0,384,384)
    for(let i=0;i<8;i++){
      const x=8+i*46
      rect(c,i%2?'#865333':'#70432e',x,0,44,384)
      rect(c,'#ab784f',x+1,0,2,384)
      for(let j=0;j<19;j++)rect(c,'#381d1733',x+random()*42,random()*384,1+random(),random()*135)
      for(const y of [42,67,179,205,317,342])disk(c,3,ink,x+22,y)
    }
    for(const x of [161,223]){
      disk(c,16,ink,x,224);disk(c,11,gold,x,224)
      c.beginPath();c.arc(x,242,14,0,tau);c.strokeStyle='#c9934a';c.lineWidth=5;c.stroke()
    }
    age(c,650)
  })
  tile('fan',c=>{
    c.beginPath();c.arc(192,376,184,Math.PI,tau);c.clip()
    rect(c,ink,0,0,384,384)
    for(let i=0;i<12;i++)rect(c,'#526660',0,197+i*16,384,5)
    c.translate(192,376)
    for(let i=0;i<9;i++){
      rect(c,'#ba8954',-2,-190,4,190)
      c.rotate(Math.PI/8)
    }
    disk(c,34,gold,0,0)
  })
  tile('door',c=>{
    disk(c,174,'#ecd7aa',192,189);rect(c,'#ecd7aa',18,185,348,199)
    disk(c,148,ink,192,189);rect(c,ink,44,185,296,199)
    for(let i=0;i<9;i++){
      const a=i*Math.PI/8
      c.save();c.translate(192,189);c.rotate(a)
      rect(c,gold,-144,-2,144,4);c.restore()
    }
    rect(c,'#5a3726',53,190,278,194)
    for(let i=0;i<12;i++)rect(c,i%2?'#805134':'#925f3d',54+i*23,196,21,188)
    for(const y of [196,249,350])rect(c,ink,52,y,280,11)
    rect(c,ink,188,191,8,193)
    for(const x of [163,221]){disk(c,12,gold,x,293);disk(c,7,ink,x,293)}
    age(c,2200)
  })
  tile('window',c=>{
    rect(c,'#ecd3a5',0,0,384,384)
    rect(c,'#705340',15,18,354,358)
    rect(c,ink,23,24,338,342)
    for(const x of [112,198])for(let j=0;j<4;j++)rect(c,j%2?'#527075':'#44616b',x,40+j*80,74,70)
    for(const x of [29,286]){
      rect(c,'#295255',x,30,70,330)
      for(let j=0;j<15;j++)rect(c,'#467474',x+4,34+j*21,62,15)
      for(const y of [55,307])rect(c,ink,x,y,70,6)
    }
    age(c,1300)
  })
  tile('crate',c=>{
    rect(c,'#51392c',0,0,384,384)
    for(let j=0;j<7;j++)rect(c,j%2?'#9d7049':'#936644',0,9+j*53,384,50)
    for(const x of [17,325]){
      rect(c,ink,x,0,42,384)
      for(const y of [31,189,349])disk(c,7,'#9d8866',x+20,y)
    }
    poly(c,'#b48b5e',64,26,99,26,322,311,322,358,288,358,64,71)
    rect(c,'#e3c598',76,233,97,88)
    for(const x of [101,142]){
      rect(c,ink,x,258,8,43)
      poly(c,ink,x-9,265,x+4,246,x+17,265)
    }
    age(c,4400,.25)
  })
  tile('tracks',c=>{
    // Broken edges and parallel ruts rather than a hard-edged strip of road.
    for(let j=0;j<98;j++){
      const y=j*4,x=192+4*Math.sin(tau*(y-8)/368)
      const w=110+random()*30
      rect(c,pick(['#ac8859','#ac8d5e','#aa895a']),x-w,y,w*2,4)
      for(const s of [-1,1]){
        const rut=x+s*(66+3*Math.sin(tau*(y-8)/184))
        rect(c,'#79523363',rut-15,y,26+random()*8,4)
        rect(c,'#815f43',rut-7,y,11+random()*6,4)
        rect(c,'#d4aa758c',rut+6,y,2+random()*5,4)
        for(let n=0;n<9;n++)rect(c,pick(['#bb9967','#95784c']),x+s*(w+random()*32),y,2+random()*9,2+random()*4)
      }
    }
    // A few damp ruts, broken gravel and overlapping heel prints.
    for(const [x,y,w,d] of [[119,74,6,44],[258,204,9,52],[248,146,5,23],[124,316,9,38]]){
      poly(c,'#615140',x-w,y,x-4,y-d,x+w,y-13,x+5,y+d)
      poly(c,'#75847a',x-5,y,x-2,y-d*.69,x+w*.6,y-8,x+1,y+d*.85)
      rect(c,'#aeb69e',x-3,y-3,2,d*.48)
    }
    for(let j=0;j<20;j++){
      const x=j%2?179:193,y=j*19+8
      c.save();c.translate(x+6*Math.sin(j*.31),y);c.rotate(j%2?-.21:.17)
      rect(c,'#51392359',-3,-6,7,8)
      rect(c,'#51392370',-3,4,6,4)
      c.restore()
    }
    for(let i=0;i<180;i++){
      const x=84+random()*216,y=random()*384,r=1+random()*2.5
      disk(c,r,'#664a3494',x,y);disk(c,r*.87,'#cfb17a',x+1,y-1)
    }
    age(c,6400,.25)
  })
  tile('wattle',c=>{
    rect(c,'#473328',0,0,384,384)
    for(let i=0;i<8;i++)rect(c,'#8b6541',i*46+2,0,13,384)
    for(let j=-1;j<23;j++)for(let i=-1;i<5;i++){
      const x=8+92*i+j%2*46,y=8+j*16.73
      poly(c,pick(['#8a6040','#a1794e','#916b47','#977553']),x-36,y+4,x,y,x+38,y+3,x+38,y+14,x,y+12,x-36,y+16)
      poly(c,'#c19867',x-36,y+4,x,y,x+38,y+3,x,y+3)
      rect(c,'#36251d55',x+24,y+3,14,12)
    }
    age(c,3100,.21)
  })
  tile('sappers',c=>{
    // The same crossed tools identify both portals and the removable plug.
    for(const [r,col] of [[181,ink],[173,gold],[163,ink],[150,'#325457']])disk(c,r,col)
    for(const s of [-1,1]){
      c.save();c.translate(192,192);c.rotate(s*.76)
      rect(c,ink,-14,-84,28,211)
      rect(c,'#d19e54',-9,-85,18,207)
      if(s===1)poly(c,cream,-67,-71,-32,-99,28,-99,68,-76,16,-81,-15,-81)
      else poly(c,cream,-32,-70,-38,-108,0,-133,38,-108,32,-70)
      c.restore()
    }
    for(const x of [34,350])disk(c,6,gold,x,192)
    age(c,850,.18)
  })
  tile('scar',c=>{
    for(let j=0;j<5;j++){
      const r=143-j*24
      c.beginPath()
      for(let n=0;n<40;n++){
        const a=tau*n/40,d=r*(.82+.31*random())
        c.lineTo(192+Math.cos(a)*d,192+Math.sin(a)*d)
      }
      c.fillStyle=['#a48f6b','#867554','#726146','#574938','#493d32'][j];c.fill()
    }
    for(let i=0;i<94;i++){
      const a=random()*tau,d=111+65*random()
      disk(c,random()*7,pick(['#6b5946','#b69f78','#887053']),192+d*Math.cos(a),192+d*Math.sin(a))
    }
    age(c,2300,.3)
  })
}

export function dressFort(panel,X,boxes){
  const floor=(name,x,y,z,w,d,a=0)=>panel(name,x,y,z,w,d,a,true)
  // Inset the dials between the corner pilasters. The four entrances and
  // windows use the same clockwise local axes as the dial faces.
  for(let i=0;i<4;i++){
    const a=i*tau/4,s=Math.sin(a),c=Math.cos(a)
    const face=(name,r,z,w,h)=>panel(name,s*r,250-c*r,z,w,h,a)
    face('stone',4.025,9.5,7.93,10.95)
    face('dial',4.25,10.35,4.02,4.02*scale)
    face(i%2?'window':'door',4.15,6.24,i%2?2.8:3.87,4.4)
  }
  // The wheel ruts end on dry land at the harbour steps.
  for(const x of [-169,-162])floor('tracks',x,195.5,3.529,5.85,7.05,Math.PI/2)
  floor('tracks',-159,199.65,3.54,5.75,8.35)
  floor('paving',-159,192,3.545,5,5)
  // The field road forks around the hollow ravelin. Keep the bridge gap uncovered.
  for(let j=-2;j<9;j++)floor('tracks',0,-47+j*10,4.021,7.4,10.005,j%2*Math.PI)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)floor('tracks',s*(3+j*5.8),41+j*7,4.025,5.4,9.18,-s*.692)
    for(const y of [62,70,78])floor('tracks',s*17.3,y,4.022,5.4,8.01)
    if(s>0)for(const x of [20,30])panel('stone',x,100.92,9.92,3.96,11.8)
    panel('stone',s*34,100.92,9.92,3.96,11.8)
    panel('crimson',s*34,100.75,11.72,2.5,6.3)
    const rake=Math.atan2(4,2.65)
    // Front faces of the two battered walls. Clip at both door jambs.
    for(const [a,b,z,h] of [[48.41,55.47,6.55,3.06],[55.54,59.47,7.26,1.35],[64.57,67.5,6.55,3.06],
      [48.41,54.8,9.06,1.32],[54.8,61.2,9.06,1.32],[61.2,67.59,9.06,1.32]]){
      const y=(a+b)/2
      panel('stone',s*(.84+.6625*(y-48)+.524),y-.35,z,(b-a)*1.2,h,s*rake)
    }
    panel('stone',s*12.275,68.06,6.29,2.25,3.22,Math.PI)
    for(const [x,y,w,d] of [[2.26,56,4.52,3.97],[3.61,59.5,7.22,3],[4.92,62.5,9.84,3],[5.8,66,11.6,3.98]])
      floor('paving',s*x,y,4.027,w,d)
    floor('tracks',s*6.8,-61.9,4.024,4.76,11,-s*.91)
    floor('tracks',s*17.2,-58,4.025,5.8,12,Math.PI/2)
    panel('stone',s*3.11,55,6.04,1.89,2.68,-s*Math.PI/2)
    for(const [u,y] of [[4.43,57],[5.755,59]])panel('stone',s*u,y,7,1.95,1.68,-s*Math.PI/2)
    panel('sappers',25,127+s*.625,1.87,2.04,2.04*scale,s>0?Math.PI:0,false,
      m=>!(m.field?.passage?.plug.gone??m.passage?.open))
  }
  for(const b of boxes)if(b.kind==='revetment'){
    for(const s of [-1,1])for(let j=-2;j<=2;j++)
      panel('wattle',b.x-X+j*3,b.y+s*1.025,b.z+1.32,3.005,2.36,s>0?Math.PI:0)
  }
  panel('stone',0,47.92,7.03,3,5.94)
  panel('crimson',0,47.66,7.35,2.08,4.46)
  panel('stone',0,54.07,6.42,8.19,4.74,Math.PI)
  panel('rose',0,54.14,6.25,2.84,2.84*scale,Math.PI)
  panel('stone',25,108.91,10,5.97,11.7)
  floor('tracks',21.3,87.16,4.023,5.7,13,-.69)
  floor('paving',25,96.58,4.025,6.01,8.8)
  for(const s of [-1,1]){
    panel('stone',25+s*2.96,104.98,9.88,7.97,11.82,-s*Math.PI/2)
    panel('stone',25+s*2.96,151.02,13,7.97,5.95,-s*Math.PI/2)
  }
  panel('sappers',25,100.485,7.92,2.74,2.74*scale)
  panel('sappers',25,155.515,13.92,2.74,2.74*scale,Math.PI)
  panel('planks',0,70,4.033,7.97,3.96,0,true,m=>!m.field.panels.find(b=>b.kind==='drawbridge')?.gone)
  // A band of darker setts runs beneath the colonnades.
  for(const i of [-4,3])for(let j=0;j<9;j++)
    floor('paving',i*6+3,218+j*6,4.016,6.004,6.004)
  for(const y of [212,218,224,230,236,242,248,254])floor('paving',0,y,4.018,6,6)
  for(let i=-2;i<3;i++)if(i)floor('paving',i*6,239,4.021,6,6)
  floor('rose',0,239,4.046,11,11)
  for(const s of [-1,1]){
    const a=-s*Math.PI/2
    for(let j=0;j<8;j++)panel('stone',s*26.93,218+j*6,8.5,6.004,8.94,a)
    for(let j=0;j<12;j++){
      const y=217+j*4
      for(const z of [6,10])panel('window',s*26.89,y,z,2.18,2.62,a)
    }
    for(const y of [216,240,258])panel(s>0?'crimson':'marine',s*20.22,y,7.08,1.65,3.5,a)
    for(const end of [215,263])for(const u of [30,36]){
      const front=end===215
      panel('stone',s*u,end+(front?-.07:.07),8.5,6.004,8.92,front?0:Math.PI)
      panel('window',s*u,end+(front?-.11:.11),10,2.28,2.62,front?0:Math.PI)
      panel('door',s*u,end+(front?-.19:.19),6.22,2.76,4.41,front?0:Math.PI)
    }
    for(let j=0;j<6;j++)panel('window',s*23-10.5+j*4,272.87,8,2.04,2.92)
    for(const y of [217,223,229,235,241,247,253,259])
      panel('stone',s*20.4,y-1,6.29,1.04,4.39,a)
    panel('stone',s*5.5,122.92,9.8,2.99,11.6)
    panel('crimson',s*5.45,122.68,11.3,1.97,6.8)
    panel('stone',s*12.5,125.96,13.9,10.96,3.77)
    panel('fan',s*12.5,125.90,16.16,9.25,8.28)
    for(let j=0;j<6;j++){
      panel('planks',25+s*2.968,113+4*j,1.96,4.02,3.98,a)
    }
    for(let j=0;j<3;j++)floor('paving',s*12,108+j*7,4.035,9.8,7)
  }
  // Recessed stonework follows the actual piers. Leave the west firing
  // openings and the moving gate independent of all permanent masonry.
  for(const [x,start,end,side] of [[-32,101,143,1],[18,101,144,-1],[-30,126,138,1],
    [-7,123,143,-1],[7,123,143,1],[-4,123,143,1],[4,123,143,-1]]){
    const n=Math.ceil((end-start)/8)
    for(let j=0;j<n;j++){
      const d=(end-start)/n
      const high=Math.abs(x)===32||x===18
      panel('stone',x+side*.071,start+(j+.5)*d,high?9.85:7.88,d+.004,high?11.74:7.9,side*Math.PI/2)
    }
  }
  for(const x of [-31,-29,-21,-19])panel('stone',x,125.94,7.92,1.97,7.71)
  for(const y of [107,114,121])floor('paving',0,y,4.033,8,7)
  panel('rose',0,122.56,14.01,3.12,3.12*scale)
  const intact=b=>b&&!b.gone&&!b.hits
  panel('gate',0,122.965,8,7.97,7.96,0,false,m=>intact(m.field.panels[0]))
  for(let j=0;j<4;j++)floor('planks',25,113.99+j*6,0.035,5.96,6.01)
  for(const b of boxes)if(b.kind==='crate'){
    const x=b.x-X
    for(const s of [-1,1]){
      panel('crate',x,b.y+s*(b.d/2+.05),b.z+b.h/2,b.w-.04,b.h-.5,s>0?Math.PI:0)
      panel('crate',x+s*(b.w/2+.05),b.y,b.z+b.h/2,b.d-.04,b.h-.5,s*Math.PI/2)
    }
    floor('planks',x,b.y,b.top+.018,b.w-.2,b.d-.18)
  }
  // Keep every destructible centre span clear of permanent detail.
  for(const {side,start,end,mid,y,id} of crossings){
    const span=m=>intact(m.field.panels.find(b=>b.id===id))
    for(const dx of [-3,3])panel('planks',side*(mid+dx),y,crest+.052,5.68,6,Math.PI/2,true,span)
    for(const [a,b] of [[start,mid-6],[mid+6,end]]){
      const n=Math.ceil((b-a)/6)
      for(let i=0;i<n;i++)floor('planks',side*(a+(i+.5)*(b-a)/n),y,crest+.052,5.68,(b-a)/n,Math.PI/2)
    }
    floor('rose',side*(end+2.5),y,crest+.023,5.5,5.5)
  }
  // Orient masonry on the inward side of each parapet and keep the
  // destructible section above the main gate unpainted.
  for(const {x,y,yaw} of merlons){
    if(y===131&&Math.abs(x)<4)continue
    panel('stone',x+.762*Math.sin(yaw),y+.762*Math.cos(yaw),crest+.7,2.68,.86,Math.PI-yaw)
  }
  for(const [i,[x,y]] of circuit.entries()){
    const [u,v]=circuit[(i+1)%circuit.length]
    const d=Math.hypot(u-x,v-y),n=Math.ceil(d/6)
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,a=x+t*(u-x),b=y+t*(v-y)
      if(bridgeMouth(a,b))continue
      // Shorten the last course before each mitre to avoid coplanar
      // overlapping panels at the points. The base coping continues below.
      const left=j===0?1.94:0,right=j===n-1?1.94:0
      const shift=(left-right)*.5/d
      if(d/n>left+right)floor('paving',a+(u-x)*shift,b+(v-y)*shift,crest+.061,
        d/n-left-right,4.48,Math.atan2(v-y,u-x))
    }
  }
  for(const b of bastions){
    const [x,y]=b.gun
    floor('rose',x,y,crest+.085,13,13)
  }
  for(const [x,y,d] of [[-28,-19,6],[17,-10,8],[-14,10,7],[26,33,5],[-6,38,10],
    [16,49,5],[-19,75,6],[5,89,7],[17,101,4],[-1,111,5]])
    floor('scar',x,y,4.032,d,d*.91,x*.71)
}
