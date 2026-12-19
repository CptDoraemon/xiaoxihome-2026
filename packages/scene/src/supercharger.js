// A single annular shell. The side posts and crossbars share vertices
// around the opening instead of overlapping on the front and rear faces.
export function supercharger({T,group,box,rod,block},x,y,z,direction=1){
  const base=group(x,y,z);
  if(direction<0)base.rotation.y=Math.PI;
  const positions=[],colors=[],rgb=new T.Color();
  const white=0xf7f5ef,red=0xed3844;
  const loop=(w,h,r,d)=>[
    [-w+r,-h], [w-r,-h], [w,-h+r], [w,h-r],
    [w-r,h], [-w+r,h], [-w,h-r], [-w,-h+r]
  ].map(([a,b])=>[a,.94+b,d]);
  const profile=[
    [loop(.417,.79,.1,-.158),white],
    [loop(.417,.79,.1,.158),white],
    [loop(.38,.753,.083,.196),white],
    [loop(.268,.565,.068,.196),white],
    [loop(.207,.506,.065,.132),red],
    [loop(.207,.506,.065,-.132),0xc72232],
    [loop(.268,.565,.068,-.196),red],
    [loop(.38,.753,.083,-.196),white]
  ];
  for(let i=0;i<profile.length;i++){
    const [a]=profile[i],[b,c]=profile[(i+1)%profile.length];
    rgb.setHex(c);
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      for(const p of [a[j],a[k],b[k],a[j],b[k],b[j]]){
        positions.push(...p);colors.push(rgb.r,rgb.g,rgb.b);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const frame=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.5}));
  frame.castShadow=frame.receiveShadow=true;
  frame.name='Supercharger housing';
  base.add(frame);
  box(0xada69c,0,.085,0,1.07,.17,.55,base);
  box('!#85ffce',0,1.595,.205,.24,.043,.028,base);
  const cable=group(0,0,0,base);
  const point=j=>[.233*Math.cos(j*Math.PI/12),1.32-.82*Math.sin(j*Math.PI/12),.235];
  for(let i=0;i<12;i++)rod(0x242631,point(i),point(i+1),.027,cable);
  block(x,z,.88,.46);
  return cable;
}
