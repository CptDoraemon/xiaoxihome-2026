import {guards} from './valley-trails.js';
import {section} from './western.js';
import {fallsRegion} from './regions.js';
// Local coordinates. The river runs north from the high plateau.
// The same crest and banks drive water, terrain, spray and the radar.
const {abs,sin,cos,hypot,max,min}=Math;
export const centre=-216,span=50,top=16.5,pool=-15.5;
export const lip=x=>32+29*Math.sqrt(max(0,1-((x-centre)/span)**2));
export const axis=z=>centre+9*sin((z+15)*.052)*smooth(-5,-90,z)-45*smooth(-78,-133,z);
export const width=z=>13+37*smooth(-47,32,z);
function smooth(a,b,x){
  const t=max(0,min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
}
export function randomStream(seed){
  return ()=> (seed=seed*16807%2147483647)/2147483647;
}

function elevation(x,z){
  const d=hypot(x-centre,z);
  const folds=sin(x*.062+cos(.042*z)*2)+cos(z*.082+sin(.05*x))+sin(x*.133+z*.09)*.42;
  const peaks=abs(sin(.021*x+.012*z)+cos(.026*z-.012*x))*.42;
  const high=smooth(68,210,d);
  let h=4+folds*3.3+high*(12+peaks*36+folds*7)+smooth(170,440,d)*(36+peaks*69+folds*10);
  // A forested spur carries the switchbacks up to the lookout.
  h+=26*(1-smooth(5,31,hypot(x+294,z+24)));
  const bank=abs(x-axis(z))-width(z);
  const river=abs(x-centre)-50+12*smooth(72,145,z);
  if(z>=32){
    // High banks continue along the headwaters. Hide the river's source
    // beneath the forest where the valley folds around the far ridge.
    const plateau=top-2+min(1,max(0,(river+3)/5))*(9+folds*2.4);
    h=max(plateau,h*smooth(136,201,z)+smooth(125,169,z)*25);
    if(river<0)h+=(min(h,top-2+smooth(105,124,z)*9)-h)*(1-smooth(119,174,z));
    if(abs(x-centre)<span+1&&z<lip(x)+3)h=pool-4;
  }else{
    const wall=-19.5+smooth(-2,6,bank)*(21+folds*2);
    h=wall+(h-wall)*smooth(5,26,bank);
    h=max(h,-20+smooth(-116,-143,z)*46);
  }
  // Round the plateau shoulders into smaller ledges at either side.
  if(z<32&&river>0)h+=smooth(15,32,z)*smooth(0,9,river)*max(0,top+3+folds-h);
  // The viewing terrace, guardian and station occupy the east bank.
  if(x>-186&&x<-156&&z>-26&&z<29){
    h=min(h,-10.8+.65*folds);
  }
  // Twin rock spurs project into the gorge. Leave clear space under
  // Lumi's doorway and a notch for the river between the pedestals.
  if(z>-8&&z<32){
    const [gx,gz]=x>centre?guards.lumi:guards.lulu;
    const r=hypot(x-gx,z-gz);
    const bank=abs(x-centre)-42;
    const shelf=-5.6+folds*.7+smooth(0,18,bank)*12;
    h+=smooth(-8,8,z)*(1-smooth(24,32,z))*(max(h,shelf)-h)*smooth(-11,0,bank);
    h+=(min(h,-4.1)-h)*(1-smooth(6,10,r));
  }
  // Leave open space around the cave and rail approach. The station's
  // own vault closes the opening rather than a triangle across its doors.
  if(x>-163&&x<-130&&z>-31&&z< -9)h=-20;
  // Leave water above the glass tunnel. Its last rock-lined ribs nest
  // into the shore, which rises above the roof of the cave.
  if(x>-140){
    const inlet=abs(z+fallsRegion.dz-section(x+fallsRegion.dx).z);
    const shore=smooth(-139,-62,x+12*sin(z*.045));
    const mouth=smooth(-142,-137,x)*(1-smooth(14,38,inlet));
    h+=(min(-26,h)-h)*max(shore,mouth);
  }
  return h;
}

export function mountains(api,parent,paths){
  const {T,scene,rock,box,group}=api;
  const fir=api.part.bind(null,'fir');
  const rand=randomStream(61319);
  const positions=[],colors=[],trees=[];
  const color=new T.Color();
  // Spacing grows with distance from the gorge. One continuous grid
  // removes seams between the detailed valley and distant ridgelines.
  const grid=[0];
  for(let r=0;r<810;){
    r+=r<84?2:r<156?4:r<280?9:r<480?18:32;
    grid.push(r);grid.unshift(-r);
  }
  const points=grid.map(v=>grid.map(u=>{
    const x=centre+u,z=v;
    const range=hypot(u,v);
    const jitter=range<90?.76:range<160?1.4:5;
    const px=x+(rand()-.5)*jitter,pz=z+(rand()-.5)*jitter;
    let y=elevation(px,pz);
    if(range<110)y=paths.cut(px,pz,y);
    return [px,y,pz];
  }));
  const normal=new T.Vector3(),edge=new T.Vector3();
  function triangle(a,b,c){
    const x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3,z=(a[2]+b[2]+c[2])/3;
    const d=hypot(x-centre,z);
    normal.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    edge.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
    normal.cross(edge).normalize();
    const flat=abs(normal.y);
    const snow=y>87+10*sin(x*.13)+8*cos(z*.15)&&flat>.45;
    const cliff=flat<.59;
    const green=d<104?0x62934b:0x356c54;
    color.setHex(snow?0xd8e6ee:cliff?(d<120?0x836868:0x526477):green)
      .multiplyScalar((.86+.21*rand())*(.82+.22*normal.x+.19*flat-.14*normal.z));
    positions.push(...a,...b,...c);
    for(let i=0;i<3;i++)colors.push(color.r,color.g,color.b);
    if(d<165&&flat>.62&&y>-10&&y<42&&rand()<(d<86?.132:.045)&&paths.clear(x,z,3.2)&&
       !(x>-186&&x< -134&&z>-32&&z<8)&&hypot(abs(x-centre)-42,z-16.5)>8&&!(z>29&&abs(x-centre)<51)&&
       !(x>-141&&abs(z+20.5)<16))trees.push([x,y,z]);
  }
  for(let j=1;j<grid.length;j++)for(let i=1;i<grid.length;i++){
    const a=points[j-1][i-1],b=points[j][i-1],c=points[j][i],d=points[j-1][i];
    if(rand()<.5){triangle(a,b,c);triangle(a,c,d)}
    else{triangle(a,b,d);triangle(b,c,d)}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const terrain=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:scene.userData.lake,vertexColors:true,side:T.DoubleSide,
    vertexShader:`
      uniform vec2 gorge;
      uniform float sunlight;
      uniform vec3 hazeColor;
      varying vec3 tint;
      void main(){
        vec3 p=position;
        float approach=length(cameraPosition.xz-gorge-vec2(-216.,0.));
        float range=length((modelViewMatrix*vec4(p,1.)).xyz);
        float mist=1.-exp(-pow(range/272.,1.42));
        vec3 air=mix(vec3(.14,.28,.45)*sunlight,hazeColor,smoothstep(100.,650.,range));
        tint=mix(color*mix(vec3(.18,.29,.56),vec3(1.12,1.06,.96),sunlight),air,mist);
        p.y-=smoothstep(278.,413.,approach)*260.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec3 tint;
      void main(){
        gl_FragColor=vec4(tint,1.);
        #include <colorspace_fragment>
      }`
  }));
  terrain.name='Niagara highlands';
  terrain.userData.horizon=true;
  parent.add(terrain);
  const forest=group(0,0,0,parent);
  forest.name='Niagara forest';
  for(const [x,y,z] of trees){
    const size=.66+rand()*.9,accent=rand()<.07;
    const tint=accent?0xc47535:[0x245344,0x367758,0x244c46,0x3b6742][Math.floor(rand()*4)];
    box(0x69423a,x,y,z,.24*size,2.5*size,.24*size,forest);
    fir(tint,x,y+1.53*size,z,1.13*size,2.85*size,1.13*size,forest);
    fir(accent?0xffae42:0x438058,x,y+2.79*size,z,.78*size,2.65*size,.78*size,forest);
  }
  // Layer the bases into the ledges with a broken stone skirt.
  for(const [x,z] of Object.values(guards))for(let i=0;i<19;i++){
    const a=i*Math.PI*2/19,u=x+5.3*cos(a),v=z+5.3*sin(a);
    if(!paths.clear(u,v,2.8))continue;
    rock(i%2?0x69505a:0x89655c,u,-9,v,2.1,6.4,2.1,parent);
    rock(i%3?0x699448:0x83a249,u,-3.35,v,2.15,.64,2.03,parent);
  }
  // Staggered shale ledges break up the cliffs at the crest.
  for(const sign of [-1,1])for(let j=0;j<6;j++){
    for(let i=0;i<5;i++){
      const x=centre+sign*(50.7+i*2.85+rand()),z=32+rand()*1.4;
      const y=-12+j*5.24+rand()*1.6;
      if(!paths.clear(x,z,5.25)||sign<0&&i<2&&j>=4)continue;
      rock([0x68555b,0x846963,0x74595b][(i+j)%3],x,y,z,3.2,4.7,3.6,parent);
      if(j===5||rand()<.23)rock(0x739249,x,y+3.7,z-.55,3,.87,3.4,parent);
    }
  }
  // Broken basalt columns and pale strata beneath the turf.
  for(const side of [-1,1])for(let i=0;i<85;i++){
    const z=-105+i*1.65,x=axis(z)+side*(width(z)+2.6+rand()*2);
    if(hypot(abs(x-centre)-42,z-16.5)<10||side<0&&z>27||!paths.clear(x,z,4.7)||x>-183&&z>-27&&z<29)continue;
    const h=paths.cut(x,z,elevation(x,z));
    rock(i%2?0x785e58:0x604e54,x,h-8,z,2.9,9.5,2.6,parent);
    rock(0x839846,x,h+1,z,2.87,.94,2.6,parent);
  }
  // The orbit bound includes entire mountain crowns. A chase camera needs
  // the actual triangle under its probe, including the cuts along trails.
  // Each grid quad emitted six vertices. The jitter stays within one cell.
  const vertices=geo.attributes.position.array;
  function ground(x,z,i,j){
    for(let a=Math.max(1,j-1);a<=Math.min(grid.length-1,j+1);a++)
      for(let b=Math.max(1,i-1);b<=Math.min(grid.length-1,i+1);b++){
        const base=((a-1)*(grid.length-1)+b-1)*18;
        for(let k=base;k<base+18;k+=9){
          const dx=x-vertices[k],dz=z-vertices[k+2];
          const u=vertices[k+3]-vertices[k],v=vertices[k+5]-vertices[k+2];
          const w=vertices[k+6]-vertices[k],q=vertices[k+8]-vertices[k+2];
          const det=u*q-v*w,l=(dx*q-dz*w)/det,r=(u*dz-v*dx)/det;
          if(l>=-1e-6&&r>=-1e-6&&l+r<=1.000001)
            return (1-l-r)*vertices[k+1]+l*vertices[k+4]+r*vertices[k+7];
        }
      }
    return -Infinity;
  }
  // Conservative height over the nearby grid cells, including vertex jitter.
  return (x,z,walking=false)=>{
    const i=grid.findIndex(v=>v>=x-centre),j=grid.findIndex(v=>v>=z);
    if(walking)return ground(x,z,i,j);
    // Include the two crowns when orbiting close to a guardian.
    let y=17-42*smooth(8,18,hypot(abs(x-centre)-42,z-16.5));
    for(let a=j-3;a<=j+2;a++)for(let b=i-3;b<=i+2;b++){
      const v=points[a]?.[b];
      if(!v)continue;
      const dx=abs(x-v[0]),dz=abs(z-v[2]);
      const radius=max(grid[a+1]-grid[a-1],grid[b+1]-grid[b-1]);
      y=max(y,v[1]-smooth(.65,1.3,max(dx,dz)/radius)*190);
    }
    return y;
  };
}
