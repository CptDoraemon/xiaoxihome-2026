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
  if(m)cutWalls(g,m,camera,visible,t)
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

const workshop=b=>['barn','station','kiln','shed'].includes(b.kind)
const wallColor=kind=>kind==='kiln'?0x9c4934:kind==='barn'?0x963a29:0x828380

// Rebuild the shell directly from the colliders so holes stay aligned with
// shots. Bare timbers, scorched lintels and torn brick courses dress the rim.
function cutWalls(g,m,camera,visible,t){
  for(const b of m.field.structures){
    if(!b.skin||!visible(b,36))continue
    const progress=b.gone?(t?(t-b.brokenAt)/.79:1):0
    if(progress>=1)continue
    const {x,y,w,d,kind,skin}=b
    const drop=progress*progress*(b.h+1.85)
    const timber=kind==='barn'||kind==='shed'
    const range=Math.hypot(camera.position.x-x,camera.position.z+y)
    for(const r of skin.boxes){
      g.box(r.x,r.y,r.z+r.h*.5-drop,r.w,r.d,r.h,r.kind==='roof'?0x483428:wallColor(kind))
    }
    if(range>115)continue
    // A dark inner lining gives the aperture depth. Leave cut elevations
    // open so a second shot can still expose daylight on the opposite side.
    for(let face=0;face<4;face++){
      if(skin.cuts.some(c=>c.face===face))continue
      const side=face%2?1:-1,axis=face>=2
      g.box(x+(axis?side*(w*.5-.41):0),y+(axis?0:side*(d*.5-.41)),b.z+b.h*.5-drop,
        axis?.07:w-.82,axis?d-.82:.07,b.h-.36,0x282329)
    }
    for(let j=-2;j<=2;j++){
      g.box(x+j*w*.18,y,b.top-.58-drop,.29,d-.72,.48,timber?0x614334:metal)
    }
    for(const cut of skin.cuts){
      const {face}=cut
      const axis=face>=2,s=face%2?1:-1
      function piece(u,depth,z,width,thick,height,color,roll=0){
        const door=axis&&Math.abs(u)<3.65&&z<b.z+6.19
        const normal=s*((axis?w:d)*.5+depth+(door?.69:0))
        g.box(x+(axis?normal:u),y+(axis?u:normal),z-drop,width,thick,height,color,axis?-pi/2:0,0,roll)
      }
      for(const e of skin.edges){
        if(e.face!==face||skin.cuts.find(c=>c.face===face&&Math.hypot(c.u-e.at,c.h-e.z)<c.r*1.2)!==cut)continue
        const size=.25+.13*Math.sin(3.6*e.j+e.side)
        piece(e.at+e.side*size,-.16,e.z,size*2,.43,e.h*1.06,0x342926)
        piece(e.at+e.side*(size+.13),.06,e.z,size*1.72,.07,e.h*.86,
          timber?0xad7142:e.j%2?0xbc6436:0x815340,e.side*.05)
        if(e.j%3===1)piece(e.at+e.side*.23,.126,e.z,.44,.06,.058,
          timber?0xf0bd79:metal,e.side*.32)
      }
      for(const sign of sides){
        if(skin.cuts.some(c=>c!==cut&&c.face===face&&Math.hypot(c.u-cut.u,c.h-cut.h)<c.r+cut.r+1))continue
        const edge=cut.u+sign*(cut.r+.6)
        if(Math.abs(edge)<(axis?d:w)/2-.4){
          piece(edge,.083,cut.h,.136,.18,cut.r*3.35,timber?0x64402c:0x645455,sign*.14)
          piece(edge,.16,cut.h+cut.r*1.51,.143,.185,.13,timber?0xdda265:rust)
        }
        const h=cut.h+sign*(cut.r+.1)
        if(h>b.z&&h<b.top)piece(cut.u,.07,h,cut.r*1.61,.153,.174,0x352b28,sign*.086)
      }
    }
  }
}

function works(g,{x,y,z,w,d,h,kind,structure:id}){
  const body={id,layer:'body'}
  const kiln=kind==='kiln',barn=kind==='barn'
  const edge=kiln?0x773525:barn?0xe3c394:0x414858
  const slope=Math.atan(4/d)
  g.structure={id,layer:'core'}
  g.box(x,y,z+.57,w+.6,d+.63,1.2,0x625854)
  g.structure=body
  g.box(x,y,z+h+2.12,w+2.36,.58,.42,metal)
  for(const s of sides){
    const end=x+s*(w/2+.28),wall=y+s*(d/2+.23)
    g.box(x,y+s*d*.25,z+h+1,w+2,d*.525/Math.cos(slope),.51,kiln?0x485459:0x405169,0,-s*slope)
    // Fill the gable up to the underside of the pitched roof.
    if(s===1)for(let j=0;j<10;j++)g.box(x,y,z+h+.095+j*.19,w,d*(1-j*.1),.2,kiln?0x984832:barn?0x803222:0x6b706d)
    g.box(end,y,z+h-.08,.42,d+.7,.37,edge)
    const fixture=(face,u,z,w,h)=>{g.structure={id,face,layer:'shell',fixture:{u,z,w,h}}}
    const face=s>0?3:2
    const door=()=>fixture(face,0,z+3.14,7.9,6.32)
    if(barn){
      g.detail=126
      for(let j=-Math.floor(d*.5);j<=Math.floor(d*.5);j++){
        const bottom=Math.abs(j)<4?6.54:1.2
        fixture(face,j,z+(bottom+h)*.5,.085,h-bottom)
        g.box(x+s*(w*.5+.035),y+j,z+(bottom+h)*.5,.122,.081,h-bottom,0x702f24)
      }
      g.detail=0
    }
    door()
    g.box(end,y,z+3.14,.64,7.4,6.28,0x292c36)
    for(const side of sides){
      door()
      // Split door leaves into planks. The blast strips the intersecting
      // boards and bracing without taking out the entire entrance.
      for(let j=0;j<10;j++){
        const u=side*(.245+j*.355)
        fixture(face,u,z+3.08,.354,5.98)
        g.box(end+.4*s,y+u,z+3.08,.26,.347,5.98,barn?[0x843321,0x923825,0x762e20][j%3]:metal)
      }
      fixture(face,side*1.84,z+3.08,3.54,5.98)
      g.box(end+.57*s,y+side*1.84,z+3.08,.15,6.7,.23,edge,0,side*1.04)
      fixture(face,side*3.84,z+3.22,.25,6.44)
      g.box(end+.56*s,y+side*3.84,z+3.22,.23,.24,6.44,edge)
      for(const h of [.56,4.85]){
        fixture(face,side*3.13,z+h,1.18,.26)
        g.box(end+.68*s,y+side*3.13,z+h,.12,1.18,.18,metal)
        for(const j of [-1,1])g.box(end+.76*s,y+side*3.13+j*.41,z+h,.07,.07,.07,light)
      }
      g.structure=body
      g.box(end+.4*s,y+side*d*.25,z+h+1,.29,d*.526,.35,edge,0,-side*slope)
      g.box(end,y+side*(d*.5-.38),z+h*.5,.51,.76,h,edge)
      fixture(s>0?3:2,side*d*.34,z+h*.63,2.1,2.25)
      g.box(end,y+side*d*.34,z+h*.63,.35,2.1,2.25,glass)
    }
    g.structure=body
    g.box(end+.44*s,y,z+6.42,.42,8.6,.35,edge)
    g.box(end+.95*s,y,z+6.88,2.49,9.37,.23,metal,0,0,-s*.21)
    for(let j=-2;j<=2;j++){
      const u=x+j*w*.181
      fixture(s>0?1:0,u-x,z+h*.61,w*.14,h*.35)
      g.box(u,wall,z+h*.62,w*.13,.3,h*.29,metal)
      for(const k of [-1,0,1])g.box(u+k*w*.038,wall+s*.2,z+h*.62,w*.033,.18,h*.22,
        (j+k)%4?glass:0xb5a17c)
      g.box(u,wall+s*.3,z+h*.62,w*.122,.12,.15,metal)
      g.box(u,wall+s*.17,z+h*.46,w*.14,.61,.23,light)
      fixture(s>0?1:0,u-x+w*.084,z+h*.5,.36,h)
      g.box(u+w*.084,wall,z+h*.5,.36,.5,h,edge)
      if(kiln){
        fixture(s>0?1:0,u-x,z+2.16,3.74,4.32)
        g.box(u,wall,z+1.9,3.37,.59,3.7,0x692c23)
        g.box(u,wall+s*.39,z+1.48,2.69,.28,2.95,0x261d21)
        for(let k=0;k<8;k++){
          const a=(k+.5)*pi/8
          g.box(u+1.46*Math.cos(a),wall+s*.58,z+2.72+1.46*Math.sin(a),.49,.29,.56,0xcd7643,0,0,a)
        }
      }
    }
    g.structure=body
    g.detail=235
    for(let j=0;j<15;j++)g.box(x+w*(j-7)/15,y+s*d*.25,z+h+1.27,.098,d*.52/Math.cos(slope),.084,0x677581,0,-s*slope)
    g.detail=0
  }
  if(kiln||kind==='station'){
    g.box(x,y,z+h+2.2,w*.73,4,.4,metal)
    windowBand(g,x,y,z+h+3,w*.73,4,1.2,9,2,0x93acaf)
    g.box(x,y,z+h+3.7725,w*.73,4,.345,metal)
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
  // Riveted plate girders. These fittings carry the same structure tag as
  // the deck, including the dark underside visible from the road.
  for(let i=-3;i<=3;i++){
    g.box(x,y+i*4,z-.13,w,.44,.36,0x29333c)
    g.box(x,y+i*4,z-.32,w,.65,.08,0x535055)
  }
  for(const a of [-5,-2,2,5])g.box(x+a,y,z-.15,.18,d,.22,0x413f41)
  for(const s of sides){
    const side=x+s*(w/2-.24)
    for(const t of [0,1.5])g.box(side,y,z+t,.68,d+.2,.31,metal)
    for(let i=0;i<16;i++){
      g.box(side+s*.24,y-15+i*2,z+.75,.34,2.49,.24,rust,0,i%2?.64:-.64)
      g.box(side,y-16+i*2,z+2.2,.13,.15,1.42,metal)
    }
    g.detail=112
    for(let j=-3;j<=3;j++){
      const u=side+s*.47,v=y+j*4
      g.box(u,v,z+.75,.14,.55,1.83,0x404448)
      g.box(u+s*.085,v,z+.75,.06,.36,1.32,j%2?0x60433a:0x764736)
      for(const a of sides)for(const k of [0,.32,1.18,1.5]){
        g.box(u+s*.143,v+a*.161,z+k,.087,.088,.087,k===1.5?0xa58a68:0x242e33)
      }
      for(let k=0;k<3;k++){
        const len=.12+.28*(.5+.5*Math.sin(17*j+k*4+s))
        g.box(u+s*.122,v+(k-1)*.091,z+1.39-len*.5,.025,.049,len,0x9c5630)
      }
    }
    g.detail=0
    for(const t of [2,2.83])g.box(side,y,z+t,.14,d,.14,rail)
    for(const k of sides){
      g.box(side+s*.37,y+k*14,z+.8,.25,3.6,1.63,rail)
      for(let i=-1;i<=1;i++)g.box(side+s*.53,y+k*14+i*1.03,z+.8,.1,.38,1.61,metal,0,.43)
    }
  }
}
// A ribbon of windows occupies its own storey. Glass and posts alternate
// along each edge, with no backing wall immediately behind the panes.
function windowBand(g,x,y,z,w,d,h,n,m,pane){
  const post=.24,depth=.24
  for(const s of sides){
    const dx=(w-post)/n,dy=(d-post)/m
    for(let j=0;j<n;j++){
      g.box(x+(j+.5-n/2)*dx,y+s*(d-depth)/2,z,dx-post,depth,h,pane)
      if(j)g.box(x+(j-n/2)*dx,y+s*(d-depth)/2,z,post,depth,h,metal)
    }
    for(let j=0;j<m;j++){
      g.box(x+s*(w-depth)/2,y+(j+.5-m/2)*dy,z,depth,dy-post,h,pane)
      if(j)g.box(x+s*(w-depth)/2,y+(j-m/2)*dy,z,depth,post,h,metal)
    }
    for(const k of sides)g.box(x+s*(w-post)/2,y+k*(d-post)/2,z,post,post,h,metal)
  }
}
function signal(g,{x,y,z,h}){
  // Split the shaft around the narrow vertical strips of stairwell glass.
  for(const s of sides){
    g.box(x,y+s*3.5,z+10.1,10,5,20.2,wallColor('signal'))
    for(let j=0;j<5;j++){
      g.box(x+s*4.93,y,z+2+j*4,.4,2,1.4,glass)
      const sill=j===4?1.55:2.6
      g.box(x+s*4.9,y,z+2.7+j*4+sill/2,.4,2,sill,metal)
    }
    g.box(x+s*4.9,y,z+.65,.4,2,1.3,metal)
    for(const k of sides)g.box(x+s*5.05,y+k*1.27,z+10.12,.36,.54,20.24,0x495869)
    g.box(x+s*8,y,z+h-2.5,.12,16,.13,rail)
    for(let j=0;j<8;j++)g.box(x+s*8,y+j*2-7,z+h-3,.14,.14,1.13,metal)
  }
  for(let j=1;j<5;j++)g.box(x,y,z+j*4,10.4,12.5,.45,metal)
  g.box(x,y,z+h-3.6,16.6,16,.46,metal)
  g.box(x,y,z+h-2.685,10,12,1.37,wallColor('signal'))
  g.box(x,y,z+h-1.65,15.4,14.4,.7,metal)
  windowBand(g,x,y,z+h,15.4,14.4,2.6,8,8,0x91acb8)
  g.box(x,y,z+h+1.65,15.4,14.4,.7,metal)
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
        // Buckled flanges follow the broken web in three connected bays.
        for(const t of [0,1.4]){
          let a=8.5,h=4.43+t
          for(const [length,rise] of [[4.5,.23],[3.5,1.39],[5.5,.74]]){
            const v=s*(a+length*.5),slope=s*Math.atan2(rise,length)
            g.box(u,v,h+rise*.5,.57,Math.hypot(length,rise)+.08,.37,metal,0,slope)
            g.box(u,v,h+rise*.5+.19,.68,Math.hypot(length,rise),.065,rust,0,slope)
            a+=length;h+=rise
          }
        }
        for(let j=0;j<5;j++)g.box(u+.22*(j-2),s*(9.2+random()),4.69+random()*.5,.07,2+random(),.074,
          j%2?metal:rust,k*.28,random()-.48)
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
  }else if(!workshop(b))for(const s of sides){
    // Broken seams on each elevation, with splinters at the break.
    for(let j=0;j<7;j++){
      const a=j%2?.51:-.51,t=z+h*(.19+j*.113)
      g.box(x+s*(w*.5+.19),y+s*d*.31,t,.48,.2,h*.14,0x302426,0,a)
      g.box(x+s*w*.31,y+s*(d*.5+.17),t,.23,.44,h*.14,0x302426,0,0,a)
    }
  }
  g.structure={id,layer:'debris'}
  if(workshop(b)){
    // Broken footings sit at the original perimeter, leaving the middle open.
    const wood=kind==='barn'||kind==='shed'
    for(const s of sides)for(const k of sides){
      const u=x+s*(w*.5-.62),v=y+k*(d*.5-.62),t=floor(u,v)
      g.box(u-s*w*.089,v,t+.18,w*.21,1.04,.47,0x544841)
      g.box(u,v-k*d*.11,t+.23,1.07,d*.24,.61,0x766760)
      for(let j=0;j<4;j++){
        const h=.62+random()*1.4
        g.box(u-s*(j*.19),v,t+h*.5,wood?.178:.073,wood?.26:.073,h,
          wood?0x44312a:rust,0,k*.18,s*(.09+j*.038))
        g.box(u-s*(j*.19+h*.15),v+k*h*.18,t+h-.03,wood?.124:.074,.11,.28,
          wood?0xc68c56:metal,0,k*.47,s*.27)
      }
      for(let j=0;j<5;j++)g.box(u-s*(1+j*.62),v,t+.56+random()*.19,.57,.71,.29,
        wood?0x55403a:j%2?0xa75a38:0x803c2d,random()*.25,.11,random()*.21)
    }
  }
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
    if(kind==='ramp'){
      // Collision uses four-metre steps. Keep them below a single inclined
      // road surface, with inset sides so there are no coincident faces.
      if(h>.42)g.box(x,y,z+(h-.32)*.5,w-.08,d,h-.32,0x828380)
      continue
    }
    if(kind==='freight'){train(g,b);continue}
    if(workshop(b))g.structure={id:b.structure,layer:'core'}
    if(kind==='signal')signal(g,b)
    else if(kind==='stack'||kind==='mill')g.cone(x,y,z+h/2,w*1.24,d*1.24,h,kind==='mill'?0xead6ab:0x9e4933)
    else g.box(x,y,z+h/2,w,d,h,wallColor(kind))
    if(kind==='mill')windmill(g,b)
    if(kind==='stack')chimney(g,b)
    if(kind==='bridge')truss(g,b)
    if(workshop(b))works(g,b)
  }
  g.structure=null
  g.boxGroup=0
  for(const s of sides){
    const angle=Math.atan2(8.5,102)
    g.box(X,s*73,8.25-.25/Math.cos(angle),16,Math.hypot(102,8.5),.5,0x828380,0,-s*angle)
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
      }
      g.box(X+s*8.12,side*69,4+55/12,.4,Math.hypot(96,8),.32,0xb7af9d,0,-side*angle)
      g.structure={id:bridge.structure,layer:'body'}
      const face=side*15.91
      g.box(X+s*4,face,10.46,8.04,.46,.76,0x9d9990)
      g.box(X+s*4,face,4.39,8.19,.53,.78,0x545660)
      g.detail=107
      for(let j=0;j<5;j++){
        const u=X+s*(.8+1.55*j)
        g.box(u,face,7.55,.037,.21,5.82,0x545661)
        for(const h of [5.2,7.5,9.83])g.box(u+s*.24,face,h,.107,.22,.107,0x41424a)
        const k=.37+.27*Math.cos(j*17+s)
        g.box(u+s*.26,face-side*.021,10-k,.144,.21,k*2,0x726253)
      }
      // A spalled patch exposes the aggregate and reinforcing bars.
      const u=X+s*6.48
      for(let j=0;j<8;j++)g.box(u+.158*j,face-side*.074,6.18+Math.sin(j*4)*.15,
        .27,.143,.77+.45*Math.sin(j*2),j%2?0x595865:0x474750,0,0,.16*j)
      for(let j=0;j<3;j++)g.box(u+.28+j*.33,face-side*.168,6.15,.062,.061,1.16,rust,0,0,j*.075)
      g.detail=0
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
