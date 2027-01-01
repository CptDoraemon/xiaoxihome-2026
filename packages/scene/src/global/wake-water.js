import {airport,bridges,carrier,road,runway} from './wake-data.js'
import {landGeometry} from './wake-elevation.js'

// The shoreline shader and the CPU height sampler share the same road,
// runway and bridge data. These uniforms belong only to this landscape.
export function water(T){
  const vec=p=>'vec2('+p.x.toFixed(6)+','+p.y.toFixed(6)+')'
  const axis=b=>vec({x:b.u,y:b.v})
  const shores=`
    uniform vec2 route[6];
    float blendShore(float a,float b,float k){
      float h=max(0.,k-abs(a-b));
      return min(a,b)-h*h/(4.*k);
    }
    float coast(vec2 p,out float roadDist){
      float d=1.e9;
      for(int i=0;i<5;i++){
        vec2 a=route[i],u=route[i+1]-a;
        vec2 v=p-a-u*clamp(dot(p-a,u)/dot(u,u),0.,1.);
        d=min(d,dot(v,v));
      }
      roadDist=sqrt(d);
      float margin=clamp(min(min((roadDist-40.)/28.,(145.-roadDist)/30.),min((p.x+550.)/180.,(500.-p.y)/180.)),0.,1.);
      d=roadDist+margin*(6.*sin(.032*p.x+.027*p.y)+4.*cos(.051*p.y-.022*p.x)+2.*cos(.086*p.x+.043*p.y));
      vec2 dir=${axis(airport)},r=p-${vec(runway)};
      float end=max(0.,abs(dot(r,dir))-${(runway.length/2).toFixed(1)});
      d=blendShore(d,43.+length(vec2(dot(r,vec2(dir.y,-dir.x)),end)),30.);
      ${bridges.map(b=>`{
        vec2 off=p-${vec(b)},axis=${axis(b)};
        float n=abs(dot(off,vec2(axis.y,-axis.x)));
        d=-blendShore(-d,-min(178.-n,${(78+b.gap/2).toFixed(1)}-abs(dot(off,axis))+.002*n*n),42.);
      }`).join('')}
      return d;
    }
    vec2 waves(vec2 p,float t){
      return vec2(dot(p,vec2(.32,.71)),dot(p,vec2(-.69,.48)))+vec2(1.64,1.27)*t;
    }
  `
  const foam=`
          // The flight deck overhangs the narrow hull. Keep the water intact
          // under that overhang and darken it up to the painted waterline.
          vec2 local=p-deck;
          local*=vec2(${(145/carrier.halfLength).toFixed(6)},${(33/carrier.halfWidth).toFixed(6)});
          if(abs(local.x)<170.&&abs(local.y)<65.){
            float beam=20.1-.32*max(0.,-120.-local.x)-.19*max(0.,local.x-98.)
              -.25*max(0.,local.x-117.)-.47*max(0.,local.x-134.);
            float edge=max(abs(local.y)-beam,abs(local.x)-143.);
            col*=mix(vec3(.18,.29,.36),vec3(1.),smoothstep(-2.,21.,edge+7.*(ripple-.5)));
            foam=max(foam,froth*(1.-smoothstep(.38,2.55,abs(edge+1.9*(ripple-.5)))));
          }
  `
  return {shores,foam,landGeometry,uniforms:{
    route:{value:road.map(p=>new T.Vector2(p.x,p.y))},
    deck:{value:new T.Vector2(carrier.x,carrier.y)}
  }}
}
