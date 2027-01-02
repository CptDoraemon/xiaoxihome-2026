import {sunsetSea} from './sunset-sea.js'
import {occlusion} from './visibility.js'
import {cachedBackdrop} from './tactical-map.js'
import {surfaceAtlas} from './surface-atlas.js'
import {paintFort,dressFort} from './starfall-masonry.js'
import {cutters,verge} from './starfall-land.js'
import {shore} from './starfall-shore.js'
import {courtyard} from './starfall-court.js'
import {gunTube,shellTrace,smokeScreen} from './field-artillery.js'
import {impactMesh,ejecta} from './impact-field.js'
import {banks,grove,standards} from './starfall-siege.js'
import {gallery,breach} from './starfall-gallery.js'
import {stores,ravelinFaces} from './starfall-approach.js'
import {works,siegeView} from './starfall-works.js'
import {poles,standard,signals,insignia} from './starfall-signals.js'
import {planScale as scale,trace,inner,fascia,bastions,circuit,merlons,crest,outworks,ravelin,coast,widthAt,offset,fortMesh,crossings} from './starfall-fort.js'

const stone=0xbcb6a5,cream=0xf5e7cd,grass=0x819552,wood=0x745036,dark=0x413733,iron=0x334543,
  tile=0x736c5e,teal=0x539689,shadow=0x65554a,amber=0xffc15a
const chips=[0xc4bfac,0xafa797,0xddd4bf,0xbab29f]
// Map the authored plan into world metres. Keep headroom and cover height
// independent of the plan scale. Reproject the long axis of pitched beams.
function drawing(g,X){
  const pen={}
  for(const key of ['region','detail','boxGroup','structure'])
    Object.defineProperty(pen,key,{get:()=>g[key],set:value=>{g[key]=value}})
  for(const key of ['box','tube','cone','oval','glow','streak','puff','shade','rock','tuft','fabric']){
    pen[key]=(x,y,z,w,d,h,c,yaw=0,pitch=0,roll=0)=>{
      if(roll){
        if(w>h){
          w*=Math.hypot(scale*Math.cos(roll),Math.sin(roll))/scale
          roll=Math.atan2(Math.sin(roll),scale*Math.cos(roll))
        }else{
          h*=Math.hypot(scale*Math.sin(roll),Math.cos(roll))
          roll=Math.atan2(scale*Math.sin(roll),Math.cos(roll))
        }
      }
      if(pitch){
        if(d>h){
          d*=Math.hypot(scale*Math.cos(pitch),Math.sin(pitch))/scale
          pitch=Math.atan2(Math.sin(pitch),scale*Math.cos(pitch))
        }else{
          h*=Math.hypot(scale*Math.sin(pitch),Math.cos(pitch))
          pitch=Math.atan2(scale*Math.sin(pitch),Math.cos(pitch))
        }
      }
      g[key](X+(x-X)*scale,y*scale,z,w*scale,d*scale,h,c,yaw,pitch,roll)
    }
  }
  return pen
}
export function terrain(X,physical,floor){
  const boxes=physical.filter(b=>b.kind!=='walkway').map(b=>({...b,x:X+(b.x-X)/scale,y:b.y/scale,w:b.w/scale,d:b.d/scale}))
  let last,pen
  const plug=boxes.find(b=>b.kind==='plug')
  function build(parts){
    const g=drawing(parts,X)
    const box=(x,...args)=>g.box(X+x,...args),oval=(x,...args)=>g.oval(X+x,...args)
    works(g,X,boxes,floor)
    poles(g,X)
    stores(g,X)
    ravelinFaces(g,X)
    courtyard(g,X,boxes)
    shore(g,X)
    cutters(g,X)
    verge(g,X)
    let seed=187
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    // Split the ground at the two retaining walls of the mine gallery.
    // Merge consecutive level strips without changing steps, holes or the random stream.
    let run
    function flush(){
      if(!run)return
      const {start,end,width,z,tint}=run
      box(0,(start+end)/2,z-3,2*width,end-start+.001,6,tint)
      run=null
    }
    for(let y=-80;y<300;y++){
      const slope=y>=127&&y<145||y>=185&&y<203
      const tint=y<24?0x81984f:y<106?0x71874b:y<155?0x99927c:y>=172&&y<264?0x718d48:0xbcb7a4
      const z=y>255?4:floor(X,y+.5)
      const width=y<36?widthAt(y)+4:y<155?37:widthAt(y)+2
      if(y>=101&&y<155){
        box((22-width)/2,y+.5,z-3,width+22,1.001,6,tint)
        box(32.5,y+.5,z-3,9,1.001,6,tint)
        for(const f of [.25,.75])box(25,y+f,floor(X+25,y+f)-.24,6,.501,.48,y<127?0x664738:0x998574)
      }else if(y>=68&&y<72){
        for(const s of [-1,1]){
          box(s*(width+4)/2,y+.5,1,width-4,1.001,6,tint)
          for(let j=0;j<8;j++){
            const x=s*(j*.5+.25)
            box(x,y+.5,floor(X+x,y+.5)-1,.501,1.001,2,0x736451)
          }
        }
      }else{
        if(run?.end!==y||width!==run.width||z!==run.z||tint!==run.tint){
          flush()
          run={start:y,width,z,tint}
        }
        run.end=y+1
      }
      if(slope)for(const s of [-1,1])box(s*12,y+.18,z-.065,10,.14,.09,cream)
      if(y<36&&!(y%3)){
        g.region='shore'
        g.rock(X-width,y,1.1,8+random()*6,7,5,0x746f69,y*.67)
        g.rock(X-width-5,y,.08,4,8,.4,0xe5e2c9,y*.72)
        g.region=null
      }
      if(y%2===0&&y<101)for(let j=0;j<6;j++){
        const x=random()*72-36
        if(y>=54&&y<68&&Math.abs(x)<12)continue
        // Short shore grasses cluster in sheltered ground. Leave wheel ruts,
        // the drawbridge ditch and the stone passages clear.
        const track=y<38?0:Math.min(17.3,(y-38)*.83)
        if(y>=68&&y<=72&&Math.abs(x)<5||y<82&&Math.abs(Math.abs(x)-track)<3.25)continue
        g.detail=77
        g.region=Math.min(1,Math.floor(y/50))
        const r=random(),v=y+random(),a=r*6.28
        g.rock(X+x,v,z-.018,1.3+random()*3.1,.7+random()*1.4,.093,
          y<24?r<.5?0x768b43:0x8c994f:r<.5?0x798849:0x687e42,a)
        for(let i=0;i<3+5*r;i++){
          const u=x+1.24*Math.sin(i*2.4+a),b=v+.69*Math.cos(i*2.4+a)
          g.tuft(X+u,b,z-.013,.69+random()*.64,.83,.16+random()*.34,
            [0x899d42,0xa4a756,0x748f3c,0xc3af61][i%4],a+i)
        }
        g.detail=0
        g.region=null
      }
    }
    flush()
    // Dress the exact inner edge of the roof. The north and side
    // stair openings interrupt the fascia at the same points as the deck.
    for(const [x,lo,u,hi] of fascia){
      const yaw=Math.atan2(lo-hi,u-x),length=Math.hypot(u-x,hi-lo)
      const cx=(x+u)/2,cy=(lo+hi)/2
      box(cx,cy,crest-.63,length+.16,1.35,1.35,stone,yaw)
      box(cx,cy,crest+.12,length+.24,1.53,.28,cream,yaw)
      box(cx,cy,crest-1.33,length+.12,1.54,.18,shadow,yaw)
      // Recessed cornice with paired brackets that meet the slab.
      const n=Math.ceil(length/3.8)
      g.boxGroup=lo<200?3:5;g.detail=85
      for(let j=0;j<n;j++){
        const t=(j+.5)/n
        const px=x+t*(u-x),py=lo+t*(hi-lo)
        box(px,py,crest-1.6,1.38,1.24,.41,chips[j%4],yaw)
        box(px,py,crest-1.94,.92,1.02,.32,stone,yaw)
      }
      g.boxGroup=0;g.detail=0
    }
    for(const [i,b] of bastions.entries()){
      const [x,y]=trace[b.i],a=Math.atan2(x,y-210)
      const [u,v]=b.gun
      g.boxGroup=i===2?42:i<2?40:43
      g.tube(X+u,v,16.62,9,9,.6,shadow)
      g.tube(X+u,v,17.4,6,6,1.6,iron)
      const sin=Math.sin(a),cos=Math.cos(a)
      const local=(r,d,z,w,l,h,c)=>box(u+cos*r+sin*d,v-sin*r+cos*d,z,w,l,h,c,a)
      g.tube(X+u,v,18.17,5.8,5.8,.17,0x59716a)
      g.shade(X+u,v,crest+.1,12.8,12.8,1,0)
      for(const [h,r,c] of [[16.95,6.52,iron],[17.11,6.26,0xb98b48],[17.94,6.17,0x647672]])
        g.tube(X+u,v,h,r,r,.11,c)
      for(let j=0;j<12;j++){
        const t=j*Math.PI/6
        box(u+3*Math.sin(t),v+3*Math.cos(t),17.61,.13,.15,.58,0x23302e,t)
      }
      local(0,0,18.54,3.3,4.6,.84,0x435954)
      local(0,-1.4,19.14,2.7,1.4,.5,0x536654)
      for(const sign of [-1,1]){
        local(sign*1.15,1.22,19.14,.46,2,1.35,0x2c4240)
        g.tube(X+u+sign*1.45*cos,v-sign*1.45*sin,19.36,.65,.65,.18,0x8a8965,a,0,Math.PI/2)
      }
      if(i!==2)for(const [d,r,len,c] of [[3,.55,8,iron],[2,.72,3.3,0x56655b],[6.58,.73,.92,0x293331],[7.06,.45,.02,0x161e21]]){
        g.tube(X+u+d*sin*.96,v+d*cos*.96,19.25+d*.277,r,r,len,c,a,-1.29)
      }
      if(i!==2)for(const d of [1.37,3.81,6.02])
        g.tube(X+u+d*sin*.96,v+d*cos*.96,19.25+d*.277,.8,.8,.17,0xbd965e,a,-1.29)
      local(0,-2.07,18.85,2.52,.26,.12,0xb29054)
      local(0,-2.07,19.21,2.52,.26,.12,0xb29054)
      // Distinct signal pennants and brass tie-downs identify the five tips.
      const mastX=u-3.75*cos,mastY=v+3.75*sin
      g.tube(X+mastX,mastY,19.66,.13,.13,6.6,iron)
      oval(mastX,mastY,23.04,.31,.31,.31,amber)
      g.structure={id:standards[i],stage:0}
      const paint=standard(g,i,X+mastX,mastY)
      g.structure={id:standards[i],stage:1}
      for(let j=0;j<5;j++)box(mastX-.23-j*.39,mastY,21.51-j*.14,.42,.09,j%2?.45:1.12,paint,.07*j,0,.38)
      g.structure=null
      g.detail=56;g.boxGroup='bolts'
      for(let j=0;j<16;j++){
        const theta=j*Math.PI/8
        box(u+3.85*Math.cos(theta),v+3.85*Math.sin(theta),16.978,.16,.16,.13,0xab8b56,-theta)
      }
      g.detail=0;g.boxGroup=0
    }
    for(const b of bastions){
      const {origin:[x,y],axis:[dx,dy],base}=b
      for(const sign of [-1,1]){
        const u=x+dy*sign*5,v=y+dx*sign*5
        g.tube(X+u,v,base+2,.18,.18,4,iron)
        box(u,v,base+3.25,dx?.18:1,dy?.18:1,1.5,tile)
        for(const side of [-1,1])box(u+dy*side*.19,v+dx*side*.19,base+3.3,
          dx?.2:.52,dy?.2:.52,.15,cream,0,dx?side*.72:0,dy?-side*.72:0)
      }
    }
    for(const [i,{x,y,yaw,lamp}] of merlons.entries()){
      if(y===131&&Math.abs(x)<4)continue
      g.boxGroup=20+Math.floor(i/32)
      box(x,y,crest+.59,2.7,1.46,1.18,chips[i%4],yaw)
      box(x,y,crest+1.26,2.96,1.64,.24,cream,yaw)
      g.detail=62;g.boxGroup=y<190?'southLip':'northLip'
      box(x,y,crest+.52,2.72,1.49,.045,0x787469,yaw)
      box(x,y,crest+.13,2.82,1.56,.26,0x958976,yaw)
      g.shade(X+x+.4*Math.sin(yaw),y+.4*Math.cos(yaw),crest+.075,4.23,3.62,1,0,yaw)
      if(lamp){
        g.tube(X+x,y,crest+1.7,.52,.52,.68,iron)
        g.streak(X+x,y,crest+1.82,.44,.44,.47,0xffbf56,yaw)
        g.cone(X+x,y,crest+2.18,.82,.82,.31,teal)
        g.glow(X+x,y,crest+1.82,1.04,1.04,.94,0xff8d2c)
      }
      g.detail=0
    }
    g.boxGroup=0
    g.region='ridge'
    for(let i=0;i<42;i++){
      const x=278+random()*76,y=random()*425-90
      g.rock(X+x,y,1,54+random()*56,69,random()*28+8,i%3?0x687945:0x829151,i)
    }
    g.region=null
    function tree(x,y,z){
      const site=grove.find(q=>q.x===x&&q.y===y)
      if(site)g.structure={id:site.id,stage:0}
      // Simplified facets for the distant grove. Keep the fuller rounded
      // canopy on trees players can see from the ground.
      const crown=g.region==='ridge'?g.rock:g.oval
      if(g.region==='ridge')box(x,y,z+1.65,.61,.6,3.3,wood)
      else g.tube(X+x,y,z+1.65,.72,.7,3.3,wood)
      crown(X+x,y,z+3.82,5.6,5.5,3.9,0x68783a)
      g.detail=96
      for(let j=0;j<5;j++)g.rock(X+x+Math.sin(j*2)*1.6,y+Math.cos(j*2)*1.4,z+3.4+random()*1.3,3.6,3.5,3.3,j%2?0x627038:0x788241)
      if(z===4){
        for(let i=0;i<9;i++){
          const angle=2.4*i
          g.rock(X+x+Math.cos(angle)*2.13,y+Math.sin(angle)*2.13,z+3.45+.38*(i%4),
            2.04,1.83,1.92,[0x7a9145,0x536e37,0x8d9944][i%3])
        }
      }
      if(site){
        g.structure={id:site.id,stage:1}
        g.detail=0
        box(x,y,z+.72,.65,.63,1.44,0x473529)
        box(x+.13,y,z+1.47,.41,.45,.35,0xd7a565,.27,0,.38)
        g.detail=78
        for(let j=0;j<5;j++)box(x+.18*j,y+.49*j,z+.21,.39,1.8,.22,wood,j*.48,0,-.16)
        g.structure=null
      }
      g.detail=0
    }
    g.region='ridge';g.boxGroup='ridge'
    for(let y=-58;y<316;y+=8)for(let i=0;i<3;i++)tree(193+random()*62,y+random()*8,3.5)
    g.region=null;g.boxGroup=0
    for(const s of [-1,1]){
      g.region='glacis'
      for(let y=-44;y<76;y+=16)tree((widthAt(y)+5)*s,y,3.5)
      g.region=null
      for(const y of [52,72,94,116,204,227,280,307])if(s>0||y>=94&&y<=280)tree(s*(y>175?153:109),y,3.6)
      for(let y=158;y<275;y+=2)if(Math.abs(y-162)>6&&Math.abs(y-209)>6)box(s*(widthAt(y)+1.1),y,9.42,2,2,12.64,stone)
      for(const y of [216,240,258])box(s*20.24,y,8.82,.22,2.04,.1,0xb28a54)
      box(s*5.45,122.69,14.71,2.33,.21,.13,iron)
      for(let j=0;j<11;j++){
        const a=Math.PI*(j+.5)/11
        box(s*12.5+5.1*Math.cos(a),125.86,11.7+4.8*Math.sin(a),1.43,.45,.89,j%2?cream:stone,0,0,a-Math.PI/2)
      }
    }
    for(const b of boxes){
      const {y,z,w,d,h,kind,top}=b,x=b.x-X
      if(!b.breakable&&['crate','bags','revetment','house'].includes(kind)&&
        (y<125||y>145&&y<184||y>204))g.shade(b.x,y,z+.047,w*1.48,d*1.7,1,0)
      g.boxGroup=Math.floor(y/65)+2
      if(b.breakable||['plug','rail','emplacement','walkway','merlon'].includes(kind))continue
      if(kind==='crate'||kind==='revetment'){
        box(x,y,z+h/2,w,d,h,kind==='crate'?wood:0x76634a)
        for(const s of [-1,1]){
          box(x,y,z+h/2+s*(h/2-.14),w+.08,d+.08,.24,0x9e8158)
          for(let i=.3;i<w;i+=2.6)box(x-w/2+i,y+s*d/2,z+h/2,.18,.17,h,iron)
        }
        if(kind==='revetment')box(x,y,z+h+.05,w+.25,d+.15,.15,grass)
        continue
      }
      if(kind==='bags'&&y<100){
        // Horizontal rolls of coarse linen. Back the pinched ends with a
        // solid earthen core so no false sightline opens between bags.
        box(x,y,z+h*.46,w-.26,d-.39,h*.88,0x726846)
        // Keep only the core beyond the curtain. A scoped view increases
        // the shared draw distance automatically.
        g.region='bank';g.detail=108
        for(let j=0;j<4;j++)for(let i=0;i<w;i++){
          const a=Math.sin(i*11+j*7+y)
          const u=x+i-(w-1)/2+(j%2-.5)*.37
          g.fabric(X+u,y,z+h*(j+.5)/4,1.18,h*.31/scale,d-.03+a*.11,
            (i+j)%2?0xb1a27a:0xc0b384,a*.08,(i+j)%2?Math.PI/2:-Math.PI/2)
        }
        g.region=null;g.detail=0
        continue
      }
      if(kind==='bags'){
        for(let j=0;j<4;j++)for(let i=0;i<w;i++){
          const u=x+i-(w-1)/2+(j%2-.5)*.32
          const a=Math.sin(i*11+j*7+y)
          box(u,y,z+.16+j*.31,.97,d-.09,.296,(i+j)%2?0x9e946a:0xaca17a,a*.04,0,a*.033)
        }
        continue
      }
      if(kind==='fountain')continue
      box(x,y,z+h/2,w,d,h,kind==='vault'?0x766457:kind==='rock'?0x614b40:stone)
      if(kind==='house'){
        box(x,y,z+.38,w+.28,d+.29,.76,0x8d8371)
        box(x,y,top-.57,w+.34,d+.34,.24,cream)
        box(x,y,top-.26,w+.45,d+.45,.12,shadow)
        for(const s of [-1,1]){
          box(x+s*w*.25,y,top+.2,w*.5,d+.3,.4,0xb9b6ac)
          box(x+s*w*.5,y,top+.47,.5,d+.5,.45,cream)
          for(let i=2;i<d;i+=4)for(const level of [2,6]){
            box(x+s*w*.5,y-d/2+i,z+level,.12,1.6,2.4,iron)
            box(x+s*w*.5,y-d/2+i,z+level-1.2,.4,1.9,.2,cream)
          }
          for(let i=2;i<w;i+=4)box(x-w/2+i,y+s*d/2,z+4,1.8,.15,4,iron)
        }
      }
      if(kind==='column')for(const offset of [.28,h-.28])box(x,y,z+offset,1.6,1.6,.55,cream)
      if(['gate','rampart','ravelin'].includes(kind)){
        box(x,y,top-.5,w+.13,d+.13,.35,cream)
        box(x,y,top+.19,w+.05,d+.05,.4,y>99?0xb6ad98:grass)
        box(x,y,z+.5,w+.06,d+.06,1,shadow)
        g.detail=85
        for(let j=1;j<h-1;j++){
          const c=chips[Math.floor(random()*4)]
          for(const s of [-1,1]){
            box(x,y+s*d/2,z+j,w,.04,.045,0xa4856a)
            box(x+s*w/2,y,z+j,.04,d,.045,0xa4856a)
            box(x+(random()-.5)*(w-1.6),y+s*d/2,z+j+.49,1.5,.045,.92,c)
            box(x+s*w/2,y+(random()-.5)*(d-1.6),z+j+.49,.045,1.5,.92,c)
          }
        }
        g.detail=0
      }
    }
    g.boxGroup=0
    for(const s of [-1,1]){
      g.detail=80;g.region=1
      for(let i=0;i<96;i++){
        const x=s*(6+random()*16),y=34+random()*32
        if(Math.abs(x)>11||y<54)g.rock(X+x,y,4.02,.19+random()*.58,.3+random()*.55,.1+random()*.26,chips[i%4],i)
      }
      g.detail=0;g.region=null
      for(const y of [221,248]){
        tree(s*16,y,4)
        g.tube(X+s*16,y,4.3,3.1,3.1,.64,stone)
      }
    }
    // The southern earthworks carry a light stone edging and flank the
    // fork in the road. The bank follows the actual stepped ramp collision.
    for(const s of [-1,1]){
      const a=-s*Math.atan2(7,21)
      box(s*39.7,58,6.8,2.2,22,5.6,0x89816f,a)
      box(s*39.7,58,9.72,2.42,22.1,.33,cream,a)
      for(let i=0;i<11;i++)box(s*(43-i*.66),48.5+i*1.94,10.14,2,1.3,.61,stone,a)
      // Low turf ribs along the approach tie the glacis to the ditch.
      for(let i=0;i<4;i++){
        box(s*(47+i*2.4),80,4.1-i*.09,2.6,37,1.16-i*.17,0x819357,s*.24)
        box(s*(57+i*2.4),26,4.1-i*.09,2.6,72,1.16-i*.17,0x819357,-s*.39)
      }
    }
    // Only the timber coping can splinter. The earth core remains cover.
    g.detail=91;g.boxGroup='coping'
    for(const {x,y,id} of banks){
      g.structure={id,stage:0}
      for(const s of [-1,1])box(x,y+s*.85,6.75,15,.28,.18,wood)
      g.structure={id,stage:1}
      for(const s of [-1,1]){
        box(x+s*5.3,y,6.72,4.3,1.92,.12,0x43352e)
        for(let j=0;j<4;j++)box(x+s*(1.45+j*.64),y+s*.57,6.79,.28,1.42,.16,0x594335,j*.24,0,.13)
      }
    }
    g.structure=null;g.detail=0;g.boxGroup=0
    gallery(g,X,floor)
  }
  function draw(parts,m,camera,culling,visible,time){
    if(last!==parts){last=parts;pen=drawing(parts,X)}
    const g=pen
    siegeView(g,X,m,visible,time)
    signals(g,X,m,culling,time)
    ejecta(parts,m,camera?.position,visible,!time)
    // Only cameras close to the tunnel need its movable seal.
    if(!camera||Math.abs(camera.position.x-X-(plug.x-X)*scale)<15&&Math.abs(camera.position.z+plug.y*scale)<42)
      breach(g,plug,m)
    const p=m.flags.find(q=>q.owner!==0)

    const salvo=m.field?.barrage?.salvo??m.salvo
    for(const [team,gun] of m.flags[0].guns.entries()){
      if(culling&&!culling.visible(gun.x,gun.y,gun.z,10))continue
      gunTube(parts,gun,salvo?.team===team?salvo:null,m.t,!time)
    }
    if(salvo&&p)for(const q of salvo.targets){
      shellTrace(parts,q,p.guns[salvo.team],m.t)
      const friendly=salvo.team===m.team
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8,x=q.x+5*Math.sin(a),y=q.y+5*Math.cos(a)
        parts.streak(x,y,(q.span?crest:m.field.floor(x,y))+.12,friendly?1:1.87,.19,.18,friendly?0x63e5ff:0xff6026,a)
      }
    }
  }
  function setup(T,scene,ambient,sun,reduced,{sea,day}){
    const details=surfaceAtlas(T,scene,X,paintFort,panel=>dressFort(panel,X,boxes),{day,sea,scale})
    const fort=fortMesh(T)
    fort.scale.set(scale,1,scale)
    fort.position.x=X
    fort.layers.enable(1)
    scene.add(fort)
    const impacts=impactMesh(T,scene,details.surface('scar'))
    const weather=[0,.14,.44,.83,.9]
    const fog=[0xccebf4,0xe8cfb4,0xccaca3,0x9388a7,0x92849b].map(c=>new T.Color(c))
    const base=sun.intensity,sky=ambient.intensity
    return {update(camera,frustum,m){
      details.update(m)
      impacts.update(m)
      const stage=m.flags.filter(p=>p.owner===0).length
      const prev=Math.max(0,stage-1),age=m.t-m.flags[prev]?.securedAt
      const blend=Number.isFinite(age)?Math.min(1,Math.max(0,age/8)):1
      const phase=prev+(stage-prev)*blend
      sea.climate.w=weather[prev]+(weather[stage]-weather[prev])*blend
      sun.intensity=base*(1-.12*phase)
      ambient.intensity=sky*(1-.055*phase)
      scene.fog.density=.00105+.00029*phase
      scene.fog.color.copy(fog[prev]).lerp(fog[stage],blend)
    },dispose(){details.dispose();impacts.dispose();scene.remove(fort);fort.geometry.dispose();fort.material.dispose()}}
  }
  const blockers=new Set(['house','gate','pier','tower','rampart','vault','ravelin','arch'])
  const visibility=(T,scene)=>occlusion(T,scene,physical,b=>blockers.has(b.kind)?[b.z,b.top]:null)
  return {setup,visibility,preflight:true,batches:{tuft:1},infantryPixels:{Performance:40,Balanced:26},
    finish:{shadowRates:{Performance:15,Balanced:20},shadowSizes:{Performance:896,Balanced:1280}},
    grass:true,smokeScreen,customGround:true,customFlags:true,skyFragment:sunsetSea(285,9,{dusk:true}),sun:[-590,335,-145],build,draw}
}
const baseMap=cachedBackdrop(fortPlan,m=>{
  let key=m.rush.index*2+Number(!!m.field.passage.plug.gone)
  for(const panel of m.field.panels)key=key*2+Number(!!panel.gone)
  return key
})
export function backdrop(c,m,selected,route,w,h,view){
  baseMap(c,m,selected,route,w,h,view)
  m.field.guide?.paint(c,view)
  const s=m.field.barrage.salvo
  if(!s)return
  c.save()
  c.strokeStyle=s.team===m.team?'#86eeff':'#ff714f';c.lineWidth=view.k
  for(const q of s.targets){
    c.beginPath();c.arc(view.x(q.x),view.y(q.y),5*view.k,0,Math.PI*2);c.stroke()
  }
  c.restore()
}
export function fortPlan(c,m,selected,route,w,h,{x,y,k,mini,recap}){
  const X=m.field.view.x
  c.fillStyle='#183d4a';c.fillRect(0,0,w,h)
  k*=scale
  c.save();c.translate(x(X),y(0));c.scale(k,-k)
  function polygon(points,fill,stroke,width=1){
    c.beginPath()
    for(const [u,v] of points)c.lineTo(u,v)
    c.closePath()
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  polygon(offset(coast,-10),'#235564')
  polygon(coast,'#4a5849','#819687',2)
  // Dark dry ditch, covered way, dressed-stone escarp and grassed parapet.
  polygon(offset(trace,19),'#788361','#adb391',1.5)
  polygon(offset(trace,14),'#293c37','#b5ad87',1.4)
  polygon(trace,'#bcb9a9','#eee1c8',3)
  polygon(inner,'#668347','#f2ebd8',1)
  for(const {i,gun} of bastions){
    const face=trace.slice(i-2,i+3)
    polygon(face,'#bcb9a9')
    polygon(offset(face,-9),'#a6a391','#eee1c8',1)
    const [u,v]=gun
    c.fillStyle='#313937';c.beginPath()
    c.arc(u,v,4,0,Math.PI*2);c.fill()
  }
  for(const path of [...outworks,ravelin]){
    polygon(offset(path,3),'#293c37')
    polygon(path,'#92985d','#e4c995',2)
  }
  const p=m.flags[m.rush.index]
  function zone(lo,hi,fill,stroke){
    const ys=[lo,...[-18,22,155,194,248].filter(y=>y>lo&&y<hi),hi]
    polygon([...ys.map(y=>[widthAt(y),y]),...ys.reverse().map(y=>[-widthAt(y),y])],fill,stroke,1.2/k)
  }
  zone(-52,264,'#b6b49335')
  c.setLineDash([4/k,3/k])
  zone(m.flags[0].min/scale,p.max/scale,'#c4d99444','#fae5a0')
  c.setLineDash([])
  for(const region of m.field.upper.regions){
    const active=region.stage===p.i||p.i>=2&&region.points.length===5
    polygon(region.points.map(([u,v])=>[u/scale,v/scale]),active?'#d6c38071':'#20292322',active?'#ffe09d':'#bfb37c',active?1.3/k:.55/k)
  }
  // A continuous gold path indicates the upper level; the tunnel stays dashed.
  polygon(circuit,null,p.i>=2?'#ffda78':'#b9ae86',p.i>=2?2.25/k:1/k)
  for(const b of m.field.spans){
    const route=crossings[b.index]
    const open=p.i>=2
    polygon(route.platform,open?'#a59064':'#635f49',open?'#ffda78':'#938c76',1/k)
    for(const path of route.aprons)polygon(path,open?'#e5b070':'#938c76')
    c.fillStyle=b.gone?'#f4714b':open?'#ffe595':'#938c76'
    if(b.gone){
      c.save();c.translate((b.x-X)/scale,b.y/scale);c.rotate(.7854)
      c.fillRect(-6,-1,12,2);c.fillRect(-1,-6,2,12);c.restore()
    }else c.fillRect((b.l-X)/scale,b.s/scale,b.w/scale,b.d/scale)
    if(open&&!mini&&!recap){
      c.save();c.translate((b.post.x-X)/scale,b.y/scale);c.scale(1/k,-1/k)
      c.fillStyle='#152c35';c.fillRect(-12,-8,24,16)
      c.font='bold 11px sans-serif';c.fillStyle='#ffe7b2';c.textAlign='center';c.fillText(b.id,0,4)
      c.restore()
    }
  }
  for(const b of m.field.boxes)if(!b.raised&&!b.gone&&b.kind!=='ravelin'){
    c.fillStyle=b.kind==='house'?'#ad7053':b.h>3?'#d1b88f':'#35332d'
    c.fillRect((b.l-X)/scale,b.s/scale,b.w/scale,b.d/scale)
  }
  for(const [i,b] of bastions.entries()){
    const [u,v]=b.origin,[dx,dy]=b.axis
    c.save();c.translate(u,v);c.rotate(Math.atan2(dy,dx))
    const active=b.stage===p.i
    for(let j=2;j<b.length;j+=4)polygon([[j,-3],[j+2,0],[j,3],[j-1,3],[j+1,0],[j-1,-3]],active?'#fff2ab':'#cfb682')
    c.restore()
    if(!recap)insignia(c,i,k,mini)
    if(p.i>=2&&!mini&&!recap&&k>=1.1){
      c.save();c.translate(...b.gun);c.scale(1/k,-1/k)
      c.translate(0,b.stage===2?-23:23)
      c.fillStyle='#142932e8';c.fillRect(-37,-10,74,18)
      c.fillStyle='#ffe6a3';c.textAlign='center';c.font='bold 10px sans-serif'
      c.fillText(b.name.toUpperCase(),0,3)
      c.restore()
    }
  }
  if(!mini){
    for(const q of m.flags)if(q!==p){
      c.save();c.translate(0,q.y/scale);c.scale(1/k,-1/k)
      c.fillStyle='#172c32';c.fillRect(-9,-9,18,18)
      c.fillStyle=q.owner===0?'#90d6c9':'#e8d7b5'
      c.textAlign='center';c.font='bold 11px sans-serif';c.fillText(q.id,0,4)
      c.restore()
    }
  }
  c.fillStyle='#ffce654f';c.fillRect(-p.w/2/scale,(p.y-p.d/2)/scale,p.w/scale,p.d/scale)
  for(const b of m.field.panels){
    const gate=b.kind==='portcullis'||b.kind==='breastwork'
    if(gate&&p.i===2||b.kind==='drawbridge'&&p.i===1){
      const open=gate?b.gone:!b.gone
      c.fillStyle=open?'#86eac3':'#fa845d'
      c.fillRect((b.l-X)/scale,b.y/scale-1.2,b.w/scale,2.4)
    }
  }
  if(p.i===2){
    c.strokeStyle='#ffb643';c.lineWidth=2
    c.setLineDash(m.field.passage.plug.gone?[]:[3,2])
    c.beginPath();c.moveTo(25,101);c.lineTo(25,155);c.stroke()
    c.setLineDash([])
    c.fillStyle='#ffc34c'
    c.fillRect(23,125,4,4)
    c.save();c.translate(25,128);c.scale(1/k,-1/k)
    c.font='bold 11px sans-serif';c.textAlign='center'
    c.fillText(m.field.passage.plug.gone?'OPEN':'SEALED',0,-9)
    c.restore()
  }
  c.restore()
}
