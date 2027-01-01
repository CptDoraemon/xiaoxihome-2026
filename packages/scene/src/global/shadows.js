// A local sun pass uses the existing instanced models. Nothing changes the
// shared renderer's shadowMap, lights or materials outside the match.
export function daylight(T,renderer,scene,sun){
  if(!renderer.capabilities?.isWebGL2)return null
  const size=renderer.domElement.width<900?1024:1536
  const map=new T.WebGLRenderTarget(size,size,{
    depthTexture:new T.DepthTexture(size,size),format:T.RedFormat,
    minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false
  })
  const depth=new T.MeshDepthMaterial({side:T.DoubleSide})
  depth.colorWrite=false
  const light=new T.OrthographicCamera(-86,86,86,-86,1,920)
  light.layers.set(1)
  const axis=sun.position.clone().normalize(),centre=new T.Vector3(),forward=new T.Vector3()
  light.position.copy(axis)
  light.lookAt(centre)
  light.updateMatrixWorld()
  const right=new T.Vector3().setFromMatrixColumn(light.matrixWorld,0)
  const up=new T.Vector3().setFromMatrixColumn(light.matrixWorld,1)
  const matrix=new T.Matrix4()
  const uniforms={sunDepth:{value:map.depthTexture},sunMatrix:{value:matrix}}
  const vertex='varying vec4 inSun; uniform mat4 sunMatrix;\n'
  const fragment=`
    varying vec4 inSun;
    uniform sampler2D sunDepth;
    float sunVisibility(){
      vec3 uv=inSun.xyz*.5+.5;
      vec2 edge=abs(inSun.xy);
      float border=max(edge.x,edge.y);
      if(border>=1.||uv.z<.0||uv.z>=1.)return 1.;
      const float res=${size}.0;
      vec2 texel=uv.xy*res-.5;
      vec2 base=(floor(texel)+.5)/res;
      vec2 a=fract(texel),k=vec2(1./res,0.);
      vec4 z=vec4(texture2D(sunDepth,base).r,texture2D(sunDepth,base+k.xy).r,
                  texture2D(sunDepth,base+k.yx).r,texture2D(sunDepth,base+k.xx).r);
      vec4 blocked=step(z,vec4(uv.z-.00026));
      float shade=mix(mix(blocked.x,blocked.y,a.x),mix(blocked.z,blocked.w,a.x),a.y);
      return 1.-.49*shade*(1.-smoothstep(.76,1.,border));
    }\n`
  function receive(shader,sea){
    Object.assign(shader.uniforms,uniforms)
    shader.uniforms.coverTime=sea.time
    shader.uniforms.coverTile={value:sea.tile}
    const varying='varying vec2 cloudPosition;\n'
    shader.vertexShader=vertex+varying+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      #ifdef USE_INSTANCING
        vec4 site=modelMatrix*instanceMatrix*vec4(transformed,1.);
      #else
        vec4 site=modelMatrix*vec4(transformed,1.);
      #endif
      inSun=sunMatrix*site;
      cloudPosition=vec2(site.x,-site.z)*.005;
    `)
    shader.fragmentShader=fragment+varying+'uniform sampler2D coverTile; uniform float coverTime;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        float cover=texture2D(coverTile,(cloudPosition+vec2(coverTime*.011,67.))/256.).r;
        outgoingLight*=sunVisibility()*(1.-.19*smoothstep(.48,.93,cover));
        #include <opaque_fragment>
      `)
  }
  let last=-1,previous
  const stats={calls:0,triangles:0}
  function render(camera,m){
    stats.calls=stats.triangles=0
    if(previous===m.me&&m.t>=last&&m.t<last+1/30-.00001)return
    last=m.t;previous=m.me
    camera.getWorldDirection(forward)
    centre.copy(camera.position).addScaledVector(forward,29)
    centre.y=6
    // Snap in light space so static edges stay still as the eye moves.
    const texel=172/size
    for(const v of [right,up]){
      const d=centre.dot(v)
      centre.addScaledVector(v,Math.round(d/texel)*texel-d)
    }
    light.position.copy(centre).addScaledVector(axis,472)
    light.updateMatrixWorld()
    matrix.multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
    const old=renderer.getRenderTarget(),material=scene.overrideMaterial
    try{
      scene.overrideMaterial=depth
      renderer.setRenderTarget(map)
      renderer.render(scene,light)
      stats.calls=renderer.info.render.calls
      stats.triangles=renderer.info.render.triangles
    }finally{
      scene.overrideMaterial=material
      renderer.setRenderTarget(old)
    }
  }
  return {vertex,fragment,uniforms,receive,render,stats,dispose(){depth.dispose();map.dispose()}}
}
