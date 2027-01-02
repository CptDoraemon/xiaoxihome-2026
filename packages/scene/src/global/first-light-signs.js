import {surfaceAtlas} from './surface-atlas.js'

const ink='#102330',white='#f4f2dc',amber='#ffbb43'
function paint(tile){
  function sign(id,label,badge,tint){
    tile(id,c=>{
      c.fillStyle=ink;c.fillRect(0,0,384,384)
      c.fillStyle=tint;c.fillRect(12,20,68,344)
      c.textAlign='center';c.textBaseline='middle'
      c.scale(1,4.5)
      c.font='900 56px Arial';c.fillStyle=ink;c.fillText(badge,46,45,60)
      c.fillStyle=white;c.font='bold 43px Arial';c.fillText(label,229,45,273)
    })
  }
  sign('lift','DECK LIFT','⇅',amber)
  sign('gallery','SERVICE','⇅',amber)
  sign('sam','SAM','!',amber)
  for(const [key,base,shadow] of [['shield','#536879','#314657'],['crate','#315579','#173352']]){
    tile(key,c=>{
      c.fillStyle=base;c.fillRect(0,0,384,384)
      c.fillStyle=shadow
      for(const y of [27,326])c.fillRect(0,y,384,22)
      for(let x=22;x<380;x+=42){
        c.fillStyle=shadow;c.fillRect(x,49,9,277)
        c.fillStyle='#ffffff29';c.fillRect(x+9,49,4,277)
        for(const y of [38,336]){c.fillStyle='#9dafb6';c.fillRect(x,y,5,7)}
      }
      c.fillStyle=ink;c.fillRect(23,100,92,142)
      c.fillStyle=white;c.font='bold 23px monospace'
      c.scale(1,2.5);c.fillText(key==='shield'?'CV 05':'STORES',29,67)
      c.fillStyle=amber;c.fillRect(30,76,64,8)
      for(let i=0;i<4;i++)c.fillRect(244+28*i,103,13,12)
      // Seeded chips and drip marks never consume the combat RNG.
      for(let i=1;i<200;i++){
        c.fillStyle=i%2?'#ffffff20':'#12161733'
        c.fillRect(i*139%384,i*i*37%151,1+i%5,i%11)
      }
    })
  }
  tile('grille',c=>{
    c.fillStyle='#c14c21';c.fillRect(0,0,384,384)
    c.fillStyle=ink;c.fillRect(82,48,220,234)
    for(let y=59;y<280;y+=24){c.fillStyle='#59666c';c.fillRect(90,y,204,8)}
    c.fillStyle=amber;c.fillRect(0,300,384,84)
    c.transform(1,0,-.34,1,0,0)
    for(let i=0;i<15;i++){c.fillStyle=ink;c.fillRect(40*i,300,19,84)}
  })
  tile('path',c=>{
    c.strokeStyle=amber;c.lineWidth=35
    for(const y of [132,272]){
      c.beginPath();c.moveTo(40,y+70);c.lineTo(192,y-36);c.lineTo(344,y+70);c.stroke()
    }
  })
  tile('hazard',c=>{
    c.translate(192,192)
    for(let i=0;i<48;i++){
      c.rotate(Math.PI/24);c.fillStyle=i%2?ink:amber;c.fillRect(-11,145,23,32)
    }
  })
  tile('hatch',c=>{
    c.fillStyle='#26363e';c.fillRect(0,0,384,384)
    c.fillStyle='#596974';c.fillRect(14,14,356,356)
    for(let i=0;i<11;i++)for(let j=0;j<11;j++){
      c.fillStyle='#43525d';c.fillRect(24+32*i,24+32*j,22,22)
    }
    c.fillStyle=ink;c.fillRect(157,172,70,40)
    c.fillStyle='#82919a';c.fillRect(163,186,58,12)
  })
}

// A single sheet for equipment markings and active-sector deck arrows.
export function shipSigns(T,deck,X,boxes,floor,lighting){
  if(typeof document==='undefined')return
  return surfaceAtlas(T,deck,X,paint,panel=>{
    for(const b of boxes){
      const {kind,y,w,z,h,d}=b,x=b.x-X
      if(kind==='shield'){
        for(let j=-1;j<=1;j++)for(const side of [-1,1])
          panel('shield',x+j*2.72,y+side*.513,z+.91,2.7,1.76,side>0?Math.PI:0)
      }
      if(kind==='crate'&&y!==-26)for(const side of [-1,1])
        panel('crate',x+side*(w/2+.01),y,z+h/2,d*.96,h*.93,side*Math.PI/2)
      if(kind==='tractor')panel('grille',x,y-1.515,z+.85,2.54,1.37)
      if(kind==='sam')panel('hazard',x,y,z+.108,8,8,0,true)
    }
    for(const s of [-1,1]){
      panel('sam',s*31,-119,16.12,4.6,1.72,0,true)
      for(const y of [-149,-111,-88])panel('hatch',s*33,y,16.11,1.6,1.6,0,true)
      for(const y of [29,51,69,96,118])panel('hatch',s*8,y,floor(X,y)+.034,1.4,1.4,0,true)
    }
    panel('gallery',17,54.5,9.04,5,1.8,0,true)
    panel('lift',11,20.3,16.09,3.12,1.22,0,true)
    panel('lift',16.7,31.42,9.08,4.13,1.42,Math.PI,true)
    for(const [x,y,angle,i] of [[0,-106,0,0],[10,-86,-.89,1],[17,-77,-.5,1],[24,-67,0,1],
      [21,-38,Math.PI,2],[27,-38,Math.PI,2],[11,-24,0,2],[7,26,.36,2],[0,60,0,3],[5,73,0,3],[0,98,0,3]]){
      panel('path',x,y,floor(X,y)+(y<-62?.118:.046),2.2,2.6,angle,true,
        m=>m.flags[i].owner!==0&&(!i||m.flags[i-1].owner===0))
    }
  },lighting)
}
