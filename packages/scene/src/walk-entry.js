export const walkSpawn={x:-24.25,z:27.75,yaw:-.53,pitch:.055};

// Capture the rendered pose, including the off-centre intro and any unfinished
// orbit move. The regular chase camera supplies the landing pose every frame.
export function walkEntry(T,camera,focus,fog,start){
  const {PI,sin,cos,atan2,hypot,tan}=Math;
  const {smoothstep,lerp}=T.MathUtils;
  const eye=camera.position.clone(),orientation=camera.quaternion.clone();
  const direction=camera.getWorldDirection(new T.Vector3());
  const range=Math.max(.05,eye.distanceTo(focus));
  const origin=eye.clone().addScaledVector(direction,range);
  const heading=atan2(-direction.x,-direction.z);
  const tilt=atan2(-direction.y,hypot(direction.x,direction.z));
  const fov=camera.fov,near=camera.near;
  const shiftX=camera.projectionMatrix.elements[8],shiftY=camera.projectionMatrix.elements[9];
  const haze=[fog.near,fog.far];
  const centre=new T.Vector3(0,1,0),target=new T.Vector3();
  const overhead=PI/2-.025;
  // Allow more time for the long flight from the Niagara side of the lake.
  const remote=smoothstep(origin.distanceTo(centre),125,440);
  const rise=1.25+1.05*remote;
  const descent=1.45;
  const span=range*tan(fov*PI/360);
  return now=>{
    const elapsed=now-start;
    if(elapsed>=rise+descent)return false;
    const up=smoothstep(elapsed,0,rise);
    const down=smoothstep(elapsed,rise,rise+descent);
    const peak=up-down;
    // Keep all four shores inside the narrower axis, including in portrait.
    const radius=Math.min(265,Math.max(49/Math.min(1,camera.aspect),span*1.2)/tan(52*PI/360));
    const endDistance=camera.position.distanceTo(focus);
    const endPitch=Math.asin((camera.position.y-focus.y)/endDistance);
    const endHeading=atan2(camera.position.x-focus.x,camera.position.z-focus.z);
    const pitch=tilt*(1-up)+overhead*peak+endPitch*down;
    const yaw=heading*(1-up)+endHeading*down;
    // Aim at the promenade before tilting down to eye level. A geometric zoom
    // spreads the final few metres over the end of the shot.
    const settle=smoothstep(elapsed,rise,rise+descent*.65);
    target.copy(focus);
    focus.lerpVectors(origin,centre,smoothstep(elapsed,rise*.18,rise)).lerp(target,settle);
    // A higher arc over the long stretch of open lake keeps the shores
    // visible longer. Keep the camera inside the distance fade.
    const extra=remote*Math.max(0,232-radius)*4*up*(1-up);
    const distance=down>0?radius*(endDistance/radius)**down:lerp(range,radius,up)+extra;
    camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(distance).add(focus);
    camera.lookAt(focus);
    // An aircraft may start the shot banked.
    camera.quaternion.slerp(orientation,1-smoothstep(elapsed,0,.28));
    camera.fov=fov*(1-up)+52*peak+camera.fov*down;
    camera.near=near*(1-up)+1.2*peak+camera.near*down;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8]=shiftX*(1-up);
    camera.projectionMatrix.elements[9]=shiftY*(1-up);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    fog.near=haze[0]*(1-up)+Math.max(110,radius)*peak+fog.near*down+extra;
    fog.far=haze[1]*(1-up)+Math.max(337,radius+160)*peak+fog.far*down+extra;
    return true;
  };
}
