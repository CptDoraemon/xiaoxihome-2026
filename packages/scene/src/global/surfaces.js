// Axis-aligned boxes use their centre on the map and bottom height in z.
// Prefer a horizontal face at an edge so the decal stays on the tread.
export function boxNormal({x,y,z},o,depth=o.d){
  const dx=Math.abs(Math.abs(x-o.x)-o.w/2),dy=Math.abs(Math.abs(y-o.y)-depth/2)
  const dz=Math.min(Math.abs(z-o.z),Math.abs(z-(o.top??o.z+o.h)))
  if(dz<=Math.min(dx,dy))return {nx:0,ny:0,nz:z>o.z+o.h/2?1:-1}
  return dx<dy?{nx:Math.sign(x-o.x),ny:0,nz:0}:{nx:0,ny:Math.sign(y-o.y),nz:0}
}
