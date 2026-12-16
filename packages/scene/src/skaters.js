import {personalSpace} from './neighbours.js';
import {steel,white,tau} from './palette.js';

// One moving batch. Each skater has a local pose and follows the same oval,
// a fixed phase apart, so the group always leaves a lane down the middle.
export function skaters(T,scene,animate,tracks){
  const coats=[0xcd204d,0x1f5cc9,0x009074,0xe78821,0x923fba];
  const pieces=17;
  const mesh=new T.InstancedMesh(new T.DodecahedronGeometry(),new T.MeshStandardMaterial({roughness:.87}),pieces*coats.length);
  mesh.name='City Hall skaters';
  mesh.boundingSphere=new T.Sphere(new T.Vector3(-16,1,21),8);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);
  const pose=new T.Object3D(),body=new T.Object3D(),matrix=new T.Matrix4(),color=new T.Color();
  const skaters=personalSpace(coats.length,.6);
  const lane=coats.map(()=>0);
  let index,first=true;
  function piece(c,x,y,z,w,h,d,roll=0,pitch=0){
    pose.position.set(x,y,z);
    pose.scale.set(w,h,d);
    pose.rotation.set(pitch,0,roll);
    pose.updateMatrix();
    mesh.setMatrixAt(index,matrix.multiplyMatrices(body.matrix,pose.matrix));
    if(first)mesh.setColorAt(index,color.set(c));
    index++;
  }
  function frame(t,player){
    const onIce=player&&Math.abs(player.x+16)<7&&Math.abs(player.z-21)<4;
    tracks[5].set(onIce?player.x+23:100,onIce?25-player.z:100);
    mesh.visible=!player||!Number.isFinite(player.x)||Math.hypot(player.x+16,player.z-21)<98;
    if(!mesh.visible)return;
    index=0;
    for(let i=0;i<coats.length;i++){
      const a=t*.54+i*tau/coats.length,step=Math.sin(t*4.32+i),coat=coats[i];
      const face=[0xf6bc86,0xc27651,0x945538][i%3];
      const dx=5.64*Math.cos(a),dz=2.93*Math.sin(a);
      // Pick a passing side once per encounter, avoiding a sudden lane
      // reversal as the visitor crosses the oval.
      let offset=0;
      if(onIce){
        const x=player.x+16,z=player.z-21;
        const range=Math.hypot(x-dx,z-dz);
        if(range<2.1){
          if(!lane[i])lane[i]=Math.hypot(x/5.64,z/2.93)>.96?-1:.77;
          offset=lane[i]*(1-T.MathUtils.smoothstep(range,.72,2.1));
        }else lane[i]=0;
      }else lane[i]=0;
      const scale=1+offset/Math.hypot(dx,dz);
      body.position.set(-16+dx*scale,.069,21+dz*scale);
      skaters.track(i,body.position);
      tracks[i].set(body.position.x+23,25-body.position.z);
      body.rotation.y=Math.atan2(-5.64*Math.sin(a),2.93*Math.cos(a));
      body.scale.setScalar(i===3?.79:.94);
      body.updateMatrix();
      piece(coat,0,.76,.06,.239,.33,.2,.09*step,.24);
      piece(white,0,.992,.102,.21,.078,.184);
      piece(face,0,1.16,.13,.194,.204,.195);
      piece(coat,0,1.293,.092,.221,.14,.224);
      piece(white,0,1.425,.09,.073,.079,.073);
      for(const side of [-1,1]){
        const push=Math.max(0,side*step),x=side*(.105+.15*push);
        piece(steel,x*.76,.344,-.105*push,.089,.294,.102,side*.29*push,.45*push);
        piece(steel,x,.114+.075*push,.02-.22*push,.107,.084,.176);
        piece(white,x,.049+.075*push,.02-.22*push,.034,.038,.173);
        piece(coat,side*.295,.861+.055*step*side,.055,.243,.087,.09,side*(-.31+.28*side*step));
        piece(steel,side*.52,.793+.12*step*side,.06,.081,.092,.093);
        piece(steel,side*.072,1.16,.301,.022,.031,.022);
      }
    }
    first=false;
    mesh.instanceMatrix.needsUpdate=true;
  }
  frame(0);
  animate.push(frame);
  return skaters;
}
