// A local sun pass uses the existing instanced models. Nothing changes the
// shared renderer's shadowMap, lights or materials outside the match.
export function daylight(T,renderer,scene,sun,finish){
  if(!renderer.capabilities?.isWebGL2)return null
  const initialSize=renderer.domElement.width<900?1024:1536
  let size=initialSize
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
  const uniforms={sunDepth:{value:map.depthTexture},sunMatrix:{value:matrix},sunResolution:{value:size}}
  const vertex='varying vec4 inSun; uniform mat4 sunMatrix;\n'
  const fragment=`
    varying vec4 inSun;
    uniform sampler2D sunDepth;
    uniform float sunResolution;
    float sunVisibility(){
      vec3 uv=inSun.xyz*.5+.5;
      vec2 edge=abs(inSun.xy);
      float border=max(edge.x,edge.y);
      if(border>=1.||uv.z<.0||uv.z>=1.)return 1.;
      float res=sunResolution;
      vec2 texel=uv.xy*res-.5;
      vec2 base=(floor(texel)+.5)/res;
      vec2 a=fract(texel),k=vec2(1./res,0.);
      vec4 z=vec4(texture2D(sunDepth,base).r,texture2D(sunDepth,base+k.xy).r,
                  texture2D(sunDepth,base+k.yx).r,texture2D(sunDepth,base+k.xx).r);
      vec4 blocked=step(z,vec4(uv.z-${finish?.bias??.00026}));
      float shade=mix(mix(blocked.x,blocked.y,a.x),mix(blocked.z,blocked.w,a.x),a.y);
      return 1.-.49*shade*(1.-smoothstep(.76,1.,border));
    }\n`
  function receive(shader,sea){
    Object.assign(shader.uniforms,uniforms)
    shader.uniforms.coverTime=sea.time
    shader.uniforms.coverTile={value:sea.tile}
    const varying='varying vec2 cloudPosition;\n'+(finish?.grain?'varying vec3 stonePosition;\n':'')
    shader.vertexShader=vertex+varying+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      #ifdef USE_INSTANCING
        vec4 site=modelMatrix*instanceMatrix*vec4(transformed,1.);
      #else
        vec4 site=modelMatrix*vec4(transformed,1.);
      #endif
      inSun=sunMatrix*site;
      cloudPosition=vec2(site.x,-site.z)*.005;
      ${finish?.grain?'stonePosition=site.xyz;':''}
    `)
    shader.fragmentShader=fragment+varying+'uniform sampler2D coverTile; uniform float coverTime;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        float cover=texture2D(coverTile,(cloudPosition+vec2(coverTime*.011,67.))/256.).r;
        float lightFactor=sunVisibility();
        outgoingLight*=lightFactor*(1.-.19*smoothstep(.48,.93,cover));
        ${finish?.grain?`
          // Coarse mineral mottling and fine, mip-filtered plaster grain.
          vec2 plane=stonePosition.xz+stonePosition.y*vec2(.67,-.78);
          float grain=texture2D(coverTile,plane*.43).r-.5;
          float patina=texture2D(coverTile,plane*.026).r-.5;
          outgoingLight*=1.+${finish.grain}*(grain+.42*patina);
          outgoingLight*=mix(vec3(.88,.92,1.16),vec3(1.),lightFactor);
        `:''}

        #include <opaque_fragment>
      `)
  }
  let last=-1,previous
  const lastEye=new T.Vector3()
  const stats={calls:0,triangles:0}
  function render(camera,m,quality){
    stats.calls=stats.triangles=0
    const targetSize=Math.min(initialSize,finish?.shadowSizes?.[quality]??initialSize)
    if(size!==targetSize){
      size=targetSize
      map.setSize(size,size)
      uniforms.sunResolution.value=size
      previous=null
    }
    // Reproject at chase speed while travelling. A fixed view can reuse alternate maps.
    const moving=lastEye.distanceToSquared(camera.position)>.0004
    const hz=finish?.shadowRates?.[quality]??(moving&&finish?.shadowHz?finish.shadowHz:30)
    if(previous===m.me&&m.t>=last&&m.t<last+1/hz-.00001)return
    lastEye.copy(camera.position)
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
