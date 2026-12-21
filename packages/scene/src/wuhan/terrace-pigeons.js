const {sin,cos,PI,atan2}=Math;

// The railing and the lower promenade are both in world space. Keep the
// flock in one dynamic batch so the wings cost no extra draw calls.
export function terracePigeons(T,scene,suite,bund){
  const {smoothstep,lerp}=T.MathUtils;
  const perches=[[-3.54,-1.28],[-2.34,-2.36],[-3.54,-.49],[.11,-2.36],[1.14,-2.36]];
  const birds=perches.map(([u,v],i)=>{
    const [x,z]=suite.world(u,v),s=31.7+i*1.37;
    const start=new T.Vector3(x,suite.floor+suite.rise+.963,z);
    const end=bund.site(s,6.88);
    const dx=end.x-x,dz=end.z-z;
    const route=new T.CubicBezierCurve3(start,
      new T.Vector3(x-8-i,start.y+6+i*.63,z-5+i*.72),
      new T.Vector3(end.x-dx*.19,end.y+2.7,end.z-dz*.19),
      new T.Vector3(end.x,end.y,end.z));
    return {start,end,route,s,delay:2.61+i*.119,duration:5.7+i*.23};
  });
  const flock=new T.InstancedMesh(new T.DodecahedronGeometry(),new T.MeshStandardMaterial({roughness:.86}),birds.length*12);
  flock.name='Terrace pigeons';
  flock.instanceMatrix.setUsage(T.DynamicDrawUsage);
  flock.frustumCulled=false;
  scene.add(flock);
  const body=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4(),color=new T.Color();
  const tangent=new T.Vector3();
  let index=0,paint=true,clock=0;
  function piece(tint,x,y,z,w,h,d,roll=0){
    part.position.set(x,y,z);
    part.scale.set(w,h,d);
    part.rotation.z=roll;
    part.updateMatrix();
    flock.setMatrixAt(index,matrix.multiplyMatrices(body.matrix,part.matrix));
    if(paint)flock.setColorAt(index,color.set(tint));
    index++;
  }
  function pose(i,t){
    const {start,end,route,s,delay,duration}=birds[i];
    const age=t-delay;
    let air=0,stride=0,peck=0;
    if(age<=0){
      body.position.copy(start);
      body.rotation.y=-2.1+.26*sin(i*4);
    }else if(age<duration){
      const u=age/duration;
      // Brake into the landing without slowing the initial leap.
      const f=u+u*u*(1-u);
      route.getPoint(f,body.position);
      route.getTangent(f,tangent);
      body.rotation.y=atan2(tangent.x,tangent.z);
      air=smoothstep(age,0,.16)*smoothstep(duration-age,0,.32);
    }else{
      const elapsed=age-duration,cycle=elapsed/(3.3+.14*i),phase=cycle%1;
      const angle=(Math.floor(cycle)+smoothstep(phase,.12,.76))*PI/2;
      const at=bund.site(s+.56*sin(angle),6.88+.29*sin(angle*2));
      body.position.set(at.x,at.y,at.z);
      const heading=atan2(end.x-start.x,end.z-start.z);
      const turn=at.yaw+atan2(-.56*cos(angle),.58*cos(angle*2));
      body.rotation.y=heading+atan2(sin(turn-heading),cos(turn-heading))*smoothstep(elapsed,0,.45);
      stride=sin(elapsed*18)*smoothstep(phase,.12,.21)*(1-smoothstep(phase,.67,.76));
      peck=phase>.76?Math.max(0,sin((phase-.76)*PI/.23))**3:0;
    }
    body.position.y+=.015*Math.abs(stride);
    body.updateMatrix();
    const flap=air*sin(age*(29+i)+i),gray=i===2?0xedeae1:i%2?0xa1adba:0x7a859a;
    piece(gray,0,.13,0,.112,.103,.18);
    piece(0x327970,0,.207-.08*peck,.085+.05*peck,.081,.093,.08);
    piece(i===2?0xb3b8c3:0x414461,0,.277-.16*peck,.12+.08*peck,.081,.08,.081);
    piece(0xe8a455,0,.26-.19*peck,.21+.08*peck,.032,.025,.048);
    piece(0x475568,0,.123,-.177,.084,.033,.108);
    piece(0x805c80,0,.178-.072*peck,.108+.047*peck,.082,.041,.083);
    for(const k of [-1,1]){
      piece(gray,k*(.084+.119*air),.15+.12*flap,-.03,.05+.14*air,.069-.04*air,.154,k*flap*.84);
      piece(0xe57852,.045*k,.046+.046*air,.034*k*stride-.095*air,.019,.045,.024);
      piece(0x261e22,.069*k,.288-.16*peck,.146+.08*peck,.014,.014,.014);
    }
  }
  function draw(){
    index=0;
    for(let i=0;i<birds.length;i++)pose(i,clock);
    flock.instanceMatrix.needsUpdate=true;
    paint=false;
  }
  draw();
  return {
    reset(){clock=0;draw()},
    sync(t){clock=t},
    update(dt,eye){
      clock+=dt;
      const center=clock<6?birds[2].start:birds[2].route.v3;
      flock.visible=eye.distanceToSquared(center)<90*90;
      if(flock.visible&&dt>0)draw();
    }
  };
}
