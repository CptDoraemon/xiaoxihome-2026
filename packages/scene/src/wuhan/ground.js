import {islands,parcels,contains} from './layout.js';
import {elevation,sea,circle} from './ring.js';

const colors={office:0x87b6da,park:0x99cc90,shop:0x95b3d8,school:0xf2c573,
  lane:0xe99772,home:0xbdaacd,hub:0x74bcc3,ridge:0x69ae87};

export function land(x,z){
  return islands.some(({rim,holes})=>contains(rim,x,z)&&!holes.some(h=>contains(h,x,z)));
}

function segments(loop,visit){
  for(let i=0;i<loop.length;i++)visit(...loop[i],...loop[(i+1)%loop.length]);
}

// Sample only the eight-unit strip beside each edge, including inland lakes.
// Same world-space footprint for rendering, shallow water and collision.
export function ground(T,kit){
  const {box,scene,group}=kit;
  const edge=new Uint8Array(1024*1024).fill(255);
  const vertices=[],tints=[],trim=group();
  function surface(rim,holes,tint,y){
    const ring=loop=>loop.map(([x,z])=>new T.Vector2(x,z));
    const path=ring(rim),cuts=holes.map(ring),all=[...path,...cuts.flat()];
    const color=new T.Color(tint);
    // Split the longest edge in the two bridgehead districts. Midpoints
    // are shared by both neighbours, including on the water's edge.
    function triangle(a,b,c){
      if(Math.min(a.x,b.x,c.x)<10&&Math.max(a.y,b.y,c.y)>26){
        const ab=a.distanceToSquared(b),bc=b.distanceToSquared(c),ca=c.distanceToSquared(a);
        if(Math.max(ab,bc,ca)>.32){
          if(bc>ab&&bc>=ca)[a,b,c]=[b,c,a];
          else if(ca>ab&&ca>bc)[a,b,c]=[c,a,b];
          const m=a.clone().lerp(b,.5);
          triangle(a,m,c);triangle(m,b,c);
          return;
        }
      }
      for(const p of [a,b,c]){
        const h=elevation(p.x,p.y);
        const inset=Math.max(0,Math.min(1,(8-Math.hypot(p.x-circle[0],p.y-circle[1]))/2));
        vertices.push(p.x,y+h-.14*inset,p.y);
        if(h>.3&&!y)tints.push(.17,.38,.19);
        else tints.push(color.r,color.g,color.b);
      }
    }
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(path,cuts))triangle(all[k],all[j],all[i]);
  }
  function border(x,z,u,v,coast){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if(len>.56&&Math.min(x,u)<10&&Math.max(z,v)>26){
      border(x,z,x+dx/2,z+dz/2,coast);
      border(x+dx/2,z+dz/2,u,v,coast);
      return;
    }
    const h=elevation(x,z),end=elevation(u,v),top=(h+end)/2;
    const p=box(coast?0xfbf0d4:0xfffbec,x+dx/2,top+(coast?-.15:.035),z+dz/2,
      Math.hypot(len,end-h)+.025,coast?.32:.018,coast?.32:.14,trim);
    p.rotation.set(0,-Math.atan2(dz,dx),Math.atan2(end-h,len),'YXZ');
    if(coast){
      const high=Math.max(h,end)-.14;
      box(0x87918b,x+dx/2,(high+sea-.4)/2,z+dz/2,len+.04,high-sea+.4,.22,trim).rotation.y=p.rotation.y;
    }
  }
  function wall(x,z,u,v){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    border(x,z,u,v,true);
    for(let j=Math.floor(Math.min(z,v)-8);j<=Math.max(z,v)+8;j++){
      for(let i=Math.floor(Math.min(x,u)-8);i<=Math.max(x,u)+8;i++){
        const a=i+.5-x,b=j+.5-z,t=Math.max(0,Math.min(1,(a*dx+b*dz)/(len*len)));
        const k=(j+512)*1024+i+512;
        edge[k]=Math.min(edge[k],Math.hypot(a-t*dx,b-t*dz)*255/8);
      }
    }
  }
  for(const {name,rim,holes} of islands){
    surface(rim,holes,name==='天河机场'?0xb2cd9d:name==='汉阳'?0x95be7c:0xd9d7ca,0);
    for(const loop of [rim,...holes])segments(loop,wall);
  }
  for(const {id,use,outline} of parcels){
    surface(outline,id==='H02'?islands[0].holes:[],colors[use],.025);
    segments(outline,(x,z,u,v)=>border(x,z,u,v,false));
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
