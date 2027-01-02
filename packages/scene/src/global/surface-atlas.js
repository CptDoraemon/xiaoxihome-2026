// One locally painted texture and indexed mesh for a map's architectural surfaces.
// The border keeps adjacent artwork out of the lower mip levels.
export function surfaceAtlas(T,scene,origin,paint,layout,{day,sea,unlit=false,scale=1},size=384){
  const canvas=document.createElement('canvas'),columns=4,pad=8
  canvas.width=canvas.height=columns*size
  const c=canvas.getContext('2d'),tiles=new Map()
  function tile(name,draw){
    const i=tiles.size
    if(i>=columns*columns||tiles.has(name))throw Error('Invalid surface tile '+name)
    const x=i%columns*size,y=Math.floor(i/columns)*size
    c.save()
    c.translate(x,y);c.scale(size/384,size/384)
    c.beginPath();c.rect(0,0,384,384);c.clip()
    draw(c)
    c.restore()
    const u=v=>v/canvas.width
    tiles.set(name,[u(x+pad),1-u(y+size-pad),u(x+size-pad),1-u(y+pad)])
  }
  paint(tile)
  const positions=[],uv=[],indices=[],conditional=[]
  // Local x, north, height. Reverse the horizontal axis for the opposite facade.
  function panel(name,x,y,z,w,h,angle=0,flat=false,when){
    if(when)conditional.push({when,start:indices.length,visible:true})
    const [l,b,r,t]=tiles.get(name),i=positions.length/3
    const dx=Math.cos(angle),dy=Math.sin(angle)
    for(const [a,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const u=a*w/2,s=v*h/2
      positions.push(x+dx*u-(flat?dy*s:0),flat?z:z+s,-y-dy*u-(flat?dx*s:0))
    }
    uv.push(l,b,r,b,r,t,l,t)
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }
  layout(panel)
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=2
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const Material=unlit?T.MeshBasicMaterial:T.MeshLambertMaterial
  const material=new Material({map:texture,alphaTest:.48})
  if(day&&!unlit)material.onBeforeCompile=shader=>day.receive(shader,sea)
  const mesh=new T.Mesh(geo,material)
  mesh.scale.set(scale,1,scale)
  mesh.position.x=origin
  scene.add(mesh)
  return {
    // A dynamic detail can share a painted tile without another texture.
    surface(name){return {material,uv:tiles.get(name)}},
    update(state){
      // Collapse only the affected triangles on a state transition, including resets.
      for(const part of conditional){
        const visible=!!part.when(state)
        if(visible===part.visible)continue
        part.visible=visible
        const i=part.start
        for(let j=i;j<i+6;j++)geo.index.array[j]=visible?indices[j]:0
        geo.index.needsUpdate=true
      }
    },
    dispose(){scene.remove(mesh);geo.dispose();material.dispose();texture.dispose()}
  }
}
