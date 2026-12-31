import {rangeSite,dist} from './config.js'
import {altitude} from './elevation.js'
import {eye} from './ballistics.js'
import {walls} from './training-cover.js'
const {x:X,height:H,w,l}=rangeSite
const steel=0x425563,ink=0x192e39,red=0xc14227,orange=0xff9f36,sand=0xd5ba85,ivory=0xffefce
const half=Math.PI/2
// Reuse the Pacific noise tile for compacted dirt and scrub on this island.
export const field=`
  vec2 local=p-vec2(${X}.0,0.);
  float detail=noiseAt(local*6.2)-.5;
  float scrubCoverage=smoothstep(.39,.72,broad*.6+grain*.4+rough*.16);
  vec3 dry=mix(vec3(.35,.203,.087),vec3(.77,.538,.26),.43*grain+.57*broad);
  vec3 scrub=mix(vec3(.146,.161,.063),vec3(.39,.397,.122),grain);
  float lane=1.-smoothstep(49.,71.,abs(local.x+100.));
  float cleared=max(lane,1.-smoothstep(91.,119.,abs(local.x-151.)));
  col=mix(dry,scrub,scrubCoverage*(1.-.84*cleared));
  col*=.96+.14*rough+.17*detail+.114*(noiseAt(local*.56)-.5);
  float tyre=abs(abs(local.x-55.)-1.55);
  col*=.99-.25*(1.-smoothstep(.23,.57,tyre+rough*.21));
  col=mix(col,sand,smoothstep(66.,78.,d+rough*3.));`
export function build(p){
  const box=(x,y,z,...args)=>p.box(X+x,y,H+z,...args)
  const tube=(x,y,z,...args)=>p.tube(X+x,y,H+z,...args)
  // A separate rectangular island, with a dry range, hardstand and sea lane.
  box(0,0,-2.04,w*2,l*2,4,0xad986a)
  function lane(x,y,width,length,color){
    box(x,y,-.042,width,length,.09,color)
    for(const s of [-1,1])box(x+s*(width/2-.54),y,.023,.23,length,.038,ivory)
  }
  lane(224,0,48,810,0x394651)
  lane(55,-2,15,620,0x756d58)
  lane(92,-7,11,624,0x74684e)
  for(let i=-19;i<=19;i++){
    box(224,i*20,.031,.61,9,.032,ivory)
    for(const s of [-1,1]){
      box(224+24*s,i*20,.17,.8,.76,.29,orange)
      box(55+9*s,i*14,.39,1,.92,.82,i%2?red:ivory)
    }
  }
  for(let i=-6;i<=6;i++)for(const s of [-1,1])box(224+i*2.9,361*s,.028,1.36,29,.031,ivory)
  for(const y of [-289,-341]){
    tube(131,y,-.072,45,45,.15,steel)
    tube(131,y,.019,31,31,.024,ivory)
    tube(131,y,.032,29,29,.02,steel)
    for(const s of [-1,1])box(131+s*5,y,.064,1.9,15,.032,ivory)
    box(131,y,.064,10,1.8,.032,ivory)
  }
  for(const {kind,x,y,width,length,h,color} of walls){
    box(x,y,h/2,width,length,h,color)
    if(kind==='container')for(let j=-5;j<=5;j++)box(x+j*2,y+4.1,2,.25,.24,3.96,ink)
    if(kind!=='hangar')continue
    p.hull(X+x,y,H+11.4,41,58,3,steel)
    box(x-19.1,y,4,1,46,8,ink)
    for(let j=-4;j<=4;j++)box(x-19.68,y+j*5,5,.28,4.45,1.5,0x487583)
    for(const s of [-1,1])box(x-19.64,y+24*s,4,.4,2,8,orange)
  }
  for(const [x,y] of [[-183,-196],[-26,-198],[-267,82],[132,306],[-266,-340]]){
    for(const s of [-1,1])for(const k of [-1,1])box(x+3*s,y+3*k,6,.54,.54,12,steel)
    box(x,y,12,9,9,.85,steel)
    box(x,y,14.2,7.5,7.5,4,sand)
    box(x,y,15.3,7.7,7.7,1.4,0x294a54)
    p.hull(X+x,y,H+16.8,9,9,1.7,red)
    tube(x,y,19.2,.15,.15,6,steel)
    box(x+1.42,y,21,3,.09,1.24,orange)
  }
  for(const s of [-1,1]){
    for(let i=-2;i<=2;i++){
      if(s<0){
        box(-100+i*18,-249,-.027,17.85,15,.101,0x837e68)
        box(-100+i*18,-242,.039,17.87,.28,.025,orange)
      }
    }
    if(s<0){
      box(-100,-248,4.1,91,15,.46,steel)
      box(-100,-240.4,3.98,91,.28,.37,orange)
    }
    for(let i=0;i<30;i++){
      const y=-235+i*11
      const x=-100+s*(55+i*.84)
      p.hull(X+x,y,H+.72,9,12,2.55,0x92734e)
      if(i%2===0)box(x,y,2.49,.5,.53,1.65,ivory)
    }
    for(let i=0;i<11;i++){
      const y=-260+i*44
      tube(-348+s*18,y,-2.74,1.48,1.48,1.8,i%2?orange:ivory)
      tube(-348+s*18,y,-1.44,.136,.136,1.7,steel)
      box(-348+s*18,y,-.61,.44,.44,.37,orange)
    }
  }
  // Concentric firing distances and an earthen backstop.
  for(const d of [25,50,75,100,200,300]){
    const y=-245+d
    box(-100,y,-.011,105,.237,.061,ivory)
    for(let j=-5;j<=5;j++)box(-100+j*10,y,.007,.167,1.75,.041,ivory)
  }
  for(let i=-8;i<=8;i++)p.hull(X-100+i*10,81,H+3.9,13,13,10,0x8b694c)
  for(let i=0;i<68;i++){
    const x=-272+Math.sin(i*61)*26,y=i*11-358,z=2+i%6
    p.rock(X+x,y,H+z*.16,9+i%4,11,z,0x8b8166,i)
    if(i%4)continue
    tube(x,y,4,.6,.6,8,0x735039)
    for(let j=0;j<9;j++)p.leaf(X+x,y,H+8,3.7,6.8,3+j%3,0x537044,j*.7,.09,0)
  }
}
export function draw(p,m){
  for(const {x,y,z,passed} of m.range.gates){
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12
      p.box(x+24*Math.sin(a),y,z+24*Math.cos(a),6.5,1.16,1.31,i%3?passed?0x45d9a1:0xff6829:ivory,0,0,-a)
    }
  }
  for(const b of m.range.plates){
    const {x,y,r,height:z}=b
    const hot=b.lit>m.t
    p.box(x,y,H+(z-H)*.5,.132,.15,z-H,steel)
    p.box(x,y,H+.099,2.3*r,.81,.19,ink)
    p.box(x,y+.151,z,r*2.17,.17,r*2.21,steel)
    for(const [i,color] of [ivory,ink,ivory,red,ivory,red].entries()){
      const size=r*[2,1.74,1.49,1.11,.81,.54][i]
      p.tube(x,y-.027*i,z,size,size,.034,hot?i%2?0x138a75:0x8affcf:color,0,half)
    }
    if(hot)p.glow(x,y-.22,z,r,r*.58,r,0x65ffcc)
    if(b.moving)p.box(b.home,y,H+.063,11,.56,.132,steel)
  }
}
const gold='#ffcf63',mint='#9cf6d9'
const count=(n,word)=>n+' '+word+(n===1?'':'S')
function text(c,str,x,y,color='white',size=13,align='center'){
  c.fillStyle=color;c.font='bold '+size+'px Arial, sans-serif';c.textAlign=align;c.textBaseline='middle'
  c.fillText(str,x,y)
}
function rect(c,x,y,w,h,color='#071d29e6'){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
export function rangeMap(c,m,w,h,mini){
  const a=m.me,k=mini?.38:Math.min(w/1070,h/1080)
  const x=n=>w/2+(n-(mini?a.x:X-28))*k,y=n=>h/2-(n-(mini?a.y:0))*k
  rect(c,0,0,w,h,'#124052')
  rect(c,x(X-310),y(440),620*k,880*k,'#836d4e')
  for(const [dx,dy,width,len] of [[224,405,48,810],[55,308,16,618],[-100,80,140,340]]){
    rect(c,x(X+dx-width/2),y(dy),k*width,k*len,'#344a4c')
  }
  for(const b of m.range.plates)rect(c,x(b.x)-2,y(b.y)-2,4,4,'#f48351')
  for(const b of m.vehicles)if(b.hp){
    rect(c,x(b.x)-3,y(b.y)-3,6,6,b.targetDrone?'#ff6947':mint)
  }
  if(!mini){
    for(const gate of m.range.gates)rect(c,x(gate.x)-24*k,y(gate.y),48*k,2,gate.passed?mint:gold)
    text(c,'TRAINING RANGE     /     M  CLOSE',w/2,23,mint,15)
    const size=w<600?10:12
    for(const [dx,dy,name] of [[-100,-282,'FIRING LINE'],[224,345,'RUNWAY'],[59,137,'ARMOR'],[-365,-197,'BOATS'],[105,-383,'HANGARS']]){
      const px=Math.max(28,Math.min(w-34,x(X+dx)))
      rect(c,px-name.length*size*.35,y(dy)-10,name.length*size*.7,20)
      text(c,name,px,y(dy),gold,size)
    }
    text(c,'N ↑',w-32,32)
    text(c,'B  Change station       T  Reset',w/2,h-21)
    if(w>720){
      text(c,'■   Targets',24,72,'#ff896c',13,'left')
      text(c,'■   Vehicles',24,94,mint,13,'left')
    }
  }
  c.save();c.translate(x(a.x),y(a.y));c.rotate(a.yaw)
  c.beginPath();c.moveTo(0,-9);c.lineTo(-6,6);c.lineTo(6,6);c.fillStyle=gold;c.fill()
  c.restore()
}
export function rangeHud(c,m,w,h,camera,T,mini){
  const r=m.range,a=m.me
  const compact=w<720
  const panel=compact?258:370,offset=(w-panel)/2
  rect(c,offset,11,panel,51)
  text(c,'TRAINING RANGE',w/2,25,gold,12)
  const pilot=a.v?.air&&!a.seat,gates=r.gates.filter(g=>g.passed).length
  text(c,count(r.hits,'HIT')+'     /     '+count(r.shots,'SHOT')+'     /     '+(pilot?gates+' / 5 GATES':count(r.bulls,'BULLSEYE')),w/2,46,mint,compact?11:13)
  if(pilot&&m.t-r.gateTime<1.2)text(c,gates===5?'COURSE COMPLETE':'GATE CLEARED',w/2,122,mint,15)
  if(!compact){
    rect(c,12,h-mini-75,mini,56)
    text(c,'B    Change station',24,h-mini-58,mint,13,'left')
    text(c,'T    Reset & refill',24,h-mini-36,'white',13,'left')
  }
  if(r.last?.end>m.t){
    const y=h*.5+Math.min(h*.086,57)
    rect(c,w/2-99,y-12,198,24)
    text(c,r.last.label+'   /   '+r.last.distance+' m',w/2,y,mint,13)
  }
  if(Math.abs(a.x-X)>1500||Math.abs(a.y)>1650)text(c,'RETURN TO RANGE',w/2,h*.32,gold,15)
  const v=new T.Vector3(),labels=[]
  const lane=Math.abs(a.x-X+100)<60&&a.y<85&&!a.v
  const airOnly=a.v?.type==='aa'||!a.v&&a.role===1&&a.aa&&a.slot===2
  for(const b of [...r.plates,...m.vehicles]){
    if(!b.plate&&(!b.hp||!b.targetDrone||b===a.tracking))continue
    if(airOnly?!b.air:lane?!b.plate:b.plate&&a.v)continue
    const d=Math.hypot(dist(a,b),eye(a)-(b.height??altitude(b)+1))
    if(d>(b.plate?415:870))continue
    const height=b.plate?b.height+b.r*1.14:altitude(b)+5.8
    v.set(b.x,height,-b.y).project(camera)
    if(v.z<0||v.z>1||Math.abs(v.x)>.93||Math.abs(v.y)>.84)continue
    const x=(1+v.x)*w/2,top=(1-v.y)*h/2
    let y=top-15
    if(Math.abs(x-w/2)<55&&Math.abs(y-h/2)<36)y=h*.5-36
    const label=(b.moving?'↔  ':'')+Math.round(d)+' m'
    const width=b.moving?65:49
    while(labels.some(q=>Math.abs(q.x-x)<(q.width+width)/2+5&&Math.abs(q.y-y)<22))y-=23
    if(y<(pilot?119:74)||x<width/2||x>w-width/2||top-y>100)continue
    labels.push({x,y,width})
    if(top-y>24)rect(c,x,y+10,1,top-y-13,'#eef3d994')
    rect(c,x-width*.5,y-10,width,19)
    text(c,label,x,y,b.lit>m.t?mint:b.plate?ivoryText:gold,12)
  }
}
const ivoryText='#fff4d9'
