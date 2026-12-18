import {mountains,randomStream} from './highlands.js';
import {waterfall} from './waterfall.js';
import {walkways,guards} from './valley-trails.js';
import {cream,steel,wood} from './palette.js';

const {abs,sin,cos,hypot,PI}=Math;
const amber=0xffb52e, pink=0xef818f, light='!#ffdf88';
const X=-174,Z=-17.5; // station balcony origin
const [gx,gz]=guards.lumi;

// Local +x faces the upper lake. Each flight and its collision strip use
// the same endpoints. At overlapping floors only accept a reachable step.
export function niagara(api){
  const {T,box,rod,rock,cyl,group,sign,paths}=api;
  const valley=gorge(api);
  guardian(api,gx,gz,true);
  guardian(api,...guards.lulu,false);
  let g=group(X,0,Z);
  g.name='Lumi trail';
  const terrace=[];
  let floors=terrace;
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
  rail([12,-7.5,-4],[15.6,-7.5,-4],4);
  rail([12,-7.5,-4],[12,-7.5,2],6);
  // Fan the outer rim into the gorge, away from the return stairs.
  const rim=a=>[12.1+3.5*cos(a),-7.5,2+3.5*sin(a)];
  for(let i=0;i<24;i++){
    const a=i*PI/24,b=(i+1)*PI/24;
    if(i<9||i>=15)rail(rim(a),rim(b),1);
    if(i%4===0)rod(wood,[rim(a)[0],-7.68,rim(a)[2]],[15.8,-12,1.7],.13,g);
  }
  for(let i=0;i<18;i++){
    const v=3.5*(i+.5)/18;
    slab(12.1,-7.5,2+v,2*Math.sqrt(12.25-v*v),.191,i%2?0xc78143:0xb86939);
  }
  rail([8.6,-7.5,2],[12,-7.5,2],4);
  // Focus beyond the near headland and the walkway beneath the lens.
  const sx=10,sz=2.6,aim=-.73;
  const clearScope=(u,v)=>hypot(u-sx,v-sz)>.39;
  const telescope={label:'View the falls',eye:[X+sx,-6.33,Z+sz],yaw:PI+aim,pitch:-.13,fov:32,near:43};
  floors.push((u,v)=>v>=1.75&&hypot(u-12.1,v-2)<3.25&&
    (u>=12.22||v>=2.22)&&clearScope(u,v)?-7.5:null);
  box(wood,14,-7.12,-3.45,1.9,.12,.5,g);
  box(wood,14,-6.87,-3.7,1.9,.55,.08,g);
  for(const x of [13.3,14.7])box(steel,x,-7.34,-3.45,.13,.35,.4,g);
  cyl(steel,sx,-7,sz,.09,1,.09,g);
  const barrel=d=>[sx+d*sin(aim),-6.38+d*.13,sz+d*cos(aim)];
  rod(steel,barrel(-.28),barrel(.38),.15,g);
  rod(cream,barrel(.38),barrel(.45),.17,g);
  sign('LUMI  ←',X+12.1,-6.12,Z-2.55,1.62).rotation.y=PI/2;
  box(wood,12,-6.85,-2.55,.1,1.38,.1,g);
  floors.push((u,v)=>u>=12&&u<=15.6&&v>=-3.78&&v<=2.01&&
    (u<15.42||abs(v+1)<1.65)&&u>12.2&&
    !(v< -2.96&&abs(u-14)<1.21)&&clearScope(u,v)?-7.5:null);
  // Turn the door, stairs and summit together to face the bridge.
  g=group(gx,0,gz);
  g.name='Lumi stairs';
  g.rotation.y=PI/2;
  floors=[];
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
    const station=z< -10;
    for(const floor of station?terrace:floors){
      const h=station?floor(x-X,z-Z):floor(gz-z,x-gx);
      if(h!==null&&abs(y-h)<.48)return h;
    }
    return valley.locate(x,z,y)?.h??null;
  }
  const destinations={'Lumi entrance':[gx-1,gz-4.25,PI,-3],'Lumi summit':[gx+1,gz+3.53,2.24,15]};
  paths.push((x,z)=>x< -158.4?surface(x,z,-7.5):null);
  function guide(p){
    const path=valley.locate(p.x,p.z,p.y);
    if(path){
      for(const [name,[x,z]] of Object.entries(valley.stops))
        if(hypot(x-p.x,z-p.z)<1.35)return name;
      return path.name;
    }
    if(p.z< -11)return 'Niagara · Follow the sign to Lumi';
    if(p.y>=14.99)return 'Lumi summit';
    const flight=Math.min(6,1+Math.floor((p.y+3)/3));
    return 'Lumi · Flight '+flight+' of 6';
  }
  destinations['Falls telescope']=[X+sx+.85,Z+sz,telescope.yaw,-7.5];
  Object.assign(destinations,valley.stops);
  return {surface,destinations,guide,telescope,height:valley.height,update:valley.update};
}

// Faceted shell with a missing sector at the foot entrance only.
function guardian({T,scene,group,box,rock,rod,cyl,ball},x,z,lumi){
  const g=group(x,0,z),side=lumi?1:-1;
  g.name=lumi?'Lumi':'Lulu';
  g.rotation.y=PI/2;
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

function gorge(api){
  const {group,box,rock,cone}=api;
  const g=group();
  g.name='Niagara gorge';
  const paths=walkways(api,g);
  const height=mountains(api,g,paths);
  const update=waterfall(api,g);
  // Rock cut around the west opening of the original station vault.
  box(0x695561,-157.15,-9,-24.75,2,20,6.1,g);
  box(0x695561,-157.15,-9,-12.45,2,20,5.5,g);
  const rand=randomStream(74);
  for(let i=0;i<42;i++){
    const x=-157+rand()*16,z=-28+rand()*16;
    rock(0x699347,x,1.86,z,3.2,1.4,3.7,g);
    if(i%2)cone(0x2c674d,x,4,z,1.36,4+rand()*3,1.36,g);
  }
  for(let i=0;i<26;i++){
    const z=-11+i*1.74;
    rock(0x746259,-155.9,-7.9,z,2.53,10+sin(i),2.9,g);
    rock(0x718e48,-155.9,1.25+sin(i),z,2.8,1.23,2.73,g);
  }
  return {...paths,height,update(distance,compact,throughLens){
    // Exclude the entire near walkway from the magnified image to avoid
    // cutting a visible section out of the bridge at the near plane.
    paths.deck.visible=!throughLens;
    update(distance,compact);
  }};
}
