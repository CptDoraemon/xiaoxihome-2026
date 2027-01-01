// A distant sky and sea in one pass. Rays below the horizon intersect a
// world-space plane, so the ripples move with the camera rather than the screen.
export function sunsetSea(azimuth,elevation){
  const rad=Math.PI/180,s=Math.sin(azimuth*rad),c=-Math.cos(azimuth*rad)
  return `
    float grain(vec2 uv) {
      vec2 i=floor(uv), f=fract(uv);
      return noiseAt(i+f*f*(3.-2.*f)+.5);
    }
    float clouds(vec2 q){
      return grain(q)*.5+grain(q*2.1)*.28+grain(q*4.6)*.15+grain(q*9.1)*.07;
    }
    void main(){
      vec3 d=normalize(ray);
      vec2 dir=normalize(d.xz);
      const vec2 light=vec2(${s.toFixed(6)},${c.toFixed(6)});
      float facing=dot(dir,light);
      float nearSun=max(0.,facing);
      float h=d.y;
      float arc=atan(d.z,d.x);
      float ridge=clouds(dir*11.);
      float distant=.006+ridge*.03+.009*sin(arc*6.);
      float coast=smoothstep(.15,.73,cos(arc*7.-.54)+.27*sin(arc*14.));
      float cut=coast*(.045+.016*sin(arc*19.)+.035*grain(dir*15.)+.013*grain(dir*90.));
      vec3 col;
      if(h>0.){
        float distSun=length(vec2(h-${Math.sin(rad*elevation).toFixed(6)},length(dir-light)));
        float glow=exp(-distSun*3.25);
        vec3 low=mix(vec3(.85,.36,.48),vec3(1.,.35,.095),nearSun);
        col=mix(low,vec3(.26,.27,.65),smoothstep(.025,.26,h));
        col=mix(col,vec3(.052,.12,.34),smoothstep(.22,.94,h));
        vec2 p=vec2(d.z+d.x*.37,h*2.)*5.;
        p.y+=.16*p.x+.071*sin(p.x*2.5);
        float streak=clouds(p*vec2(1.15,3.1)+time*.004);
        float a=smoothstep(.435,.74,streak)*smoothstep(.0,.075,h);
        col=mix(col,mix(vec3(1.,.48,.30),vec3(.36,.22,.42),smoothstep(.2,.59,h)),a*.87);
        col+=vec3(1.,.63,.16)*(glow*.42+.8*exp(-distSun*21.));
        col+=vec3(1.,1.,.92)*(1.-smoothstep(.014,.015,distSun));
        if(h<distant)col=mix(vec3(.103,.15,.355),vec3(.48,.169,.29),glow*.69);
        if(h<cut)col=mix(vec3(.057,.088,.233),vec3(.12,.18,.38),ridge+glow*.22+.27*clouds(dir*67.+h*22.));
      }else{
        float depth=-h;
        float range=min(3400.,cameraPosition.y/max(.002,depth));
        vec2 q=cameraPosition.xz+range*d.xz;
        float glint=grain(q*vec2(1.8,.3)+time*.3)+.45*grain(q*.47-time*.18);
        float waves=clouds(q*vec2(.41,.052)+time*.089);
        float blaze=exp(-length(dir-light)*mix(8.,22.,smoothstep(.0,.5,depth)));
        vec3 water=mix(vec3(.033,.081,.226),vec3(.007,.27,.348),smoothstep(.17,.94,depth));
        vec3 reflections=mix(vec3(.32,.24,.44),vec3(.99,.48,.26),pow(nearSun,6.));
        col=mix(water,reflections,exp(-depth*5.)*(.76+.25*waves));
        col*=.69+.48*waves+.26*glint;
        col+=vec3(1.,.65,.30)*blaze*(.29+smoothstep(.79,1.29,glint)*2.5)*exp(-depth*2.);
        col=mix(col,reflections,1.-smoothstep(.0,.012,depth));
      }
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
}
