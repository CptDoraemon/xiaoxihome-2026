import {towerExterior} from './tower-exterior.js';
const x0=16,z0=-16;
const {PI,abs,sin,cos,hypot}=Math;
const floors={lobby:0,pod:22.15,patio:24.84,sky:31.55};
const radius={lobby:4.8,pod:3.24,patio:2.83,sky:1.6};
const lift=[0,1.37],lowerLadder=[0,-.86],upperLadder=[0,.72];
// Keep the climber on the outer side of the rungs, inside both slab cutouts.
const reach=.34,spacing=.2;
const lowerClimb=lowerLadder[1]-reach,upperClimb=upperLadder[1]+reach;
const lowerHole=[0,-1.21,.46,.46],upperHole=[0,1.04,.46,.43];
const labels={lobby:'CN Tower lobby',pod:'Centre Pod',patio:'CN Tower patio',sky:'SkyPod'};
const stops={
  lobby:[-1.43,2.38,-.47],pod:[1.9,1.14,-2.36],patio:[-1.82,.92,2.46],sky:[-.85,.85,3*PI/4]
};
export const towerTravel=Object.values(labels);

const hatch=(x,z,[a,b],w,d)=>abs(x-a)<w&&abs(z-b)<d;

export function cnTower({T,group,box,cyl,ball,rod,sign,part,water,animate,barriers}){
  const tower=group(x0,0,z0);
  tower.name='CN Tower connected decks';
  const shell=0xf0d9be,trim=0xa88165,steel=0x39464d,gold=0xc28c42;
  const warm='!#ffce83',red=0xd22439,stone=0xddb8a1;
  const cabin=group(0,0,0,tower);
  const B=(c,x,y,z,w,h,d,g=tower)=>box(c,x,y,z,w,h,d,g);
  // The shared drum has independent X/Z radii. Batch the circular frusta
  // separately so the shaft, antenna and crown taper along their height.
  const positions=[],normals=[],colors=[];
  function C(c,x,y,z,r,h,top=r,g=tower){
    if(r===top)return cyl(c,x,y,z,r,h,r,g);
    const geometry=new T.CylinderGeometry(top,r,h,24).translate(x,y,z);
    const {position,normal}=geometry.attributes,tint=new T.Color(c);
    for(const i of geometry.index.array){
      positions.push(position.getX(i),position.getY(i),position.getZ(i));
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      colors.push(tint.r,tint.g,tint.b);
    }
    geometry.dispose();
  }
  const rail=(c,a,b,r,g=tower)=>rod(c,a,b,r,g);
  const glass=new T.MeshStandardMaterial({color:0x7aafca,emissive:0xffa655,roughness:.23,
    transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
  glass.forceSinglePass=true;
  // Warm light on street-facing glazing only. Keep the view out from
  // the cabin and lobby at the original transparency.
  glass.onBeforeCompile=shader=>{
    shader.uniforms.sunlight=water.sunlight;
    shader.vertexShader='varying float facade;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\nfacade=instanceMatrix[3].y<2.0 ? length(instanceMatrix[3].xz) : 0.;');
    shader.fragmentShader='uniform float sunlight; varying float facade;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        if(gl_FrontFacing && facade>0.){
          float power=facade<1.? .85 : .16+.58*(1.-smoothstep(.48,1.,sunlight));
          outgoingLight=mix(outgoingLight,vec3(1.5,.52,.075),power);
          diffuseColor.a+=power*.74;
        }
        #include <opaque_fragment>`);
  };
  animate.push(()=>{glass.emissiveIntensity=.01+.88*(1-water.sunlight.value)});
  const panes=new Map();
  function curtain(radius,y,height,count,{parent=tower,x=0,z=0,opening=0,posts=steel,angle=0}={}){
    const list=panes.get(parent)||[];
    panes.set(parent,list);
    for(let i=0;i<count;i++){
      const a=(i+.5)*2*PI/count+angle;
      if(abs(sin(a))<opening&&cos(a)>0)continue;
      list.push([x+radius*sin(a),y+height/2,z+radius*cos(a),2*radius*sin(PI/count)-.02,height,a]);
      B(posts,x+radius*sin(a-PI/count),y+height/2,z+radius*cos(a-PI/count),.048,height,.061,parent).rotation.y=a;
    }
  }
  function ring(color,r,y,parent=tower){
    part('ring',color,0,y,0,r,r,.038,parent).rotation.x=-PI/2;
  }
  function slab(r,y,depth,color,holes=[],base=r){
    const shape=new T.Shape();
    shape.absarc(0,0,base,0,2*PI);
    for(const [x,z,w,d] of holes){
      const p=new T.Path();
      p.moveTo(x-w,-z-d);p.lineTo(x+w,-z-d);p.lineTo(x+w,-z+d);
      p.lineTo(x-w,-z+d);p.closePath();
      shape.holes.push(p);
    }
    const geometry=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:32});
    if(base!==r){
      // Extrude from the narrower face, then flare the upper rim. Build
      // each cap at its final radius so triangles never fold over the hatch.
      const top=new T.Shape();
      top.absarc(0,0,r,0,2*PI);
      top.holes=shape.holes;
      const cap=new T.ExtrudeGeometry(top,{depth,bevelEnabled:false,curveSegments:32});
      const p=geometry.attributes.position;
      const end=geometry.groups[0].count;
      for(let i=end/2;i<end;i++)p.copyAt(i,cap.attributes.position,i);
      cap.dispose();
      for(let i=end;i<p.count;i++){
        const x=p.getX(i),z=p.getY(i);
        if(p.getZ(i)>0&&hypot(x,z)>base-.001)p.setXY(i,x*r/base,z*r/base);
      }
      geometry.computeVertexNormals();
    }
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.55}));
    mesh.rotation.x=-PI/2;
    mesh.position.y=y-depth;
    mesh.receiveShadow=mesh.castShadow=true;
    tower.add(mesh);
  }
  towerExterior(T,tower,water);
  // Start inside the lobby ceiling slab and keep the top at 22.
  C(shell,0,12.42,0,.65,19.16,.58);
  for(const x of [-.65,.65])rail(steel,[x,0,1.39],[x,floors.pod+2.18,1.39],.031);
  for(let y=3.5;y<21;y+=1.55)B(steel,0,y,.69,1.38,.045,.04);
  curtain(.655,3.32,18.21,10,{z:1.37,opening:.38,posts:0x225371});

  const liftHole=[...lift,.69,.69];
  slab(4.85,.065,.19,stone);
  slab(4.91,2.94,.24,shell,[liftHole]);
  slab(4.58,3.32,.38,shell,[liftHole]);
  curtain(radius.lobby,.09,2.61,48,{opening:.21,posts:0x764729});
  // Recessed brass spandrels and paired piers frame the entrance.
  for(let i=1;i<23;i++){
    const a=(i+.5)*PI/12;
    B(gold,4.79*sin(a),2.37,4.79*cos(a),1.25,.065,.07).rotation.y=a;
  }
  for(const side of [-1,1]){
    for(const k of [3,6,9,12,15,18,21]){
      const a=side*k*PI/24;
      B(shell,4.82*sin(a),1.37,4.82*cos(a),.18,2.59,.19).rotation.y=a;
      B(warm,4.924*sin(a),1.86,4.924*cos(a),.065,.66,.03).rotation.y=a;
    }
  }
  ring(trim,4.8,.11);
  ring(warm,4.42,2.66);
  for(const x of [-1.22,1.22]){
    B(steel,x,1.38,4.64,.11,2.67,.16);
    B(gold,x,1.12,4.75,.055,.52,.065);
  }
  B(steel,0,2.35,4.64,2.44,.1,.16);
  B(0xf4d5a1,0,2.54,4.64,2.4,.28,.09);
  for(let i=0;i<24;i++){
    const a=(i+.5)*PI/12;
    C(warm,5.1*sin(a),2.614,5.1*cos(a),.084,.037);
  }
  ring(0xa88573,1.49,.077);
  ring(0xbc9983,2.03,.077);
  for(let i=0;i<12;i++){
    const a=2*PI*i/12;
    C(warm,3.82*sin(a),2.69,3.82*cos(a),.085,.025);
  }
  for(let i=0;i<7;i++){
    const z=-.78+i*.235,x=2.6+.12*cos(i*.5);
    B(0xc68d58,x,.43,z,.72,.86,.247).rotation.y=(i-3)*.07;
    B(shell,x,.897,z,.83,.095,.252).rotation.y=(i-3)*.07;
    B(warm,x-.368,.117,z,.014,.038,.232).rotation.y=(i-3)*.07;
  }
  B(steel,2.67,1.12,.06,.08,.39,.51);
  const planters=[[2.62,-1.68],[-2.41,-1.83],[-2.59,1.6]];
  for(const [x,z] of planters){
    C(shell,x,.14,z,.23,.28,.33);
    C(0x6e5140,x,.29,z,.27,.033);
    for(let i=0;i<7;i++){
      const a=i*2.4;
      ball(i%2?0xdf739c:0xffb7d3,x+.22*sin(a),.4+.065*(i%3),z+.22*cos(a),.12,.11,.12,tower);
    }
  }
  sign('TICKETS',2.99,1.85,-.23,1.5,tower).rotation.y=-PI/2;

  C(gold,0,-.057,0,.61,.114,.61,cabin);
  C(gold,0,2.13,0,.63,.154,.63,cabin);
  for(const y of [.04,2.035])C(warm,0,y,0,.625,.069,.625,cabin);
  curtain(.585,.06,2.0,10,{parent:cabin,opening:.64,posts:gold});
  ring(warm,.49,2.04,cabin);
  ring(warm,.55,.035,cabin);
  for(const x of [-.48,.48]) B(gold,x,1.04,.42,.055,2.08,.072,cabin);

  // The single-sided front panel closes in transit and leaves the view out clear.
  const doors=new T.Mesh(new T.PlaneGeometry(.89,1.98),new T.MeshBasicMaterial({color:0xffbc51}));
  doors.position.set(0,1.04,.43);
  cabin.add(doors);
  for(const y of [-.77,.77])B(gold,0,y,.016,.89,.07,.032,doors);
  animate.push(()=>{doors.visible=cabin.position.y>.1&&cabin.position.y<floors.pod-.1});

  slab(2.42,21.87,.34,shell,[liftHole]);
  slab(3.29,floors.pod,.28,shell,[liftHole],2.42);
  slab(3.23,24.57,.22,shell,[lowerHole]);
  slab(2.86,floors.patio,.27,stone,[lowerHole]);
  curtain(3.2,floors.pod+.11,2.14,40,{angle:PI/40});
  ring(red,3.22,24.34);
  ring(trim,3.22,22.24);
  curtain(2.8,floors.patio+.09,.75,36,{posts:trim});
  ring(gold,2.8,floors.patio+.86);
  ring(0xae8a71,1.85,floors.patio+.01);
  C(shell,0,27.98,0,.67,6.32,.48);
  // Keep the existing hatch clear at all four corners. Step off sideways.
  slab(1.61,floors.sky,.16,stone,[upperHole]);
  curtain(radius.sky,floors.sky+.08,1.57,20);
  ring(trim,1.6,floors.sky+.11);
  ring(red,1.59,33.17);
  C(shell,0,33.27,0,1.59,.14,1.02);
  C(shell,0,32.32,0,.52,1.86,.39);
  C(trim,0,33.75,0,.54,.9,.4);
  C(shell,0,35.65,0,.39,2.92,.19);
  C(red,0,37.62,0,.19,1.02,.154);
  C(shell,0,38.82,0,.154,1.38,.103);
  C(red,0,40.09,0,.103,1.16,.064);
  const profile=new T.BufferGeometry();
  profile.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  profile.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  profile.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const tapers=new T.Mesh(profile,new T.MeshStandardMaterial({vertexColors:true,roughness:.76}));
  tapers.castShadow=tapers.receiveShadow=true;
  tower.add(tapers);
  ball('!#ff443b',0,40.72,0,.145,.145,.145,tower);
  function ladder([x,z],low,high){
    for(const side of [-.27,.27])rail(gold,[x+side,low+.03,z],[x+side,high+1.1,z],.032);
    for(let y=low+.1;y<high+1.06;y+=spacing)B(trim,x,y,z,.54,.037,.053);
  }
  ladder(lowerLadder,floors.pod,floors.patio);
  ladder(upperLadder,floors.patio,floors.sky);
  const furniture=[];
  for(const [level,a] of [['pod',.42],['pod',2.43],['pod',4.6],['patio',1.14],['patio',4.24]]){
    const y=floors[level],r=radius[level]-.5;
    const x=r*sin(a),z=r*cos(a);
    for(let j=-1;j<=1;j++){
      B(shell,x+.34*j*cos(a),y+.376,z-.34*j*sin(a),.39,.13,.38).rotation.y=a;
      B(trim,x+.34*j*cos(a),y+.16,z-.34*j*sin(a),.39,.32,.34).rotation.y=a;
    }
    furniture.push([level,x,z,a]);
  }
  for(const [level,a] of [['pod',1.67],['pod',5.43],['sky',4.47]]){
    const y=floors[level],r=radius[level]-.38,x=r*sin(a),z=r*cos(a);
    C(trim,x,y+.07,z,.15,.14);
    C(steel,x,y+.54,z,.058,.96);
    B(steel,x,y+1.12,z,.34,.22,.31).rotation.y=a;
    furniture.push([level,x,z,a]);
  }
  ring(warm,2.67,24.33);
  ring(warm,1.31,33.17);
  for(const [r,y,n] of [[2.84,24.325,18],[1.27,33.16,10]]){
    for(let i=0;i<n;i++){
      const a=2*PI*i/n;
      C(warm,r*sin(a),y,r*cos(a),.058,.025);
    }
  }
  for(const [parent,list] of panes){
    const mesh=new T.InstancedMesh(new T.PlaneGeometry(),glass,list.length);
    const o=new T.Object3D();
    list.forEach(([x,y,z,w,h,a],i)=>{
      o.position.set(x,y,z);o.rotation.y=a;o.scale.set(w,h,1);
      o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
    });
    parent.add(mesh);
  }

  barriers.push((x,z)=>hypot(x-x0,z-z0)<radius.lobby+.2);
  function surface(x,z,level){
    x-=x0;z-=z0;
    const r=hypot(x,z);
    if(r>radius[level]-.15||r<(level==='patio'?.72:level==='sky'?.59:level==='pod'?.69:0))return null;
    if(level==='lobby'&&(hatch(x,z,lift,.72,.72)||x>2.12&&x<3.22&&abs(z)<1.04
      ||planters.some(point=>hatch(x,z,point,.34,.34))))return null;
    if(level==='pod'&&(hatch(x,z,lift,.75,.75)||hatch(x,z,lowerLadder,.38,.17))
      ||level==='patio'&&(hatch(x,z,lowerHole,.56,.56)||hatch(x,z,upperLadder,.38,.17))
      ||level==='sky'&&hatch(x,z,upperHole,.56,.49))return null;
    for(const [floor,a,b,angle] of furniture){
      if(level!==floor)continue;
      const dx=x-a,dz=z-b;
      if(abs(dx*cos(angle)-dz*sin(angle))<.54&&abs(dx*sin(angle)+dz*cos(angle))<.25)return null;
    }
    return floors[level];
  }
  return {root:tower,cabin,surface};
}

export function towerCirculation(tower,p){
  let level=null,trip=null;
  const at=(x,z,r=.65)=>hypot(p.x-x0-x,p.z-z0-z)<r;
  function clear(){level=trip=null;tower.cabin.position.set(lift[0],0,lift[1])}
  clear();
  function teleport(name){
    clear();
    level=Object.keys(labels).find(id=>labels[id]===name);
    if(level!=='lobby')tower.cabin.position.y=floors.pod;
    const [x,z,yaw]=stops[level];
    p.set(x+x0,floors[level],z+z0);
    return yaw;
  }
  function route(label,destination,x,z,path,duration,face=0,endFace=face){
    return {label,run(){
      const ladder=path.length===2&&level!=='lobby'&&destination!=='lobby';
      trip={destination,duration,time:0,face,endFace,ladder,
        points:[[p.x-x0,p.y,p.z-z0],...path,[x,floors[destination]??0,z]]};
    }};
  }
  function prompt(){
    if(trip||!level)return null;
    if(level==='lobby'&&at(0,2.4,.66)||level==='pod'&&at(0,2.33,.68)){
      const up=level==='lobby',destination=up?'pod':'lobby';
      return route(up?'Glass lift to Centre Pod':'Glass lift to lobby',destination,0,2.36,
        [[0,floors[level],1.37],[0,floors[destination],1.37]],6.1,PI);
    }
    if(level==='pod'&&at(0,-1.85,.7))return route('Climb to patio','patio',0,-1.85,
      [[0,floors.pod,lowerClimb],[0,floors.patio,lowerClimb]],3.2,PI);
    if(level==='patio'&&at(0,-1.85,.7))return route('Descend to Centre Pod','pod',0,-1.85,
      [[0,floors.patio,lowerClimb],[0,floors.pod,lowerClimb]],3.2,PI);
    if(level==='patio'&&at(0,1.53,.68))return route('Climb to SkyPod','sky',.8,.91,
      [[0,floors.patio,upperClimb],[0,floors.sky,upperClimb]],5.4,0,PI);
    if(level==='sky'&&at(.8,.91,.66))return route('Descend to patio','patio',0,1.53,
      [[0,floors.sky,upperClimb],[0,floors.patio,upperClimb]],5.4);
    return null;
  }
  function advance(dt,reduced){
    trip.time+=dt;
    const f=reduced?1:Math.min(1,trip.time/trip.duration);
    const count=trip.points.length;
    const phase=count===2?f:f<.16?f/.16:f<=.84?1+(f-.16)/.68:2+(f-.84)/.16;
    const i=Math.min(count-2,Math.floor(phase)),t=Math.min(1,phase-i);
    const a=trip.points[i],b=trip.points[i+1];
    const mix=(u,v)=>u+(v-u)*t;
    p.set(x0+mix(a[0],b[0]),mix(a[1],b[1]),z0+mix(a[2],b[2]));
    const elevator=count===4&&!trip.ladder;
    if(elevator)tower.cabin.position.y=p.y;
    trip.climb=trip.ladder&&i===1?{
      rise:p.y-Math.min(a[1],b[1]),remaining:Math.max(a[1],b[1])-p.y,spacing,reach
    }:null;
    const pose=[f===1?trip.endFace:trip.face,elevator?.24:.04];
    if(f===1){level=trip.destination;trip=null}
    return pose;
  }
  // Probes also test rejected slide directions. Only commit a level change
  // after the walker has actually moved through the south opening.
  function walkSurface(x,z){
    if(level&&level!=='lobby')return tower.surface(x,z,level);
    const r=hypot(x-x0,z-z0);
    if(r>=radius.lobby+.2)return undefined;
    if(abs(x-x0)<.9&&z-z0>4.45)return 0;
    return tower.surface(x,z,'lobby');
  }
  function syncLobby(){
    if(!trip&&(!level||level==='lobby')){
      level=hypot(p.x-x0,p.z-z0)<radius.lobby?'lobby':null;
    }
  }
  return {clear,teleport,prompt,advance,walkSurface,syncLobby,surface:(x,z)=>tower.surface(x,z,level),
    get climb(){return trip?.climb},
    get moving(){return !!trip},get active(){return !!(level||trip)},get label(){return labels[level]||''}};
}
