// York fountain water, in low-poly cubes. Every cube is placed by the
// vertex shader from one clock uniform: the arcing jets, the centre plume,
// the spill over each bowl lip and the splashes. Cubes leave large and
// shrink as they fly, and tumble so their flat faces catch the light: a
// face turned to the sun glints, and a few random faces flash briefly.
// The jets rise and fall in a wave that chases around the ring; the pool
// ripples use the same formula, so the rings appear where the cubes land.
const JETS=14,PER_JET=26,PLUME=40,PER_RIM=64,SPLASH=JETS*6;
const jetMath=`
  const float STEP=${(2*Math.PI/JETS).toFixed(6)};
  float strength(float j,float t){return .85+.15*sin(t*1.7-j*2.*STEP);}
  float reach(float k){return 1.42+.22*k;}
`;
const hash=`float hash(float n){return fract(sin(n*12.9898)*43758.5453);}`;

// bowls: [{y, radius, geometry}] of the pool surfaces, lowest first.
// rims: [{radius, top, floor, spread}] for the spill over each bowl lip.
export function fountainWater(T,scene,{x,z,jetY,bowls,rims,sunlight}){
  const root=new T.Group();
  root.name='York fountain water';
  root.position.set(x,0,z);
  scene.add(root);
  const time={value:0};
  const uniforms={time,sunlight:sunlight||{value:1}};
  const lowest=bowls[0].y,crown=bowls.at(-1).y;
  const f=n=>n.toFixed(3);

  // seed = (kind, index, random, slot). Kinds: 0 jet, 1 plume, 2 splash,
  // 3 + r the spill over rim r.
  const seeds=[];
  for(let j=0;j<JETS;j++)for(let k=0;k<PER_JET;k++)seeds.push(0,j,Math.random(),k/PER_JET);
  for(let i=0;i<PLUME;i++)seeds.push(1,i,Math.random(),i/PLUME);
  for(let i=0;i<SPLASH;i++)seeds.push(2,i,Math.random(),Math.random());
  rims.forEach((rim,r)=>{for(let i=0;i<PER_RIM;i++)seeds.push(3+r,i,Math.random(),Math.random())});
  const count=seeds.length/4;
  // A plain copy of a box: the shader places these, not instance matrices,
  // so the matrix-based overlap checks for instanced boxes don't apply.
  const geometry=new T.BufferGeometry().copy(new T.BoxGeometry(1,1,1));
  geometry.setAttribute('seed',new T.InstancedBufferAttribute(new Float32Array(seeds),4));
  const cubes=new T.InstancedMesh(geometry,new T.ShaderMaterial({uniforms,
    vertexShader:`
      ${jetMath}
      ${hash}
      attribute vec4 seed;
      uniform float time;
      varying vec3 worldNormal,boxNormal,worldPos;
      varying float id;
      mat3 tumble(vec3 a){
        vec3 c=cos(a),s=sin(a);
        return mat3(c.y*c.z,c.y*s.z,-s.y,
          s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y,
          c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y);
      }
      void main(){
        float kind=seed.x,i=seed.y,h=seed.z,slot=seed.w;
        float u,size;
        vec3 c;
        if(kind<.5){
          // Along jet i's arc. Each cube keeps the strength it left with.
          u=fract(time*.9+slot+.03*h);
          float k=strength(i,time-u*1.1),r1=reach(k),y0=${f(jetY)},y1=${f(lowest)};
          float rise=1.25+.9*k,fall=rise-(y1-y0),a=i*STEP;
          float r=mix(.09,r1,u)+.03*(h-.5),y=y0+rise*u-fall*u*u;
          c=vec3(cos(a)*r,y,sin(a)*r)+vec3(-sin(a),0.,cos(a))*.04*(fract(h*7.)-.5);
          size=mix(.11,.03,u);
        }else if(kind<1.5){
          // Plume: up from the top bowl and back down into it.
          u=fract(time*1.1+slot);
          float tau=u*.72,a=h*6.2832,drift=.03+.32*tau*fract(h*5.3);
          c=vec3(cos(a)*drift,max(${f(crown)},${f(jetY-.05)}+(2.5+.4*h)*tau-4.9*tau*tau),sin(a)*drift);
          size=mix(.1,.03,u);
        }else if(kind<2.5){
          // Splash where a jet lands.
          float j=mod(i,${JETS}.),a=j*STEP,r=reach(strength(j,time-.4));
          u=fract(time*1.5+slot);
          float tau=u*.4,spin=hash(i*3.1)*6.2832,speed=.25+.45*hash(i*5.7);
          c=vec3(cos(a)*r,${f(lowest)},sin(a)*r)+vec3(cos(spin)*speed*tau,(.9+1.1*hash(i*9.1))*tau-4.9*tau*tau,sin(spin)*speed*tau);
          size=mix(.045,.015,u);
        }else{
          // Spill: falls from the lip, speeding up, to the pool below.
          u=fract(time*.7+slot);
          float fallen=u*u,a=i*2.39996+.2*h,top,base,radius,spread;
          ${rims.map(({radius,top,floor,spread},r)=>`if(kind<${r+3}.5){radius=${f(radius)};top=${f(top)};base=${f(floor)};spread=${f(spread)};}`).join('else ')}
          float r=radius+spread*sqrt(fallen)+.02*(h-.5);
          c=vec3(cos(a)*r,top-(top-base)*fallen,sin(a)*r);
          size=mix(.075,.024,u);
        }
        // Grow in and shrink out so no cube pops.
        size*=smoothstep(0.,.05,u)*(1.-smoothstep(.92,1.,u));
        mat3 turn=tumble(vec3(h*6.28+time*(2.+3.*h),slot*6.28+time*1.7,h*12.+time*2.3));
        vec3 p=c+turn*(position*size);
        worldNormal=normalize(mat3(modelMatrix)*(turn*normal));
        boxNormal=normal;
        vec4 world=modelMatrix*vec4(p,1.);
        worldPos=world.xyz;
        id=kind*97.+i*13.+slot*7.;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      ${hash}
      uniform float time,sunlight;
      varying vec3 worldNormal,boxNormal,worldPos;
      varying float id;
      void main(){
        vec3 n=normalize(worldNormal),view=normalize(cameraPosition-worldPos);
        vec3 sun=normalize(vec3(.45,.8,.35));
        float diffuse=.55+.45*max(dot(n,sun),0.);
        // Flat faces: the whole face lights at once, like a facet.
        float glint=pow(max(dot(n,normalize(sun+view)),0.),12.);
        float face=dot(boxNormal,vec3(1.,2.,3.));
        float flash=step(.86,hash(id+face*1.7+floor(time*2.5+fract(id*.13)*4.)));
        vec3 water=mix(vec3(.16,.55,.72),vec3(.62,.92,1.),.35+.35*n.y)*diffuse;
        vec3 c=water+vec3(1.)*(.85*glint+.55*flash);
        gl_FragColor=vec4(c*(.3+.7*sunlight),1.);
        #include <colorspace_fragment>
      }`
  }),count);
  cubes.frustumCulled=false;
  root.add(cubes);

  // Ripples over each pool. The lowest also rings where the jets land.
  bowls.forEach(({y,radius,geometry},i)=>{
    const ripple=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        varying vec2 q;
        void main(){
          q=position.xz;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        ${jetMath}
        uniform float time,sunlight;
        varying vec2 q;
        void main(){
          float r=length(q),edge=r/${f(radius)};
          float glow=pow(.5+.5*sin(edge*26.-time*3.2),8.)*(1.-edge)*.5;
          ${i===0?`
          float a=atan(q.y,q.x),n=floor(a/STEP+.5),k=strength(n,time-1.);
          float d=length(vec2(r-reach(k),r*(a-n*STEP)));
          glow+=pow(.5+.5*sin(d*80.-time*10.),3.)*exp(-d*10.)*.75+exp(-d*d*900.);`:''}
          float sparkle=pow(.5+.5*sin(q.x*41.+time*1.3)*sin(q.y*37.-time*1.1),24.);
          gl_FragColor=vec4(vec3(.8,.97,1.)*(.32+.68*sunlight),clamp(glow+.4*sparkle,0.,1.)*.6);
          #include <colorspace_fragment>
        }`}));
    ripple.position.y=y+.004;
    root.add(ripple);
  });
  return {root,update(t){time.value=t}};
}
