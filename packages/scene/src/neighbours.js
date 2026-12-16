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
  function piece(c,x,y,z,w,h,d,pitch=0){
    part.position.set(x,y,z);
    part.scale.set(w,h,d);
    part.rotation.x=pitch;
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
  const coats=[0xe85335,0x088d86,0x426bc3,0xffba34,0x9447a3];
  const students=personalSpace(coats.length,.56),side=coats.map(()=>0);
  zone('York students',-16,-9.35,5,5,16,(t,i,p)=>{
    const a=.37*t+i*tau/5,r=3.46;
    const x=-16+r*cos(a),z=-9.35+r*sin(a);
    const gap=hypot(p.x-x,p.z-z);
    if(gap>=1.8||abs(p.y)>1)side[i]=0;
    else if(!side[i])side[i]=hypot(p.x+16,p.z+9.35)>r?-1:1;
    const offset=.76*(1-T.MathUtils.smoothstep(gap,.36,1.8))*side[i];
    const step=sin(a*r*tau/1.16),coat=coats[i],skin=[0xf1b589,0xa96743,0xd58f65][i%3];
    body.position.set(x+offset*cos(a),.04,z+offset*sin(a));
    students.track(i,body.position);
    body.rotation.y=-a;
    body.updateMatrix();
    piece(coat,0,.78,0,.235,.342,.172);
    piece(cream,0,1.01,.01,.21,.064,.19);
    piece(skin,0,1.18,.014,.19,.202,.182);
    piece(i%2?steel:0x703f32,0,1.29,-.034,.216,.154,.212);
    piece(steel,0,.81,-.18,.2,.24,.113);
    piece(cream,0,.78,-.267,.106,.036,.025);
    for(const k of [-1,1]){
      const swing=k*step;
      piece(steel,k*.104,.326,.104*swing,.089,.295,.094,-.43*swing);
      piece(0x50373a,k*.104,.092+.085*Math.max(0,-k*cos(a*r*tau/1.16)),.213*swing+.037,.1,.078,.16);
      piece(coat,k*.24,.81,-.091*swing,.083,.236,.093,.46*swing);
      piece(skin,k*.24,.61,-.19*swing,.072,.083,.081);
      piece(steel,k*.071,1.18,.171,.022,.027,.017);
    }
  });
  function goose(t,i,p,swim){
    const a=t*(swim?.19:.28)+i*tau/4;
    const x=swim?-11+1.3*cos(a):-3.06+.85*cos(a);
    const z=swim?55+3.1*sin(a):57.1+.95*sin(a);
    const alert=!swim&&abs(p.y)<1&&hypot(p.x-x,p.z-z)<2.2;
    const neck=swim||alert?.12:.92+.32*sin(t*3+i);
    body.position.set(x,swim?-.79+.032*sin(t*3+i):.042,z);
    body.rotation.y=Math.atan2(-(swim?1.3:.85)*sin(a),(swim?3.1:.95)*cos(a));
    body.updateMatrix();
    piece(0x917967,0,.22,0,.193,.16,.346);
    piece(cream,0,.209,-.25,.126,.087,.159);
    piece(steel,0,.32+.15*cos(neck),.21+.15*sin(neck),.061,.19,.06,neck);
    const h=.32+.31*cos(neck),b=.21+.31*sin(neck);
    piece(steel,0,h,b,.096,.091,.117);
    piece(steel,0,h-.015,b+.125,.054,.033,.079);
    for(const k of [-1,1]){
      piece(cream,.077*k,h-.021,b,.018,.046,.063);
      piece(0x554a46,.135*k,.254,-.058,.076,.105,.279);
      piece(steel,.071*k,.073,k*.063*sin(t*6+i),.032,.088,.049);
    }
  }
  zone('Landing geese',-2,57,3,4,11,(t,i,p)=>goose(t,i,p,false));
  zone('Swimming geese',-11,55,5,4,11,(t,i,p)=>goose(t,i,p,true));
  function refresh(eye,t,p){for(const update of zones)update(eye,t,p)}
  refresh.blocks=students.blocks;
  return refresh;
}
