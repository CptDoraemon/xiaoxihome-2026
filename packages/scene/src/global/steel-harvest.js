import {X,floor} from './steel-layout.js'

export function rng(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export const bales=[]
const scatter=rng(231)
for(const side of [-1,1]){
  for(const [x,y,r] of [[960,4.8,1.36],[948,-7,1.18],[932,9,1.1],[911,12,1.28],[896,-14,1.15]])
    bales.push({x:-side*x,y:side*y,r,yaw:side*.48,near:true})
  for(let i=0;i<66;i++){
    const x=125+scatter()*850,y=scatter()*650-325
    if(Math.abs(y)>35)bales.push({x:x*side,y,r:.95+scatter()*.38,yaw:scatter()*3})
  }
}

// A shared atlas for the cut spiral and the wrapped side. Fibres change
// length and angle gradually to keep the coil visible at grazing angles.
function straw(T){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=512
  const c=canvas.getContext('2d'),rand=rng(123)
  c.fillStyle='#d49840';c.fillRect(0,0,1024,512)
  const shades=['#915630','#b37631','#ffce64','#f4b548','#ffeb9e','#d39230']
  function fibre(x,y,a,l,width,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)
    c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  c.globalAlpha=.76
  for(let i=0;i<23000;i++){
    const x=rand()*512,y=rand()*512
    fibre(x,y,1.57+.2*(rand()-.5),5+rand()*62,.65+rand()*3,shades[i%6])
    const r=255*Math.sqrt(rand()),a=rand()*6.283
    const seam=Math.sin(.183*r-a+Math.sin(a*4)*.48+Math.sin(a*9)*.18)
    fibre(768+r*Math.cos(a),256+r*Math.sin(a),a+1.5+rand()*.48,3+rand()*16,
      .65+rand()*2,seam<-.81?'#995e2b':seam>.73?'#ffe284':shades[i%6])
  }
  for(const y of [105,403]){
    fibre(0,y,0,512,6,'#925522')
    fibre(0,y-2,0,512,3,'#ffdf99')
  }
  const tex=new T.CanvasTexture(canvas)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}
export function hayField(T,scene,day,sea){
  const geo=new T.CylinderGeometry(1,1,2,28,2)
  const {position:p,normal:n,uv}=geo.attributes
  for(let i=0;i<p.count;i++){
    const cap=Math.abs(n.getY(i))>.5,x=p.getX(i),z=p.getZ(i),y=p.getY(i)
    const a=Math.atan2(z,x),edge=Math.pow(Math.abs(y),6)
    const radius=1+.012*Math.sin(7*a)+.009*Math.sin(15*a)-.042*edge
    p.setXYZ(i,x*radius,y*(1+.012*Math.sin(11*a)*Math.hypot(x,z)),z*radius)
    uv.setX(i,(cap?.51:.01)+uv.getX(i)*.48)
  }
  geo.clearGroups()
  const map=straw(T)
  const material=new T.MeshLambertMaterial({map})
  material.onBeforeCompile=shader=>{
    day?.receive(shader,sea)
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight+=diffuseColor.rgb*(.22+.72*rim);
      #include <opaque_fragment>
    `)
  }
  const mesh=new T.InstancedMesh(geo,material,bales.length),o=new T.Object3D()
  bales.forEach(({x,y,yaw,r},i)=>{
    o.position.set(X+x,floor(X+x,y)+r*.94,-y)
    o.rotation.set(Math.PI/2,-yaw,0,'YXZ')
    o.scale.set(r,1.15*r,r);o.updateMatrix()
    mesh.setMatrixAt(i,o.matrix)
  })
  mesh.layers.enable(1);scene.add(mesh)
  return ()=>{scene.remove(mesh);mesh.dispose();geo.dispose();material.dispose();map.dispose()}
}

export function looseStraw(g){
  const rand=rng(79)
  for(const {x,y,yaw,r,near} of bales){
    if(!near)continue
    const s=Math.sin(yaw),c=Math.cos(yaw),z=floor(X+x,y)+.94*r
    g.boxGroup=x>0?810:811;g.detail=65
    for(let i=0;i<175;i++){
      const a=rand()*6.283,u=r*Math.cos(a),v=r*Math.sin(a)
      const e=(i%2?1:-1)*r*(.86+.25*rand())
      g.box(X+x+s*e+c*u,y+c*e-s*u,z+v,.012,.12+rand()*.31,.013,
        i%3?0xffda72:0xc47c27,yaw+rand()*.18-.09,rand()*.18-.09)
    }
    g.detail=0
  }
}

// One closed surface per crown. Shared vertices use the same radial warp
// on adjacent faces. Only the colour and normal change across an edge.
export function canopy(T,scene,day,sea,trees){
  const geo=new T.IcosahedronGeometry(1,2)
  const p=geo.attributes.position,colors=[]
  const tone=new T.Color(),highlight=new T.Color()
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const r=1+.13*Math.sin(7*x+3*y)*Math.cos(6*z-4*y)+.08*Math.sin(11*z+7*y-2*x)
    p.setXYZ(i,x*r*(1-.2*y),y*r,z*r*(1-.19*y))
  }
  geo.computeVertexNormals()
  for(let i=0;i<p.count;i+=3){
    const y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3
    const k=.77+.31*y+.19*Math.sin(i*8.17)
    for(let j=0;j<3;j++)colors.push(k,k*(.8+.24*y),k*(.76+.29*y))
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const material=new T.MeshLambertMaterial({vertexColors:true})
  // Retain the moving cloud cover and soften self-shadow on translucent leaves.
  material.onBeforeCompile=shader=>{
    day?.receive(shader,sea)
    shader.uniforms.leafTile={value:sea.tile}
    shader.vertexShader='varying vec3 crownPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      crownPoint=position;
    `)
    shader.fragmentShader='uniform sampler2D leafTile; varying vec3 crownPoint;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 uvLeaf=crownPoint.xz+vec2(.61,-.77)*crownPoint.y;
      float fleck=texture2D(leafTile,uvLeaf*.108).r;
      float nearLeaf=1.-smoothstep(45.,145.,length(vViewPosition));
      outgoingLight*=1.+nearLeaf*(smoothstep(.61,.88,fleck)*.48-.08);
      float rim=1.-abs(dot(normal,normalize(vViewPosition)));
      outgoingLight+=diffuseColor.rgb*(.16+.46*rim*rim);
      #include <opaque_fragment>
    `)
  }
  const regions=new Map(),o=new T.Object3D()
  for(const tree of trees){
    if(!regions.has(tree.region))regions.set(tree.region,[])
    regions.get(tree.region).push(tree)
  }
  const meshes=[]
  for(const group of regions.values()){
    const mesh=new T.InstancedMesh(geo,material,group.length)
    mesh.name='canopy'
    group.forEach(({x,y,z,h,colors,seed},i)=>{
      o.position.set(x,z+h*.76,-y)
      o.rotation.set(.08*Math.sin(seed),seed,.11*Math.cos(seed))
      o.scale.set(h*.39,h*.43,h*(.35+.044*Math.sin(seed*3)))
      o.updateMatrix()
      mesh.setMatrixAt(i,o.matrix)
      mesh.setColorAt(i,tone.set(colors[2]).lerp(highlight.set(colors[3]),.23+.21*Math.sin(seed)))
    })
    mesh.layers.enable(1);scene.add(mesh);meshes.push(mesh)
  }
  return ()=>{
    for(const mesh of meshes){scene.remove(mesh);mesh.dispose()}
    geo.dispose();material.dispose()
  }
}
