import {tunnelMouth} from './transit.js';
import {cream,steel,gold,white} from './palette.js';

const {sin,cos,PI}=Math;
export const roadStart=-40.5,railStart=-39;
const asphalt=0x55566a,stone=0xc6ac94;

// A flared two-lane throat at the west side of the loop. The north
// return also forms the edge of the footpath around the GO buffer.
export function tunnelJunction({T,scene,paths,cyl,reflection}){
  const {road,walk}=tunnelMouth();
  const positions=[],colors=[],rgb=new T.Color();
  function tri(a,b,c,color){
    rgb.setHex(color);
    for(const p of [a,b,c]){
      positions.push(...p);colors.push(rgb.r,rgb.g,rgb.b);
    }
  }
  function strip(a,b,c,d,color){
    tri(a,b,c,color);tri(a,c,d,color);
  }
  const at=([x,z],y=0)=>[x,y,z];
  function fill(loop,color){
    const outline=loop.map(([x,z])=>new T.Vector2(x,z));
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(outline,[])){
      tri(at(loop[a]),at(loop[b]),at(loop[c]),color);
      tri(at(loop[a],-.42),at(loop[c],-.42),at(loop[b],-.42),steel);
    }
  }
  function wall(a,b,depth=-.42){
    strip(at(a),at(b),at(b,depth),at(a,depth),stone);
  }
  const count=20;
  function shoulder(side,start,xEnd,zEnd){
    const [x0,z0]=start,curve=[];
    for(let i=0;i<=count;i++){
      const angle=i*PI/(2*count),u=sin(angle),v=cos(angle);
      // The southern mouth opens on the bend, with an angled tangent.
      const x=xEnd+(x0-xEnd)*v-(side>0?.71*u*(1-u):0);
      const z=z0+(zEnd-z0)*u;
      const point=(offset,y)=>[x+offset*v,y,z-side*offset*u];
      const curb=.25*Math.min(1,i/4),height=.46*Math.min(1,i/10);
      const p=[x,z];
      curve.push(p);
      if(i){
        const prev=curve[i-1];
        if(side>0)wall(prev,p,-.82);
        const a=(i-1)*PI/(2*count);
        const back=(offset,y)=>[prev[0]+offset*cos(a),y,prev[1]-side*offset*sin(a)];
        const w=.25*Math.min(1,(i-1)/4),h=.46*Math.min(1,(i-1)/10);
        strip(back(0,h),point(0,height),point(curb,height),back(w,h),cream);
        for(const k of [0,1])strip(back(k*w,0),point(k*curb,0),point(k*curb,height),back(k*w,h),0x987f71);
        const offset=side>0?.355:.44;
        if(i>3)strip(back(offset,.017),point(offset,.017),point(offset+.065,.017),back(offset+.065,.017),white);
        if(i===12){
          const [px,,pz]=point(.125,0);
          cyl(steel,px,.69,pz,.046,.55,.046);
          cyl(gold,px,1,pz,.082,.22,.082);
          cyl(steel,px,1.13,pz,.092,.045,.092);
          reflection(px,pz);
        }
      }
    }
    return curve;
  }
  const north=shoulder(-1,road[0],railStart,13.5);
  const south=shoulder(1,road.at(-1),roadStart,20.1);
  fill([...road,...south.slice(1),[roadStart,13.5],...north.slice(1).reverse()],asphalt);
  fill([...north,[railStart,walk[0][1]]],cream);
  wall([railStart,walk[0][1]],[railStart,13.5]);
  // Grade the station approach from the rising TTC deck to platform level.
  for(let i=1;i<walk.length;i++){
    const a=walk[i-1],b=walk[i];
    strip([railStart,.31,a[1]],at(a,a[2]),at(b,b[2]),[railStart,.31,b[1]],cream);
    if(i===1||i===walk.length-1){
      const p=i===1?a:b;
      strip([railStart,.31,p[1]],at(p,p[2]),at(p,-.42),[railStart,-.42,p[1]],stone);
    }
  }
  strip([-39.5,.02,16.66],[-38,.02,16.66],[-38,.02,16.76],[-39.5,.02,16.76],0xffbb43);
  // Stop line on the outbound lane. Keep the inbound turning path open.
  strip([-38.24,.019,16.94],[-38.08,.019,16.94],[-38.08,.019,19.59],[-38.24,.019,19.59],white);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.63}));
  mesh.name='Mimico junction';
  mesh.receiveShadow=true;
  scene.add(mesh);

  // Interpolate the same sampled edges, allowing for the inset TTC path.
  function edge(curve,x){
    const i=curve.findIndex(p=>p[0]<=x);
    if(i<=0)return curve[0][1];
    const a=curve[i-1],b=curve[i];
    return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
  }
  paths.push((x,z)=>{
    if(x<roadStart||x> -36.52||z<walk.at(-1)[1]||z>south[0][1])return null;
    if(z<walk[0][1]){
      if(x<railStart)return null;
      const i=walk.findIndex(p=>p[1]<=z),a=walk[i-1],b=walk[i];
      const y=a[2]+(b[2]-a[2])*(z-a[1])/(b[1]-a[1]);
      return .31+(y-.31)*Math.min(1,(x-railStart)/(a[0]-railStart));
    }
    if(x<railStart&&z<13.81)return null;
    if(z>19.64&&z>edge(south,x)-.41)return null;
    if(x>=railStart&&x<north[0][0]&&Math.abs(z-edge(north,x)-.14)<.22)return null;
    return 0;
  });
  return (x,z)=>x>=railStart&&x<north[0][0]&&z>=walk.at(-1)[1]&&z<edge(north,x)+.36;
}
