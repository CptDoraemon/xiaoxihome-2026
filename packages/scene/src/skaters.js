import {rinkZ,halfIce} from './civic.js';
import {personalSpace} from './neighbours.js';
import {steel,white,tau} from './palette.js';

// Bounded independent changes of pace keep the skaters in order. Vary
// each line through the turns, then face the tangent of the actual path.
export function skaters(T,scene,animate,tracks){
  const coats=[0xcd204d,0x1f5cc9,0x009074,0xe78821,0x923fba];
  const pieces=17;
  const mesh=new T.InstancedMesh(new T.DodecahedronGeometry(),new T.MeshStandardMaterial({roughness:.87}),pieces*coats.length);
  mesh.name='City Hall skaters';
  mesh.boundingSphere=new T.Sphere(new T.Vector3(-16,1,rinkZ),8);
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
    const onIce=player&&Math.abs(player.x+16)<7&&Math.abs(player.z-rinkZ)<halfIce;
    tracks[5].set(onIce?player.x+23:100,onIce?(rinkZ+halfIce-player.z)*4/halfIce:100);
    mesh.visible=!player||!Number.isFinite(player.x)||Math.hypot(player.x+16,player.z-rinkZ)<98;
    if(!mesh.visible)return;
    index=0;
    for(let i=0;i<coats.length;i++){
      const phase=1.91*i,f=.57+.089*i,g=.31+.046*i;
      const a=t*.49+i*tau/coats.length+.25*Math.sin(f*t+phase)+.11*Math.cos(g*t-phase);
      const speed=.49+.25*f*Math.cos(f*t+phase)-.11*g*Math.sin(g*t-phase);
      const glide=.5+.5*Math.sin(t*.93+phase);
      const step=Math.sin(t*(3.6+.31*i)+i)*(.25+.75*glide),coat=coats[i];
      const face=[0xf6bc86,0xc27651,0x945538][i%3];
      const wobble=t*(.72+.051*i)+phase;
      const r=.84+.125*Math.sin(wobble)+.055*Math.cos(2*a+phase);
      const dr=.125*(.72+.051*i)*Math.cos(wobble)-.11*speed*Math.sin(2*a+phase);
      const dx=5.64*r*Math.cos(a),dz=2.43*r*Math.sin(a);
      // Pick a passing side once per encounter, avoiding a sudden lane
      // reversal as the visitor crosses the oval.
      let offset=0;
      if(onIce){
        const x=player.x+16,z=player.z-rinkZ;
        const range=Math.hypot(x-dx,z-dz);
        if(range<2.1){
          if(!lane[i])lane[i]=x*dx+z*dz>=dx*dx+dz*dz?-1:.84;
          // Resolve the closest point on the radial passing line. A changing
          // radius can move across the visitor after a lane was chosen.
          const length=Math.hypot(dx,dz);
          const along=(x*dx+z*dz)/length-length;
          const across=(x*dz-z*dx)/length;
          const clearance=Math.sqrt(Math.max(0,.74**2-across**2));
          const sign=Math.sign(lane[i]);
          offset=sign*Math.max(Math.abs(lane[i])*(1-T.MathUtils.smoothstep(range,.72,2.1)),
            clearance+sign*along*(1-T.MathUtils.smoothstep(Math.abs(across),.72,1.6)));
        }else lane[i]=0;
      }else lane[i]=0;
      const scale=1+offset/Math.hypot(dx,dz);
      body.position.set(-16+dx*scale,.069,rinkZ+dz*scale);
      skaters.track(i,body.position);
      tracks[i].set(body.position.x+23,(rinkZ+halfIce-body.position.z)*4/halfIce);
      body.rotation.y=Math.atan2(5.64*(dr*Math.cos(a)-r*speed*Math.sin(a)),
        2.43*(dr*Math.sin(a)+r*speed*Math.cos(a)));
      if(i===2)body.rotation.y+=tau*T.MathUtils.smoothstep(t%21,8,9.6);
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
