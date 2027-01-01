// Instanced soft particles sample the ocean's existing seeded noise tile.
// The unused depth scale carries opacity, 2 + opacity for hot gas or
// 4 + opacity for a smooth glow that falls off before the edge of its quad.
export function particles(T,tile){
  const puff=new T.ShaderMaterial({
    uniforms:{tile:{value:tile}},transparent:true,depthWrite:false,
    vertexShader:`
      varying vec2 xy;
      varying vec3 paint;
      varying float density;
      varying vec2 offset;
      void main(){
        mat4 mv=modelViewMatrix*instanceMatrix;
        vec4 centre=mv[3];
        centre.xy+=position.xy*vec2(length(mv[0].xyz),length(mv[1].xyz));
        gl_Position=projectionMatrix*centre;
        xy=uv*2.-1.;
        paint=instanceColor;
        offset=instanceMatrix[3].xz*.029;
        density=length(instanceMatrix[2].xyz);
      }`,
    fragmentShader:`
      uniform sampler2D tile;
      varying vec2 xy;
      varying vec3 paint;
      varying float density;
      varying vec2 offset;
      void main(){
        float r=dot(xy,xy);
        if(r>1.)discard;
        if(density>5.5){
          float a=exp(-r*4.7)*(1.-smoothstep(.63,1.,r));
          vec3 hot=mix(paint,vec3(9.,6.,2.8),exp(-r*73.));
          gl_FragColor=vec4(hot,a*(density-6.));
          #include <colorspace_fragment>
          return;
        }
        if(density>3.5){
          float falloff=pow(1.-r,2.8)*smoothstep(-.16,.095,xy.y);
          gl_FragColor=vec4(paint,(density-4.)*falloff);
          #include <colorspace_fragment>
          return;
        }
        vec2 q=offset+xy*.019;
        float n=.55*texture2D(tile,q).r+.29*texture2D(tile,q*2.7).r+.16*texture2D(tile,q*7.8).r;
        float core=1.-smoothstep(.04,.91,r+.61*(.5-n));
        float a=mod(density,2.)*core*(.59+.57*n);
        vec3 tint=paint*(.67+.56*n+.24*xy.y);
        if(density>1.5){
          float f=smoothstep(.33,1.15,core*.55+n*.69-.11*xy.y);
          tint=mix(paint,vec3(1.,.89,.39),f*f);
        }
        gl_FragColor=vec4(tint,clamp(a,0.,1.));
        #include <colorspace_fragment>
      }`
  })
  const ripple=new T.ShaderMaterial({
    uniforms:{tile:{value:tile}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      varying vec2 xy;
      varying vec4 paint;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        xy=uv*2.-1.;
        paint=vec4(instanceColor,length(instanceMatrix[1].xyz));
      }`,
    fragmentShader:`
      uniform sampler2D tile;
      varying vec2 xy;
      varying vec4 paint;
      void main(){
        float r=length(xy);
        float ring=smoothstep(.61,.9,r)*(1.-smoothstep(.9,1.,r));
        float alpha=paint.a>2.?(paint.a-2.)*(1.-smoothstep(.08,1.,r)):paint.a*ring;
        if(paint.a>3.5){
          // Rotor wash breaks into patches of foam as it spreads out.
          vec2 noise=texture2D(tile,xy*.066+.5).rg;
          float d=r+.17*(noise.x-.5);
          alpha=(paint.a-4.)*smoothstep(.52,.85,d)*(1.-smoothstep(.85,1.,d))*smoothstep(.19,.68,noise.y);
        }
        gl_FragColor=vec4(paint.rgb,alpha);
        #include <colorspace_fragment>
      }`
  })
  ripple.forceSinglePass=true
  return {puff,ripple}
}
