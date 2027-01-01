import {X} from './lemon-data.js'
import {north,south,floor} from './lemon-layout.js'
import {docked} from './lemon-quay.js'

// East, north, heading. All the moorings and volcanic stacks lie outside
// the walkable shore. These coordinates anchor the models and their wash.
export const moorings=[[2,-92,.2],[18,-95,.2],[42,-99,1.2],[66,-147,.1],
  [-72,96,1.1],[-95,103,.1],[-50,109,1.2],[-88,149,.5],[-162,142,2],[-220,139,.2]]
const sloops=[[-146,97,.47],[-167,124,2.92],[39,-129,.65]]
const stacks=[[-137,77,9.4,6.7,8.7],[-128,79,5.7,5.1,4.1],[-119,85,4.6,3.5,6.2],
  [-106,83,2.6,2.1,1.89],[-68,76,6.7,5.4,4.1],[-132,69,5,4.2,4.86],
  [-49,-101,8,6,6.8],[-41,-99,3.94,4.7,3.54],[86,-91,6,3.3,4.14]]

// Build the offshore silhouettes once. The mirror uses the same triangles
// below the sea plane, with coarser stand-ins for distant cabin fittings.
export function anchorage(T,group,context){
  const {sea}=context
  const pos=[],rgb=[],uv=[],c=new T.Color(),reefs=[]
  // End each basalt face at the waterline. The sea is drawn by the
  // horizon shader, so a whole boulder would show through below y=0.
  for(const side of [-1,1])for(let u=-155;u<158;u+=3){
    const v=side>0?north(u):south(u)
    const h=floor(X+u,v)
    reefs.push([u,v,5.42,5.33,h*(.713+.107*Math.cos(u*3.5))])
    if(u%4===0&&(side>0||u< -9||u>27))
      reefs.push([u,v+side*(6.1+2.4*Math.sin(u)),3.46,3.15,1.87+1.24*Math.cos(u*1.76)])
  }
  let seed=893
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function tri(a,b,d,color){
    c.setHex(color)
    for(const [x,y,z,k=1] of [a,b,d]){
      pos.push(x,z,-y)
      rgb.push(c.r*k,c.g*k,c.b*k)
    }
  }
  function band(a,b,color){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      tri(a[i],a[j],b[i],color)
      tri(b[i],a[j],b[j],color)
    }
  }
  const navy=0x213c65,ivory=0xfff2da,teak=0x854c36
  // Faceted basalt, an iron-rich seam and a salt-stained water line.
  for(const [x,y,w,d,h] of [...stacks,...reefs]){
    const count=w>5.43?17:8
    const rim=Array.from({length:count},(_,i)=>{
      const a=i*Math.PI*2/count,r=.79+.28*rand()
      return [w*r*Math.cos(a),d*r*Math.sin(a),.69+.29*rand()]
    })
    let last
    for(const [t,r,color] of [[0,1,0],[.082,.94,0x292639],[.32,.794,0x4c4152],
      [.354,.763,0x75535a],[.72,.494,0x504755],[.915,.31,0x735564],[1,.11,0x69515a],[1.02,0,0x886a5d]]){
      const next=rim.map(([u,v,k])=>{
        const q=r*(.84+rand()*.29)
        return [x+u*q-w*t*.197,y+v*q+d*t*.098,h*t*(k+r*.04*rand()),.71+.43*rand()]
      })
      if(last)band(last,next,color)
      last=next
    }
  }
  function outline(x,y,a,w,d,z){
    const s=Math.sin(a),c=Math.cos(a)
    return [[0,1],[-.77,.64],[-1,.05],[-.79,-.89],[0,-1],[.79,-.89],[1,.05],[.77,.64]]
      .map(([u,v])=>[x+u*w*c+v*d*s,y-u*w*s+v*d*c,z])
  }
  for(const [x,y,a] of sloops){
    const edge=(t,z)=>outline(x,y,a,1.72*t,5.45*t,z)
    band(edge(.86,0),edge(.916,.37),navy)
    band(edge(.916,.37),edge(.953,.53),0xb7412a)
    band(edge(.953,.53),edge(1,1.13),ivory)
    band(edge(1,1.13),edge(0,1.21),teak)
    // Stitched panels from boom to head, with a leeward curve.
    const point=(u,v,z)=>[x+Math.cos(a)*u+Math.sin(a)*v,y-Math.sin(a)*u+Math.cos(a)*v,z]
    const mast=outline(x,y,a,.095,.095,1.11)
    band(mast,outline(x,y,a,.086,.086,12.42),teak)
    for(const side of [-1,1]){
      const sail=(j,k)=>{
        const t=j/12,f=k/5
        return point(.82*Math.sin(f*Math.PI)*(1-t),side*(.115+(1-t)*f*4.49),
          (side<0?2.43:1.36)+t*(side<0?9.67:9.07)+f*.48*(1-t))
      }
      for(let j=0;j<12;j++)for(let k=0;k<5;k++){
        const color=j===1||j===10?(side<0?navy:0xd46839):j%3?ivory:0xecd3b6
        tri(sail(j,k),sail(j+1,k),sail(j,k+1),color)
        tri(sail(j,k+1),sail(j+1,k),sail(j+1,k+1),color)
      }
    }
  }
  // Separate hulls at the quay share a moving parent with their fittings.
  const berths=[...moorings.slice(0,2),[6,-113,Math.PI/2]]
  const port=docked(T,group,context,berths)
  const vessels=moorings.slice(2),floating=[]
  for(const item of [...vessels,...berths]){
    const [x,y,a]=item,slot=berths.indexOf(item),begin=pos.length
    const ferry=y===-113
    function hull(factor,z){
      const w=factor*(ferry?4.13:1.367),d=factor*(ferry?12.76:3.84)
      const cs=Math.cos(a),sn=Math.sin(a)
      return [[0,1.08],[-.75,.94],[-.956,.865],[-1,.708],[-1,-.85],[-.94,-.931],
        [.94,-.931],[1,-.85],[1,.708],[.956,.865],[.75,.94]].map(([u,v])=>
        [x+u*w*cs+v*d*sn,y-u*w*sn+v*d*cs,z*(ferry?2.27:1)])
    }
    band(hull(.876,0),hull(.91,.141),0xa63824)
    band(hull(.91,.141),hull(.98,.766),ferry?navy:ivory)
    band(hull(.98,.766),hull(1,.824),ferry?ivory:navy)
    band(hull(1,.824),hull(1,.886),ferry?navy:0xc77e43)
    band(hull(1,.886),hull(0,.886),ferry?navy:teak)
    if(slot!==-1){
      const count=(pos.length-begin)/3
      if(ferry){
        const deck=(u,v,z)=>outline(x,y,a,u,v,z)
        band(deck(3.63,10.9,2),deck(3.63,10.9,2.54),ivory)
        band(deck(2.9,8.7,2.54),deck(2.9,8.7,4.86),ivory)
        band(deck(1.24,1.37,4.86),deck(1.24,1.37,8.94),0xe06928)
      }else band(outline(x,y,a,.98,1.25,.84),outline(x,y,a,.98,1.25,2.42),ivory)
      const hullGeometry=new T.BufferGeometry()
      hullGeometry.setAttribute('position',new T.Float32BufferAttribute(pos.splice(begin),3))
      hullGeometry.setAttribute('color',new T.Float32BufferAttribute(rgb.splice(begin),3))
      hullGeometry.translate(-x,0,y);hullGeometry.computeVertexNormals()
      floating.push([port.crafts[slot].root,hullGeometry,count])
    }
  }
  const solid=pos.length/3
  for(const [x,y,a] of vessels){
    const scale=y===-113?3:1
    const shape=(w,d,z)=>outline(x,y,a,w*scale,d*scale,z*scale)
    band(shape(1,1.28,.8),shape(1,1.28,2.33),navy)
    band(shape(.067,.067,2.3),shape(.067,.067,6.38),teak)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.computeVertexNormals()
  const mirrorGeometry=g.clone()
  g.setDrawRange(0,solid)
  const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const uniforms={clock:sea.time,tile: {value:sea.tile}}
  const mirror=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      varying vec3 world,paint;
      void main(){
        paint=color;
        world=(modelMatrix*vec4(position,1.)).xyz;
        world.y=position.y==0.?0.:-max(0.,world.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      uniform sampler2D tile;
      uniform float clock;
      varying vec3 world,paint;
      void main(){
        vec3 ray=world-cameraPosition;
        vec2 surface=cameraPosition.xz-ray.xz*cameraPosition.y/min(-.01,ray.y);
        vec2 waves=texture2D(tile,(surface*vec2(2.36,.69)+clock*.44)/256.).gb-.5;
        float ripple=.54+.43*sin((world.y+waves.y)*15.+clock*2.18);
        float fade=exp(world.y*.253)*(1.-smoothstep(143.,304.,length(ray)));
        vec3 tint=mix(vec3(.014,.045,.115),paint,.27);
        gl_FragColor=vec4(tint,fade*(.13+.58*ripple)*smoothstep(-.43,.035,waves.x));
        #include <colorspace_fragment>
      }`
  })
  // Each patch is a small world-space ellipse, clipped by the actual boats
  // and rocks in the depth buffer. No extra screen pass or reflection target.
  pos.length=0
  for(const [x,y,w,d,a] of [...[...stacks,...reefs].map(([u,v,w,d])=>[u,v,w,d,0]),
    ...moorings.map(([u,v,a])=>[u,v,1.42,3.83,a]),...sloops.map(([u,v,a])=>[u,v,1.66,5.12,a]),
    [6,-113,4.08,11.68,Math.PI/2]]){
    for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]]){
      const i=u*(w+2.4),j=v*(d+2.4)
      pos.push(x+i*Math.cos(a)+j*Math.sin(a),.009,-y+i*Math.sin(a)-j*Math.cos(a))
      uv.push(i/w,j/d)
    }
  }
  const waterline=new T.BufferGeometry()
  waterline.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  waterline.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const foam=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 radius,point;
      void main(){
        radius=uv;
        vec4 world=modelMatrix*vec4(position,1.);
        point=world.xz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      uniform float clock;
      uniform sampler2D tile;
      varying vec2 radius,point;
      void main(){
        vec2 t=texture2D(tile,(point*1.64+clock*.291)/256.).rg;
        float r=length(radius)+.18*(t.r-.5)+.038*sin(clock*1.65+t.g*4.);
        float foam=(1.-smoothstep(.021,.179,abs(r-1.)))*smoothstep(.24,.81,t.g);
        float fade=(1.-smoothstep(1.,1.25,r))*(1.-smoothstep(1.12,1.23,length(radius)));
        gl_FragColor=vec4(mix(vec3(.003,.094,.164),vec3(.93,.99,1.),foam),fade*.66);
        #include <colorspace_fragment>
      }`
  })
  const assets=[[g,stone],[mirrorGeometry,mirror],[waterline,foam]]
  for(const [geometry,material] of assets){
    const mesh=new T.Mesh(geometry,material)
    mesh.position.x=X;group.add(mesh)
  }
  // Pin only the keel edge to the shader ocean. The gunwale, superstructure
  // and underwater mirror otherwise follow the very same transform.
  const hullPaint=stone.clone()
  hullPaint.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`
      vec4 site=modelMatrix*vec4(transformed,1.);
      site.y=position.y==0.?0.:max(0.,site.y);
      vec4 mvPosition=viewMatrix*site;
      gl_Position=projectionMatrix*mvPosition;`)
  }
  const shapes=[]
  for(const [parent,shape,count] of floating){
    const reflection=shape.clone()
    shape.setDrawRange(0,count)
    shapes.push(shape,reflection)
    const image=new T.Mesh(reflection,mirror)
    image.frustumCulled=false
    parent.add(new T.Mesh(shape,hullPaint),image)
  }
  return {update:port.update,dispose(){
    for(const [geometry,material] of assets){geometry.dispose();material.dispose()}
    for(const shape of shapes)shape.dispose()
    hullPaint.dispose();port.dispose()
  }}
}
