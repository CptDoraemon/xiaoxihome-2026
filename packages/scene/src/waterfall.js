import {centre,span,top,pool,upper,axis,width,lip,randomStream} from './highlands.js';

const {sin,cos,PI}=Math;
// Water runs from the plateau through the curved crest into a single
// basin. Use cross-river metres for the UVs so flow stays vertical.
export function waterfall(api,g){
  const {T,scene,rock,group}=api;
  const uniforms=scene.userData.lake;
  const rand=randomStream(515);
  function sheet(name,cols,rows,sample,fragment){
    const vertices=[],uv=[],indices=[];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const [x,y,z,s,t]=sample(i/cols,j/rows,i,j);
      vertices.push(x,y,z);
      uv.push(s,t);
      const n=j*(cols+1)+i;
      if(i&&j)indices.push(n-cols-2,n-1,n,n,n-cols-1,n-cols-2);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(indices);
    const mesh=new T.Mesh(geo,new T.ShaderMaterial({
      uniforms,side:T.DoubleSide,
      vertexShader:`
        varying vec2 st;
        varying vec3 worldPoint;
        void main(){
          worldPoint=(modelMatrix*vec4(position,1.)).xyz;
          st=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform float sunlight,clock;
        uniform vec3 hazeColor,solar;
        varying vec3 worldPoint;
        varying vec2 st;
        float hash(vec2 p){return fract(sin(dot(p,vec2(31.51,78.23)))*4375.83);}
        float noise(vec2 p){
          vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
            mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
        }
        vec3 mountainLake(){
          vec2 p=worldPoint.xz;
          float wind=noise(p*vec2(.12,.73)+vec2(clock*.24,clock*.46)+.6*sin(p.x*.15+p.y*.08));
          float band=noise(p*.043+wind*.16);
          vec3 c=mix(vec3(.005,.068,.185),vec3(.012,.397,.55),.65*band+.27*wind);
          c+=vec3(.13,.25,.36)*smoothstep(.84,.99,wind)*(.25+.75*band);
          vec3 view=normalize(cameraPosition-worldPoint);
          float glitter=max(0.,dot(normalize(view.xz+vec2(.0001)),normalize(-solar.xz+vec2(.0001))));
          float reflection=pow(glitter,90.)*(1.-smoothstep(.25,.8,view.y));
          c+=reflection*vec3(1.,.73,.37)*(.08+.75*smoothstep(.62,.98,wind));
          float range=distance(worldPoint,cameraPosition);
          vec3 air=mix(vec3(.14,.28,.45)*sunlight,hazeColor,smoothstep(100.,650.,range));
          return mix(c*mix(vec3(.12,.23,.36),vec3(1.),sunlight),air,1.-exp(-pow(range/272.,1.42)));
        }
        void main(){
          float night=1.-smoothstep(.2,.76,sunlight);
          vec3 white=vec3(.83,.98,1.);
          ${fragment}
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
        }`
    }));
    mesh.name=name;
    g.add(mesh);
    return mesh;
  }
  // Parametric ellipse concentrates segments at both shoulders.
  // Join the curtain at the existing ellipse and flatten the rows into
  // river cross-sections. UVs follow the bend so foam travels downstream.
  const joins=Array.from({length:25},(_,i)=>[i===24?-45:-54-(23-i)*6,0]);
  const curve=[...joins,[-28,0],[-12,0],[-4,0],[-1,.06],[0,.22],[.95,.58],[1.8,1.46],[2.7,3.35],[3.6,7],[4.6,14],[5.5,23],[6.2,32.5]];
  const line=(f,z)=>{
    const [u,r]=upper(z),a=PI*(f-.5);
    const overlap=14+12*T.MathUtils.smoothstep(z,265,350);
    return [u+(r+overlap)*sin(a),top,z,64*a,36-z];
  };
  sheet('Horseshoe Falls',144,curve.length-1,(f,t,i,j)=>{
    const a=PI*(f-.5),x=centre+span*sin(a);
    const [out,drop]=curve[j],spread=Math.max(0,out);
    if(out<=-54)return line(f,36-out);
    if(out===-45){
      const edge=line(f,90);
      return [(edge[0]+x)*.5,top,(90+lip(x)+28)*.5,64*a,-41];
    }
    const x1=x-spread*sin(a)*.75;
    const z=lip(x)-out*(out>0?.36+.64*cos(a):1);
    return [x1,top-drop+.14*sin(83*f)*Math.min(1,drop),z,
      64*a,out<=0?out:Math.sqrt(2*drop)*3.2];
  },`
    float x=st.x,y=st.y;
    float fall=smoothstep(0.,5.,y);
    float rush=1.-smoothstep(22.,152.,-y);
    float stripe=noise(vec2(x*.106,2.1));
    float band=.64*noise(vec2(x*.39,1.4))+.36*stripe;
    float t=y*(1.+.006*max(0.,-y))-clock*6.;
    float surge=noise(vec2(x*.22+.6*sin(y*.31),t*.19));
    float flow=noise(vec2(x*1.7+.26*sin(t*.57+x),t*.46));
    float fine=noise(vec2(x*5.7,t*1.3));
    float foam=smoothstep(.49,.92,flow*.64+fine*.29+.24*band);
    float crest=exp(-abs(y+1.5)*.32);
    float lace=smoothstep(.48,.84,band*.52+flow*.41+fine*.27);
    vec3 deep=mix(vec3(.012,.21,.26),vec3(.01,.64,.59),band*.38+surge*.52+crest*.26);
    vec3 veil=mix(vec3(.008,.24,.29),vec3(.61,.94,.97),stripe*.4+band*.35+flow*.25);
    vec3 color=mix(deep,veil,fall);
    color=mix(color,white,clamp(mix(.12,.4,fall)*foam+.47*fall*lace+.14*crest+.54*(1.-fall)*smoothstep(.58,.85,surge*.75+flow*.25)+.46*smoothstep(14.,25.,y),0.,1.));
    float wake=smoothstep(.696,.978,flow*.55+fine*.28+.34*surge);
    vec3 current=mix(vec3(.006,.17,.206),vec3(.014,.53,.445),.56*band+.43*surge);
    current=mix(current,white,wake*(.09+.53*rush));
    color=mix(current,color,smoothstep(-67.,-12.,y));
    vec3 glow=mix(vec3(.1,.42,1.),vec3(.78,.18,.92),.5+.5*sin(x*.102+clock*.16));
    color*=mix(vec3(.2,.36,.53)+glow*fall,vec3(1.),sunlight);
    color+=night*glow*fall*(.14+.26*lace);
    if(y< -145.)color=mix(color,mountainLake(),smoothstep(145.,190.,-y));
  `);
  // The quiet lake uses a cheaper shader and wider rows behind the bend.
  const lake=sheet('Upper Niagara lake',36,36,(f,t)=>line(f,228+232*t),`
    vec3 color=mountainLake();
  `);
  lake.userData.horizon=true;
  sheet('Niagara river',54,100,(f,t)=>{
    const z=68-211*t,x=axis(z)+(f*2-1)*(width(z)+5);
    return [x,pool+.055*cos(x*1.7+z)*sin(z*2),z,x-centre,z];
  },`
    float x=st.x,z=st.y;
    float d=abs(length(vec2(x/1.74,z-32.))-24.);
    float v=z+clock*3.2;
    float eddy=sin(x*.63+sin(v*.43))+.65*cos(v*.88+x*.27);
    float chop=noise(vec2(x*.73+eddy*.46,v*.85));
    float fleck=noise(vec2(x*2.2,z*4.7+clock*3.+eddy));
    float boil=(1.-smoothstep(1.,9.,d))*smoothstep(21.,32.,z);
    float ripples=smoothstep(.69,.88,chop*.63+fleck*.5);
    vec3 color=mix(vec3(.012,.19,.24),vec3(.01,.55,.54),.46*chop+.5*boil+.11*eddy);
    color=mix(color,white,clamp(.21*ripples+boil*(.24+.73*chop)+.09*smoothstep(.89,.98,fleck),0.,1.));
    color*=vec3(.16,.24,.38)+sunlight*.79;
    color+=night*boil*vec3(.08,.19,.36);
  `);
  // Low outcrops break the current above the lip and around the bend.
  const rapids=group(0,0,0,g);
  for(const [cx,cz,h] of [[-248,84,top],[-193,78,top],[-243,102,top],[-213,73,top],[-265,129,top],[-201,162,top],[axis(-55)-4,-55,pool],[axis(-92)+3,-92,pool]]){
    for(let i=0;i<11;i++){
      const x=cx+(rand()-.5)*9,z=cz+(rand()-.5)*5,r=.5+rand()*1.75;
      rock(i%2?0x705b54:0x5e5358,x,h-.15,z,r,r*.68,r*1.34,rapids);
      rock(0xc2f6f2,x,h,z-r*1.21,r*1.15,.21,r*.8,rapids);
    }
  }
  const foam=group(0,0,0,g);
  const seeds=[];
  for(let i=0;i<560;i++){
    const a=PI*(rand()-.5),x=centre+45.3*sin(a),z=30+25*cos(a);
    seeds.push(x+(rand()-.5)*5,pool+.38,z-rand()*4);
    if(i%3)continue;
    const r=.62+1.05*rand();
    rock(i%2?0xdefafa:0x95ddd9,x,pool+.15+rand(),z-rand()*3,r,r*.74,r*1.17,foam);
  }
  const mist=new T.BufferGeometry();
  mist.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
  const plume=new T.Points(mist,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float bufferHeight,clock;
      varying float fade;
      void main(){
        float seed=fract(position.x*5.13+position.z*.69);
        float f=fract(clock*(.15+.12*seed)+position.x*3.11);
        vec3 drift=vec3(f*(4.+sin(clock*.7+position.z)*2.),f*(8.+seed*9.),-f*(4.+seed*6.));
        vec4 eye=modelViewMatrix*vec4(position+drift,1.);
        fade=(1.-f)*smoothstep(0.,.14,f)*smoothstep(1.,6.,-eye.z);
        gl_PointSize=clamp((3.+4.*f)*projectionMatrix[1][1]*bufferHeight/max(1.,-eye.z),1.,112.);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float sunlight;
      varying float fade;
      void main(){
        float strength=1.-smoothstep(.04,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(mix(vec3(.28,.42,.78),vec3(.89,1.,1.),sunlight),strength*fade*.46);
        #include <colorspace_fragment>
      }`
  }));
  plume.name='Horseshoe spray';
  plume.frustumCulled=false;
  g.add(plume);
  const bow=new T.Mesh(new T.RingGeometry(21,24,78,1,0,PI),new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      varying vec2 arc;
      varying float facing;
      void main(){
        vec3 eye=cameraPosition-modelMatrix[3].xyz;
        facing=smoothstep(.12,.85,-normalize(eye).z);
        arc=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 arc;
      varying float facing;
      uniform vec3 solar;
      uniform float sunlight;
      void main(){
        float t=clamp((length(arc)-21.)/3.,0.,1.);
        vec3 hue=.55+.45*cos(4.9*t+vec3(1.5,3.5,5.5));
        float fade=smoothstep(.84,.99,sunlight)*smoothstep(0.,.48,solar.y);
        gl_FragColor=vec4(hue,.48*facing*fade*sin(3.14159*t)*smoothstep(1.,9.,arc.y));
        #include <colorspace_fragment>
      }`
  }));
  bow.name='Spray rainbow';
  bow.position.set(centre-5,pool-2,34);
  g.add(bow);
  api.animate.push(()=>{foam.position.y=.24*sin(uniforms.clock.value*3)});
  return (distance,compact)=>{
    lake.visible=distance<278;
    mist.setDrawRange(0,distance>208?120:compact?295:560);
    plume.visible=distance<295;
    bow.visible=distance<235&&uniforms.sunlight.value>.84;
  };
}
