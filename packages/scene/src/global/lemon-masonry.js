import {floor,parcels} from './lemon-layout.js'

const cream=0xffedcf,stone=0xc19878,clay=0xb85633,ink=0x382e34,wood=0x895234
const terracotta=[0xdb7140,0xc25932,0xd5613c,0xb94b2c,0xda7847]
const sides=[-1,1],half=Math.PI/2
const paints=[0xfff0d9,0xffdfae,0xffe7d6,0xf5f0e2]

// Red barrel tiles and a sunburst lintel distinguish the weaker masonry.
// Build all phases once. The engine keeps transforms and damage per match.
export function cottage(p,b,doorway){
  const {x,y,w,d,z,h,top,structure:id}=b,{box,tube}=p
  const paint=paints[id%4]
  const trim=[0x1d6b78,0x24497f,0x2b7368,0x397a9e][id%4]
  const eave=top-.74
  let face
  const layer=(name,fixture)=>{p.structure={id,layer:name,face,fixture}}
  layer('core')
  // The separate masonry bays and two roof halves can fall independently.
  const columns=Math.ceil(w/1.6),levels=Math.ceil((h-.74)/1.52)
  for(let j=0;j<levels;j++)for(let i=0;i<columns;i++){
    const height=(eave-z)/levels
    box(x+w*((i+.5)/columns-.5),y,z+height*(j+.5),w/columns,d,height,paint)
  }
  layer('shell')
  box(x,y,eave-.065,w+.182,d+.182,.192,cream)
  box(x,y,eave-.207,w+.085,d+.085,.068,trim)
  const pitch=Math.atan2(.708,d*.5),span=Math.hypot(.708,d*.5)
  // Fill the triangular gable below the ridge, including both ends.
  for(let i=0;i<9;i++){
    const length=d*(1-(i+.5)/9)
    box(x,y,eave+.036+i*.076,w,length,.078,cream)
  }
  for(const s of sides){
    box(x,y+s*d*.25,eave+.336,w+.364,span+.249,.133,clay,0,-pitch*s)
    p.detail=86
    const n=Math.ceil(w/.253)
    for(let i=0;i<=n;i++){
      const u=x+w*(i/n-.5)
      tube(u,y+s*d*.25,eave+.435,.171,.171,span+.258,terracotta[(i+id)%5],0,half-pitch*s)
      box(u,y+s*(d/2+.079),eave-.134,.113,.311,.126,wood)
    }
    p.detail=0
  }
  tube(x,y,top+.078,.263,.263,w+.522,clay,0,0,half)
  for(const axis of [0,1])for(const side of sides){
    face=2*axis+Number(side>0)
    const yaw=axis?side*half:side>0?0:Math.PI
    const cs=Math.cos(yaw),sn=Math.sin(yaw),width=axis?d:w
    const u=x+sn*(axis?w:d)*.5,v=y+cs*(axis?w:d)*.5
    if(parcels.some(o=>o!==b&&o.kind==='house'&&Math.abs(u+.39*sn-o.x)<o.w/2&&Math.abs(v+.39*cs-o.y)<o.d/2))continue
    const base=floor(u,v)
    const wall=(at,out,k,length,deep,height,color,angle=0)=>
      box(u+cs*at+sn*out,v-sn*at+cs*out,k,length,deep,height,color,yaw,0,angle)
    const off=width>5.5?1.23:0
    const entry=floor(u-off*cs,v+off*sn)
    // Group frames with their shutters and flowers. A distant opening
    // leaves the entire fixture attached to the surviving masonry.
    const fixture=(at,z,h,w)=>layer('shell',{u:at*(axis?-sn:cs),z,h,w})
    fixture(eave-entry>2.48?-off:0,entry+1.37,2.95,1.82)
    if(eave-entry>2.48)doorway(p,u-off*cs,v+off*sn,entry+.048,yaw,true,trim,true)
    else doorway(p,u,v,eave-1.86,yaw,false,trim,true)
    if(off&&eave-entry>2.48){
      fixture(off,eave-1.39,1.94,1.9)
      doorway(p,u+off*cs,v-off*sn,eave-1.966,yaw,false,trim,true)
    }
    if(eave-base>4.76)for(const s of sides){
      fixture(s*width*.24,eave-1.49,1.87,1.9)
      doorway(p,u+s*width*.24*cs,v-s*width*.24*sn,eave-2.09,yaw,false,trim,true)
    }
    layer('shell')
    p.detail=86
    for(const s of sides){
      const at=s*(width*.5-.185)
      for(let i=0;i<Math.floor((eave-z-.24)/.332);i++){
        const k=eave-.425-i*.332
        wall(at,.016,k,i%2?.37:.284,.107,.316,i%2?cream:0xf0d1ad)
      }
    }
    // Small sun medallion set into the gable.
    if(axis){
      tube(u+.055*sn,v+.055*cs,eave+.291,.467,.467,.102,trim,yaw,half)
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4
        wall(.11*Math.cos(a),.116,eave+.291+.11*Math.sin(a),.169,.023,.046,0xffc963,a)
      }
    }
    // A shaded transom, shutters with a planted sill and a rolled linen
    // sunshade. Keep every bracket above head height and inside the eaves.
    if(eave-entry>2.81){
      fixture(-off,entry+1.37,2.95,1.82)
      const head=entry+2.544
      wall(-off,.101,head+.036,1.68,.176,.114,stone)
      for(let j=-6;j<=6;j++){
        const a=j*Math.PI/14
        wall(-off+.81*Math.sin(a),.115,head+.324*Math.cos(a),.203,.184,.129,
          j===0?clay:cream,-.42*Math.sin(a))
      }
      for(const s of sides){
        wall(-off+s*.72,.098,entry+1.223,.123,.153,2.49,cream)
        wall(-off+s*.72,.143,entry+.177,.2,.204,.355,stone)
      }
    }
    if(off){
      fixture(off,eave-1.39,1.94,1.9)
      const sill=eave-2.116
      wall(off,.276,sill,1.354,.328,.202,clay)
      wall(off,.286,sill+.109,1.403,.351,.057,stone)
      for(const s of sides)wall(off+s*.432,.166,sill-.147,.056,.321,.183,wood)
      for(let j=0;j<17;j++){
        const at=off+(j-8)*.069,u0=u+cs*at+sn*.342,v0=v-sn*at+cs*.342
        p.oval(u0,v0,sill+.206+.059*Math.cos(j*3),.227,.171,.268,j%2?0x46844e:0x47642c,yaw,0,j*.71)
        if(j%3)p.oval(u0+sn*.076,v0+cs*.076,sill+.305+.065*Math.sin(j*2.2),
          .131,.14,.118,j%2?0xe72964:0xf99e89,yaw)
      }
    }
    layer('facing')
    if(eave-entry>2.85){
      const k=entry+2.679
      for(let i=-4;i<=4;i++){
        const a=-off+i*.253,color=i%2?trim:cream
        box(u+cs*a+sn*.559,v-sn*a+cs*.559,k,.254,1.145,.048,color,yaw,-.318)
        wall(a,1.102,k-.263,.254,.055,.181,color)
        p.oval(u+cs*a+sn*1.1,v-sn*a+cs*1.1,k-.343,.254,.062,.154,color,yaw)
      }
      for(const side of sides){
        const a=-off+side*1.048
        box(u+cs*a+sn*.546,v-sn*a+cs*.546,k-.323,.053,1.142,.049,wood,yaw,.191)
      }
    }
    // A run of glazed tiles yields first, exposing the brick bond.
    for(let i=0;i<columns*4;i++){
      const q=(width-.68)/(columns*4),at=(i+.5)*q-(width-.68)*.5
      wall(at,.038,eave-.352,q-.01,.06,.18,i%2?cream:trim)
    }
    layer('damage')
    // Chipped stucco on the downhill pier. An irregular mortar bed and
    // reinforcing bars lie behind the flaking top coat.
    const patch=width*.5-.457,lip=floor(u+cs*patch,v-sn*patch)+1.211
    if(lip+.84<eave){
      for(let j=0;j<8;j++){
        const l=.46+.31*Math.sin((j+.04)*.43)
        wall(patch+.28-l*.5,.079,lip+(j-3.5)*.163,l,.014,.17,j%3?0x766055:0x604b40)
        wall(patch+.251-l,.096,lip+(j-3.5)*.163,.114,.047,.177,0xd5ac84,Math.cos(j)*.35)
      }
      for(const s of sides){
        wall(patch+s*.128,.118,lip,.037,.034,1.51,0x452b25,s*.061)
        for(let i=-2;i<=2;i++)wall(patch+s*(.128-i*.0134),.136,lip+.22*i,.064,.018,.037,0xa35b3c)
      }
      for(let j=-1;j<=1;j++)wall(patch-.042,.159,lip+.339*j,.536,.031,.032,0x462d25,j*.054)
    }
    const gaps=width<5?2:3
    for(let j=0;j<gaps;j++){
      const seed=id*31+j*23+axis*7+side
      const at=(j/(gaps-1)-.5)*width*.592+.133*Math.sin(seed)
      const rows=3+Math.abs(seed%4)
      for(let r=0;r<rows;r++){
        const n=Math.max(1,Math.round(3.13-r*2.26/rows+.8*Math.cos(seed+r)))
        for(let i=0;i<n;i++){
          const k=eave-.371-r*.129,offset=at+(i-(n-1)*.5)*.225+.052*Math.sin(seed*r)
          wall(offset,.02,k,.231,.047,.137,0x71594b)
          wall(offset,.047,k,.209,.04,.113,terracotta[(i+j+r)%5],.078*Math.cos(i+r))
        }
      }
      let a=at,k=eave-.294-rows*.129
      for(let i=0;i<10;i++){
        const dx=.158*Math.cos(i*2.3+seed),dz=.148+.079*Math.sin(i+seed)
        wall(a+dx/2,.018,k-dz/2,.035-i*.0023,.026,Math.hypot(dx,dz)+.012,0x593e37,Math.atan2(dx,dz))
        if(i===2||i===6){
          const s=dx>0?-1:1
          wall(a+.127*s,.015,k-.068,.304,.03,.024,0x654638,-s*.491)
          wall(a+.294*s,.013,k-.228,.209,.029,.013,0x654638,-s*1.095)
        }
        a+=dx;k-=dz
      }
    }
    p.detail=0
  }
  face=undefined
  layer('debris')
  const rubble=[0xab8b71,0xcbb099,0xc89b81,0xe3cbb5,0x947a69,clay]
  let seed=93+id
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Follow the local slope and keep the centre walkable, even on the two
  // ramp houses. Larger fragments collect against the original corners.
  const along=Math.atan((floor(x,y+d/2)-floor(x,y-d/2))/d)
  for(const s of sides)for(const t of sides){
    const u=x+s*w*.338,v=y+t*d*.339
    // Shallow limestone and plaster piles, with the two walking axes clear.
    for(let i=0;i<19;i++){
      const a=i*2.4,r=Math.sqrt(i/19),cx=u+.798*r*Math.cos(a),cy=v+.737*r*Math.sin(a)
      const height=.053+.121*(1-r)
      p.rock(cx,cy,floor(cx,cy)+height,.32+rand()*.558,.29+rand()*.477,.138+rand()*.186,
        rubble[i%6],a,.192*rand(),.37*rand())
    }
    const k=floor(u,v)
    box(u,v,k+.202,1.052,.337,.132,cream,0,along,t*.066)
    box(u,v,k+.275,.97,.163,.058,clay,0,along,t*.066)
  }
  for(let j=0;j<Math.ceil(w*d*3.9);j++){
    const u=x+(rand()-.5)*(w-.47),v=y+(rand()-.5)*(d-.47)
    const corner=Math.min(Math.abs(u-x)/w,Math.abs(v-y)/d)
    const a=.077+rand()*.327+corner*.36
    box(u,v,floor(u,v)+.027+corner*.16,a,.71*a,.049+.226*a,rubble[j%6],rand()*3,.24*rand(),rand()*.31)
  }
  for(const s of sides){
    const u=x+s*w*.246,v=y+s*d*.212,k=floor(u,v)
    box(u,v,k+.154,1.96,.197,.164,0x392c26,0,along,s*.092)
    for(let j=-1;j<=1;j++){
      const q=u+j*.152
      box(q,v,k+.361,.041,.043,.64,0x603a2c,0,.33*s,j*.17)
      box(q-j*.106+.059*s,v-.113*s,k+.744,.043,.042,.234,0x824c31,0,.21*s,-s*.585)
    }
    box(u,v-.096*s,k+.554,.609,.047,.041,0x49342a,0,0,-.17*s)
    for(const t of sides)box(u,v+.451*t,k+.144+.451*t*Math.tan(along),1.14,.084,.081,trim,0,along)
    for(let i=0;i<14;i++){
      const q=u+s*(rand()-.5)*1.532,l=v+(rand()-.5)*.937
      box(q,l,floor(q,l)+.059,.196,.11,.082,terracotta[i%5],2.4*i,.27,.45)
    }
    for(let i=-3;i<=3;i++){
      const q=v+i*.146
      box(u+.086*Math.cos(i),q,floor(u,q)+.094,.738,.122,.077,i%2?trim:0x365664,0,along)
    }
    for(let i=-2;i<=2;i++){
      const q=x-s*w*.283+.193*i
      tube(q,v,floor(q,v)+.084,.161,.161,.325+.13*rand(),terracotta[i+2],0,half+along)
    }
  }
  p.structure=null
}

// The cut pieces are also the ray colliders. The footprint is only
// released by a full collapse. Thin brick and splinter edges dress the cut.
export function openings(p,m,camera,time){
  for(const b of m.field.structures){
    if(!b.skin)continue
    const t=b.gone?(time?Math.max(0,(time-b.brokenAt)/.79):1):0
    if(t>=1)continue
    const {x,y,w,d,structure:id,skin}=b
    const range=Math.hypot(x-camera.position.x,y+camera.position.z)
    const fall=t*t*(b.h+1.85)
    for(const r of skin.boxes){
      if(r.kind==='roof'){
        p.box(r.x,r.y,r.z+.057-fall,r.w,r.d,.114,wood)
        continue
      }
      const side=r.face>=2,yaw=(r.face%2?-1:1)*(side?half:0)
      p.wall(r.x,r.y,r.z+r.h*.5-fall,side?r.d:r.w,side?r.w:r.d,r.h,paints[id%4],r.face===1?Math.PI:yaw)
    }
    if(range>72)continue
    // Shade the sloping floor and dress only undamaged inner walls.
    const pitch=Math.atan((floor(x,y+d/2)-floor(x,y-d/2))/d)
    const roll=Math.atan((floor(x+w/2,y)-floor(x-w/2,y))/w)
    p.shade(x,y,floor(x,y)+.027-fall,w*1.23,d*1.23,1,0,0,pitch,roll)
    for(const s of sides){
      if(skin.cuts.some(c=>c.face===Number(s>0)))continue
      const v=y+s*(d*.5-.421),k=floor(x,v)+.81-fall
      p.box(x,v,k-.145,2.164,.272,.301,0x564138)
      p.box(x,v,k,2.228,.341,.082,0x95553a)
      for(let j=-1;j<=1;j++){
        const u=x+j*.659
        p.box(u,v+s*.129,k+.54,.086,.074,1.117,0x4f352d)
        p.tube(u-.122,v,k+.202,.228,.228,.329,0x81402d)
        p.tube(u-.122,v,k+.379,.153,.153,.132,0xb47d53)
        p.tube(u+.094,v,k+.146,.121,.121,.216,0x455553)
      }
      p.box(x,v,k+.654,2.228,.288,.074,0x694231)
    }
    // Joists and corner posts inside the shell, above the firing lane.
    for(const s of sides){
      const u=x+s*(w/2-.312)
      for(const l of sides)p.box(u,y+l*(d/2-.312),b.z+b.h*.5-fall,.167,.167,b.h-.73,wood)
    }
    for(let j=-2;j<=2;j++)p.box(x+j*w*.174,y,b.top-.851-fall,.127,d-.431,.228,0x6b3828)
    for(const {face,at,side,z,h,j} of skin.edges){
      const axis=face>=2,sign=face%2?1:-1
      const angle=axis?half:0
      function fragment(a,out,k,width,depth,height,color,turn=0){
        const offset=sign*((axis?w:d)*.5+out)
        p.box(x+(axis?offset:a),y+(axis?a:offset),k-fall,width,depth,height,color,angle,0,turn)
      }
      const q=.159+.081*Math.cos(j*3.89+side)
      fragment(at+side*q,-.102,z,q*2+.028,.313,h+.011,0x624738)
      fragment(at+side*q,.049,z,q*1.91,.069,h*.864,terracotta[(j+id)%5],.037*side)
      if(j%2)fragment(at+side*(q*2+.021),.037,z,.142,.101,h*1.04,stone,-.32*side)
      if(j===1||j===7)fragment(at+side*.055,.096,z,.234,.041,.034,ink,side*.41)
    }
    for(const cut of skin.cuts){
      const {face}=cut
      const axis=face>=2,s=face%2?1:-1
      const u=x+(axis?s*(w*.5+.245):cut.u),v=y+(axis?cut.u:s*(d*.5+.245))
      for(let j=0;j<13;j++){
        const q=(j-6)*cut.r*.227,k=s*(.146+.281*Math.sin(j*2.1+cut.time))
        const a=u+(axis?k:q),c=v+(axis?q:k)
        const size=.18+.092*Math.cos(j*4.7)
        p.box(a,c,m.field.floor(a,c)+size*.234-fall,size,size*.69,size*.568,
          j%2?stone:terracotta[j%5],j*2.41,.17,j*.19)
      }
      const age=time-cut.time
      if(time&&age>=0&&age<.96){
        for(let j=0;j<9;j++){
          const dx=Math.sin(j*4.1)*age,dy=Math.cos(j*2.34)*age
          const z=cut.h+age*(j%4)-6.2*age*age
          if(z>m.field.floor(u+dx,v+dy))p.box(u+dx,v+dy,z,.175,.088,.124,j%2?clay:stone,j,age*6,j+age*9)
        }
        p.puff(u,v,cut.h,1.42+age,.54*(1-age),1.21+age,0xd0b89e)
      }
    }
  }
}
