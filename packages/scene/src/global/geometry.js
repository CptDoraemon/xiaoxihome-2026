import {fireMaterials,sparkQuads} from './wreck-fire.js'
import {flashMaterial} from './flash.js'
import {particles} from './particles.js'
import {tuft,wind} from './foliage.js'
import {breakables} from './breakables.js'
import {structuralDamage} from './structural-damage.js'
import {rotorMaterial} from './rotorcraft.js'

// Local model axes are right, forward, up. Each dimension is a full extent,
// including diameters. All scene resources belong to this game session.
function frond(T){
  const g=new T.BufferGeometry(),vertices=[],faces=[]
  for(let i=0;i<6;i++){
    const u=i/5,w=(.12+.4*Math.sin(Math.PI*u))*(i===5?.04:1)
    const h=.52*Math.sin(u*2.95)-.57*u*u
    vertices.push(-w,h-.14*w,-u,0,h,-u,w,h-.25*w,-u)
    if(i===5)break
    for(let j=0;j<2;j++){
      const k=i*3+j
      faces.push(k,k+1,k+3,k+1,k+4,k+3)
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setIndex(faces)
  // Each leaf uses one folded surface, visible from either side.
  const leaf=g.toNonIndexed()
  leaf.computeVertexNormals()
  return leaf
}
function slope(T){
  const g=new T.BoxGeometry(),pos=g.attributes.position
  for(let i=0;i<pos.count;i++)if(pos.getY(i)>0){
    pos.setX(i,pos.getX(i)*.77)
    pos.setZ(i,pos.getZ(i)*.7+.045)
  }
  g.computeVertexNormals()
  return g
}
function airframe(T){
  const g=new T.BoxGeometry(1,1,1,2,1,1),pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
    const tip=Math.abs(pos.getX(i))>.4
    if(tip){
      pos.setZ(i,pos.getZ(i)<0?.235:.5)
      pos.setY(i,pos.getY(i)*.44+.06)
    }else if(pos.getZ(i)>0)pos.setZ(i,.31)
  }
  // Build the wings and hull into one mesh in aircraft coordinates. This
  // keeps both models in the same instanced draw and shadow pass.
  g.scale(11.82,.35,6.66).translate(0,1.61,1.02)
  const mesh=g.toNonIndexed(),vertices=[...mesh.attributes.position.array],colors=[]
  const tint=(value,tone)=>colors.push(value*tone,value*(.03+.97*tone),value*(.09+.91*tone))
  for(let i=0;i<vertices.length;i+=3)tint(.88+.77*(vertices[i+1]-1.61),1)
  // Forward position, half-beam, keel, spine and panel tint.
  const sections=[
    [-5.91,.79,.73,2.19,.63],[-5.23,1.04,.69,2.27,.81],
    [-4.29,1.37,.65,2.32,.97],[-2.64,1.51,.66,2.4,1],
    [-1.36,1.47,.68,2.43,1],[.77,1.29,.72,2.5,.94],
    [2.01,1.05,.75,2.42,.96],[3.71,.82,.92,2.23,1],
    [4.59,.69,1.02,2.09,1],[5.47,.55,1.13,1.96,.77],
    [6.42,.34,1.265,1.79,.77],[7.54,.033,1.475,1.538,.72]
  ]
  const half=[[.55,0],[.88,.17],[1,.49],[.87,.69],[.48,.94],[.21,1]]
  const profile=[...half,...half.slice().reverse().map(([x,h])=>[-x,h])]
  function emit(points,tone){
    for(const [x,z,d,f] of points){
      vertices.push(x,z,d);tint(f,tone)
    }
  }
  let prior
  for(const [y,w,b,t,tone] of sections){
    const ring=profile.map(([x,h])=>[x*w,b+(t-b)*h,-y,.72+h*.3])
    if(!prior)for(let i=1;i<ring.length-1;i++)emit([ring[0],ring[i],ring[i+1]],tone)
    else for(let i=0;i<ring.length;i++){
      const j=(i+1)%ring.length
      emit([prior[i],ring[i],prior[j],prior[j],ring[i],ring[j]],tone)
    }
    prior=ring
  }
  for(let i=1;i<prior.length-1;i++)emit([prior[0],prior[i+1],prior[i]],.72)
  mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  mesh.deleteAttribute('normal')
  mesh.deleteAttribute('uv')
  mesh.clearGroups()
  mesh.computeVertexNormals()
  return mesh
}
function blade(T){
  const profile=new T.Shape()
  profile.moveTo(-.48,-.49)
  profile.lineTo(.48,-.49)
  profile.lineTo(.48,.164)
  profile.lineTo(.153,.321)
  profile.lineTo(-.258,.494)
  profile.lineTo(-.458,.205)
  profile.closePath()
  const g=new T.ExtrudeGeometry(profile,{depth:.66,bevelEnabled:true,bevelSize:.021,bevelThickness:.17,bevelSegments:1})
  return g.translate(0,0,-.33)
}
function keel(T){
  // Stern to bow, with a flared upper hull and a narrow waterline.
  const stations=[[-143,18],[-130,25],[-120,27],[98,27],[117,23],[134,13],[144,.2]]
  const levels=[[-1,.73],[1.28,.79],[1.83,.8],[5.1,.92],[10,1],[13,1.1]]
  const paint=[0x9b3d33,0x253943,0x455965,0x647a85,0x495e68]
  const pos=[],tints=[],color=new T.Color()
  function panel(a,b,c,d){
    for(const p of [a,b,c,a,c,d]){
      pos.push(...p);tints.push(color.r,color.g,color.b)
    }
  }
  const edge=(i,j,s)=>[stations[i][0],levels[j][0],s*stations[i][1]*levels[j][1]]
  for(let j=0;j<levels.length-1;j++){
    color.set(paint[j])
    for(let i=1;i<stations.length;i++){
      panel(edge(i-1,j,1),edge(i,j,1),edge(i,j+1,1),edge(i-1,j+1,1))
      panel(edge(i,j,-1),edge(i-1,j,-1),edge(i-1,j+1,-1),edge(i,j+1,-1))
    }
    for(const s of [-1,1]){
      const i=s<0?0:stations.length-1
      panel(edge(i,j,s),edge(i,j,-s),edge(i,j+1,-s),edge(i,j+1,s))
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  g.computeVertexNormals()
  return g
}
// Loft clipped cross-sections along the forward axis. Normalized dimensions
// allow the same low-poly tool to make sloped armour and a tapered canopy.
function sections(T,stations){
  const points=[],rings=stations.map(([y,w,b,t,k])=>{
    const mid=b+(t-b)*.31
    return [[w*.8,b],[w,mid],[w*k,t],[-w*k,t],[-w,mid],[-w*.8,b]].map(([x,h])=>[x,h,-y])
  })
  for(let j=1;j<rings.length;j++){
    const a=rings[j-1],b=rings[j]
    for(let i=0;i<6;i++){
      const n=(i+1)%6
      points.push(...a[i],...b[i],...a[n],...a[n],...b[i],...b[n])
    }
  }
  const a=rings[0],b=rings.at(-1)
  for(let i=1;i<5;i++)points.push(...a[0],...a[i],...a[i+1],...b[0],...b[i+1],...b[i])
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.computeVertexNormals()
  return g
}
export function geometry(T,scene,sea,day){
  const {tile}=sea
  const props=breakables(T)
  let structures
  const shapes={
    box:new T.BoxGeometry(),hull:slope(T),blade:blade(T),tube:new T.CylinderGeometry(.5,.5,1,10),
    armour:sections(T,[[-.5,.35,-.4,.32,.93],[-.31,.48,-.5,.5,.84],[.17,.5,-.5,.48,.77],[.39,.43,-.44,.19,.64],[.5,.18,-.29,-.055,.88]]),
    cabin:sections(T,[[-.5,.25,-.19,.26,.62],[-.31,.47,-.46,.48,.75],[.16,.5,-.5,.5,.79],[.34,.46,-.44,.39,.73],[.46,.33,-.35,.06,.71],[.5,.19,-.2,-.06,.87]]),
    cone:new T.CylinderGeometry(.19,.5,1,9),oval:new T.IcosahedronGeometry(.5,1),
    fabric:new T.CylinderGeometry(.5,.415,1,8),
    keel:keel(T),wing:airframe(T),glow:new T.SphereGeometry(.5,10,6),streak:new T.BoxGeometry(),flame:new T.PlaneGeometry(),
    rock:new T.IcosahedronGeometry(.5),leaf:frond(T),shade:new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
  }
  const lit=new T.MeshLambertMaterial({vertexColors:true})
  shapes.webbing=shapes.box
  if(sea.grass)shapes.tuft=tuft(T)
  const finish=new T.MeshPhongMaterial({vertexColors:true,shininess:32,specular:0x515962})
  const fixedLit=day?lit.clone():lit
  if(day)fixedLit.onBeforeCompile=shader=>day.receive(shader,sea)
  // The pattern follows the cloth through every joint rotation. Fade the
  // fine print before it shrinks to a pixel, keeping the team colour clear.
  const cloth=lit.clone()
  cloth.onBeforeCompile=shader=>{
    shader.uniforms.weave={value:tile}
    shader.vertexShader='varying vec3 clothPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n clothPoint=position;')
    shader.fragmentShader='uniform sampler2D weave; varying vec3 clothPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 q=vec2(clothPoint.x+.69*clothPoint.z,clothPoint.y-.36*clothPoint.x)*vec2(6.,9.);
      float fade=1.-smoothstep(.19,1.16,length(fwidth(q)));
      q=floor(q*3.)/3.;
      float n=texture2D(weave,(q+13.)/256.).r*.7+texture2D(weave,(q*2.15+41.)/256.).r*.3;
      vec3 dye=mix(vec3(.39,.46,.46),vec3(1.),smoothstep(.34,.43,n));
      dye+=vec3(.42,.34,.23)*smoothstep(.6,.69,n);
      diffuseColor.rgb*=mix(vec3(1.),dye,fade);
    `)
  }
  // Reflect an analytic horizon in the cockpit panes. No environment maps
  // or extra camera renders are needed for the glints at grazing angles.
  const glazing=new T.ShaderMaterial({
    uniforms:{cloudTile:{value:tile},skyTime:sea.time},
    vertexShader:`varying vec3 pane;
      varying vec3 tint;
      varying vec3 eye;
      void main(){
        mat4 matrix=modelMatrix*instanceMatrix;
        vec4 pos=matrix*vec4(position,1.);
        mat3 basis=mat3(matrix);
        pane=normalize(basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
        eye=cameraPosition-pos.xyz;
        tint=instanceColor;
        gl_Position=projectionMatrix*viewMatrix*pos;
      }`,
    fragmentShader:`uniform sampler2D cloudTile;
      uniform float skyTime;
      varying vec3 pane;
      varying vec3 tint;
      varying vec3 eye;
      void main(){
        vec3 view=normalize(eye),r=reflect(-view,pane);
        float rim=pow(1.-max(0.,dot(view,pane)),3.);
        vec3 sky=mix(vec3(.013,.047,.066),vec3(.17,.42,.57),smoothstep(-.08,.23,r.y));
        vec2 q=r.xz*2.55/(max(0.,r.y)+.065)+vec2(skyTime*.011,67.);
        float cloud=texture2D(cloudTile,q/256.).r*.68+texture2D(cloudTile,q*2.34/256.).r*.32;
        sky=mix(sky,vec3(.66,.79,.86),.62*smoothstep(.53,.75,cloud)*smoothstep(.0,.16,r.y));
        float band=1.-smoothstep(.03,.15,abs(r.y-.29));
        vec3 col=tint*.48+sky*(.31+rim*.56)+vec3(.096,.154,.19)*band;
        col+=vec3(.85,.75,.55)*pow(max(0.,dot(r,normalize(vec3(-.62,.69,.37)))),45.);
        gl_FragColor=vec4(mix(col,vec3(.6,.83,.91),smoothstep(240.,1400.,length(eye))),1.);
        #include <colorspace_fragment>
      }`
  })
  const streak=new T.MeshBasicMaterial({toneMapped:false})
  const flame=flashMaterial(T)
  const foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const grass=foliage.clone()
  wind(foliage,sea.time,false)
  wind(grass,sea.time,true)
  const glow=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec3 tint;
      varying vec3 localNormal;
      void main(){
        tint=instanceColor;
        mat3 axes=mat3(instanceMatrix);
        vec3 scale2=vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2]));
        localNormal=normalMatrix*axes*(normal/scale2);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec3 tint;
      varying vec3 localNormal;
      void main(){
        float f=abs(normalize(localNormal).z);
        gl_FragColor=vec4(tint,.60*pow(f,3.6));
        #include <colorspace_fragment>
      }`
  })
  for(const [key,g] of Object.entries(shapes)){
    if(key==='shade'||g.attributes.color)continue
    const pos=g.attributes.position,colors=[]
    for(let i=0;i<pos.count;i++){
      const factor=.84+pos.getY(i)*.32
      colors.push(factor,factor*.93+.07,factor*.78+.22)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  }
  shapes.glazing=shapes.cabin
  shapes.pane=shapes.box
  shapes.window=shapes.box
  const windowGlass=new T.MeshBasicMaterial({transparent:true,opacity:.21,depthWrite:false})
  shapes.plume=shapes.puff=shapes.flame
  shapes.sparks=sparkQuads(T)
  shapes.ripple=shapes.shade
  shapes.sweep=shapes.shade
  const shadow=new T.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    vertexShader:`varying vec2 coord;
      void main(){
        coord=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 coord;
      void main(){
        gl_FragColor=vec4(.011,.032,.054,.49*(1.-smoothstep(.18,1.,dot(coord,coord))));
        #include <colorspace_fragment>
      }`
  })
  const temp=new T.Object3D(),tint=new T.Color(),meshes=[],moving=[],details=[]
  // Resolve the exact same transform as the flash, after the gun's pose,
  // turret joints, recoil and any camera-local scaling have been applied.
  const muzzles=new Map(),tip=new T.Vector3()
  function batch(parent,capacities,dynamic,metal=false){
    const parts={}
    const pose=new T.Matrix4(),origin=new T.Matrix4(),angles=new T.Euler()
    const stack=[]
    let depth=0
    let local=false
    // Move every component about the same airframe centre, including stores
    // and nozzles. Keep the original instanced meshes and material batches.
    parts.pose=(o,pitch=0,roll=0,pivot=0,z=o?.z)=>{
      local=!!o
      if(!local)return
      pose.makeRotationFromEuler(angles.set(pitch,-o.yaw,-roll,'YXZ'))
      pose.setPosition(o.x,z+pivot,-o.y).multiply(origin.makeTranslation(0,-pivot,0))
      // Borrowed until the next pose or joint. A hand can locate its
      // wrist here before drawing the sleeve in a different frame.
      return pose
    }
    // Nested, pivoted assemblies such as the mantlet on a traversing turret.
    parts.joint=(x,y,z,yaw,pitch,roll,draw)=>{
      const saved=stack[depth++]??=new T.Matrix4()
      saved.copy(pose)
      origin.makeRotationFromEuler(angles.set(pitch,-yaw,roll,'YXZ')).setPosition(x,z,-y)
      pose.multiply(origin)
      draw()
      pose.copy(saved)
      depth--
    }
    for(const [key,n] of Object.entries(capacities)){
      // Segmented walls need continuous plaster across all courses.
      // Local +Z faces the street, with the darker return facing indoors.
      if(key==='wall'&&!shapes.wall){
        const g=shapes.wall=shapes.box.clone()
        const {normal,color}=g.attributes
        for(let i=0;i<normal.count;i++){
          const k=normal.getZ(i),v=k>.5?.87:k<-.5?.168:.42
          color.setXYZ(i,v,v*.982,v*.967)
        }
      }
      const material=key==='wing'&&!dynamic?fixedLit:materials[key]||(metal&&key!=='oval'?finish:dynamic?lit:fixedLit)
      const mesh=new T.InstancedMesh(shapes[key],material,n)
      if(key==='wing'&&dynamic){
        const flex=new T.InstancedBufferAttribute(new Float32Array(n),1)
        shapes.wing.setAttribute('wingFlex',flex.setUsage(T.DynamicDrawUsage))
        if(day)mesh.layers.enable(1)
      }
      if(day&&parent===scene&&(material===lit||material===fixedLit||material===cloth||material===foliage||material===glazing))
        mesh.layers.enable(1)
      if(key==='plume'||key==='sparks')mesh.renderOrder=key==='sparks'?3:2
      mesh.count=0;mesh.name=key
      parent.add(mesh);meshes.push(mesh)
      if(dynamic){
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        mesh.frustumCulled=false
        moving.push(mesh)
      }
      parts[key]=(x,y,z,w,l,h,color,yaw=0,pitch=0,roll=0,flex=0)=>{
        if(mesh.count>=n)return
        if(key==='wing'&&dynamic)shapes.wing.attributes.wingFlex.setX(mesh.count,flex)
        temp.position.set(x,z,-y)
        temp.rotation.set(pitch,-yaw,roll,'YXZ')
        temp.scale.set(w,h,l)
        temp.updateMatrix()
        if(local)temp.matrix.premultiply(pose)
        mesh.setMatrixAt(mesh.count,temp.matrix)
        if(key==='flame'){
          mesh.setColorAt(mesh.count,tint.setRGB(color.t,color.phase,color.ports??5))
          if(color.source){
            // Use the uploaded float32 position, including at distant map
            // coordinates where it differs slightly from the CPU matrix.
            tip.fromArray(mesh.instanceMatrix.array,16*mesh.count+12)
            if(parent!==scene)parent.localToWorld(tip)
            muzzles.set(color.source,{x:tip.x,y:-tip.z,z:tip.y})
          }
        }
        else if(key==='sparks'||key==='plume')mesh.setColorAt(mesh.count,tint.setRGB(color.time,color.seed,color.kind))
        else if(key==='sweep')mesh.setColorAt(mesh.count,tint.setRGB(color.speed,color.blades,0))
        else if(key!=='shade')mesh.setColorAt(mesh.count,tint.set(color))
        mesh.count++
      }
    }
    return parts
  }
  function upload(attr,n){
    if(!attr||!n)return
    attr.clearUpdateRanges()
    attr.addUpdateRange(0,n*attr.itemSize)
    attr.needsUpdate=true
  }
  // Keep buildings, ship fittings and vegetation in small spatial batches.
  function fixed(build,parent=scene){
    const lists=new Map(),record={}
    for(const key of Object.keys(shapes))record[key]=(...args)=>{
      let region=0
      if(key==='box')region=record.boxGroup||0
      if(key==='rock'||key==='leaf')region=Number(args[0]>0)+2*Number(args[1]>0)
      if(key==='tuft')region=Math.floor(args[0]/108)+','+Math.floor(args[1]/108)
      // Large fields can opt into spatial culling for repeated non-box shapes.
      if(record.region!=null&&key!=='box')region='@'+record.region
      const reach=record.detail||0
      const id=key+region+'/'+reach
      if(!lists.has(id))lists.set(id,{key,reach,items:[]})
      if(record.fragile)args.prop=record.fragile
      if(record.structure)args.structure=record.structure
      lists.get(id).items.push(args)
    }
    build(record)
    for(const {key,items,reach} of lists.values()){
      const emit=batch(parent,{[key]:items.length},false)[key]
      for(const args of items){
        emit(...args)
        if(args.prop)props.register(args.prop,meshes.at(-1),meshes.at(-1).count-1)
        if(args.structure){
          structures??=structuralDamage(T)
          structures.register(args.structure,meshes.at(-1),meshes.at(-1).count-1)
        }
      }
      // Capture the complete model before any hidden layer moves below
      // the world. A batch made entirely of rubble starts out invisible.
      if(structures&&items.some(args=>args.structure))meshes.at(-1).computeBoundingSphere()
      if(reach){
        const mesh=meshes.at(-1)
        mesh.computeBoundingBox()
        details.push({mesh,reach})
      }
    }
  }
  const wing=lit.clone()
  wing.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float wingFlex;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed.y+=wingFlex*smoothstep(1.62,5.84,abs(position.x));')
  }
  const materials={wing,shade:shadow,leaf:foliage,tuft:grass,fabric:cloth,webbing:cloth,glow,streak,flame,glazing,pane:glazing,
    window:windowGlass,sweep:rotorMaterial(T),...particles(T,tile),...fireMaterials(T,tile)}
  return {
    batch,fixed,muzzles,breakables:props.draw,
    structures:(p,m,reduced,camera)=>structures?.draw(p,m,reduced,camera),
    cull(camera,quality){
      const budget=quality==='Performance'?.72:quality==='High'?1.16:1
      for(const {mesh,reach} of details){
        // Grass blades have already shrunk away at 57 m, even through a scope.
        const scale=mesh.name==='tuft'?Math.min(1,budget):budget*Math.max(1,72/camera.fov)
        mesh.visible=mesh.boundingBox.distanceToPoint(camera.position)<reach*scale
      }
    },
    begin(){muzzles.clear();for(const m of moving)m.count=0},
    end(){
      for(const m of moving){
        m.visible=m.count>0
        upload(m.instanceMatrix,m.count);upload(m.instanceColor,m.count)
        if(m.name==='wing')upload(shapes.wing.attributes.wingFlex,m.count)
      }
    },
    dispose(){
      for(const mesh of meshes)mesh.dispose()
      for(const g of new Set(Object.values(shapes)))g.dispose()
      for(const material of new Set(Object.values(materials)))material.dispose()
      lit.dispose();finish.dispose()
      if(day)fixedLit.dispose()
    }
  }
}
// Rotate local offsets together with the part. Turrets use a second frame.
export function frame(parts,o,yaw=o.yaw,base=o.z){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function local(fn){
    return (x,y,z,w,l,h,color,turn=0,pitch=0,roll=0)=>
      fn(o.x+x*c+y*s,o.y+y*c-x*s,base+z,w,l,h,color,yaw+turn,pitch,roll)
  }
  return {viewerTeam:parts.viewerTeam,box:local(parts.box),hull:local(parts.hull),tube:local(parts.tube),fabric:local(parts.fabric),
    cone:local(parts.cone),oval:local(parts.oval),glow:local(parts.glow),flame:local(parts.flame)}
}
