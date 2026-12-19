import {trailSign} from './trail-signs.js';
import {tunnelJunction,roadStart,railStart} from './tunnel-junction.js';
import {supercharger} from './supercharger.js';
import {fallsRegion,tunnelEnd} from './regions.js';
import {cream,steel,gold,white,wood} from './palette.js';
import {fishShape} from './aquarium.js';
import {goTrain} from './go-train.js';

const {abs,cos,sin,PI,hypot}=Math;
const teal=0x125865,green=0x23965e;
const clamp=t=>Math.max(0,Math.min(1,t));
// Take cross sections at constant X. Expand their Z span in the bend
// so the perpendicular lane width stays constant, including at 45 degrees.
export function section(x){
  const span=-80-tunnelEnd,drift=fallsRegion.dz-35;
  const t=clamp((-x-80)/span),slope=-6*drift*t*(1-t)/span;
  const d=clamp((-x-51)/34)*34;
  const y=d===0?0:-(d<4?d*d/8:d>30?30-(34-d)**2/8:d-2)/4;
  const z=14.5+drift*t*t*(3-2*t),scale=hypot(1,slope);
  return {x,y,z,scale,point:(r,h=0)=>[x,y+h,z+scale*r]};
}

export function western(api){
  const {T,scene,box,group,rock,cone,sign,paths,block,animate,random}=api;
  const ballast=0x625861,asphalt=0x464b5a;
  const solid=[],colors=[],glass=[];
  function quad(a,b,c,d,color){
    const tint=color&&new T.Color(color);
    for(const v of [a,b,c,a,c,d]){
      if(tint){solid.push(...v);colors.push(...tint.toArray())}
      else glass.push(...v);
    }
  }
  function finish(points,material,name){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    if(material.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);
    mesh.name=name;
    mesh.receiveShadow=true;
    scene.add(mesh);
  }
  // Straight retaining walls end at the submerged portal. The arch
  // begins above vertical jambs to clear the outboard upper windows.
  const arch=i=>[5.6*cos(i*PI/12),2.9+2.76*sin(i*PI/12)];
  const lining=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true});
  const approachMaterial=lining.clone();
  approachMaterial.roughness=.63;
  const reef=new T.Scene();
  const light={time:api.water.clock,solar:api.water.solar};
  const glassPass=lakeGlass(T,reef,light);
  const {glazing}=glassPass;
  function flush(material=lining){
    if(solid.length)finish(solid,material,'GO corridor');
    if(glass.length)finish(glass,glazing,'Lake glazing');
    solid.length=glass.length=colors.length=0;
  }
  for(let i=2*(-37-railStart);i<2*(-37-tunnelEnd);i++){
    if(i%96===0)flush();
    const x=-37-i*.5,a=section(x),b=section(x-.5);
    const strip=(r,h,s,k,c)=>quad(a.point(r,h),a.point(s,k),b.point(s,k),b.point(r,h),c);
    if(x===-51)flush(approachMaterial);
    strip(-5.6,0,-1,0,ballast);
    if(x<=roadStart)strip(-1,0,5.6,0,x>-51?0x55566a:asphalt);
    strip(-5.6,-.42,x<=roadStart?5.6:-1,-.42,steel);
    strip(-4.24,.024,-1.76,.024,0x534b46);
    for(const r of [-3.68,-2.32]){
      strip(r-.065,.11,r+.065,.11,0xc7d6de);
      for(const k of [-.05,.05])strip(r+k,0,r+k,.11,steel);
    }
    for(const r of x<=roadStart?[-.56,5.18]:[-.56])strip(r,.017,r+.065,.017,white);
    if(x<=roadStart&&(i+4)%6<3)strip(2.16,.02,2.26,.02,0xffbb43);
    // One continuous parapet from the junction to the portal. The outside
    // skirts the lake while the inside follows the descending road.
    for(const k of [-1,1]){
      if(x>(k>0?roadStart:-51)||x<=-79)continue;
      const outer=k*5.6,inner=k*5.35;
      quad(a.point(outer,.46-a.y),a.point(inner,.46-a.y),b.point(inner,.46-b.y),b.point(outer,.46-b.y),cream);
      quad(a.point(inner),b.point(inner),b.point(inner,.46-b.y),a.point(inner,.46-a.y),0x907e76);
      quad(a.point(outer,.46-a.y),b.point(outer,.46-b.y),
        b.point(outer,Math.min(-.82-b.y,-.42)),a.point(outer,Math.min(-.82-a.y,-.42)),0x907e76);
      if(i%8===0&&a.y<-.8)box(gold,x,a.y+1.1,14.5+5.31*k,.52,.18,.13);
    }
    for(const r of x<=-79?[-1,5.35,-5.62]:[-1]){
      for(const k of [0,.25])strip(r+k,0,r+k,.46,0x907e76);
      strip(r,.46,r+.25,.46,cream);
    }
    if(x>-79)continue;
    for(const r of [-5.6,5.6])strip(r,0,r,2.9,x<=tunnelEnd+10?0x725969:null);
    for(let j=0;j<12;j++)strip(...arch(j),...arch(j+1),x<=tunnelEnd+10?(j%2?0x635160:0x745f69):null);
  }
  // Seal only the space above the entrance arch. The road and rail
  // opening must stay clear when looking out from below lake level.
  for(const x of [-79,tunnelEnd]){
    const portal=section(x),top=x===tunnelEnd?-.42:-.68;
    for(let j=0;j<12;j++){
      const a=portal.point(...arch(j)),b=portal.point(...arch(j+1));
      const stone=j%2?0x635160:0x745f69;
      quad(a,b,[x,top,b[2]],[x,top,a[2]],x===tunnelEnd?stone:j%2?0x4a6472:0x536d78);
    }
  }
  flush();
  const details=group();
  // Rectangular struts keep the repeated rib geometry inexpensive.
  function bar(c,a,b,w,h=w){
    const start=new T.Vector3(...a),end=new T.Vector3(...b);
    const mid=start.clone().lerp(end,.5);
    box(c,...mid,w,h,start.distanceTo(end)+.045,details).quaternion
      .setFromUnitVectors(new T.Vector3(0,0,1),end.sub(start).normalize());
  }
  for(let x=railStart-.5;x>=tunnelEnd;x-=.5){
    const a=section(x);

    const yaw=-Math.atan((section(x+.1).point(-3)[2]-section(x-.1).point(-3)[2])/.2);
    box(wood,...a.point(-3,.044),.22,.078,2.24,x>-79?scene:details).rotation.y=yaw;
    if(x>-79||((x+79)%3&&x!==tunnelEnd))continue;
    const pts=[[-5.6,0],...Array.from({length:13},(_,j)=>arch(12-j)),[5.6,0]];
    for(let j=1;j<pts.length;j++)bar(teal,a.point(...pts[j-1]),a.point(...pts[j]),.22);
    for(const k of [-1,1]){
      box(0xbb8344,...a.point(k*5.6,2.9),.34,.38,.37,details);
      box(gold,...a.point(k*5.47,1.86),.19,.86,.16,details);
      box(gold,...a.point(k>0?-.88:-1.19,.24),.35,.13,.07,details);
    }
  }
  box(steel,-79,.03,14.5,.38,1.45,11.55);
  const span=-79-tunnelEnd,mid=(tunnelEnd-79)/2,centerZ=section(mid).z;
  details.add(reef);
  box(0x237f88,mid,-8.74,centerZ,span+12,.8,fallsRegion.dz+30,reef);
  // The surface is one-sided. Close the underwater horizon behind the reef.
  // Build an open-ended volume. Its ceiling ends exactly at the same
  // waterline as the lake cutout, independent of which way we travel.
  const depth=fallsRegion.dz+30;
  const shell=new T.BoxGeometry(span,8,depth);
  // BoxGeometry groups 0 and 1 are the two X faces. Keep the ceiling,
  // floor and long sides, leaving the exits to the ramp and cave open.
  const index=shell.getIndex().array;
  shell.setIndex(Array.from(index.slice(shell.groups[2].start)));
  shell.clearGroups();
  const backdrop=new T.Mesh(shell,new T.ShaderMaterial({
    side:T.BackSide,uniforms:light,
    vertexShader:`
      varying vec3 pos;
      void main(){
        pos=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 pos;
      ${lakeSun}
      void main(){
        // Broad bands of diffuse skylight across the underside of the lake.
        float surface=smoothstep(-7.68,-.68,pos.y);
        vec2 p=mat2(.8,-.6,.6,.8)*pos.xz;
        float t=time*.43;
        float swell=sin(.47*p.x+.32*p.y+t)+.55*sin(.79*p.y-.36*p.x-t);
        float wave=sin(1.93*p.y+swell-t+.43*sin(p.x+t));
        float veil=smoothstep(-1.45,1.5,swell+.35*wave);
        float sheen=smoothstep(.46,1.,wave)*(1.-smoothstep(.2,1.,length(fwidth(p))));
        vec3 sky=mix(vec3(.006,.128,.22),vec3(.043,.41,.49),veil);
        sky+=vec3(.08,.13,.12)*sheen*veil;
        // Ripple crests break up the refracted sun into drifting highlights.
        vec3 view=normalize(pos-cameraPosition);
        float crest=sin(4.1*p.y+1.5*swell-t)+.63*sin(3.1*p.x+2.*wave+t)
                   +.41*cos(8.3*p.y-2.7*p.x+t);
        float glints=smoothstep(.91,1.25,crest)*(1.-smoothstep(.13,.68,length(fwidth(p))));
        float flecks=glints*(.22+.53*veil);
        sky+=daylight()*vec3(.91,.98,1.)*(flecks+.14*litBands(pos.xz))*smoothstep(.04,.62,view.y);
        vec3 c=mix(vec3(.002,.025,.062),sky,surface*surface);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  backdrop.userData.horizon=true;
  backdrop.name='Underwater horizon';
  backdrop.position.set(mid,-4.68,centerZ);
  // Close the sides beside each exit, leaving the full 11.2 m corridor.
  for(const x of [-79,tunnelEnd]){
    const {z}=section(x);
    for(const side of [-1,1]){
      const edge=centerZ+side*depth/2,wall=z+side*5.6;
      box(teal,x,-4.68,(edge+wall)/2,.08,8,abs(edge-wall),details);
    }
  }
  reef.add(backdrop);
  const homes=[];
  for(let i=0;i<span*2;i++){
    const x=-79-random()*(span-2),k=i%2?1:-1,a=section(x);
    const r=k*(6.75+random()*4.8),size=.23+random()*.85;
    const [u,y,v]=a.point(r);
    rock(i%3?0x426476:0x81918c,u,-8.1,v,size,size*.87,size,reef);
    if(x<tunnelEnd+17||abs(r)>10){
      rock(x<tunnelEnd+10?0x735f69:0x234a60,u,y+1,v+k*2,2.25,2+random()*4,2.3,reef);
    }else{
      for(let j=-1;j<=1;j++)cone(j?0x62b946:0x20a574,u+j*.2,-7.22,v,.14,1.8+random(),.14,reef).rotation.z=.3*j;
      if(i%3===0){
        const h=y+1+random()*3;
        homes.push([x,k,h,i%4?0xffbd49:0x87f4eb]);
      }
    }
  }
  const swim=lakeFish(T,reef,homes);
  function near(x,z){
    return x<-39&&Math.abs(z-section(x).z)<(x<tunnelEnd?56:13);
  }
  animate.push((t,p)=>{
    details.visible=p.x< -29&&p.x>tunnelEnd-48&&abs(p.z-section(p.x).z)<22;
    if(details.visible)swim(t);
  });
  // Platforms sit on the north side of the track. The Toronto approach
  // wraps behind the buffer, leaving the south half open to road traffic.
  for(const [x,z,y,name] of [[-45,8.8,0,'MIMICO'],fallsRegion.point(-146,-26.2,-7.5,'NIAGARA')]){
    box(cream,x,y-.16,z,y<0?11.92:12,.94,3.25);
    box(0xffbb38,x,y+.322,z+1.39,12,.035,.29);
    for(const dx of [-5,-2,2,5]){
      box(teal,x+dx,y+1.68,z-.99,.13,2.83,.13);
      block(x+dx,z-.99,.14,.14);
      box(gold,x+dx,y+2.91,z,.12,.09,2.66);
    }
    for(let j=-3;j<=3;j++){
      const a=j*.22;
      box(j%2?green:0x36b982,x,y+1.07+2.25*cos(a),z+2.25*sin(a),11.3,.095,.51).rotation.x=a;
    }
    sign(name+'  •  GO',x,y+2.36,z-.87,3.25);
    for(const k of [-1,1]){
      box(wood,x+k*3.5,y+.65,z-.86,1.8,.17,.52);
      box(wood,x+k*3.5,y+.95,z-1.1,1.8,.63,.1);
      block(x+k*3.5,z-.86,1.8,.52);
    }
  }
  const approach=tunnelJunction(api);
  box(steel,-39.3,.41,11.5,.24,.82,2.2);
  box(gold,-39.3,.85,11.5,.26,.08,2.2);
  const end=fallsRegion.local(api);
  end.paths.push((x,z)=>x<=-140&&x>=-152&&z>-27.6&&z<-24.8?-7.19:null);
  paths.push((x,z)=>{
    if(x<=-39&&x>=-51&&z>7.4&&z<10.2)return .31;
    if(x>roadStart||x<tunnelEnd)return null;
    const a=section(x),r=(z-a.z)/a.scale;
    return r>-.69&&r<5.14?a.y:null;
  });
  cave(end);
  const lead=supercharger(end,-152.45,-7.5,-10.85,-1);
  const train=goTrain(api,section);
  const remoteStation=fallsRegion.query((x,z)=>x<=-140&&x>=-152&&z>-28&&z<-24.6);
  return {train,lead,section,near,glassPass,station:(x,z)=>approach(x,z)||x<=-39&&x>=-51&&z>7&&z<10.4||remoteStation(x,z)};
}

// The road stops before the pedestrian crossing. Keep the track separate
// until pedestrians can walk around the buffer on the west end.
function cave(api){
  const {box,rock,cyl,paths,block,random}=api;
  const stone=0x6a5661,y=-7.5;
  // The crossing and road share a level, with a common edge instead of
  // overlapping top faces. Keep the platform ends inset.
  box(0x504956,-149,y-.22,-14.55,18,.44,9.1);
  box(0x504956,-146,y-.22,-22.65,12,.44,7.1);
  box(0x95847f,-155,y-.18,-23.6,6,.36,9);
  for(let i=0;i<24;i++){
    const angle=i*PI/12;
    box(0xfbb545,-148+4.52*cos(angle),y+.012,-17.57+3.27*sin(angle),.07,.02,.56).rotation.y=-angle;
    box(cream,-148+2*cos(angle),y+.12,-17.57+1.13*sin(angle),.21,.24,.6).rotation.y=-angle;
    rock(i%2?0x569142:0x88b53e,-148+1.48*cos(angle),y+.3,-17.57+sin(angle),.55,.51,.54);
  }
  cyl(0x45613c,-148,y+.09,-17.57,1.15,.2,1.15).scale.x=2;
  rock(stone,-148,y+.58,-17.57,1.26,1,.87);
  for(let i=0;i<4;i++)box(white,-154+i*3.15,y+.012,-12.45,.08,.02,4.55);
  box(white,-149.28,y+.014,-10.27,9.55,.02,.085);
  for(let i=0;i<26;i++)box(wood,-140-i*.5,y+.04,-23.5,.23,.08,2.3);
  for(const r of [-1,1])box(steel,-146.5,y+.09,-23.5+r*.68,13,.12,.12);
  box(steel,-152.6,y+.43,-23.5,.32,.86,2.38);
  for(let i=-3;i<=3;i++)box(gold,-152.42,y+.66,-23.5+i*.33,.08,.23,.14).rotation.x=.5;
  block(-152.6,-23.5,.32,2.38);
  for(let i=0;i<6;i++)box(cream,-154.5,y+.012,-20.75+i,1.65,.02,.44);
  trailSign(api,api.scene,'Falls ↑',-157.5,y+2.8,-18.3,PI/2,1.6,true);
  // Rock vault above the entire turning circle, with a single west opening.
  box(stone,-149,.48,-19.8,19,2.1,19.4);
  for(const z of [-29,-9]){
    box(stone,-149,-5.1,z,18,5.8,1.7);
    box(stone,-149,-1.3,z===-9?-11:z,18,2.6,1.7);
    for(let i=0;i<=9;i++){
      const x=-140-i*2;
      // Keep the end buttress on the cliff side of the curved spillway.
      const depth=1.31+random()*.4;
      if(z===-9){
        rock(stone,x,-5.46,i===9?-11.55:z,i===9?.58:1.96,3.54,depth);
        rock(i%2?0x816965:stone,x,-.69,-11.63,1.95,2.19,depth);
      }else rock(i%2?0x816965:stone,x,-3.4,z,2,5,depth);
      if(i%2)box(gold,x,-5.5,z+(z<-19?1.61:-1.61),.22,.84,.19);
      rock(stone,x,-1,-19+random()*1.1,3.6,1.1+random(),7.72);
    }
  }
  for(const k of [-1,1]){
    box(stone,-158,-4,k<0?-24.6:-13.35,.7,8,k<0?8.2:6.3);
    box(stone,-140,-4,-20.5+k*8.1,.36,8,5);
  }
  paths.push((x,z)=>{
    if(x< -158.4||x> -140||z< -27.56||z> -10.42)return null;
    if(x< -157.25&&abs(z+18.5)>1.65)return null;
    if(x> -140.5&&abs(z+20.5)>5.3)return null;
    if(z< -21.58&&(x>=-152||x> -153.05&&z> -24.95))return null;
    if(((x+148)/2.35)**2+((z+17.57)/1.43)**2<1)return null;
    return y;
  });
}

// Parallel ribbons project moving patches of surface light down through
// the lake. World coordinates keep the pattern fixed as the viewer turns.
const lakeSun=`
  uniform float time;
  uniform vec3 solar;
  float litBands(vec2 p){
    float t=time*.34;
    float u=.83*p.x+.56*p.y;
    float v=.83*p.y-.56*p.x;
    float a=3.3*u+.83*sin(1.4*v+t)+.5*sin(.75*u-t);
    float b=5.2*v-1.25*u+.66*cos(u+t);
    float patchiness=.5+.5*sin(.91*u+.72*v+sin(.63*v-t)+t);
    float broad=pow(.5+.5*cos(a),5.)*(.25+.75*patchiness);
    float fine=pow(.5+.5*sin(b),9.)*(1.-.7*patchiness);
    float detail=1.-smoothstep(.55,2.,fwidth(a)+fwidth(b));
    return mix(.14,broad+.64*fine,detail);
  }
  float daylight(){return smoothstep(-.16,.12,solar.y);}
`;

// Render only submerged scenery to a linear range map. The visible pane
// subtracts its own range along the same ray, excluding the air in the tube.
function lakeGlass(T,reef,light){
  const ranges=new T.WebGLRenderTarget(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const size=new T.Vector2();
  const measure=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      varying vec3 eye;
      void main(){
        vec4 p=vec4(position,1.);
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
        #endif
        eye=(modelViewMatrix*p).xyz;
        gl_Position=projectionMatrix*vec4(eye,1.);
      }`,
    fragmentShader:`
      varying vec3 eye;
      void main(){
        float d=min(length(eye),510.);
        gl_FragColor=vec4(floor(d*.5)/255.,fract(d*.5),0.,1.);
      }`
  });
  const glazing=new T.ShaderMaterial({
    uniforms:{...light,ranges:{value:ranges.texture},size:{value:size}},
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      varying vec3 eye;
      varying vec3 pane;
      void main(){
        eye=(modelViewMatrix*vec4(position,1.)).xyz;
        pane=position;
        gl_Position=projectionMatrix*vec4(eye,1.);
      }`,
    fragmentShader:`
      varying vec3 eye;
      varying vec3 pane;
      ${lakeSun}
      uniform sampler2D ranges;
      uniform vec2 size;
      void main(){
        float surface=smoothstep(-6.8,-1.2,pane.y);
        vec3 water=mix(vec3(.002,.043,.085),vec3(.014,.235,.32),surface);
        float distanceInWater=0.;
        if(size.x>0.){
          vec2 code=texture2D(ranges,gl_FragCoord.xy/size).rg;
          float range=dot(code,vec2(510.,2.));
          distanceInWater=range>0.?max(0.,range-length(eye)):510.;
        }
        float depth=max(0.,-.68-pane.y);
        vec2 source=pane.xz+solar.xz*depth*.26;
        float shafts=litBands(source);
        float light=daylight()*smoothstep(-6.9,-1.6,pane.y);
        water+=vec3(.48,.74,.79)*light*(.035+.54*shafts);
        gl_FragColor=vec4(water,1.-exp(-.35*distanceInWater));
        #include <colorspace_fragment>
      }`
  });
  glazing.forceSinglePass=true;
  // A chase camera can still be above the road when the glass is visible
  // through the arch. Test the opening instead of waiting for the descent.
  const portal=new T.Box3(new T.Vector3(-79.5,-6.6,8.9),new T.Vector3(-79,-.68,20.1));
  const frustum=new T.Frustum(),projection=new T.Matrix4();
  function capture(renderer,camera,width,height){
    size.set(0,0);
    if(!reef.parent.visible)return;
    if(camera.position.y>2){
      if(camera.position.x<portal.min.x)return;
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      if(!frustum.setFromProjectionMatrix(projection).intersectsBox(portal))return;
    }
    size.set(width,height);
    ranges.setSize(width,height);
    renderer.setRenderTarget(ranges);
    reef.overrideMaterial=measure;
    try{renderer.render(reef,camera)}
    finally{reef.overrideMaterial=null}
  }
  function dispose(){
    ranges.dispose();
    measure.dispose();
  }
  return {glazing,capture,dispose};
}

// A separate seed keeps fish motion independent of scenery placement.
function lakeFish(T,reef,homes){
  let seed=2749;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const pose=new T.Object3D(),point=new T.Vector3(),ahead=new T.Vector3();
  const fish=new T.InstancedMesh(fishShape(T),new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide
  }),homes.length);
  fish.name='Tunnel fish';
  fish.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const paths=homes.map(([x,side,y,color],i)=>{
    fish.setColorAt(i,new T.Color(color));
    const phase=random()*2*PI,spin=random()<.5?-1:1;
    // Small reef loops, figure eights and longer runs along the tunnel.
    const style=Math.floor(random()*3);
    const radius=[1.1,3,5.5][style]*(.8+.4*random());
    const speed=spin*(.55+random()*.76)/radius;
    const wander=.38+random()*.43,depth=7.75+random()*.65;
    const bend=random()*.45,rate=.35+.52*random();
    const size=.26+random()*.15;
    const center=Math.max(tunnelEnd+18+radius,Math.min(-80-radius,x));
    const level=Math.max(-5.88,y);
    function sample(t,out){
      const a=phase+t*speed+.29*sin(t*speed*1.46+phase);
      const u=center+radius*cos(a);
      const turn=style===1?sin(2*a):style===2?Math.tanh(2.3*sin(a)):sin(a);
      const lane=side*(depth+wander*turn+bend*sin(rate*t+phase));
      const {z,scale}=section(u);
      return out.set(u,level+.32*sin(rate*t+phase)+.13*sin(2*a),z+lane*scale);
    }
    return {sample,size,phase,rate};
  });
  function swim(t){
    paths.forEach(({sample,size,phase,rate},i)=>{
      sample(t,point);
      sample(t+.04,ahead).sub(point);
      pose.position.copy(point);
      pose.rotation.set(0,-Math.atan2(ahead.z,ahead.x)+.09*sin(t*(6+rate*4)+phase),
        Math.atan2(ahead.y,hypot(ahead.x,ahead.z)),'YXZ');
      pose.scale.setScalar(size);
      pose.updateMatrix();
      fish.setMatrixAt(i,pose.matrix);
    });
    fish.instanceMatrix.needsUpdate=true;
  }
  swim(0);
  fish.computeBoundingSphere();
  // Include full excursions on the diagonal bend in the culling bound.
  fish.boundingSphere.radius+=24;
  reef.add(fish);
  return swim;
}
