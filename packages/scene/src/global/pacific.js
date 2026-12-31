import {carrier,road} from './config.js'
import {landGeometry} from './elevation.js'

// The horizon and the water share a small tile of seeded noise. All colors
// below are linear. Shore distance follows the same five segments as coast().
export function pacific(T,scene,day,range){
  let seed=163
  const pixels=new Uint8Array(256*256)
  for(let i=0;i<pixels.length;i++)pixels[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24
  const tile=new T.DataTexture(pixels,256,256,T.RedFormat)
  tile.wrapS=tile.wrapT=T.RepeatWrapping
  tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter
  tile.generateMipmaps=true;tile.needsUpdate=true
  const wakes=Array.from({length:4},()=>new T.Vector4())
  const uniforms={tile:{value:tile},time:{value:0},route:{value:road.map(p=>new T.Vector2(p.x,p.y))},
    wakes:{value:wakes},wakeCount:{value:0},deck:{value:new T.Vector2(carrier.x,carrier.y)}}
  const common=`
    varying vec3 ray;
    uniform sampler2D tile;
    uniform float time;
    const vec3 sun=vec3(-.621,.691,.37);
    const vec3 haze=vec3(.64,.836,.92);
    float noiseAt(vec2 p){return texture2D(tile,p/256.).r;}
  `
  const sky=new T.Mesh(new T.BoxGeometry(1,1,1),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:common+`
      float cloud(vec2 p){
        return .54*noiseAt(p)+.26*noiseAt(p*2.34)+.14*noiseAt(p*5.1)+.06*noiseAt(p*11.5);
      }
      void main(){
        vec3 d=normalize(ray);
        float h=max(.0,d.y);
        vec3 col=mix(haze,vec3(.036,.265,.622),smoothstep(0.,.6,h));
        col=mix(col,vec3(.012,.103,.356),smoothstep(.35,1.,h));
        vec2 p=d.xz*2.55/(h+.065)+vec2(time*.011,67.);
        float n=cloud(p);
        float edge=smoothstep(.53,.62,n)*smoothstep(.015,.18,h);
        float light=smoothstep(-.04,.13,n-cloud(p+sun.xz*.31));
        vec3 lit=mix(vec3(.67,.796,.885),vec3(1.,.974,.882),light);
        col=mix(col,lit,edge*.94);
        float s=max(0.,dot(d,sun));
        col+=vec3(1.,.83,.49)*(.2*pow(s,13.)+.55*pow(s,160.)+smoothstep(.999,.9996,s));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }
    `
  }))
  sky.scale.setScalar(3400)
  const ocean=new T.Mesh(new T.PlaneGeometry(10000,10000),new T.ShaderMaterial({
    uniforms:{...uniforms,...day?.uniforms},
    vertexShader:(day?.vertex||'')+`
      varying vec3 ray;
      varying vec3 terrainNormal;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        ${day?'inSun=sunMatrix*world;':''}
        ray=world.xyz-cameraPosition;
        terrainNormal=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader:common+(day?.fragment||'')+`
      varying vec3 terrainNormal;
      uniform vec2 route[6];
      uniform vec2 deck;
      uniform vec4 wakes[4];
      uniform int wakeCount;
      float wake(vec2 p,float ripple,float grain){
        float spray=0.;
        for(int i=0;i<4;i++){
          if(i>=wakeCount)break;
          vec4 boat=wakes[i];
          vec2 delta=p-boat.xy;
          if(dot(delta,delta)>1200.)continue;
          float along=2.5-dot(delta,boat.zw);
          float offset=abs(dot(delta,vec2(boat.w,-boat.z)));
          float edge=offset-1.24-.252*along+(ripple-.5)*1.27;
          float arc=1.-smoothstep(.01,.61+along*.057,abs(edge));
          float trail=(1.-smoothstep(.4,1.85+along*.073,offset))*smoothstep(5.,7.,along);
          float mixin=smoothstep(.23,.73,ripple+.16*grain);
          spray+=max(arc,trail*.9)*mixin*smoothstep(0.,2.,along)*(1.-smoothstep(7.,32.,along));
        }
        return min(1.,spray);
      }
      float coast(vec2 p){
        float d=1.e9;
        for(int i=0;i<5;i++){
          vec2 a=route[i],u=route[i+1]-a;
          vec2 v=p-a-u*clamp(dot(p-a,u)/dot(u,u),0.,1.);
          d=min(d,dot(v,v));
        }
        return sqrt(d);
      }
      ${range?.markings||''}
      void main(){
        vec3 dir=normalize(ray);
        vec2 p=(cameraPosition+ray).xz*vec2(1.,-1.);
        float range=length(ray);
        float d=${range?range.bank:'coast(p)'};
        ${range?`
          vec2 footprint=max(fwidth(p)*.55,vec2(.001));
          if(cameraPosition.y+ray.y<0.&&d<78.)discard;
        `:''}
        float broad=noiseAt(p*.035),grain=noiseAt(p*.19);
        float rough=noiseAt(p*1.65)-.5;
        float bank=d+broad*7.+grain*3.-5.;
        vec3 sand=vec3(.89,.708,.398)*(.94+.09*grain+rough*.11);
        vec3 col;
        ${range?'if(abs(terrainNormal.y)<.5)col=vec3(.375,.274,.134);else':''}
        if(d<78.){
          ${range?range.field:`
          float field=clamp(.67*broad+.33*grain+rough*.2,0.,1.);
          vec3 grass=mix(vec3(.095,.242,.079),vec3(.512,.607,.147),field);
          vec3 n=normalize(terrainNormal);
          float slope=1.-n.y;
          grass=mix(grass,vec3(.422,.351,.215)*(.86+.25*grain+rough*.16),smoothstep(.06,.2,slope+.036*rough));
          col=mix(grass,sand,smoothstep(57.,66.,bank+rough));
          col=mix(col,vec3(.475,.434,.31),1.-smoothstep(4.5,7.7,d+rough*.4));
          float rubber=smoothstep(.22,.78,abs(abs(d-2.05)-.86));
          float wear=.83+.12*rubber+.09*grain+.14*rough+.075*(noiseAt(p*12.)-.5);
          col=mix(col,vec3(.176,.189,.176)*wear,1.-smoothstep(4.39,4.61,d+rough*.16));
          col=mix(col,vec3(.77,.752,.58),1.-smoothstep(.045,.11+min(.45,fwidth(d)),abs(d-4.)));
          col*=1.-.22*smoothstep(74.,78.,d);
          col*=clamp(.48+.74*dot(n,sun),.38,1.24);
          `}
        }else{
          vec2 wave=p*vec2(.38,1.16);
          float a=noiseAt(wave+vec2(time*.39,time*.87));
          float b=noiseAt(wave.yx*vec2(.51,2.4)+vec2(-time*.54,time*.2));
          float ripple=a*.56+b*.32+.12*noiseAt(p*4.1+time*.5);
          float reef=noiseAt(p*.012+grain*.24);
          float depth=bank+grain*3.+ripple*2.-1.+(reef-.5)*47.*smoothstep(86.,165.,d);
          col=mix(vec3(.267,.866,.703),vec3(.008,.485,.529),smoothstep(79.,120.,depth));
          col=mix(col,vec3(.004,.139,.243),smoothstep(104.,235.,depth+23.*broad));
          col*=.77+.3*broad+.29*ripple;
          vec3 coral=mix(vec3(.021,.246,.326),vec3(.13,.689,.589),grain);
          col=mix(col,coral,.46*smoothstep(.53,.72,reef+rough*.19)*smoothstep(99.,134.,d)*(1.-smoothstep(156.,237.,d)));
          float crest=sin(d*2.+time*1.6+grain*5.+broad*10.+ripple);
          float foam=smoothstep(.51,.97,crest)*.85+.2*grain;
          col=mix(col,vec3(.855,.977,.913),clamp((1.-smoothstep(78.,90.,d))*foam+1.-smoothstep(78.,79.,d),0.,1.));
          vec3 normal=normalize(vec3((a-.5)*.36,1.,(b-.5)*.28));
          float fresnel=pow(1.-abs(dir.y),5.);
          float spec=max(0.,dot(reflect(dir,normal),sun));
          col=mix(col,vec3(.25,.588,.78),fresnel*(.15+.65*ripple));
          col+=vec3(1.,.922,.75)*(pow(spec,80.)*.95+smoothstep(.78,.91,ripple)*.49);
          // The flight deck overhangs the narrow hull. Keep the water intact
          // under that overhang and darken it up to the painted waterline.
          vec2 local=p-deck;
          if(abs(local.x)<170.&&abs(local.y)<65.){
            float beam=20.1-.32*max(0.,-120.-local.x)-.19*max(0.,local.x-98.)
              -.25*max(0.,local.x-117.)-.47*max(0.,local.x-134.);
            float edge=max(abs(local.y)-beam,abs(local.x)-143.);
            col*=mix(.32,1.,smoothstep(1.,22.,edge+ripple*4.));
            col+=vec3(.19,.34,.35)*smoothstep(.36,.9,ripple)*(1.-smoothstep(.4,2.8,abs(edge)));
          }
          float spray=noiseAt(5.1*p-time*.84);
          col=mix(col,vec3(.815,1.,.969),wake(p,ripple,grain)*(.26+spray*.78));
        }
        float cover=noiseAt(p*.005+vec2(time*.011,67.));
        col*=1.-.114*smoothstep(.56,.92,cover);
        ${day?'col*=sunVisibility();':''}
        col=mix(col,haze,1.-exp(-range*range*.00000112));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }
    `
  }))
  const land=new T.Mesh(range?new T.BoxGeometry(2*range.site.w,range.site.height+.2,2*range.site.l):landGeometry(T),ocean.material)
  ocean.rotation.x=-Math.PI/2;ocean.position.y=-.055
  if(range){
    ocean.position.x=range.site.x
    land.position.set(range.site.x,(range.site.height-.2)*.5,-range.site.y)
  }
  // Render the expensive background only where opaque models left depth open.
  land.renderOrder=1;ocean.renderOrder=2;sky.renderOrder=3
  scene.add(sky,ocean,land)
  return {
    tile,
    update(camera,t,vehicles){
      sky.position.copy(camera.position);uniforms.time.value=t
      let count=0
      for(const v of vehicles){
        if(v.type!=='boat'||!v.hp||v.speed<1||count===wakes.length)continue
        wakes[count++].set(v.x,v.y,Math.sin(v.yaw),Math.cos(v.yaw))
      }
      uniforms.wakeCount.value=count
    },
    dispose(){
      land.geometry.dispose()
      for(const mesh of [sky,ocean]){mesh.geometry.dispose();mesh.material.dispose()}
      tile.dispose()
    }
  }
}
