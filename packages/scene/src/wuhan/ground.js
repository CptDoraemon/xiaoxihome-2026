import {hankouGround} from './hankou-paving.js';
import {metro,hankouRoads,docks} from './streets.js';
import {southBank} from './hanyang-ground.js';
import {westTurf} from './west-ridge.js';
import {stairOpening} from './pangxiejia.js';
import {parkGrass,line,bay,islands,parcels,contains} from './layout.js';
import {elevation,sea,lakeLevels} from './ring.js';

export function land(x,z){
  return islands.some(({rim,holes})=>contains(rim,x,z)&&!holes.some(h=>contains(h,x,z)));
}

function segments(loop,visit){
  for(let i=0;i<loop.length;i++)visit(...loop[i],...loop[(i+1)%loop.length]);
}

// Inland water shares the river shader and clock but sits in its own basin.
export function fillLakes(T,scene){
  const material=scene.children.find(o=>o.userData.horizon).material;
  for(const [i,island] of [islands[0],islands[2]].entries()){
    for(const loop of island.holes){
      const shape=new T.Shape(loop.map(([x,z])=>new T.Vector2(x,-z)));
      const mesh=new T.Mesh(new T.ShapeGeometry(shape),material);
      mesh.rotation.x=-Math.PI/2;
      mesh.position.y=sea+lakeLevels[i];
      scene.add(mesh);
    }
  }
}

// Eight courses per repeat. Mortar, bevels and variation share a mip chain.
export function ashlar(T){
  const n=256,data=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const row=y>>5,u=(x+16*(row%2))%256,a=u%32,b=y%32;
    const tone=[-6,8,1,0,-3,4,-9][(row*3+(u>>5)*5+row*(u>>5))%7];
    const d=tone+(!a||!b?-32:a===1||b===31?13:a===31||b===1?-10:0);
    data.set([161+d,158+d,145+d,255],(y*n+x)*4);
  }
  const map=new T.DataTexture(data,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=map.needsUpdate=true;
  return map;
}

// Sample only the eight-unit strip beside each edge, including inland lakes.
// Same world-space footprint for rendering, shallow water and collision.
export function ground(T,kit){
  const {box,scene,group}=kit;
  const edge=new Uint8Array(1024*1024).fill(255);
  const vertices=[],tints=[],trim=group();
  function surface(rim,holes,tint,y,hankou=false){
    const landform=hankou?[]:vertices;
    const ring=loop=>loop.map(([x,z])=>new T.Vector2(x,z));
    const path=ring(rim),cuts=holes.map(ring),all=[...path,...cuts.flat()];
    const color=new T.Color(tint);
    // Subdivide curved ground more finely than the flat city blocks.
    function triangle(a,b,c){
      const south=Math.max(a.y,b.y,c.y),east=Math.max(a.x,b.x,c.x);
      const detail=south>25||east>68&&south>0;
      if(south> -52||hankou){
        const ab=a.distanceToSquared(b),bc=b.distanceToSquared(c),ca=c.distanceToSquared(a);
        if(Math.max(ab,bc,ca)>(detail ? .38 : 3)){
          if(bc>ab&&bc>=ca)[a,b,c]=[b,c,a];
          else if(ca>ab&&ca>bc)[a,b,c]=[c,a,b];
          const m=a.clone().lerp(b,.5);
          triangle(a,m,c);triangle(m,b,c);
          return;
        }
      }
      for(const p of [a,b,c]){
        const h=p.x>=-77&&p.x<=-57.5&&p.y>=56.45&&p.y<=64.3?southBank(p.x,p.y,2):westTurf(p.x,p.y,elevation(p.x,p.y));
        landform.push(p.x,y+h,p.y);
        if(hankou)continue;
        if(!y&&(h>.3||parkGrass(p.x,p.y)))tints.push(.17,.38,.19);
        else tints.push(color.r,color.g,color.b);
      }
    }
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(path,cuts))triangle(all[k],all[j],all[i]);
    if(hankou)scene.add(hankouGround(kit,landform,hankouRoads,docks[0]));
  }
  const bank=[],uv=[],shade=[];
  function border(x,z,u,v,offset){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if(len>.6){
      border(x,z,x+dx/2,z+dz/2,offset);
      border(x+dx/2,z+dz/2,u,v,offset+len/2);
      return;
    }
    const h=elevation(x,z),end=elevation(u,v),top=(h+end)/2;
    const p=box(0xfbf0d4,x+dx/2,top-.15,z+dz/2,
      Math.hypot(len,end-h)+.025,.32,.32,trim);
    p.rotation.set(0,-Math.atan2(dz,dx),Math.atan2(end-h,len),'YXZ');
    // The outer face follows the cap. Preserve the inner wall for lakes.
    if(offset>=0){
      const put=(t,y)=>{
        bank.push(x+dx*t,y,z+dz*t);
        uv.push((offset+t*len)/6.24,(y-sea)/6);
        const k=Math.min(1,.56+Math.max(0,y-sea)*.41);
        shade.push(k,k,k);
      };
      const bottom=sea-.4;
      put(0,bottom);put(0,h-.16);put(1,bottom);
      put(1,bottom);put(0,h-.16);put(1,end-.16);
      return;
    }
    const high=Math.max(h,end)-.12;
    box(0x87918b,x+dx/2,(high+sea-.4)/2,z+dz/2,len+.04,high-sea+.4,.22,trim).rotation.y=p.rotation.y;
  }
  function wall(x,z,u,v,slope,offset){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if(!slope)border(x,z,u,v,offset);
    for(let j=Math.floor(Math.min(z,v)-8);j<=Math.max(z,v)+8;j++){
      for(let i=Math.floor(Math.min(x,u)-8);i<=Math.max(x,u)+8;i++){
        const a=i+.5-x,b=j+.5-z,t=Math.max(0,Math.min(1,(a*dx+b*dz)/(len*len)));
        const k=(j+512)*1024+i+512;
        edge[k]=Math.min(edge[k],Math.hypot(a-t*dx,b-t*dz)*255/8);
      }
    }
  }
  for(const {name,rim,holes} of islands){
    if(name==='武昌'){
      // Cut the lake all the way to the outside. Skip the spillway edge
      // when building retaining walls, so water can flow over the lip.
      const loop=holes[0],lip=loop.indexOf(bay[12]);
      const coast=[...loop.slice(0,lip+1).reverse(),...loop.slice(lip+1).reverse()];
      const turn=rim.findIndex(([x,z])=>x>bay[12][0]&&z<bay[12][1])+1;
      const shape=[...rim.slice(0,turn),...coast,...rim.slice(turn)];
      surface(shape,[stairOpening],0xd9d7ca,0);
      let length=0;
      segments(shape,(x,z,u,v)=>{
        const i=coast.findIndex(([a,b])=>x===a&&z===b);
        const lakeEdge=i>=0&&i<coast.length-1;
        wall(x,z,u,v,lakeEdge&&Math.min(x,u)>87,lakeEdge?-Infinity:length);
        length+=Math.hypot(u-x,v-z);
      });
      continue;
    }
    const cuts=holes.slice();
    if(name==='汉口')for(const [i,{x,z}] of metro.slice(0,2).entries()){
      const w=i?.781:1.823,d=i?1.195:.878;
      cuts.push([[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]);
    }
    surface(rim,cuts,name==='天河机场'?0xb2cd9d:name==='汉阳'?0x95be7c:0xd9d7ca,0,name==='汉口');
    let distance=0;
    segments(rim,(x,z,u,v)=>{
      wall(x,z,u,v,name==='汉阳',distance);
      distance+=Math.hypot(u-x,v-z);
    });
    for(const loop of holes)segments(loop,(...edge)=>wall(...edge,false,-Infinity));
  }
  const sides=new T.BufferGeometry();
  for(const [key,values,size] of [['position',bank,3],['uv',uv,2],['color',shade,3]])
    sides.setAttribute(key,new T.Float32BufferAttribute(values,size));
  sides.computeVertexNormals();
  kit.bankMap=ashlar(T);
  const stone=new T.Mesh(sides,new T.MeshStandardMaterial({map:kit.bankMap,vertexColors:true,side:T.DoubleSide}));
  stone.name='Wuhan stone banks';
  stone.receiveShadow=true;
  scene.add(stone);
  // Only lawns need a second surface. Streets and buildings share the island paving.
  for(const {id,use,outline} of parcels){
    if(use!=='park'||id==='W07'||id.startsWith('H'))continue;
    const lawn=id==='W06'
      ?line('1085,600 1163,538 1212,507 1257,495 1254,552 1171,613 1140,658 1085,666')
      :outline;
    surface(lawn,[],0x99cc90,.025);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  geo.computeVertexNormals();
  const slabs=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true}));
  slabs.receiveShadow=true;
  scene.add(slabs);
  const texture=new T.DataTexture(edge,1024,1024,T.RedFormat);
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}
