import {rangeSite,rangeCarrier} from './training-data.js'
import {dist} from './config.js'
import {sortieInfo} from './sorties.js'
import {altitude} from './elevation.js'
import {deckHeight} from './training-data.js'
import {eye} from './ballistics.js'
import {walls} from './training-cover.js'
import {overFlightGauges} from './hud.js'
import {vehicleTeam} from './vehicles.js'
import {teamColor,friendly,hostile} from './factions.js'
import {raceTime} from './flight-course.js'
const {x:X,height:H}=rangeSite
const steel=0x425563,ink=0x192e39,red=0xc14227,orange=0xff9f36,sand=0xd5ba85,ivory=0xffefce
const half=Math.PI/2
// One depth surface for soil, asphalt and paint. Integrating the width of
// each line across a pixel keeps even distant stripes from blinking on/off.
export const markings=`
  float band(float d,float r,float pixel){
    return clamp((r+pixel-abs(d))/(2.*pixel),0.,min(1.,r/pixel));
  }
  float rectMask(vec2 v,vec2 r,vec2 pixel){
    return band(v.x,r.x,pixel.x)*band(v.y,r.y,pixel.y);
  }
  float repeatDist(float x,float spacing){
    return abs(mod(x+spacing*.5,spacing)-spacing*.5);
  }
  void paintLane(inout vec3 col,vec2 uv,vec2 r,vec2 pixel,vec3 asphalt){
    float edge=band(abs(uv.x)-r.x+.54,.115,pixel.x);
    vec3 road=mix(asphalt,vec3(1.,.86,.62),edge);
    col=mix(col,road,rectMask(uv,r,pixel));
  }
`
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
  col=mix(col,sand,smoothstep(66.,78.,d+rough*3.));
  vec3 whitePaint=vec3(1.,.86,.62);
  vec2 uv=local-vec2(224.,0.);
  paintLane(col,uv,vec2(24.,405.),footprint,vec3(.044,.061,.082));
  paintLane(col,local-vec2(55.,-2.),vec2(7.5,310.),footprint,vec3(.177,.153,.098));
  paintLane(col,local-vec2(92.,-7.),vec2(5.5,312.),footprint,vec3(.175,.145,.077));
  col*=1.-.22*band(tyre,.34,footprint.x)*band(local.y+2.,310.,footprint.y);
  float dash=rectMask(vec2(uv.x,repeatDist(uv.y,20.)),vec2(.305,4.5),footprint);
  dash*=band(uv.y,385.,footprint.y);
  float threshold=band(abs(uv.y)-361.,14.5,footprint.y)*band(uv.x,18.2,footprint.x);
  float stripes=band(repeatDist(uv.x,2.9),.68,min(footprint.x,1.45));
  stripes=mix(stripes,.469,smoothstep(.68,1.45,footprint.x));
  col=mix(col,whitePaint,max(dash,threshold*stripes));
  vec2 pad=vec2(local.x-131.,abs(local.y+315.)-26.);
  float radius=length(pad),px=max(footprint.x,footprint.y);
  float ring=band(radius-15.,.5,px);
  float letter=max(rectMask(vec2(abs(pad.x)-5.,pad.y),vec2(.95,7.5),footprint),
                   rectMask(pad,vec2(5.,.9),footprint));
  col=mix(col,mix(vec3(.054,.091,.125),whitePaint,max(ring,letter)),band(radius,22.5,px));
  vec2 line=local+vec2(100.,245.);
  col=mix(col,vec3(.225,.208,.142),rectMask(line+vec2(0.,4.),vec2(45.,7.5),footprint));
  col=mix(col,vec3(1.,.347,.036),rectMask(line-vec2(0.,3.),vec2(45.,.14),footprint));
  float along=min(min(abs(line.y-25.),abs(line.y-50.)),min(abs(line.y-75.),abs(line.y-100.)));
  along=min(along,min(abs(line.y-200.),abs(line.y-300.)));
  float ticks=band(repeatDist(line.x,10.),.084,footprint.x)*band(along,.875,footprint.y);
  col=mix(col,whitePaint,max(ticks,band(along,.119,footprint.y))*band(line.x,52.5,footprint.x));`
function recoveryShip(p){
  const {x,y}=rangeCarrier
  const box=(a,b,z,...args)=>p.box(x+a,y+b,deckHeight+z,...args)
  const tube=(a,b,z,...args)=>p.tube(x+a,y+b,deckHeight+z,...args)
  p.boxGroup=9
  box(0,0,-8,52,272,14,steel)
  box(0,0,-12.4,53,273,1.8,red)
  box(0,0,-1.12,66,290,2.24,0x364653)
  for(const s of [-1,1]){
    box(-6+12*s,0,.038,.45,283,.064,ivory)
    for(let j=-13;j<=13;j++){
      box(31*s,j*10,.03,.62,6,.06,orange)
      box(-6+13*s,j*10,.18,.76,1.4,.35,0x90ffbc)
      box(28*s,j*10,-3.6,8,1.7,2,steel)
    }
    for(let j=0;j<9;j++)box(-6+s*9,-139+j*2,.067,4,1,.09,ivory)
  }
  for(let i=-12;i<=12;i++)box(-6,i*11,.08,.56,6,.084,orange)
  for(let i=0;i<4;i++){
    box(-6,-96+i*19,.165,31,.54,.15,ink)
    for(const s of [-1,1])box(-6+s*15,-96+i*19,.29,1.21,1.34,.55,orange)
  }
  for(let i=0;i<3;i++){
    box(21,17+i*2,3+6*i,14-i,38-5*i,6,0x7e959d)
    box(21,17+i*2,4+6*i,14.5-i,38.5-5*i,1.7,ink)
    box(21,17+i*2,5.7+6*i,15-i,39-5*i,.52,ivory)
  }
  tube(20,23,25,1.2,1.2,17,steel)
  for(let j=0;j<4;j++)box(20,23,21+j*3,13-j*2,.84,.68,steel)
  p.oval(x+21,y+11,deckHeight+21,6,6,6,ivory)
  p.boxGroup=0
}
export function build(p){
  recoveryShip(p)
  const box=(x,y,z,...args)=>p.box(X+x,y,H+z,...args)
  const tube=(x,y,z,...args)=>p.tube(X+x,y,H+z,...args)
  for(let i=-19;i<=19;i++){
    for(const s of [-1,1]){
      box(224+24*s,i*20,.17,.8,.76,.29,orange)
      box(55+9*s,i*14,.39,1,.92,.82,i%2?red:ivory)
    }
  }
  for(const {kind,x,y,width,length,h,color} of walls){
    box(x,y,h/2,width,length,h,color)
    if(kind==='vault'){
      box(x,y,h,width+.07,.75,.11,ink)
      for(let j=-3;j<=3;j++)box(x+.46*j,y-.35,.98,.24,.045,.2,orange)
    }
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
  const q=m.range.sortie
  if(q?.sites)for(const site of q.sites){
    const {x,y}=site
    const z=x>X+310?0:H
    p.tube(x,y,z+1.8,9,9,4,steel)
    p.box(x,y,z+4,5,4,1.6,red)
    for(const s of [-1,1])p.tube(x+s*1.33,y,z+5.4,1.2,1.2,5,ink,0,.49)
    p.glow(x,y,z+7,2,2,2,orange)
  }
  if(q?.id==='strike'){
    const {x,y,z}=q.goal
    for(let i=0;i<5;i++)p.tube(x,y,z+.085+i*.033,40-8*i,40-8*i,.035,i%2?ivory:red)
    for(const i of [-1,1])for(const j of [-1,1])p.glow(x+i*19,y+j*19,z+1,2,2,2,orange)
  }
  const {gates,circuit}=m.range
  for(const g of gates){
    // Do not put the finish hoop directly in front of the starting hoop.
    // The map shows the whole route. In flight preview only the next leg.
    if(circuit&&!g.passed&&g!==gates[circuit.next]&&g!==gates[circuit.next+1])continue
    const {x,y,z,passed,radius,ny,nx,yaw}=g
    const active=circuit&&g===gates[circuit.next]
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12,u=radius*Math.sin(a),v=radius*Math.cos(a)
      const base=passed?0x45d9a1:active?0xffb01c:circuit?0x4d9bb8:0xff6829
      p.box(x+u*ny,y-u*nx,z+v,radius*.27,1.16,active?2.16:1.31,i%3?base:ivory,yaw,0,-a)
      if(active&&i%3===0){
        p.glow(x+u*ny-nx,y-u*nx-ny,z+v,4.4,4.4,4.4,0xffc047)
        p.box(x+u*ny*1.12,y-u*nx*1.12,z+v*1.12,1.7,1.12,3.7,base,yaw,0,-a)
      }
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
    if(b.strike){
      const mx=x+b.strike.x,mz=z+b.strike.z
      p.tube(mx,y-.185,mz,r*.19,r*.19,.032,ink,0,half)
      p.tube(mx,y-.208,mz,r*.125,r*.125,.024,0x52ffdf,0,half)
    }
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
  const {circuit,gates}=m.range
  const a=m.me,local=mini&&!circuit,k=local?.38:Math.min(w/(circuit?1070:1540),h/(circuit?1080:1940))
  const x=n=>w/2+(n-(local?a.x:circuit?X-28:X+140))*k,y=n=>h/2-(n-(local?a.y:0))*k
  rect(c,0,0,w,h,'#124052')
  rect(c,x(X-310),y(440),620*k,880*k,'#836d4e')
  rect(c,x(rangeCarrier.x-33),y(rangeCarrier.y+145),66*k,290*k,'#596b6e')
  if(!mini&&!circuit)text(c,'CARRIER',x(rangeCarrier.x),y(rangeCarrier.y+190),gold,11)
  const q=m.range.sortie
  if(q?.goal)rect(c,x(q.goal.x)-4,y(q.goal.y)-4,8,8,gold)
  if(q?.sites)for(const s of q.sites)rect(c,x(s.x)-4,y(s.y)-4,8,8,hostile.hud)
  for(const [dx,dy,width,len] of [[224,405,48,810],[55,308,16,618],[-100,80,140,340]]){
    rect(c,x(X+dx-width/2),y(dy),k*width,k*len,'#344a4c')
  }
  for(const b of m.range.plates)rect(c,x(b.x)-2,y(b.y)-2,4,4,hostile.hud)
  for(const b of m.vehicles)if(b.hp){
    rect(c,x(b.x)-3,y(b.y)-3,6,6,teamColor(vehicleTeam(b),m.team))
  }
  if(circuit){
    c.save()
    c.strokeStyle='#ddf8f8aa';c.lineWidth=1.6
    c.beginPath()
    for(const g of gates)c.lineTo(x(g.x),y(g.y))
    c.stroke()
    for(const [i,g] of gates.entries()){
      const active=i===circuit.next,tone=active?gold:g.passed?mint:'#b6dce4'
      const r=mini?active?5:3:12
      if(!mini){
        c.save();c.translate(x(g.x),y(g.y));c.rotate(g.yaw)
        c.beginPath();c.moveTo(-6,-16);c.lineTo(0,-22);c.lineTo(6,-16)
        c.lineWidth=2;c.strokeStyle=tone;c.stroke();c.restore()
      }
      c.beginPath();c.arc(x(g.x),y(g.y),r,0,Math.PI*2)
      c.fillStyle=mini||active?tone:'#082430';c.fill()
      c.strokeStyle=mini?'#092331':tone;c.stroke()
      if(!mini)text(c,String(i+1),x(g.x),y(g.y),active?'#082430':tone,12)
    }
    c.restore()
  }
  if(!mini){
    if(!circuit)for(const gate of gates)rect(c,x(gate.x)-24*k,y(gate.y),48*k,2,gate.passed?mint:gold)
    text(c,(circuit?'ISLAND CIRCUIT':'TRAINING RANGE')+'     /     M  CLOSE',w/2,23,mint,15)
    const size=w<600?10:12
    if(!circuit)for(const [dx,dy,name] of [[-100,-282,'FIRING LINE'],[224,345,'RUNWAY'],[59,137,'ARMOR'],[-365,-197,'BOATS'],[105,-383,'HANGARS']]){
      const px=Math.max(28,Math.min(w-34,x(X+dx)))
      rect(c,px-name.length*size*.35,y(dy)-10,name.length*size*.7,20)
      text(c,name,px,y(dy),gold,size)
    }
    text(c,'N ↑',w-32,32)
    text(c,'B  Change station       T  Reset',w/2,h-21)
    if(w>720){
      text(c,circuit?'●   Next gate':'■   Targets',24,72,circuit?gold:hostile.hud,13,'left')
      text(c,circuit?'●   Cleared':'■   Vehicles',24,94,circuit?mint:friendly.hud,13,'left')
    }
  }
  c.save();c.translate(Math.max(7,Math.min(w-7,x(a.x))),Math.max(7,Math.min(h-7,y(a.y))));c.rotate(a.yaw)
  if(mini&&circuit)c.scale(.68,.68)
  c.beginPath();c.moveTo(0,-9);c.lineTo(-6,6);c.lineTo(6,6);c.closePath();c.fillStyle=friendly.hud;c.fill();c.strokeStyle='white';c.lineWidth=1.5;c.stroke()
  c.restore()
}
function shotGroup(c,report,w,h){
  const {plate,distance,spread,ring}=report
  const {strike,group}=plate
  const narrow=w<900,small=narrow||h<510
  const sideSpace=(w-(w<720?258:370))/2-20
  const below=sideSpace<166
  // Leave the middle of the reticle and the lower control strip clear.
  if(below&&h<480)return
  const width=small?(below?244:Math.min(244,sideSpace)):238,height=small?88:168
  const tight=width<222
  const radius=tight?25:small?32:53,px=tight?34:small?45:67,py=small?45:90
  const scale=radius*100/(3*ring)
  const axis=(x,left,right)=>Math.abs(x)<.005?'0 cm':Math.round(Math.abs(x)*100)+' cm '+(x<0?left:right)
  c.save()
  c.translate(below?(w-width)/2:12,below?101:12)
  rect(c,0,0,width,height,'#061c28ee')
  rect(c,0,0,width,2,mint)
  const tx=tight?67:small?90:136
  text(c,tight?'GROUP / '+group.length:'SHOT GROUP',small?tx:13,17,mint,11,'left')
  if(!tight)text(c,distance+' m',width-12,17,gold,12,'right')
  if(!small){
    rect(c,12,30,width-24,1,'#39525a')
    text(c,ring+' cm / ring',px,154,'#a7c4c9',11)
    text(c,'LATEST',tx,51,gold,10,'left')
    text(c,'SPREAD  /  '+group.length,tx,118,'#a7c4c9',10,'left')
  }
  text(c,axis(strike.x,'LEFT','RIGHT'),tx,small?36:70,'white',12,'left')
  text(c,axis(strike.z,'LOW','HIGH'),tx,small?54:88,'white',12,'left')
  const value=group.length===1?'—':(spread*100).toFixed(1)+' cm'
  text(c,small?'Spread  '+value+(tight?'':'  /  '+group.length):value,tx,small?73:138,mint,small?11:15,'left')
  c.translate(px,py)
  c.lineWidth=1
  for(let i=3;i>=1;i--){
    c.beginPath();c.arc(0,0,radius*i/3,0,Math.PI*2)
    c.fillStyle=['','#1a4852','#143844','#0d2c3a'][i];c.fill()
    c.strokeStyle='#668b92';c.stroke()
  }
  rect(c,-radius,0,radius*2,1,'#7ca4aa')
  rect(c,0,-radius,1,radius*2,'#7ca4aa')
  for(const p of group){
    const last=p===strike
    c.beginPath();c.arc(p.x*scale,-p.z*scale,last?4:2.8,0,Math.PI*2)
    c.fillStyle=last?gold:mint;c.fill()
    c.strokeStyle='#081c27';c.lineWidth=1.3;c.stroke()
  }
  c.restore()
}
function circuitHud(c,m,w,h,camera,T){
  const {circuit:lap,gates}=m.range,gate=gates[lap.next],cx=w/2
  const elapsed=lap.time??(lap.start===null?0:m.t-lap.start)
  const title=gate?'ISLAND CIRCUIT':lap.best?'NEW BEST':'CIRCUIT COMPLETE'
  text(c,title+'     /     '+raceTime(elapsed),cx,25,gold,13)
  if(!gate){
    text(c,'BEST  '+raceTime(lap.record.time)+'     /     T  RETRY',cx,46,mint)
    return
  }
  const v=m.me.v,dz=gate.z-altitude(v)-1.6
  const distance=Math.round(Math.hypot(dist(v,gate),dz))
  const correction=Math.abs(dz)<3?'LEVEL':(dz>0?'↑ ':'↓ ')+Math.round(Math.abs(dz))+' m'
  const cleared=m.t-m.range.gateTime<.75
  const info=lap.until>m.t?lap.warning+'   /   T  RETRY':'GATE '+(lap.next+1)+' / '+gates.length+'     '+distance+' m     '+correction
  text(c,info,cx,46,lap.until>m.t?'#ff927a':cleared?mint:'white',13)
  if(lap.record.time&&w>=910){
    rect(c,cx+192,11,128,24)
    text(c,'BEST  '+raceTime(lap.record.time),cx+256,23,mint,12)
  }
  // Camera space keeps left/right meaningful when the gate is behind
  // the pilot. Put the chevron outside the hole, never on the aim point.
  const p=new T.Vector3(gate.x,gate.z,-gate.y).applyMatrix4(camera.matrixWorldInverse)
  const behind=p.z>=0,depth=Math.max(1,-p.z)
  const focal=h*.5*camera.projectionMatrix.elements[5]
  let dx=p.x*focal/depth,dy=-p.y*focal/depth,angle=0
  if(behind||Math.abs(dx)>w*.42||Math.abs(dy)>h*.3){
    if(behind){dx=p.x>0?w:-w;dy=0}
    angle=Math.atan2(-dx,dy)
    const k=1/Math.max(Math.abs(dx)/(w*.417),Math.abs(dy)/(h*.274))
    dx*=k;dy*=k
  }else{
    dy-=gate.radius*focal/depth+16
    if(dy< -h*.31)return
  }
  c.save();c.translate(cx+dx,h/2+dy);c.rotate(angle)
  c.beginPath();c.moveTo(-11,-5);c.lineTo(0,4);c.lineTo(11,-5)
  c.lineWidth=7;c.strokeStyle='#172329';c.stroke()
  c.lineWidth=4;c.strokeStyle=gold;c.stroke()
  c.restore()
}
export function rangeHud(c,m,w,h,camera,T,mini,tracked){
  const r=m.range,a=m.me
  const compact=w<720
  const panel=compact?258:370,offset=(w-panel)/2
  rect(c,offset,11,panel,51)
  if(r.sortie){
    const q=r.sortie
    text(c,q.tag+'    /    '+Math.ceil(q.deadline-m.t)+' s',w/2,25,gold,12)
    text(c,sortieInfo(m),w/2,46,mint,compact?10:13)
    if(q.goal){
      const g=q.goal,p=new T.Vector3(g.x,g.z+.6,-g.y).project(camera)
      if(p.z<1&&Math.abs(p.x)<.96&&Math.abs(p.y)<.94){
        const x=w*(1+p.x)/2,y=h*(1-p.y)/2
        c.save();c.translate(x,y);c.rotate(Math.PI*.25);c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(-9,-9,18,18);c.restore()
      }
      if(q.id==='carrier'){
        const d=g.y-a.y
        for(let i=1;i<7;i++){
          const gap=i*88
          if(d<gap+10)continue
          const v=new T.Vector3(g.x,g.z+2+gap*46/660,-g.y+gap).project(camera)
          if(v.z>=1)continue
          for(const sign of [-1,1])rect(c,w*(1+v.x)/2+sign*8,h*(1-v.y)/2,sign*11,2,mint)
        }
      }
    }
    return
  }
  if(r.circuit&&a.v?.type==='jet'&&!a.seat){
    circuitHud(c,m,w,h,camera,T)
    return
  }
  text(c,'TRAINING RANGE',w/2,25,gold,12)
  const pilot=a.v?.air&&!a.seat,gates=r.gates.filter(g=>g.passed).length
  text(c,count(r.hits,'HIT')+'     /     '+count(r.shots,'SHOT')+'     /     '+(pilot?gates+' / '+r.gates.length+' GATES':count(r.bulls,'BULLSEYE')),w/2,46,mint,compact?11:13)
  if(pilot&&m.t-r.gateTime<1.2)text(c,gates===r.gates.length?'COURSE COMPLETE':'GATE CLEARED',w/2,132,mint,15)
  if(!compact){
    rect(c,12,h-mini-75,mini,56)
    text(c,'B    Change station',24,h-mini-58,mint,13,'left')
    text(c,'T    Reset & refill',24,h-mini-36,'white',13,'left')
  }
  const reportY=pilot?148:80
  if(r.last?.end>m.t){
    // Keep the sight, muzzle and the first part of the tracer visible.
    const dz=r.last.vertical
    const correction=Math.abs(dz)>=.05?'   /   '+Math.round(Math.abs(dz)*100)+' cm '+(dz<0?'LOW':'HIGH'):''
    const width=correction?280:198
    rect(c,w/2-width/2,reportY-12,width,24)
    text(c,r.last.label+'   /   '+r.last.distance+' m'+correction,w/2,reportY,mint,13)
  }
  if(Math.abs(a.x-X)>1500||Math.abs(a.y)>1650)text(c,'RETURN TO RANGE',w/2,h*.32,gold,15)
  const v=new T.Vector3(),labels=[]
  const lane=Math.abs(a.x-X+100)<60&&a.y<85&&!a.v
  const airOnly=a.v?.type==='aa'||!a.v&&a.role===1&&a.aa&&a.slot===2
  for(const b of [...r.plates,...m.vehicles]){
    if(!b.plate&&(!b.hp||!b.targetDrone||b===a.tracking||b===tracked))continue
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
    if(pilot&&overFlightGauges(x,y,w,h))continue
    if(r.last?.end>m.t&&Math.abs(x-w/2)<168&&Math.abs(y-reportY)<24)continue
    labels.push({x,y,width})
    if(top-y>24)rect(c,x,y+10,1,top-y-13,'#eef3d994')
    rect(c,x-width*.5,y-10,width,19)
    text(c,label,x,y,b.lit>m.t?mint:b.plate?ivoryText:teamColor(vehicleTeam(b),m.team),12)
  }
  if(lane&&!airOnly&&r.group?.end>m.t)shotGroup(c,r.group,w,h)
}
const ivoryText='#fff4d9'
