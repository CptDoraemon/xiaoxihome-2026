// One skybox pass. Angular terrain stays on the horizon while wave slopes
// are sampled at the world-space intersection of the eye ray and the sea.
export function sunsetSea(azimuth,elevation,{dusk=false}={}){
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
      vec2 dir=d.xz/max(.00001,length(d.xz));
      const vec2 light=vec2(${s.toFixed(6)},${c.toFixed(6)});
      float facing=dot(dir,light);
      float h=d.y;
      float span=length(dir-light);
      float heat=exp(-span*2.35);
      float arc=atan(dot(dir,vec2(-light.y,light.x)),facing);
      // A broken volcanic rim with overlapping headlands. The cove under
      // the sun stays open. Use the same silhouette in the water below it.
      float rough=clouds(dir*17.7);
      float distant=.009+.031*rough+.009*sin(arc*6.);
      float coast=smoothstep(.03,.81,cos(arc*6.+2.81+.42*sin(arc*3.+.9))+.26*sin(arc*13.));
      float summit=coast*(.047+.05*rough+.012*sin(arc*9.)+.009*grain(dir*95.)+.004*noiseAt(dir*296.));
      float foot=.001+.004*grain(dir*11.);
      vec3 col;
      if(h>=0.){
        const float altitude=${Math.sin(rad*elevation).toFixed(6)};
        float radius=length(vec2(h-altitude,span));
        float glow=exp(-radius*3.7);
        vec3 low=mix(vec3(.95,.294,.364),vec3(1.,.23,.037),heat);
        col=mix(low,vec3(.39,.34,.71),smoothstep(.016,.235,h));
        col=mix(col,vec3(.047,.119,.34),smoothstep(.19,.67,h));
        // Two wind-sheared layers, with warm undersides and lilac shadows.
        vec2 p=vec2(d.z+d.x*.34,h*2.3)*4.6;
        p.y+=.19*p.x+.107*sin(p.x*2.1)+.21*grain(p*1.4);
        float veil=clouds(p*vec2(1.42,3.2)+time*.006);
        float brush=clouds(p*vec2(3.7,11.3)-time*.013+veil*.9);
        float bank=veil+.36*(brush-.5);
        // Near the side of the projection, crossfade to the second axis
        // before the cloud streaks stretch into horizontal bands.
        float side=smoothstep(.66,1.03,abs(d.z+d.x*.34));
        if(side>0.){
          vec2 q=vec2(d.x-d.z*.34,h*2.3)*4.6;
          q.y+=.203*q.x+.112*sin(q.x*2.4)+.198*grain(q*1.7);
          bank=mix(bank,clouds(q*vec2(1.77,3.9)-time*.008),side);
        }
        vec3 edge=mix(vec3(1.,.47,.258),vec3(.95,.59,.58),smoothstep(.1,.4,h));
        vec3 cloud=mix(edge,vec3(.31,.236,.47),smoothstep(.49,.83,bank+.32*h));
        col=mix(col,cloud,.92*smoothstep(.346,.54,bank)*smoothstep(.01,.082,h));
        float threads=grain(vec2(dir.y*17.+dir.x*4.,h*192.)+rough*1.8);
        col=mix(col,vec3(1.,.37,.09),smoothstep(.56,.89,threads)*.52*(1.-smoothstep(.05,.15,h)));
        col+=vec3(1.,.63,.21)*(.57*glow+1.19*exp(-radius*17.));
        float disc=1.-smoothstep(.0137,.0154,radius);
        col+=vec3(1.,1.,.91)*disc*(1.-.68*smoothstep(.58,.91,threads));
        vec3 haze=mix(vec3(.14,.189,.389),vec3(.7,.215,.258),heat);
        col=mix(col,haze,1.-smoothstep(distant-.001,distant+.001,h));
        if(h<summit+.004){
          // Eroded folds, sunlit shelves and small white settlements.
          float flank=arc+h*.59+.006*grain(dir*69.);
          float face=grain(vec2(flank*61.,h*15.));
          float basalt=clouds(vec2(flank*128.,h*61.));
          float band=grain(vec2(arc*14.,h*387.+basalt*2.));
          float rim=smoothstep(.018,.077,h);
          vec3 rock=mix(vec3(.033,.057,.157),vec3(.128,.174,.386),.25*face+.7*basalt+.26*rim);
          rock+=vec3(.15,.076,.045)*smoothstep(.53,.91,face*.62+.38*band)*rim;
          rock=mix(rock,haze,.22*heat+.28*(1.-smoothstep(0.,.026,h)));
          float town=grain(dir*24.)+.24*grain(dir*106.);
          vec2 roof=floor(vec2(arc*324.,h*495.))+.5;
          float scatter=noiseAt(roof);
          float homes=smoothstep(.62,.84,town)*smoothstep(.31,.69,scatter)
            *smoothstep(.035,.063,h)*(1.-smoothstep(.002,.013,summit-h));
          rock=mix(rock,mix(vec3(.42,.4,.55),vec3(1.,.79,.58),scatter),homes*.84);
          rock+=vec3(.6,.29,.076)*step(.963,scatter)*homes;
          float mask=smoothstep(foot-.001,foot+.001,h)*(1.-smoothstep(summit-.0006,summit+.0008,h));
          col=mix(col,rock,mask);
        }
      }else{
        float depth=-h;
        float range=max(cameraPosition.y,.25)/max(.0001,depth);
        vec2 q=cameraPosition.xz+range*d.xz;
        // Stretch the wave crests across the sun path, fade subpixel
        // highlights before the horizon and retain a broad warm reflection.
        vec2 uv=vec2(dot(q,light),dot(q,vec2(-light.y,light.x)));
        vec2 swell=texture2D(tile,(uv*vec2(.41,.103)+time*vec2(.149,-.069))/256.).gb-.5;
        vec2 ripple=texture2D(tile,(uv*vec2(2.83,.57)+swell*2.1-time*.36)/256.).gb-.5;
        float detail=smoothstep(.015,.105,depth);
        vec2 slope=(1.02*swell+1.26*ripple)*detail;
        float shimmer=noiseAt(uv*vec2(5.19,1.31)+slope*2.4+time*.51)-.5;
        float reflected=max(0.,depth+(.146*slope.x+.065*shimmer));
        float amber=exp(-span*span*4.6);
        vec3 sky=mix(vec3(.395,.32,.566),vec3(1.,.534,.277),amber);
        sky=mix(sky,vec3(.114,.138,.336),.51*smoothstep(.018,.072,summit)*(1.-smoothstep(.008,.117,reflected)));
        vec3 water=mix(vec3(.009,.035,.151),vec3(.005,.242,.308),smoothstep(.25,.9,depth));
        col=mix(water,sky,exp(-reflected*5.85));
        col*=1.+detail*(.38*slope.x+.22*shimmer);
        float offset=max(.0,span+.18*slope.y);
        float trail=exp(-offset*offset/(.0016+.124*depth*depth));
        float stars=smoothstep(.153,.442,slope.x+.59*shimmer)*detail;
        col+=vec3(1.,.54,.181)*exp(-span*6.2-depth*4.6)*.52;
        col+=vec3(1.,.78,.44)*trail*(.42+4.1*stars)*exp(-depth*3.9);
        col+=vec3(.56,.68,.93)*stars*.24;
      }
      ${dusk?'col=mix(col,col*vec3(.29,.34,.56)+vec3(.014,.006,.022),climate.w);':''}
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`
}
