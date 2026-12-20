import {westTurf} from './west-ridge.js';
import {stairOpening} from './pangxiejia.js';
import {line,islands,parcels,contains} from './layout.js';
import {elevation,sea,lakeLevels} from './ring.js';

const colors={office:0x87b6da,park:0x99cc90,shop:0x95b3d8,school:0xf2c573,
  lane:0xe99772,home:0xbdaacd,hub:0x74bcc3,ridge:0x69ae87,landmark:0x8ab977};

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

// Sample only the eight-unit strip beside each edge, including inland lakes.
// Same world-space footprint for rendering, shallow water and collision.
export function ground(T,kit){
  const {box,scene,group}=kit;
  const edge=new Uint8Array(1024*1024).fill(255);
  const vertices=[],tints=[],trim=group();
  function surface(rim,holes,tint,y,hillside=false){
    const ring=loop=>loop.map(([x,z])=>new T.Vector2(x,z));
    const path=ring(rim),cuts=holes.map(ring),all=[...path,...cuts.flat()];
    const color=new T.Color(tint);
    // Subdivide curved ground more finely than the flat city blocks.
    function triangle(a,b,c){
      const south=Math.max(a.y,b.y,c.y),east=Math.max(a.x,b.x,c.x);
      const detail=south>25||east>68&&south>0;
      if(south> -52){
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
        const h=westTurf(p.x,p.y,elevation(p.x,p.y));
        vertices.push(p.x,y+h,p.y);
        if((h>.3&&!y)||(hillside&&h>1.81))tints.push(.17,.38,.19);
        else tints.push(color.r,color.g,color.b);
      }
    }
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(path,cuts))triangle(all[k],all[j],all[i]);
  }
  function border(x,z,u,v,coast){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if(len>.6){
      border(x,z,x+dx/2,z+dz/2,coast);
      border(x+dx/2,z+dz/2,u,v,coast);
      return;
    }
    const h=elevation(x,z),end=elevation(u,v),top=(h+end)/2;
    const p=box(coast?0xfbf0d4:0xfffbec,x+dx/2,top+(coast?-.15:.035),z+dz/2,
      Math.hypot(len,end-h)+.025,coast?.32:.018,coast?.32:.14,trim);
    p.rotation.set(0,-Math.atan2(dz,dx),Math.atan2(end-h,len),'YXZ');
    if(coast){
      const high=Math.max(h,end)-.12;
      box(0x87918b,x+dx/2,(high+sea-.4)/2,z+dz/2,len+.04,high-sea+.4,.22,trim).rotation.y=p.rotation.y;
    }
  }
  function wall(x,z,u,v,slope){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if(!slope)border(x,z,u,v,true);
    for(let j=Math.floor(Math.min(z,v)-8);j<=Math.max(z,v)+8;j++){
      for(let i=Math.floor(Math.min(x,u)-8);i<=Math.max(x,u)+8;i++){
        const a=i+.5-x,b=j+.5-z,t=Math.max(0,Math.min(1,(a*dx+b*dz)/(len*len)));
        const k=(j+512)*1024+i+512;
        edge[k]=Math.min(edge[k],Math.hypot(a-t*dx,b-t*dz)*255/8);
      }
    }
  }
  for(const {name,rim,holes} of islands){
    surface(rim,name==='武昌'?[...holes,stairOpening]:holes,name==='天河机场'?0xb2cd9d:name==='汉阳'?0x95be7c:0xd9d7ca,0);
    for(const loop of [rim,...holes])segments(loop,(...edge)=>wall(...edge,name==='汉阳'));
  }
  for(const {id,use,outline} of parcels){
    // Two public entrances, one continuous park surface and perimeter.
    if(id==='W07')continue;
    if(id==='W06'){
      const lawn=line('1085,600 1163,538 1212,507 1257,495 1254,552 1171,613 1140,658 1085,666');
      surface(lawn,[],colors.park,.025);
      segments(lawn,(x,z,u,v)=>border(x,z,u,v,false));
      continue;
    }
    const paved=['H03','H01','H04','H17','H19','W02','W03','W04','W05'].includes(id);
    const cuts=id==='H02'?islands[0].holes:id==='W05'?[stairOpening]:[];
    surface(outline,cuts,paved?0xd7b898:colors[use],.025,id==='W02');
    if(!paved)segments(outline,(x,z,u,v)=>border(x,z,u,v,false));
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
