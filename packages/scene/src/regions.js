// Local landmark plans retain their dimensions. Only world-facing geometry,
// lights, collision queries and travel points cross this boundary.
export function region(dx,dz){
  const point=(x,z,...rest)=>[x+dx,z+dz,...rest];
  const query=fn=>(x,z,...rest)=>fn(x-dx,z-dz,...rest);
  const stops=list=>Object.fromEntries(Object.entries(list).map(([key,p])=>[key,point(...p)]));
  function local(api){
    const root=api.group(dx,0,dz);
    root.userData.lake=api.scene.userData.lake;
    const s={...api,scene:root};
    // Keep loose shapes in the studio's distance-sorted world batches.
    for(const key of ['box','ball','cyl','rock','cone']){
      s[key]=(c,x,y,z,w,h,d,parent)=>parent?api[key](c,x,y,z,w,h,d,parent):
        api[key](c,x+dx,y,z+dz,w,h,d);
    }
    s.group=(x,y,z,parent=root)=>api.group(x,y,z,parent);
    s.rod=(c,a,b,r,parent=root)=>api.rod(c,a,b,r,parent);
    s.sign=(label,x,y,z,w,parent=root,color)=>api.sign(label,x,y,z,w,parent,color);
    for(const key of ['tree','floor','block','lamp','reflection'])
      s[key]=(...p)=>api[key](...point(...p));
    for(const key of ['paths','barriers'])s[key]={push:fn=>api[key].push(query(fn))};
    s.lanterns={push:(x,y,z)=>api.lanterns.push(x+dx,y,z+dz)};
    return s;
  }
  return {dx,dz,point,query,stops,local};
}

export const woods=region(42,-26.2);

export const fallsRegion=region(-270,230);
export const tunnelEnd=fallsRegion.dx-140;
export const caveMouth=fallsRegion.dx-158.4;

export const field=region(5.525,-1.663);
