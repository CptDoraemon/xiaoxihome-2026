import {airport,bridges,carrier,road,runway} from './config.js'
import {landGeometry} from './elevation.js'

// The horizon and the water share a small tile of seeded noise. All colors
// below are linear. Shore distance follows the same five segments as coast().
export function pacific(T,scene,day,range){
  let seed=163
  // Keep R identical for terrain, particles and sky. Pack a periodic slope
  // field and smoothed height into the other channels, mipmapped together.
  const pixels=new Uint8Array(256*256*4)
  for(let i=0;i<pixels.length;i+=4)pixels[i]=(seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24
  const sample=(x,y)=>pixels[((x&255)+256*(y&255))*4]
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const i=(x+256*y)*4
    const l=sample(x-1,y),r=sample(x+1,y),a=sample(x,y-1),b=sample(x,y+1)
    pixels[i+1]=(255+r-l)*.5
    pixels[i+2]=(255+b-a)*.5
    pixels[i+3]=(l+r+a+b+pixels[i]*4)/8
  }
  const tile=new T.DataTexture(pixels,256,256,T.RGBAFormat)
  tile.wrapS=tile.wrapT=T.RepeatWrapping
  tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter
  tile.generateMipmaps=true;tile.needsUpdate=true
  const uniforms={volumeSky:{value:false},tile:{value:tile},time:{value:0}}
  const common=`
    varying vec3 ray;
    uniform vec4 climate;
    uniform vec3 mist;
    uniform float density;
    uniform sampler2D tile;
    uniform float time;
    const vec3 sun=vec3(-.621,.691,.37);
    float sunshine(){return ${range?'0.':'(1.-climate.x)*(1.-climate.z)'};}
    #define haze mist
    float noiseAt(vec2 p){return texture2D(tile,p/256.).r;}
  `
  const climate=new T.Vector4(0,0,0,0)
  uniforms.climate={value:climate}
  uniforms.mist={value:scene.fog.color}
  uniforms.density={value:scene.fog.density}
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
      uniform bool volumeSky;
      float cloud(vec2 p){
        return .54*noiseAt(p)+.26*noiseAt(p*2.34)+.14*noiseAt(p*5.1)+.06*noiseAt(p*11.5);
      }
      void main(){
        vec3 d=normalize(ray);
        float h=max(.0,d.y);
        vec3 col=mix(haze,${range?'vec3(.036,.265,.622)':'vec3(.018,.333,.837)'},smoothstep(0.,.6-.18*sunshine(),h));
        col=mix(col,${range?'vec3(.012,.103,.356)':'vec3(.009,.164,.535)'},smoothstep(.35,1.,h));
        col=mix(col,vec3(.104,.143,.246),climate.z*smoothstep(.03,.48,h));
        col=mix(col,mix(haze,vec3(.066,.108,.183),smoothstep(.015,.53,h)),climate.x);
        vec2 p=d.xz*2.55/(h+.065)+vec2(time*.011,67.);
        float n=cloud(p);
        float edge=smoothstep(.53,.62,n+.167*climate.x+.087*climate.y)*smoothstep(.015,.18,h);
        float light=smoothstep(-.04,.13,n-cloud(p+sun.xz*.31));
        vec3 lit=mix(vec3(.67,.796,.885),vec3(1.,.974,.882),light);
        lit=mix(lit,mix(vec3(.09,.127,.169),vec3(.375,.422,.486),light),climate.x*(.61+.39*climate.y));
        lit=mix(lit,mix(vec3(.39,.22,.253),vec3(1.,.59,.292),light),climate.z);
        if(!volumeSky)col=mix(col,lit*(.72+.46*n),edge*.94);
        vec3 sunDir=normalize(mix(sun,vec3(-.85,.128,.5),climate.z));
        float s=max(0.,dot(d,sunDir))*(1.-.41*climate.x);
        col+=vec3(1.,.83,.49)*(.2*pow(s,13.)+.55*pow(s,160.)+smoothstep(.999,.9996,s));
        col+=vec3(.97,.271,.055)*climate.z*(.5*pow(s,7.)+.7*pow(s,120.));
        if(climate.w>.0){
          float a=atan(d.x,-d.z);
          float zig=.046*noiseAt(vec2(h*39.,33.))+.017*noiseAt(vec2(h*141.,17.));
          float line=abs(a-.252-zig+.19*h);
          float arc=(1.-smoothstep(.001,.005,line))*smoothstep(.012,.07,h)*(1.-smoothstep(.28,.45,h));
          col+=vec3(.54,.69,1.)*climate.w*(arc*2.3+.22*exp(-line*4.));
        }
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }
    `
  }))
  sky.scale.setScalar(3400)
  sky.renderOrder=3
  scene.add(sky)
  const horizon={
    tile,time:uniforms.time,island:!range,climate,volumeSky:uniforms.volumeSky,
    update(camera,t){
      sky.position.copy(camera.position);uniforms.time.value=t
      uniforms.density.value=scene.fog.density
    },
    dispose(){
      sky.geometry.dispose();sky.material.dispose();tile.dispose()
    }
  }
  // A map with its own floor only needs the horizon and noise tile.
  if(range?.customGround)return horizon

  const wakes=Array.from({length:4},()=>new T.Vector4())
  const flow=wakes.map(()=>new T.Vector2()),courses=new WeakMap()
  Object.assign(uniforms,{route:{value:road.map(p=>new T.Vector2(p.x,p.y))},
    wakes:{value:wakes},flow:{value:flow},wakeCount:{value:0},deck:{value:new T.Vector2(carrier.x,carrier.y)}})
  // A world-aligned patch follows the viewer in whole grid steps. The
  // outermost ring spans the horizon and stays flat even as the grid moves.
  const spacing=1.6,divisions=range?1:112
  const grid=new T.PlaneGeometry(10000,10000,divisions,divisions)
  if(!range){
    const attr=grid.attributes.position
    const remap=u=>Math.abs(u)>4999?u:u*divisions*spacing/10000
    for(let i=0;i<attr.count;i++)attr.setXY(i,remap(attr.getX(i)),remap(attr.getY(i)))
    grid.setAttribute('occlusion',new T.Float32BufferAttribute(new Float32Array(attr.count),1))
  }
  const vec=p=>'vec2('+p.x.toFixed(6)+','+p.y.toFixed(6)+')'
  const axis=b=>vec({x:b.u,y:b.v})
  const shores=range?'':`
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
  const ocean=new T.Mesh(grid,new T.ShaderMaterial({
    uniforms:{...uniforms,...day?.uniforms},
    vertexShader:shores+(day?.vertex||'')+`
      varying vec3 ray;
      uniform float time;
      varying vec3 terrainNormal;
      ${range?'':'attribute float occlusion; varying float horizon;'}
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        ${range?'':`
          horizon=occlusion;
          // Only the water plane is rotated. Fade before the shared
          // shoreline triangles and before the grid's stretched rim.
          if(modelMatrix[1].y<.5){
            float fade=1.-smoothstep(49.,86.,distance(world.xyz,cameraPosition));
            if(fade>0.){
              vec2 p=vec2(world.x,-world.z);
              float unused;
              float amplitude=fade*smoothstep(82.,99.,coast(p,unused));
              world.y+=dot(sin(waves(p,time)),vec2(.118,.064))*amplitude;
            }
          }
        `}
        ${day?'inSun=sunMatrix*world;':''}
        ray=world.xyz-cameraPosition;
        terrainNormal=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader:common+shores+(day?.fragment||'')+`
      varying vec3 terrainNormal;
      ${range?'':'varying float horizon;'}
      uniform vec2 deck;
      uniform vec4 wakes[4];
      uniform vec2 flow[4];
      uniform int wakeCount;
      vec2 wake(vec2 p,float ripple,float bubbles){
        float spray=0.,contact=0.;
        for(int i=0;i<4;i++){
          if(i>=wakeCount)break;
          vec4 boat=wakes[i];
          vec2 delta=p-boat.xy;
          float dist2=dot(delta,delta);
          if(dist2>2304.)continue;
          float power=flow[i].x;
          float axis=dot(delta,boat.zw),side=dot(delta,vec2(boat.w,-boat.z));
          if(dist2<36.){
            float rim=length(vec2(side,max(0.,abs(axis)-2.22)))+ripple*.53;
            contact=max(contact,1.-smoothstep(1.69,3.11,rim));
            spray=max(spray,(1.-smoothstep(.08,.48,abs(rim-1.97)))*bubbles*(.14+.39*power));
          }
          float along=3.2-axis, tail=max(0.,along-6.);
          if(power<.01||along<0.||tail>7.+34.*power)continue;
          float offset=abs(side+tail*tail*flow[i].y);
          float edge=offset-1.11-(.17+.103*power)*along+(ripple-.5)*(1.2+.14*tail);
          float fan=1.-smoothstep(.05,.64+along*.051,abs(edge));
          float wash=abs(offset-.62-.038*tail+(ripple-.5)*.82);
          float jets=(1.-smoothstep(.09,.65+tail*.092,wash))*smoothstep(5.8,7.6,along);
          float broken=smoothstep(.18,.87,ripple*.63+bubbles*.59);
          float fade=1.-smoothstep(1.+power*6.,7.+34.*power,tail);
          spray+=max(fan,jets)*broken*fade*smoothstep(0.,2.,along)*smoothstep(.01,.65,power)*(1.-smoothstep(1450.,2304.,dist2));
        }
        return vec2(spray,contact);
      }
      ${range?.markings||''}
      void main(){
        vec3 dir=normalize(ray);
        vec2 p=(cameraPosition+ray).xz*vec2(1.,-1.);
        float range=length(ray);
        float roadDist;
        float d=${range?range.bank:'coast(p,roadDist)'};
        ${range?`
          vec2 footprint=max(fwidth(p)*.55,vec2(.001));
          if(cameraPosition.y+ray.y<0.&&d<78.)discard;
        `:''}
        float broad=noiseAt(p*.035),grain=noiseAt(p*.19);
        float rough=noiseAt(p*1.65)-.5;
        ${range?'':`
          // Run-up straddles the land and ocean meshes. Use the same
          // shoreline field on both so the foam never reveals their join.
          float surge=1.47+.75*sin(time*1.87+grain*2.7+broad*6.4)
            +.41*sin(time*.95+grain*4.1)+1.3*(grain-.5)+1.08*rough;
          d+=smoothstep(69.,76.,d)*(1.-smoothstep(80.,94.,d))*max(.1,surge);
        `}
        float bank=d+broad*7.+grain*3.-5.;
        vec3 sand=${range?'vec3(.89,.708,.398)':'vec3(.974,.852,.616)'}*(.94+.09*grain+rough*.11);
        vec3 col;
        ${range?'if(abs(terrainNormal.y)<.5)col=vec3(.375,.274,.134);else':''}
        if(d<78.){
          ${range?range.field:`
          float detail=1.-smoothstep(16.,84.,range);
          vec2 small=texture2D(tile,p*12./256.).ra-.5;
          float gravel=smoothstep(.17,.35,small.x+rough*.26);
          float field=clamp(.67*broad+.33*grain+rough*.29+small.y*.28,0.,1.);
          vec3 grass=mix(vec3(.026,.186,.073),vec3(.379,.645,.109),field);
          grass*=1.+small.x*.41+rough*.22;
          vec3 n=normalize(terrainNormal);
          float slope=1.-n.y;
          float dirt=smoothstep(.72,.94,.65*grain+.44*broad+.36*rough+.27*small.y);
          vec3 mud=mix(vec3(.169,.088,.043),vec3(.477,.368,.177),grain);
          mud*=.95+.36*rough+.31*small.x+gravel*.31;
          grass=mix(grass,mud,max(dirt*.75,smoothstep(.057,.194,slope+.057*rough)));
          sand*=1.+.11*small.x+.083*gravel;
          col=mix(grass,sand,smoothstep(54.,63.,bank+rough));
          float asphalt=roadDist;
          col=mix(col,mix(mud,sand,.32+gravel*.43),1.-smoothstep(4.5,7.7,asphalt+rough*1.2));
          float rubber=smoothstep(.22,.78,abs(abs(asphalt-2.05)-.86));
          float wear=.72+.24*rubber+.13*grain+.18*rough+.26*small.x;
          float seam=noiseAt(p*.49+.076*rough+.038*small.y)-.5;
          float cracks=1.-smoothstep(.002,.008+min(.12,fwidth(seam)),abs(seam));
          wear*=1.-cracks*detail*smoothstep(.35,.59,grain)*.65;
          col=mix(col,vec3(.163,.175,.171)*wear,1.-smoothstep(4.39,4.61,asphalt+rough*.32));
          float paint=1.-smoothstep(.045,.11+min(.45,fwidth(asphalt)),abs(asphalt-4.));
          col=mix(col,vec3(.77,.752,.58),paint*(.94+small.x*.12));
          float wet=smoothstep(70.,74.6,d+1.4*rough+grain*2.3);
          col*=mix(vec3(1.),vec3(.54,.59,.64),wet);
          col+=vec3(.15,.24,.29)*wet*pow(1.-abs(dir.y),4.);
          float incidence=dot(n,sun);
          vec3 diffuse=vec3(clamp(.48+.74*incidence,.38,1.24));
          vec3 daylight=vec3(.24,.32,.43)+vec3(1.39,1.15,.80)*max(0.,incidence);
          col*=mix(diffuse,daylight,sunshine())*(1.-horizon);
          `}
        }else{
          // Wind ripples ride on two broader swells. Rotate the second
          // spectrum so specular highlights don't follow the texel grid.
          vec2 phase=${range?'vec2(dot(p,vec2(.32,.71)),dot(p,vec2(-.69,.48)))+vec2(1.64,1.27)*time':'waves(p,time)'};
          vec2 swell=sin(phase+vec2(grain*2.6+broad*5.,broad*3.9-grain*2.));
          vec2 wave=p+swell*.24;
          vec3 a=texture2D(tile,(wave*vec2(.74,2.35)+vec2(.46,1.55)*time)/256.).gba;
          vec2 crossWind=mat2(.8,.6,-.6,.8)*wave;
          vec3 b=texture2D(tile,(crossWind*vec2(3.1,6.2)+vec2(-1.27,2.37)*time)/256.).gba;
          float ripple=.46*a.z+.34*b.z+.2*grain;
          float reef=noiseAt(p*.012+grain*.24);
          ${range?`
          float depth=bank+grain*3.+ripple*2.-1.+(reef-.5)*47.*smoothstep(86.,165.,d);
          col=mix(vec3(.267,.866,.703),vec3(.008,.485,.529),smoothstep(79.,120.,depth));
          col=mix(col,vec3(.003,.096,.217),smoothstep(104.,235.,depth+23.*broad));
          col*=.65+.31*broad+.37*ripple+.048*swell.x+.037*swell.y;
          vec3 coral=mix(vec3(.021,.246,.326),vec3(.13,.689,.589),grain);
          col=mix(col,coral,.46*smoothstep(.53,.72,reef+rough*.19)*smoothstep(99.,134.,d)*(1.-smoothstep(156.,237.,d)));
          `:`
          // A wider shelf on the sheltered side of the horseshoe. Break up
          // the drop-off with fixed channels so it stays put under the waves.
          float lagoon=1.-smoothstep(160.,470.,length(p-vec2(-130.,92.)));
          float shelf=noiseAt(p*.006+vec2(reef,broad)*.45);
          float depth=bank+smoothstep(80.,165.,d)*((shelf-.5)*89.+(reef-.5)*39.);
          depth=mix(depth,83.+(depth-83.)*.54,lagoon);
          depth=max(depth,min(bank,105.));
          vec3 shallows=mix(vec3(.35,.943,.799),vec3(.008,.651,.632),smoothstep(78.,124.,depth));
          col=mix(shallows,vec3(.002,.32,.523),smoothstep(114.,179.,depth));
          col=mix(col,vec3(.003,.083,.254),smoothstep(158.,251.,depth));
          float coralCover=smoothstep(.54,.76,reef+.18*(grain-.5))*smoothstep(87.,112.,d);
          col=mix(col,vec3(.009,.335,.333),coralCover*.63*(1.-smoothstep(122.,175.,depth)));
          col*=.69+.29*broad+.31*ripple+(.044*swell.x+.032*swell.y)*(1.-smoothstep(65.,190.,range));
          `}
          vec2 slope=(a.xy-.5)*vec2(.24,.39)+(b.xy-.5)*.27;
          slope+=(vec2(.041,-.046)*swell+.027*swell.yx)*(1.-smoothstep(8.,59.,range));
          slope*=1.-smoothstep(48.,208.,range);
          ${range?'':`
          vec2 grad=cos(phase)*vec2(.118,.064);
          slope-=(grad.x*vec2(.32,.71)+grad.y*vec2(-.69,.48))
            *smoothstep(82.,99.,d)*(1.-smoothstep(49.,86.,range));
          // Refracted sand bars, broken coral heads and light on the bottom.
          vec2 bed=p+slope*1.9+.16*swell;
          float pools=noiseAt(bed*.119+grain*.38);
          float coralHead=smoothstep(.58,.78,pools+.27*rough+.16*(reef-.5));
          float beam=abs(noiseAt(bed*.98+time*.093)+a.z*.21-.58);
          vec3 seabed=mix(vec3(.58,.916,.746),vec3(.028,.273,.222),coralHead);
          float clearWater=(1.-smoothstep(78.,128.,depth))*smoothstep(.04,.71,-dir.y);
          col=mix(col,seabed,clearWater*(.46+.42*coralHead));
          col+=vec3(.21,.26,.18)*(1.-smoothstep(.012,.082,beam))*clearWater;
          `}
          vec3 normal=normalize(vec3(slope.x,1.,-slope.y));
          vec3 reflection=reflect(dir,normal);
          float fresnel=pow(1.-clamp(-dot(dir,normal),0.,1.),4.);
          vec3 sky=mix(haze,vec3(.045,.27,.59),smoothstep(.0,.57,reflection.y));
          float spec=clamp(dot(reflection,sun),0.,1.);
          col=mix(col,sky,.043+.34*fresnel);
          col+=vec3(1.,.92,.74)*(.18*pow(spec,22.)+1.48*pow(spec,235.));
          ${range?'':`
          // Small sun-facing facets glitter even when distant normals flatten.
          float sparkle=smoothstep(.67,.83,ripple+.12*(broad-.5));
          col+=vec3(1.,.95,.76)*sunshine()*sparkle*(.12+1.8*pow(spec,6.));
          `}
          float bubbles=noiseAt(5.1*p-time*.84);
          float crest=sin(d*1.28+time*1.87+grain*3.+broad*7.+ripple*2.5);
          float froth=smoothstep(.27,.91,bubbles*.56+ripple*.64);
          float foam=smoothstep(.46,.98,crest)*(.34+.81*froth)*(1.-smoothstep(79.,94.,d));
          foam=max(foam,1.-smoothstep(78.,79.3+froth*1.6,d));
          ${range?'':`
            vec3 swash=mix(vec3(.53,.5,.394),vec3(.22,.749,.668),smoothstep(78.,81.8,d));
            col=mix(swash,col,smoothstep(78.,82.8,d));
            foam*=smoothstep(78.,78.46,d)*(.38+.62*froth);
            float breaker=abs(depth-153.+swell.x*2.+4.*sin(time*.82+reef*8.));
            foam=max(foam,(1.-smoothstep(1.,7.,breaker))*smoothstep(.46,.72,shelf)*(.17+.59*froth));
          `}
          // The flight deck overhangs the narrow hull. Keep the water intact
          // under that overhang and darken it up to the painted waterline.
          vec2 local=p-deck;
          ${range?'':`local*=vec2(${(145/carrier.halfLength).toFixed(6)},${(33/carrier.halfWidth).toFixed(6)});`}
          if(abs(local.x)<170.&&abs(local.y)<65.){
            float beam=20.1-.32*max(0.,-120.-local.x)-.19*max(0.,local.x-98.)
              -.25*max(0.,local.x-117.)-.47*max(0.,local.x-134.);
            float edge=max(abs(local.y)-beam,abs(local.x)-143.);
            col*=mix(vec3(.18,.29,.36),vec3(1.),smoothstep(-2.,21.,edge+7.*(ripple-.5)));
            foam=max(foam,froth*(1.-smoothstep(.38,2.55,abs(edge+1.9*(ripple-.5)))));
          }
          vec2 wash=wake(p,ripple,bubbles);
          col=mix(col*(1.-.65*wash.y),vec3(.85,1.,.962),min(1.,max(foam,wash.x)));
        }
        float cover=noiseAt(p*.005+vec2(time*.011,67.));
        col*=1.-(.19-.11*sunshine())*smoothstep(.48,.93,cover);
        ${day?'col*=sunVisibility();':''}
        col*=mix(vec3(1.),vec3(.57,.68,.824),climate.x)*(1.-.36*climate.y);
        col*=mix(vec3(1.),vec3(1.08,.625,.447),climate.z);
        col+=vec3(.174,.059,.022)*climate.z*pow(max(.0,dot(dir,vec3(-.85,.128,.5))),27.);
        col*=1.+.28*climate.w;
        col=mix(col,haze,1.-exp(-range*range*density*density));
        ${range?'':`
        // Merge into the horizon before the nearest skybox face at 1700 m.
        col=mix(col,haze,smoothstep(1120.,1680.,range));
        `}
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
  land.renderOrder=1;ocean.renderOrder=2
  scene.add(ocean,land)
  return {
    ...horizon,
    update(camera,t,vehicles){
      horizon.update(camera,t)
      if(!range){
        ocean.position.x=Math.round(camera.position.x/spacing)*spacing
        ocean.position.z=Math.round(camera.position.z/spacing)*spacing
      }
      let count=0
      for(const v of vehicles){
        if(v.type!=='boat'||!v.hp||count===wakes.length)continue
        if(Math.abs(camera.position.x-v.x)>640||Math.abs(camera.position.z+v.y)>640)continue
        const sign=v.speed<0?-1:1,speed=Math.abs(v.speed)
        let old=courses.get(v)
        if(!old){old={t,yaw:v.yaw,rate:0,sign};courses.set(v,old)}
        const dt=t-old.t
        if(dt<0||dt>.25||speed<.24||old.sign!==sign)old.rate=0
        else if(dt>0){
          const turn=Math.sin(v.yaw-old.yaw)/dt
          old.rate+=(turn-old.rate)*(1-Math.exp(-5*dt))
        }
        old.t=t;old.yaw=v.yaw;old.sign=sign
        wakes[count].set(v.x,v.y,sign*Math.sin(v.yaw),sign*Math.cos(v.yaw))
        flow[count++].set(Math.min(1,speed/24),Math.max(-.016,Math.min(.016,-old.rate/(2*Math.max(1,speed)))))
      }
      uniforms.wakeCount.value=count
    },
    dispose(){
      land.geometry.dispose()
      ocean.geometry.dispose();ocean.material.dispose()
      horizon.dispose()
    }
  }
}
