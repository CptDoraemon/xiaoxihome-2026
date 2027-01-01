// Local floor receivers. Project a window onto the floor using the same
// light direction as the shadow pass. No light objects or render targets.
export function interiorLight(T,parent,sun,receivers){
  const parts=[]
  for(const r of receivers){
    const {x,y,z,w,d,lamps,doors,window}=r
    const fromWest=sun.x<0,dx=Math.max(.001,Math.abs(sun.x))
    const uniforms={
      span:{value:new T.Vector2(w,d)},
      axis:{value:new T.Vector3(fromWest?1:-1,-sun.z/dx,sun.y/dx)},
      lamps:{value:new T.Vector4(...lamps)},doors:{value:new T.Vector3(...doors)},
      opening:{value:new T.Vector4(window.width*.5,window.height,window.sill,window.spacing)},
      state:{value:window.enabled?0:-1}
    }
    const material=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 coord;
        void main(){
          coord=uv-.5;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 coord;
        uniform vec2 span;
        uniform vec3 axis,doors;
        uniform vec4 opening,lamps;
        uniform float state;
        float pool(vec2 q){return exp(-1.57*dot(q,q));}
        void main(){
          vec2 p=coord*span,edge=span*.5-abs(p);
          float x=span.x*.5+p.x*axis.x;
          float foot=p.y+x*axis.y, h=x*axis.z;
          float jamb=1.-smoothstep(opening.x-.11,opening.x+.02,abs(foot));
          float beam=0.;
          if(state>=0.){
            float height=1.-smoothstep(opening.y-.16,opening.y,h);
            float above=smoothstep(opening.z-.08,opening.z+.02,h);
            float mask=smoothstep(.34,.83,cos(6.28318*(h-opening.z)/opening.w));
            mask*=1.-smoothstep(.016,.13,fwidth(h));
            float trans=state>1.5?1.:above*(state>.5?1.:mask*.83+.055);
            beam=height*jamb*trans;
          }
          float door=1.-smoothstep(doors.z-.14,doors.z+.12,
            abs(p.x-(p.y>0.?doors.x:doors.y)));
          float shade=exp(-edge.x*3.)+exp(-edge.y*3.)*(1.-door);
          float glow=pool(p-lamps.xy)+pool(p-lamps.zw);
          float light=clamp(.71*beam+.29*glow+.37*door*exp(-1.53*edge.y),0.,.86);
          vec3 tint=mix(vec3(.018,.021,.055),vec3(1.,.49,.125),smoothstep(.07,.46,light));
          float a=mix(.193+.32*shade,.53,light);
          gl_FragColor=vec4(tint,a*smoothstep(0.,.066,min(edge.x,edge.y)));
          #include <colorspace_fragment>
        }`
    })
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),material)
    mesh.rotation.x=-Math.PI/2;mesh.position.set(x,z,-y)
    mesh.name='Interior light · '+r.id
    parent.add(mesh)
    parts.push({mesh,window,uniforms})
  }
  return {
    update(m){
      for(const {window,uniforms} of parts)if(window.enabled){
        const panel=window.panel(m)
        uniforms.state.value=panel?.gone?2:panel?.open?1:0
      }
    },
    dispose(){
      for(const {mesh} of parts){mesh.geometry.dispose();mesh.material.dispose()}
    }
  }
}
