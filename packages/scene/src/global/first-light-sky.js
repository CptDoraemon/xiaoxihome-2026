// First Light only. Spherical cloud layers meet a wind-rippled ocean at dawn.
import {wakes} from './naval-group.js'
export const dawn=(X,ships)=>`
  uniform float shipSpeed,fleetTravel;
  ${wakes(ships,true)}
  float bank(vec2 uv){
    return .52*noiseAt(uv)+.28*noiseAt(uv*2.14+31.)+
      .14*noiseAt(uv*4.53-17.)+.06*noiseAt(uv*9.1);
  }
  void main(){
    vec3 d=normalize(ray);
    vec3 east=normalize(vec3(-.8,.145,-1.));
    float side=length(d.xz-east.xz);
    float glow=exp(-3.6*side);
    vec3 horizon=mix(vec3(.46,.48,.61),vec3(1.48,.59,.21),glow);
    vec3 rgb;
    if(d.y>=0.){
      float h=d.y;
      float r=length(d-east);
      rgb=mix(horizon,vec3(.036,.126,.286),1.-exp(-4.6*h));
      rgb+=vec3(1.,.36,.085)*exp(-6.2*r);
      rgb+=vec3(3.,1.9,.94)*(1.-smoothstep(.023,.026,r));
      vec2 p=d.xz/(h+.095)*vec2(4.3,8.9)+vec2(.014*time,43.);
      float a=bank(p);
      float cover=smoothstep(.42,.68,a)*smoothstep(.012,.115,h);
      vec3 rim=mix(vec3(.68,.61,.64),vec3(1.6,.68,.255),glow);
      vec3 shadow=mix(vec3(.115,.162,.27),vec3(.365,.21,.27),glow);
      rgb=mix(rgb,mix(rim,shadow,smoothstep(.43,.67,a)),cover*.92);
      float band=bank(vec2(d.x-d.z,d.y*5.)*12.+vec2(67.,.01*time));
      rgb=mix(rgb,shadow,.57*smoothstep(.44,.68,band)*smoothstep(.0,.025,h)*(1.-smoothstep(.035,.11,h)));
    }else{
      float depth=-d.y;
      vec2 point=vec2(cameraPosition.x-${X.toFixed(1)},-cameraPosition.z)+
        vec2(d.x,-d.z)*max(1.,cameraPosition.y)/max(depth,.001);
      vec2 uv=(point+vec2(0.,time*10.))*vec2(.62,1.23);
      vec2 chop=texture2D(tile,(uv+time*vec2(.5,1.3))/256.).gb-.5;
      float crest=texture2D(tile,(uv*2.7-time*1.8)/256.).a;
      float slope=chop.x+.65*chop.y+.46*(crest-.5);
      rgb=mix(vec3(.056,.135,.193),vec3(.004,.055,.089),smoothstep(.0,.53,depth));
      rgb*=1.+slope*.84;
      float trail=exp(-side*side/(.003+.26*depth*depth)-4.*depth);
      rgb+=vec3(1.,.405,.125)*trail*(.46+3.*smoothstep(.08,.37,slope));
      rgb+=vec3(.23,.42,.48)*smoothstep(.39,.56,slope);
      float eddy=texture2D(tile,(uv*.135+vec2(time*.42,0.))/256.).r;
      float foam=formation(point,slope+1.2*(crest-.5)+.72*(eddy-.5));
      rgb=mix(rgb,vec3(.48,.86,.89),foam);
      rgb=mix(rgb,horizon,exp(-depth*88.)*.85);
    }
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
  }`
