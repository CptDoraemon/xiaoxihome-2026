// Distance is radial rather than just depth. The custom perspective lenses
// include off-axis film offsets, including during the portrait introduction.
function rangeShader(material){
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-lake-range';
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    const signature=/void\s+main\s*\(\s*(?:void)?\s*\)/;
    shader.vertexShader='varying vec3 lakeView;\n'+shader.vertexShader.replace(signature,'void lakeVertex()')+`
      void main(){
        lakeVertex();
        vec2 scale=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
        lakeView=vec3((gl_Position.xy+projectionMatrix[2].xy*gl_Position.w)/scale,gl_Position.w);
      }`;
    shader.fragmentShader='varying vec3 lakeView;\n'+shader.fragmentShader.replace(signature,'void lakeFragment()')+`
      void main(){
        float range2=dot(lakeView,lakeView);
        if(range2>344.*344.){
          float threshold=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
          if(sqrt(range2)>=344.+36.*threshold)discard;
        }
        lakeFragment();
      }`;
  };
}

export function viewRange(T,scene){
  const parts=[],materials=new Set(),sphere=new T.Sphere();
  scene.traverse(object=>{
    if(!object.geometry||object.userData.horizon)return;
    const material=object.material;
    if(!materials.has(material)){
      materials.add(material);
      rangeShader(material);
    }
    // Regional instances already have a box test and sorted detail levels.
    // Other moving batches with hand-set bounds use those conservative bounds.
    if(object.userData.regional||(!object.frustumCulled&&!object.boundingSphere))return;
    const local=object.isInstancedMesh?object:object.geometry;
    if(!local.boundingSphere)local.computeBoundingSphere();
    parts.push({object,local,mask:object.layers.mask});
  });
  return eye=>{
    scene.updateMatrixWorld();
    for(const {object,local,mask} of parts){
      sphere.copy(local.boundingSphere).applyMatrix4(object.matrixWorld);
      object.layers.mask=eye.distanceToSquared(sphere.center)>(380+sphere.radius)**2?0:mask;
    }
  };
}
