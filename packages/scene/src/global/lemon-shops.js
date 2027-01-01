import {rooms,roomParts,opening,roof,depth} from './lemon-rooms.js'
import {terraces,timber} from './lemon-terraces.js'
import {fragment} from './material-effects.js'

const white=0xfff3dc,chalk=0xfffcf3,plaster=0xe7d6bd,oak=0x955039,dark=0x482d2b,
  brass=0xefab47,ink=0x23344c,clay=0xbd5939,steel=0xbac4c6
const sides=[-1,1],half=Math.PI/2

// Collision-sized walls and counters live in the fixed village batches.
// Four replaceable bays are drawn separately from the current round.
export function storefronts(p,flowers,rand){
  const {box,tube,oval}=p
  for(const b of roomParts())if(b.kind==='pier'){
    const {x,y,z,w,d,h}=b,r=rooms.find(o=>o.id===b.room)
    box(x,y,z+h/2,w,d,h,white)
    box(x,y,z+.17,w+.044,d+.044,.34,r.color)
    box(x,y,z+.38,w+.046,d+.046,.038,r.trim)
    box(x,y,z+2.98,w+.068,d+.068,.18,plaster)
  }
  for(const r of rooms){
    const {x,y,z,w,side,color,trim}=r
    box(x,y,z+roof+.25,w+.13,depth+.12,.5,white)
    box(x,y,z+3.49,w+.24,6.24,.105,color)
    box(x,y,z+3.61,w+.38,6.36,.167,chalk)
    for(const s of sides){
      const center=side?0:-1.85*s,gap=side?1.02:1.25
      // Open ends, with thick reveals and a continuous ceiling beam.
      box(x+center,y+s*2.8,z+2.895,2*gap,.4,.37,white)
      box(x+center,y+s*3.04,z+2.78,2*gap+.41,.28,.145,color)
      for(const t of sides){
        const u=x+center+t*(gap+.048)
        box(u,y+s*2.8,z+1.35,.116,.48,2.72,color)
        box(u,y+s*2.8,z+2.58,.202,.52,.164,trim)
        box(u,y+s*2.8,z+.19,.204,.51,.38,plaster)
      }
      if(side||s===1){
        const u=x+center+(side?side:1)*(gap+.39)
        box(u,y+2.992*s,z+2.13,.146,.223,.48,ink)
        tube(u,y+3.194*s,z+2.11,.178,.178,.294,0xffdf87)
        for(const h of [1.95,2.27])tube(u,y+3.19*s,z+h,.234,.234,.058,ink)
        box(u,y+3.13*s,z+2.32,.065,.46,.061,brass)
      }
      if(side)flowers(p,x-side*1.5,y+s*3.19,z,rand,.82)
      if(side&&side!==s)continue
      const bx=x+s*(w/2-.2)
      box(bx,y,z+2.875,.4,opening,.41,white)
      for(const t of sides){
        box(bx,y+t*1.29,z+1.34,.52,.124,2.68,plaster)
        box(bx,y+t*1.29,z+2.55,.594,.227,.205,chalk)
      }
      // Deep striped cloth with a rolled edge and scalloped valance.
      const edge=x+s*w/2
      for(let j=-5;j<=5;j++){
        const v=y+.31*j,c=j%2?color:white
        box(edge+s*.59,v,z+2.86,.311,1.28,.054,c,s*half,-.32)
        box(edge+s*1.19,v,z+2.566,.312,.06,.23,c,s*half)
        oval(edge+s*1.19,v,z+2.461,.064,.311,.183,c)
      }
      for(const t of sides)box(edge+s*.59,y+t*1.66,z+2.603,.048,1.26,.044,brass,s*half,.08)
      box(edge+s*.077,y,z+3.267,.12,3.38,.76,dark)
      if(side){
        const v=y+s*2.12
        box(edge+s*.062,v,z+1.56,.107,.953,1.374,oak)
        box(edge+s*.11,v,z+.862,.207,1.031,.072,dark)
        for(const t of sides)box(edge+s*.056,v+t*.156,z+2.354,.043,.43,.037,brass,0,-t*.641)
        tube(edge+s*.055,v,z+2.47,.076,.076,.081,dark)
      }
      p.detail=50
      // Trailing bougainvillea catches the last light above the canopy.
      for(const t of sides){
        const v=y+t*2.14
        flowers(p,edge+s*.28,v,z+3.67,rand,.94)
        box(edge+s*.212,v,z+3.596,.725,.66,.162,white)
        const length=t===s?1.58:2.7
        // A pair of stems return over the parapet into the pot.
        for(const strand of sides){
          let prev
          for(let i=0;i<=24;i++){
            const k=i/24,h=z+4.48-(1-k)*length
            const u=edge+s*(.21+.21*k**6),d=v+strand*(.072+.18*k+.046*Math.sin(i*.72))
            if(prev){
              const dx=u-prev.u,dy=d-prev.d,dz=h-prev.h
              tube((u+prev.u)/2,(d+prev.d)/2,(h+prev.h)/2,.041,.041,Math.hypot(dx,dy,dz)+.021,
                0x465831,Math.atan2(dx,dy),-Math.atan2(Math.hypot(dx,dy),dz))
            }
            prev={u,d,h}
          }
        }
        for(let j=0;j<52;j++){
          const a=j*2.4,k=j/52
          const u=edge+s*(.226+Math.sin(a)*.056+.21*k**6)
          const h=z+4.52-(1-k)*length
          const d=v+(j%2?1:-1)*(.077+.178*k+.046*Math.sin(k*17.28))+Math.cos(a)*.049
          oval(u,d,h,.139,.199,.119,j%2?0x3d6c3c:0x659145,a,.61,a)
          if(j%3)for(let i=0;i<3;i++)oval(u+s*.08,d+.046*Math.cos(i*2),h+.05*Math.sin(i*2),
            .122,.133,.108,[0xcb2458,0xf45889,0xb52558][i],a,i,a)
        }
      }
      p.detail=0
    }
    p.detail=50
    // Encaustic tiles with a continuous inset border along the entries.
    const n=side?6:14
    box(x,y,z+.014,n*.53,5.22,.034,0x857868)
    for(let i=0;i<n;i++)for(let j=0;j<10;j++){
      const u=x+(i-(n-1)/2)*.53,v=y+(j-4.5)*.52
      const border=i===0||i===n-1||j===0||j===9
      box(u,v,z+.031,.515,.505,.014,border?color:(i+j)%2?0xe3c795:0xf7dfb7)
      if(border)box(u,v,z+.039,.207,.207,.007,white,.7854)
      else if((i+j)%2===0){
        box(u,v,z+.039,.268,.268,.006,color,.7854)
        box(u,v,z+.043,.158,.158,.006,white)
        box(u,v,z+.048,.082,.082,.006,trim,.7854)
      }
    }
    // Blue- or terracotta-trimmed plaster inside the roof, beams and
    // twin hanging brass shades. Keep headroom through both entries.
    for(let i=-2;i<=2;i++)box(x,y+1.22*i,z+3.013,w-.66,.16,.16,oak)
    for(const s of sides){
      const u=x+(side?.298*side:1.65*s),v=y+1.22*s
      tube(u,v,z+2.8,.026,.026,.36,ink)
      tube(u,v,z+2.64,.14,.14,.142,brass)
      p.cone(u,v,z+2.554,.514,.514,.158,color)
      tube(u,v,z+2.472,.516,.516,.028,brass)
      oval(u,v,z+2.432,.174,.174,.155,0xffdf95)
      p.shade(u,v,z+.049,1.94,1.94,1,0)
    }
    p.detail=0
    if(side)shop(p,r)
    else ticketHall(p,r)
  }
  terraces(p,flowers,rand)
}

function shop({box,tube,oval,shade},r){
  const {x,y,z,color,side:s,trim}=r,baker=r.id==='bakery'
  const b=(u,v,h,w,d,a,c)=>box(x+s*u,y+v,z+h,w,d,a,c)
  const c=(u,v,h,w,d,paint)=>tube(x+s*u,y+v,z+h,w,w,d,paint)
  // Painted cabinetry, marble counter, brass kick plate and inset doors.
  b(-1.28,0,.5,.64,3.94,1,color)
  b(-1.28,0,.976,.73,4.08,.101,chalk)
  b(-1.28,0,.91,.7,4.04,.042,brass)
  b(-.949,0,.112,.05,3.94,.084,dark)
  shade(x-s*1.12,y,z+.047,1.84,5.42,1,0)
  for(let j=-2;j<=2;j++){
    b(-.941,j*.76,.533,.061,.711,.622,trim)
    b(-.905,j*.76,.533,.014,.64,.55,color)
    b(-.874,j*.76,.745,.061,.173,.043,brass)
  }
  b(-1.582,0,1.862,.06,4.92,1.91,0xe7bb81)
  for(let j=-1;j<=1;j++){
    const v=j*1.456
    for(const h of [1.49,2.084]){
      b(-1.424,v,h,.334,1.41,.072,oak)
      b(-1.247,v,h,.034,1.41,.037,brass)
      for(const t of sides)b(-1.481,v+t*.546,h-.081,.101,.062,.19,dark)
      for(let i=-2;i<=2;i++){
        const a=v+i*.25+.013*Math.sin(i*11+j)
        if(baker&&j===0&&h>2){
          // A row of sealed jars above the loaves.
          const size=i%2?.32:.268
          c(-1.39,a,h+.037+size/2,.19,size,i%2?0xb44820:0xe59423)
          c(-1.39,a,h+.036+size,.197,.053,brass)
          c(-1.39,a,h+.166,.194,.098,white)
        }else if(baker){
          const size=.162+.038*Math.cos(i*3+j)
          oval(x-s*1.396,y+a,z+h+.034+size/2,.242,.215,size,i%2?0xdc883a:0xefab58)
          for(const k of [-1,0,1])oval(x-s*1.29,y+a+k*.042,z+h+.047+size*.69,
            .022,.017,.071,0xffdb95,0,.45,s*.48)
        }else{
          const paint=[0x537e65,0x2a5364,0xa45533,0xa46a3c,0x457860][i+2]
          c(-1.403,a,h+.166,.14,.262,paint)
          c(-1.403,a,h+.162,.146,.103,white)
          c(-1.403,a,h+.356,.066,.126,paint)
          c(-1.403,a,h+.418,.078,.053,brass)
        }
      }
    }
  }
  if(baker){
    for(let j=-1;j<=1;j++){
      b(-1.231,1.28*j,1.048,.512,1.125,.052,oak)
      if(!j){
        for(let i=0;i<7;i++){
          const v=(i%4-1.5)*.249+(i>3?.129:0)
          oval(x-s*1.231,y+v,z+(i>3?1.304:1.166),.33,.238,.208,i%2?0xc97133:0xe3984e)
        }
        continue
      }
      for(let i=-2;i<=2;i++){
        const v=1.28*j+i*.202
        oval(x-s*1.241,y+v,z+1.15,.492,.176,.196,j<0?0xe89e4c:0xd47a30)
        for(let k=-1;k<=1;k++)oval(x-s*(1.241+k*.113),y+v,z+1.241,.04,.123,.02,0xffda98,.49)
      }
    }
  }else{
    b(-1.23,.18,1.114,.51,1.1,.16,steel)
    b(-1.35,.18,1.351,.245,1.04,.46,dark)
    b(-1.23,.18,1.559,.515,1.083,.18,clay)
    b(-.97,.18,1.588,.03,.83,.058,brass)
    for(let i=0;i<5;i++){
      const v=i*.183-.19
      c(-1.267,v,1.728,.125,.154,chalk)
      c(-1.267,v,1.806,.136,.02,brass)
      c(-1.267,v,1.817,.106,.011,dark)
      box(x-s*.949,y+v,z+1.594,.034,.076,.042,i===2?0xc12223:ink)
    }
    for(const t of sides){
      const v=.18+t*.253
      c(-1.121,v,1.461,.119,.14,steel)
      c(-1.121,v,1.263,.122,.15,chalk)
      c(-1.254,t*1.21,1.08,.421,.112,white)
      for(let i=0;i<6;i++)oval(x-s*1.254+.109*Math.cos(2.4*i),y+t*1.21+.122*Math.sin(2.4*i),z+1.19+i*.014,
        .153,.139,.145,0xffc422)
    }
  }
}

function ticketHall({box,tube,shade},r){
  const {x,y,z,color,trim}=r
  // Port equipment on both approaches. Leave the offset entrances clear.
  for(const s of sides){
    const u=x+1.81*s,v=y+3.135*s
    box(u,v-s*.08,z+1.461,3.44,.094,.118,oak)
    for(const t of sides){
      const a=u+t*.84
      box(a,v,z+1.86,.064,.12,.34,brass)
      for(let j=0;j<24;j++){
        const angle=j*Math.PI/12,dx=Math.sin(angle),dz=Math.cos(angle)
        tube(a+dx*.397,v+.093*s,z+1.388+dz*.397,.193,.193,.139,j%6<2?white:0xf35b21,0,0,-angle-half)
        box(a+dx*.534,v+.096*s,z+1.388+dz*.534,.16,.028,.027,0xe3b475,0,0,-angle)
      }
      for(let j=0;j<4;j++){
        const angle=j*half+.127
        box(a+.455*Math.sin(angle),v+.092*s,z+1.388+.455*Math.cos(angle),.056,.054,.215,white,0,0,-angle)
      }
    }
  }
  box(x+1.84,y+2.22,z+.495,3.07,.74,.99,color)
  box(x+1.84,y+2.22,z+1.028,3.15,.8,.115,oak)
  box(x+1.84,y+1.835,z+.806,3.08,.04,.064,brass)
  box(x+1.84,y+2.568,z+1.942,3.38,.107,1.48,ink)
  for(const s of sides){
    const u=x+1.84+s*1.14
    tube(u,y+2.109,z+1.182,.282,.282,.053,brass)
    tube(u,y+2.109,z+1.114,.318,.318,.071,dark)
    tube(u,y+2.109,z+1.243,.058,.058,.093,brass)
    for(const h of [.258,.843])box(x-1.98+1.18*s,y-2.28,z+h,.085,.532,.528,ink)
  }
  shade(x-1.98,y-2.31,z+.049,4.27,1.87,1,0)
  for(let j=0;j<4;j++){
    box(x-1.98,y-2.076-j*.15,z+.497,2.95,.135,.068,j%2?oak:clay)
    box(x-1.98,y-2.52,z+.68+j*.136,2.95,.06,.124,j%2?color:trim)
  }
  for(const [w,d,c] of [[.914,2.483,ink],[.82,2.423,white]])
    tube(x-1.98,y-d,z+2,w,w,.09,c,0,half)
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    box(x-1.98+Math.sin(a)*.335,y-2.358,z+2+Math.cos(a)*.335,.032,.028,.08,color,0,0,-a)
  }
  box(x-1.94,y-2.344,z+2.116,.042,.038,.27,ink,0,0,-.38)
  box(x-2.106,y-2.342,z+1.94,.314,.04,.031,ink,0,0,.438)
}

// The slats, broken edges and rubble use the ordinary dynamic batches.
// Keep the silhouette at all distances, including through a scope.
export function bays(p,m,camera,culling,visible,time){
  for(const b of m.field.panels){
    const {x,y,z,gone,open}=b
    if(!visible({x,y,z:b.raised?3.78:0},3.4))continue
    const near=Math.hypot(x-camera.position.x,y+camera.position.z)<2400/camera.fov
    if(b.kind==='barricade'){timber(p,b,time,near);continue}
    const {color,trim}=rooms.find(r=>r.id===b.room)
    if(!gone){
      p.box(x,y,z+.456,.4,opening,.912,white)
      p.box(x,y,z+.17,.44,opening,.34,color)
      p.box(x,y,z+.38,.446,opening,.038,trim)
      p.box(x,y,z+.914,.59,opening+.05,.092,plaster)
      if(near&&b.hits>1)for(const s of sides){
        // Branching cracks and exposed brick follow the remaining sill.
        for(let j=0;j<Math.min(11,b.hits);j++){
          const t=j%2?1:-1,v=j%3===0?.07:-.076
          p.box(x+s*.213,y+t*j*.065,z+.795-j*.047,.019,.188,.022,0x623c32,0,t*(.483+v*j))
          if(j>=5)p.box(x+s*.219,y+t*j*.074,z+.725-j*.045,.034,.11,.072,clay,0,.33*t)
        }
      }
    }
    if(!gone&&!open){
      p.box(x,y,z+1.81,.3,opening,1.706,dark)
      for(const s of sides){
        p.box(x+s*.165,y,z+1.81,.05,opening,1.71,color)
        if(!near)continue
        for(let j=-2;j<2;j++){
          const v=y+(j+.5)*.607
          p.box(x+s*.193,v,z+1.81,.036,.501,1.503,ink)
          for(let i=0;i<11;i++)p.box(x+s*.221,v,z+1.159+i*.132,.056,.493,.112,i%4?color:trim,0,0,.25*s)
        }
        for(const t of sides)for(const h of [1.17,2.44]){
          p.box(x+s*.264,y+t*1.113,z+h,.052,.263,.058,dark)
          p.box(x+s*.299,y+t*1.194,z+h,.033,.044,.084,brass)
        }
        p.box(x+s*.269,y,z+1.77,.06,.36,.085,brass)
        for(let j=0;j<b.hits;j++)p.box(x+s*.25,y+.46*Math.cos(j*4),z+1.711+.21*Math.sin(j*4),
          .019,.435,.056,ink,0,j*1.01)
      }
      continue
    }
    if(!near)continue
    const start=b.openedAt??b.brokenAt
    const age=time>0?time-(b.brokenAt??start):Infinity
    if(age>=0&&age<.75){
      const u=age/.75
      for(const s of sides)p.puff(x+s*u*.65,y,z+.75+.43*u,.35+2.8*u,.73*(1-u),.45+2.3*u,0xcfb899)
    }
    // The threshold remains passable. Short splinters and uneven masonry
    // cling to the edges instead of leaving a clean rectangular cutout.
    for(const t of sides){
      for(let j=0;j<4;j++){
        const d=.085+.18*Math.cos(j*4+t)**2
        p.box(x,y+t*(1.24-d/2),z+1.113+j*.446,.193,d,.081,j%2?oak:color,0,.37*t*Math.sin(j+2))
        if(gone)p.box(x,y+t*(1.24-d*.27),z+.131+j*.22,.368,d*.8,.211,j%2?plaster:clay,0,t*.16)
      }
      p.box(x,y+t*1.203,z+1.845,.202,.073,1.612,dark)
      fragment(p,b,time,start,t*.51,-.34*t,1.65+.42*t,.138,1.41,.081,color,.31*t)
      p.shade(x+t*.5,y,z+.054,1.54,2.9,1,0)
    }
    for(let j=0;j<(gone?25:11);j++){
      const a=j*2.4,d=.4+.54*Math.cos(j*21)**2,k=j%5
      const slat=j<11
      fragment(p,b,time,slat?start:b.brokenAt,Math.sin(a)*d,Math.cos(a)*1.18,
        (slat?1.33:.18)+.147*k,.06+k*.043,.109+k*.048,.062+k*.021,
        slat?(j%2?color:oak):[plaster,0x998477,white,0xe7ab7d,clay][k],a,.31*Math.sin(j),.25)
    }
  }
}
