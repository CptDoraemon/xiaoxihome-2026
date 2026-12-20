// Bake the office bays into one draw. A tenant occupies adjacent bays,
// so the skyline reads as rooms instead of an even checkerboard.
export function officeWindows(T,scene){
  const panes=[],pose=new T.Object3D();
  const colors=[0xffdc9e,0xffebbd,0xbadfe9,0xf3f0d6,0xffc97b].map(c=>new T.Color(c));
  let seed=714;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function add(root,y,w,d,floors,pitch,bays){
    root.updateWorldMatrix(true,false);
    for(let level=0;level<floors;level++){
      const occupied=random();
      if(occupied<.12)continue;
      for(let side=0;side<4;side++){
        const step=(side%2?d:w)/bays;
        const angle=side*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);
        const offset=(side%2?w:d)/2+.035;
        for(let j=0;j<bays;){
          const end=Math.min(bays,j+1+Math.floor(random()*3));
          const lit=random()<.21+.47*occupied;
          const color=colors[Math.floor(random()*colors.length)];
          for(;j<end;j++){
            if(!lit)continue;
            const edge=j===0||j===bays-1;
            const u=(j+.5-bays/2)*step+(edge?Math.sign(bays/2-j)*.11:0);
            pose.position.set(c*u+s*offset,y+(level+.45)*pitch,c*offset-s*u);
            pose.rotation.y=angle;
            pose.scale.set(step-(edge?.43:.2),pitch-.36,1);
            pose.updateMatrix();
            panes.push([pose.matrix.clone().premultiply(root.matrixWorld),color]);
          }
        }
      }
    }
  }
  function finish(){
    const material=new T.MeshBasicMaterial({toneMapped:false});
    const windows=new T.InstancedMesh(new T.PlaneGeometry(),material,panes.length);
    windows.name='Hankou office windows';
    panes.forEach(([matrix,color],i)=>{
      windows.setMatrixAt(i,matrix);
      windows.setColorAt(i,color);
    });
    panes.length=0;
    windows.visible=false;
    scene.add(windows);
    return sun=>{
      windows.visible=sun<.87;
      material.color.setScalar(.97-.48*T.MathUtils.smoothstep(sun,.22,.87));
    };
  }
  return {add,finish};
}
