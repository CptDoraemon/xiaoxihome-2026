// The HUD and the camera-local gun use one aperture, in viewport heights.
// The world is rendered once. Only the first-person meshes are cut away.
const ease=u=>u*u*(3-2*u)
export const ramp=(u,a,b)=>ease(Math.min(1,Math.max(0,(u-a)/(b-a))))
export const eyeBlend=zoom=>ramp(zoom,.48,.82)
export function eyeRadius(zoom,aspect){
  return Math.min(.425*aspect,.391)*(.51+.49*ramp(zoom,.49,1))
}
export function sightWindow(mount){
  const radius={value:0},copies=new Map()
  function cut(material){
    const compile=material.onBeforeCompile,key=material.customProgramCacheKey()
    material.customProgramCacheKey=()=>key+'-sight'
    material.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer)
      shader.uniforms.sightRadius=radius
      // Interpolate clip coordinates before the perspective divide. The
      // projection ratio keeps the aperture round on portrait displays.
      shader.vertexShader='varying vec3 ocular;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        ocular=vec3(gl_Position.x*projectionMatrix[1][1]/projectionMatrix[0][0],gl_Position.y,gl_Position.w);
      `)
      shader.fragmentShader='varying vec3 ocular; uniform float sightRadius;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        if(sightRadius>0. && dot(ocular.xy,ocular.xy)<sightRadius*ocular.z*ocular.z) discard;
      `)
    }
  }
  // Boxes, gloves and sleeves share materials with world objects. Isolate
  // the local variants once, keeping both the weave and the same draw count.
  for(const mesh of mount.children){
    const src=mesh.material
    if(src.transparent)continue
    let copy=copies.get(src)
    if(!copy){
      copy=src.clone()
      copy.onBeforeCompile=src.onBeforeCompile
      cut(copy)
      copies.set(src,copy)
    }
    mesh.material=copy
  }
  return {cut,update(zoom,aspect){
    const r=eyeRadius(zoom,aspect)*ramp(zoom,.5,.81)
    radius.value=4*r*r
  },dispose(){for(const copy of copies.values())copy.dispose()}}
}
