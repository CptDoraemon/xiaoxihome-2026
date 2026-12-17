import {rinkZ,halfIce} from './civic.js';
// Reflect only the local plaza, skaters and visitor. Layer 2 excludes the
// ice itself, lake, sky and unrelated scenery from the extra render.
export function iceReflection(T,scene,ice,player,sky,sun){
  const plane=ice.position.y;
  const mirror=new T.PerspectiveCamera();
  const reflected=new T.WebGLRenderTarget(1,1);
  const uniforms=ice.material.uniforms;
  uniforms.reflectionMap.value=reflected.texture;
  const bounds=new T.Box3(new T.Vector3(-29,plane,5),new T.Vector3(-3,14,30));
  const batches=[],transform=new T.Matrix4(),scale=new T.Vector3();
  for(const mesh of scene.children){
    if(!mesh.isInstancedMesh||!mesh.boundingBox?.intersectsBox(bounds))continue;
    mesh.layers.enable(2);
    // Studio batches are sorted largest first. Retain lit lettering and
    // facade silhouettes, skip small flowers, paving trim and hardware.
    if(mesh.material.isMeshBasicMaterial)continue;
    let limit=0;
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,transform);
      scale.setFromMatrixScale(transform);
      if(Math.max(scale.x,scale.y,scale.z)<.62)break;
      limit++;
    }
    batches.push({mesh,limit,previous:0});
  }
  scene.getObjectByName('City Hall skaters').layers.enable(2);
  player.traverse(part=>part.layers.enable(2));
  sky.layers.enable(2);
  sun.layers.enable(2);
  const rinkArea=new T.Box3(new T.Vector3(-23,plane,rinkZ-halfIce),new T.Vector3(-9,plane,rinkZ+halfIce));
  const frustum=new T.Frustum(),matrix=new T.Matrix4();
  const clip=[new T.Plane(new T.Vector3(0,1,0),-plane)];
  const clear=new T.Color(),invertUp=new T.Vector3(1,-1,1);
  return {
    render(renderer,camera,width,height){
      const eye=camera.position,distance=rinkArea.distanceToPoint(eye);
      uniforms.reflectionAmount.value=0;
      if(eye.y<=plane||distance>=42||!camera.layers.test(ice.layers))return;
      camera.updateMatrixWorld();
      matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      if(!frustum.setFromProjectionMatrix(matrix).intersectsBox(rinkArea))return;
      // Reflect both the world Y axis and the camera's local up vector.
      // Flipping texture V in the ice material restores the original view.
      mirror.copy(camera,false);
      mirror.layers.set(2);
      matrix.makeScale(1,-1,1).multiply(camera.matrixWorld);
      matrix.scale(invertUp);
      matrix.elements[13]+=2*plane;
      matrix.decompose(mirror.position,mirror.quaternion,mirror.scale);
      mirror.projectionMatrix.elements[9]*=-1;
      mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
      reflected.setSize(Math.max(1,width>>1),Math.max(1,height>>1));
      const oldPlanes=renderer.clippingPlanes,oldBackground=scene.background;
      const refresh=renderer.shadowMap.needsUpdate,alpha=renderer.getClearAlpha();
      renderer.getClearColor(clear);
      try{
        for(const batch of batches){
          batch.previous=batch.mesh.count;
          batch.mesh.count=Math.min(batch.previous,batch.limit);
        }
        renderer.shadowMap.needsUpdate=false;
        renderer.clippingPlanes=clip;
        scene.background=null;
        renderer.setClearColor(0,0);
        renderer.setRenderTarget(reflected);
        renderer.render(scene,mirror);
      }finally{
        for(const batch of batches)batch.mesh.count=batch.previous;
        renderer.clippingPlanes=oldPlanes;
        renderer.shadowMap.needsUpdate=refresh;
        renderer.setClearColor(clear,alpha);
        scene.background=oldBackground;
      }
      uniforms.reflectionAmount.value=1-T.MathUtils.smoothstep(distance,20,42);
    },
    dispose(){reflected.dispose()}
  };
}
