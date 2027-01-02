// Low relief near the playable line, full turf banks beyond it. All the
// ground ribbons share the fort's vertex colors and material.
const wave=t=>Math.sin(t*.76)+.43*Math.sin(t*1.95+.81)
const gutter=y=>25.9+wave(y*.47)*.69
export const fleet=[[-237,145,1.13,1],[-267,265,-1.06,.81]]
const sails=[[-4,16,-1,0xd3be94],[2,22,1,0xf3deaf]]
export function earthworks(tri,widthAt){
  // Stitch the leech of each sail to the mast with a curved linen panel.
  for(const [x,y,a,k] of fleet)for(const [u,h,dir,c] of sails){
    function cloth(t,f){
      const v=.93*Math.sin(f*Math.PI)*(1-t)
      const d=u+dir*8.3*(1-t)*f
      return [x+k*(d*Math.cos(a)+v*Math.sin(a)),y+k*(v*Math.cos(a)-d*Math.sin(a)),k*(4.35+(h-5.14)*t)]
    }
    const head=cloth(1,0)
    for(let i=0;i<7;i++)tri(head,cloth(0,i/7),cloth(0,(i+1)/7),i%2?c:c-0x070705)
  }
  function strip(s,start,end,step,section){
    let prev
    for(let y=start;y<=end;y+=step){
      const row=section(y).map(([x,h,c])=>[s*x,y,h,c])
      if(prev)for(let i=1;i<row.length;i++){
        tri(prev[i-1],prev[i],row[i-1],prev[i][3])
        tri(row[i],row[i-1],prev[i],row[i][3])
      }
      prev=row
    }
  }
  for(const s of [-1,1]){
    strip(s,-56,99,2.5,y=>{
      const x=widthAt(y),r=wave(y*.53+s),h=4.94+.31*r
      return [[x-.28,3.92],[x+.29,4.39,0x6b7941],[x+1.9+.37*r,h,r>0?0x819448:0x758640],
        [x+3.45,h-.23,0x94a652],[x+5.5,3.73,0x768544],[x+9,3.41,0x6f8340]]
    })
    // Break up the edges of the beaten road, keeping the ruts and firing
    // positions flush with movement height.
    strip(s,-44,37,1.5,y=>{
      const x=2.73+.24*wave(y*1.4+s),r=wave(y*.42+s)
      return [[x-.68,3.992],[x,4.012,0x9a834e],[x+.53+r*.21,4.019,0x928b46],
        [x+1.7+r*.58,4.005,r>.2?0x87944c:0x7d9046],[x+2.7+r,3.992,0x80964d]]
    })
    // Shallow runoff, cut banks and the sky reflected near the banks.
    strip(s,49,80,1,y=>{
      const x=gutter(y),w=Math.max(.04,Math.sin((y-49)/31*Math.PI)**.47*(1.5+wave(y)*.25))
      return [[x-w-1.38,3.984],[x-w-.62,4.09,0x798441],[x-w,4.045,0x8c734e],
        [x-w*.71,4.034,0x748b73],[x+w*.55,4.037,0x486c65],[x+w,4.043,0x65897a],
        [x+w+.34,4.14,0x756044],[x+w+1.6,3.985,0x879345]]
    })
    // Patchy turf over ochre clay, long low folds flanking the glacis.
    for(let i=0;i<66;i++){
      const y=-46+i*2.1,r=i*2.4+s
      const x=s*(6.4+(y>36?15:0)+(y>36?11:24)*(.5+.5*Math.sin(7.133*r)))
      if(y>32&&y<49&&Math.abs(x)<20||y>48&&y<80&&Math.abs(Math.abs(x)-26)<3.8)continue
      const a=1.44+1.24*Math.cos(r)**2,b=1.3+3.1*Math.cos(r*3)**2
      const c=i%5===0?0x8d914a:i%3===0?0x75823d:y<24?0x849948:0x7c8e48
      const center=[x,y,4.044+.046*Math.sin(r)**2]
      let previous
      for(let j=0;j<=8;j++){
        const t=j*Math.PI/4,rim=1+.22*Math.sin(3*t+r)
        const p=[x+rim*a*Math.cos(t),y+rim*b*Math.sin(t),3.995]
        if(j)tri(center,previous,p,j%3?c:i%2?0x798940:0x87964a)
        previous=p
      }
    }
  }
}

export function verge(g,X){
  g.detail=78;g.boxGroup='verge';g.region='verge'
  for(const s of [-1,1]){
    for(let i=0;i<22;i++){
      const y=50+i*1.35,x=s*gutter(y)
      const end=i%2?1:-1
      const u=x+end*(.58+Math.sin(i/22*Math.PI)*1.14)
      for(let j=0;j<4;j++){
        const a=j*2.4+i
        g.box(X+u+Math.sin(a)*.23,y+Math.cos(a)*.41,4.31,.064,.068,.37+.53*Math.cos(j+i)**2,
          j%2?0x798942:0xb6a457,a,0,.36)
      }
      if(i%3===1)g.rock(X+u,y,4.09,.91,.67,.52,0x7f7559,i)
      if(i%2===1)g.box(X+x,y,4.061,.41+.6*Math.cos(i)**2,.048,.012,0x98b2a0,i*.55)
    }
    for(let j=0;j<39;j++){
      const y=-41+j*2.04,x=s*(3.92+Math.sin(j*7.7+s)**2*1.46)
      for(let i=0;i<3;i++){
        const a=j*4+i*2.39,u=x+.47*Math.sin(a),v=y+.54*Math.cos(a)
        g.tuft(X+u,v,4.013,.88,.7,.24+Math.sin(a)**2*.19,0xb3b158,a)
        if(j%4===1){
          g.box(X+u,v,4.18,.026,.027,.34,0x617339)
          g.rock(X+u,v,4.36,.142,.145,.11,i?0xffda82:0xfff3bf,a)
        }
      }
      if(j%3)g.rock(X+x-s*1.1,y,4.02,.27+.36*Math.sin(j)**2,.42,.19,0xa69876,j)
    }
  }
  g.detail=0;g.boxGroup=0;g.region=null
}

// Place a pair of small cutters beyond the harbour. Sections taper to
// the bow and the linen sails billow away from the spars.
export function cutters(g,X){
  g.region='shore';g.boxGroup='shore'
  for(const [x,y,a,k] of fleet){
    const box=(u,v,h,w,d,t,c,r=0)=>g.box(X+x+k*(u*Math.cos(a)+v*Math.sin(a)),
      y+k*(v*Math.cos(a)-u*Math.sin(a)),h*k,w*k,d*k,t*k,c,a,0,r)
    for(let j=-6;j<=6;j++){
      const q=j/7,f=1-q*q
      box(j*1.72,0,.61+.68*q*q,1.79,7.36*f,2.13,0x493b2f)
      box(j*1.72,0,1.7+.68*q*q,1.78,7.48*f,.34,0xb88752)
      box(j*1.72,0,1.96+.68*q*q,1.78,7.19*f,.23,0xe3d0a7)
    }
    for(const [u,h,dir] of sails){
      box(u,0,h/2,.29,.26,h,0x563624)
      box(u+dir*4,0,4.31,9,.24,.23,0x815433)
      const span=9.92-dir*u,drop=h-3.27
      box(u+dir*span*.5,0,h-drop*.5,.067,.079,Math.hypot(span,drop),0x47362a,dir*Math.atan2(span,drop))
    }
    box(3.34,0,21.41,2.74,.18,1.02,0xa74132)
  }
  g.region=null;g.boxGroup=0
}
