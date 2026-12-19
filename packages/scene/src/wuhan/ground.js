import {islands,parcels,contains} from './layout.js';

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
    for(const face of T.ShapeUtils.triangulateShape(path,cuts)){
      // Earcut gives counter-clockwise XY triangles. XZ needs the reverse winding.
      for(const i of face.reverse()){
        vertices.push(all[i].x,y,all[i].y);
        tints.push(color.r,color.g,color.b);
      }
    }
  }
  function wall(x,z,u,v){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx);
    box(0x8a8c8c,(x+u)/2,-2.25,(z+v)/2,len+.28,4.4,.7,trim).rotation.y=angle;
    box(0xfbf0d4,(x+u)/2,-.15,(z+v)/2,len+.45,.32,1.4,trim).rotation.y=angle;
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
    segments(outline,(x,z,u,v)=>{
      box(0xfffbec,(x+u)/2,.033,(z+v)/2,Math.hypot(u-x,v-z),.018,.56,trim).rotation.y=-Math.atan2(v-z,u-x);
    });
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  const normals=new Float32Array(vertices.length);
  for(let i=1;i<normals.length;i+=3)normals[i]=1;
  geo.setAttribute('normal',new T.BufferAttribute(normals,3));
  const slabs=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true}));
  slabs.receiveShadow=true;
  scene.add(slabs);
  const texture=new T.DataTexture(edge,1024,1024,T.RedFormat);
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}
