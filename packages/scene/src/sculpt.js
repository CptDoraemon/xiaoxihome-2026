import {randomStream} from './highlands.js';

const {PI,sin,cos,abs,hypot,max,min}=Math;

// Implicit forms for heads. Negative inside, roughly metric near the surface.
export const blob=(x,y,z,w,h,d,power=2)=>p=>{
  const k=(abs((p[0]-x)/w)**power+abs((p[1]-y)/h)**power+abs((p[2]-z)/d)**power)**(1/power);
  return (k-1)*min(w,h,d);
};
export const blend=(a,b,k)=>p=>{
  const u=a(p),v=b(p),h=max(0,k-abs(u-v))/k;
  return min(u,v)-h*h*k*.25;
};

// Split a convex polygon by the plane n.p = d.
function split(points,[x,y,z,d]){
  const over=[],under=[];
  points.forEach((a,i)=>{
    const b=points[(i+1)%points.length];
    const u=a[0]*x+a[1]*y+a[2]*z-d,v=b[0]*x+b[1]*y+b[2]*z-d;
    (u>0?over:under).push(a);
    if(u>0!==v>0){
      const cut=a.map((t,k)=>t+(b[k]-t)*u/(u-v));
      over.push(cut);under.push(cut);
    }
  });
  return [over,under];
}
export const hollow=(x0,x1,y0,y1,z0,z1)=>
  [[-1,0,0,-x0],[1,0,0,x1],[0,-1,0,-y0],[0,1,0,y1],[0,0,-1,-z0],[0,0,1,z1]];

// Collects faceted low-poly forms into a single flat-shaded mesh.
// Alternate rings are offset by half a step, so the facets read as
// irregular triangles instead of barrel hoops. Convex voids, given as
// planes, are trimmed out of every face to keep interiors clear.
export function sculpture(T,scene,parent,seed,voids=[]){
  const rand=randomStream(seed),positions=[],colors=[];
  const jitter=amount=>(rand()-.5)*2*amount;
  function face(color,...points){
    const {r,g,b}=new T.Color(color).multiplyScalar(.965+.07*rand());
    let pieces=[points];
    for(const planes of voids)pieces=pieces.flatMap(piece=>{
      const kept=[];
      for(const plane of planes){
        const [over,under]=split(piece,plane);
        if(over.length>2)kept.push(over);
        piece=under;
        if(piece.length<3)break;
      }
      return kept;
    });
    for(const piece of pieces)for(let i=2;i<piece.length;i++)for(const p of [piece[0],piece[i-1],piece[i]]){
      positions.push(...p);
      colors.push(r,g,b);
    }
  }
  // Rings of n points. colors[j] paints the band between rings j and j+1.
  function skin(rings,tints){
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j],n=a.length,odd=j%2;
      for(let i=0;i<n;i++){
        const k=(i+1)%n;
        // An odd ring sits half a step ahead of its even neighbours.
        if(odd){face(tints[j-1],a[i],a[k],b[i]);face(tints[j-1],a[k],b[k],b[i])}
        else{face(tints[j-1],a[i],b[k],b[i]);face(tints[j-1],a[i],a[k],b[k])}
      }
    }
  }
  // Close a polar grid with half the points and a few broad facets,
  // rather than a fan of slivers meeting at the pole.
  function cap(color,outer,inner){
    const n=inner.length;
    for(let i=0;i<n;i++){
      const a=outer[2*i],b=outer[2*i+1],c=outer[(2*i+2)%(2*n)],k=(i+1)%n;
      face(color,a,b,inner[i]);face(color,b,c,inner[i]);face(color,c,inner[k],inner[i]);
    }
    for(let l=0,r=n-1,left=true;r-l>1;left=!left){
      face(color,inner[l],left?inner[l+1]:inner[r-1],inner[r]);
      if(left)l++;else r--;
    }
  }
  const angle=(i,j,n)=>(i+j%2*.5)*2*PI/n;
  // Horizontal sections [height, depth, width, colour above, x, z].
  // Higher powers square off the plan.
  function lathe(rows,n=14,wobble=.05,power=2){
    skin(rows.map(([y,w,d,,x=0,z=0],j)=>Array.from({length:n},(_,i)=>{
      const a=angle(i,j,n)+jitter(wobble),k=(1+jitter(wobble*.5))/(abs(cos(a))**power+abs(sin(a))**power)**(1/power);
      return [x+w*k*cos(a),y,z+d*k*sin(a)];
    })),rows.map(r=>r[3]));
  }
  // Limbs follow [x, y, z, radius] and close at both ends.
  function limb(color,path,n=8,wobble=.05){
    const points=path.map(p=>new T.Vector3(...p)),radii=path.map(p=>p[3]);
    const rings=[],side=new T.Vector3(),up=new T.Vector3(),axis=new T.Vector3();
    const ring=(centre,r)=>{
      const j=rings.length;
      rings.push(Array.from({length:n},(_,i)=>{
        const a=angle(i,j,n)+jitter(wobble),k=r*(1+jitter(wobble));
        return centre.clone().addScaledVector(side,k*cos(a)).addScaledVector(up,k*sin(a)).toArray();
      }));
    };
    points.forEach((p,i)=>{
      axis.subVectors(points[min(i+1,points.length-1)],points[max(0,i-1)]).normalize();
      side.set(abs(axis.x)>.8?0:1,0,abs(axis.x)>.8?1:0).cross(axis).normalize();
      up.crossVectors(axis,side);
      const r=radii[i];
      if(!i){ring(p.clone().addScaledVector(axis,-r),0);ring(p.clone().addScaledVector(axis,-.6*r),.74*r)}
      ring(p,r);
      if(i===points.length-1){ring(p.clone().addScaledVector(axis,.6*r),.74*r);ring(p.clone().addScaledVector(axis,r),0)}
    });
    skin(rings,rings.map(()=>color));
  }
  // A rounded lump. Higher powers are boxier. turn is an Euler triple or a
  // quaternion. Without trims one more convex void from this lump alone.
  function lump(color,centre,size,{power=2,turn=[0,0,0],detail=1,wobble=.03,without}={}){
    const geo=new T.IcosahedronGeometry(1,detail),at=geo.attributes.position;
    const spin=turn.isQuaternion?turn:new T.Quaternion().setFromEuler(new T.Euler(...turn)),moved=new Map(),v=new T.Vector3();
    const points=Array.from({length:at.count},(_,i)=>{
      v.fromBufferAttribute(at,i);
      const key=v.toArray().map(t=>Math.round(t*1e3)).join();
      if(!moved.has(key)){
        const k=(1+jitter(wobble))/(abs(v.x)**power+abs(v.y)**power+abs(v.z)**power)**(1/power);
        moved.set(key,new T.Vector3(v.x*k*size[0],v.y*k*size[1],v.z*k*size[2])
          .applyQuaternion(spin).toArray().map((t,j)=>t+centre[j]));
      }
      return moved.get(key);
    });
    if(without)voids.push(without);
    for(let i=0;i<points.length;i+=3)face(color,...points.slice(i,i+3));
    if(without)voids.pop();
    geo.dispose();
  }
  // Polar grid around the nose. One ring follows the muzzle outline
  // exactly, keeping a clean colour edge on a single continuous surface.
  // Leave out the inner colour to start at the edge, as a bonnet does.
  function head(form,centre,edge,inner,outer,n=22){
    const inside=inner?[.46,.75,1]:[1],outside=[.12,.27,.43,.6,.78];
    const point=polar(form,centre);
    const rings=[...inside.map(f=>[f,0]),...outside.map(f=>[1,f])].map(([f,g],j)=>
      Array.from({length:n},(_,i)=>{
        const loose=f<1||g>0;
        const phi=angle(i,j,n)+(loose?jitter(.09):0),e=edge(phi);
        return point(f*e+g*(PI-e)+(loose?jitter(.035):0),phi);
      }));
    skin(rings,rings.map((_,j)=>j<inside.length-1?inner:outer));
    const close=(color,ring,j,theta)=>cap(color,ring,Array.from({length:n/2},(_,i)=>
      point(theta,angle(2*i+1,j,n)+jitter(.12))));
    if(inner)close(inner,rings[0],0,.24);
    close(outer,rings.at(-1),rings.length-1,PI-.28);
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,statueMaterial(T,scene));
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  return {lathe,limb,lump,head,skin,finish};
}

// Surface point along a direction around +X, phi measured from straight up.
export const polar=(form,centre)=>(theta,phi,lift=0)=>{
  const d=[cos(theta),sin(theta)*cos(phi),sin(theta)*sin(phi)];
  let a=0,b=16;
  for(let i=0;i<26;i++){
    const m=(a+b)/2;
    if(form(centre.map((c,k)=>c+d[k]*m))<0)a=m;else b=m;
  }
  return centre.map((c,k)=>c+d[k]*(a+lift));
};

// Front surface point and outward normal of a form at the given height and side.
export function front(form,y,z){
  let a=0,b=16;
  for(let i=0;i<26;i++){
    const m=(a+b)/2;
    if(form([m,y,z])<0)a=m;else b=m;
  }
  const e=.02,f=form([a,y,z]);
  const n=[form([a+e,y,z])-f,form([a,y+e,z])-f,form([a,y,z+e])-f],l=hypot(...n);
  return {point:[a,y,z],normal:n.map(v=>v/l)};
}

export function statueMaterial(T,scene){
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true,roughness:.8});
  // Warm reflected light on the statue bands, without another point light.
  material.onBeforeCompile=shader=>{
    shader.uniforms.sunlight=scene.userData.lake.sunlight;
    shader.fragmentShader='uniform float sunlight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.21,.16,.12)*(1.-smoothstep(.34,.78,sunlight));');
  };
  return material;
}
