import {stage} from './flight.js';

const {abs,hypot,PI,sin,cos}=Math;
const bridge='长江大桥',airport='天河机场';
const scale=2;
const layout={
  [bridge]:[-5,17.8,-PI/2+.15], '黄鹤楼':[25,16,0], '螃蟹岬':[37,4,0], '东湖':[45,1,-PI/2],
  '长江二桥':[2,-18.2,PI/2], '江汉路':[-19,-20,PI/2], '武胜路':[-35,-20,0],
  '江汉一桥':[-33,0,PI], '龟山电视塔':[-25,16,PI], [airport]:[-47,-35,0]
};
const places=Object.fromEntries(Object.entries(layout).map(([name,[x,z,yaw]])=>[name,[x*scale,z*scale,yaw]]));
const stone=0xeee6d8,road=0x525971,steel=0x234560,red=0xb34224,lamp='!#ffdb84';
const gate=[-47,-38];

// X points across the Yangtze toward Wuchang. The Han enters from the west.
// Horizontal streets at z=16 and -20 connect through the three crossings.
export function createWuhan({T,studio,explorer,flightBeacon,lake,lighting,advanceSun,trackSun,shadowQuality}){
  const terrain=new T.Group();
  terrain.scale.setScalar(scale);
  const kit=stage(T,()=>studio(T,terrain),true);
  const {scene,group,box,cyl,cone,rock,tree,sign,rod,animate,dispose}=kit;
  const avatar=explorer(kit),{body}=avatar,p=body.position;
  scene.add(terrain,body);
  const pulse={value:0};
  const beacon=flightBeacon(kit,gate[0],.07,gate[1],'Tianhe',pulse);
  const walls=[];
  function block(x,z,w,d){walls.push([x,z,w/2+.23,d/2+.23])}
  // Keep the skyline seed independent of the retired static water glints.
  let seed=1645096348;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const banks=[],lanterns=[];
  scene.userData.lanterns=lanterns;
  function bank(x,z,w,d){
    banks.push(new T.Vector4(x,z,w/2,d/2).multiplyScalar(scale));
    box(0xae8774,x,-2.5,z,w,4.8,d);
    box(0xa5b664,x,-.12,z,w,.24,d);
  }
  bank(-36,-27,44,42);
  bank(-36,27,44,42);
  bank(31,0,34,96);
  bank(59,-27,22,42);
  bank(59,27,22,42);
  bank(66,0,8,12);
  const pavement=group(),spans=[];
  function street(x,z,w,d){
    box(0xd6cec0,x,.009,z,w,d>w?.019:.022,d,pavement);
    box(road,x,.025,z,d>w?3.5:w,d>w?.018:.022,d>w?d:3.5,pavement);
    for(let i=2;i<Math.max(w,d)-1;i+=3){
      const a=i-Math.max(w,d)/2;
      box(0xffefba,x+(w>d?a:0),.04,z+(d>w?a:0),w>d?1.16:.07,.008,d>w?1.16:.07,pavement);
    }
  }
  for(const z of [16,-20])street(-1,z,90,5.5);
  street(-35,0,5.5,42);street(37,0,5.5,80);
  street(-47,-29,5.5,18);street(-19,-27,5.5,38);
  street(25,0,5.5,80);
  street(37,4,21.8,5.5);
  cyl(road,-35,.04,16,5,.04,5);
  cyl(stone,-35,.11,16,2.1,.17,2.1);cyl(0x709238,-35,.22,16,2,.1,2);
  tree(-35,16,1.1,true,.27);block(-35,16,3.6,3.6);

  function span(cx,cz,length,kind){
    const g=group(cx,0,cz);
    if(kind==='han')g.rotation.y=PI/2;
    const side=length/2;
    spans.push(new T.Vector4(cx,cz,side,kind==='han'?1:0));
    box(stone,0,-.25,0,length,.45,5.6,g);
    for(let x=-side;x<=side;x+=4){
      box(stone,x,-2.4,0,.62,4,5.1,g);
      for(const s of [-1,1]){
        const z=s*2.65;
        cyl(steel,x,1.12,z,.048,2.2,.048,g);
        rock(lamp,x,2.26,z,.135,.16,.135,g);
        const [lx,lz]=kind==='han'?[cx+z,cz-x]:[cx+x,cz+z];
        lanterns.push(lx*scale,2.26*scale,lz*scale);
        if(x===side)continue;
        if(kind==='first'){
          for(let j=0;j<4;j++)
            rod(steel,[x+j,j%2?-1.86:-.45,z],[x+j+1,j%2?-.45:-1.86,z],.085,g);
        }
        if(kind==='han'){
          for(let j=0;j<4;j++)rod(steel,[x+j,-1.3+.8*sin(j*PI/4),z],[x+j+1,-1.3+.8*sin((j+1)*PI/4),z],.1,g);
        }
      }
    }
    for(const s of [-1,1]){
      const z=s*2.67;
      for(const y of [.25,.57])box(stone,0,y,z,length,.068,.09,g);
      for(let x=-side;x<=side;x++)box(stone,x,.3,z,.085,.6,.1,g);
      if(kind==='first'){
        box(steel,0,-1.91,z,length,.18,.23,g);
        for(const x of [-side,side]){
          box(stone,x,1.95,z,1.32,4,1.15,g);
          box(red,x,4.25,z,1,.74,1,g);
          box(lamp,x,4.25,z,1.03,.43,1.03,g);
          cone(0x227260,x,4.95,z,1.31,.89,1.31,g);
          block(x,cz+z,1.32,1.15);
        }
      }
      if(kind==='second'){
        for(const x of [-6,6]){
          box(stone,x,4.5,z,.36,9,.42,g);
          for(let i=-4;i<=4;i++)if(i)rod(stone,[x,8.9-abs(i)*.55,z],[x+i*1.44,.31,z],.025,g);
        }
      }
    }
    if(kind==='first'){
      box(steel,0,-2,0,length,.17,5.4,g);
      for(let i=-13;i<14;i+=3){
        box(0x175646,i,-1.22,0,2.94,1.12,1.83,g);
        box(lamp,i,-1.17,0,2.8,.37,1.85,g);
      }
    }
  }
  span(0,16,28,'first');span(0,-20,28,'second');span(-35,0,12,'han');

  // Public silhouettes and a few scale cues. Keep the through streets clear.
  function hill(x,z){
    rock(0x5b883c,x,-.15,z,7,3.2,5.3);
    block(x,z,12,9);
    for(let i=0;i<17;i++)tree(x+5.2*cos(i*2.4),z+3.6*sin(i*2.4),.62+rand()*.33,i%3===0,1.1);
  }
  hill(24,8);
  for(let i=0;i<5;i++){
    const y=3+i*1.53,w=4.6-i*.42;
    box(red,24,y,8,w,1.42,w);
    box(lamp,24,y+.1,8,w+.05,.59,w+.05);
    for(const s of [-1,1])for(let k=-2;k<=2;k++){
      box(red,24+k*w*.24,y,8+s*w*.51,.12,1.4,.13);
      box(red,24+s*w*.51,y,8+k*w*.24,.13,1.4,.12);
    }
    for(let j=0;j<4;j++){
      const d=w+1.52-j*.46;
      box(j?0xd3571c:0xffb129,24,y+.75+j*.17,8,d,.19,d);
    }
    for(const a of [-1,1])for(const b of [-1,1])
      rod(0xffb129,[24+a*w/2,y+.78,8+b*w/2],[24+a*(w/2+1),y+1.1,8+b*(w/2+1)],.115);
  }
  cone(0xf49d24,24,10.8,8,2,1.78,2);cyl(lamp,24,12,8,.09,1.4,.09);
  hill(-25,24);
  cyl(stone,-25,3,24,2,1,2);
  cyl(0xffedd9,-25,8,24,.56,10,.56);
  for(let i=0;i<6;i++)cyl(i%2?0x27395e:stone,-25,13+i*.32,24,1.35,.34,1.35);
  cyl(steel,-25,16,24,.23,3,.23);
  for(let i=0;i<7;i++)cyl(i%2?red:stone,-25,17.55+i*.47,24,.083,.47,.083);

  // Gate faces the street. Both airports share the same animated column.
  block(-47,-42,17,5);
  box(0x357592,-47,1.55,-42,17,3.1,5);
  for(let i=-8;i<=8;i++)box(stone,-47+i,1.58,-39.45,.095,3.16,.15);
  for(let i=-2;i<=2;i++)cyl(stone,-47+i*3.6,3.25,-42,1.95,6,.58).rotation.x=PI/2;
  box(0x283d5c,-47,2.88,-39.07,6,1,.28);
  sign('武汉天河机场   WUH',-47,2.9,-38.91,5.35);
  cyl(stone,-56,3.4,-42,.61,6.8,.61);
  cyl(steel,-56,6.8,-42,1.37,1.25,1.37);
  cyl(stone,-56,7.52,-42,1.45,.26,1.45);
  // Airside strip behind the same terminal visitors reach from the city.
  const runway={origin:[-47*scale,.068*scale,-51*scale],yaw:PI/2,boardingYaw:PI/2};
  bank(-47,-52,40,8);
  box(road,-47,.03,-51,36,.06,5);
  for(let i=-8;i<=8;i++){
    box(stone,-47+i*2,.063,-51,1.12,.006,.095);
    for(const side of [-1,1])cyl(lamp,-47+i*2,.09,-51+side*2.35,.068,.07,.068);
  }
  for(const side of [-1,1]){
    box(stone,-47,.064,-51+side*2.14,35,.008,.06);
    for(let i=-3;i<=3;i++)box(stone,-47+side*15,.065,-51+i*.48,1.8,.01,.29);
  }
  for(let i=-8;i<=8;i++)box(stone,-47+i,1.58,-44.55,.095,3.16,.15);
  sign('武汉天河机场   WUH',-47,2.23,-44.7,5.4).rotation.y=PI;
  const paints=[0xeee4d8,0xc89780,0xdddace,0xad6650,0xd8c2a6];
  function building(x,z,h,w=4){
    block(x,z,w,4);
    box(paints[Math.floor(rand()*paints.length)],x,h/2,z,w,h,4);
    box(0x4b5167,x,h+.1,z,w+.25,.22,4.22);
    for(let i=.72;i<h-.1;i+=1.1){
      const c=rand()<.24?lamp:0x416481;
      for(const s of [-1,1]){
        box(c,x,i,z+s*2.01,w*.79,.47,.045);
        box(c,x+s*w*.5,i,z,.046,.47,2.91);
      }
    }
  }
  for(const x of [-53,-41,-29,-23.8,18,31,43])for(let z=-38;z<46;z+=6){
    if(abs(z+20)<5||abs(z-16)<5||x<0&&abs(z)<9||x<-39&&z<-34||
       x>0&&abs(z-4)<5||x<0&&x>-31&&z>0||x>0&&x<32&&z<15&&z>0)continue;
    building(x,z,2.8+rand()**2*9);
  }
  for(const x of [-15.6,15.6,46])for(let z=-44;z<=44;z+=3.5){
    if(abs(z+20)<3||abs(z-16)<3||x<0&&abs(z)<7||x>40&&abs(z-4)<3)continue;
    tree(x,z,.64+.28*rand(),rand()<.26);
  }
  const ferry=group();
  box(0x1a3859,0,.27,0,1.65,.56,4.5,ferry);
  box(stone,0,.84,0,1.49,.71,3.96,ferry);
  box(lamp,0,.86,0,1.52,.39,3.68,ferry);
  box(red,0,1.24,0,1.69,.12,4.13,ferry);
  kit.finish();
  for(const moving of [body,ferry,beacon])moving.traverse(o=>o.castShadow=false);
  const water=lake(T,scene,{height:-4*scale,banks});
  // The thin road layers receive shadows, but shouldn't shadow one another.
  // Evaluate the nearest pair of bridge lamps instead of adding point lights.
  for(const mesh of pavement.children){
    mesh.castShadow=false;
    mesh.material=mesh.material.clone();
    mesh.material.defines.SPAN_COUNT=spans.length;
    mesh.material.onBeforeCompile=shader=>{
      shader.uniforms.sunlight=water.sunlight;
      shader.uniforms.spans={value:spans};
      shader.vertexShader='varying vec2 pavementXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        pavementXZ=(instanceMatrix*vec4(transformed,1.)).xz;
      `);
      shader.fragmentShader='varying vec2 pavementXZ; uniform float sunlight; uniform vec4 spans[SPAN_COUNT];\n'+
        shader.fragmentShader.replace('#include <emissivemap_fragment>',`
          float falloff=0.;
          for(int i=0;i<SPAN_COUNT;i++){
            vec4 span=spans[i];
            vec2 p=pavementXZ-span.xy;
            if(span.w>0.)p=p.yx;
            float along=clamp(floor((p.x+span.z+2.)/4.)*4.-span.z,-span.z,span.z);
            vec2 delta=vec2(p.x-along,abs(p.y)-2.65);
            falloff=max(falloff,exp(-1.65*dot(delta,delta)));
          }
          totalEmissiveRadiance+=vec3(1.,.37,.065)*falloff*(.06+.95*(1.-sunlight));
        `);
    };
  }
  scene.add(kit.sun.target);
  const atmosphere=lighting(T,scene,kit.sun,kit.sky,water,advanceSun);
  const updateSun=trackSun(T,kit.sun);
  let quality,elapsed=0,transitioning=false;
  function syncShadows(level,position){
    const changed=quality!==level;
    if(changed){
      quality=level;
      shadowQuality(kit.sun,level);
    }
    return (updateSun(water.solar.value,elapsed,transitioning,position)||changed)&&level>0;
  }

  function clear(x,z){
    x/=scale;z/=scale;
    if(abs(x)>57.6||abs(z)>47.6)return false;
    if(abs(x)<14.24&&Math.min(abs(z-16),abs(z+20))>2.36)return false;
    if(x<0&&abs(z)<6.24&&abs(x+35)>2.36)return false;
    if(x>47.7&&abs(z)<6.25)return false;
    return !walls.some(([u,v,w,d])=>abs(x-u)<w&&abs(z-v)<d);
  }
  let location=bridge;
  function spawn(name){
    if(!Object.hasOwn(places,name))name=bridge;
    location=name;
    const [x,z,yaw]=places[name];
    avatar.reset();
    p.set(x,.05*scale,z);
    body.rotation.y=yaw+PI;
    return yaw;
  }
  function move(dx,dz,h,dt,reduced){
    const x=p.x,z=p.z;
    if(clear(x+dx,z))p.x+=dx;
    if(clear(p.x,z+dz))p.z+=dz;
    p.y=.05*scale+h;
    const dist=hypot(p.x-x,p.z-z);
    if(dist>.0001)body.rotation.y=Math.atan2(p.x-x,p.z-z);
    avatar.pose(dist,false,h,reduced,null,dt);
    let best=Infinity;
    for(const name in places){
      const [a,b]=places[name],d=hypot(p.x-a,p.z-b);
      if(d<best){best=d;location=name}
    }
  }
  const point=new T.Vector3(),target=new T.Vector3();
  function frame(camera,focus,walk){
    // The shared sky follows the camera in its vertex shader.
    if(walk){
      const n=Math.ceil(camera.position.distanceTo(focus)/.12);
      for(let i=1;i<=n;i++){
        point.lerpVectors(focus,camera.position,i/n).divideScalar(scale);
        if(point.y<.19||kit.cameraBlocked(point.x,point.y,point.z)){
          camera.position.lerp(focus,1-(i-1)/n);
          break;
        }
      }
      body.visible=camera.position.distanceTo(focus)>.7;
    }
    kit.sightline(point.copy(camera.position).divideScalar(scale),target.copy(focus).divideScalar(scale),walk?.29/scale:0);
  }
  function update(dt,walk,time,reduced){
    body.visible=beacon.visible=walk;
    pulse.value+=reduced?0:dt;
    for(const fn of animate)fn(pulse.value);
    ferry.position.set(6,-3.99,6+6*sin(pulse.value*.19));
    elapsed+=dt;
    water.clock.value+=dt*(reduced?.4:1);
    transitioning=atmosphere(time,dt,reduced);
    scene.background.copy(scene.fog.color);
    scene.fog.near=(walk?45:225)*scale;
    scene.fog.far=(walk?122:440)*scale;
  }
  return {scene,water,syncShadows,scale,body,beacon,runway,places,bridge,spawn,update,move,frame,dispose,clear,
    get location(){return location},
    atGate:()=>hypot(p.x/scale-gate[0],p.z/scale-gate[1])<1.22,
    guide:()=>location===airport?'':'Wuhan · T to travel'};
}
