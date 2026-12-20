// Keep the full bounds and original batch objects. Only change the length
// of the visible prefix, so walking back never uploads another matrix.
function rank(mesh){
  const a=mesh.instanceMatrix.array,b=mesh.instanceColor.array;
  const count=mesh.count;
  const size=new Float32Array(count);
  for(let j=0;j<count;j++){
    const i=j*16;
    const x=Math.hypot(a[i],a[i+1],a[i+2]);
    const y=Math.hypot(a[i+4],a[i+5],a[i+6]);
    const z=Math.hypot(a[i+8],a[i+9],a[i+10]);
    size[j]=Math.sqrt(Math.max(x*y,x*z,y*z));
  }
  const order=Array.from(size.keys()).sort((i,j)=>size[j]-size[i]);
  const matrices=a.slice(),colors=b.slice();
  for(let k=0;k<count;k++){
    const j=order[k];
    a.set(matrices.subarray(16*j,16*j+16),16*k);
    b.set(colors.subarray(3*j,3*j+3),3*k);
  }
  return Float32Array.from(order,i=>size[i]);
}

export function distanceDetail({T,scene}){
  const batches=[],planes=[],sphere=new T.Sphere(),last=new T.Vector3(0,1e4,0);
  let previous=0;
  scene.updateMatrixWorld(true);
  scene.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.frustumCulled||mesh.layers.mask!==1)return;
    for(let g=mesh;g;g=g.parent){
      if(['红纸碗','Yangtze main span','Island explorer','民众乐园轿厢','Route 1','Route 64','武汉轮渡','电车前窗','64 路二楼前排'].includes(g.name))return;
    }
    if(mesh.material.map&&mesh.geometry.type==='PlaneGeometry'){
      if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();
      planes.push(mesh);
    }
    if(!mesh.isInstancedMesh||!mesh.instanceColor||mesh.instanceMatrix.usage!==T.StaticDrawUsage)return;
    if(!['BoxGeometry','CylinderGeometry','DodecahedronGeometry','SphereGeometry','TorusGeometry'].includes(mesh.geometry.type))return;
    // Keep indexed animations (including food, bridge lamps and foliage)
    // out of the sorted static batches.
    if(mesh.userData.regional||!mesh.count)return;
    if(!mesh.boundingSphere)mesh.computeBoundingSphere();
    batches.push({mesh,sizes:rank(mesh)});
  });
  return function detail(camera,low){
    const eye=camera.position;
    const zoom=Math.min(2.5,Math.max(.65,camera.projectionMatrix.elements[5]/1.6));
    const threshold=(low ? .012 : .007)/zoom;
    if(last.distanceToSquared(eye)<.36&&Math.abs(previous-threshold)<.0002)return;
    last.copy(eye);
    previous=threshold;
    for(const {mesh,sizes} of batches){
      sphere.copy(mesh.boundingSphere).applyMatrix4(mesh.matrixWorld);
      const d=eye.distanceTo(sphere.center)-sphere.radius;
      const worldRadius=mesh.boundingSphere.radius;
      const scale=worldRadius>0?sphere.radius/worldRadius:1;
      const limit=Math.max(0,d-8)*threshold;
      let lo=0,hi=sizes.length;
      while(lo<hi){
        const m=(lo+hi)>>1;
        if(sizes[m]*scale>=limit)lo=m+1;else hi=m;
      }
      mesh.count=lo;
      mesh.layers.mask=lo?1:0;
    }
    for(const mesh of planes){
      sphere.copy(mesh.geometry.boundingSphere).applyMatrix4(mesh.matrixWorld);
      const reach=12+sphere.radius*(low?26:38)*zoom;
      mesh.layers.mask=eye.distanceToSquared(sphere.center)<reach*reach?1:0;
    }
  };
}

// Allocate textures and draw the arrival neighbourhood from both sides.
// Render into a small private target and restore the renderer before yielding
// so the flight, cancellation and the loading overlay remain independent.
export async function prepareCity(city,renderer,alive,waitForDraws,T){
  const textures=new Set();
  city.scene.traverse(o=>{
    if(o.material?.map?.image)textures.add(o.material.map);
  });
  let count=0;
  for(const texture of textures){
    if(!alive())return;
    renderer.initTexture(texture);
    if(++count%96===0)await new Promise(requestAnimationFrame);
  }
  if(!alive())return;
  const camera=new T.PerspectiveCamera(102,1.25,.08,530);
  const target=new T.WebGLRenderTarget(48,40);
  const [x,z]=city.places['湖景住宅'];
  try{
    camera.position.set(x,34,z);
    camera.lookAt(0,2,0);
    if(renderer.compileAsync){
      let deadline;
      try{
        await Promise.race([renderer.compileAsync(city.scene,camera),
          new Promise(resolve=>{deadline=setTimeout(resolve,3500)})]);
      }finally{clearTimeout(deadline)}
    }
    for(let i=0;i<4;i++){
      if(!alive())return;
      camera.rotation.set(-.32,i*Math.PI/2,0,'YXZ');
      const before=renderer.getRenderTarget();
      try{
        renderer.setRenderTarget(target);
        renderer.render(city.scene,camera);
      }finally{renderer.setRenderTarget(before)}
      await new Promise(requestAnimationFrame);
    }
    if(alive())await waitForDraws(renderer.getContext());
  }finally{target.dispose()}
}
