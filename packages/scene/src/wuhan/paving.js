import {flagstone} from './liuduqiao.js';

const cream='#f2e1bf';

// Draw in world metres so adjacent paths have the same width across both banks.
function brushes(c,scale,left,top){
  c.scale(scale,scale);
  c.translate(-left,-top);
  c.lineJoin='round';
  c.lineCap='round';
  function fill(color){
    c.fillStyle=color;
    c.fill();
  }
  function stroke(color,w){
    c.strokeStyle=color;
    c.lineWidth=w;
    c.stroke();
  }
  function trace(points,closed=false){
    c.moveTo(...points[0]);
    for(const p of points.slice(1))c.lineTo(...p);
    if(closed)c.closePath();
  }
  function area(color,points){
    c.beginPath();
    trace(points,true);
    fill(color);
  }
  function court(color,x,z,w,d,r=.55){
    r=Math.min(r,w/2,d/2);
    c.beginPath();
    c.moveTo(x+r,z);
    c.lineTo(x+w-r,z);c.quadraticCurveTo(x+w,z,x+w,z+r);
    c.lineTo(x+w,z+d-r);c.quadraticCurveTo(x+w,z+d,x+w-r,z+d);
    c.lineTo(x+r,z+d);c.quadraticCurveTo(x,z+d,x,z+d-r);
    c.lineTo(x,z+r);c.quadraticCurveTo(x,z,x+r,z);
    c.closePath();
    fill(color);
  }
  function disc(color,x,z,r){
    c.beginPath();
    c.arc(x,z,r,0,Math.PI*2);
    fill(color);
  }
  function bed(x,z,r=.64){
    disc('#779f60',x,z,r);
    stroke(cream,.14);
    disc('#997456',x,z,r*.51);
  }
  // Each pass covers the whole network before insetting the next colour.
  // This keeps the centre open at forks and across adjoining plazas.
  function network(routes){
    c.beginPath();
    for(const path of routes)trace(path);
  }
  function walk(routes,w,color,edge,trim=cream){
    network(routes);
    stroke(edge,w+.32);
    stroke(trim,w+.14);
    stroke(color,w-.12);
  }
  function line(points,w,color){
    c.beginPath();
    trace(points);
    stroke(color,w);
  }
  function pads(points,w,d,color){
    for(const [x,z] of points){
      court(color,x-w/2,z-d/2,w,d,.25);
      stroke(cream,.13);
    }
  }

  function local(x,z,angle,draw){
    c.save();
    c.translate(x,z);
    c.rotate(angle);
    draw();
    c.restore();
  }
  return {line,network,area,disc,walk,stroke,bed,court,pads,local};
}

// Each island uses its existing terrain triangles, including all the water
// and metro cutouts. Only the colour plan differs between the two banks.
export function pavedGround(kit,xyz,{width,height,scale,left,top,name},lift,paint){
  const {T}=kit;
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  paint(brushes(canvas.getContext('2d'),scale,left,top));
  const plan=new T.CanvasTexture(canvas);
  plan.colorSpace=T.SRGBColorSpace;
  plan.anisotropy=4;
  const uv=[];
  for(let i=0;i<xyz.length;i+=3){
    const x=xyz[i],z=xyz[i+2];
    xyz[i+1]+=lift(x,z);
    uv.push((x-left)*scale/width,1-(z-top)*scale/height);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  const material=new T.MeshStandardMaterial({map:plan});
  // Share Zhongshan's mipmapped stone. Cut the joint pattern out of grass.
  const stone=kit.pavingStone??=flagstone(T,232);
  material.onBeforeCompile=shader=>{
    shader.uniforms.stoneMap={value:stone};
    shader.uniforms.pavingSize={value:new T.Vector2(width/scale,-height/scale)};
    shader.fragmentShader='uniform sampler2D stoneMap; uniform vec2 pavingSize;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',`#include <map_fragment>
      vec2 metres=vMapUv*pavingSize;
      vec3 tile=texture2D(stoneMap,metres/vec2(3.2,3.2)).rgb;
      float stone=smoothstep(-.1,-.04,diffuseColor.r-diffuseColor.g);
      diffuseColor.rgb*=mix(vec3(1.),tile*1.16,stone);`);
  };
  const mesh=new T.Mesh(geo,material);
  mesh.name=name;
  mesh.receiveShadow=true;
  return mesh;
}
