import {elevation} from './ring.js';
import {label} from './shop-sign.js';
import {neighbour} from './liuduqiao.js';

const {PI,sin,cos}=Math;
const slate=0x263c52,glass=0x28667d,sky=0x4d93a9,silver=0xbacbd1;
const stone=0xdbccad,brass=0xc79457,glow='!#ffe99a';
const ground=(x,z)=>elevation(x,z)+.12;

// The lake approach stays low. The two tall volumes sit behind the plaza.
function towers(kit,root,solid,night){
  const {T,group,box,cyl,rod,ball}=kit;
  // Stable groups of occupied offices, with dark floors between tenants.
  const lamps=['!#ffc872','!#bfe3e8','!#ffe0ac'];
  for(let i=0;i<19;i++){
    for(let j=0;j<8;j++){
      if((i*19+j*7+i*j)%23>6)continue;
      const y=4.82+i*1.39;
      box(lamps[i%3],43.28+(j-3.5)*.8535,y,-60.039,.65,.894,.03,night);
      box(lamps[(i+2)%3],39.788,y,-63.45+(3.5-j)*.8335,.022,.882,.613,night);
    }
  }
  for(let i=0;i<14;i++)for(let j=0;j<16;j++){
    if((i*11+j*3+i*j)%19>5)continue;
    const a=(j+.5)*PI/8;
    box(lamps[(i+1)%3],53.25+3.063*sin(a),4.09+i*1.35,-63.52+3.063*cos(a),.96,.867,.04,night).rotation.y=a;
  }
  for(let i=0;i<8;i++)for(let j=-3;j<3;j++){
    if((i*7+j*3+21)%11>4)continue;
    box(lamps[i%3],30.689,4.004+i*1.37,-61.676+(j+.5)*1.054,.024,.746,.811,night);
    box(lamps[(i+2)%3],33.73+(j+.5)*1.019,4.004+i*1.37,-57.819,.773,.69,.025,night);
  }
  const main=group(43.28,.12,-63.45,root);
  main.name='Financial East sail';
  solid(43.28,-63.45,7.72,7.82,36);
  box(slate,0,1.99,0,7.72,4,7.82,main);
  for(let i=-3;i<=3;i++){
    box(i%2?glass:sky,i*1.025,1.81,3.934,.962,3.52,.055,main);
    box(silver,i*1.025,1.5,3.971,.031,2.934,.023,main);
  }
  box(silver,0,3.03,4.68,6.32,.155,1.69,main);
  box(glow,0,2.937,5.438,5.986,.036,.042,main);
  label(kit,main,'国际金融中心',0,3.604,3.989,3.29,'#21394a','#fff4dc',112);
  for(const s of [-1,1]){
    for(const k of [-1,1])box(silver,s*3.706,2,k*3.855,.36,4,.38,main);
    box(silver,s*2.83,1.474,5.285,.143,2.95,.151,main);
    solid(43.28+s*2.83,-58.165,.143,.151,3.1);
  }
  // One continuous sloped glass roof between the two steel fins.
  const faces=[],tint=[];
  function quad(a,b,c,d,color){
    const col=new T.Color(color);
    for(const v of [a,b,c,a,c,d]){
      faces.push(...v);
      tint.push(col.r,col.g,col.b);
    }
  }
  const top=x=>32.8+x*.69;
  const w=3.414,d=3.334;
  for(const s of [-1,1]){
    for(let j=-4;j<=4;j++){
      const x=j*w/4,h=top(x);
      box(silver,x,(4+h)/2,s*(d+.045),j%4===0?.216:.066,h-4,.124,main);
      if(j===4)continue;
      const b=x+w/4;
      quad([x,4,s*d],[b,4,s*d],[b,top(b),s*d],[x,h,s*d],j%2?glass:0x35748f);
    }
    const h=top(s*w);
    box(0x27566c,s*(w-.032),(4+h)/2,0,.063,h-4,2*d,main);
    for(let i=-3;i<=3;i++)box(silver,s*(w+.02),(4+h)/2,i*d/4,.089,h-4,.074,main);
    for(let j=0;j<19;j++){
      const y=4.13+j*1.39;
      box(slate,0,y,s*(d+.018),2*w,.128,.039,main);
      box(slate,s*(w+.016),y,0,.038,.128,2*d,main);
    }
    for(let j=0;j<4;j++){
      const a=-3.35+j*1.67,b=a+1.67;
      rod(silver,[a,top(a),s*d],[b,top(b),s*d],.098,main);
    }
    box(silver,s*w,(h+4)/2,0,.24,h-2,.437,main);
    ball('!#ff5737',s*w,h+1.024,0,.104,.104,.104,main);
  }
  quad([-w,top(-w),-d],[w,top(w),-d],[w,top(w),d],[-w,top(-w),d],slate);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(faces,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  geo.computeVertexNormals();
  const skin=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  skin.castShadow=skin.receiveShadow=true;
  main.add(skin);

  const east=group(53.25,.12,-63.52,root);
  solid(53.25,-63.52,6.36,6.36,23.46);
  cyl(0x33526b,0,11.206,0,3.09,22.47,3.09,east);
  for(let j=0;j<=14;j++){
    const r=j%5?3.171:3.277;
    cyl(j%5?0xa57350:stone,0,3.3+1.35*j,0,r,.254,r,east);
  }
  for(let i=0;i<16;i++){
    const a=i*PI/8;
    box(brass,3.104*sin(a),12.67,3.104*cos(a),.093,18.916,.136,east).rotation.y=a;
    box(stone,3.08*sin(a),1.613,3.08*cos(a),.188,3.23,.199,east).rotation.y=a;
  }
  cyl(slate,0,22.663,0,2.46,.734,2.46,east);
  cyl(brass,0,23.083,0,2.609,.152,2.609,east);
  for(const s of [-1,1])box(silver,s*.906,23.454,0,1.241,.67,1.163,east);

  const west=group(33.73,.12,-61.676,root);
  solid(33.73,-61.676,5.96,7.608,14.82);
  box(stone,0,7.27,0,5.941,14.63,7.589,west);
  for(let i=0;i<8;i++){
    const h=3.884+i*1.37;
    box(0x355965,0,h,0,6.022,.925,7.642,west);
    for(const s of [-1,1]){
      for(let j=-2;j<=2;j++)box(stone,j*1.096,h,s*3.828,.135,.959,.052,west);
      for(let j=-3;j<=3;j++)box(stone,s*3.029,h,j*1.054,.065,.956,.131,west);
    }
  }
  box(slate,0,14.626,0,6.224,.209,7.97,west);
  box(stone,0,15.06,-.24,3.822,.683,5.116,west);
  box(glass,0,1.339,0,6.014,2.639,7.684,west);
  for(let j=-2;j<=2;j++)box(brass,j*1.077,1.312,3.879,.051,2.57,.062,west);
  for(let i=-3;i<=3;i++)box(brass,-3.056,1.31,i*1.053,.083,2.605,.065,west);
  box(slate,-3.315,2.659,0,.716,.156,7.829,west);
  box(glow,-3.625,2.559,0,.057,.055,7.483,west);
  box(slate,0,2.702,4.164,6.113,.147,.952,west);
  label(kit,west,'湖滨商务楼',0,3.02,3.855,2.677,'#294352','#ffecbf',104);
}

function ribbon(kit,root,solid){
  const {T,group,cyl,ball}=kit;
  const p=group(43.39,.12,-55.225,root);
  solid(43.39,-55.225,2.95,2.339,4.17);
  cyl(slate,0,.12,0,1.57,.24,1.18,p);
  cyl(0x9b9286,0,.275,0,1.436,.083,1.062,p);
  // Fold a red enamel strip through two loops, with the crossing in depth.
  const line=new T.CatmullRomCurve3([
    [-.91,.32,0],[-1.47,1.37,-.23],[-.917,2.266,-.509],
    [.81,1.008,-.097],[1.497,1.59,.293],[.977,3.638,.556],
    [.122,4.245,.186],[-.515,3.286,-.03],[.397,1.85,.578],[.556,.314,.199]
  ].map(v=>new T.Vector3(...v)));
  const mesh=new T.Mesh(new T.TubeGeometry(line,54,.226,6,false),
    new T.MeshStandardMaterial({color:0xe32b22,metalness:.177,roughness:.38,flatShading:true}));
  mesh.castShadow=mesh.receiveShadow=true;
  p.add(mesh);
  for(const s of [-1,1])ball(glow,s*.873,.338,.659,.095,.047,.095,p);
}

export function financialEast(kit,walls){
  const {box,cyl,group,ball,rock,tree}=kit;
  const root=group();
  const solid=(x,z,w,d,h)=>walls.push([x,z,w/2,d/2,h]);
  const night=group(0,0,0,root);
  night.visible=false;
  towers(kit,root,solid,night);
  ribbon(kit,root,solid);
  // Paving follows the road approach, keeping the lake path continuous.
  for(let i=0;i<17;i++)for(let j=0;j<12;j++){
    const x=30.248+i*1.347,z=-49.299-j*.842;
    const y=ground(x,z);
    const slab=box(i===5||i===9||j===5?0xbb9e85:(i+j)%2?0xded2bc:0xe7d7bc,x,y-.059,z,1.342,.098,.837,root);
    slab.rotation.x=Math.atan2(elevation(x,z-.421)-elevation(x,z+.421),.842);
    slab.rotation.z=Math.atan2(elevation(x+.674,z)-elevation(x-.674,z),1.348);
  }
  for(const [x,z] of [[32.003,-51.37],[35.319,-51.37],[46.79,-51.37],[50.09,-51.37],[51.816,-56.304]]){
    const y=ground(x,z),p=group(x,y,z,root);
    box(stone,0,.19,0,2.398,.414,1.39,p);
    box(0x8c7059,0,.412,0,2.457,.106,1.454,p);
    box(0x628042,0,.475,0,2.298,.036,1.278,p);
    tree(x,z,1.311,false,y+.48,false,[0x296452,0x47865c,0x8fad56]);
    for(let i=0;i<8;i++){
      rock(0x558543,(i-3.5)*.281,.597,-.452,.211,.188,.242,p);
      ball(i%2?0xfaf1b1:0xf5774f,(i-3.5)*.282,.775,-.449,.098,.09,.092,p);
    }
    solid(x,z,2.49,1.494,3.8);
  }
  for(const [x,z] of [[37.75,-52.11],[48.73,-55.31],[30.59,-55.98],[54.18,-56.661]]){
    const y=ground(x,z);
    cyl(slate,x,y+1.405,z,.056,2.819,.056,root);
    cyl(brass,x,y+.203,z,.117,.425,.117,root);
    cyl(glow,x,y+3.05,z,.116,.648,.116,root);
    cyl(slate,x,y+3.41,z,.153,.083,.153,root);
    solid(x,z,.14,.14,3.671);
  }
  // A street newspaper rack on the lake side.
  const rack=group(33.756,.12,-56.978,root);
  box(slate,0,.809,0,2.748,1.622,.55,rack);
  label(kit,rack,'报刊亭',0,1.949,.024,1.41,'#195046');
  box(0x195046,0,2.218,0,3.037,.111,1.209,rack);
  for(const s of [-1,1])box(slate,s*1.322,1.866,0,.073,.604,.073,rack);
  for(let j=0;j<3;j++)for(let i=0;i<6;i++){
    const x=i*.428-1.07,y=.496+j*.433;
    box(0xfff1d8,x,y,.322,.396,.408,.087,rack);
    box([0xb34332,0x184777,0x297765][(j+i)%3],x,y+.129,.373,.355,.067,.022,rack);
    box(i%2?0xcc8663:0x627a8d,x-.092,y-.048,.375,.158,.163,.018,rack);
    for(let k=0;k<4;k++)box(slate,x+.092,y+.032-k*.051,.374,.139,.014,.02,rack);
  }
  solid(33.756,-56.978,2.773,.82,2.388);
  for(const [x,z,yaw,c] of [[32.97,-55.874,PI-.28,0xa26344],[41.133,-56.877,1.46,0x41617b],[45.71,-55.34,-1.038,0x82567e]]){
    const p=neighbour(kit,group(x,ground(x,z),z,root),0,0,yaw,c);
    box(0x413430,.296,.631,.189,.116,.331,.481,p);
    box(brass,.296,.849,.189,.036,.134,.205,p);
    solid(x,z,.575,.424,1.808);
  }
  return {night,light(sun){night.visible=sun<.86}};

}
