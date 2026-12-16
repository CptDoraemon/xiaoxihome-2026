// FSR 1-style spatial upscaling. The input texture is linear RGB. Work
// in a perceptual space between reconstruction and sharpening, then let
// Three perform the final display conversion exactly once.
export function spatialResolve(T,target){
  const intermediate=new T.WebGLRenderTarget(1,1,{depthBuffer:false});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const sourcePixel=new T.Vector2(),outputPixel=new T.Vector2();
  function shader(source,pixel,fragment){
    return new T.ShaderMaterial({
      depthWrite:false,depthTest:false,toneMapped:false,
      uniforms:{source:{value:source},pixel:{value:pixel}},
      vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'varying vec2 st;uniform sampler2D source;uniform vec2 pixel;\n'+fragment
    });
  }
  const copy=shader(target.texture,sourcePixel,`
    void main(){
      gl_FragColor=texture2D(source,st);
      #include <colorspace_fragment>
    }`);
  const reconstruct=shader(target.texture,sourcePixel,`
    // Twelve samples around the 2x2 footprint of the output pixel.
    vec3 fetchAt(vec2 base,vec2 delta){
      return sqrt(max(texture2D(source,base+pixel*delta).rgb,vec3(0.)));
    }
    float luma(vec3 rgb){return dot(rgb,vec3(.25,.5,.25));}
    void gradient(inout vec2 dir,inout float energy,float w,float l,float r,float t,float b,float v){
      vec2 g=vec2(r-l,b-t);
      vec2 peak=max(abs(vec2(r,b)-v),abs(vec2(l,t)-v));
      vec2 coherence=min(abs(g)/max(peak,vec2(.02)),vec2(1.));
      dir+=w*g;
      energy+=w*dot(coherence,coherence)*.5;
    }
    void tap(inout vec4 accum,vec3 color,vec2 delta,vec2 dir,vec2 axes,float lobe){
      vec2 q=vec2(dot(delta,dir),dot(delta,vec2(-dir.y,dir.x)))*axes;
      float r2=min(dot(q,q),1./lobe);
      float window=1.-.4*r2;
      float wave=1.-lobe*r2;
      float w=(1.5625*window*window-.5625)*wave*wave;
      accum+=vec4(color,1.)*w;
    }
    void main(){
      vec2 texel=st/pixel-.5;
      vec2 base=(floor(texel)+.5)*pixel,f=fract(texel);
      vec3 a=fetchAt(base,vec2(0,-1)),b=fetchAt(base,vec2(1,-1));
      vec3 c=fetchAt(base,vec2(-1,0)),d=fetchAt(base,vec2(0,0));
      vec3 e=fetchAt(base,vec2(1,0)),g=fetchAt(base,vec2(2,0));
      vec3 h=fetchAt(base,vec2(-1,1)),i=fetchAt(base,vec2(0,1));
      vec3 j=fetchAt(base,vec2(1,1)),k=fetchAt(base,vec2(2,1));
      vec3 m=fetchAt(base,vec2(0,2)),n=fetchAt(base,vec2(1,2));
      vec2 normal=vec2(0.);
      float energy=0.;
      gradient(normal,energy,(1.-f.x)*(1.-f.y),luma(c),luma(e),luma(a),luma(i),luma(d));
      gradient(normal,energy,f.x*(1.-f.y),luma(d),luma(g),luma(b),luma(j),luma(e));
      gradient(normal,energy,(1.-f.x)*f.y,luma(h),luma(j),luma(d),luma(m),luma(i));
      gradient(normal,energy,f.x*f.y,luma(i),luma(k),luma(e),luma(n),luma(j));
      float mag=length(normal);
      vec2 dir=mag<.001?vec2(1.,0.):normal/mag;
      energy*=energy*smoothstep(.01,.17,mag);
      vec2 axes=vec2(1.+.55*energy,1.-.29*energy);
      float lobe=.5-.18*energy;
      vec4 acc=vec4(0.);
      tap(acc,a,vec2(0,-1)-f,dir,axes,lobe);
      tap(acc,b,vec2(1,-1)-f,dir,axes,lobe);
      tap(acc,c,vec2(-1,0)-f,dir,axes,lobe);
      tap(acc,d,vec2(0,0)-f,dir,axes,lobe);
      tap(acc,e,vec2(1,0)-f,dir,axes,lobe);
      tap(acc,g,vec2(2,0)-f,dir,axes,lobe);
      tap(acc,h,vec2(-1,1)-f,dir,axes,lobe);
      tap(acc,i,vec2(0,1)-f,dir,axes,lobe);
      tap(acc,j,vec2(1,1)-f,dir,axes,lobe);
      tap(acc,k,vec2(2,1)-f,dir,axes,lobe);
      tap(acc,m,vec2(0,2)-f,dir,axes,lobe);
      tap(acc,n,vec2(1,2)-f,dir,axes,lobe);
      vec3 lo=min(min(d,e),min(i,j)),hi=max(max(d,e),max(i,j));
      gl_FragColor=vec4(clamp(acc.rgb/max(acc.a,.001),lo,hi),1.);
    }`);
  const sharpen=shader(intermediate.texture,outputPixel,`
    void main(){
      vec3 c=texture2D(source,st).rgb;
      vec3 a=texture2D(source,st+vec2(pixel.x,0.)).rgb;
      vec3 b=texture2D(source,st-vec2(pixel.x,0.)).rgb;
      vec3 d=texture2D(source,st+vec2(0.,pixel.y)).rgb;
      vec3 e=texture2D(source,st-vec2(0.,pixel.y)).rgb;
      vec3 lo=min(min(a,b),min(d,e)),hi=max(max(a,b),max(d,e));
      // Constrain the negative lobe so no colour channel clips the cross.
      vec3 cap=min(min(lo,c)/max(hi,vec3(.001)),(1.-max(hi,c))/max(1.-lo,vec3(.001)));
      float w=-.17*min(.75,min(cap.r,min(cap.g,cap.b)));
      vec3 result=clamp((c+w*(a+b+d+e))/(1.+4.*w),0.,1.);
      gl_FragColor=vec4(result*result,1.);
      #include <colorspace_fragment>
    }`);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),copy);
  scene.add(quad);
  let upscale=false;
  return {
    resize(width,height){
      upscale=width!==target.width||height!==target.height;
      sourcePixel.set(1/target.width,1/target.height);
      outputPixel.set(1/width,1/height);
      intermediate.setSize(upscale?width:1,upscale?height:1);
    },
    draw(renderer){
      if(upscale){
        quad.material=reconstruct;
        renderer.setRenderTarget(intermediate);
        renderer.render(scene,camera);
      }
      quad.material=upscale?sharpen:copy;
      renderer.setRenderTarget(null);
      renderer.render(scene,camera);
    },
    dispose(){
      intermediate.dispose();
      quad.geometry.dispose();
      for(const material of [copy,reconstruct,sharpen])material.dispose();
    }
  };
}
