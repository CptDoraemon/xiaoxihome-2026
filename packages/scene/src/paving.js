// The slab UVs are in world units. Bake lantern falloff once per island,
// keeping a single material and one draw per shore even at night.
export function paving(T,islands,positions,water,animate){
  const n=128;
  for(const slab of islands){
    const {geometry,material,position}=slab;
    const r=geometry.boundingBox?.max.x??14;
    const uv=geometry.attributes.uv,p=geometry.attributes.position;
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/(2*r),.5+p.getY(i)/(2*r));
    const data=new Uint8Array(n*n*4);
    for(let i=0;i<positions.length;i+=3){
      const x=(positions[i]-position.x+r)*n/(2*r);
      const y=(position.z-positions[i+2]+r)*n/(2*r);
      if(positions[i+1]>2.1)continue;
      const radius=n*2.8/(2*r);
      for(let v=Math.max(0,Math.floor(y-radius));v<Math.min(y+radius,n);v++){
        for(let u=Math.max(0,Math.floor(x-radius));u<Math.min(x+radius,n);u++){
          const k=(v*n+u)*4;
          const power=Math.exp(-4*((u+.5-x)**2+(v+.5-y)**2)/(radius*radius));
          data[k]=Math.min(255,data[k]+Math.round(power*255));
          data[k+1]=data[k]*.37;
          data[k+2]=data[k]*.065;
          data[k+3]=255;
        }
      }
    }
    const map=new T.DataTexture(data,n,n);
    map.magFilter=map.minFilter=T.LinearFilter;
    map.needsUpdate=true;
    material.emissiveMap=map;
    material.emissive.set(0xffffff);
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 tile=vEmissiveMapUv*vec2(24.,32.);
        tile.x+=.5*mod(floor(tile.y),2.);
        vec2 edge=abs(fract(tile)-.5);
        vec2 aa=fwidth(tile);
        float seam=max(edge.x,edge.y);
        float width=max(.001,max(aa.x,aa.y));
        float shade=fract(sin(dot(floor(tile),vec2(63.1,19.63)))*415.);
        diffuseColor.rgb*=1.+(.07*shade-.032-.16*smoothstep(.483-width,.496+width,seam))*(1.-smoothstep(.05,.5,width));
      `);
    };
    animate.push(()=>material.emissiveIntensity=.06+.95*(1-water.sunlight.value));
  }
}
