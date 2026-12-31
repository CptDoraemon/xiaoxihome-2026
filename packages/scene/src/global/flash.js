// One quad per firing barrel. Project its forward axis into the eye plane so
// the same flash reads as a crown from behind and a jet from the side.
export function flashMaterial(T){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 xy;
      varying vec2 pulse;
      varying float side;
      void main(){
        mat4 mv=modelViewMatrix*instanceMatrix;
        vec3 dir=-normalize(mv[2].xyz);
        side=length(dir.xy);
        vec2 forward=side>.0001?dir.xy/side:vec2(1.,0.);
        vec2 local=position.xy*2.;
        xy=vec2(dot(local,forward),dot(local,vec2(-forward.y,forward.x)));
        pulse=instanceColor.xy;
        vec4 centre=mv[3];
        centre.xy+=position.xy*length(mv[0].xyz);
        gl_Position=projectionMatrix*centre;
      }`,
    fragmentShader:`
      varying vec2 xy;
      varying vec2 pulse;
      varying float side;
      void main(){
        float t=pulse.x,seed=pulse.y;
        vec2 p=xy/(.91+.08*sin(seed)-.45*t*t);
        float reach=side*max(0.,p.x);
        float a=atan(p.y,p.x+.00001)+seed+.37*t;
        float r=length(p);
        float crown=pow(.5+.5*cos(5.*a+.42*sin(3.*a)),6.);
        float tip=pow(.5+.5*cos(9.*a+seed),18.);
        float spokes=.16+crown*(.44+.13*cos(11.*a))+tip*.24;
        float star=r/spokes;
        float flow=length(vec2(p.x-.78*reach,p.y*(1.08+.46*sin(19.*reach+seed))));
        float flame=min(star,flow*(4.+t));
        float flare=exp(-5.2*r)*(1.-t);
        float opacity=1.-smoothstep(.23,1.07,flame);
        float spark=pow(.5+.5*cos(13.*a+seed),90.)*
          (1.-smoothstep(.0,.095,abs(r-.32-.53*t-.093*sin(7.*a))));
        float heat=1.-smoothstep(.08,.86,flame+.26*t);
        vec3 color=mix(vec3(1.,.102,.008),vec3(1.,.68,.057),heat);
        color=mix(color,vec3(1.,1.,.87),smoothstep(.63,1.,heat));
        float alpha=max(max(opacity,spark),flare*.91)*(1.-smoothstep(.3,1.,t));
        gl_FragColor=vec4(color,alpha*(1.-smoothstep(.83,1.,r)));
        #include <colorspace_fragment>
      }`
  })
}

export function flash(p,x,y,z,size,age,source){
  if(!(age>=0&&age<.083))return
  const t=age/.083,k=1-t
  p.flame(x,y+size*.042,z,size,size,size,{t,phase:11*Math.sin(source.fired*279.4),source})
  p.glow(x,y+size*.112,z,.44*size*k,.85*size*k,.44*size*k,0xff7622)
}
