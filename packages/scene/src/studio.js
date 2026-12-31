import {woods,fallsRegion,field,cityRadius,southRadius} from './regions.js';
// All dimensions are in world units. Batch static shapes in their parent's local space.
export function studio(T, scene, signFont) {
  const shapes = {
    block: new T.BoxGeometry(), drum: new T.CylinderGeometry(1,1,1,16),
    fir: new T.CylinderGeometry(0,1,1,6), cone: new T.CylinderGeometry(0,1,1,10), rock: new T.DodecahedronGeometry(),
    ball: new T.SphereGeometry(1,14,9), letter: new T.TorusGeometry(1,.21,8,24), ring: new T.TorusGeometry(1,.045,6,48)
  };
  const matte = new T.MeshStandardMaterial({roughness:.76});
  // A subtle baked gradient gives small forms depth even without shadow maps.
  for(const shape of Object.values(shapes)){
    const pos=shape.attributes.position, tint=[];
    shape.computeBoundingBox();
    const {min,max}=shape.boundingBox;
    for(let i=0;i<pos.count;i++){
      const h=(pos.getY(i)-min.y)/(max.y-min.y);
      tint.push(.76+.24*h,.79+.21*h,.88+.12*h);
    }
    shape.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  }
  matte.vertexColors=true;
  const light = new T.MeshBasicMaterial();
  const batches = new Map();
  const regions=[];
  const labels=[],labelPosition=new T.Vector3();
  function detail(eye,projection=1){
    // Skip tiny sign planes without losing them in a zoomed telescope.
    for(const label of labels){
      label.getWorldPosition(labelPosition);
      const distance=eye.distanceTo(labelPosition);
      label.visible=distance<380&&distance<Math.max(24,label.geometry.parameters.width*32*projection);
    }
    let changed=false;
    for(const {mesh,box,sizes} of regions){
      const distance=box.distanceToPoint(eye);
      // Largest instances first. Changing count never rewrites matrices or
      // the tree occlusion indices. Keep the full bounds for the return trip.
      let lo=0,hi=distance>=380?0:sizes.length;
      const threshold=Math.max(0,distance-28)*.003;
      while(lo<hi){
        const mid=(lo+hi)>>1;
        if(sizes[mid]>=threshold)lo=mid+1;else hi=mid;
      }
      if(lo!==mesh.count&&mesh.castShadow&&(!lo||!mesh.count))changed=true;
      mesh.count=lo;
      mesh.visible=lo>0;
    }
    return changed;
  }
  // World-space bounds for static scenery at head height. Keep the cost
  // of the chase camera local even when the view faces the whole city.
  const cells=new Map();
  const cell=(x,z)=>Math.floor(x/3)*2048+Math.floor(z/3);
  function indexShape(geometry,part){
    if(part.planting||part.position.y<-1||part.position.y>16)return;
    const bounds=geometry.boundingBox.clone().applyMatrix4(part.matrix).expandByScalar(.145);
    const {min,max}=bounds;
    if(max.y<.5||max.x-min.x>35||max.z-min.z>35)return;
    for(let x=Math.floor(min.x/3);x<=Math.floor(max.x/3);x++){
      for(let z=Math.floor(min.z/3);z<=Math.floor(max.z/3);z++){
        const id=x*2048+z;
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(bounds);
      }
    }
  }
  function cameraBlocked(x,y,z){
    const items=cells.get(cell(x,z));
    if(items)for(const {min,max} of items){
      if(x>=min.x&&x<=max.x&&z>=min.z&&z<=max.z&&y>=min.y&&y<=max.y)return true;
    }
    return false;
  }
  const trees=[];
  let planting;
  // Keep a tree in the shared static batches. When a crown is between
  // the camera and its subject, move the entire tree out of view together.
  function sightline(eye,target,width=0){
    const dx=eye.x-target.x,dz=eye.z-target.z,dy=eye.y-target.y;
    const length=Math.max(.001,dx*dx+dz*dz);
    for(const tree of trees){
      const u=tree.x-target.x,v=tree.z-target.z;
      const t=Math.min(1,(u*dx+v*dz)/length);
      const hide=width>0&&t>0&&target.y+t*dy<tree.top+.34&&
        (u-t*dx)**2+(v-t*dz)**2<(tree.radius+width+(tree.hidden?.28:0))**2;
      if(tree.hidden===hide)continue;
      tree.hidden=hide;
      for(const [attribute,i,y] of tree.parts){
        attribute.array[i]=hide?-900:y;
        attribute.addUpdateRange(i,1);
        attribute.needsUpdate=true;
      }
    }
  }
  function group(x=0,y=0,z=0,parent=scene) {
    const g = new T.Group();
    g.position.set(x,y,z);
    parent.add(g);
    return g;
  }
  function part(kind,c,x,y,z,w,h,d,parent=scene) {
    if (!batches.has(parent)) batches.set(parent,new Map());
    const batch = batches.get(parent);
    const region=parent===scene?Math.floor(x/34)+','+Math.floor(z/34):'';
    const key = kind + ':' + region + (typeof c==='string' && c.startsWith('!') ? '*' : '');
    if (!batch.has(key)) batch.set(key,[]);
    const p = new T.Object3D();
    p.position.set(x,y,z);
    if(planting)p.planting=planting;
    p.scale.set(w,h,d);
    batch.get(key).push([p,new T.Color(key.endsWith('*') ? c.slice(1) : c)]);
    return p;
  }
  const box = part.bind(null,'block'), cyl = part.bind(null,'drum'),
    ball = part.bind(null,'ball'), rock = part.bind(null,'rock'), cone = part.bind(null,'cone');
  function rod(c,a,b,r,parent) {
    const v = new T.Vector3(...b), u = new T.Vector3(...a);
    const mid = u.clone().lerp(v,.5);
    const bar = cyl(c,...mid,r,u.distanceTo(v),r,parent);
    bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());
    return bar;
  }
  function tree(x,z,size=1,autumn=false,y=0,conifer=false,palette=null){
    // Local seed keeps planting independent of build order.
    const seed=Math.sin(x*67.47+z*18.37)*4358.55;
    const f=seed-Math.floor(seed), a=f*31;
    const h=size*(.88+.24*f);
    planting={x,z,top:y+3.45*h,radius:h*1.32,hidden:false,parts:[]};
    trees.push(planting);
    cyl(0x74412e,x,y+.83*h,z,.115*h,1.66*h,.115*h);
    if(conifer || (!palette && !autumn && f<.16)){
      for(let j=0;j<3;j++){
        const w=(.93-j*.18)*h;
        cone([0x176a50,0x389749,0x80bb39][j],x,y+(1.52+j*.64)*h,z,w,1.63*h,w).rotation.y=a+j;
      }
      planting=null;
      return;
    }
    const colors=palette || (autumn
      ? f<.47?[0xb83b17,0xfa6314,0xff9d18]:[0xd26212,0xffae0d,0xffdd34]
      : f<.37?[0xbe4575,0xff8bb0,0xffd0da]:f<.7?[0x458728,0x92bd21,0xc8df38]:[0x24703d,0x53a532,0x92cd40]);
    for(let j=0;j<4;j++){
      const angle=a+j*2.4, dx=Math.cos(angle)*h*.57, dz=Math.sin(angle)*h*.57;
      const top=y+(1.69+.13*j)*h;
      if(j<3) rod(0x774637,[x,y+.82*h,z],[x+dx,top,z+dz],.064*h);
      rock(colors[j%2],x+dx,top,z+dz,.74*h,.7*h,.74*h).rotation.set(.2*j,angle,.34);
      if(j%2===0) rock(colors[2],x+dx,top+.48*h,z+dz,.56*h,.52*h,.54*h).rotation.y=angle;
    }
    rock(colors[2],x,y+2.48*h,z,.84*h,(.68+.37*f)*h,.78*h).rotation.set(.18,a,.12);
    planting=null;
  }
  const lights=[];
  function reflection(x,z){ lights.push([x,z]); }
  function sign(label,x,y,z,width,parent=scene,color='#ffedb6') {
    const canvas=document.createElement('canvas');
    canvas.width=label.length===1?96:512;
    canvas.height=96;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#163952';
    ctx.fillRect(0,0,512,96);
    if(signFont)signFont(ctx,64);
    else ctx.font='bold 64px sans-serif';
    ctx.textAlign='center';
    ctx.fillStyle=color;
    ctx.fillText(label,canvas.width/2,71,490);
    return placard(canvas,x,y,z,width,parent);
  }
  function placard(canvas,x,y,z,width,parent){
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(width,width*canvas.height/canvas.width),new T.MeshBasicMaterial({map}));
    mesh.position.set(x,y,z);
    labels.push(mesh);
    parent.add(mesh);
    return mesh;
  }
  function finish() {
    if(lights.length) reflections(T,scene,lights);
    for(const [parent,batch] of batches) for(const [key,items] of batch) {
      const lit=key.endsWith('*');
      const regional=parent===scene;
      const size=([p])=>Math.max(p.scale.x,p.scale.y,p.scale.z);
      if(regional)items.sort((a,b)=>size(b)-size(a));
      const mesh=new T.InstancedMesh(shapes[key.split(':')[0]],lit?light:matte,items.length);
      items.forEach(([p,c],i)=>{
        p.updateMatrix();
        if(regional)indexShape(mesh.geometry,p);
        mesh.setMatrixAt(i,p.matrix);
        if(p.planting)p.planting.parts.push([mesh.instanceMatrix,16*i+13,p.position.y]);
        mesh.setColorAt(i,c);
      });
      mesh.castShadow=mesh.receiveShadow=!lit;
      if(regional){
        mesh.userData.regional=true;
        mesh.computeBoundingBox();
        mesh.computeBoundingSphere();
        regions.push({mesh,box:mesh.boundingBox,sizes:Float32Array.from(items,size)});
      }
      parent.add(mesh);
    }
    batches.clear();
  }
  return {group,box,cyl,ball,rock,cone,rod,sign,placard,finish,part,tree,reflection,sightline,detail,cameraBlocked};
}

// Camera-facing ribbons laid flat on the lake. One additive draw for all lamps.
function reflections(T,scene,lights){
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms:scene.userData.lake,
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 st;
      varying float phase,fade;
      void main(){
        vec3 p=instanceMatrix[3].xyz;
        vec2 v=cameraPosition.xz-p.xz;
        float stretch=clamp(length(v)/max(.1,cameraPosition.y-p.y),.15,3.);
        vec2 dir=v/max(.001,length(v));
        st=vec2(uv.x-.5,uv.y);
        phase=p.x+p.z;
        fade=1.-smoothstep(260.,345.,length(v));
        p.xz+=vec2(dir.y,-dir.x)*st.x*1.9+dir*st.y*stretch*4.;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      varying float phase,fade;
      uniform float clock,sunlight;
      void main(){
        float t=phase+clock*2.;
        float x=st.x+.048*sin(st.y*42.+t)+.035*cos(st.y*87.-t);
        float wave=sin(st.y*69.+t+.7*sin(st.y*32.-t));
        float flash=smoothstep(.3,1.,wave);
        float w=.04+.17*flash+.046*cos(st.y*29.+t);
        float glow=(.22+flash)*(1.-smoothstep(.01,max(.02,w),abs(x)));
        gl_FragColor=vec4(vec3(1.,.58,.106),glow*fade*(1.-st.y)*(1.55-.56*sunlight));
        #include <colorspace_fragment>
      }`
  }),lights.length);
  mesh.material.forceSinglePass=true;
  lights.forEach(([x,z],i)=>mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(x,-.667,z)));
  mesh.userData.horizon=true;
  mesh.frustumCulled=false;
  scene.add(mesh);
}

// Large triangles clipped against the eye plane lose depth precision at
// the waterline. Keep short spans around Wuhan, with a coarse outer skirt
// to the original horizon. All vertices remain fixed in world space.
function riverPlane(T){
  const grid=[-8000,-2048,-512,-256];
  for(let i=-160;i<=160;i+=10)grid.push(i);
  grid.push(256,512,2048,8000);
  const n=grid.length;
  const geo=new T.PlaneGeometry(2,2,n-1,n-1);
  const p=geo.attributes.position;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++)p.setXY(j*n+i,grid[i],-grid[j]);
  return geo;
}

export function lake(T,scene,{height=-.68,shore}={}) {
  const uniforms={
    gorge:{value:new T.Vector2(fallsRegion.dx,fallsRegion.dz)},
    airfield:{value:new T.Vector2(...field.point(-54,-42))},
    bufferHeight:{value:720},
    forest:{value:new T.Vector2(...woods.point(0,-60))},
    sunDisk:{value:new T.Vector3(-10000,-10000,1)},solar:{value:new T.Vector3(-1,0,0)},clock:{value:0}, sunlight:{value:1},
    hazeColor:{value:scene.fog?.color ?? new T.Color(0x88d8ff)},
    hazeRange:{value:new T.Vector2(120,310)}
  };
  if(shore)uniforms.shore={value:shore};
  scene.userData.lake=uniforms;
  const water=new T.Mesh(shore?riverPlane(T):new T.PlaneGeometry(2000,2000),new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 point;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        point=p.xyz;
        gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));
      }`,
    fragmentShader:`
      varying vec3 point;
      uniform float clock,sunlight;
      uniform vec3 hazeColor,solar,sunDisk;
      uniform vec2 hazeRange,forest,gorge,airfield;
      #ifdef RIVER_BANKS
      uniform sampler2D shore;
      #endif
      // Match the fourth-power coastline of the walkable islands.
      float coast(vec2 p,float r){
        vec2 q=p*p;
        return sqrt(sqrt(dot(q,q)))-r;
      }
      float hash(vec2 p){
        vec3 h=fract(p.xyx*vec3(.1031,.11369,.13787));
        h+=dot(h,h.yzx+19.19);
        return fract((h.x+h.y)*h.z);
      }
      void main(){
        vec2 p=point.xz;
        #ifndef RIVER_BANKS
        vec2 falls=p-gorge;
        if(falls.x < (falls.y > -42. && falls.y < 34. ? -157. : -158.4) && falls.x > -300. && falls.y > -143. && falls.y < 89.) discard;
        if(p.x < -51. && p.x > -79. && abs(p.y-14.5)<5.6) discard;
        #endif
        float t=clock*.65;
        vec3 v=cameraPosition-point;
        vec3 view=normalize(v);
        float range=length(v);
        #ifdef RIVER_BANKS
        float edge=texture2D(shore,p/1024.+.5).r*8.;
        #else
        vec2 radii=vec2(${cityRadius},p.y<0.?${cityRadius}:${southRadius});
        vec2 city=(abs(p)-2.-radii)/radii;
        float edge=min(min(coast(city,1.)*radii.x,coast(p-airfield,12.)),
                       min(coast(p-vec2(0.,53.),8.),coast(p-forest,13.)));
        #endif
        float swell=sin(p.x*.41+p.y*.64+t)+cos(p.x*.73-p.y*.26+t);
        vec2 grid=mat2(.54,.54,-.97,.97)*p;
        vec2 cell=floor(grid);
        float facet=hash(cell+step(1.,dot(fract(grid),vec2(1.)))*.5);
        float wave=sin(p.y*4.+sin(p.x*1.6+t)+t+swell)+cos(p.y*6.1+p.x*.8-t+2.*swell);
        float detail=1.-smoothstep(.6,2.4,length(fwidth(p)));
        float glint=smoothstep(1.74,2.,wave)*detail;
        float shoal=1.-smoothstep(.6,5.4,edge+swell*.31);
        float night=1.-smoothstep(.18,.72,sunlight);
        vec3 c=mix(vec3(.004,.197,.57),vec3(.009,.58,.63),shoal);
        c*=1.+.065*swell+detail*(.22*(facet-.5)+.033*wave);
        c*=mix(vec3(sunlight),vec3(.115,.052,.124),night);
        float foam=1.-smoothstep(.04,.24,abs(edge-.98-.13*wave));
        c+=vec3(.40,.79,.86)*foam*smoothstep(-1.,1.,swell)*sunlight;
        c+=glint*vec3(.36,.49,.53)*sunlight;
        // Broad golden path toward the low western sun, broken by wave crests.
        float sun=dot(normalize(view.xz+vec2(.00001)),normalize(-solar.xz+vec2(.00001)));
        float path=pow(max(0.,sun),470.)*(1.-smoothstep(.25,.66,view.y));
        vec3 tint=mix(vec3(1.,.39,.08),vec3(.32,.63,1.),night);
        c+=tint*path*(.13+glint*2.7+smoothstep(.5,1.85,wave)*.64);
        // Match the sky's solar glow where the finite lake meets the dome.
        // Only the last haze band receives it, leaving the moving path crisp.
        float alignment=dot(-view,solar);
        vec3 halo=vec3(1.,.56,.22)*(pow(max(alignment,0.),18.)*.6+(1.-smoothstep(.94,1.02,distance(gl_FragCoord.xy,sunDisk.xy)/sunDisk.z)));
        vec3 haze=hazeColor+halo*smoothstep(.32,1.,range/hazeRange.y);
        gl_FragColor=vec4(mix(c,haze,smoothstep(hazeRange.x,hazeRange.y,range)),1.);
        #include <colorspace_fragment>
      }`
  }));
  water.userData.horizon=true;
  water.rotation.x=-Math.PI/2;
  water.onBeforeRender=()=>{
    if(scene.fog) uniforms.hazeRange.value.set(scene.fog.near,scene.fog.far);
  };
  if(shore){
    water.material.defines={RIVER_BANKS:1};
  }
  water.position.set(0,height,0);
  scene.add(water);
  return uniforms;
}
