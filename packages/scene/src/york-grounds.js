import {cream, red, white, wood} from './palette.js';

const dark=0x393b42, lawn=0x83a144, curb=0xe2ba9b;
const pavers=[0xe4bd9f,0xf0cfad,0xd8ad97,0xecc5a9,0xe5b39c];
const autumn=[0xe44429,0xf38622,0xfbba28,0xaf4226];
const leafShape=[
  [0,-1],[.2,-.35],[.49,-.42],[.4,-.12],[.85,.1],[.51,.35],[.56,.67],
  [.2,.5],[0,.95],[-.2,.5],[-.56,.67],[-.51,.35],[-.85,.1],[-.4,-.12],[-.49,-.42],[-.2,-.35]
];

export function yorkGrounds({T,scene,box,cyl,rock,ball,rod,group,tree,lamp,reflection,block,barriers,actions,animate,seats}) {
  let seed=83;
  function rand() {
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  function paving(x,z,w,d) {
    box(0xcba98b,x,.008,z,w,.016,d);
    const nx=Math.ceil(w/.89), nz=Math.ceil(d/.66);
    for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){
      const dx=w/nx,dz=d/nz;
      box(pavers[Math.floor(rand()*pavers.length)],x-w/2+(i+.5)*dx,.021,z-d/2+(j+.5)*dz,dx-.021,.032,dz-.021);
    }
  }
  function bench(x,z,angle) {
    seats.push({label:'Sit on campus',eye:[x,1.08,z],yaw:angle+Math.PI,pitch:.07});
    const frame=group(x,0,z);
    frame.rotation.y=angle;
    for(const x of [-.66,.66]){
      for(const z of [-.18,.22]) box(dark,x,.21,z,.075,.42,.08,frame);
      rod(dark,[x,.16,-.21],[x,.86,-.29],.032,frame);
    }
    for(let i=0;i<4;i++) box(wood,0,.44,-.21+i*.13,1.64,.072,.112,frame);
    for(let i=0;i<3;i++) box(0xc78146,0,.61+i*.118,-.24-i*.02,1.64,.095,.058,frame);
    block(x,z, Math.abs(Math.cos(angle))*1.6+.42,Math.abs(Math.sin(angle))*1.6+.42,1.05);
  }
  function flowerBorder(x,z,w,d,count) {
    box(0x705034,x,.035,z,w,.07,d);
    for(let i=0;i<count;i++){
      const px=x+(rand()-.5)*w,pz=z+(rand()-.5)*d;
      const size=.12+rand()*.11;
      rock(i%2?0x639336:0x8da33c,px,.15,pz,size*2,.17,size*1.8);
      rock([0xf56a6b,0xf9b834,0xffe7c9,0xcb4149,0xfaacb3][i%5],px+.04,.26,pz,size,.092,size);
    }
  }
  function maple(x,z,size) {
    tree(x,z,size,true);
    const phase=x*1.27+z*.63;
    for(let i=0;i<8;i++){
      const a=phase+i*2.399, span=(.53+.13*Math.sin(i*4.17+phase))*size;
      const y=(1.79+(i%4)*.26)*size;
      rock(autumn[(i+Math.floor(Math.abs(phase)))%autumn.length],x+span*Math.cos(a),y,z+span*Math.sin(a),
        size*(.32+.06*(i%3)),size*.31,size*.35).rotation.set(.25*i,a,.35);
    }
    block(x,z,.23*size,.23*size,.85);
  }
  function gardenLight(x,z) {
    lamp(x,z);
    reflection(x,z);
  }

  paving(-16,-7.93,10.4,8.2);
  paving(-16,-13.24,22,2.42);
  for(const side of [-1,1]){
    const x=-16+side*8.9;
    box(lawn,x,.014,-8.5,6.92,.028,7.1);
    // Carry the stone walk around the bench backs into the fountain square.
    paving(x+side*.75,-6.65,5.4,2.04);
    paving(-16+side*6.66,-9.02,2.92,1.92);
    paving(-16+side*7.15,-7.865,1.94,.39);
    flowerBorder(x,-11.76,6.2,.54,28);
    flowerBorder(x,-4.12,5.9,.49,24);
    maple(x+side*1.35,-10.18,1.27);
    maple(x-side*1.54,-10.48,.85);
    bench(-16+side*5.87,-6.83,-side*Math.PI/2);
    gardenLight(-16+side*5.6,-10.64);
    gardenLight(-16+side*7.45,-4.46);
  }
  for(const [x,z,size] of [[-30.31,-10.11,1.1],[-30.45,-21.78,1.1],[-28.92,-24.67,.98],[-2.83,-11.3,1.23],
    [-2.79,-18.3,1.25],[-3.07,-22.1,1.08],[-6,-26.6,1.45],[-8.2,-28.5,1.37],[-28,-28.1,1.01]]){
    maple(x,z,size);
    flowerBorder(x,z+.5,1.18,.48,9);
  }
  box(lawn,-11.55,.014,-25.38,6.2,.028,6.15);
  box(lawn,-18.1,.013,-25.38,1.22,.026,5.5);
  paving(-16,-26.586,2.52,6.57);
  paving(-16,-22.56,21.9,1.48);
  paving(-16,-21.66,2.52,.32);
  paving(-11.35,-26.04,6.45,1.1);
  flowerBorder(-11.6,-28.44,6,.66,29);
  flowerBorder(-11.9,-23.48,5.55,.64,26);
  flowerBorder(-18.08,-27.66,1.01,.72,14);
  maple(-9.27,-24.45,.97);
  bench(-11.4,-26.93,.18);
  for(const x of [-17.55,-14.45]) {
    gardenLight(x,-24.13);
    gardenLight(x,-28.55);
  }

  // Use a single mesh for scattered autumn leaves on lawn and stone.
  const leafPositions=[],leafColors=[];
  for(let i=0;i<210;i++){
    const zone=i%4;
    const x=(zone===0?-25:zone===1?-7:zone===2?-11.7:-16)+(rand()-.5)*(zone===3?2.2:6.1);
    const z=(zone<2?-8.3:-25.4)+(rand()-.5)*5.9;
    const a=rand()*Math.PI*2,size=.065+rand()*.066;
    const color=new T.Color(autumn[i%autumn.length]);
    const leafAt=([px,pz])=>[x+size*(px*Math.cos(a)-pz*Math.sin(a)),.044,z+size*(px*Math.sin(a)+pz*Math.cos(a))];
    for(let j=0;j<leafShape.length;j++){
      leafPositions.push(x,.046,z,...leafAt(leafShape[(j+1)%leafShape.length]),...leafAt(leafShape[j]));
      for(let k=0;k<3;k++) leafColors.push(color.r,color.g,color.b);
    }
  }
  const leafGeometry=new T.BufferGeometry();
  leafGeometry.setAttribute('position',new T.Float32BufferAttribute(leafPositions,3));
  leafGeometry.setAttribute('color',new T.Float32BufferAttribute(leafColors,3));
  leafGeometry.computeVertexNormals();
  const leaves=new T.Mesh(leafGeometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  leaves.receiveShadow=true;
  scene.add(leaves);

  const fountainX=-16,fountainZ=-8.92;
  function basin(radius,y,height,segments) {
    const profile=[
      [0,-.5],[.76,-.5],[.87,-.36],[.94,.03],[.94,.22],[1,.28],
      [1,.43],[.96,.5],[.86,.5],[.84,.25],[.81,.03],[0,.03]
    ].map(([r,h])=>new T.Vector2(r*radius,h*height));
    const geometry=new T.LatheGeometry(profile,segments);
    geometry.rotateY(Math.PI/8);
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color:cream,roughness:.82}));
    mesh.position.set(fountainX,y,fountainZ);
    mesh.receiveShadow=true;
    scene.add(mesh);
    const waterGeometry=new T.CircleGeometry(radius*.86,segments,Math.PI/8);
    waterGeometry.rotateX(-Math.PI/2);
    const surface=new T.Mesh(waterGeometry,new T.MeshStandardMaterial({
      color:0x3cbdc7,roughness:.24,metalness:.15
    }));
    surface.position.set(fountainX,y+height*.3,fountainZ);
    scene.add(surface);
  }
  basin(2.26,.16,.29,8);
  cyl(curb,fountainX,.58,fountainZ,.29,.62,.29);
  basin(.95,.82,.24,20);
  cyl(curb,fountainX,1.12,fountainZ,.18,.55,.18);
  basin(.57,1.4,.24,20);
  barriers.push((x,z)=>Math.hypot(x-fountainX,z-fountainZ)<2.38);

  const streams=new T.BufferGeometry();
  const jets=[],positions=[];
  for(let i=0;i<28;i++){
    const a=i*Math.PI*2/28, outer=i%2===0;
    for(let j=0;j<12;j++){
      positions.push(fountainX,1.5,fountainZ);
      jets.push({cos:Math.cos(a),sin:Math.sin(a),offset:j/12+i*.37,outer});
    }
  }
  const position=new T.Float32BufferAttribute(positions,3);
  streams.setAttribute('position',position);
  streams.boundingSphere=new T.Sphere(new T.Vector3(fountainX,1,fountainZ),2.6);
  const spray=new T.Points(streams,new T.PointsMaterial({color:0xdefcf9,size:.068,transparent:true,opacity:.82}));
  scene.add(spray);
  animate.push(t=>{
    for(let j=0;j<jets.length;j++){
      const {cos,sin,offset,outer}=jets[j];
      const phase=t*(outer?.82:1.35)+offset;
      const u=phase-Math.floor(phase);
      const radius=outer?.13+u*1.75:.72+u*.19;
      const y=outer?1.5+Math.sin(u*Math.PI)*1.12-u*1.16:.9-.55*u*u;
      position.setXYZ(j,fountainX+cos*radius,y,fountainZ+sin*radius);
    }
    position.needsUpdate=true;
  });

  const flagX=-16, flagZ=-3.95;
  cyl(curb,flagX,.13,flagZ,.35,.26,.35);
  cyl(0xc3c6c4,flagX,1.98,flagZ,.039,3.78,.039);
  ball(0xe1ac59,flagX,3.89,flagZ,.075,.075,.075);
  block(flagX,flagZ,.34,.34);
  const flagCanvas=document.createElement('canvas');
  flagCanvas.width=256;
  flagCanvas.height=128;
  const ctx=flagCanvas.getContext('2d');
  if(ctx?.fillRect && ctx.beginPath){
    ctx.fillStyle='#fff8ed';
    ctx.fillRect(0,0,256,128);
    ctx.fillStyle='#d92231';
    ctx.fillRect(0,0,64,128);
    ctx.fillRect(192,0,64,128);
    ctx.beginPath();
    leafShape.forEach(([x,z],i)=>ctx[i?'lineTo':'moveTo'](128+x*42,62-z*44));
    ctx.fill();
    ctx.fillRect(126,83,4,28);
    const map=new T.CanvasTexture(flagCanvas);
    map.colorSpace=T.SRGBColorSpace;
    const geometry=new T.PlaneGeometry(1.58,.79,20,8);
    geometry.translate(.79,0,0);
    const flag=new T.Mesh(geometry,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.91}));
    flag.position.set(flagX+.035,3.38,flagZ);
    flag.rotation.y=-.25;
    scene.add(flag);
    const cloth=geometry.attributes.position;
    animate.push(t=>{
      for(let i=0;i<cloth.count;i++){
        const x=cloth.getX(i);
        cloth.setZ(i,x*.14*Math.sin(x*4.8-t*3.6));
      }
      cloth.needsUpdate=true;
      geometry.computeVertexNormals();
    });
  }

  const lotX=-23.35,lotZ=-26.52,asphalt=0x585154;
  box(asphalt,lotX,.015,lotZ,9.2,.03,5.85);
  box(asphalt,-28.13,.012,-23.24,2.5,.024,1.28);
  box(asphalt,-28.15,.009,-18.25,1.56,.018,8.7);
  box(curb,lotX-1.54,.047,lotZ-2.82,6.12,.094,.17);
  for(const side of [-1,1]) box(curb,lotX+side*4.49,.047,lotZ,.16,.094,5.7);
  for(let i=0;i<4;i++) box(white,lotX-4.33+i*2.88,.037,lotZ,.065,.018,4.96);
  box(white,lotX,.036,lotZ+2.49,8.67,.018,.062);
  box(curb,lotX,.075,lotZ-2.22,1.52,.15,.23);

  const chargeX=lotX-2.88, chargeZ=lotZ-2.03;
  box(curb,chargeX,.08,chargeZ,1.11,.16,.58);
  for(const x of [-.31,.31]){
    box(white,chargeX+x,.86,chargeZ,.16,1.54,.37);
    box(red,chargeX+x*.75,.91,chargeZ+.024,.075,1.14,.38);
  }
  box(white,chargeX,1.57,chargeZ,.78,.26,.37);
  box(white,chargeX,.22,chargeZ,.78,.25,.37);
  box('!#97f2dd',chargeX,1.58,chargeZ+.19,.22,.052,.018);
  for(let i=0;i<9;i++){
    const point=j=>[chargeX+.23*Math.cos(j*Math.PI/9),1.31-.84*Math.sin(j*Math.PI/9),chargeZ+.24];
    rod(dark,point(i),point(i+1),.029);
  }
  block(chargeX,chargeZ,.81,.41);
  gardenLight(-28.15,-24.38);

  const car=group(lotX+2.88,0,lotZ);
  car.name='York silver sedan';
  car.rotation.y=Math.PI;
  const silver=0xbfc4ca;
  function shell(sections,color,roughness,metalness) {
    const vertices=[], indices=[];
    for(const [z,y,width,h] of sections){
      vertices.push(-width,y,z,-width*.85,y+h*.7,z,-width*.55,y+h,z,
        width*.55,y+h,z,width*.85,y+h*.7,z,width,y,z);
    }
    for(let i=0;i<sections.length-1;i++) for(let j=0;j<5;j++){
      const a=i*6+j;
      indices.push(a,a+1,a+6,a+1,a+7,a+6);
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide}));
    mesh.castShadow=true;
    car.add(mesh);
  }
  box(silver,0,.46,0,1.66,.4,3.66,car);
  shell([[-1.96,.39,.68,.13],[-1.62,.53,.91,.17],[-.82,.54,.92,.32],
    [.55,.54,.93,.29],[1.52,.48,.9,.21],[1.96,.39,.69,.13]],silver,.34,.44);
  shell([[-.99,.72,.75,.035],[-.5,.79,.71,.51],[.34,.78,.7,.52],[.98,.71,.76,.04]],0x234356,.2,.24);
  for(const side of [-1,1]){
    box(silver,side*.95,.89,.41,.24,.12,.16,car);
    box('!#fff2d9',side*.58,.56,1.83,.39,.055,.10,car).rotation.y=side*.28;
    box('!#d74443',side*.63,.56,-1.85,.36,.065,.11,car).rotation.y=-side*.3;
    for(const z of [-1.17,1.18]){
      cyl(0x242328,side*.83,.32,z,.315,.23,.315,car).rotation.z=Math.PI/2;
      cyl(0x9ba3ad,side*.952,.32,z,.19,.02,.19,car).rotation.z=Math.PI/2;
    }
  }
  box(0x283036,0,.38,1.85,.78,.105,.11,car);
  actions.push({v:car,label:'Drive',drive:true});
  return {car,charger:[chargeX,chargeZ],parking:[-21.15,-24.25],garden:[-16,-25],plaza:[-13,-9.35]};
}
