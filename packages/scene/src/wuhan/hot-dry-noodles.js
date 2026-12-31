const {PI,sin,cos,sqrt,max,min}=Math;
const tau=2*PI;
const clamp=t=>max(0,min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const surface=(x,z)=>.213-1.26*(x*x+z*z);
export const mixSeconds=3.6;

// Batch the strands into one indexed mesh. Carry the cross section along
// the tangent, including over the tight bend at the tips of the chopsticks.
function strands(T,parent,name,count,steps,radius){
  const sides=6,n=count*(steps+1)*sides;
  const geometry=new T.BufferGeometry(),index=[];
  const attribute=()=>new T.BufferAttribute(new Float32Array(n*3),3);
  const pos=attribute(),normal=attribute(),color=attribute();
  geometry.setAttribute('position',pos);
  geometry.setAttribute('normal',normal);
  geometry.setAttribute('color',color);
  for(let i=0;i<count;i++)for(let j=0;j<=steps;j++)for(let k=0;k<sides;k++){
    const offset=(i*(steps+1)+j)*sides;
    const a=offset+k,b=offset+(k+1)%sides;
    if(j<steps)index.push(a,b,a+sides,b,b+sides,a+sides);
    const shade=.87+.105*sin(i*13.4)+.025*cos(.63*j+i);
    color.setXYZ(a,shade,shade,shade);
  }
  geometry.setIndex(index);
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.48}));
  mesh.name=name;
  parent.add(mesh);
  const path=Array.from({length:steps+1},()=>new T.Vector3());
  const tangent=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),v=new T.Vector3();
  const section=Array.from({length:sides},(_,i)=>[cos(tau*i/sides),sin(tau*i/sides)]);
  function shape(sample,active=count){
    geometry.setDrawRange(0,active*steps*sides*6);
    let at=0;
    for(let i=0;i<active;i++){
      for(let j=0;j<=steps;j++)sample(path[j],i,j/steps);
      for(let j=0;j<=steps;j++){
        const p=path[j];
        tangent.subVectors(path[min(j+1,steps)],path[max(0,j-1)]).normalize();
        if(!j)x.set(1,0,0);
        y.crossVectors(tangent,x);
        if(y.lengthSq()<.0001)y.crossVectors(tangent,x.set(0,1,0));
        y.normalize();
        x.crossVectors(y,tangent);
        for(const [u,w] of section){
          v.copy(x).multiplyScalar(u).addScaledVector(y,w);
          normal.setXYZ(at,v.x,v.y,v.z);
          pos.setXYZ(at++,p.x+radius*v.x,p.y+radius*v.y,p.z+radius*v.z);
        }
      }
    }
    pos.needsUpdate=normal.needsUpdate=true;
  }
  return {mesh,shape};
}

function toppings({T},bowl){
  // Spring onion rings, diced pickled radish, red chilli and sesame seeds.
  const groups=[
    [new T.TorusGeometry(.006,.0026,5,10),28,[0x438122,0x79b92c,0xa1ce47],-.097,.046],
    [new T.BoxGeometry(.016,.013,.013),24,[0xbb5822,0xf3a131,0xd57024],.098,.015],
    [new T.BoxGeometry(.01,.008,.013),15,[0xb52b12,0xe94816],.064,-.089],
    [new T.SphereGeometry(1,6,4).scale(.0042,.0018,.0023),49,[0xffedbd,0xffd591],0,0]
  ].map(([geometry,count,palette,cx,cz],kind)=>{
    const mesh=new T.InstancedMesh(geometry,new T.MeshStandardMaterial(),count);
    const bits=[];
    for(let i=0;i<count;i++){
      const a=2.4*i+kind,r=sqrt((i+.5)/count),s=kind===3 ? .137 : .052;
      const x=cx+s*r*cos(a),z=cz+s*r*sin(a);
      const b=a+1.27+1.82*sin(i);
      bits.push({x,z,u:.148*r*cos(b),v:.148*r*sin(b),a});
      mesh.setColorAt(i,new T.Color(palette[i%palette.length]));
    }
    bowl.add(mesh);
    return {mesh,bits,kind};
  });
  const item=new T.Object3D();
  return mix=>{
    for(const {mesh,bits,kind} of groups){
      for(const [i,bit] of bits.entries()){
        const {x,z,u,v,a}=bit;
        const f=ease(mix*1.32-.32*(i%7)/6);
        const px=x+(u-x)*f,pz=z+(v-z)*f;
        item.position.set(px,surface(px,pz)+.009+.004*cos(a),pz);
        item.rotation.set((kind===0?PI/2:0)+.39*sin(a),a+f,.25*cos(a));
        item.scale.setScalar(.91+.21*sin(i*3.61));
        item.updateMatrix();
        mesh.setMatrixAt(i,item.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
  };
}

export function hotDryNoodles(kit,bowl){
  const {T,ball,group}=kit;
  // Only the plain mound is needed when the bowl is small on screen.
  const detail=new T.LOD(),near=new T.Group();
  detail.addLevel(near,0);
  detail.addLevel(new T.Group(),8,.15);
  bowl.add(detail);
  const bed=strands(T,near,'碗里面条',42,36,.0053);
  // Curl the ends under the mound at the rim. Each pass crosses the
  // preceding strands at a different angle and depth.
  bed.shape((p,i,t)=>{
    const a=i*2.4,b=t*tau*.91+a*.37;
    const outer=i<16;
    const r=outer ? .108+.055*(i%8)/7 : .059+.082*(i%13)/12;
    const u=r*cos(b)+.013*sin(4*b+a);
    const v=(outer ? r-.018 : (.177-r)*.55)*sin(b)+.012*cos(5*b-a)+(outer ? .018 : .046)*sin(3*a);
    const k=min(1,.17/Math.hypot(u,v));
    const x=(u*cos(a)-v*sin(a))*k,z=(u*sin(a)+v*cos(a))*k;
    const y=surface(x,z)+.005*sin(7*b+a)-.003*(i%4)-.016*ease(1-10*min(t,1-t));
    p.set(x,y,z);
  });
  const base=new T.Mesh(new T.SphereGeometry(1,32,12),new T.MeshStandardMaterial());
  base.scale.set(.176,.04,.176);
  base.position.y=.153;
  bowl.add(base);
  const garnish=toppings(kit,near);
  const paste=group(0,.216,0,bowl);
  ball(0xa5521d,0,0,0,.075,.017,.068,paste);
  for(let i=0;i<8;i++){
    const a=i*2.4;
    ball(i%3?0xad591e:0xc47025,.054*cos(a),-.004,.05*sin(a),.028,.014,.049,paste).rotation.y=a;
  }
  const sticks=group(0,0,0,bowl);
  sticks.name='拌面筷尖';
  const pair=[-1,1].map(side=>{
    const stick=group(0,0,0,sticks);
    const shaft=new T.Mesh(new T.CylinderGeometry(.009,.0046,.565,8),
      new T.MeshStandardMaterial({color:0xe6ad62}));
    shaft.position.y=.2825;
    stick.add(shaft);
    for(const h of [.394,.412,.492])kit.cyl(0x963d20,0,h,0,.0089,.008,.0089,stick);
    return {side,stick};
  });
  const up=new T.Vector3(0,1,0),direction=new T.Vector3();
  const picked=strands(T,bowl,'挑起的面条',10,32,.005);
  picked.mesh.frustumCulled=false;
  for(const name of ['position','normal'])picked.mesh.geometry.attributes[name].setUsage(T.DynamicDrawUsage);
  const points=Array.from({length:9},()=>new T.Vector3());
  const curve=new T.CatmullRomCurve3(points);
  const plain=new T.Color(0xffdf84),coated=new T.Color(0xdf8732);
  // The end of each fold is the next pick-up point.
  const folds=[[-.056,.018,.213],[.033,-.026,.259],[-.046,.024,.235],[.025,.012]];
  let previous=-1;
  return (pour,mix,eating,bite)=>{
    const cycle=min(2,Math.floor(mix*3)),t=mix*3-cycle;
    const [start,z0,height]=folds[cycle],[end,z1]=folds[cycle+1];
    const pinch=ease((t-.05)/.12)*(1-ease((t-.8)/.13));
    const rise=ease((t-.14)/.34)*(1-ease((t-.53)/.34));
    const fold=ease((t-.26)/.5);
    const coat=eating?1:(cycle+fold)/3;
    paste.visible=pour>.2&&coat<1;
    paste.scale.setScalar(max(.001,ease((pour-.2)*2)*(1-coat)));
    if(coat!==previous){
      previous=coat;
      bed.mesh.material.color.copy(plain).lerp(coated,coat);
      base.material.color.copy(bed.mesh.material.color).multiplyScalar(.39);
      garnish(coat);
    }
    sticks.visible=eating||mix>0;
    picked.mesh.visible=eating?bite>.025:rise>.012;
    if(!sticks.visible)return;
    const lift=eating ? .222*bite : height*rise;
    const x=eating?-.008:start+(end-start)*fold;
    const z=eating ? .022+.098*bite : z0+(z1-z0)*fold;
    const y=.191+lift;
    sticks.position.set(x,y+(eating ? 0 : .045*(1-pinch)),z);
    const slope=.216-.24*lift;
    for(const {stick,side} of pair){
      stick.position.z=side*(eating ? .009 : .024-.016*pinch);
      direction.set(.408,slope,.354+side*.048).normalize();
      stick.quaternion.setFromUnitVectors(up,direction);
    }
    if(!picked.mesh.visible)return;
    picked.mesh.material.color.copy(plain).lerp(coated,min(1,coat+.12));
    // Every strand folds over the pinched tips. Its two ends trail with
    // gravity until either they reach the bowl or their free length runs out.
    picked.shape((p,i,f)=>{
      if(!f){
        const a=2.4*i+cycle,px=x+.009+i*.0056,pz=z+(px-x)*.354/.408;
        const top=y+.009+(px-x)*slope/.408+.003*sin(a);
        points[4].set(px,top,pz);
        for(const s of [-1,1]){
          const length=eating ? .13+.04*sin(a+s) : .244+.065*sin(a+s);
          const drop=min(length,top-.177);
          const slack=1-drop/length;
          const rootX=px+.04*sin(a*3+s)*slack-(end-start)*.42*sin(PI*fold)*(eating?0:1);
          const rootZ=pz+s*(.023+.052*slack);
          points[4+s].set(px-s*.006,top-.008,pz+s*.018);
          for(let j=2;j<=4;j++){
            const u=(j-1)/3;
            const sway=.012*sin(a+j*2+s)*sin(PI*u);
            points[4+s*j].set(px+(rootX-px)*u+sway-s*.008,top-drop*u,
              pz+s*.018+(rootZ-pz-s*.018)*u+.009*cos(a+j+s));
          }
        }
      }
      curve.getPoint(f,p);
    },eating?5:10);
  };
}
