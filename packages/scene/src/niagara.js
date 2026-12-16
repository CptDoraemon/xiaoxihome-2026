import {cream,steel,wood} from './palette.js';

const {abs,sin,cos,hypot,PI}=Math;
const amber=0xffb52e, pink=0xef818f, light='!#ffdf88';
const X=-174,Z=-17.5;

// Local +x faces the upper lake. Each flight and its collision strip use
// the same endpoints. At overlapping floors only accept a reachable step.
export function niagara(api){
  const {T,box,rod,rock,cyl,group,sign,paths}=api;
  gorge(api);
  guardian(api,X,Z,true);
  guardian(api,-159,16,false);
  const g=group(X,0,Z);
  g.name='Lumi trail';
  const floors=[];
  function slab(x,y,z,w,d,color=wood){
    box(color,x,y-.1,z,w,.2,d,g);
  }
  function rail(a,b,n){
    for(const h of [.34,.75])rod(h>.5?0xe69748:wood,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.047,g);
    for(let i=0;i<=n;i++){
      const [x,y,z]=a.map((v,j)=>v+(b[j]-v)*i/n);
      box(wood,x,y+.36,z,.105,.83,.105,g);
      if(i%3===0)box(light,x,y+.81,z,.12,.065,.12,g);
    }
  }
  function stairs(a,b,y,rise,z,n){
    for(let i=0;i<n;i++){
      const x=a+(b-a)*(i+.5)/n;
      slab(x,y+rise*(i+1)/n,z,abs(a-b)/n,1.8,i%2?0xd38b55:0xe4a36b);
    }
    for(const k of [-.86,.86])rail([a,y,z+k],[b,y+rise,z+k],Math.ceil(n/4));
    floors.push((u,v)=>abs(v-z)<=.65&&(u-a)*(u-b)<=0?y+rise*(u-a)/(b-a):null);
  }

  // Balcony projects from the station's west wall.
  for(let i=0;i<20;i++){
    const z=-4+(i+.5)*.3;
    slab(13.9,-7.5,z,4,.293,i%2?0xb86939:0xc78143);
  }
  for(const z of [-3.8,-1,1.8]){
    rod(wood,[12,-7.68,z],[15.8,-11,z],.16,g);
    box(wood,14,-7.82,z,4,.27,.27,g);
  }
  for(const z of [-4,2]){
    if(z<0)rail([12,-7.5,z],[15.6,-7.5,z],4);
    if(z<0)rail([12,-7.5,z],[12,-7.5,-1+Math.sign(z)*.86],3);
  }
  // Fan the outer rim into the gorge, away from the return stairs.
  const rim=a=>[12.1+3.5*cos(a),-7.5,2+3.5*sin(a)];
  for(let i=0;i<24;i++){
    const a=i*PI/24,b=(i+1)*PI/24;
    rail(rim(a),rim(b),1);
    if(i%4===0)rod(wood,[rim(a)[0],-7.68,rim(a)[2]],[15.8,-12,1.7],.13,g);
  }
  for(let i=0;i<18;i++){
    const v=3.5*(i+.5)/18;
    slab(12.1,-7.5,2+v,2*Math.sqrt(12.25-v*v),.191,i%2?0xc78143:0xb86939);
  }
  rail([8.6,-7.5,2],[12,-7.5,2],4);
  // Keep the sightline downstream of the near bank, across the falling sheet.
  const sx=10,sz=2.6,aim=.45;
  const clearScope=(u,v)=>hypot(u-sx,v-sz)>.39;
  const telescope={label:'View the falls',eye:[X+sx,-6.33,Z+sz],yaw:-PI+aim,pitch:-.055,fov:41,near:4};
  floors.push((u,v)=>v>=1.75&&hypot(u-12.1,v-2)<3.25&&
    (u>=12.22||v>=2.22)&&clearScope(u,v)?-7.5:null);
  box(wood,14,-7.12,-3.45,1.9,.12,.5,g);
  box(wood,14,-6.87,-3.7,1.9,.55,.08,g);
  for(const x of [13.3,14.7])box(steel,x,-7.34,-3.45,.13,.35,.4,g);
  cyl(steel,sx,-7,sz,.09,1,.09,g);
  const barrel=d=>[sx+d*sin(aim),-6.38+d*.055,sz+d*cos(aim)];
  rod(steel,barrel(-.28),barrel(.38),.15,g);
  rod(cream,barrel(.38),barrel(.45),.17,g);
  sign('LUMI ↑',X+11.96,-6.12,Z-2.55,1.62).rotation.y=PI/2;
  box(wood,12,-6.85,-2.55,.1,1.38,.1,g);
  floors.push((u,v)=>u>=12&&u<=15.6&&v>=-3.78&&v<=2.01&&
    (u<15.42||abs(v+1)<1.65)&&(u>12.2||abs(v+1)<=.65)&&
    !(v< -2.96&&abs(u-14)<1.21)&&clearScope(u,v)?-7.5:null);
  stairs(12,4.5,-7.5,4.5,-1,25);
  for(const u of [6,9,12]){
    const y=-3-(u-4.5)*.6;
    for(const v of [-1.75,-.25])rod(wood,[u,y-.14,v],[u,-15,v],.13,g);
  }
  slab(3.25,-3,-1,2.5,1.8);
  floors.push((u,v)=>u>=2&&u<=4.5&&abs(v+1)<=.65?-3:null);
  for(const z of [-1.86,-.14])rail([2,-3,z],[4.5,-3,z],3);
  for(let i=0;i<6;i++){
    const k=i%2?1:-1,y=-3+3*i;
    stairs(-2*k,2*k,y,3,k,16);
    if(i===5)break;
    slab(2.75*k,y+3,0,1.5,3.8);
    floors.push((u,v)=>u*k>=2&&u*k<=3.24&&abs(v)<=1.65&&
      (u*k>=2.21||abs(abs(v)-1)<=.65)?y+3:null);
    rail([3.43*k,y+3,-1.87],[3.43*k,y+3,1.87],4);
    for(const side of [-1,1])rail([2*k,y+3,side*1.87],[3.43*k,y+3,side*1.87],2);
    box(steel,k*3.46,y+4.46,0,.21,.53,.24,g);
    box(light,k*3.34,y+4.46,0,.12,.4,.2,g);
  }

  // Keep the stairwell separate from the exterior ornament and hillside.
  // The portal cuts only the lowest east panel. No cap across the hatch.
  for(const k of [-1,1]){
    box(0xaa593f,0,5.94,k*2.12,6.86,17.88,.14,g);
    for(let i=0;i<6;i++){
      box(0xdb9263,0,.12+3*i,k*2.03,6.85,.14,.08,g);
      for(const u of [-2.72,0,2.72])box(0xba7250,u,-1.5+3*i,k*2.03,.12,2.91,.09,g);
    }
  }
  box(0xc47650,-3.51,5.94,0,.12,17.88,3.96,g);
  box(0xc47650,3.51,7.44,0,.12,14.88,3.96,g);
  box(0xc47650,3.51,-1.5,1,.12,3,2.08,g);

  // Leave the entire last flight open to the sky.
  for(let i=0;i<30;i++){
    const z=(i-14.5)*.25;
    if(z>0&&z<2){
      for(const k of [-1,1])slab(k*3,15,z,2,.245);
    }else slab(0,15,z,8,.245);
  }
  for(const k of [-1,1]){
    rail([4*k,15,-3.75],[4*k,15,3.75],8);
    rail([-4,15,k*3.75],[4,15,k*3.75],8);
  }
  rail([-2,15,0],[-2,15,2],2);
  for(const z of [0,2])rail([-2,15,z],[2,15,z],4);
  floors.push((u,v)=>abs(u)<3.74&&abs(v)<3.49&&hypot(u,v+1.37)>1.14&&
    (u>2.2||u>=2&&abs(v-1)<=.65||u< -2.2||abs(v-1)>1.2)?15:null);
  rock(0xff8016,0,15.63,-1.37,1,.82,1,g);
  for(const k of [-1,1])rock(0x81ae32,0,16.58,-1.37+k*.46,.31,.19,.75,g).rotation.x=-k*.5;

  function surface(x,z,y){
    for(const floor of floors){
      const h=floor(x-X,z-Z);
      if(h!==null&&abs(y-h)<.48)return h;
    }
    return null;
  }
  const destinations={'Lumi entrance':[X+4.25,Z-1,PI/2,-3],'Lumi summit':[X+3.53,Z+3.37,-PI,15]};
  paths.push((x,z)=>x< -158.4?surface(x,z,-7.5):null);
  function guide(p){
    if(p.x> -158.4||p.z> -11||p.z< -22)return '';
    if(p.y>=14.99)return 'Lumi summit';
    if(p.x>X+4.5)return p.y<=-7.5?'Niagara · Follow the sign to Lumi':'Lumi cliff trail';
    const flight=Math.min(6,1+Math.floor((p.y+3)/3));
    return 'Lumi · Flight '+flight+' of 6';
  }
  destinations['Falls telescope']=[X+sx+.85,Z+sz,telescope.yaw,-7.5];
  return {surface,destinations,guide,telescope};
}

// Faceted shell with a missing sector at the foot entrance only.
function guardian({T,scene,group,box,rock,rod,cyl,ball},x,z,lumi){
  const g=group(x,0,z),side=lumi?1:-1;
  g.name=lumi?'Lumi':'Lulu';
  const positions=[],colors=[];
  const bands=[[-3,4.5,steel],[-.4,4.5,0x967467],[0,4.25,cream],[1.9,4.1,amber],
    [2.3,5,lumi?pink:0xf97738],[5.2,4.85,lumi?pink:0xff8439],[7.4,4.12,lumi?pink:amber],
    [8,4.2,lumi?cream:amber],[9.3,5,amber],[12,5.43,0xffc13b],[14,4.95,amber],[15,4.05,0xffb624]];
  function ring(i,h,r){
    const a=i*PI/12;
    return [r*cos(a),h,r*sin(a)];
  }
  for(let i=-12;i<12;i++){
    for(let j=1;j<bands.length;j++){
      if(lumi&&j===1&&i>=-2&&i<1)continue;
      const [h,r,c]=bands[j],[a,b]=bands[j-1];
      const p=ring(i,a,b),q=ring(i+1,a,b),u=ring(i,h,r),v=ring(i+1,h,r);
      positions.push(...p,...u,...q,...q,...u,...v);
      const rgb=new T.Color(c).multiplyScalar(.91+.09*cos(i*73+j)).toArray();
      for(let k=0;k<6;k++)colors.push(...rgb);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const shell=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}));
  // Warm reflected light on the statue bands, without another point light.
  shell.material.onBeforeCompile=shader=>{
    shader.uniforms.sunlight=scene.userData.lake.sunlight;
    shader.fragmentShader='uniform float sunlight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.21,.16,.12)*(1.-smoothstep(.34,.78,sunlight));');
  };
  shell.castShadow=shell.receiveShadow=true;
  g.add(shell);
  cyl(steel,0,-10,0,4.58,14,4.58,g);
  if(!lumi){
    cyl(amber,0,14.97,0,4.1,.18,4.1,g);
    rock(0xff871b,0,15.67,0,1.42,1.03,1.42,g);
    rock(0x84b636,0,16.8,.59,.48,.24,.88,g).rotation.x=-.47;
  }else{
    for(let i=0;i<=10;i++){
      const a=i*PI/10;
      box(0xd6966a,4.52,-1.53+1.14*sin(a),-1+1.14*cos(a),.51,.38,.39,g).rotation.x=-a;
    }
    for(const k of [-1,1])box(0xd6966a,4.52,-2.26,-1+k*1.14,.51,1.54,.38,g);
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      const back=sin(a)<-.6;
      rock(cream,back?-4.31:1.1+4.35*sin(a),12.61+2.02*sin(a),5.17*cos(a),back?.71:1.05,.87,1.12,g);
    }
    for(const k of [-1,1])rock(pink,-5.11,9.81,k*1.13,1.1,1.47,1.39,g);
  }
  for(const k of [-1,1]){
    rock(amber,3.4,.74,k*2.52,1.65,.94,1.36,g);
    rock(amber,.63,13.62,k*4.13,1.08,1.28,1.26,g);
    rock(0xf68e4d,1.41,13.62,k*4.13,.39,.77,.8,g);
    ball(cream,5,11.92,k*1.89,.36,.72,.71,g);
    ball(0x332131,5.29,11.94,k*1.89,.29,.49,.44,g);
    ball(cream,5.55,12.12,k*1.82,.08,.13,.12,g);
    if(lumi)box(0x4e2d2f,5.41,12.38,k*1.89,.23,.19,1.64,g).rotation.x=-k*.27;
  }
  rock(0xffac29,5.22,10.03,0,1.61,1.81,3.51,g);
  rod(0x5a3532,[6.62,9.45,-.52],[6.62,9.45,.52],.105,g);
  rod(amber,[.5,6,-side*4],[1.23,3.4,-side*5.54],1,g);
  rock(amber,1.23,3.4,-side*5.54,1.03,1.23,1.05,g);
  rod(lumi?pink:amber,[.51,6.62,side*4],[3.72,7,side*5.69],1.18,g);
  rod(amber,[3.72,7,side*5.69],[5.19,8.88,side*5.84],.97,g);
  rock(amber,5.27,9.12,side*5.84,.71,1.48,1.35,g);
  for(let i=0;i<4;i++){
    const v=side*(5.01+i*.55),h=11.31-.21*(i-1)**2;
    rod(amber,[5.3,9.56,v],[5.3,h,v],.257,g);
    ball(amber,5.3,h,v,.26,.26,.26,g);
  }
  rod(amber,[5.6,8.91,side*5.54],[5.87,9.88,side*4.54],.39,g);
}

function gorge({T,scene,box,rock,cone,random,group,animate}){
  const g=group();
  g.name='Niagara gorge';
  box(0x137e9e,-210,-16,0,106,1,49,g);
  // Shaded boulders break up the straight banks near the spray.
  for(let j=0;j<22;j++){
    const a=j*2.4,x=-163-j*1.76;
    for(const side of [-1,1]){
      const z=side*(11.8+1.82*cos(a));
      rock(j%3?0x675867:0x807071,x,-15.1,z,2.4,1.6+sin(a),1.85,g);
      rock(0x7bcbc6,x-.46,-15.37,z-side*1.1,2.31,.19,1.62,g);
    }
  }
  box(0x685268,-158,-12,-18,1,10,20,g);
  box(0x795664,-158.41,-8.2,-11.66,1.08,16.3,3.44,g);
  box(0x574557,-151,-9,0,2,16,22,g);
  // Close the thin strip between the lip and the south bank. The upper
  // lake ends here so a vertical cliff must reach the plunge pool.
  box(0x655263,-156,-8.3,11.48,10,16,3.05,g);
  for(let i=0;i<12;i++){
    const x=-152-i*.91;
    rock(i%2?0x947267:0x725565,x,-8.4,11.48,1.64,8.86,1.82,g);
    rock(0x91a63f,x,-.31,11.75,1.52,.45,1.46,g);
  }
  for(const side of [-1,1]){
    const north=side<0;
    box(0x645264,-209,-10,side*23,104,12, north?4.92:24,g);
    for(let i=0;i<54;i++){
      const x=-159-i*1.91,z=side*(north&&i<12?29.4:16+random()*3);
      const y=random()*5+1;
      rock([0x73586a,0x88665e,0x574862][i%3],x,y-11,z,4.6,13,6.6,g);
      rock(0x82a83e,x,y,z,4.1,1.47,5.6,g);
      for(let j=0;j<3;j++){
        const h=2+random()*3;
        const u=x+1.45*(j-1)+.52*sin(7*i+j),v=z+side*(j+.81*cos(i*5));
        const width=.71+.37*(1+sin(i*3+j*4));
        if((i+3*j)%7)cone([0x275749,0x388051,0x246952,0x54893d][(i+j)%4],u,y+h*.5+.78,v,width,h,width,g);
      }
      if(i>10)rock(0x594e68,x,-15.48,side*random()*11,1.3,random()*1.35,1.65,g);
    }
  }
  for(let i=0;i<40;i++){
    const x=-157+random()*17,z=-28+random()*16;
    rock(0x729644,x,1.53,z,3.65,1.18,3.41,g);
    cone(i%2?0x31664b:0x598338,x,3.6,z,1.03,3+random()*3,1.03,g);
  }
  for(let i=0;i<15;i++){
    const z=-11.42-i*.26;
    rock(i%2?0x775967:0x936a61,-158.4,-9,z,1.28,8.46,1.1,g);
  }
  // Follow the exposed station vault rim with a broken strip of moss.
  for(let i=0;i<12;i++){
    const x=-157+i*1.49,z=-11.68+.29*sin(i*4);
    rock(i%2?0x778f43:0x648339,x,1.51,z,1.94,.61+.22*cos(i),1.67,g);
    if(i%3)cone(0x336949,x,3.14,z-.78,.83,2.72+cos(i),.83,g);
  }
  box(0x665265,-260,-8,0,6,19,50,g);
  // Overlapping spurs hide the end of the basin from the upper lake.
  for(let j=0;j<38;j++){
    const side=j%2?1:-1,x=-259+random()*8+(side===1?11:0);
    const z=side*(random()*23-3),h=2+random()*6;
    rock(j%3?0x715565:0x8a6a68,x,h-13,z,5,15,6,g);
    rock(0x638a48,x,h,z,4.5,1.8,5,g);
    cone(0x346249,x,h+2,z,1.18,4.5,1.18,g);
  }

  // Sweep a continuous water sheet from the lake over a rounded lip.
  const points=[],uv=[];
  const profile=[[-153,-.71],[-158,-.674],[-158.93,-.91],[-159.54,-1.65],[-160.23,-4],[-161,-9],[-161.74,-15.34],[-205,-15.44],[-259,-15.44]];
  function vertex(i,j){
    const [x,y]=profile[j],z=i*.5-10;
    const bend=j<7?4.8*(1-z*z/100):0;
    points.push(x+bend+sin(i*41)*.18*(j>1?1:0),y,j>6?z*1.75:z);
    uv.push(z,j<2?-x-158:j<7?Math.sqrt(-y)*3-2.4:10+(-x-162)*.42);
  }
  for(let i=0;i<40;i++)for(let j=0;j<profile.length-1;j++){
    vertex(i,j);vertex(i+1,j);vertex(i,j+1);
    vertex(i+1,j);vertex(i+1,j+1);vertex(i,j+1);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const sheet=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:scene.userData.lake,side:T.DoubleSide,
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform float clock,sunlight;
      void main(){
        float x=st.x, y=st.y-clock*4.;
        float river=smoothstep(9.,13.,st.y);
        x+=river*(sin(st.y*2.)+.23*sin(st.y*13.));
        float w=sin(x*6.+sin(x*11.)+.35*sin(y*2.))+sin(x*17.+y*.7);
        float foam=smoothstep(1.35,2.,w)*(1.-.81*river)+.6*exp(-abs(st.y))+.8*exp(-abs(st.y-9.));
        vec3 water=mix(vec3(.012,.28,.43),vec3(.08,.85,.84),.45+w*.21);
        water*=1.-.59*smoothstep(10.,14.,st.y);
        gl_FragColor=vec4(mix(water,vec3(.81,1.,1.),min(1.,foam))*(.3+.7*sunlight),1.);
        #include <colorspace_fragment>
      }`
  }));
  g.add(sheet);
  const spray=group(0,0,0,g);
  for(let i=0;i<78;i++){
    const r=.58+random();
    const z=random()*20-10;
    rock(i%3?0xf4ffff:0x8defed,-161+4.8*(1-z*z/100)-random()*3.5,-15.3+random(),z,r,r,r*1.15,spray);
  }
  // Depth-tested spray wisps share the water clock and one draw call.
  const mist=new T.BufferGeometry(),seeds=[];
  for(let i=0;i<84;i++){
    const z=18.8*((i*.618034)%1)-9.4;
    seeds.push(-163+4.8*(1-z*z/100)+1.6*cos(i*8),-14.76,z);
  }
  mist.setAttribute('position',new T.Float32BufferAttribute(seeds,3));
  const plume=new T.Points(mist,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:scene.userData.lake,
    vertexShader:`
      uniform float bufferHeight,clock;
      varying float fade;
      void main(){
        float phase=fract(clock*.29+position.z*2.34);
        vec3 offset=vec3(-phase*3.,phase*4.,sin(position.z+clock)*.6);
        vec4 eye=modelViewMatrix*vec4(position+offset,1.);
        fade=sin(phase*3.14159);
        gl_PointSize=clamp((1.6+phase)*projectionMatrix[1][1]*bufferHeight/max(1.,-eye.z),1.,160.);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:`
      uniform float sunlight;
      varying float fade;
      void main(){
        float strength=1.-smoothstep(.03,.5,length(gl_PointCoord-.5));
        gl_FragColor=vec4(vec3(.71,.94,1.)*(.35+.65*sunlight),strength*fade*.15);
        #include <colorspace_fragment>
      }`
  }));
  g.add(plume);
  animate.push(()=>spray.position.y=.26*sin(scene.userData.lake.clock.value*3));
}
