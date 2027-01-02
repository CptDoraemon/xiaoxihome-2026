import {groundContacts} from './ground-contact.js'
import {blastScars} from './blast-scars.js'
import {ruinEffects} from './ruin-effects.js'
import {treadMarks} from './tread-marks.js'
import {bales,hayField,looseStraw,rng} from './steel-harvest.js'
import {landmarks,sails} from './steel-landmarks.js'
import {clamp} from './config.js'
import {X,roads,bases,layout,bridge,floor,deckHeight} from './steel-layout.js'

export function backdrop(c,m,selected,route,w,h,{k,x,y}){
  c.fillStyle='#293e48';c.fillRect(0,0,w,h)
  c.save();c.translate(x(X),y(0));c.scale(k,-k)
  c.fillStyle='#756947';c.fillRect(-1200,-800,2400,1600)
  for(let i=-7;i<8;i++){
    c.fillStyle=i%3?'#827550':'#646443'
    c.fillRect(i*160,-800,150,1600)
  }
  for(const path of roads){
    c.beginPath();for(const p of path)c.lineTo(...p)
    c.lineWidth=14;c.strokeStyle='#ddcca1';c.stroke()
  }
  c.fillStyle='#2d333b';c.fillRect(-6,-800,12,1600)
  for(const b of layout.boxes){
    const o=m.field?.structures?.[b.structure]
    c.fillStyle=o?.gone?'#a88a68':o?.crackedAt!=null?'#f0a447':'#2d333b'
    c.fillRect(b.x-X-b.w/2,b.y-b.d/2,b.w,b.d)
  }
  if(m.field?.structures?.[bridge.structure].gone){
    c.strokeStyle='#ff5843';c.lineWidth=3/k;c.beginPath()
    for(const s of [-1,1]){c.moveTo(-10/k,s*10/k);c.lineTo(10/k,-s*10/k)}
    c.stroke()
  }
  for(const b of bases){
    c.fillStyle='#263b5677';c.beginPath();c.arc(b.x-X,0,180,0,Math.PI*2);c.fill()
    c.fillRect(b.x-X+(b.team?60:-110),-140,50,280)
  }
  for(const p of m.flags)if(p.id===route){
    c.strokeStyle='#ffe990';c.lineWidth=8;c.beginPath();c.arc(p.x-X,p.y,p.r,0,Math.PI*2);c.stroke()
  }
  for(const p of m.spots?.values()??[]){
    c.strokeStyle='#ff735e';c.lineWidth=2/k;c.beginPath();c.arc(p.x-X,p.y,7/k,0,Math.PI*2);c.stroke()
  }
  c.restore()
}
const crowns=[]
const aftermath={burn:38,drift:2.3,dust:0xc7ad88}
function draw(g,m,camera,culling,visible,t){
  sails(g,m,camera,culling,visible,t)
  if(!m||!t)return
  ruinEffects(g,m,camera,t,aftermath)
  const eye=camera.position
  // Heat fades before the smoke column. Use the break time rather than
  // emitting gameplay smoke, which would also block sight and Bot fire.
  for(const b of m.field.structures){
    const age=t-b.brokenAt
    if(!b.gone||age<.55||age>=48||Math.abs(b.x-eye.x)>610||Math.abs(b.y+eye.z)>610||!visible(b,48))continue
    const fade=clamp(Math.min(age*.65,(48-age)/16),0,1),seed=b.structure*.77
    const x=b.x+(b.fireOffset?.x??b.w*.246),y=b.y+(b.fireOffset?.y??b.d*.212)
    const z=floor(x,y),strength=b.kind==='kiln'||b.kind==='freight'?1.36:1
    for(let j=0;j<9;j++){
      const u=(age*.106+seed+j/9)%1
      if(u>age*.106)continue
      const r=(2.64+9*u)*strength
      g.puff(x+14*u*u+u*1.8*Math.sin(j*8+t),y+u*2*Math.cos(seed+j*5+t*.6),
        z+1.36+u*23*strength,r,.51*(1-u)*fade,r*1.34,u<.48?0x373039:0x655e63)
    }
  }
  // Limit flutter to the visible windward edges of real trees. Fall speed,
  // phase and colour depend only on the tree, never the simulation RNG.
  let leaves=0
  for(const o of crowns){
    if(Math.abs(o.x-eye.x)>35||Math.abs(o.y+eye.z)>35||!visible(o,19))continue
    for(let j=0;j<5;j++){
      const phase=o.seed+j*2.39,u=(t*(.103+.008*j)+phase)%1
      const x=o.x+Math.sin(phase)*3+u*6+Math.sin(t*1.5+phase)*.82
      const y=o.y+Math.cos(phase)*3+Math.sin(u*8+phase)*.94
      const z=floor(x,y)+.07+(1-u)*o.h*.69
      const r=.24*Math.min(1,u*9,(1-u)*13)
      if(r>.004){
        const tilt=Math.sin(t*3+phase)
        g.box(x,y,z,r*.65,r,r*.075,o.colors[j%3+1],phase+t,tilt,phase+t*2.4)
        if(j%2===0)g.glow(x,y,z,r*.53,r*.73,r*.085,o.colors[3],phase+t,tilt,phase+t*2.4)
      }
    }
    if((leaves+=5)>=80)break
  }
  // World-anchored seed husks catch the low sun, fading before cell edges.
  if(eye.y-floor(eye.x,-eye.z)>14)return
  for(let i=0;i<52;i++){
    const a=i*2.4
    const dx=((i*7.83+t*.74-eye.x)%28+42)%28-14
    const dy=((i*12.31+eye.z+t*.18)%28+42)%28-14
    const x=eye.x+dx,y=-eye.z+dy
    const r=.031*(1-Math.max(Math.abs(dx),Math.abs(dy))/14)*(.72+.26*Math.sin(t*2+a))
    if(r>.003)g.glow(x,y,floor(x,y)+2.51+1.74*Math.sin(a+t*.48),r,r*.66,r*.58,0xffd38b)
  }
}
export const terrain={customGround:true,finish:{grain:.18,shadowHz:60,bias:.00063},chaseNear:.32,sun:[760,174,-420],flagScale:1.8,draw,build,setup,get skyFragment(){return sky}}
function build(g){
  landmarks(g)
  for(const s of [-1,1])for(const end of [-1,1])
    g.box(X+s*1.2,end*73,8.34,.2,Math.hypot(102,8.5)-.02,.14,0x40414a,0,-end*Math.atan2(8.5,102))
  for(let y=-800;y<800;y+=4){
    g.structure=Math.abs(y)<=20?{id:bridge.structure,layer:'body'}:null
    const z=t=>floor(X,t)+deckHeight(X,t)
    const slope=Math.atan2(z(y+4)-z(y),4)
    for(const s of [-1,1]){
      if(!y)g.box(X+s*1.2,0,12.59,.2,43.98,.14,0x40414a)
      if(Math.abs(y+2)>124)g.box(X+s*1.2,y+2,(z(y)+z(y+4))*.5+.09,.2,3.99/Math.cos(slope),.14,0x40414a,0,slope)
    }
    g.box(X,y,z(y)+.005,4,.55,.105,0x594239,0,Math.atan2(z(y+.25)-z(y-.25),.5))
  }
  g.structure=null
  harvest(g)
}


// A low break in the cloud deck lights the stubble, leaving the peaks in cool haze.
const sky=`
float clouds(vec2 p){
  return noiseAt(p)*.5+noiseAt(p*2.15)*.26+noiseAt(p*4.7)*.15+noiseAt(p*10.4)*.09;
}
void main(){
  vec3 d=normalize(ray);
  float h=max(0.,d.y),a=atan(d.x,d.z);
  float s=max(0.,dot(d,normalize(vec3(.76,.174,-.42))));
  vec3 col=mix(vec3(.9,.765,.55),vec3(.245,.379,.48),smoothstep(.01,.38,h));
  vec2 uv=d.xz/(h+.065)*3.1+vec2(time*.016,37.);
  float n=clouds(uv)+.07*clouds(uv*22.);
  float bank=smoothstep(.055,.19,h+.19*(n-.52));
  vec3 cloud=mix(vec3(.22,.29,.37),vec3(.027,.04,.075),smoothstep(.25,.70,n));
  cloud+=vec3(.22,.15,.081)*pow(s,7.)*(1.-smoothstep(.13,.26,h));
  col=mix(col,cloud,bank);
  col+=vec3(.92,.50,.17)*(pow(s,18.)*.45+pow(s,540.)+3.*smoothstep(.9996,.99985,s));
  float ridge=.012+.066*clouds(vec2(a*7.,4.))+.005*noiseAt(vec2(a*135.,0.));
  vec3 peak=mix(vec3(.54,.53,.56),vec3(.27,.29,.36),smoothstep(-.02,.06,d.y));
  col=mix(peak,col,smoothstep(ridge-.002,ridge+.001,d.y));
  float hill=.045*clouds(vec2(a*8.,64.));
  col=mix(vec3(.25,.28,.34),col,smoothstep(hill-.002,hill+.001,d.y));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`
function fields(T){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const c=canvas.getContext('2d'),rand=rng(711)
  c.translate(1024,1024);c.scale(.8,-.8)
  c.fillStyle='#a58b4b';c.fillRect(-1280,-1280,2560,2560)
  for(let i=-8;i<8;i++)for(let j=-8;j<8;j++){
    c.save();c.translate(i*160,j*160)
    c.fillStyle=['#e3c878','#b8934a','#cdb269','#dcbd71','#ad9c57','#d9bc65'][Math.floor(rand()*6)]
    c.fillRect(0,0,160,160)
    if(rand()<.4){c.translate(0,160);c.rotate(-Math.PI/2)}
    for(let k=0;k<160;k+=3){
      c.fillStyle=k%30===0?'#70553544':'#f8df9a40';c.fillRect(k,0,1,160)
    }
    c.restore()
  }
  c.fillStyle='#877869'
  c.fillRect(-123,-125,246,250)
  c.fillRect(-129,-580,258,153)
  c.fillStyle='#4b4948'
  for(const s of [-1,1])for(const off of [30,59])c.fillRect(s*off-2,-112,4,224)
  for(const yard of [0,-502]){
    c.save();c.translate(0,yard)
    for(let i=0;i<1100;i++){
      c.fillStyle=i%2?'#e6d1ab13':'#1d223418'
      c.fillRect(rand()*238-119,rand()*148-74,3+rand()*10,.6+rand()*2.5)
    }
    for(const s of [-1,1]){
      c.fillStyle='#f5cd71'
      for(let j=-12;j<=12;j++)c.fillRect(j*10,14*s,6,1)
      for(let j=0;j<7;j++)c.fillRect((67+j*6)*s,-30,1.26,13)
    }
    c.restore()
  }
  for(const [width,color] of [[22,'#8b794d'],[18,'#bea578'],[12,'#a28c64'],[6,'#bda272']]){
    c.lineWidth=width;c.strokeStyle=color;c.lineJoin='round'
    for(const path of roads){
      c.beginPath();for(const p of path)c.lineTo(...p);c.stroke()
    }
  }
  for(let i=0;i<4000;i++){
    const x=rand()*2300-1150,y=(rand()-.5)*24
    c.fillStyle=i%3?'#59413c23':'#ffd78a23'
    c.fillRect(x,y,rand()*6,rand()*1.35)
  }
  c.fillStyle='#605562';c.fillRect(-5,-900,10,1800)
  for(const s of [-1,1]){
    c.fillStyle='#575c65';c.fillRect(s*1122-26,-160,52,320)
    c.fillStyle='#eadfba'
    for(let j=-145;j<150;j+=18)c.fillRect(s*1122-1,j,2,9)
  }
  // Baked contact tones hold distant objects to the ground beyond the sun pass.
  for(const {x,y,r} of bales){
    c.fillStyle='#51374970';c.beginPath();c.ellipse(x-r*1.5,y-r*.85,r*3,r*1.35,.5,0,6.283);c.fill()
  }
  for(const b of layout.boxes){
    if(['ramp','bridge','pier'].includes(b.kind))continue
    for(let i=0;i<5;i++){
      c.fillStyle='#35293823'
      c.fillRect(b.x-X-b.w/2-i,b.y-b.d/2-i,b.w+2*i,b.d+2*i)
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}
function setup(T,scene,ambient,sun,reduced,{day,sea}){
  scene.fog.color.set(0x9999aa);scene.fog.density=.00105
  ambient.color.set(0xdce5ff);ambient.groundColor.set(0x9282a0);ambient.intensity=1.72
  sun.color.set(0xffe3a7);sun.intensity=3.75
  // Preserve the original 8 m grid over playable hills. The flat apron
  // and distant scenery share boundary vertices with the inner grid.
  const geo=new T.PlaneGeometry(304,272,304,272).rotateX(-Math.PI/2)
  const {position:pos,uv}=geo.attributes
  const stretch=(v,n,stride)=>8*clamp(v,-n,n)+Math.sign(v)*Math.max(0,Math.abs(v)-n)*stride
  for(let i=0;i<pos.count;i++){
    const x=stretch(pos.getX(i),128,64),y=stretch(-pos.getZ(i),112,48)
    pos.setXYZ(i,x,floor(X+x,y)-.04,-y)
    uv.setXY(i,.5+x/5120,.5+y/4096)
  }
  geo.computeVertexNormals()
  const releaseHay=hayField(T,scene,day,sea)
  const map=fields(T)
  map.repeat.set(2,1.6);map.offset.set(-.5,-.3)
  const material=new T.MeshLambertMaterial({map})
  material.onBeforeCompile=shader=>{
    if(day){
      day.receive(shader,sea)
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 drift=(p*.006+vec2(-coverTime*.059,coverTime*.013))/256.;
        float shade=smoothstep(.32,.75,texture2D(straw,drift).r*.72+texture2D(straw,drift*2.7).r*.28);
        outgoingLight*=mix(vec3(1.035,1.02,1.),vec3(.69,.76,.93),shade);
        outgoingLight=mix(outgoingLight,vec3(.099,.082,.147),.93*(1.-lightFactor));
        #include <opaque_fragment>
      `)
    }
    shader.uniforms.straw={value:sea.tile}
    shader.fragmentShader='uniform sampler2D straw;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 p=vMapUv*2560.;
      vec4 fibre=texture2D(straw,p*vec2(.045,.013));
      float stalk=fibre.r;
      float grainDetail=texture2D(straw,p*.061).r;
      float row=sin(p.y*14.+texture2D(straw,p*.0005).r);
      float edge=abs(p.y-1280.);
      float track=abs(edge-1.7);
      float tread=1.-smoothstep(.26,.44,track+.12*grainDetail);
      float notch=sin((p.x+.4*track)*21.)*(1.-smoothstep(.04,.36,fwidth(p.x)));
      diffuseColor.rgb*=1.-tread*(.16+.13*notch);
      float grit=fibre.g;
      float mottling=texture2D(straw,p*.0037).r;
      float verge=smoothstep(7.,11.,edge+2.8*mottling+stalk);
      float dust=.6*grainDetail+.4*grit;
      diffuseColor.rgb*=.78+.42*dust+.14*mottling;
      diffuseColor.rgb+=vec3(.046,.036,.028)*smoothstep(.76,.84,dust);
      vec2 yard=abs(p-1280.);
      float pad=(1.-smoothstep(115.,123.,yard.x))*(1.-smoothstep(105.,121.,yard.y));
      vec2 seam=abs(fract(p/7.)-.5);
      float joint=1.-smoothstep(.003,.014,min(seam.x,seam.y));
      diffuseColor.rgb*=1.-pad*.28*joint*(1.-smoothstep(.06,.42,fwidth(p.y)));
      diffuseColor.rgb+=.065*(fibre.b-.5);
      diffuseColor.rgb*=1.-.22*(1.-verge)*smoothstep(.51,.94,mottling);
      diffuseColor.rgb*=.81+.38*stalk+.055*row*(1.-smoothstep(.04,.32,fwidth(p.y)));
    `)
  }
  const ground=new T.Mesh(geo,material)
  ground.position.x=X;scene.add(ground)
  // Sample the very triangles used by the ground, including the stretched
  // edges. The analytic collision height can differ on the crest of a hill.
  function roadHeight(x,y){
    const column=152+clamp((x-X)/8,-128,128)+Math.sign(x-X)*Math.max(0,Math.abs(x-X)-1024)/64
    const row=136-y/8
    const i=Math.floor(column),j=Math.floor(row),a=column-i,b=row-j
    if(i<0||i>=304||j<0||j>=272)return floor(x,y)
    const k=i+305*j
    return a+b<1?pos.getY(k)*(1-a-b)+pos.getY(k+1)*a+pos.getY(k+305)*b:
      pos.getY(k+306)*(a+b-1)+pos.getY(k+1)*(1-b)+pos.getY(k+305)*(1-a)
  }
  function raised(x,y){
    const grade=4+deckHeight(X,y)
    if(Math.abs(y)<=124)return grade
    return grade+(roadHeight(x,y)-grade)*clamp((Math.abs(y)-124)/4,0,1)
  }
  function tankSurface(v){
    if(v.deckFall)return null
    return v.z>0||Math.abs(v.x-X)<8&&Math.abs(Math.abs(v.y)-124)<4?raised:roadHeight
  }
  const contact=groundContacts(T,scene,tankSurface,26)
  const tracks=treadMarks(T,scene,roadHeight)
  const scars=blastScars(T,scene,roadHeight,e=>Math.abs(e.z-floor(e.x,e.y))<1.1&&
    !(Math.abs(e.x-X)<8&&Math.abs(e.y)>22&&Math.abs(e.y)<124))
  return {tankSurface,update(camera,frustum,m){
    contact.update(camera,frustum,m)
    tracks.update(camera,frustum,m)
    scars.update(m)
  },dispose(){contact.dispose();scars.dispose();tracks.dispose();releaseHay();scene.remove(ground);map.dispose();geo.dispose();material.dispose()}}
}


function harvest(g){
  const rand=rng(51),leafRand=rng(508),collect=!crowns.length
  // Keep scarlet trees in two stands. Dark trunks and olive crowns separate fields.
  function tree(x,y,red){
    x+=X
    g.region=Math.floor((x-X)/490)+','+Math.floor(y/450)
    const z=floor(x,y),h=8+rand()*11
    const olive=!red&&rand()<.19
    const colors=red?[0x7a2b22,0xd4471a,0xfd5721,0xff9556]:
      olive?[0x414032,0x686334,0x929147,0xaca653]:[0x93571c,0xd69223,0xe8b030,0xffdc67]
    if(collect&&!olive)crowns.push({x,y,z:0,h,colors,seed:crowns.length*.731})
    g.cone(x,y,z+h*.32,1.05,1.05,h*.74,0x513635)
    for(let i=0;i<7;i++){
      const a=i*2.4,r=i===6?0:h*(.09+rand()*.12)
      const u=x+r*Math.cos(a),v=y+r*Math.sin(a),w=z+h*(i===6?.94:.53+rand()*.27)
      g.rock(u,v,w,h*.47,h*.48,h*.59,colors[i===6?2:i%3],a,rand(),rand())
      if(i%2)g.detail=260
      g.rock(u+h*.09,v+.8,w+h*.13,h*.26,h*.25,h*.24,colors[3],a)
      g.detail=0
      if(i<4){
        g.boxGroup=g.region
        g.detail=230
        const len=Math.hypot(r,w-z-h*.32)
        g.box((x+u)/2,(y+v)/2,(w+z+h*.32)/2,.24,len,.28,0x493132,Math.PI/2-a,Math.atan2(w-z-h*.32,r))
        g.detail=0
      }
    }
    g.boxGroup='leaf'+Math.floor((x-X)/180)+','+Math.floor(y/180)
    g.detail=150
    for(let i=0;i<24;i++){
      const a=i*2.4,u=x+h*.26*Math.cos(a),v=y+h*.26*Math.sin(a),w=z+h*(.6+rand()*.29)
      const t=rand()
      for(let j=0;j<3;j++){
        g.box(u+leafRand()*.9,v+leafRand()*.8,w+leafRand()*.74,.36,.32,.095,
          colors[1+(i+j)%3],a+t,leafRand()*2,leafRand())
      }
    }
    g.detail=0;g.region=null
  }
  for(const s of [-1,1]){
    for(let j=0;j<95;j++){
      const x=s*(84+j*11)
      tree(x,s*(230+46*Math.sin(j*.14)+rand()*24),false)
      tree(x,s*(662+rand()*55),false)
      if(j%3===0)tree(x,-s*(324+rand()*22),false)
    }
    for(let i=0;i<57;i++){
      const side=i<26?s:-s
      const x=880-i%26*5+rand()*6
      tree(-s*x,side*(20+rand()*24+(880-x)*.19),i>1&&i<23)
    }
    for(let j=0;j<45;j++)tree(s*(1150+rand()*33),j*36-800,false)
  }
  const hedge=rng(777)
  for(const side of [-1,1]){
    for(const [u,v,n] of [[190,560,11],[83,610,13],[680,114,16],[215,-566,11],[210,180,14]]){
      for(let i=0;i<n;i++){
        const x=side*(u+i*8+hedge()*3),y=v+hedge()*17
        if(i%3!==0)tree(x,y,false)
        for(let j=0;j<3;j++){
          const dx=X+x+hedge()*5,dy=y-5+hedge()*5
          g.rock(dx,dy,floor(dx,dy)+.38,3+hedge()*3,4,1.4+hedge()*1.1,[0x9f7332,0xb28429,0x6d672a][j],i)
        }
      }
    }
  }
  looseStraw(g)
  // Short broken stalks and curled leaves in locally culled verge batches.
  const litter=rng(8976)
  g.detail=62
  for(const path of roads){
    for(let j=1;j<path.length;j++){
      const [a,b]=path[j-1],[u,v]=path[j],length=Math.hypot(u-a,v-b)
      const dx=(u-a)/length,dy=(v-b)/length
      for(let d=0;d<length;d+=1.35+litter()*2){
        const side=litter()<.5?-1:1,off=side*(8.4+litter()*5)
        const x=X+a+dx*d-dy*off,y=b+dy*d+dx*off
        if(Math.abs(x-X)<130&&Math.abs(y)<125)continue
        g.boxGroup='verge'+Math.floor((x-X)/108)+','+Math.floor(y/108)
        const z=floor(x,y)
        for(let k=0;k<3;k++){
          const h=.09+litter()*.19
          g.box(x+k*.075,y+litter()*.17,z+h*.4,.026,.024,h, k===1?0xa97638:0xe6ca7d,0,litter()-.5,.19*k)
        }
        if(litter()<.32){
          const angle=litter()*6.28,l=x+dy*off*.26,r=y-dx*off*.26,t=floor(l,r)
          for(const f of [-1,1])g.box(l+Math.cos(angle)*f*.043,r-Math.sin(angle)*f*.043,t+.015,
            .103,.214,.016,f===1?0xb88026:0xe2ab38,angle,0,f*.31)
        }
      }
    }
  }
  g.detail=0
  for(const s of [-1,1]){
    for(let i=0;i<7;i++){
      const x=-(970-i*5)*s,y=14*s,z=floor(X+x,y)
      g.box(X+x,y,z+.78,.17,.2,1.7,0x644332)
      if(i<6)for(const h of [.55,1.17])g.box(X+x+2.5*s,y,z+h,5.2,.12,.2,0x98714a)
    }
    g.boxGroup=s*700
    g.detail=88
    for(let i=0;i<2000;i++){
      const x=X-s*(891+rand()*93),y=(rand()-.5)*65,z=floor(x,y)
      if(Math.abs(y)<8&&i%3===0)g.rock(x,y,z+.02,.13,.23,.03,i%2?0xb54a23:0xefaf28,rand()*5)
      else if(Math.abs(y)>4)g.box(x,y,z+.1,.032,.04,.19+rand()*.23,0xe6c57a,0,rand()*.36)
    }
    g.detail=0
  }
  // Narrow wheat strips along the approach, with heads leaning in the wind.
  const fieldRand=rng(248)
  for(const side of [-1,1])for(const edge of [-1,1]){
    g.boxGroup=side*80+edge
    g.detail=120
    for(let i=0;i<1450;i++){
      const x=X+side*(867+fieldRand()*109),y=edge*(10+fieldRand()*6.2)
      const z=floor(x,y),h=.34+fieldRand()*.46
      g.box(x,y,z+h/2,.034,.034,h,0xbe983c,0,.17)
      g.box(x,y+h*.1,z+h,.06,.05,.19,i%3?0xffce60:0xffe899,0,.38)
    }
  }
  g.detail=0
}
