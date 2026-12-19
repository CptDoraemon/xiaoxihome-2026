import {carScale} from './driving.js';

// Little silver fastback, local +Z forward. Each horizontal ring is a
// rounded rectangle. Wider corners give the bumpers a soft toy silhouette.
export function model3(T,car){
  car.scale.setScalar(carScale);
  const {sin,cos,PI,sign,abs}=Math;
  const silver=0xe6eef0,shade=0xb1c5d2,ink=0x243449,tire=0x202536;
  function batch(){
    const positions=[],colors=[],color=new T.Color();
    function face(a,b,c,d,lo,hi=lo){
      for(const p of [a,b,c,a,c,d]){
        positions.push(...p);
        color.setHex(p===a||p===b?lo:hi);
        colors.push(color.r,color.g,color.b);
      }
    }
    function loft(rows,count=24){
      let prev;
      for(const [y,w,length,z,tint,power=.54] of rows){
        const curve=n=>sign(n)*abs(n)**power;
        const row=Array.from({length:count},(_,i)=>{
          const a=i*2*PI/count;
          return [w*curve(sin(a)),y,z+length*curve(cos(a))];
        });
        if(prev)for(let i=0;i<count;i++){
          const j=(i+1)%count;
          face(prev[i],prev[j],row[j],row[i],tint);
        }
        prev=row;
      }
    }
    // Soft capsule fittings, including the lamps and mirrors.
    function oval(x,y,z,w,h,d,c,angle=0){
      const point=(a,b)=>{
        const u=w*cos(b)*sin(a),v=d*cos(b)*cos(a);
        return [x+u*cos(angle)+v*sin(angle),y+h*sin(b),z+v*cos(angle)-u*sin(angle)];
      };
      for(let i=0;i<12;i++)for(let j=-3;j<3;j++){
        const a=i*PI/6,b=j*PI/6,r=PI/6;
        face(point(a,b),point(a+r,b),point(a+r,b+r),point(a,b+r),c);
      }
    }
    function build(opts={},parent=car){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.48,...opts}));
      parent.add(mesh);
      return mesh;
    }
    return {face,loft,oval,build};
  }
  const body=batch(),lights=batch(),rear=batch(),white=batch();
  const hull=[[.16,0,0,0],[.16,.595,1.33,0,ink],[.22,.714,1.45,0,ink],
    [.315,.751,1.51,0,shade],[.49,.758,1.525,0,0xd0dee5],[.586,.746,1.479,-.034,silver],
    [.66,.712,1.372,-.126,0xf7faf8],[.722,.674,1.16,-.135,silver],[.74,0,0,-.135,silver]];
  body.loft(hull);
  body.loft([[.68,.682,1.14,-.138],[.739,.686,1.119,-.143,ink],
    [.91,.656,.983,-.145,0x234762],[1.07,.603,.78,-.121,0x315a78],
    [1.183,.526,.593,-.092,0x416e8b],[1.226,.427,.487,-.08,0x294259],
    [1.246,0,0,-.08,ink]]);
  for(const s of [-1,1]){
    // Roof rails sweep from the hatch to the windshield.
    const rail=[[-1.25,.719,.48],[-1.08,.9,.47],[-.86,1.069,.44],
      [-.646,1.182,.388],[-.526,1.222,.31],[.36,1.221,.31],
      [.458,1.184,.388],[.617,1.068,.44],[.79,.9,.47],[.966,.719,.48]];
    const edge=([z,y,x],k)=>[s*(x+k*.052),y+.012,z-k*.04*sign(z)];
    for(let i=1;i<rail.length;i++){
      const a=rail[i-1],b=rail[i];
      body.face(edge(a,0),edge(a,1),edge(b,1),edge(b,0),silver);
    }
    const pillar=[[.694,.716],[.663,.91],[.611,1.07],[.534,1.185]];
    for(let i=1;i<pillar.length;i++){
      const [x,y]=pillar[i-1],[u,v]=pillar[i];
      body.face([s*x,y,-.18],[s*x,y,-.125],[s*u,v,-.125],[s*u,v,-.18],ink);
    }
    body.oval(s*.666,.759,.532,.109,.035,.043,ink);
    body.oval(s*.749,.793,.532,.108,.061,.098,shade);
    for(const z of [-.91,.91]){
      const lip=(a,r,x)=>[s*x,.3+r*sin(a),z+r*cos(a)];
      for(let i=0;i<12;i++){
        const a=i*PI/12,b=(i+1)*PI/12;
        body.face(lip(a,.307,.772),lip(b,.307,.772),lip(b,.337,.744),lip(a,.337,.744),shade);
        body.face(lip(a,.337,.744),lip(b,.337,.744),lip(b,.346,.593),lip(a,.346,.593),silver);
      }
    }
    for(const z of [-.665,.123])body.oval(s*.747,.586,z,.014,.018,.085,0x657a90);
    // Follow the bumper facets exactly, including the wrap at each corner.
    function line(batch,dir,color,offset,points){
      const point=([i,y,h],upper)=>{
        const f=i%1,height=y+(upper?h:0);
        const n=hull.findIndex(row=>row[0]>=height);
        const [low,w,l,z]=hull[n-1],[high,W,L,Z]=hull[n];
        const t=(height-low)/(high-low);
        const curve=fn=>(1-f)*fn((i-f)*PI/12)**.54+f*fn((i-f+1)*PI/12)**.54;
        return [s*(w+(W-w)*t+offset)*curve(sin),height,
          z+(Z-z)*t+dir*(l+(L-l)*t+offset)*curve(cos)];
      };
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i];
        batch.face(point(a,false),point(b,false),point(b,true),point(a,true),color);
      }
    }
    line(body,1,ink,.009,[[.57,.501,.029],[1,.49,.065],[2,.499,.083],[3,.55,.035]]);
    line(lights,1,0xe4fbff,.016,[[.69,.517,.013],[1,.52,.024],[2,.54,.032],[2.87,.565,.014]]);
    line(lights,1,0xffffff,.017,[[1.43,.501,.021],[1.75,.503,.044],[1.95,.508,.039]]);
    line(body,-1,0x391f30,.009,[[.54,.497,.076],[1,.49,.091],[2,.49,.091],[3,.514,.067],[4,.55,.028]]);
    line(rear,-1,0xff3145,.019,[[.57,.534,.022],[1,.539,.027],[2,.54,.032],[3,.545,.024],[3.91,.56,.012]]);
    line(rear,-1,0xfb2433,.019,[[1.28,.498,.012],[2,.5,.022],[2.75,.509,.044]]);
    line(white,-1,0xe7f5ff,.02,[[.69,.502,.013],[1.1,.502,.015]]);
    line(body,1,ink,.012,[[0,.253,.062],[1,.253,.062],[1.72,.253,.019]]);
    line(body,1,ink,.011,[[2,.303,.037],[2.5,.315,.095],[2.66,.37,.055]]);
    line(body,-1,ink,.015,[[0,.223,.095],[1,.223,.095],[2,.223,.068],[2.5,.243,.043]]);
    line(body,-1,0x526274,.009,[[0,.627,.024],[1,.627,.024],[2,.627,.024],[2.65,.632,.011]]);
  }
  body.face([-.17,.354,-1.528],[.17,.354,-1.528],[.17,.45,-1.534],[-.17,.45,-1.534],0xd1dae1);
  body.build({side:T.DoubleSide}).name='Pearl silver fastback';
  const glow=(batch,emissive,emissiveIntensity)=>batch.build({side:T.DoubleSide,emissive,emissiveIntensity}).material;
  glow(lights,0xcceeff,1.25);
  const stop=glow(rear,0xff1024,.34),backup=glow(white,0xfff9dd,0);

  // Five sculpted Y spokes with a recessed hub and a rolled graphite lip.
  const wheel=batch(),wheels=[];
  // Scale the metalwork in the wheel plane only. The tire still rolls
  // on the same .298 radius and keeps its wide contact patch.
  const rimScale=.19/.228;
  const radial=(x,r,a)=>[x,r*cos(a),r*sin(a)];
  const alloy=(x,r,a)=>radial(x,r*rimScale,a);
  const graphite=0x485065,bevel=0x838da0,deep=0x242938;
  for(let i=0;i<30;i++){
    // The deeper inside shoulder keeps the outer sidewall under the arch.
    const ring=t=>[[-.206,0],[-.206,.253],[-.176,.298],[-.024,.298],[.002,.276],
      [.013,.246],[.014,.216],[.006,.228*rimScale],[.029,.222*rimScale],
      [.032,.212*rimScale],[.022,.205*rimScale],[-.019,.198*rimScale],
      [-.019,.17*rimScale],[-.018,0]].map(([x,r])=>radial(x,r,t));
    const a=ring(i*PI/15),b=ring((i+1)*PI/15);
    [ink,ink,tire,0x343948,0x292e3b,tire,0x191c27,graphite,bevel,graphite,deep,0x171e2d,0x657184].forEach((c,j)=>
      wheel.face(a[j],a[j+1],b[j+1],b[j],c));
    const hub=t=>[[.003,.085],[.009,.067],[.009,.039],[.017,.034],[.018,0]]
      .map(([x,r])=>alloy(x,r,t));
    const l=hub(i*PI/15),r=hub((i+1)*PI/15);
    [deep,graphite,bevel,tire].forEach((c,j)=>wheel.face(l[j],r[j],r[j+1],l[j+1],c));
  }
  for(let i=0;i<5;i++){
    const a=i*2*PI/5;
    for(const k of [-1,1]){
      // Radius, inner and outer angles, depth. Both branches share a root.
      const rows=[[.061,0,.56,.011],[.085,0,.36,.014],[.105,0,.29,.019],
        [.124,.12,.29,.024],[.163,.228,.357,.029],[.213,.29,.429,.028]];
      let prev;
      for(const [r,u,v,x] of rows){
        const p=(angle,depth)=>alloy(depth,r,a+k*angle);
        const row=[p(u,-.008),p(u,x-.005),p(u?u+.024:0,x),p(v-.025,x),p(v,x-.006),p(v,-.008)];
        if(prev)for(let j=u===0?2:0;j<5;j++){
          wheel.face(prev[j],prev[j+1],row[j+1],row[j],[deep,bevel,graphite,0x666f82,deep][j]);
        }
        prev=row;
      }
    }
    const bolt=a+PI/5;
    wheel.oval(...alloy(.009,.054,bolt),.005,.011*rimScale,.011*rimScale,0x131722);
  }
  const tireMesh=wheel.build({side:T.DoubleSide,metalness:.26,roughness:.39});
  const calipers=batch();
  for(const s of [-1,1])for(const z of [-.91,.91]){
    const w=wheels.length?tireMesh.clone():tireMesh;
    w.position.set(s*.777,.3,z);
    w.scale.x=s;
    w.name='Graphite Y spoke wheel';
    wheels.push(w);car.add(w);
    calipers.oval(s*.773,.31,z-.125*rimScale,.009,.086*rimScale,.041*rimScale,0xf23725);
  }
  calipers.build();
  const shadow=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({
    color:0x1f2233,transparent:true,opacity:.27,depthWrite:false}));
  shadow.rotation.x=-PI/2;shadow.scale.set(.91,1.59,1);
  shadow.position.y=.049;
  car.add(shadow);
  const port=new T.Mesh(new T.SphereGeometry(.051,8,6),new T.MeshBasicMaterial({color:0x59ffae}));
  port.position.set(.692,.534,-1.229);
  car.add(port);
  const cord=new T.InstancedMesh(new T.CylinderGeometry(.026,.026,1,6),
    new T.MeshStandardMaterial({color:0x21212f}),20);
  cord.name='Charging cable';
  car.add(cord);
  const end=new T.Vector3(),tip=new T.Vector3(),up=new T.Vector3(0,1,0),piece=new T.Object3D();
  function cable([x,z]){
    car.updateWorldMatrix(true,false);
    end.set(x,car.position.y+1.31,z+(z>0?-.28:.29));
    car.worldToLocal(end);
    const start=port.position;
    const elbow=new T.Vector3(1.03,.48,-1.815);
    const tail=new T.Vector3(end.x<0?-1.02:1.03,.3,-1.815);
    const points=[start,elbow];
    if(end.x<0)points.push(tail);
    if(end.z>-.9){
      points.push(new T.Vector3(tail.x,.24,Math.min(1.9,end.z)));
      if(end.z>1.9)points.push(new T.Vector3(tail.x,.55,2.1));
    }
    const path=new T.CatmullRomCurve3([...points,end]);
    let prev=start;
    for(let i=0;i<cord.count;i++){
      const next=path.getPoint((i+1)/cord.count);
      piece.position.lerpVectors(prev,next,.5);
      piece.scale.y=tip.subVectors(next,prev).length()+.012;
      piece.quaternion.setFromUnitVectors(up,tip.normalize());
      piece.updateMatrix();cord.setMatrixAt(i,piece.matrix);
      prev=next;
    }
    cord.instanceMatrix.needsUpdate=true;
    cord.computeBoundingSphere();
  }
  cord.visible=port.visible=false;
  let connected=null;
  return (travel,braking,station,time)=>{
    stop.emissiveIntensity=braking?2.1:.34;
    backup.emissiveIntensity=travel<0?1.6:0;
    for(const w of wheels)w.rotation.x+=travel/(.298*carScale);
    if(station&&connected!==station)cable(station);
    connected=station;
    cord.visible=port.visible=!!station;
    if(station)port.scale.setScalar(1+.2*sin(time*6));
  };
}
