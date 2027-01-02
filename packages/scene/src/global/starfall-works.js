import {planScale as scale,bastions,crest,crossings,outworks} from './starfall-fort.js'

const pine=0x97613c, oak=0x583b2c, iron=0x293e44, bronze=0xbe864a, lime=0xf6d6a6
function timber(g,x,y,w,damaged=false){
  const n=Math.ceil(w/.86)
  for(let i=0;i<n;i++){
    const split=damaged&&i%4===1
    g.box(x-w/2+(i+.5)*w/n,y,crest-.08,w/n-.023,6,.24,
      split?0x46312c:[0xa67347,0xb38353,0x996640,0xac794d][i%4],0,0,split?.08:0)
  }
  for(const s of [-1,1]){
    const v=y+s*2.9
    g.box(x,v,crest-.36,w,.37,.44,oak)
    g.box(x,v,crest+.94,w,.16,.16,pine)
    const count=Math.ceil(w/3)
    for(let i=0;i<count;i++)g.box(x-w/2+(i+.5)*w/count,v,crest+.29,.22,.22,1.61,oak)
  }
}
export function works(g,X,boxes,floor){
  const box=(x,...args)=>g.box(X+x,...args)
  const tube=(x,...args)=>g.tube(X+x,...args)
  for(const [i,{side,start,end,mid,y}] of crossings.entries()){
    g.boxGroup=50+i
    for(const [a,b] of [[start,mid-6],[mid+6,end]]){
      timber(g,X+side*(a+b)/2,y,b-a)
      const x=side*(a===start?b:a)
      for(const s of [-1,1]){
        box(x,y+s*2.8,10.6,.62,.62,15,oak)
        box(x,y+s*2.8,17.55,.71,.71,.32,0xab4026)
        const rail=y+s*2.8
        box(x,rail,18.18,.46,.46,.54,0xffcc71)
        box(x,rail,18.49,.75,.75,.14,iron)
        box(x,rail,18.63,.39,.39,.16,bronze)
        for(const z of [16.57,17.25,17.83])box(x,rail,z,.73,.73,.12,iron)
        for(const sign of [-1,1])box(x+sign*.254,rail,18.14,.06,.56,.57,iron)
        // Stop the diagonal timber braces at the collapsing span.
        for(let j=0;j<3;j++){
          const dx=(j+.5)*(b-a)/3
          const dir=a===start?-side:side
          box(x+dir*dx,rail,crest+.49,(b-a)/3,.1,.1,oak,0,0,(j%2?1:-1)*.16)
        }
        box(x+side*(a===start?-2:2),y+s*2.8,13.7,.43,.5,5.8,pine,0,0,side*(a===start?.78:-.78))
      }
    }
    // A trestle on each bank stays behind when the middle section drops.
    for(const dir of [-1,1]){
      const x=side*(mid+6.52*dir)
      box(x,y,15.43,.76,6.33,.54,oak)
      box(x,y,11.74,.65,6.27,.37,pine)
      for(const s of [-1,1]){
        box(x+side*dir*.34,y,13.58,.34,6.77,.32,pine,0,s*.57)
        box(x,y+s*2.8,15.12,1.77,1.54,.29,iron)
        box(x,y+s*2.8,11.72,1.68,1.31,.27,iron)
      }
    }
    const poly=outworks[i]
    for(const [j,[x,v]] of poly.entries()){
      const [u,h]=poly[(j+1)%3],len=Math.hypot(u-x,h-v),n=Math.ceil(len/4)
      for(let k=0;k<n;k++){
        const a=x+(u-x)*(k+.5)/n,b=v+(h-v)*(k+.5)/n
        if(Math.abs(b-y)<5&&side*a<end)continue
        const yaw=Math.atan2(v-h,u-x)
        box(a,b,crest+.43,.86*len/n,1,.86,0xb69268,yaw)
        box(a,b,crest+.9,.88*len/n,1.08,.16,lime,yaw)
      }
    }
    tube(side*(end+4),y+3.4,crest+2.4,.17,.17,4.8,iron)
    box(side*(end+5.4),y+3.4,crest+4.12,2.8,.12,1.21,i<2?0x993b28:0x206775)
  }
  // Build each landmark on an existing magazine crate, keeping the patrol lane clear.
  for(const [i,b] of bastions.entries()){
    const x=b.spawn[0]+7,y=b.spawn[1]+5,z=crest+2
    // Nearby pairs share the static box batch. Small round fittings
    // can join the existing fort-wide metalwork.
    g.boxGroup=i===2?42:i<2?40:43
    g.region=null
    const post=(u,v,h)=>box(x+u,y+v,z+h/2,.17,.17,h,oak)
    const beam=(u,v,h,w,d,c=pine)=>box(x+u,y+v,z+h,w,d,.17,c)
    const left=x-14
    // All five emplacements fit on the two existing magazine crates.
    // Long-range silhouettes, with fittings only within the local sector.
    function telescope(px,h,yaw){
      tube(px,y,z+h/2,.24,.24,h,iron)
      tube(px,y,z+.13,1.7,1.7,.26,bronze)
      tube(px,y,z+h+.09,.86,.86,.52,bronze)
      for(const [d,r,l,c] of [[0,.52,3.53,iron],[1.53,.76,.71,bronze],[1.91,.59,.06,0x21323c],[-1.87,.39,.41,bronze]]){
        tube(px+d*Math.sin(yaw),y+d*Math.cos(yaw),z+h+.46+d*.18,r,r,l,c,yaw,-1.39)
      }
    }
    if(i===0){
      // Engineer's trestle, raking shores and a rope ladder.
      for(const s of [-1,1]){
        for(const r of [-1,1])post(s*1.28,r*1.25,4.3)
        box(x,y+s*1.25,z+1.6,.17,.18,4,pine,0,0,s*.69)
        beam(0,s*1.25,4.1,2.8,.15)
      }
      beam(0,0,3.1,3.6,3.1)
      for(let j=0;j<9;j++)beam(0,-1.49,j*.35,.93,.12,lime)
      for(const s of [-1,1])box(x+s*.44,y-1.49,z+1.5,.1,.1,3.2,oak)
      // Cable drum and spare timbers for the eastern crossings.
      tube(x,y,z+2.28,1.24,1.24,2.13,0xc89762,0,0,Math.PI/2)
      for(const s of [-1,1])tube(x+s*1.1,y,z+2.28,1.64,1.64,.21,iron,0,0,Math.PI/2)
      for(let j=0;j<6;j++)tube(x-.77+j*.31,y,z+2.28,1.32,1.32,.071,oak,0,0,Math.PI/2)
      for(let j=0;j<4;j++)for(const s of [-1,1])
        box(left+s*.71,y,z+.21+j*.38,1.33,4.35,.35,(j+s)%2?pine:oak,j*.025)
      for(const s of [-1,1])box(left,y+s*1.29,z+.81,2.84,.17,1.57,iron)
    }else if(i===4){
      // Signal station. A copper antenna array above the teal map canopy.
      for(const s of [-1,1])for(const r of [-1,1])post(s*1.3,r*1.3,2.6)
      for(const s of [-1,1])box(x+s*.98,y,z+2.76,2.28,4,.18,0x276768,0,0,-s*.34)
      tube(x,y,z+4.1,.15,.15,8.2,iron)
      for(let j=0;j<5;j++)beam(0,0,5+j*.62,4-j*.61,.16,bronze)
      for(const t of [-1,1])post(t*.8,0,.83)
      beam(0,0,.78,2,1.55,oak)
      beam(0,0,.89,1.6,1.2,lime)
      telescope(left,2.34,-2.68)
      tube(left,y,z+1.06,1.57,1.57,.23,bronze)
      for(const s of [-1,1]){
        box(x+s*1.78,y,z+3.12,.055,.062,4.07,oak)
        for(let j=0;j<3;j++){
          const c=[0x32737d,0xf1ce79,0xa44031][j]
          box(x+s*1.78,y,z+4.37-j*.84,.78,.083,.69,s===1?c:j===1?lime:iron)
        }
      }
    }else if(i===2){
      // Last redoubt. A split pediment and twin standards.
      for(const s of [-1,1]){
        box(x+s*1.05,y,z+1,.72,2,2,0xba9364)
        box(x+s*1.05,y,z+2.14,.95,2.25,.32,lime)
        tube(x+s*1.05,y,z+3.7,.13,.13,4,bronze)
        box(x+s*1.05,y-.21,z+4.46,.98,.12,2.28,0x913527)
        box(x+s*1.05,y-.29,z+4.48,.53,.05,.53,bronze,0,0,.78)
      }
      telescope(left,2.17,.24)
      tube(x,y,z+4.25,.19,.19,8.5,iron)
      for(let j=0;j<9;j++){
        const u=x+.29+j*.51,v=y+.18*Math.sin(j*.92)
        box(u,v,z+7.1,.54,.16,1.99,j===2?bronze:0x943628)
        box(u,v-.045,z+7.1,.54,.14,.24,lime)
      }
      for(const s of [-1,1])post(s*.64,-1,.98)
      box(x,y-1,z+.97,1.63,.84,.13,oak)
      box(x,y-1,z+1.06,1.24,.72,.08,0xe3c799)
    }else if(i===1){
      // Powder magazine. Stacked coopered kegs and a corrugated shelter.
      for(const u of [-.94,0,.94])for(const v of [-.65,.65]){
        tube(x+u,y+v,z+.64,.84,.84,1.28,pine)
        for(const h of [.16,1.09])tube(x+u,y+v,z+h,.9,.9,.13,iron)
      }
      for(const s of [-1,1]){
        for(const r of [-1,1])post(s*1.4,r*1.35,2)
        box(x+s*.94,y,z+2.12,2.1,3.9,.24,0x923e2b,0,0,-s*.38)
      }
      box(x,y-1.79,z+1.64,2.67,.12,.55,0x872b25)
      for(const s of [-1,1])box(x+s*.36,y-1.87,z+1.63,.78,.11,.13,lime,0,0,s*.67)
      for(let j=0;j<3;j++)for(let n=0;n<4-j;n++)
        tube(left+(n-(3-j)/2)*.82,y,z+.3+j*.485,.85,.85,2.54,0x3e514b,0,Math.PI/2)
      for(const s of [-1,1])box(left+s*1.59,y,z+.47,.25,2.79,.93,oak)
    }else{
      // Harbour derrick with a suspended bronze pulley.
      tube(x,y,z+2.7,.46,.65,5.4,iron)
      beam(-1.6,0,5.27,5.6,.44)
      box(x-1.65,y,z+4,.32,.34,4.1,pine,0,0,.95)
      tube(x-4,y,z+4.03,.07,.07,2.45,oak)
      tube(x-4,y,z+2.77,.69,.69,.26,bronze,0,Math.PI/2)
      box(x-4,y,z+2.22,.21,.25,.65,iron)
      box(x-4,y,z+1.88,2.12,1.61,.76,pine)
      for(const s of [-1,1]){
        box(x-4+s*.74,y,z+2.02,.14,1.72,1.04,iron)
        box(x-4+s*.38,y,z+2.53,.09,.11,1.12,oak,0,0,s*.78)
        box(left+s*1.28,y,z+.61,.41,3.67,1.22,oak)
      }
      // A low reserve carriage and bronze-banded coastal tube.
      for(const [d,r,h,c] of [[0,1.34,5.44,iron],[2.56,1.54,.53,bronze],[-1.91,1.56,.56,bronze],[2.85,1.06,.08,0x20272b]])
        tube(left-d,y,z+1.41+d*.26,r,r,h,c,-Math.PI/2,-1.31)
    }
  }
  g.boxGroup=0;g.region=null
  for(let j=0;j<14;j++)for(let k=0;k<8;k++){
    const x=-27.625+k*.75,y=123.25+j*.5
    box(x,y,floor(X+x,y)-.37,.79,.57,.76,(j+k)%3?0x97836b:0x796957,(j%3-1)*.06)
  }
  box(0,70,2.59,2.3,3.99,.05,0x405854)
  // Arched ribs are inset above head height. Brass wall lamps mark entrances.
  for(const [x,y,roof,w] of [[0,56,8,5],[0,60,8,7],[0,66,8,9],[-25,127,11.8,4.9],
    [-25,132,11.8,4.9],[-25,137,11.8,4.9],[0,123,12,4],[0,133,12,4],[0,142.6,12,4]]){
    for(const s of [-1,1]){
      box(x+s*(w-.64),y,roof-.56,1.84,.54,.43,lime,0,0,-s*.71)
    }
    box(x,y,roof-.14,2*w-2,.56,.28,0xb49371)
    tube(x,y,roof-.59,.11,.11,.9,iron)
    tube(x,y,roof-1.17,.48,.48,.63,bronze)
    g.streak(X+x,y,roof-1.2,.54,.54,.48,0xffc765)
    g.glow(X+x,y,roof-1.2,1.88,1.88,1.34,0xff993e)
  }
  for(const b of boxes)if(b.kind==='sill'||b.kind==='pier'){
    const x=b.x-X
    box(x,b.y,b.z+.32,b.w+.04,b.d+.04,.64,0x71674e)
    box(x,b.y,b.top-.13,b.w+.1,b.d+.1,.26,lime)
    for(let h=1;h<b.h-.25;h++)box(x,b.y,b.z+h,b.w+.025,b.d+.025,.038,0x997453)
  }
  g.boxGroup=2;g.region=null;g.detail=0
  box(0,47.7,9.56,2.46,.22,.12,bronze)
  for(const s of [-1,1]){
    box(s*1.42,47.92,7.1,.28,.26,6.16,lime)
    box(s*1.42,47.92,9.96,.48,.52,.39,0xcaac80)
    box(s*34,100.74,14.91,2.91,.26,.18,iron)
  }
  // Stepped frontispiece, recessed side passages and a protected brass
  // lantern on each pier. All overhead detail stays above the breach.
  g.boxGroup=3;g.detail=85
  for(const [w,y,z,h,c] of [[14.5,122.91,15.66,.27,oak],[15.05,122.8,15.93,.29,lime],
    [15.52,122.72,16.19,.2,0x56736a],[8.24,122.85,12.2,.3,bronze]])
    box(0,y,z,w,.69,h,c)
  for(const s of [-1,1]){
    box(s*5.5,122.88,4.49,3.36,.6,.98,0x877359)
    box(s*5.5,122.74,5.05,3.46,.72,.21,lime)
    box(s*5.5,122.85,15,3.34,.64,.28,lime)
    for(const t of [-1,1]){
      for(let j=0;j<7;j++)box(5.5*s+t*1.32,122.77,5.84+j*1.35,.46,.56,1.22,
        j%2?0xc2b193:0xd8c6a7)
      box(5.45*s+.23*t,122.34,6.76,.07,.07,.79,iron)
      box(s*5.45,122.56,6.76+t*.42,.89,.86,.1,bronze)
    }
    box(s*5.45,122.69,7.37,.88,.85,.2,iron)
    box(s*5.45,122.58,6.76,.49,.55,.72,0xffc058)
    g.detail=0
    g.glow(X+s*5.45,122.21,6.76,1.78,1.7,1.94,0xff9a37)
    g.detail=85
    for(const sign of [-1,1]){
      const x=s*12.5+sign*4.93
      box(x,125.84,8.06,.84,.62,8.12,0xb2a287)
      box(x,125.73,11.77,1.26,.98,.37,lime)
      box(x,125.69,4.5,1.24,1.06,.99,0x887a67)
    }
    for(const y of [126,131.5,137]){
      box(s*12.5,y,11.82,10.5,.46,.36,oak)
      for(const sign of [-1,1])box(s*12.5+sign*4.49,y,11.26,1.68,.5,.4,0x90653e,0,0,sign*.67)
    }
    box(s*12.5,125.52,11.85,10.5,.39,.19,bronze)
    box(s*12.5,125.66,16.05,.82,.69,.79,lime)
    // Footings, copper coping and regular scuppers along the approach.
    const side=s<0?-32:18
    box(side-s*.14,113.5,4.45,.37,25,.88,0x766e5f)
    for(const z of [5,12.3,15.17])box(side-s*.13,113.5,z,.45,25,.2,lime)
    for(let j=0;j<4;j++){
      const y=103+j*6.6
      box(side-s*.17,y,13.61,.29,1.47,2.04,0x4b4b3e)
      for(const h of [12.68,14.66])box(side-s*.33,y,h,.45,1.95,.22,lime)
      for(const dy of [-.4,0,.4])box(side-s*.35,y+dy,13.63,.13,.1,1.9,iron)
    }
  }
  // The watch lantern should remain visible from the whole approach.
  g.boxGroup='ravelin';g.region='ravelin';g.detail=175
  tube(0,52,10.74,4.43,4.43,.42,lime)
  tube(0,52,11.45,3.62,3.62,1.1,0xb89971)
  tube(0,52,12.02,3.92,3.92,.23,lime)
  tube(0,52,12.93,2.55,2.55,1.71,0x37382f)
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=1.59*Math.sin(a),y=52+1.59*Math.cos(a)
    box(x,y,12.99,.26,.26,1.96,oak,a)
    box(x*.84,52+(y-52)*.84,12.97,.52,.4,1.09,0xfbb359,a)
  }
  tube(0,52,13.94,4.55,4.55,.27,bronze)
  g.cone(X,52,14.94,4.85,4.85,1.92,0x346360)
  tube(0,52,16.46,.17,.17,2.91,iron)
  for(let i=0;i<6;i++)box(.28+i*.51,52+.17*Math.sin(i),17.12,.55,.18,1.41-i*.19,0xa13628)
  g.detail=0;g.boxGroup=0;g.region=null
}

export function siegeView(g,X,m,visible,t=0){
  const panels=m.field?.panels??[],door=panels[0]
  for(const b of panels){
    if(visible&&!visible({x:b.x,y:b.y,z:b.z-m.field.floor(b.x,b.y)},16))continue
    const x=X+(b.x-X)/scale,y=b.y/scale
    if(b.kind==='timberSpan'){
      if(!b.gone)timber(g,x,y,b.w/scale,b.hits>0)
      else for(const s of [-1,1])for(let j=0;j<4;j++)
        g.box(x+s*(5.72-j*.14),y-2.1+j*1.38,crest-.5-j*.21,2,.67,.21,oak,j*.21,0,s*(.55+j*.14))
      continue
    }
    if(b.gone){
      if(b.kind==='barracksRoof')for(const s of [-1,1]){
        g.box(x+s*4,y,8.97,.87,14,.34,0x362c26)
        for(let i=0;i<6;i++){
          const w=1.12+1.41*Math.sin(i*7+s)**2
          g.box(x+s*(4.27-w*.5),y-5.6+i*2.22,9.18,w,.33,.38,i%2?oak:0x322926,0,0,s*.22)
        }
      }
      if(b.kind==='battlement'||b.kind==='breastwork')for(const s of [-1,1]){
        const high=b.kind==='battlement'
        for(let j=0;j<4;j++)g.box(x+s*((high?1.13:2.44)+.14*j),y+.41*j-.63,high?crest+.1:4.28,
          .54,.55,.23+j*.06,j%2?0x786859:0x544039,j*.73,.21,.15)
      }
      continue
    }
    if(b.kind==='drawbridge'){
      for(let j=0;j<10;j++)g.box(x,68.2+.4*j,3.94,8,.38,.16,j%3?pine:oak)
    }else if(b.kind==='bridgeRail'){
      for(const v of [68,70,72])g.box(x,v,4.55,.4,.4,1.1,oak)
      g.box(x,y,5,.46,4.4,.19,pine)
    }else if(b.kind==='breastwork'){
      for(let i=0;i<8;i++)g.box(x,y,4.3+i,6,1.2,.99,i%2?0xa3805c:0xbc956b)
    }else if(b.kind==='battlement'){
      g.box(x,y,crest+.59,2.7,1.46,1.18,0xc8a37a)
      g.box(x,y,crest+1.26,2.96,1.64,.24,lime)
    }else if(b.kind==='barracksRoof'){
      g.box(x,y,9.49,9.3,14.4,1,0xada693)
    }
  }
  if(door&&(!visible||visible(door,14))){
    if(!door.gone){
      for(let i=0;i<8;i++)g.box(X+i-3.5,124,8,.98,2,8,door.hits&&i%3?0x412e27:i%2?pine:oak)
      for(const z of [5,8,11])g.box(X,124,z,8,2.12,.27,iron)
      for(const s of [-1,1])g.box(X+s*2,122.91,8,.27,.12,7.4,iron,0,0,s*.48)
    }else{
      for(const s of [-1,1])for(let i=0;i<8;i++)
        g.box(X+s*(3.52-.18*(i%4)),122+i*.56,4.28,.54,1.61,.39,i%2?oak:iron,i*.77,.21*i)
    }
  }
  if((door?.hits||door?.gone)&&(!visible||visible(door,14))){
    for(const s of [-1,1]){
      for(let i=0;i<5;i++){
        const d=i*.39
        g.box(X+s*(3.95+d*.59),122.52,9.26+d,.092,.079,.64,0x43352e,0,0,-s*(i%2?.94:.32))
        if(door.gone)g.box(X+s*(3.96-d*.78),123.18,11.68+.16*Math.sin(i),.28,.32,1.17-.08*i,i%2?oak:0x372526,0,0,s*.39)
      }
      if(!door.gone)for(let i=0;i<5;i++)
        g.box(X+s*(.26+i*.58),122.81,7.14+.51*Math.cos(i),.13,.1,1.16,0x301e1a,0,0,s*.68)
    }
  }
  const stage=m.flags.filter(p=>p.owner===0).length
  function fire(x,y,z){
    if(visible&&!visible({x:X+x*scale,y:y*scale,z:z+5},12))return
    for(let i=0;i<6;i++){
      const f=(t*.36+i/6)%1,r=1.22+f*2
      g.puff(X+x+f*f*5,y+Math.sin(i)*.69,z+f*10,r,1.35*(1-f),r*1.5,0x534440)
      g.glow(X+x+Math.sin(i*5)*.84,y+Math.cos(i),z+.5+.45*Math.sin(t*5+i),1,1,2.4,0xff8029)
    }
  }
  if(stage>=1)fire(-13,46,4)
  if(door?.gone)fire(5,122,4)
  if(stage>=3)fire(-33,233,15)
  if(panels.some(b=>b.kind==='barracksRoof'&&b.gone))fire(55,218,8.9)
  if(m.winner!=null){
    const u=m.finale??1,change=!m.winner&&u<.18
    const rise=change?1-u/.18:m.winner?1:Math.min(1,(u-.18)/.22)
    g.tube(X,250,26,.16,.16,8,iron)
    for(let j=0;j<10;j++)g.box(X+.31+j*.59,250+.27*Math.sin(t*3+u*17-j*.7),23.71+4.71*rise,.62,.12,2.94,
      j===2?lime:m.winner||change?0xad3d29:0x267090)
  }
}
