import {deck,dist,carrier,coast} from './config.js'
import {ground} from './elevation.js'

// Two fixed-size rings in a single draw. Stamp geometry only when a wheel
// advances or a blast arrives. The shader fades out old marks on match time.
export function residue(T,scene,tile){
  const cells=9,scars=40,segments=768,per=(cells+1)**2,offset=per*scars
  const capacity=offset+segments*8
  const g=new T.BufferGeometry(),indices=[]
  const pos=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage)
  const info=new T.BufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',pos);g.setAttribute('stamp',info)
  const quad=(i,s)=>indices.push(i,i+1,i+s,i+1,i+1+s,i+s)
  for(let i=0;i<scars;i++)for(let y=0;y<cells;y++)for(let x=0;x<cells;x++)quad(i*per+y*(cells+1)+x,cells+1)
  for(let i=0;i<segments*2;i++)quad(offset+4*i,2)
  g.setIndex(indices)
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    uniforms:{clock:{value:0},grain:{value:tile}},
    vertexShader:`
      attribute vec4 stamp;
      varying vec4 mark;
      varying vec2 site;
      void main(){
        site=position.xz;
        mark=stamp;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float clock;
      uniform sampler2D grain;
      varying vec4 mark;
      varying vec2 site;
      void main(){
        float age=clock-mark.w;
        bool scar=mark.z<1.5;
        float fade=1.-smoothstep(scar?58.:16.,scar?76.:24.,age);
        if(fade<=.0||age<0.)discard;
        float grit=texture2D(grain,site*.035).r;
        vec3 color=vec3(.041,.024,.013);
        float alpha;
        if(scar){
          float r=length(mark.xy)+.21*(texture2D(grain,site*.007).r-.5)+.088*(grit-.5);
          float ridge=1.-smoothstep(.03,.18,abs(r-.57));
          color=mix(vec3(.009,.008,.006),vec3(.152,.093,.041),ridge*grit);
          alpha=(1.-smoothstep(.34,.96,r))*(.94-.21*grit);
        }else{
          float edge=abs(mark.x);
          float bar=fract(mark.y+abs(mark.x)*.26);
          float tread=mark.z<2.5?1.-smoothstep(.46,.56,bar):smoothstep(.17,.44,abs(fract(mark.x*2.)-.5));
          alpha=(.29+.29*tread)*(1.-smoothstep(.7,1.,edge))*(1.-.42*grit);
        }
        gl_FragColor=vec4(color,alpha*fade);
        #include <colorspace_fragment>
      }`
  })
  const mesh=new T.Mesh(g,mat)
  mesh.name='residue';mesh.frustumCulled=false;mesh.renderOrder=-1
  scene.add(mesh)
  let fx,seen,last,scar=0,track=0,expiry=0
  function put(i,x,y,u,v,type,t,lift=0){
    const runway=Math.abs(x-100)<162.5&&Math.abs(y+350)<12.5
    const height=deck({x,y})?Math.abs(y-carrier.y-carrier.runwayY)<carrier.runwayWidth/2?.089:.049:runway?.104:-.018
    pos.setXYZ(i,x,ground(x,y)+height+lift,-y)
    info.setXYZW(i,u,v,type,t)
  }
  function dirty(i,n){
    for(const a of [pos,info]){
      a.addUpdateRange(i*a.itemSize,n*a.itemSize)
      a.needsUpdate=true
    }
  }
  function crater(e){
    const {x,y,r,time}=e
    if(e.sea||Math.abs(e.z-ground(x,y))>Math.min(3.4,r*.59))return
    const start=(scar++%scars)*per,size=r*.84
    const soft=!deck(e)&&coast(e)>5&&!(Math.abs(x-100)<165&&Math.abs(y+350)<14)
    let i=start
    for(let j=0;j<=cells;j++)for(let k=0;k<=cells;k++){
      const u=k*2/cells-1,v=j*2/cells-1
      const rim=Math.max(0,1-5*Math.abs(Math.hypot(u,v)-.55))
      put(i++,x+u*size,y+v*size,u,v,1,time,soft?rim*size*.041:0)
    }
    dirty(start,per)
    expiry=Math.max(expiry,time+76)
  }
  function tread(v,t){
    if(v.type!=='tank'&&v.type!=='jeep')return
    if(!v.hp||!ground(v.x,v.y)){last.delete(v);return}
    const tank=v.type==='tank',w=tank?.41:.166,dx=tank?1.48:1.09
    const a=last.get(v),d=a?dist(a,v):Infinity
    if(d<.94)return
    const next={x:v.x,y:v.y,s:Math.sin(v.yaw),c:Math.cos(v.yaw),u:0}
    last.set(v,next)
    if(d>5||next.s*a.s+next.c*a.c<.53)return
    const start=offset+(track++%segments)*8
    next.u=a.u+d*(tank?2.39:4.2)
    let i=start
    for(const side of [-1,1])for(const point of [a,next])for(const edge of [-1,1]){
      const shift=side*dx+edge*w
      put(i++,point.x+point.c*shift,point.y-point.s*shift,edge,point.u,tank?2:3,t)
    }
    dirty(start,8)
    expiry=Math.max(expiry,t+24)
  }
  function update(m){
    if(fx!==m.fx){
      fx=m.fx;seen=new WeakSet();last=new WeakMap()
      if(scar||track){pos.array.fill(0);dirty(0,capacity)}
      scar=track=expiry=0
    }
    if(fx){
      for(const e of fx.events)if(e.kind==='blast'&&e.time<=m.t&&!seen.has(e)){
        crater(e);seen.add(e)
      }
      for(const v of m.vehicles)tread(v,m.t)
    }
    mat.uniforms.clock.value=m.t
    mesh.visible=expiry>m.t
  }
  return {update,dispose(){g.dispose();mat.dispose()}}
}
