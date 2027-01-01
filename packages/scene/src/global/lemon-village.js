import {X} from './lemon-data.js'
import {blueDoors,pergolas,pillars,citrus} from './lemon-gardens.js'
import {basin} from './lemon-fountain.js'
import {storefronts} from './lemon-shops.js'
import {stairway} from './lemon-stone.js'
import {floor,parcels,north,south} from './lemon-layout.js'

const milk=0xfff6e8,chalk=0xf8e8da,trim=0xf6ead6,blue=0x155194,sky=0x4196be,shade=0x293656,
  indigo=0x1a4179,jade=0x327b79,wood=0x93593c,brass=0xf8b746,leaf=0x48754b,stone=0xb6a49a
const walls=[milk,milk,chalk,0xfff9ee,0xf4b797,0xffe9ca,0xf0ccc0,0xdce9f1,0xfff1ce]
const sides=[-1,1],half=Math.PI/2

function doorway(p,x,y,z,yaw,door,color,detail){
  const {box}=p,cs=Math.cos(yaw),sn=Math.sin(yaw),w=door?1.25:.86,h=door?2.31:1.27
  const pane=(u,v,k,a,d,b,c)=>box(x+u*cs+v*sn,y-u*sn+v*cs,z+k,a,d,b,c,yaw)
  pane(0,.018,h*.5,w+.25,.16,h+.21,trim)
  pane(0,.116,h*.5,w,.06,h,shade)
  pane(0,.158,h*.5,w-.12,.05,h-.15,color)
  if(!detail)return
  pane(0,.211,-.025,w+.35,.4,.12,milk)
  if(door){
    for(const s of sides){
      for(const k of [.49,1.31,1.95])pane(s*.27,.19,k,.4,.034,k>1.8?.34:.61,indigo)
      pane(s*.27,.215,1.94,.28,.018,.26,shade)
    }
    pane(.42,.246,1.08,.08,.075,.15,brass)
    pane(0,.26,2.48,1.7,.45,.1,chalk)
    if(Math.abs(x-X)<55){
      pane(-.88,.105,2.13,.11,.21,.36,shade)
      pane(-.88,.226,2.13,.171,.2,.215,0xffdb95)
      for(const k of [1.99,2.27])pane(-.88,.225,k,.22,.23,.055,indigo)
      for(const s of sides)pane(.55*s,.211,1.16,.046,.036,2.211,0x35669b)
      if(y>56||Math.abs(x-X+43)<8){
        pane(0,.213,1.146,.048,.029,2.204,0x3979a3)
        pane(0,.214,.843,.974,.034,.056,0x286395)
        pane(0,.214,1.66,.974,.034,.044,0x286395)
        for(const s of sides){
          pane(.27*s,.233,1.94,.019,.025,.255,brass)
          pane(.27*s,.233,1.94,.263,.025,.019,brass)
          for(const k of [1.031,1.565])pane(.27*s,.215,k,.389,.031,.033,0x35669b)
        }
        pane(.23,.237,1.294,.217,.081,.061,brass)
        pane(.23,.236,1.192,.057,.065,.193,brass)
        pane(0,.22,.162,1.06,.037,.081,0xc28844)
        pane(-.88,.229,2.314,.159,.14,.056,brass)
      }
    }
  }else{
    pane(0,.205,h*.5,.06,.04,h,trim)
    pane(0,.21,h*.57,w,.05,.062,trim)
    for(const s of sides){
      pane(s*.66,.105,h*.5,.35,.145,h+.08,color)
      for(let j=0;j<6;j++)pane(s*.66,.183,.132+j*.19,.288,.048,.126,indigo)
    }
  }
}

function flowers(p,x,y,z,rand,size=1){
  const ring=(k,w,h,c)=>p.tube(x,y,z+k*size,w*size,w*size,h*size,c)
  p.cone(x,y,z+.33*size,.53*size,.53*size,.55*size,0xbe593a,0,Math.PI)
  ring(.125,.316,.236,0x994027)
  ring(.54,.537,.064,0xd17844)
  ring(.606,.566,.077,0xe3925e)
  ring(.649,.466,.017,0x57352c)
  ring(.432,.447,.028,0xffc781)
  ring(.39,.421,.033,blue)
  for(let j=0;j<10;j++){
    const a=j*2.4,h=.73+rand()*.27,u=x+.172*size*Math.cos(a),v=y+.172*size*Math.sin(a)
    p.oval(u,v,z+size*h,.142*size,.081*size,.413*size,j%3?leaf:0x729542,-a,.68,j*.21)
    if(j%2)continue
    for(let i=0;i<4;i++)p.oval(u+.067*size*Math.sin(i*1.57),v+.067*size*Math.cos(i*1.57),
      z+size*(h+.177),.149*size,.093*size,.123*size,[0xf77694,0xef3976,0xce1a5d,0xed5684][i],i,.45,a)
  }
}
function house(p,b,i,rand){
  const {x,y,w,d,z,h,top}=b,paint=walls[i%walls.length],color=[blue,indigo,jade,sky][i%4]
  const {box,tube}=p
  box(x,y,z+h/2,w,d,h,paint)
  box(x,y,top-.09,w+.14,d+.14,.2,milk)
  for(const s of sides){
    box(x+s*(w/2-.12),y,top+.18,.24,d,.38,paint)
    box(x,y+s*(d/2-.12),top+.18,w-.48,.24,.38,paint)
  }
  if(i%4===1){
    box(x-.82,y,top+.72,1.24,1.31,1.54,milk)
    tube(x-.82,y,top+1.71,.37,.37,.49,wood)
  }
  const base=top-(h>6.5?6.3:3.34)
  p.detail=86
  for(const s of sides){
    for(const axis of [0,1]){
      const wide=axis?d:w,dx=axis?s*w/2:0,dy=axis?0:s*d/2
      const yaw=axis?s*half:s<0?Math.PI:0
      const u=x+dx,v=y+dy
      // Skip invisible shared walls in tightly packed town blocks.
      if(parcels.some(o=>o!==b&&o.kind==='house'&&o.top>top-1.3&&
        Math.abs(u+Math.sin(yaw)*.45-o.x)<o.w/2&&Math.abs(v+Math.cos(yaw)*.45-o.y)<o.d/2))continue
      if(!axis&&s>0&&(x===X+8.6||x===X+15&&y===75))continue
      if(axis&&Math.abs(x-X)===130&&s===Math.sign(x-X))continue
      const entry=wide>6?1.39:0
      const dxDoor=u-entry*(1-axis),dyDoor=v-entry*axis
      const sill=floor(dxDoor,dyDoor)+.045
      const partyWall=parcels.some(o=>o.interior&&Math.abs(dxDoor-o.x)<o.w/2+.42&&Math.abs(dyDoor-o.y)<o.d/2+.42)
      if(top-sill>2.55&&!partyWall)doorway(p,dxDoor,dyDoor,sill,yaw,true,color,true)
      if(entry)doorway(p,u+entry*(1-axis),v+entry*axis,top-2.32,yaw,false,color,true)
      if(h>6.5&&base+4.2>sill+2.64)doorway(p,u-entry*(1-axis),v-entry*axis,base+4.2,yaw,false,color,false)
      if(wide>6&&top-sill>5.32&&i%3===1){
        const a=u+.58*Math.sin(yaw),c=v+.58*Math.cos(yaw)
        box(a,c,top-2.58,4.8,1.28,.21,milk,yaw)
        box(a+.56*Math.sin(yaw),c+.56*Math.cos(yaw),top-1.71,4.8,.093,.085,indigo,yaw)
        for(let j=-7;j<=7;j++)box(a+.56*Math.sin(yaw)+.323*j*Math.cos(yaw),
          c+.56*Math.cos(yaw)-.323*j*Math.sin(yaw),top-2.1,.044,.053,.807,indigo,yaw)
        for(const t of sides)box(a+.05*Math.sin(yaw)+2.3*t*Math.cos(yaw),
          c+.05*Math.cos(yaw)-2.3*t*Math.sin(yaw),top-1.72,.08,1.14,.08,indigo,yaw)
      }else if(wide>6&&i%4===0&&top-sill>3.55){
        // Small canvas shop shades above the public entrances.
        for(let j=-3;j<=3;j++){
          const dx=.36*j,dy=.59
          box(dxDoor+dy*Math.sin(yaw)+dx*Math.cos(yaw),dyDoor+dy*Math.cos(yaw)-dx*Math.sin(yaw),
            sill+2.98,.36,1.36,.075,j%2?milk:color,yaw,-.26)
          box(dxDoor+1.23*Math.sin(yaw)+dx*Math.cos(yaw),dyDoor+1.23*Math.cos(yaw)-dx*Math.sin(yaw),
            sill+2.71,.36,.08,.21,j%2?milk:color,yaw)
        }
      }
      if(i%7===0&&wide>=6){
        const a=u+.36*Math.sin(yaw),c=v+.36*Math.cos(yaw)
        flowers(p,a,c,floor(a,c),rand)
      }
    }
  }
  p.detail=0
}

function lanes(p){
  const {box,tube,oval}=p
  for(const y of pergolas){
    const h=floor(X-43,y)+3.4
    for(const d of [-1.8,-.6,.6,1.8])box(X-43,y+d,h,7,.17,.21,wood)
    for(const x of pillars){
      box(X+x,y,h,.24,4.5,.25,blue)
      for(const d of [-1.72,1.72]){
        const u=X+x,v=y+d,z=floor(u,v)
        box(u,v,(h+z)*.5,.2,.2,h-z,blue)
        box(u,v,z+.22,.324,.324,.48,trim)
        box(u,v,h-.164,.314,.314,.126,sky)
        box(u,v,z+.46,.35,.35,.085,sky)
        box(u+.36*Math.sign(-43-x),v,h-.45,1.14,.138,.151,blue,0,0,.79*Math.sign(-43-x))
      }
    }
    // A shallow catenary of warm glass lights below each end beam.
    for(const d of [-1.76,1.76]){
      for(let i=-6;i<=6;i++){
        const x=X-43+i*.42,z=h-.56+i*i*.01
        box(x,y+d,z,.427,.024,.024,shade,0,0,Math.atan(i*.02/.42))
        if(i%2)continue
        tube(x,y+d,z-.078,.051,.051,.165,shade)
        tube(x,y+d,z-.17,.11,.11,.07,brass)
        oval(x,y+d,z-.286,.164,.164,.21,0xffefaa)
      }
    }
  }
  for(const [x,y] of [[46.7,-2],[46.7,-7],[39.1,-17],[39,16.9]]){
    for(let i=0;i<2;i++){
      const v=y-i*.96,z=floor(X+x,v)
      tube(X+x,v,z+.63,.88,.88,1.3,wood)
      for(let j=0;j<3;j++)tube(X+x,v,z+.12+j*.51,.93,.93,.088,shade)
      tube(X+x,v,z+1.3,.79,.79,.046,0xd78e5d)
    }
  }
  // Rooftop studios step back above the northern row.
  for(const [u,y,z,w,h,c] of [[-37,48,24,9,5.47,0xffb490],[-27,48,24,8.8,4.4,milk],
    [-55,49,22,5,4.72,0x9fcbda],[-33,62,23.8,6,3.55,milk],[-30,61,24,3,2,0xfec99f]]){
    const x=X+u
    box(x,y,z+h/2,w,3.62,h,c)
    box(x,y,z+h,w+.33,3.94,.24,milk)
    if(w>4){
      box(x-.7,y,z+h+.61,w*.59,3,1.42,milk)
      tube(x-1,y,z+h+1.66,.52,.52,.92,wood)
      for(const s of sides)doorway(p,x+s*w*.28,y+1.82,z+h-2.1,0,false,blue,true)
      doorway(p,x+w*.5,y,z+h-2.16,half,false,jade,true)
    }
  }
  for(const s of sides){
    // Ferry breakwater beacons and white pennants above the mooring.
    const x=X+10+12*s
    for(let i=0;i<6;i++)tube(x,-84,1.8+i*.77,.83,.83,.77,i%2?milk:0xe33733)
    tube(x,-84,6.2,1.22,1.22,.26,shade)
    tube(x,-84,6.64,.7,.7,.67,brass)
    p.cone(x,-84,7.17,1.27,1.27,.67,0xb33134)
  }
}

function chapel(p,b){
  const {box,tube}=p,{x,y,top}=b
  if(b.kind==='chapel'){
    box(x,y,top-3.3,9,7,6.6,milk)
    // Barrel vaults with stone uprights and coloured transoms.
    for(const s of sides){
      tube(x+s*3,y,top-1.48,3.1,3.1,7,milk,0,half)
      box(x+s*4.51,y,top-2,.16,7.2,.2,trim)
      for(const u of [-2,0,2]){
        const v=y+u
        box(x+s*4.56,v,top-2.87,.167,.84,1.74,trim)
        box(x+s*4.66,v,top-2.87,.075,.58,1.54,indigo)
        box(x+s*4.706,v,top-2.87,.034,.053,1.54,brass)
        for(const k of [-1,0,1])box(x+s*4.71,v,top-2.87+k*.38,.038,.58,.046,sky)
        box(x+s*4.64,v,top-3.73,.32,.97,.11,milk)
        for(let i=0;i<11;i++){
          const a=(i+.5)*Math.PI/11
          box(x+s*4.63,v+.361*Math.cos(a),top-2.06+.41*Math.sin(a),.192,.182,.161,milk,0,a-half)
        }
      }
      for(const u of [-3.35,-1,1,3.35]){
        box(x+s*4.486,y+u,top-3.5,.33,.32,3.19,milk)
        box(x+s*4.48,y+u,top-2.22,.456,.455,.19,trim)
      }
      box(x+s*3,y,top-4.88,3.17,7.17,.58,chalk)
      box(x+s*3,y,top-4.52,3.23,7.21,.115,milk)
    }
    tube(x,y,top+.66,6.34,6.34,1.64,milk)
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,dx=Math.sin(a),dy=Math.cos(a)
      box(x+3.16*dx,y+3.16*dy,top+.61,.42,.15,1.11,shade,a)
      box(x+3.24*dx,y+3.24*dy,top+.61,.055,.055,1.11,brass,a)
    }
    tube(x,y,top+1.39,6.55,6.55,.22,blue)
    tube(x,y,top+1.2,6.6,6.6,.17,trim)
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5,dx=Math.sin(a),dy=Math.cos(a)
      const u=x+3.244*dx,v=y+3.244*dy
      for(const s of sides)box(u+.25*s*dy,v-.25*s*dx,top+.53,.09,.115,1.09,trim,a)
      box(u,v,top+.05,.637,.2,.083,trim,a)
      for(let k=1;k<4;k++)box(u,v,top+.12+k*.24,.38,.036,.025,0x7b7975,a)
      for(let k=0;k<9;k++){
        const theta=(k+.5)*Math.PI/9
        box(u+.25*dy*Math.cos(theta),v-.25*dx*Math.cos(theta),top+.943+.314*Math.sin(theta),
          .137,.14,.106,trim,a,0,theta-half)
      }
    }
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5
      for(const s of sides){
        const u=Math.sin(a)*3.32+s*Math.cos(a)*.101,v=Math.cos(a)*3.32-s*Math.sin(a)*.101
        for(let j=0;j<4;j++)box(x+u,y+v,top+.236+j*.236,.157,.026,.183,
          [0x287491,0x2b4e88,0x96395b,0xeeb968][(j+i)%4],a)
      }
    }
    cross(p,x,y,top+4.28)
  }else{
    box(x,y,top-5.6,3,3.2,5.8,chalk)
    for(const s of sides)for(const t of sides)
      box(x+s*1.24,y+t*1.31,top-1.42,.49,.54,3,milk)
    for(const a of [-1,1]){
      box(x,y+a*1.28,top-.09,3.2,.58,.38,trim)
      box(x+a*1.24,y,top-.1,.6,3.2,.38,trim)
    }
    tube(x,y,top+.04,3.7,3.7,.22,blue)
    for(let i=0;i<14;i++){
      const a=(i+.5)*Math.PI/14
      for(const s of sides){
        box(x+1.23*s,y+.99*Math.cos(a),top-1.05+.8*Math.sin(a),.52,.25,.21,milk,0,-a+half)
        box(x+.99*Math.cos(a),y+1.31*s,top-1.05+.8*Math.sin(a),.25,.52,.21,milk,0,0,a-half)
      }
    }
    for(const s of sides)for(const t of sides){
      for(const h of [-2.603,-1.084,-.933])box(x+1.24*s,y+1.31*t,top+h,.604,.648,.124,trim)
      box(x+1.24*s,y+1.31*t,top-2.428,.552,.58,.185,0xe3cdb6)
    }
    box(x,y,top-.51,2.31,.262,.268,wood)
    for(const s of sides)box(x+s*.24,y,top-.697,.104,.29,.49,shade)
    tube(x,y,top-1.16,.758,.758,.75,0xaf763a)
    p.cone(x,y,top-1.42,1.16,1.16,1.04,0x986126)
    tube(x,y,top-1.99,1.26,1.26,.13,brass)
    for(const h of [-1.89,-1.77,-1.32])tube(x,y,top+h,.15-.49*h,.15-.49*h,.047,0xe5a448)
    for(const s of sides){
      tube(x+s*.74,y,top-1.72,.044,.044,2.16,0xc9a265)
      box(x+s*.74,y,top-.676,.079,.266,.161,brass)
    }
    for(const s of sides)box(x+1.246*s,y,top-2.846,.74,3.56,.19,trim)
    for(const s of sides)box(x,y+1.29*s,top-2.846,3.56,.74,.19,trim)
    p.oval(x,y,top-2.16,.34,.39,.34,brass)
    tube(x,y,top-1.21,.1,.1,2.4,shade)
    cross(p,x,y,top+1.56)
  }
}
function cross(p,x,y,z){
  p.tube(x,y,z+.09,.484,.484,.188,blue)
  p.tube(x,y,z+.211,.317,.317,.115,brass)
  p.oval(x,y,z+.336,.264,.264,.267,0xffde84)
  p.tube(x,y,z+.83,.118,.118,1.12,milk)
  p.box(x,y,z+.982,.123,.932,.124,milk,.31)
  for(const d of [-.461,.461])p.oval(x+d*Math.sin(.31),y+d*Math.cos(.31),z+.982,.15,.15,.156,brass)
  p.oval(x,y,z+1.389,.158,.158,.161,brass)
}
// The cliff parapet follows the slope without a sawtooth silhouette.
function steps(p){
  for(let i=-156;i<156;i++){
    const y=north(i)-1,dy=north(i+1)-north(i),a=floor(X+i,y),b=floor(X+i+1,y+dy)
    const width=Math.hypot(1,dy,b-a)
    const rotation=[-Math.atan(dy),0,Math.asin((b-a)/width)]
    const h=(a+b)/2
    p.box(X+i+.5,y+dy*.5,h+.08,width+.04,2,1.51,milk,...rotation)
    p.box(X+i+.5,y+dy*.5,h+.86,width+.05,2.15,.16,trim,...rotation)
  }
  stairway((x,y,h)=>p.box(x,y,h-.05,.482,3.54,.225,milk))
  for(const [u,y,z,slope,n] of [[0,12,10,5/24,12],[-8,24,12.5,5/24,10],
    [-10,40,15.625,5/16,15],[0,-20,10-48/22,6/22,8],[10,-34,4,6/22,14],[10,-54,2,1/6,7]]){
    for(let i=0;i<n*2;i++){
      const h=z+(i+.5)*.5*slope
      p.box(X+u,y+(i+.5)*.5,h-.065,3.5,.5,.31,milk)
      p.box(X+u,y+(i+.5)*.5,h+.095,3.47,.442,.013,0xa79d94)
    }
  }
}
function stonework(p,b){
  const {x,y,w,d,z,h,top}=b
  p.box(x,y,z+h/2,w,d,h,stone)
  p.box(x,y,top-.162,w+.04,d+.04,.086,jade)
  p.box(x,y,top-.058,w+.089,d+.089,.117,trim)
  const rows=Math.min(9,Math.ceil(h/.372)),along=w>d,span=Math.max(w,d)
  const n=Math.ceil(span/.72),yaw=along?0:half
  for(let j=0;j<rows;j++){
    const dz=(h-.21)/rows,k=top-.21-(j+.5)*dz
    for(let i=0;i<n+j%2;i++){
      const start=Math.max(0,i-(j%2)*.5),end=Math.min(n,i+1-(j%2)*.5)
      const a=(start+end-n)*span/(2*n),len=(end-start)*span/n
      p.box(x+(along?a:0),y+(along?0:a),k,len-.018,Math.min(w,d)+.046,dz-.02,
        [0xe2c7af,0xd7bfaa,0xe6d9c9,0xc0afa9,0xead5c5][(i*3+j*7)%5],yaw)
    }
  }
  for(const s of sides)p.box(x+(along?s*(w/2-.14):0),y+(along?0:s*(d/2-.14)),
    top-h/2,.31,Math.min(w,d)+.069,h-.015,trim,yaw)
}
function market(p,b,rand){
  const {x,y,w,d,z,h,top,kind}=b,{box,tube}=p
  if(kind==='fountain'||kind==='spring')return basin(p,b)
  box(x,y,z+h*.5,w,d,h,kind==='crate'?wood:chalk)
  if(kind==='crate'){
    for(const s of sides)for(const dx of [-.4,0,.4])
      box(x+dx*w,y+s*d*.5,top-h/2,.12,.12,h,0x633e28)
    for(const s of sides)box(x,y,top-.5*h+s*h*.37,w+.1,d+.08,.11,0x633e28)
    p.detail=50
    const boards=Math.ceil(w/.315)
    for(let i=0;i<boards;i++){
      const u=x+w*((i+.5)/boards-.5),tint=[0xa76742,0xa97150,0xaf6840,0xb37d52][i%4]
      box(u,y,top,w/boards-.014,d,.032,tint)
      for(const s of sides)box(u,y+s*d/2,top-h/2,w/boards-.014,.038,h-.02,tint)
    }
    for(const s of sides){
      const u=x+s*w*.36
      box(u,y,top+.033,.098,d+.071,.046,shade)
      for(const t of sides){
        box(u,y+t*(d/2+.028),top-h/2,.099,.043,h+.093,shade)
        box(u,y+t*(d/2+.058),top-.39,.167,.044,.137,brass)
        box(x+s*w/2,y+t*d*.41,top-h*.5,.09,.118,h,0x764129)
      }
      // Cross-bracing and a small shipping label on the ends.
      const height=h*.66,len=Math.hypot(d*.78,height)
      box(x+s*w/2,y,top-h*.5,len,.082,.146,0xce8951,half,0,Math.atan2(height,d*.78))
      box(x+s*(w/2+.051),y+s*d*.21,top-.379,.36,.028,.231,trim,half)
      for(let k=-1;k<=1;k++)box(x+s*(w/2+.07),y+s*d*.21,top-.379+k*.045,.214,.018,.017,shade,half)
    }
    p.shade(x,y,top-h+.245,w+2.45,d+2,1,0)
    p.detail=0
    return
  }
  if(kind==='lemon'){
    box(x,y,top-.414,w+.056,d+.056,.192,blue)
    box(x,y,top-.591,w+.035,d+.035,.091,sky)
    box(x,y,top-.152,w+.08,d+.08,.171,milk)
    for(const s of sides){
      for(let i=-2;i<=2;i++)box(x+i*w*.175,y+s*(d/2+.035),top-.414,.106,.029,.106,trim,0,0,.785)
      box(x+s*(w/2-.091),y,top-h*.5,.198,d+.088,h,trim)
    }
    citrus(p,b)
  }
  if(kind==='sail'){
    // White triangular lateen sails, bundled canvas and coiled rope.
    const s=x>X+86?1:-1
    tube(x+2.7*s,y,top+3,.16,.16,6.6,wood)
    for(let i=0;i<24;i++){
      const span=5.27*(1-i/24)
      box(x+(2.5-span/2)*s,y+.25*Math.sin(i*.13),top+1.37+i*.2,span,.08,.22,
        i<2?blue:i%6===0?0xe6c9a0:milk)
    }
    for(let j=-1;j<=1;j++)for(let i=0;i<5;i++)
      tube(x+1.36*j,y-.68,top+.1+i*.111,1.07,1.07,.13,i%2?0xbe8749:0xe1b870)
  }
  if(kind==='stall'){
    for(const s of sides)for(const t of sides){
      const height=2.03+t*.128
      box(x+s*w*.46,y+t*d*.45,top+height/2,.11,.11,height,wood)
    }
    for(let j=0;j<12;j++)box(x+(j-5.5)*(w+.72)/12,y,top+2.03,(w+.72)/12,d+.81,.13,
      j%2?0xee7349:milk,0,.14)
    p.detail=50
    // Slatted shopfronts, rolled scallops and the two timber braces.
    for(const s of sides){
      box(x,y+s*.925,top-.07,w+.035,.168,.127,wood)
      for(let j=0;j<21;j++)box(x+(j-10)*w/21,y+s*(d/2+.008),top-h*.51,
        w/21-.018,.047,h-.167,j%2?0x346f84:0x44859a)
      for(const k of [.129,h-.088])box(x,y+s*(d/2+.045),top-k,w+.094,.088,.122,trim)
      for(const t of sides){
        box(x+t*w*.46,y+s*d*.45,top+1.716,.102,.115,.131,brass)
        box(x+t*(w*.46-.307),y+s*d*.45,top+1.638+s*.136,.958,.083,.109,wood,0,0,-t*.76)
      }
      for(let j=0;j<12;j++){
        const u=x+(j-5.5)*(w+.72)/12,k=top+1.92+s*.193,color=j%2?0xee7349:milk
        box(u,y+s*1.375,k,(w+.72)/12,.056,.258,color)
        p.oval(u,y+s*1.375,k-.123,(w+.72)/12,.062,.227,color)
        box(u,y+s*1.409,k-.054,(w+.72)/12,.016,.022,brass)
      }
    }
    for(let j=-2;j<=2;j++){
      const u=x+1.1*j
      box(u,y,top+.035,1.08,1.59,.06,0x784634)
      for(const s of sides){
        box(u,y+s*.788,top+.119,1.075,.055,.173,wood)
        box(u+s*.501,y,top+.119,.054,1.53,.173,0xbd8158)
      }
      for(let i=0;i<24;i++){
        const a=i%4,b=Math.floor(i/4),offset=a===0?(rand()-.5)*.064:.021*Math.cos(i)
        const dx=u+(a-1.5)*.222+offset,v=y+(b-2.5)*.232,k=top+.17+.024*Math.sin(j+i)
        p.oval(dx,v,k,.206+rand()*.025,.216,.18+rand()*.056,[0xfec52f,0xc73622,0x88a838,0xf58a26,0xffd832][j+2],i*.36,.17,j*.2)
        if((i+j)%3===0){
          p.oval(dx+.038,v,k+.12,.155,.084,.028,0x5e8937,i*2.4,0,.37)
          p.tube(dx,v,k+.117,.019,.019,.052,0x53362a)
        }
      }
    }
    p.detail=0
  }
}

function fishingBoat(p,u,v,a){
  const x=X+u
  p.hull(x,v,.41,2.66,7.26,1.07,milk,a)
  p.box(x,v,.84,2.43,5.42,.25,blue,a)
  p.box(x,v,1.54,1.84,2.2,1.42,chalk,a)
  p.box(x,v,1.87,1.91,2.24,.45,indigo,a)
  p.box(x,v,2.34,2.09,2.6,.21,blue,a)
  for(const s of sides){
    p.box(x+s*.97*Math.cos(a),v-s*.97*Math.sin(a),1.21,.115,3.83,.22,wood,a)
    p.oval(x+s*1.275*Math.cos(a),v-s*1.275*Math.sin(a),.734,.31,.37,.67,0xe56234)
  }
  for(const s of sides){
    const sn=Math.sin(a),cs=Math.cos(a)
    for(let i=-2;i<=2;i++){
      p.box(x+s*.93*cs+i*.41*sn,v-s*.93*sn+i*.41*cs,1.856,.043,.063,.53,milk,a)
      p.box(x+s*1.144*cs+i*.908*sn,v-s*1.144*sn+i*.908*cs,1.293,.052,.052,.576,trim,a)
    }
    p.box(x+s*1.144*cs,v-s*1.144*sn,1.573,.067,3.69,.065,trim,a)
    p.tube(x+s*1.48*sn,v+s*1.48*cs,3.632,.049,.049,Math.hypot(2.96,5.156),shade,a,s*.521)
    p.oval(x+s*1.053*cs+.534*sn,v-s*1.053*sn+.534*cs,.805,.295,.48,.526,brass,a)
  }
  p.box(x,v,4.536,2.45,.082,.092,wood,a)
  p.box(x+.376,v,5.88,.783,.041,.45,blue)
  p.box(x+.376,v,5.88,.78,.048,.118,milk)
  p.tube(x,v,4.2,.078,.078,5.15,wood)
}

function ferry(p){
  const {box,tube}=p,x=X+6,y=-113,glass=0x223847
  p.hull(x,y,1,8,23,2.59,indigo,half)
  box(x,y,2.01,22.77,7.47,.373,0x394460)
  box(x,y,2.32,22.77,7.48,.424,milk)
  box(x+2,y,3.61,15.74,6.69,2.46,milk)
  box(x+2,y,4.04,15.775,6.725,.714,glass)
  box(x+2,y,4.9,16.11,7.19,.256,milk)
  for(const s of sides){
    for(let i=-5;i<=5;i++)box(x+2+i*1.36,y+s*3.4,4.01,.165,.16,.86,milk)
    for(let i=-8;i<=8;i++)box(x+i*1.33,y+s*3.616,2.866,.077,.073,.828,trim)
    box(x,y+3.62*s,3.3,21.41,.083,.081,trim)
    for(let i=0;i<4;i++)tube(x-.22+i*2.71,y+s*2.98,5.437,1.122,1.122,2.21,0xf97b34,0,0,half)
  }
  box(x+6,y,5.99,4.7,6.03,2.11,milk)
  box(x+6,y,6.33,4.85,6.16,.815,glass)
  box(x+6,y,7.103,5.27,6.4,.24,milk)
  tube(x-2.1,y,6.26,1.66,1.66,3.77,0xe78037,0,0,.21)
  tube(x-2.48,y,8.01,1.732,1.732,.69,shade,0,0,.21)
  tube(x+4.81,y,9.24,.18,.18,4.22,milk)
  for(const z of [8.32,10.2])box(x+4.81,y,z,.13,3.112,.143,milk)
  box(x+4.81,y,11.54,1.432,.74,.412,milk)
}

export function build(p){
  let n=781
  const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
  for(const [i,b] of parcels.entries()){
    const {x,y,w,d,z,h,kind}=b
    p.boxGroup=1+Math.floor((x-X+165)/42)+9*Math.floor((y+100)/50)
    if(b.interior)continue
    if(kind==='house')house(p,b,i,rand)
    else if(kind==='chapel'||kind==='bell')chapel(p,b)
    else if(kind==='parapet'&&y>0&&Math.abs(x-X)<156)continue
    else if(kind==='stone')stonework(p,b)
    else if(kind==='parapet')p.box(x,y,z+h/2,w,d,h,milk)
    else market(p,b,rand)
  }
  p.boxGroup=0
  lanes(p)
  ferry(p)
  for(const s of sides)p.box(X+12*s,0,12.86,1.42,3.7,.38,milk)
  steps(p)
  // Bougainvillea arches over the blue door at the top of the stairs.
  for(const [u,y] of blueDoors){
    const x=X+u
    const z=floor(x,y+.8)
    p.box(x,y+.34,z-.28,3.7,.72,.63,milk)
    for(const s of sides){
      p.box(x+s*.761,y+.083,z+1.176,.137,.194,2.45,0xffeddf)
      for(let j=0;j<3;j++)p.box(x+s*.553,y+.217,z+.35+j*.726,.132,.04,.052,brass)
    }
    for(let j=0;j<6;j++)p.box(x-.51+j*.206,y+.206,z+2.293,.172,.033,.066,sky)
    doorway(p,x,y,z,0,true,blue,true)
    flowers(p,x+1.37,y+.43,z,rand,1.2)
  }
  // Terraced black volcanic coast and the sea wall below the town.
  for(const s of sides)for(let i=-155;i<158;i+=3){
    const y=s>0?north(i):south(i),h=floor(X+i,y)
    p.rock(X+i,y,0,8+rand()*6,6+rand()*7,h*(1.3+rand()*.58),i%2?0x504959:0x64536a,.6*rand())
    if(i%4===0)p.rock(X+i,y+s*(7+rand()*4),-.31,6,5,2+rand()*5,0x514658)
  }
  for(const [u,v,a] of [[2,-92,.2],[18,-95,.2],[42,-99,1.2],[66,-147,.1],[-72,96,1.1],[-95,103,.1],[-50,109,1.2],[-88,149,.5],[-162,142,2],[-220,139,.2]])fishingBoat(p,u,v,a)
  for(const x of [-2,22]){
    p.box(X+x,-87,1.39,3.4,15,.57,wood)
    for(const y of [-83,-88,-93])for(const s of sides)p.tube(X+x+1.48*s,y,.87,.3,.3,2.64,wood)
  }
  storefronts(p,flowers,rand)
}
