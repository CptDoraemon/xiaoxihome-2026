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
  const flushed=Array(8).fill(-10);
  zone('Fountain pigeons',-16,-8.92,6,8,12,(t,i,p)=>{
    const home=i*tau/8+.13*sin(i*4),a=home+.094*sin(.91*t+i);
    const near=abs(p.y)<1&&hypot(p.x+16-3.4*cos(a),p.z+8.92-3.4*sin(a))<1.8;
    if(near&&t-flushed[i]>4.5)flushed[i]=t;
    const phase=Math.min(1,Math.max(0,(t-flushed[i])/4.2));
    const lift=sin(Math.PI*phase),angle=a+tau*phase;
    const r=3.4+.13*sin(i+1.7*t)+.68*lift;
    const flap=lift>0?sin(23*t+i):0;
    const peck=lift>0?0:Math.max(0,sin(4*t+i))**4;
    body.position.set(-16+r*cos(angle),.057+lift*2.68,-8.92+r*sin(angle));
    body.rotation.y=-angle+(lift>0?0:1.25*sin(.83*t+i));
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
      piece(0xee7846,.046*k,.047,.028*k*sin(t*8),.017,.044,.022);
      piece(0xffb446,.069*k,.287-.15*peck,.142+.077*peck,.012,.013,.012);
    }
  });
  function goose(t,i,p,swim,west=false){
    const a=t*(swim?.19:.28)+i*tau/4;
    const x=swim?(west?-42:-11)+1.3*cos(a):-3.06+.85*cos(a);
    const z=swim?(west?-12:55)+3.1*sin(a):57.1+.95*sin(a);
    const alert=!swim&&abs(p.y)<1&&hypot(p.x-x,p.z-z)<2.2;
    const neck=swim||alert?.12:.48+.73*Math.sin(.79*t+2*i)**6;
    body.position.set(x,swim?-.79+.032*sin(t*3+i):.042,z);
    body.rotation.y=alert?Math.atan2(p.x-x,p.z-z):Math.atan2(-(swim?1.3:.85)*sin(a),(swim?3.1:.95)*cos(a));
    body.updateMatrix();
    piece(0x917967,0,.22,0,.193,.16,.346);
    piece(cream,0,.209,-.25,.126,.087,.159);
    piece(steel,0,.30+.20*cos(neck),.19+.20*sin(neck),.062,.239,.061,neck);
    const h=.30+.40*cos(neck),b=.19+.40*sin(neck);
    piece(steel,0,h,b,.096,.091,.117);
    piece(steel,0,h-.015,b+.125,.054,.033,.079);
    for(const k of [-1,1]){
      piece(cream,.075*k,h-.026,b,.024,.047,.079);
      piece(0x554a46,.135*k,.254,-.058,.076,.105,.279);
      piece(steel,.071*k,.073,k*.063*sin(t*6+i),.032,.088,.049);
    }
  }
  zone('Landing geese',-2,57,3,4,11,(t,i,p)=>goose(t,i,p,false));
  zone('Swimming geese',-11,55,5,4,11,(t,i,p)=>goose(t,i,p,true));
  function refresh(eye,t,p){for(const update of zones)update(eye,t,p)}
  zone('York waterfront Canada geese',-42,-12,5,4,11,(t,i,p)=>goose(t+4,i,p,true,true));
  return refresh;
}
