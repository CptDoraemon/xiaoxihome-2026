import {steel,cream,tau} from './palette.js';
const {sin,cos,hypot,abs}=Math;

// Use the final, offset torso positions so the walking collision matches
// the rendered crowd. A visitor already inside may always step away.
export function personalSpace(count,radius){
  const x=new Float32Array(count).fill(Infinity),z=new Float32Array(count).fill(Infinity);
  return {
    track(i,p){x[i]=p.x;z[i]=p.z},
    blocks(p,u,v){
      for(let i=0;i<count;i++){
        const d=(x[i]-u)**2+(z[i]-v)**2;
        if(d<radius**2&&d<(x[i]-p.x)**2+(z[i]-p.z)**2)return true;
      }
      return false;
    }
  };
}

// Keep each moving flock in one draw. Evaluate paths from absolute time so
// hidden flocks resume in phase without replaying missed simulation frames.
export function neighbours(T,scene){
  const geometry=new T.DodecahedronGeometry();
  const material=new T.MeshStandardMaterial({roughness:.86});
  const body=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4(),color=new T.Color();
  const zones=[];
  let mesh,index,first;
  function piece(c,x,y,z,w,h,d,pitch=0,roll=0){
    part.position.set(x,y,z);
    part.scale.set(w,h,d);
    part.rotation.set(pitch,0,roll);
    part.updateMatrix();
    mesh.setMatrixAt(index,matrix.multiplyMatrices(body.matrix,part.matrix));
    if(first)mesh.setColorAt(index,color.set(c));
    index++;
  }
  function zone(name,x,z,r,count,parts,pose){
    const batch=new T.InstancedMesh(geometry,material,count*parts);
    batch.name=name;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batch.boundingSphere=new T.Sphere(new T.Vector3(x,0,z),r);
    scene.add(batch);
    zones.push((eye,t,p)=>{
      const distance=eye.distanceTo(batch.boundingSphere.center);
      batch.visible=distance<85+r;
      if(!batch.visible)return;
      mesh=batch;
      first=!mesh.instanceColor;
      index=0;
      body.scale.setScalar(Math.min(1,(85+r-distance)/12));
      for(let i=0;i<count;i++)pose(t,i,p);
      mesh.instanceMatrix.needsUpdate=true;
    });
  }
  // Interpolate between independent seeded samples. Each bird pauses to
  // feed between steps, even when a flock has been culled for a while.
  const {smoothstep,lerp}=T.MathUtils;
  function noise(seed){
    const n=sin(seed*127.1+311.7)*43758.5453;
    return n-Math.floor(n);
  }
  function wander(t,seed){
    const n=Math.floor(t),k=seed+n;
    return lerp(noise(k),noise(k+1),smoothstep(t-n,0,.72))-.5;
  }
  // Feeding patches on the paving, with a separate landing spot for each bird.
  // Leave the main entrance and the fountain rim clear.
  const flock=[
    [-20.45,-10.95,-13.61,-5.48],[-19.41,-10.73,-12.48,-6.27],
    [-20.02,-9.94,-17.94,-4.38],[-12.89,-9.38,-19.26,-6.24],
    [-11.79,-8.92,-18.38,-5.84],[-16.73,-5.64,-11.63,-11.42],
    [-15.91,-4.48,-13.32,-11.84],[-11.92,-12.74,-20.43,-7.36]
  ].map(([x,z,u,v])=>({x,z,u,v,start:null,trip:0}));
  zone('Fountain pigeons',-16,-8.92,8,flock.length,12,(t,i,p)=>{
    const bird=flock[i],seed=i*97;
    const step=t*(.42+.38*noise(seed))+i*.41;
    if(bird.start!==null&&t>=bird.start+bird.duration){
      [bird.x,bird.u]=[bird.u,bird.x];
      [bird.z,bird.v]=[bird.v,bird.z];
      bird.start=null;
    }
    const dx=.56*wander(step,seed),dz=.51*wander(step,seed+31);
    const x=bird.x+dx,z=bird.z+dz;
    if(bird.start===null&&abs(p.y)<1&&hypot(p.x-x,p.z-z)<1.85){
      const trip=seed+(++bird.trip);
      bird.start=t+.24*noise(trip);
      bird.duration=2.45+1.32*noise(trip+13);
      bird.sweep=2.5*(noise(trip+20)-.5);
      bird.height=3.08+1.26*noise(trip+2);
    }
    if(bird.start===null||t<=bird.start){
      const n=Math.floor(step);
      const facing=Math.atan2(noise(seed+n+1)-noise(seed+n),noise(seed+n+32)-noise(seed+n+31));
      pigeon(t,i,x,.037,z,facing,0,step);
      return;
    }
    const f=(t-bird.start)/bird.duration,lift=sin(Math.PI*f);
    const glide=smoothstep(f,0,1),vx=bird.u-bird.x,vz=bird.v-bird.z;
    const turn=bird.sweep*Math.PI*sin(tau*f);
    pigeon(t,i,x+vx*glide,.037+lift*bird.height,z+vz*glide+bird.sweep*lift*lift,
      Math.atan2(vx*6*f*(1-f),vz*6*f*(1-f)+turn),lift,step);
  });

  // Two clear strips of paving beside the rink. Scatter over the ice
  // and settle farther down the promenade instead of circling the player.
  const plaza=[
    [-25.36,27.06],[-24.68,26.68],[-23.92,26.53],[-23.79,27.21],
    [-22.97,27.84],[-23.56,28.43],[-24.91,27.89]
  ].map(([x,z],i)=>({x,z,u:-21.92+i*.8,v:27.95+.59*noise(23+i),away:false,start:null}));
  function gather(){
    for(const bird of plaza){bird.away=false;bird.start=null}
  }
  function squarePigeon(t,i,p){
    const bird=plaza[i],seed=73*i+31;
    const step=t*(.52+.45*noise(seed))+i*.37;
    const dx=.32*wander(step,seed),dz=.27*wander(step,seed+16);
    if(bird.start!==null&&t>=bird.start+bird.duration){
      bird.away=!bird.away;
      bird.start=null;
    }
    const x=(bird.away?bird.u:bird.x)+dx,z=(bird.away?bird.v:bird.z)+dz;
    if(bird.start===null&&abs(p.y)<1&&hypot(p.x-x,p.z-z)<1.94){
      bird.start=t+.04+.26*noise(seed+4);
      bird.duration=3.1+1.05*noise(seed+Math.floor(t));
    }
    if(bird.start===null||t<=bird.start){
      pigeon(t,i,x,0,z,tau*wander(step,seed+38),0,step);
      return;
    }
    const f=(t-bird.start)/bird.duration,lift=sin(Math.PI*f);
    const u=(bird.away?bird.x:bird.u)+dx,v=(bird.away?bird.z:bird.v)+dz;
    const sweep=(i-3)*.8,depth=3.8+2.4*noise(seed+9);
    const glide=smoothstep(f,0,1);
    const vx=(u-x)*6*f*(1-f)+sweep*Math.PI*cos(tau*f);
    const vz=(v-z)*6*f*(1-f)-depth*Math.PI*sin(tau*f);
    pigeon(t,i,lerp(x,u,glide)+sweep*.5*sin(tau*f),
      (3.9+.96*noise(seed+3))*lift,lerp(z,v,glide)-depth*lift*lift,
      Math.atan2(vx,vz),lift,step);
  }
  function pigeon(t,i,x,y,z,yaw,air,step){
    const lift=smoothstep(air,0,.24);
    const flap=lift*sin((26+9*noise(i))*t+i);
    const peck=(1-lift)*Math.max(0,sin(step*5.6+i))**6;
    const stride=(1-lift)*Math.max(0,sin((step%1)*Math.PI/.72))*sin(step*18);
    body.position.set(x,y+.012*abs(stride),z);
    body.rotation.y=yaw;
    body.updateMatrix();
    const gray=i%3?0x7c869d:0xb9b8c2;
    piece(gray,0,.128,0,.112,.102,.179);
    piece(0x28736d,0,.204-.08*peck,.09+.045*peck,.079,.09,.075);
    piece(0x414461,0,.277-.15*peck,.12+.077*peck,.079,.079,.082);
    piece(0xe9ab60,0,.26-.16*peck,.209+.077*peck,.031,.024,.046);
    piece(steel,0,.124,-.176,.082,.03,.104);
    piece(0x76567e,0,.178-.075*peck,.11+.04*peck,.08,.04,.083);
    for(const k of [-1,1]){
      piece(gray,k*(.084+.119*lift),.15+.114*flap,-.03,.05+.134*lift,.068-.04*lift,.153,0,k*flap*.84);
      piece(0xee7846,.046*k,.047,.028*k*stride,.017,.044,.022);
      piece(0xffb446,.069*k,.287-.15*peck,.142+.077*peck,.012,.013,.012);
    }
  }
  // Each patch stays clear of paths, flower beds and the water's edge.
  // Offsets are relative to the flock centre for swimmers.
  const grass=[[-3.37,57.73,.51,.94],[-1.99,58.03,.32,.96],
    [-2.45,48.53,.73,1.32],[2.78,48.06,.86,1.14]];
  const water=[[-1.06,-1.52,.66,1.86],[.69,-2.12,.72,1.22],
    [.79,1.67,.69,1.73],[-1.15,2.56,.75,1.16]];
  // Follow the runner's actual path around benches and over the footbridges.
  // Reverse the same path before rejoining the grazing loop.
  const pursuit=grass.map(()=>({until:0,cooldown:0,last:-Infinity,active:false}));
  let biteAt=-Infinity;
  function chase(i,t,p,x,z,heading){
    const bird=pursuit[i],dt=t-bird.last;
    bird.last=t;
    const nearby=abs(p.y)<.9&&abs(p.x)<8&&abs(p.z-53)<8;
    if(dt>.25||dt<0)bird.active=false;
    if(!bird.active){
      if(!nearby||p.y>.12||t<bird.cooldown||hypot(p.x-x,p.z-z)>.36)return;
      Object.assign(bird,{x,z,heading,active:true,trail:[{x,z}],index:0,until:t+8,cooldown:t+11,next:t+.14,bite:-Infinity});
    }
    const distance=hypot(p.x-bird.x,p.z-bird.z);
    const last=bird.trail.at(-1),travel=hypot(p.x-last.x,p.z-last.z);
    if(abs(p.y)>1.8||travel>1.6||abs(p.z-53)>16||abs(p.x)>13)
      bird.until=Math.min(t,bird.until);
    const angry=t<bird.until;
    if(angry&&travel>.23)bird.trail.push({x:p.x,z:p.z});
    const bound=(v,a,b)=>Math.max(a,Math.min(b,v));
    let budget=(angry?5.2:3.3)*Math.min(dt,.08),step=0,dx=0,dz=0,gap=0;
    while(budget>0){
      const target=angry?bird.trail[bird.index+1]||p:bird.trail[bird.index]||{x,z};
      dx=target.x-bird.x;dz=target.z-bird.z;gap=hypot(dx,dz);
      if(!angry&&bird.index<0&&gap<.09){bird.active=false;return}
      const move=Math.min(budget,gap,angry?Math.max(0,distance-.51-step):Infinity);
      if(move>0){
        bird.x+=dx*move/gap;
        bird.z+=dz*move/gap;
        step+=move;
        budget-=move;
      }
      if(move<gap||target===p||bird.index<0)break;
      bird.index+=angry?1:-1;
    }
    const face=gap>.02?Math.atan2(dx,dz):bird.heading;
    const delta=face-bird.heading;
    bird.heading+=bound(Math.atan2(sin(delta),cos(delta)),-11*dt,11*dt);

    if(angry&&distance<.78&&p.y<.24&&t>=bird.next){
      bird.bite=t;bird.next=t+.87;
      biteAt=t;
    }
    bird.snap=1-smoothstep(abs(t-bird.bite-.115),.025,.15);
    bird.run=smoothstep(abs(step),.001,.065*Math.max(.04,dt*20));
    return bird;
  }
  function goose(t,i,p,swim,west=false){
    const [cx,cz,rx,rz]=(swim?water:grass)[i];
    const seed=1301+i*173+(west?903:swim?401:0);
    const time=t/(4.8+noise(seed)*4)+noise(seed+1)*23;
    const n=Math.floor(time),phase=time-n;
    const travel=swim?.86:.49+.22*noise(seed+3*n);
    const f=Math.min(1,phase/travel),ease=f*f*(3-2*f);
    const offset=(j,axis)=>2*noise(seed+3*j+axis)-1;
    const u=offset(n,1),v=offset(n,2),nextX=offset(n+1,1),nextZ=offset(n+1,2);
    const x=cx+rx*lerp(u,nextX,ease)+(swim?(west?-42:-11):0);
    const z=cz+rz*lerp(v,nextZ,ease)+(swim?(west?-12:55):0);
    // Turn through the shorter arc while resting, before the next leg.
    const heading=Math.atan2(rx*(nextX-u),rz*(nextZ-v));
    const next=Math.atan2(rx*(offset(n+2,1)-nextX),rz*(offset(n+2,2)-nextZ));
    const turn=Math.atan2(sin(next-heading),cos(next-heading));
    const direction=heading+turn*smoothstep(phase,travel,1)+.1*sin(t*.31+seed);
    const bird=swim?null:chase(i,t,p,x,z,direction);
    const stride=bird?bird.run:4*f*(1-f);
    const beat=t*(bird?15:5.7+noise(seed+2)*2)+seed;
    const alert=abs(p.y)<1?1-smoothstep(hypot(p.x-x,p.z-z),.85,2.35):0;
    const feed=(1-stride)*(.5+.5*sin(beat*.32))**2;
    const neck=bird ? .53+1.11*bird.snap:lerp(swim?.23+.12*sin(beat*.18):.32+1.77*feed,.1,alert);
    const wings=bird&&t<bird.until ? .58+.29*sin(beat*.69):0;
    body.position.set(bird?.x??x,swim?-.79+.033*sin(beat*.45):.042+.032*stride*abs(sin(beat)),bird?.z??z);
    body.rotation.y=bird?.heading??direction;
    body.updateMatrix();
    piece(0x917967,0,.22,0,.193,.16,.346);
    piece(cream,0,.209,-.25,.126,.087,.159);
    piece(steel,0,.30+.20*cos(neck),.19+.20*sin(neck),.062,.239,.061,neck);
    const h=.30+.40*cos(neck),b=.19+.40*sin(neck);
    piece(steel,0,h,b,.096,.091,.117);
    piece(steel,0,h-.015,b+.125,.054,.033,.079);
    for(const k of [-1,1]){
      piece(cream,.075*k,h-.026,b,.024,.047,.079);
      piece(0x554a46,(.135+.16*wings)*k,.254+.14*wings,-.058,.076+.17*wings,.105,.279,0,k*wings*.82);
      piece(steel,.071*k,.073,k*.075*stride*sin(beat),.032,.088,.049);
    }
  }
  zone('Landing geese',0,53,22,grass.length,11,(t,i,p)=>goose(t,i,p,false));
  zone('Swimming geese',-11,55,6,water.length,11,(t,i,p)=>goose(t,i,p,true));
  function refresh(eye,t,p){for(const update of zones)update(eye,t,p)}
  zone('York waterfront Canada geese',-42,-12,6,water.length,11,(t,i,p)=>goose(t+4,i,p,true,true));
  zone('City Hall pigeons',-21,26,10,plaza.length,12,squarePigeon);
  return {refresh,gather,flinch:t=>1-smoothstep(abs(t-biteAt-.16),0,.15)};
}
