import {rng} from './steel-harvest.js'
import {layout,X,floor,bridge} from './steel-layout.js'
const metal=0x344052,rust=0x844332,light=0xe4c992,rail=0xdb9233,glass=0x476275
const sides=[-1,1],pi=Math.PI
const mills=layout.boxes.filter(b=>b.kind==='mill')

function gallery(g,x,y,z,r,n){
  for(let j=0;j<n;j++){
    const a=2*pi*j/n,b=a+pi/n
    const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r
    g.box(u,v,z+.67,.105,.105,1.4,metal)
    for(const h of [.63,1.32])g.box(x+Math.cos(b)*r*Math.cos(pi/n),y+Math.sin(b)*r*Math.cos(pi/n),
      z+h,.105,2*r*Math.sin(pi/n)+.09,.1,h>1?rail:metal,-b)
  }
}

function windmill(g,{x,y,z}){
  g.tube(x,y,z+6,15,15,.48,0x653626)
  gallery(g,x,y,z+6.2,7.25,16)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    g.box(x+6.16*Math.cos(a),y+6.16*Math.sin(a),z+4.96,.25,3.23,.29,0x613720,pi/2-a,.68)
  }
  for(const s of sides){
    g.box(x,y+s*7.14,z+1.91,2.33,.86,3.82,0x5a3322)
    g.box(x,y+s*7.13,z+3.98,2.91,1.22,.26,0x8f4f28)
    for(const h of [8.8,13.3]){
      const r=7.44-h*.242
      g.box(x,y+s*r,z+h,1.86,.6,2.62,0x7d412e)
      g.box(x,y+s*(r+.32),z+h,1.49,.15,2.28,0x2c394b)
      g.box(x,y+s*(r+.42),z+h,.14,.13,2.32,light)
      g.box(x,y+s*(r+.42),z+h,1.62,.12,.15,light)
    }
  }
  g.tube(x,y,z+18.7,7.75,7.75,.68,rust)
  g.cone(x,y,z+20.6,9.5,9.5,3.4,metal)
  g.tube(x,y,z+22.47,3.8,3.8,.46,0xb36935)
  g.tube(x,y,z+23.34,.15,.15,1.65,metal)
  g.box(x,y+.56,z+24,.11,1.23,.62,0xc9411a)
  g.tube(x-5.39,y,z+16,1.38,1.38,7.2,metal,0,0,pi/2)
  g.tube(x-9.14,y,z+16,1.07,1.07,.42,rail,0,0,pi/2)
}

// Moving parts use the same time as the cloud pass, including reduced motion.
export function sails(g,m,camera,culling,visible,t){
  for(const mill of mills){
    if(m?.field.structures[mill.structure].gone)continue
    if(!visible(mill,40))continue
    const {x,y,z}=mill
    for(let i=0;i<4;i++){
      const a=i*pi/2+.45+t*.22+(x>X?.63:0)
      function spar(r,offset,width,length,height,color,depth){
        g.box(x-8.5-depth,y+Math.cos(a)*r-Math.sin(a)*offset,z+16+Math.sin(a)*r+Math.cos(a)*offset,
          width,length,height,color,0,a)
      }
      spar(6,0,.35,12,.35,0x603424,0)
      spar(8,1.11,.14,8,2.04,0xffde95,.04)
      spar(8,2.14,.16,8.4,.15,rust,.13)
      spar(11.6,1.1,.16,.76,2.1,0xb84220,.15)
      for(let j=4;j<=12;j++)spar(j,1.1,.16,.118,2.4,0x753b20,.2)
    }
  }
}

function chimney(g,{x,y,z,h,w}){
  const diameter=t=>w*1.24*(1-.62*t/h)
  g.tube(x,y,z+1.6,12,12,3.2,0x62423b)
  for(let i=1;i<9;i++){
    const t=i*4.48,d=diameter(t)+.28
    g.tube(x,y,z+t,d,d,.34,metal)
  }
  for(const t of [h-3,h-8]){
    const d=diameter(t-1)+.14
    g.tube(x,y,z+t,d,d,2,0xe1cda5)
  }
  g.tube(x,y,z+h,5.18,5.18,.93,0x71392b)
  g.tube(x,y,z+h+.48,4.23,4.23,.09,0x2a252c)
  for(const t of [12,30]){
    const d=diameter(t)+3
    g.tube(x,y,z+t,d,d,.31,metal)
    gallery(g,x,y,z+t+.1,d/2-.15,12)
  }
  for(const s of sides)g.box(x-4.44,y+s*.49,z+19,.15,.14,38,rail,0,0,-.086)
  for(let j=0;j<46;j++)g.box(x-6.09+j*.071,y,z+j*.825,.16,1.13,.09,metal)
  g.glow(x,y,z+h+.85,.48,.48,.55,0xff481b)
}

function works(g,{x,y,z,w,d,h,kind}){
  const kiln=kind==='kiln',barn=kind==='barn'
  const edge=kiln?0x773525:barn?0xe3c394:0x414858
  const slope=Math.atan(4/d)
  g.box(x,y,z+.57,w+.6,d+.63,1.2,0x625854)
  g.box(x,y,z+h+2.12,w+2.36,.58,.42,metal)
  for(const s of sides){
    const end=x+s*(w/2+.28),wall=y+s*(d/2+.23)
    g.box(x,y+s*d*.25,z+h+1,w+2,d*.525/Math.cos(slope),.51,kiln?0x485459:0x405169,0,-s*slope)
    // Fill the gable up to the underside of the pitched roof.
    if(s===1)for(let j=0;j<10;j++)g.box(x,y,z+h+.095+j*.19,w,d*(1-j*.1),.2,kiln?0x984832:barn?0x803222:0x6b706d)
    g.box(end,y,z+h-.08,.42,d+.7,.37,edge)
    g.box(end,y,z+3.14,.64,7.4,6.28,0x292c36)
    for(const side of sides){
      g.box(end+.4*s,y+side*1.84,z+3.08,.26,3.54,5.98,barn?0x843321:metal)
      g.box(end+.57*s,y+side*1.84,z+3.08,.15,6.7,.23,edge,0,side*1.04)
      g.box(end+.56*s,y+side*3.84,z+3.22,.23,.24,6.44,edge)
      g.box(end+.4*s,y+side*d*.25,z+h+1,.29,d*.526,.35,edge,0,-side*slope)
      g.box(end,y+side*(d*.5-.38),z+h*.5,.51,.76,h,edge)
      g.box(end,y+side*d*.34,z+h*.63,.35,2.1,2.25,glass)
    }
    g.box(end+.44*s,y,z+6.42,.42,8.6,.35,edge)
    g.box(end+.95*s,y,z+6.88,2.49,9.37,.23,metal,0,0,-s*.21)
    for(let j=-2;j<=2;j++){
      const u=x+j*w*.181
      g.box(u,wall,z+h*.62,w*.13,.3,h*.29,metal)
      for(const k of [-1,0,1])g.box(u+k*w*.038,wall+s*.2,z+h*.62,w*.033,.18,h*.22,
        (j+k)%4?glass:0xb5a17c)
      g.box(u,wall+s*.3,z+h*.62,w*.122,.12,.15,metal)
      g.box(u,wall+s*.17,z+h*.46,w*.14,.61,.23,light)
      g.box(u+w*.084,wall,z+h*.5,.36,.5,h,edge)
      if(kiln){
        g.box(u,wall,z+1.9,3.37,.59,3.7,0x692c23)
        g.box(u,wall+s*.39,z+1.48,2.69,.28,2.95,0x261d21)
        for(let k=0;k<8;k++){
          const a=(k+.5)*pi/8
          g.box(u+1.46*Math.cos(a),wall+s*.58,z+2.72+1.46*Math.sin(a),.49,.29,.56,0xcd7643,0,0,a)
        }
      }
    }
    g.detail=235
    for(let j=0;j<15;j++)g.box(x+w*(j-7)/15,y+s*d*.25,z+h+1.27,.098,d*.52/Math.cos(slope),.084,0x677581,0,-s*slope)
    g.detail=0
  }
  if(kiln||kind==='station'){
    g.box(x,y,z+h+2.97,w*.73,4,2,metal)
    for(const s of sides)for(let j=-4;j<=4;j++)g.box(x+j*w*.073,y+s*2.06,z+h+3,w*.063,.13,1.2,0x93acaf)
    g.box(x,y,z+h+4.1,w*.77,5,.31,0x343e49)
    for(let j=-1;j<=1;j++){
      g.tube(x+j*w*.25,y,z+h+5.16,1.1,1.1,2.45,0x626059)
      g.cone(x+j*w*.25,y,z+h+6.39,2,2,.88,metal)
    }
  }
}


function train(g,{x,y,z}){
  g.box(x,y,z+.64,11.7,61.8,1.27,0x252b33)
  for(let i=-2;i<=2;i++){
    const u=y+i*12,color=[rust,0x436466,0xa46b31,0x536375,0x883324][i+2]
    g.box(x,u,z+3.07,12,11.5,3.79,color)
    g.box(x,u,z+5,12.2,11.7,.24,metal)
    for(const s of sides){
      const wall=x+s*6.09
      g.box(wall,u,z+1.24,.24,11.8,.33,metal)
      for(let j=-5;j<=5;j++)g.box(wall,u+j*1.08,z+3.12,.17,.16,3.51,color)
      for(const k of sides){
        g.box(wall+s*.12,u+k*1.18,z+3.14,.25,2.27,3.44,metal)
        g.box(wall+s*.27,u+k*1.18,z+3.14,.14,1.98,3.15,color)
        g.box(wall+s*.38,u+k*.49,z+3.12,.12,.095,3.15,light)
        g.box(wall+s*.42,u+k*4,z+3.53,.1,1,.93,0xf2cd76,0,pi/4)
        for(const j of [-1,1]){
          const wheel=u+k*3.61+j*.79
          g.tube(x+s*5.8,wheel,z+.64,1.27,1.27,.55,0x151e27,0,0,pi/2)
          g.tube(x+s*6.1,wheel,z+.64,.61,.61,.27,0x766a59,0,0,pi/2)
        }
      }
    }
  }
}
function truss(g,{x,y,z,w,d}){
  for(const s of sides){
    const side=x+s*(w/2-.24)
    for(const t of [0,1.5])g.box(side,y,z+t,.68,d+.2,.31,metal)
    for(let i=0;i<16;i++){
      g.box(side+s*.24,y-15+i*2,z+.75,.34,2.49,.24,rust,0,i%2?.64:-.64)
      g.box(side,y-16+i*2,z+2.2,.13,.15,1.42,metal)
    }
    for(const t of [2,2.83])g.box(side,y,z+t,.14,d,.14,rail)
    for(const k of sides){
      g.box(side+s*.37,y+k*14,z+.8,.25,3.6,1.63,rail)
      for(let i=-1;i<=1;i++)g.box(side+s*.53,y+k*14+i*1.03,z+.8,.1,.38,1.61,metal,0,.43)
    }
  }
}
function signal(g,{x,y,z,h}){
  for(let j=1;j<5;j++)g.box(x,y,z+j*4,10.4,12.5,.45,metal)
  for(const s of sides){
    g.box(x+s*7.5,y,z+h,.2,11,2.6,0x91acb8)
    g.box(x,y+s*7,z+h,12,.2,2.6,0x9dbbc1)
    for(let i=-3;i<=3;i++){
      g.box(x+s*7.7,y+i*1.73,z+h,.19,.15,2.94,metal)
      g.box(x+i*2,y+s*7.16,z+h,.15,.17,2.94,metal)
    }
    g.box(x+s*8,y,z+h-2.5,.12,16,.13,rail)
    for(let j=0;j<8;j++)g.box(x+s*8,y+j*2-7,z+h-3,.14,.14,1.13,metal)
    g.box(x+s*5.09,y,z+10,.22,3.1,19,0x495869)
    for(let j=0;j<5;j++)g.box(x+s*5.23,y,z+2+j*4,.18,2,1.4,glass)
  }
  g.box(x,y,z+h-3.6,16.6,16,.46,metal)
  g.box(x,y,z+h,15,14,4,metal)
  g.box(x,y,z+h+2.4,16,15,.8,light)
  g.tube(x,y,z+h+7,.37,.37,9,metal)
  for(let j=0;j<4;j++)g.box(x,y,z+h+5+j*1.4,3.7-j*.7,.17,.15,metal)
  g.glow(x,y,z+h+11.6,.48,.48,.55,0xff4b19)
}

// Low, scattered wreckage keeps the newly opened firing lane readable.
function wreckage(g,b){
  const {structure:id,x,y,z,w,d,h,kind}=b
  const random=rng(7041+id)
  g.structure={id,layer:'damage'}
  if(kind==='bridge'){
    for(const s of sides)for(const k of sides){
      for(let i=0;i<6;i++)g.box(x+s*8.37,k*(10+i*.7),z+.78,.18,.21,2,0x241f23,0,i%2?.57:-.57)
      g.box(x+s*8.36,k*8,z+2,.18,6,.29,rust,0,k*.32)
    }
    g.structure={id,layer:'debris'}
    for(const s of sides){
      // Twisted track ends and sheared lattice girders against the cuts.
      for(const k of sides){
        g.box(x+k*1.2,s*19.4,11.07,.22,6.1,.25,metal,0,s*.55)
        const u=x+k*7
        for(const t of [0,1.4])g.box(u,s*15,5.42+t,.57,13.5,.37,metal,0,s*.18)
        for(let i=-4;i<=4;i++)g.box(u,s*(15+i*1.37),6.12+i*.25,.41,.29,2.04,i%2?rust:metal,0,i%2?.77:-.77)
      }
      for(let i=0;i<42;i++)g.box(x+random()*17-8.5,s*(11+random()*10),4.24+random()*.44,
        .63+random()*3,.68+random()*2,.42+random(),i%3?0x787371:0x515560,random()*3,random()-.5,random()-.5)
    }
    return
  }
  const round=kind==='stack'||kind==='mill'
  if(round){
    for(const s of sides)g.tube(x,y,z+h*.27+s*.41,w*1.18,w*1.18,.36,0x392e2d,0,s*.14)
  }else for(const s of sides){
    // Broken seams on each elevation, with splinters at the break.
    for(let j=0;j<7;j++){
      const a=j%2?.51:-.51,t=z+h*(.19+j*.113)
      g.box(x+s*(w*.5+.19),y+s*d*.31,t,.48,.2,h*.14,0x302426,0,a)
      g.box(x+s*w*.31,y+s*(d*.5+.17),t,.23,.44,h*.14,0x302426,0,0,a)
    }
  }
  g.structure={id,layer:'debris'}
  const colors=[0x373436,0x685853,0x89827a,kind==='freight'?metal:0xa05237]
  for(let i=0;i<56;i++){
    const u=x+(random()-.5)*w,v=y+(random()-.5)*d
    const edge=Math.abs(u-x)>w*.34||Math.abs(v-y)>d*.34
    const size=edge?1:.37
    g.box(u,v,floor(u,v)+size*.24,.5+random()*2.15,.36+random()*1.3,size*(.5+random()*.59),
      colors[i%4],random()*pi,(random()-.5)*size,(random()-.5)*size)
  }
  for(const s of sides){
    const u=x+s*w*.37,v=y+s*d*.28,t=floor(u,v)
    g.box(u,v,t+.32,w*.27,d*.39,.67,0x615551,0,s*.08)
    for(let j=-2;j<=2;j++)g.box(u+j*.53,v,t+.85,.38,Math.min(9,d*.48),.31,
      j%2?metal:0x564133,s*.41,s*(.15+random()*.17))
    g.box(u,v,t+.98,w*.29,1.53,.17,0x474e58,s*.32,.23,s*.21)
  }
}

export function landmarks(g){
  for(const b of layout.boxes){
    const {x,y,z,w,d,h,kind}=b
    g.boxGroup=Math.round((x-X)/250)+','+Math.round(y/250)
    if(b.breakable)wreckage(g,b)
    g.structure=b.structure==null?null:{id:b.structure,layer:'body'}
    if(kind==='freight'){train(g,b);continue}
    if(kind==='stack'||kind==='mill')g.cone(x,y,z+h/2,w*1.24,d*1.24,h,kind==='mill'?0xead6ab:0x9e4933)
    else g.box(x,y,z+h/2,w,d,h,kind==='kiln'?0x9c4934:kind==='barn'?0x963a29:0x828380)
    if(kind==='mill')windmill(g,b)
    if(kind==='stack')chimney(g,b)
    if(kind==='bridge')truss(g,b)
    if(kind==='signal')signal(g,b)
    if(['barn','station','kiln','shed'].includes(kind))works(g,b)
  }
  g.structure=null
  g.boxGroup=0
  for(const s of sides){
    // Ground-level siding, steel buffers and inspection strip.
    for(const off of [30,59]){
      for(const k of sides){
        const x=X+s*off+1.17*k
        g.box(x,0,4.054,.17,224,.154,metal)
        g.box(x,0,4.148,.2,224,.047,0x9a9686)
        g.box(x,111,4.59,.34,.46,1.24,rust)
      }
      g.box(X+s*off,111,5.08,3.3,.43,.49,rail)
      g.detail=200
      for(let y=-111;y<=111;y+=1.8)g.box(X+s*off,y,4.015,3.8,.32,.102,0x594337)
      g.detail=0
    }
    for(const side of sides){
      for(let i=0;i<12;i++){
        const y=(25+i*8)*side,h=(124-Math.abs(y))/12
        g.box(X+s*8.09,y,4+h*.5,.33,.6,h,0x5e6267)
        g.box(X+s*8.12,y,4+h,.4,8.13,.32,0xb7af9d,0,-side*.083)
      }
      g.structure={id:bridge.structure,layer:'body'}
      g.box(X+s*8.27,side*19,7.4,.6,4,6.8,0x646975)
      for(let i=0;i<6;i++)g.box(X+s*8.62,side*19,4.7+i*1.09,.15,2.32,.59,i%2?metal:rail)
      g.structure=null
    }
    // Pipe racks are confined to the edges of the existing furnace buildings.
    const x=X+s*46,y=-555,z=floor(x,y)
    g.structure={id:layout.boxes.find(b=>b.x===x&&b.y===y).structure,layer:'body'}
    for(let i=0;i<3;i++)g.tube(x+s*(9+i*1.37),y,z+15.66,1.2,1.2,39,[metal,rust,rail][i],0,pi/2)
    for(let i=-3;i<=3;i++)g.box(x+s*10.4,y+i*5.8,z+15.07,6,.48,.57,metal)
    g.structure=null
    for(let i=0;i<6;i++){
      const u=X+7*s,v=s*(140+i*54),t=floor(u,v)
      g.tube(u,v,t+4,.32,.32,8,metal)
      g.box(u-4*s,v,t+7.44,9.2,.22,.26,metal)
      g.box(u-1.9*s,v,t+6.26,4.62,.17,.18,metal,0,0,.59*s)
      for(const off of [-2,0,2])g.tube(X+off,v,t+7.07,.23,.23,.7,light)
      if(i===0){
        g.box(u,v,t+5,1.4,.6,3.1,metal)
        for(const j of [-1,0,1])g.glow(u,v-s*.38,t+5+j*.91,.62,.27,.62,j===1?0xff4924:0x22352e)
      }
    }
  }
}
