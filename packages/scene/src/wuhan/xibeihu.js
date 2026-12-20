import {willow} from './riverfront.js';
import {islands,point} from './layout.js';
import {sea,lakeLevels} from './ring.js';
import {neighbour} from './liuduqiao.js';
import {label} from './shop-sign.js';

const {PI,sin,cos,hypot}=Math;
const [cx]=point([757,220]),cz=-60.83;
const iron=0x245152,brass=0xc1975a,stone=0xd8c5a5,light='!#fff1bd';
const spine=[[cx,-57.94],[cx,-55.86],[cx,-52.18]];
const west=[[cx,cz],...spine,[3.98,-51.25],[-1.74,-49.54],[-8.72,-50.11],
  [-12.67,-52.24],[-14.04,-55.39],[-10.22,-59.31],[-3.05,-61.15],[2.98,-59.88],[cx,cz]];
const east=[[cx,cz],[13.96,-61.31],[21.1,-60.65],[27.14,-58.31],[28.32,-54.18],
  [25.06,-50.72],[16.39,-49.27],[11.21,-51.47],spine[2],spine[1],spine[0],[cx,cz]];

// A flush plaza. Both rings use one parametric mesh, with no particle pool.
// Each vertex stores flight fraction, section angle and nozzle index.
function jets(kit,root,sunlight){
  const {T,box,cyl}=kit;
  const g=kit.group(cx,.12,cz,root);
  cyl(stone,0,-.054,0,3.31,.081,3.31,g);
  const vertices=[],flight=[],indices=[];
  for(let j=0;j<18;j++){
    const outer=j<12,r=outer?2.377:.842,a=j*PI/(outer?6:3);
    const x=r*cos(a),z=r*sin(a);
    cyl(iron,x,.007,z,.157,.026,.157,g);
    cyl(outer?'!#75eaff':'!#d7afff',x,.023,z,.111,.012,.111,g);
    const base=vertices.length/3;
    for(let i=0;i<=28;i++)for(let k=0;k<6;k++){
      // Keep the full-height envelope in object space for spatial queries.
      const t=i/28,radial=r-t*(outer?1.985:.53),angle=k*PI/3;
      flight.push(t,angle,j);
      vertices.push(radial*cos(a)-.072*sin(a)*cos(angle),.03+4*(outer?1.66:3.23)*t*(1-t)+.072*sin(angle),radial*sin(a)+.072*cos(a)*cos(angle));
      if(i===28)continue;
      const u=base+i*6+k,v=base+i*6+(k+1)%6;
      indices.push(u,v,u+6,u+6,v,v+6);
    }
  }
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    for(const r of [1.51,3.031])
      box(r<2?brass:iron,r*sin(a),.002,r*cos(a),r*.184,.014,.043,g).rotation.y=a;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('flight',new T.Float32BufferAttribute(flight,3));
  geo.setIndex(indices);
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,1.75,0),3.73);
  const time={value:0};
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:{time,sunlight},side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec3 flight;
      uniform float time;
      varying float t,phase,facet,inside;
      void main(){
        t=flight.x;
        float k=flight.y,j=flight.z;
        inside=step(11.5,j);
        float a=j*mix(.52359878,1.04719755,inside);
        phase=time*1.86-a*2.;
        float wave=.5+.5*sin(phase);
        float h=mix(.52+1.14*wave,1.81+1.42*wave,inside);
        float reach=mix(1.985,.53,inside);
        float radius=mix(2.377,.842,inside)-t*reach;
        vec3 radial=vec3(cos(a),0.,sin(a)),across=vec3(-sin(a),0.,cos(a));
        vec3 up=vec3(0.,1.,0.);
        vec3 normal=normalize(radial*(4.*h*(1.-2.*t))+up*reach);
        vec3 p=radius*radial+up*(.03+4.*h*t*(1.-t));
        float thickness=(.054+.018*inside)*(1.-.41*t);
        p+=thickness*(across*cos(k)+normal*sin(k));
        facet=.5+.5*cos(k+1.16);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float sunlight;
      varying float t,phase,facet,inside;
      void main(){
        float crest=smoothstep(.63,1.,sin(51.*t-7.*phase));
        vec3 night=mix(vec3(.033,.51,1.),vec3(.56,.124,1.),inside);
        vec3 water=mix(night,vec3(.15,.655,.97),smoothstep(.26,.91,sunlight));
        vec3 tint=mix(water,vec3(.97,1.,1.),.42*facet+.3*crest);
        gl_FragColor=vec4(tint,.66+.18*facet+.13*crest);
        #include <colorspace_fragment>
      }`
  }));
  mesh.forceSinglePass=true;
  mesh.name='Xibeihu ground jets';
  g.add(mesh);
  // One light wash on the wet stone instead of a light per nozzle.
  const wash=new T.Mesh(new T.CircleGeometry(3.06,40).rotateX(-PI/2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time,sunlight},
    vertexShader:`
      varying vec2 q;
      void main(){
        q=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 q;
      uniform float time,sunlight;
      void main(){
        float angle=atan(q.y,q.x+.00001);
        float phase=time*1.86-2.*angle;
        float radius=length(q);
        float outer=exp(-5.*pow(abs(radius-2.377),2.))*(.61+.39*cos(12.*angle));
        float inner=exp(-3.*pow(abs(radius-.842),2.))*(.65+.35*cos(6.*angle));
        vec3 color=outer*vec3(.02,.52,1.)+inner*vec3(.57,.12,1.);
        gl_FragColor=vec4(color,(.41+.19*sin(phase))*(1.-sunlight));
        #include <colorspace_fragment>
      }`
  }));
  wash.position.y=.014;
  g.add(wash);
  return {mesh,wash,time};
}

const rails=islands[0].holes.flatMap(loop=>loop.map(([x,z],i)=>{
  const [a,b]=loop[(i+1)%loop.length],dx=a-x,dz=b-z;
  return {x,z,dx,dz,inv:1/(dx*dx+dz*dz)};
}));
function clear(x,z){
  if(x< -13.1||x>27.4||z< -60.5||z> -50)return true;
  for(const r of rails){
    const u=x-r.x,v=z-r.z,t=Math.max(0,Math.min(1,(u*r.dx+v*r.dz)*r.inv));
    if((u-r.dx*t)**2+(v-r.dz*t)**2<.31**2)return false;
  }
  return true;
}

function paths(kit,root){
  const {box,cyl,rod,rock,ball}=kit;
  for(const [i,path] of [west,east,[[cx,-52.18],[cx,-47.85]]].entries()){
    const n=i===1?path.length-3:path.length;
    for(let j=1;j<n;j++){
      const [x,z]=path[j-1],[u,v]=path[j],dx=u-x,dz=v-z;
      const d=hypot(dx,dz),a=-Math.atan2(dz,dx);
      const y=.065+j*.00035+i*.005;
      box(0xe3c9a2,(x+u)/2,y,(z+v)/2,d,.03,1.61,root).rotation.y=a;
      cyl(0xe3c9a2,x,.055,z,.81,.037,.81,root);
      for(const s of [-1,1])box(0xbd875e,(x+u)/2+s*.699*dz/d,.094,(z+v)/2-s*.699*dx/d,d,.012,.062,root).rotation.y=a;
    }
  }
  for(const lake of islands[0].holes){
    for(const [i,[x,z]] of lake.entries()){
      const [u,v]=lake[(i+1)%lake.length],dx=u-x,dz=v-z,d=hypot(dx,dz);
      const count=Math.ceil(d/1.51),yaw=-Math.atan2(dz,dx);
      // Stone courses soften the drop from the street datum to the lake.
      for(let k=0;k<4;k++){
        const shift=.17+k*.123;
        box(k%2?0xb69b7c:0xc7b295,(x+u)/2-dz/d*shift,-.43-k*.746,(z+v)/2+dx/d*shift,d+.211,.762,.335,root).rotation.y=yaw;
      }
      for(let k=0;k<count;k++){
        const a=x+dx*k/count,b=z+dz*k/count;
        const tx=dx/d,tz=dz/d;
        for(let j=0;j<3;j++){
          const t=(j+.5)/3,shift=.61+.19*sin(17*a+3*j);
          const px=a+t*dx/count-tz*shift,pz=b+t*dz/count+tx*shift;
          const h=.7+.343*sin(px*17);
          rock(j%2?0x579044:0x73a14a,px,-.82,pz,.443,h,.421,root);
          rock(k%2?0x828274:0x8c9080,px-.32*tz,-2.523,pz+.32*tx,.57,.549,.51,root);
          if((i+k+j)%4===1){
            const u=px-1.12*tz,v=pz+1.12*tx;
            cyl(0x65a044,u,sea+lakeLevels[0]+.064,v,.213,.028,.186,root);
            ball(0xffadc7,u,sea+lakeLevels[0]+.13,v,.076,.094,.081,root);
          }
        }
        cyl(iron,a,.393,b,.043,.773,.043,root);
        cyl(brass,a,.802,b,.066,.094,.066,root);
        rod(iron,[a,.747,b],[a+dx/count,.747,b+dz/count],.038,root);
        rod(iron,[a,.397,b],[a+dx/count,.397,b+dz/count],.021,root);
      }
    }
  }
}

function boat(kit,root,x,z,yaw,tint){
  const {box,group,ball,rod}=kit;
  const p=group(x,sea+lakeLevels[0],z,root);
  p.rotation.y=yaw;
  for(const s of [-1,1]){
    ball(tint,s*.436,.077,0,.231,.235,1.226,p);
    rod(iron,[s*.532,.133,-.514],[s*.532,1.365,-.514],.029,p);
    rod(iron,[s*.532,.133,.54],[s*.532,1.365,.54],.029,p);
    neighbour(kit,group(0,-.096,0,p),s*.254,-.078,0,s>0?0xe6ad41:0x7479aa,true);
  }
  box(0xffe5ac,0,.105,0,1.048,.164,1.734,p);
  box(tint,0,.353,-.15,1.039,.162,.457,p);
  for(let i=-3;i<=3;i++)box(i%2?tint:0xfff4de,i*.186,1.447-.014*i*i,0,.188,.087,1.424,p).rotation.z=-i*.14;
  return p;
}

export function xibeihu(kit,walls,sunlight){
  const {tree,box,ball,cyl,rock,group}=kit;
  const root=group(),spray=jets(kit,root,sunlight);
  paths(kit,root);
  const boats=[boat(kit,root,-6.72,-55.31,.89,0xeb5039),boat(kit,root,21.67,-55.74,-1.624,0x278bb8)];
  const solid=(x,z,w,d,h)=>walls.push([x,z,w/2,d/2,h]);
  const green=[0x377948,0x69a043,0x9dc546];
  for(const [i,[x,z]] of [[-12.62,-60.88],[-8.62,-61.793],[-6.486,-62.263],[-.773,-62.602],[2.361,-62.501],
    [13.185,-63.332],[16.88,-63.084],[21.393,-63.291],[23.327,-62.98],[25.914,-61.42],
    [-15.119,-58.291],[-14.148,-51.639],[-10.423,-49.241],[.836,-49.226],[13.716,-49.246],[26.945,-49.61]].entries()){
    const size=z> -50?.755:1.186+.199*cos(i);
    if([1,5,9,12,15].includes(i))willow(kit,group(x,.028,z,root));
    else tree(x,z,size,false,.035,false,i%4===1?null:green);
    solid(x,z,.24,.24,2.431);
    for(let j=-2;j<=2;j++){
      rock(0x569343,x+j*.243,.188,z,.263,.217,.264,root);
      ball(i%2?0xff8787:0xffc443,x+j*.243,.373,z+.129,.077,.087,.085,root);
    }
  }
  for(const [x,z,yaw] of [[-10.71,-61.084,-.315],[-2.7,-62.61,.064],[15.01,-62.938,.145],[22.61,-61.755,-.216]]){
    const b=group(x,.082,z,root);
    b.rotation.y=yaw;
    for(const s of [-1,1])box(iron,s*.697,.187,0,.099,.373,.477,b);
    for(let j=0;j<3;j++)box(0xb86536,0,.44,j*.166-.174,1.85,.086,.142,b);
    for(const h of [.69,.877])box(0xce8146,0,h,-.268,1.866,.145,.065,b);
    solid(x,z,1.86,.614,1.03);
    if(x<0)neighbour(kit,b,.357,0,0,0x905093,true,true);
  }
  for(const [x,z] of [[-12.44,-58.982],[-5.995,-61.979],[3.921,-61.875],[11.925,-62.186],[18.693,-62.347],[26.811,-60.284],[5.378,-50.185],[10.354,-49.964]]){
    cyl(iron,x,1.281,z,.061,2.56,.061,root);
    cyl(brass,x,.185,z,.128,.373,.128,root);
    ball(light,x,2.626,z,.176,.202,.176,root);
    solid(x,z,.12,.12,2.721);
  }
  box(0xa48362,5.461,.446,-49.339,2.653,.822,.464,root);
  label(kit,root,'西北湖公园',5.461,.471,-49.088,2.448,'#21493f','#fff3cc',132);
  solid(5.461,-49.339,2.653,.464,.883);
  return {west,east,spray,boats,clear,
    detail(camera,t){
      const near=hypot(camera.x-cx,camera.z-cz,camera.y)<53;
      spray.mesh.visible=near;
      spray.wash.visible=near&&sunlight.value<.87;
      if(!near)return;
      spray.time.value=t;
      boats.forEach((boat,i)=>{
        boat.position.y=sea+lakeLevels[0]+.027*sin(t*1.98+i);
        boat.rotation.z=.028*sin(t*1.412+i);
        boat.position.x=(i?21.67:-6.72)+1.15*sin(.278*t+i);
      });
    }
  };
}
