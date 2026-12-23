import {label} from './shop-sign.js';

const {PI,sin,cos}=Math;
const blue=0x126675,cream=0xffe7b5,steel=0x415769,light='!#fff2bb';
const trim=[0x217ca2,0xa8442d,0x14816d];
const names=['武胜路','江汉路','螃蟹岬'];

// Looking down from the city, the last landing frames a shallow copy of B1.
// Local +Z points out onto the street, regardless of canopy orientation.
export function streetSteps(kit,parent,i){
  const {group,box,rod,cyl}=kit;
  const g=group(0,0,0,parent);
  if(i!==1)g.rotation.y=-PI/2;
  g.name=names[i]+'下行梯';
  const half=i===1?1.195:1.823,w=i===1?.777:.873;
  const n=i===1?7:10,step=(2*half-.72)/n,depth=.158*n;
  box(steel,0,-.118,half,2*w+.051,.398,.103,g);
  box(cream,0,.087,half,2*w+.032,.015,.113,g);
  for(let j=0;j<n;j++){
    const z=half-(j+.5)*step,y=.084-.158*j;
    box(j%2?0x64798a:0x7f9098,0,y-.106,z,w*2,.212,step,g);
    box(cream,0,y+.008,z+step*.39,w*1.89,.014,.034,g);
  }
  box(steel,0,-depth-.022,-half+.36,w*2,.21,.72,g);
  for(const k of [-1,1]){
    box(0xb7bcb4,k*w,-depth/2,0,.089,depth+.32,2*half,g);
    rod(0xf3bd55,[k*(w-.104),.911,half],[k*(w-.104),.911-depth,.72-half],.035,g);
    for(let j=1;j<n;j+=2)box(light,k*(w-.055),.398-j*.158,half-j*step,.024,.064,.128,g);
  }
  const wall=group(0,.084-depth,-half+.013,g);
  box(0x244157,0,.976,0,2*w,2.004,.088,wall);
  box(0x859b98,0,.45,.064,w*1.64,.89,.041,wall);
  for(const s of [-1,1]){
    box(0x4d6667,s*.408,.616,.093,.269,.483,.045,wall);
    box('!#98e3f7',s*.408,.686,.121,.209,.166,.018,wall);
    box(light,s*.385,1.042,.101,.568,.051,.06,wall);
    box(trim[i],s*.659,.854,.306,.106,1.709,.117,wall);
    box(light,s*.651,1.443,.364,.049,.438,.024,wall);
  }
  box(steel,0,.067,.334,1.32,.132,.642,wall);
  for(const z of [.26,.48])box(light,0,.136,z,1.239,.012,.027,wall);
  for(const k of [-1,1]){
    box(trim[i],k*w*.86,.92,.094,.167,1.87,.132,wall);
    box(light,k*w*.86,.83,.169,.037,1.51,.026,wall);
    cyl(0xa4b4bc,k*.286,.396,.413,.084,.533,.089,wall);
    box('!#52ffcc',k*.286,.672,.411,.122,.037,.116,wall);
  }
  box(light,0,1.804,.072,1.48,.066,.052,wall);
  label(kit,wall,'B1  ·  '+names[i],0,1.382,.069,1.19,'#12405b','#fff4c3');
}

// The upper steps and a miniature street sit beyond the hall wall. No
// second renderer, frame capture, or live surface simulation is needed.
export function streetView(kit,hall,i){
  const {group,box,rod,rock}=kit;
  const g=group(0,0,6,hall);
  g.name=names[i]+'出站梯';
  // Keep the street diorama visible above the B1 exit barrier.
  for(const x of [-1.21,-.46,.46,1.21]){
    box(steel,x,.48,-.224,.078,.96,.094,g);
    box(light,x,.949,-.224,.091,.037,.108,g);
  }
  for(const y of [.205,.86])box(steel,0,y,-.224,2.48,.055,.061,g);
  box(trim[i],0,.564,-.224,2.48,.123,.069,g);
  label(kit,g,'A 出口',0,.562,-.277,.914,'#105554','#fff6da',176).rotation.y=PI;
  const sky=new kit.T.MeshBasicMaterial({color:0x92d4ff});
  const backdrop=new kit.T.Mesh(new kit.T.PlaneGeometry(15,8),sky);
  backdrop.position.set(0,4,8);backdrop.rotation.y=PI;
  g.add(backdrop);
  for(const k of [-1,1]){
    const edge=new kit.T.Mesh(new kit.T.PlaneGeometry(10,9),sky);
    edge.position.set(k*5.84,4,4);
    edge.rotation.y=-k*PI/2;
    g.add(edge);
  }
  const ceiling=new kit.T.Mesh(new kit.T.PlaneGeometry(15,10),sky);
  ceiling.position.set(0,7.85,4);
  ceiling.rotation.x=PI/2;
  g.add(ceiling);
  const h=1.89;
  for(let j=0;j<12;j++){
    const y=h*(j+1)/12,z=.269*(j+.5);
    box(0xb6b5a7,0,y-.108,z,2.572,.216,.269,g);
    box(cream,0,y+.009,z-.1,2.536,.016,.045,g);
  }
  box(0xb7b6a6,0,h-.103,5.62,12,.206,4.81,g);
  for(const k of [-1,1]){
    box(0xc9d4c6,k*1.34,1.331,1.62,.141,2.68,3.27,g);
    box(trim[i],k*1.258,.859,1.61,.038,.22,3.22,g).rotation.x=-.526;
    rod(steel,[k*1.157,1.01,0],[k*1.157,h+.965,3.27],.053,g);
    for(let j=0;j<5;j++){
      const z=j*.787+.063,y=h*j/4;
      box(light,k*1.256,y+.542,z,.032,.091,.231,g);
      rod(blue,[k*1.29,y+1,z],[k*1.29,y+2.716,z],.045,g);
      if(k===1)for(let l=0;l<7;l++){
        const arch=a=>[1.303*cos(a),y+2.686+.59*sin(a),z];
        rod(blue,arch(l*PI/7),arch((l+1)*PI/7),.036,g);
      }
    }
  }
  for(let j=-2;j<=2;j++){
    const x=j*2.16,y=1.478+.446*cos(j*4+i);
    box(i===1?0xa95736:0xe5c99e,x,h+y/2,7.39,2.108,y,.83,g);
    for(const k of [-1,0,1])box(i===2?0x457679:steel,x+k*.574,h+y-.351,6.948,.362,.417,.066,g);
    box(i===0?0xd34325:trim[i],x,h+.584,6.768,1.98,.116,.565,g);
  }
  if(i===1){
    label(kit,g,'江汉路步行街',0,h+1.919,6.866,2.334,'#8a3929').rotation.y=PI;
    for(const x of [-1.364,1.364])box(steel,x,h+.968,6.875,.065,1.944,.074,g);
  }
  if(i===0){
    box(0xb52e21,-.53,h+.511,5.784,3.18,.916,.586,g);
    for(let j=0;j<6;j++)box(steel,-1.798+j*.45,h+.768,5.474,.386,.294,.036,g);
    label(kit,g,'64',.756,h+.744,5.466,.348,'#0f2834','#ffdc89',341).rotation.y=PI;
  }
  for(const x of [-1.97,1.895]){
    box(0x704432,x,h+.771,4.82,.136,1.56,.145,g);
    for(let j=0;j<7;j++)rock(i===2?(j%2?0xffbcb8:0xff8c98):0x75a442,x+.51*sin(4*j),h+1.56+.323*cos(j),4.72+.33*cos(j*5),.586,.555,.482,g);
  }
  return {g,sky};
}
