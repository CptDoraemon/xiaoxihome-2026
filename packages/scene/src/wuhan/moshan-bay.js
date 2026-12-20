import {bay,islands,point} from './layout.js';
import {elevation,sea,lakeLevels} from './ring.js';
import {crossingsOnLake} from './streets.js';

const {hypot,sin,cos,atan2,ceil}=Math;
const lake=sea+lakeLevels[1],oak=0xc28b58,dark=0x623d2d,iron=0x244746;
const spans=crossingsOnLake.map(([[x,z],[u,v],y,width])=>{
  const dx=u-x,dz=v-z,l=hypot(dx,dz);
  return {x,z,y,width,l,c:dz/l,s:dx/l};
});
const [ledgeX,ledgeZ]=point([1347,822]);

export function bayFloor(x,z){
  if(x<90||z<29||z>45)return;
  if(x>=ledgeX&&x<ledgeX+6.38&&Math.abs(z-ledgeZ)<.79)return 4;
  for(const b of spans){
    const dx=x-b.x,dz=z-b.z,d=dx*b.s+dz*b.c;
    if(d>=0&&d<=b.l&&Math.abs(dx*b.c-dz*b.s)<b.width/2-.23)return b.y;
  }
}

function bridges({box,rod,group,cyl},root){
  for(const [i,{x,y,z,width,l,c,s}] of spans.entries()){
    const p=group(x,y,z,root),n=ceil(l/.246);
    p.rotation.y=atan2(s,c);
    const deck=i===1?0x9c5438:oak;
    box(dark,0,-.041,l/2,width,.182,l,p);
    for(let j=0;j<n;j++)box(j%3?deck:0xd39e69,0,.081,l*(j+.5)/n,width,.078,l/n-.009,p);
    for(const side of [-1,1]){
      const u=side*(width/2-.061),count=ceil(l/1.23);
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
      if(i!==1)for(const d of [1.1,l-1.1])cyl(dark,u,(lake-y)/2,d,.121,y-lake+.42,.165,p);
    }
  }
  const p=group(ledgeX,4,ledgeZ,root);
  box(dark,3.34,-.071,0,6.72,.21,2.12,p);
  for(let j=0;j<28;j++)box(j%2?oak:0xb78251,.12+j*.238,.076,0,.232,.085,2.1,p);
  for(const z of [-1,1]){
    const start=1.04;
    for(const x of [start,2.11,3.28,4.34,5.44,6.61])box(iron,x,.554,z,.08,1,.08,p);
    for(const h of [.53,1.01])rod(oak,[start,h,z],[6.61,h,z],.045,p);
  }
  for(const side of [-.86,.86]){
    cyl(iron,4.88,-5.6,side,.14,11.2,.22,p);
    rod(iron,[4.88,-2,side],[6.45,-.12,side],.105,p);
  }
  for(const h of [.53,1.01])rod(oak,[6.61,h,-1],[6.61,h,1],.045,p);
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

export function moshanBay(kit){
  const {T,group,rock}=kit,root=group();
  root.name='磨山湖湾';
  const xyz=[],rgb=[],lakeRim=islands[2].holes[0];
  // Weathered rock shelves continue below the surface so no sky shows at the waterline.
  for(const [i,[x,z]] of lakeRim.entries()){
    const [u,v]=lakeRim[(i+1)%lakeRim.length];
    if(Math.min(x,u)<=87||i===lakeRim.indexOf(bay[12]))continue;
    const n=ceil(hypot(u-x,v-z)/.34);
    const row=j=>{
      const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
      return [a,elevation(a,b)+.035,b];
    };
    let a=row(0);
    for(let j=1;j<=n;j++){
      const b=row(j),c=[a[0],lake-.36,a[2]],d=[b[0],lake-.36,b[2]];
      const tint=new T.Color([0x847b69,0x928877,0x79786c][(i+j)%3]);
      for(const pt of [a,b,c,b,d,c]){
        xyz.push(...pt);rgb.push(tint.r,tint.g,tint.b);
      }
      const h=a[1]-lake;
      if(bayFloor(a[0],a[2])===undefined)rock(0x716f61,a[0],lake+h*.41,a[2],.36,h*.59,.32,root);
      if(j%3===0&&bayFloor(a[0],a[2])===undefined)rock(0x879f56,a[0],a[1]-.12,a[2],.48,.22,.453,root);
      a=b;
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  root.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})));
  bridges(kit,root);
  cascade(kit,root);
}
