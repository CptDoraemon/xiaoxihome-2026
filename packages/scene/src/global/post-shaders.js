// All intermediate colour is linear. The final screen pass alone encodes sRGB.
export const fullscreen=`
  varying vec2 st;
  void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const view=`
  varying vec2 st;
  uniform sampler2D src,depthMap;
  uniform vec2 px,clipZ,tanView,jitter;
  float rangeAt(vec2 uv){
    float z=texture2D(depthMap,uv).r;
    return clipZ.x*clipZ.y/mix(clipZ.y,clipZ.x,z);
  }
  vec3 eyeAt(vec2 uv,float z){return vec3((uv*2.-1.+jitter)*tanView,-1.)*z;}
`
// Reproject with the previous jittered view-projection. History stores linear
// eye distance in alpha, so a near-plane change does not invalidate its units.
export const resolve=view+`
  uniform mat4 prevFromView;
  uniform sampler2D prior;
  uniform float persistence;
  void main(){
    float z=rangeAt(st);
    vec3 rgb=texture2D(src,st).rgb;
    vec4 old=prevFromView*vec4(eyeAt(st,z),1.);
    vec2 uv=old.xy/max(.001,old.w)*.5+.5;
    if(persistence>0.&&old.w>0.&&all(lessThan(abs(uv-.5),vec2(.5)))){
      vec4 h=texture2D(prior,uv);
      vec3 a=texture2D(src,st+vec2(px.x,0.)).rgb;
      vec3 b=texture2D(src,st-vec2(px.x,0.)).rgb;
      vec3 c=texture2D(src,st+vec2(0.,px.y)).rgb;
      vec3 d=texture2D(src,st-vec2(0.,px.y)).rgb;
      vec3 lo=min(rgb,min(min(a,b),min(c,d))),hi=max(rgb,max(max(a,b),max(c,d)));
      vec3 history=clamp(h.rgb,lo,hi);
      float valid=1.-smoothstep(.004,.024,abs(h.a-old.w)/max(1.,old.w));
      if(z>clipZ.y*.99&&h.a>clipZ.y*.99)valid=1.;
      float motion=length((st-uv)/px);
      float diff=abs(dot(rgb-history,vec3(.2126,.7152,.0722)));
      float weight=persistence*valid*(1.-.67*smoothstep(1.,34.,motion))/(1.+diff*2.);
      rgb=mix(rgb,history,weight);
    }
    gl_FragColor=vec4(rgb,z);
  }
`
export const bright=`
  uniform sampler2D src;
  uniform vec2 px;
  varying vec2 st;
  vec3 extract(vec2 offset){
    vec3 c=texture2D(src,st+offset*px).rgb;
    float lum=dot(c,vec3(.2126,.7152,.0722));
    return min(c,vec3(8.))*smoothstep(.85,1.65,lum);
  }
  void main(){
    vec3 sum=extract(vec2(0.))*2.+extract(vec2(1.,1.))+extract(vec2(-1.,-1.))
      +extract(vec2(1.,-1.))+extract(vec2(-1.,1.));
    gl_FragColor=vec4(sum/6.,1.);
  }
`
export const blur=`
  uniform sampler2D bloom;
  uniform vec2 stepUV;
  varying vec2 st;
  void main(){
    vec3 c=texture2D(bloom,st).rgb*.227027;
    c+=.316216*(texture2D(bloom,st+stepUV*1.384615).rgb+texture2D(bloom,st-stepUV*1.384615).rgb);
    c+=.070270*(texture2D(bloom,st+stepUV*3.230769).rgb+texture2D(bloom,st-stepUV*3.230769).rgb);
    gl_FragColor=vec4(c,1.);
  }
`
// Front-to-back integration through a world-space cloud layer. The same
// density field modulates sunlight in the lower atmosphere.
export const volume=view+`
  uniform sampler2D grain,sunDepth;
  uniform vec4 climate;
  uniform mat4 eyeToWorld,sunMatrix;
  uniform float clock;
  float noise3(vec3 p){
    float y=floor(p.y),f=fract(p.y);
    vec2 uv=(p.xz+vec2(31.,17.)*y)/256.;
    return mix(textureLod(grain,uv,0.).r,textureLod(grain,uv+vec2(31.,17.)/256.,0.).r,f*f*(3.-2.*f));
  }
  float cloud(vec3 pos){
    float h=(pos.y-505.)/238.;
    vec3 p=pos*vec3(.0029,.006,.0029)+vec3(clock*.012,2.,67.);
    float d=noise3(p)*.62+noise3(p*2.46)*.26+noise3(p*6.5)*.12;
    float edge=smoothstep(0.,.2,h)*(1.-smoothstep(.57,1.,h));
    return smoothstep(.48,.72,d+.135*climate.x+.06*climate.y)*edge;
  }
  void main(){
    vec3 origin=eyeToWorld[3].xyz;
    vec3 dir=normalize(mat3(eyeToWorld)*eyeAt(st,1.));
    vec3 sun=normalize(mix(vec3(-.621,.691,.37),vec3(-.85,.128,.5),climate.z));
    float phase=max(0.,dot(dir,sun));
    vec3 tint=mix(vec3(1.,.95,.84),vec3(1.,.51,.23),climate.z);
    float trans=1.;
    vec3 light=vec3(0.);
    if(abs(dir.y)>.019){
      float b=(505.-origin.y)/dir.y,e=(743.-origin.y)/dir.y;
      float begin=max(0.,min(b,e)),end=min(6700.,max(b,e));
      float stepSize=(end-begin)/12.;
      if(stepSize>0.)for(int i=0;i<12;i++){
        vec3 pos=origin+dir*(begin+(float(i)+.5)*stepSize);
        float d=cloud(pos);
        if(d>.005){
          float sunlit=exp(-2.3*cloud(pos+sun*66.));
          float alpha=1.-exp(-.024*d*stepSize);
          vec3 scatter=mix(vec3(.37,.52,.67),vec3(.29,.19,.23),climate.z);
          scatter+=tint*sunlit*(.73+1.04*pow(phase,11.));
          scatter*=1.-.5*climate.x-.24*climate.y;
          light+=scatter*trans*alpha;
          trans*=1.-alpha;
          if(trans<.022)break;
        }
      }
    }
    float fade=smoothstep(.03,.22,abs(dir.y));
    gl_FragColor=vec4(light*fade,(1.-trans)*fade);
  }
`
export const finish=view+`
  uniform vec3 shimmer;
  uniform float clock;
  uniform sampler2D glowMap,cloudMap,sunDepth;
  uniform mat4 eyeToWorld,sunMatrix;
  uniform vec4 climate;
  vec3 neighbour(vec2 p){return eyeAt(p,rangeAt(p));}
  float occlusion(vec3 pos,float z){
    if(z<.65||z>86.)return 1.;
    vec2 x=vec2(px.x,0.),y=vec2(0.,px.y);
    vec3 l=pos-neighbour(st-x),r=neighbour(st+x)-pos;
    vec3 b=pos-neighbour(st-y),t=neighbour(st+y)-pos;
    vec3 n=normalize(cross(abs(l.z)<abs(r.z)?l:r,abs(b.z)<abs(t.z)?b:t));
    float radius=clamp(.44/(z*px.y*tanView.y),2.,22.);
    vec2 dir=vec2(.924,.383);
    float sum=0.;
    for(int i=0;i<8;i++){
      vec3 delta=neighbour(st+px*dir*radius*(.22+.106*float(i)))-pos;
      float len=max(.001,length(delta));
      sum+=max(0.,dot(delta,n)/len-.12)*(1.-smoothstep(.06,1.35,len));
      dir=mat2(-.737,.676,-.676,-.737)*dir;
    }
    return 1.-min(.43,sum*.122)*(1.-smoothstep(45.,86.,z));
  }
  vec3 shafts(vec3 pos){
    vec3 ray=mat3(eyeToWorld)*pos;
    float len=length(ray);
    if(len<4.)return vec3(0.);
    vec3 dir=ray/len;
    vec3 sun=normalize(mix(vec3(-.621,.691,.37),vec3(-.85,.128,.5),climate.z));
    float phase=max(0.,dot(dir,sun));
    if(phase<.32)return vec3(0.);
    float distanceLimit=min(len,94.),sum=0.;
    vec3 entry=(sunMatrix*eyeToWorld[3]).xyz*.5+.5;
    vec3 delta=mat3(sunMatrix)*dir*distanceLimit/16.;
    float j=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
    for(int i=0;i<8;i++){
      vec3 p=entry+delta*(float(i)+j);
      float shade=step(p.z-.0003,texture2D(sunDepth,p.xy).r);
      sum+=mix(shade,1.,smoothstep(.41,.5,max(abs(p.x-.5),abs(p.y-.5))));
    }
    float light=(.24+pow(phase,12.))*smoothstep(.32,.86,phase)*(1.-.76*climate.x);
    return mix(vec3(1.,.89,.64),vec3(1.,.43,.16),climate.z)*light*distanceLimit*sum*.000151;
  }
  void main(){
    vec2 sampleAt=st;
    #ifdef HIGH_FX
      if(shimmer.z>0.){
        vec2 q=(st-shimmer.xy)*vec2(px.y/px.x,1.);
        q.y-=.078;
        float r=length(q*vec2(18.,8.6));
        if(r<1.){
          float wave=sin(q.y*123.-clock*12.+sin(72.*q.x+clock*3.));
          float strength=(1.-smoothstep(.12,1.,r))*shimmer.z;
          sampleAt+=px*vec2(1.38*wave,.65*sin(q.x*166.+clock*8.))*strength;
        }
      }
    #endif
    vec3 color=texture2D(src,sampleAt).rgb;
    #ifdef HIGH_FX
      float z=rangeAt(st);
      vec3 pos=eyeAt(st,z);
      color*=occlusion(pos,z);
      if(z>clipZ.y*.98){
        vec4 cloud=texture2D(cloudMap,st);
        color=color*(1.-cloud.a)+cloud.rgb;
      }
      color+=shafts(pos)+texture2D(glowMap,st).rgb*.29;
      // Preserve dark material colours and roll high radiance into white.
      vec3 highlight=max(color-.64,vec3(0.));
      color=min(color,vec3(.64))+.36*highlight/(highlight+.36);
    #endif
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }
`
