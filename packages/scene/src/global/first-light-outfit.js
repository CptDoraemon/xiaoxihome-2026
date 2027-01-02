import {surfaceAtlas} from './surface-atlas.js'

// Painted at load time. One sheet for deck stencils, lit machinery faces,
// non-skid steel plating and the illumination beneath each lamp.
const paper='#e5e7d9',black='#142332',amber='#ffb336',aqua='#72f6df'
function type(c,text,x,y,h,color=paper,width=340){
  c.fillStyle=color
  c.textAlign='center'
  c.font='900 '+h+'px Arial'
  c.fillText(text,x,y,width)
}
function paint(tile){
  for(let i=0;i<4;i++){
    for(const n of [1,2]){
      const id='ABCD'[i]+n
      tile(id,c=>{
        c.fillStyle=black;c.fillRect(10,46,364,292)
        c.fillStyle=i<2?amber:aqua
        c.fillRect(10,46,364,13);c.fillRect(10,325,364,13)
        for(let k=0;k<7;k++)for(const x of [22,341])c.fillRect(x,78+k*34,21,17)
        type(c,id,192,265,212,paper,257)
      })
    }
  }
  for(const [name,light] of [['standby','#3b4552'],['service','#687c83'],['backup','#825749']]){
    tile(name,c=>{
      // Light fades to the same colour along all four sides. This keeps
      // neighbouring plates continuous when one independent circuit fails.
      const grad=c.createRadialGradient(192,192,2,192,192,184)
      grad.addColorStop(0,light);grad.addColorStop(1,'#283441')
      c.fillStyle=grad;c.fillRect(0,0,384,384)
      for(let i=0;i<2400;i++){
        c.fillStyle=i%2?'#ffffff12':'#070e1630'
        c.fillRect(i*127%383,(i*i*13+i*89)%381,1+i%3,1)
      }
      for(let i=8;i<380;i+=92){
        c.fillStyle='#14233188';c.fillRect(i,0,2,384);c.fillRect(0,i,384,2)
        c.fillStyle='#99b0ba3b';c.fillRect(i+2,0,1,384);c.fillRect(0,i+2,384,1)
        for(let j=8;j<380;j+=92){
          c.fillStyle='#172635';c.fillRect(i+4,j+4,4,4)
          c.fillStyle='#8c9da5';c.fillRect(i+5,j+4,2,1)
        }
      }
    })
  }
  tile('shaft',c=>{
    c.fillStyle='#091d25';c.fillRect(0,0,384,384)
    for(let i=0;i<384;i+=24){
      c.fillStyle='#19373c';c.fillRect(i,0,1,384);c.fillRect(0,i,384,1)
    }
    type(c,'SHAFT  /  RPM',192,60,36,aqua)
    for(let i=0;i<31;i++){
      const a=(i-15)*.081
      c.fillStyle=i>25?'#ff7254':i<19?aqua:'#446067'
      c.save();c.translate(192,271);c.rotate(a);c.fillRect(-4,-170,8,i%5?24:40);c.restore()
    }
    type(c,'1 840',192,266,79)
    type(c,'BUS  05    •    SYNC',192,344,31,amber)
  })
  tile('fire',c=>{
    c.fillStyle='#85271f';c.fillRect(0,0,384,384)
    type(c,'FIRE  MAIN',192,61,45)
    c.fillStyle='#251d23';c.fillRect(30,83,324,276)
    for(let i=1;i<=8;i++){
      c.beginPath();c.arc(192,221,i*14,0,2*Math.PI)
      c.lineWidth=11;c.strokeStyle=i===8?amber:'#dc5941';c.stroke()
    }
    c.fillStyle=paper;c.fillRect(178,206,28,30);c.fillRect(299,234,23,88)
  })
  tile('bay',c=>{
    c.fillStyle='#102431';c.fillRect(0,0,384,384)
    c.fillStyle=amber;c.fillRect(0,0,384,33)
    type(c,'BAY   03',192,223,168,paper,335)
    type(c,'AIRCRAFT   HANDLING',192,329,58,amber)
  })
  tile('rubber',c=>{
    for(let i=0;i<165;i++){
      const x=61+(i*23%77)+(i%2)*177
      c.fillStyle='#1f282dbb';c.fillRect(x,i*83%182,2,40+i*71%150)
    }
  })
  tile('bus',c=>{
    c.fillStyle='#0c2028';c.fillRect(0,0,384,384)
    type(c,'AUX  /  FEED',192,62,42)
    c.fillStyle='#538581';c.fillRect(56,162,273,8)
    for(let i=0;i<4;i++){
      const x=57+i*90
      c.fillStyle=i===2?amber:aqua
      c.fillRect(x-4,109,8,111)
      c.fillRect(x-21,98,42,29)
      for(let j=0;j<6;j++){
        if(j>[4,5,2,4][i])c.fillStyle='#214348'
        c.fillRect(x-22,319-j*19,44,12)
      }
    }
  })
}

export function deckPrints(T,deck,X,panels,stages){
  if(typeof document==='undefined')return
  const sheet=surfaceAtlas(T,deck,X,paint,panel=>{
    for(const [i,p] of stages.entries())for(const [j,q] of p.targets.entries()){
      const id=p.id+(j+1),x=q.x-X,offset=i===3&&j===1?2.52:-2.52
      const live=m=>m.flags[i].owner!==0&&(!i||m.flags[i-1].owner===0)&&!m.flags[i].targets?.[j]?.destroyed
      panel(id,x,q.y+offset,q.z+(i===0?.148:.071),2.4,2.14,0,true,live)
      for(const side of [-1,1])
        panel(id,x,q.y+side*.496,q.z+.28,.91,.4,side<0?0:Math.PI,false,live)
    }
    for(let i=0;i<panels.length;i++){
      const o=panels[i]
      if(o.kind!=='lamp'||o.y<0)continue
      const z=o.y<77?9:3,d=o.y<77?15:20
      const state=m=>{
        const power=m.power(o.x,o.y)
        return m.field?.panels?.[i]?.gone||power<.3?'standby':power<.7?'backup':'service'
      }
      for(const mode of ['standby','backup','service'])
        panel(mode,o.x-X,o.y,z+.013,12,d,0,true,m=>state(m)===mode)
    }
    for(const s of [-1,1]){
      for(const y of [35,63])if(s===(y===35?1:-1))panel('bay',s*8.2,y-.56,14.34,3.56,1.42)
      const connected=m=>!m.flags[3].targets?.[s<0?0:1]?.destroyed&&m.power(X+s*10,122)>.15
      panel('bus',s*9.93,122,5.17,2.16,1.55,-s*Math.PI/2,false,connected)
      panel('shaft',6*s,123.974,3.66,1.35,.89,0,false,connected)
      for(const y of [42,56,70])panel('fire',s*25.18,y,10.6,1.39,1.67,-s*Math.PI/2)
      panel('fire',s*8.28,148.38,4.48,1.39,1.67)
      for(const y of [-155,-142,-127,-109,-94]){
        const x=8-(y+166)*.158
        panel('rubber',x+s*2.05,y,16.107,1.44,11.5,.157,true)
      }
    }
    panel('bus',0,118.974,3.66,1.35,.89,0,false,m=>m.power(X,120)>.15)
  },{unlit:true},256)
  return sheet
}
