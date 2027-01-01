import {adaptiveScale,cinema,supportsHDR} from './cinema.js'

// The cafe shares the city's non-multisampled canvas. Keep the game's
// multisample buffer local to an active map, including in the review pages.
// Booleans follow the host. Numeric values are explicit game overrides.
export function samplesFor(renderer,antialias=true,touch=false){
  const {isWebGL2,maxSamples}=renderer.capabilities||{}
  if(!antialias||!isWebGL2||!(maxSamples>=2))return 0
  const {width,height}=renderer.domElement
  const samples=antialias===true?(touch||width*height>2560*1440?2:4):antialias
  return Math.min(samples,maxSamples>=4?4:2)
}
export function presentation(T,renderer,antialias=true,touch=false,options){
  const settings=options?.settings
  const temporal=antialias==='taa',high=settings?.quality==='High'
  const samples=samplesFor(renderer,temporal?true:antialias,touch)
  if((temporal||high)&&options?.day&&supportsHDR(renderer)){
    return cinema(T,renderer,{...options,temporal,high,samples})
  }
  if(!samples&&!(settings?.dynamic&&renderer.capabilities?.isWebGL2))return null
  const adjust=adaptiveScale(settings?.quality==='Performance'?.6:.72)
  let scale=1
  const target=new T.WebGLRenderTarget(1,1,{generateMipmaps:false})
  target.samples=samples
  const screen=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
    map:target.texture,depthTest:false,depthWrite:false,toneMapped:false
  }))
  screen.add(quad)
  return {
    get scale(){return scale},
    get samples(){return target.samples},
    draw(scene,view,dt=1,context={}){
      const {width,height}=renderer.domElement
      // Changing dimensions also releases the previous multisample buffer.
      target.samples=samplesFor(renderer,temporal?true:antialias,touch)
      scale=context.freeze?1:adjust(dt,!!settings?.dynamic)
      target.setSize(Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale)))
      const previous=renderer.getRenderTarget()
      try{
        renderer.setRenderTarget(target)
        renderer.render(scene,view)
      }finally{renderer.setRenderTarget(previous)}
      // Three resolves MSAA on the target. The screen pass converts its
      // linear colour to display colour once. The HTML HUD stays native.
      renderer.render(screen,camera)
    },
    dispose(){
      target.dispose()
      quad.geometry.dispose()
      quad.material.dispose()
    }
  }
}
