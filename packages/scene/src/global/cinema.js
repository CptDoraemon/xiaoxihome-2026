import {fullscreen,resolve,bright,blur,volume,finish} from './post-shaders.js'

// Keep renderer state local to the map. All buffers use the existing WebGL2
// context and are released on preset change, return to the desktop or map exit.
export function supportsHDR(renderer){
  return !!(renderer.capabilities?.isWebGL2&&renderer.extensions?.has('EXT_color_buffer_float'))
}

export function adaptiveScale(floor=.72){
  let elapsed=0,frames=0,good=0,scale=1
  return (dt,auto=true)=>{
    if(!auto||dt<=0||dt>.1){
      elapsed=frames=good=0
      if(!auto)scale=1
      return scale
    }
    elapsed+=dt;frames++
    if(elapsed>=1.25){
      const ms=elapsed*1000/frames
      good=ms<17.8?good+1:0
      if(ms>20.5)scale=Math.max(floor,scale-(ms>28?.12:.06))
      if(good>=3){scale=Math.min(1,scale+.04);good=0}
      elapsed=frames=0
    }
    return scale
  }
}

const offsets=[[0,-1/6],[-.25,1/6],[.25,-7/18],[-.375,-1/18],[.125,5/18],[-.125,-5/18],[.375,1/18],[-.4375,7/18]]
export function cinema(T,renderer,{temporal,high,samples,sea,day,settings}){
  const buffers=[],materials=[]
  const screen=new T.Scene(),orthographic=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const dimensions=new T.Vector2(),adapt=adaptiveScale(high?.74:.66)
  const target=(depthBuffer=false)=>{
    const buffer=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer,generateMipmaps:false})
    if(depthBuffer)buffer.depthTexture=new T.DepthTexture(1,1)
    buffers.push(buffer)
    return buffer
  }
  const sceneColor=target(true)
  sceneColor.samples=temporal?0:samples
  const history=temporal?[target(),target()]:null
  const clouds=high&&target(),bloom=high&&target(),scratch=high&&target()
  const slot=value=>({value})
  const u={src:slot(null),prior:slot(null),bloom:slot(null),depthMap:slot(sceneColor.depthTexture),
    shimmer:slot(new T.Vector3()),
    glowMap:slot(bloom?.texture),cloudMap:slot(clouds?.texture),stepUV:slot(new T.Vector2()),
    jitter:slot(new T.Vector2()),px:slot(new T.Vector2()),tanView:slot(new T.Vector2()),
    clipZ:slot(new T.Vector2()),persistence:slot(0),prevFromView:slot(new T.Matrix4()),
    eyeToWorld:slot(new T.Matrix4()),grain:slot(sea.tile),clock:sea.time,climate:slot(sea.climate),...day.uniforms}
  function program(name,fragmentShader,defines={}){
    const pass=new T.ShaderMaterial({name,defines,uniforms:u,vertexShader:fullscreen,fragmentShader,
      toneMapped:false,depthWrite:false,depthTest:false})
    materials.push(pass)
    return pass
  }
  const blend=temporal&&program('Temporal AA',resolve)
  const sky=high&&program('Cloud volume',volume)
  const shine=high&&program('Bright areas',bright)
  const diffuse=high&&program('Bloom blur',blur)
  const final=program('Global Action output',finish,high?{HIGH_FX:1}:{})
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),final)
  quad.frustumCulled=false;screen.add(quad)
  function pass(material,to){
    quad.material=material
    renderer.setRenderTarget(to)
    renderer.render(screen,orthographic)
  }
  const previous=new T.Matrix4(),oldPos=new T.Vector3(),oldDir=new T.Quaternion()
  let index=0,frame=0,valid=false,fov=0,lastTime=-1,cut,scale=1
  function invalidate(){valid=false;frame=0}
  function draw(scene,view,dt=1,context={}){
    const {width,height}=renderer.domElement
    const prev=renderer.getRenderTarget(),p=view.projectionMatrix.elements
    const x=p[8],y=p[9],time=context.time??0
    const frozen=context.freeze||dt===0
    if(frozen)scale=1
    else scale=adapt(dt,settings.dynamic!==false)
    const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale))
    if(w!==dimensions.x||h!==dimensions.y){
      invalidate();dimensions.set(w,h)
      sceneColor.setSize(w,h)
      if(history)for(const b of history)b.setSize(w,h)
      if(high){
        clouds.setSize(Math.ceil(w/3),Math.ceil(h/3))
        for(const b of [bloom,scratch])b.setSize(Math.ceil(w/4),Math.ceil(h/4))
      }
    }
    if(frozen||context.cut!==cut||time<lastTime||time-lastTime>.15||dt>.12||
      Math.abs(fov-view.fov)>2||view.position.distanceToSquared(oldPos)>81||
      Math.abs(view.quaternion.dot(oldDir))<.983)invalidate()
    try{
      if(temporal&&!frozen){
        const jitter=offsets[frame++%offsets.length]
        p[8]+=2*jitter[0]/w;p[9]+=2*jitter[1]/h
        view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
      }
      u.px.value.set(1/w,1/h);u.jitter.value.set(p[8],p[9])
      if(context.shimmer)u.shimmer.value.copy(context.shimmer)
      else u.shimmer.value.set(0,0,0)
      u.tanView.value.set(1/p[0],1/p[5]);u.clipZ.value.set(view.near,view.far)
      u.eyeToWorld.value.copy(view.matrixWorld)
      renderer.setRenderTarget(sceneColor)
      renderer.render(scene,view)
      u.src.value=sceneColor.texture
      if(temporal){
        u.prevFromView.value.multiplyMatrices(previous,view.matrixWorld)
        u.prior.value=valid?history[1-index].texture:sceneColor.texture
        u.persistence.value=valid?.83:0
        pass(blend,history[index])
        u.src.value=history[index].texture
        index=1-index
        previous.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse)
        oldPos.copy(view.position);oldDir.copy(view.quaternion)
        fov=view.fov;lastTime=time;cut=context.cut;valid=!frozen
      }
      if(high){
        pass(sky,clouds)
        pass(shine,bloom)
        u.bloom.value=bloom.texture;u.stepUV.value.set(1/bloom.width,0)
        pass(diffuse,scratch)
        u.bloom.value=scratch.texture;u.stepUV.value.set(0,1/bloom.height)
        pass(diffuse,bloom)
      }
      pass(final,prev)
    }catch(error){
      invalidate()
      throw error
    }finally{
      p[8]=x;p[9]=y
      view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
      if(renderer.getRenderTarget()!==prev)renderer.setRenderTarget(prev)
    }
  }
  return {draw,invalidate,temporal,high,get scale(){return scale},get samples(){return sceneColor.samples},
    dispose(){
      for(const b of buffers)b.dispose()
      for(const material of materials)material.dispose()
      quad.geometry.dispose()
    }}
}
