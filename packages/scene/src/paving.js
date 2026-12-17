import {walks} from './promenades.js';

// Reuse the spare alpha channel of the lantern map for the paving.
// Rasterising the union of segments avoids stacked or flickering corners.
function paintWalks(data,n,x,z,rx,rz){
  const sx=n/(2*rx),sz=n/(2*rz);
  for(const route of Object.values(walks)){
    if(Math.sign(route[0][0])!==Math.sign(x)||Math.sign(route[0][1])!==Math.sign(z))continue;
    for(let i=1;i<route.length;i++){
      const [a,b]=route[i-1],[u,v]=route[i],dx=u-a,dz=v-b;
      const x0=Math.max(0,Math.floor((Math.min(a,u)-1.22-x+rx)*sx));
      const x1=Math.min(n,(Math.max(a,u)+1.22-x+rx)*sx);
      const z0=Math.max(0,Math.floor((z-Math.max(b,v)-1.22+rz)*sz));
      const z1=Math.min(n,(z-Math.min(b,v)+1.22+rz)*sz);
      for(let j=z0;j<z1;j++)for(let k=x0;k<x1;k++){
        const px=(k+.5)/sx-rx+x-a,pz=z+rz-(j+.5)/sz-b;
        const t=Math.max(0,Math.min(1,(px*dx+pz*dz)/(dx*dx+dz*dz)));
        const d=Math.sqrt((px-dx*t)**2+(pz-dz*t)**2);
        const index=4*(j*n+k)+3;
        data[index]=Math.max(data[index],255*(1-d/1.2));
      }
    }
  }
}

// The slab UVs are in world units. Bake lantern falloff once per island,
// keeping a single material and one draw per shore even at night.
export function paving(T,islands,positions,water,animate){
  const n=256;
  for(const slab of islands){
    const {geometry,material,position}=slab;
    geometry.computeBoundingBox();
    const {x:r,y:rz}=geometry.boundingBox.max;
    const uv=geometry.attributes.uv,p=geometry.attributes.position;
    for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/(2*r),.5+p.getY(i)/(2*rz));
    const data=new Uint8Array(n*n*4);
    paintWalks(data,n,position.x,position.z,r,rz);
    for(let i=0;i<positions.length;i+=3){
      const x=(positions[i]-position.x+r)*n/(2*r);
      const y=(position.z-positions[i+2]+rz)*n/(2*rz);
      if(positions[i+1]>2.1)continue;
      const radius=n*2.8/(2*r);
      for(let v=Math.max(0,Math.floor(y-radius));v<Math.min(y+radius,n);v++){
        for(let u=Math.max(0,Math.floor(x-radius));u<Math.min(x+radius,n);u++){
          const k=(v*n+u)*4;
          const power=Math.exp(-4*((u+.5-x)**2+(v+.5-y)**2)/(radius*radius));
          data[k]=Math.min(255,data[k]+Math.round(power*255));
          data[k+1]=data[k]*.37;
          data[k+2]=data[k]*.065;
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
        float walk=texture2D(emissiveMap,vEmissiveMapUv).a;
        float curb=smoothstep(.06,.12,walk)-smoothstep(.15,.22,walk);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.98,.795,.536),smoothstep(.09,.22,walk));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.229,.112),curb*.8);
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
