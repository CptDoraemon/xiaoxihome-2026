import {bay,baySection,islands} from './layout.js';
import {hillsideEdgeSquared} from './ground.js';
import {wuchangLift} from './wuchang-paving.js';
import {elevation,sea,lakeLevels} from './ring.js';
import {crossingsOnLake} from './streets.js';

const {hypot,sin,cos,atan2,ceil}=Math;
const lake=sea+lakeLevels[1],oak=0xc28b58,dark=0x623d2d,iron=0x244746;
const spans=crossingsOnLake.map(([[x,z],[u,v],y,width])=>{
  const dx=u-x,dz=v-z,l=hypot(dx,dz);
  return {x,z,y,width,l,c:dz/l,s:dx/l};
});
// The waterfall lookout branches off the last bridge. Its full width
// fits on the level span, leaving the sloping stone approach uncovered.
const fork=spans[2],half=fork.width/2,tip=6.7,inset=.061;
const northPost=.32-fork.l; // Set back from the diagonal turn to the stairs.
const rails=[
  [[inset-half,-inset],[inset-half,northPost]],
  [[half-inset,northPost],[half-inset,inset-fork.width],
    [tip-inset,inset-fork.width],[tip-inset,-inset],[half-inset,-inset]]
];
export const waterfallView=[fork.x+tip-.85,fork.z-half,.044];

export function bayFloor(x,z){
  if(x<90||z<29||z>45)return;
  const u=x-fork.x,v=z-fork.z;
  if(u> -half-.25&&u<tip+.25&&v>=-fork.l-.25&&v<=.25){
    // Like the summit terrace, null blocks the rail even over dry land.
    for(const path of rails)for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1],[c,d]=path[i];
      if(u>Math.min(a,c)-.23&&u<Math.max(a,c)+.23&&
         v>Math.min(b,d)-.23&&v<Math.max(b,d)+.23)return null;
    }
    if(v<=0&&v>=-fork.width&&u>0&&u<tip)return fork.y;
  }
  for(const b of spans){
    const dx=x-b.x,dz=z-b.z,d=dx*b.s+dz*b.c;
    if(d>=0&&d<=b.l&&Math.abs(dx*b.c-dz*b.s)<b.width/2-.23)return b.y;
  }
}

function bridges({box,rod,group,cyl},root){
  function boards(p,width,l,deck){
    const n=ceil(l/.246);
    box(dark,0,-.041,l/2,width,.182,l,p);
    for(let j=0;j<n;j++)box(j%3?deck:0xd39e69,0,.081,l*(j+.5)/n,width,.078,l/n-.009,p);
  }
  for(const [i,span] of spans.entries()){
    const {x,y,z,width,l,c,s}=span,p=group(x,y,z,root);
    p.rotation.y=atan2(s,c);
    boards(p,width,l,i===1?0x9c5438:oak);
    for(const side of [-1,1]){
      const u=side*(width/2-inset),count=ceil(l/1.23);
      if(i!==1)for(const d of [1.1,l-1.1])cyl(dark,u,(lake-y)/2-.17,d,.121,y-lake+.22,.165,p);
      if(span===fork)continue;
      for(let j=0;j<=count;j++){
        const d=l*j/count;
        box(iron,u,.55,d,.088,1.03,.088,p);
        if(j%3===0)box(0xe4ba73,u,1.077,d,.137,.083,.137,p);
        if(i===1){
          const arch=-.33-2.2*(2*j/count-1)**2;
          box(iron,u,arch/2,d,.101,-arch,.103,p);
          if(j)rod(dark,[u,-.33-2.2*(2*(j-1)/count-1)**2,d-l/count],[u,arch,d],.125,p);
        }
      }
      for(const h of [.48,.737,1.02])box(h>1?oak:iron,u,h,l/2,.092,h>1?.088:.035,l,p);
    }
  }
  const p=group(fork.x,fork.y,fork.z,root);
  p.name='磨山瀑布观景台';
  const extension=group(half,0,-half,p);
  extension.rotation.y=Math.PI/2;
  boards(extension,fork.width,tip-half,oak);
  // Each elbow has one capped post. The handrails end inside it.
  for(const path of rails)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],l=hypot(u-x,v-z),n=ceil(l/1.23);
    for(let j=i===1?0:1;j<=n;j++){
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
      box(iron,a,.59,b,.1,.96,.1,p);
      if(!j||j===n)box(0xe4ba73,a,1.077,b,.137,.083,.137,p);
    }
    for(const h of [.48,.737,1.02]){
      box(h>1?oak:iron,(x+u)/2,h,(z+v)/2,.092,h>1?.088:.035,l-.076,p).rotation.y=atan2(u-x,v-z);
    }
  }
  for(const z of [-half-.86,-half+.86]){
    cyl(iron,4.88,-5.6,z,.14,11.2,.22,p);
    rod(iron,[4.88,-2,z],[6.45,-.12,z],.105,p);
  }
}

function cascade({T,box,rock,group,animate},root){
  const [x,z]=bay[12],span=bay[13][1]-z;
  const p=group(x,lake,z+span/2,root);
  p.name='磨山瀑布';
  const colors=[0x49c3cd,0x72d9dc,0x95e2dd,0x87dcd8];
  for(const side of [-1,1])for(let i=0;i<8;i++){
    const u=i*.53;
    rock(i%2?0x807a69:0x716b64,u,-2.65,side*(span*.55+.35+sin(i)*.17),.86,3.8-u*.94,.76,p);
    rock(0x5f8952,u,.84-u*.95,side*(span*.55+.42),.68,.3,.62,p);
  }
  // Fan out into boulders below the lip of the stone embankment.
  for(const side of [-1,1])for(let i=0;i<8;i++){
    const d=span*.5+1.1+i*.54, h=1.1+.64*cos(i*2.16+side);
    rock(i%2?0x706c65:0x8a8274,.8+.54*sin(i),-5+.43*h,side*d,1.25,h,.88,p);
    rock(0x716e62,1.9+.46*cos(i),-4.93,side*d,.84,h*.48,.72,p);
  }
  const drops=[];
  for(const [start,y,end,bottom] of [[-.12,0,1.38,-2.07],[1.32,-2.07,3.45,sea-lake-.13]]){
    box(0x696257,(start+end)/2,bottom-.42,0,end-start,.78,span+.4,p);
    for(let i=0;i<15;i++){
      const w=span/15,v=(i-7)*w,reach=end+.09*sin(i*2),lip=start+.44+.09*cos(i);
      const path=t=>[lip+(reach-lip)*t,y+(bottom-y)*t*t,v];
      box(colors[i%4],(start+lip)/2,y-.044,v,lip-start+.04,.1,w+.002,p);
      for(let j=0;j<6;j++){
        const [a,b]=path(j/6),[c,d]=path((j+1)/6);
        box(colors[(i+(j>4?1:0))%4],(a+c)/2,(b+d)/2,v,hypot(c-a,d-b)+.033,.094,w+.002,p).rotation.z=atan2(d-b,c-a);
      }
      rock(0xd2fbf1,reach,bottom+.119,v,.31,.19+.06*cos(i),.23,p);
      drops.push(path);
    }
  }
  const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xefffff}),drops.length*3);
  spray.frustumCulled=false;
  p.add(spray);
  const m=new T.Matrix4();
  animate.push(time=>{
    for(let i=0;i<spray.count;i++){
      const t=(i*.618+time*1.07)%1,[a,b,v]=drops[i%drops.length](t);
      m.makeScale(.045,.06+t*.079,.041).setPosition(a+.079*t,b+.075,v+.053*sin(i));
      spray.setMatrixAt(i,m);
    }
    spray.instanceMatrix.needsUpdate=true;
  });
}

function ravine({T,rock},root){
  const xyz=[],rgb=[],lakeRim=islands[2].holes[0];
  const lip=lakeRim.indexOf(bay[12]);
  // Use the width here, not the widest part of the bay. Both banks
  // taper back to the exact survey at the mouth of the waterfall.
  function section(x,z,side){
    const top=elevation(x,z)+wuchangLift(x,z),height=top-lake;
    const space=side&&baySection(x);
    const phase=1.83*x+side*3.8,wave=sin(phase)+.52*cos(phase*2.6);
    const reach=space?Math.min((space[1]-space[0])*.255,height*.42,2.25,
      x-90,(bay[12][0]-x)*.66)*(.85+.095*wave):0;
    const run=side*Math.max(0,reach);
    const pt=(out,drop)=>[x,top-height*drop,z+out*run];
    return [
      [x,top,z],
      pt(.31,.14+.056*wave),
      pt(.45+.055*cos(phase),.39+.085*sin(phase*.76)),
      pt(.72+.055*sin(phase),.56+.072*cos(phase*1.47)),
      pt(.80,.83+.057*wave),
      [x,lake-.36,z+run]
    ];
  }
  // Broken grassy shoulders, weathered sandstone, then darker wet rock.
  const tones=[0x8b9e55,0x998f68,0xb4a27e,0x938670,0x6c7063].map(c=>new T.Color(c));
  function face(a,b,c,tone,shade){
    for(const pt of [a,b,c]){
      xyz.push(...pt);
      rgb.push(tone.r*shade,tone.g*shade,tone.b*shade);
    }
  }
  for(const [i,[x,z]] of lakeRim.entries()){
    const [u,v]=lakeRim[(i+1)%lakeRim.length];
    if(Math.min(x,u)<=87||i===lip)continue;
    const side=i<lakeRim.indexOf(bay[0])?0:i<lip?1:-1;
    // Match the terrain's binary subdivision exactly at the upper seam.
    let n=1;
    while((u-x)**2+(v-z)**2>hillsideEdgeSquared*n*n)n*=2;
    let a=section(x,z,side);
    for(let j=1;j<=n;j++){
      const b=section(x+(u-x)*j/n,z+(v-z)*j/n,side);
      const phase=a[0][0]*4.47+side*1.6;
      for(const [k,tone] of tones.entries()){
        const shade=.94+.105*cos(phase+k);
        face(a[k],a[k+1],b[k],tone,shade);
        face(b[k],a[k+1],b[k+1],tone,shade+.06*sin(phase));
      }
      // Outcrops gather on shelves in clusters, clear of the bridgeheads.
      const [px,py,pz]=a[0],width=Math.abs(pz-a[5][2]);
      if(width>.38&&bayFloor(px,pz)===undefined){
        const scale=Math.min(1,width*.9);
        const stone=(row,color,r,h,d,dy=0)=>{
          const [x,y,z]=a[row];
          rock(color,x,y+dy,z,r*scale,h*scale,d*scale,root).rotation.y=phase;
        };
        if(sin(phase*.42)>.03){
          const h=.67+.27*cos(phase);
          stone(3,cos(phase)>0?0x968872:0x817d69,.86,h,.62);
          if(cos(phase*2)>.06)stone(3,0x78884b,.56,.26,.45,h*.73*scale);
        }
        if(sin(phase*1.6)>.22)stone(5,0x777567,.73,.78+.23*cos(phase),.6);
        if(py>lake+2&&cos(phase*.73)>.12){
          stone(1,0x637c41,.59,.37,.48);
          stone(1,0x94aa53,.39,.27,.37,.23*scale);
        }
      }
      a=b;
    }
  }
  // Continue a few spurs up both slopes, below the cables and clear
  // of the landings. The tallest outcrops buttress the station apron.
  for(const [x,z,r,h] of [
    [97.08,26.42,.79,.55],[97.95,26.68,.72,.53],[99.75,26.59,.89,.71],
    [101.77,25.62,.83,.84],[102.35,25.99,.79,.76],[104.71,26.82,.86,.91],
    [91.59,42.64,1.03,1.76],[92.02,43.17,1.21,2.23],[92.21,42.13,.75,1.42],
    [92.08,40.68,.94,1.36],[92.59,40.27,1.16,1.94],[92.97,41.55,.79,1.13],
    [93.6,39.6,.87,1.46],[94.22,39.43,1.1,1.68],[94.8,40.42,.75,1.1],
    [96.26,39.76,.91,1.33],[97.04,39.62,1.12,1.55],[97.7,40.86,1.18,2.05],
    [98.92,40.43,.94,1.6],[100.48,39.68,.83,1.1],[101.36,40.05,1.23,1.7],
    [102.15,40.61,1.15,1.88],[104.75,41.17,1.09,1.23],[105.53,41.95,.92,1.22]
  ]){
    const y=elevation(x,z);
    rock(r>1?0x908670:0x766e5c,x,y,z,r,h,.76*r,root).rotation.y=x;
    rock(0x698c4e,x-.16*r,y+h*.78,z+.06,.84*r,.39*r,.62*r,root);
    rock(0x94a84e,x+.34*r,y+h*.82,z-.11,.44*r,.31*r,.38*r,root);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  const banks=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  banks.name='磨山溪谷岩岸';
  root.add(banks);
}

export function moshanBay(kit){
  const root=kit.group();
  root.name='磨山湖湾';
  ravine(kit,root);
  bridges(kit,root);
  cascade(kit,root);
}
