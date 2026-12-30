import {aquariumSite} from './regions.js';
const {sin,cos,PI,hypot,abs}=Math;
const navy=0x163660, ivory=0xfff3ea, gold='!#ffcc73', aqua='!#49ebff';

// Small shared triangle builder for creased architectural surfaces and fin profiles.
function facets(T){
  const positions=[],colors=[];
  function tri(a,b,c,tint){
    positions.push(...a,...b,...c);
    const rgb=new T.Color(tint).toArray();
    colors.push(...rgb,...rgb,...rgb);
  }
  function quad(a,b,c,d,tint,alt=tint){
    tri(a,b,c,tint);tri(a,c,d,alt);
  }
  function geometry(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    return geo;
  }
  return {tri,quad,geometry};
}

export function fishShape(T,shark=false){
  const {tri,quad,geometry}=facets(T);
  const ink=shark?0x167fdb:0xffffff,belly=shark?0xfff4de:0xffedae;
  const stations=shark?[[-1,.05],[-.48,.19],[.22,.285],[.61,.24],[1,.065]]:
    [[-1,.055],[-.3,.46],[.37,.48],[1,.065]];
  const point=([x,r],i)=>[x,r*sin(i*PI/4),r*.83*cos(i*PI/4)];
  for(let j=1;j<stations.length;j++)for(let i=0;i<8;i++){
    const a=stations[j-1],b=stations[j];
    quad(point(a,i),point(a,i+1),point(b,i+1),point(b,i),i<4?ink:belly);
    if(j===1||j===stations.length-1){
      const end=j===1?a:b;
      tri([end[0],0,0],point(end,i),point(end,i+1),ink);
    }
  }
  for(const s of [-1,1]){
    tri([-.84,.04,0],[-1.45,.44*s,0],[-1.13,-.04,0],ink);
    tri([.31,0,.15*s],[-.49,-.19,.71*s],[-.18,-.06,.12*s],ink);
    const z=s*(shark?.194:.272);
    quad([.53,.035,z],[.625,.035,z],[.625,.122,z],[.53,.122,z],0x041737);
    if(shark){
      tri([.53,-.046,z],[.94,-.021,z*.47],[.81,-.106,z*.8],0x4d162d);
      for(let j=0;j<6;j++){
        const x=.6+.05*j,h=z*(1.03-j*.059);
        tri([x,-.034,h],[x+.043,-.032,h],[x+.024,-.068,h],ivory);
      }
    }
  }
  tri([-.43,.13,0],[-.47,.56,0],[.12,.24,0],ink);
  // Bake an overhead turquoise light into the shared, double-sided facets.
  const geo=geometry(),{color,normal,position}=geo.attributes;
  for(let i=0;i<color.count;i++){
    const h=position.getY(i);
    const exposure=.54+.36*abs(normal.getY(i))+.42*h;
    color.setXYZ(i,color.getX(i)*exposure,color.getY(i)*exposure,color.getZ(i)*exposure+.027);
  }
  return geo;
}

function schools(api,parent){
  const {T,animate}=api;
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const shark=fishShape(T,true);
  // Turn the entire marquee so the lettering and shark face the viewer
  // at both ends. The north tunnel arch needs a slightly higher baseline.
  for(const north of [false,true]){
    const marquee=api.group(9,north?.17:0,north?7.68:20.13);
    marquee.name=north?'Aquarium north sign':'Aquarium south sign';
    if(north)marquee.rotation.y=PI;
    api.sign("RIPLEY’S",0,3.17,0,2.16,marquee,'#ffffff');
    api.sign('AQUARIUM',0,2.71,0,2.68,marquee,'#ffffff');
    const emblem=new T.Mesh(shark,material);
    emblem.position.set(.44,3.89,.39);
    emblem.scale.setScalar(1.4);
    emblem.rotation.z=.17;
    marquee.add(emblem);
  }
  const pose=new T.Object3D();
  function batch(geo,n,motion){
    const mesh=new T.InstancedMesh(geo,material,n);
    parent.add(mesh);
    mesh.frustumCulled=false;
    const update=t=>{
      for(let i=0;i<n;i++){
        motion(i,t,mesh);
        pose.updateMatrix();
        mesh.setMatrixAt(i,pose.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    };
    update(0);
    animate.push((t,p)=>{if(hypot(p.x-9-aquariumSite.dx,p.z-14-aquariumSite.dz)<14)update(t)});
  }
  // Separate orbits keep large swimmers above the arch, small schools along the walls.
  batch(shark,2,(i,t)=>{
    const a=t*.45+i*PI;
    pose.position.set(9+2.25*sin(a),3.16+.08*cos(t+i),11.1+1.94*cos(a));
    pose.scale.setScalar(.82);
    pose.rotation.set(0,a+.07*sin(t*5),.035*sin(t*3),'YXZ');
  });
  const ray=facets(T);
  for(const side of [-1,1]){
    const tip=[-.41,.22,side*.79],brow=[.51,.09,side*.12],tail=[-.46,0,0];
    ray.tri([.67,0,0],brow,tail,0x36709d);
    ray.tri(brow,tip,tail,0x74adcc);
    ray.tri(tip,[.67,0,0],tail,0xc5f0fc);
    ray.tri(tail,[-.38,0,side*.048],[-1.54,-.14,0],0x194674);
  }
  batch(ray.geometry(),2,(i,t)=>{
    const a=t*.44+i*PI;
    pose.position.set(9+2.97*sin(a),2.39+.46*cos(2*a),11+1.78*cos(a));
    pose.rotation.set(.18*sin(t*2),a,.09*cos(t),'YXZ');
    pose.scale.set(.79,.83+.59*sin(t*3),.79);
  });
  batch(fishShape(T),51,(i,t,mesh)=>{
    const a=i*2.4+t*(i<8?.72:.43);
    if(i<8){
      pose.position.set(9+.51*sin(a),.68+i*.23+.13*sin(a*2),16.5+.51*cos(a));
      pose.scale.setScalar(.16);
      pose.rotation.y=a;
    }else{
      const side=i%2?1:-1;
      pose.position.set(9+side*(2.51+.83*sin(a)),.83+.31*(i%6)+.14*sin(a),11+2.48*cos(a));
      pose.rotation.y=Math.atan2(2.48*sin(a),side*.83*cos(a));
      pose.scale.setScalar(.12+.04*(i%4));
    }
    pose.rotation.z=.12*sin(a*4);
    if(!t)mesh.setColorAt(i,new T.Color([0xffc41e,0xff9b54,0x83edff,0x52aaff][(i>>2)%4]));
  });
}

function shell(api){
  const {T,scene,box,rod}=api;
  const {tri,quad,geometry}=facets(T);
  const soffit=3.47;
  const trim=0xd0deec;
  // Each folded bay has a pointed outer wing and a high, bowed strip of roof glazing.
  for(let bay=0;bay<3;bay++){
    function vertex(i,j){
      const u=i/14,v=j/4;
      const crest=sin(v*PI);
      const h=3.85+.65*cos((u-.67)*PI*2)+crest*(.7+.55*sin(PI*u));
      return [4.77+8.46*u,Math.max(3.63,h)+(i===0||i===14?.86*(1-v):0),20.32-4.15*(bay+v)];
    }
    for(let i=0;i<14;i++)for(let j=0;j<4;j++){
      const a=vertex(i,j),b=vertex(i+1,j),c=vertex(i+1,j+1),d=vertex(i,j+1);
      const glass=i>=4&&i<13&&j>=1&&j<=2;
      if(glass){
        quad(a,b,c,d,j===1?0x16a7ed:0x248bd4,i%3?0x27c7f7:0x8bf5ff);
        rod(trim,a,b,.036);rod(trim,a,d,.037);
        if(j===2)rod(trim,c,d,.04);
        if(i===12)rod(trim,b,c,.04);
      }else quad(a,b,c,d,(i+j)%3?ivory:0xe9e4f2,trim);
      // Adjacent bays meet along a valley. Only the two raised wing
      // tips need vertical faces there, never two full overlapping skirts.
      const edge=(p,q)=>quad(p,q,[q[0],soffit,q[2]],[p[0],soffit,p[2]],ivory);
      if(!j){
        if(!bay)edge(a,b);
        else if(!i)tri(a,b,[a[0],a[1]-.86,a[2]],ivory);
        else if(i===13)tri(a,b,[b[0],b[1]-.86,b[2]],ivory);
      }
      if(j===3&&bay===2)edge(c,d);
      if(!i)edge(a,d);
      if(i===13)edge(b,c);
    }
  }
  // Close the underside directly so a ceiling box cannot duplicate
  // the lower strip of either side wall.
  quad([4.77,soffit,20.32],[4.77,soffit,7.87],[13.23,soffit,7.87],[13.23,soffit,20.32],ivory);
  const roof=new T.Mesh(geometry(),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  roof.name='Aquarium roof';
  roof.castShadow=true;
  scene.add(roof);

  function reefPanel(s,face,out,inner,width){
    // Coral and shoals sit behind the glazing grid as a shallow relief.
    for(let i=0;i<6;i++){
      const x=9+s*(1.94+.31*i);
      const y=1.34+.23*cos(i*4)+i*.14;
      const tint=i%3?'!#69dcff':'!#ffcd50';
      api.rock(tint,x,y,face+out*.035,.145,.084,.029);
      api.cone(tint,x+s*.154,y,face+out*.035,.072,.107,.022).rotation.z=s*PI/2;
      for(const k of [-1,0,1]){
        const root=[x,.13,face+out*.032];
        rod(i%2?'!#ff86bb':'!#2ce7ad',root,[x+.116*k,.44+.45*sin(i+2*k)**2,face+out*.032],.026);
      }
    }
    for(let j=0;j<=4;j++)box(navy,9+s*(inner+j*width/4),soffit/2,face+out*.062,.042,soffit,.06);
    for(let j=0;j<5;j++)box(navy,9+s*(inner+width/2),.18+j*.74,face+out*.05,width-.01,.04,.06);
  }
  for(const s of [-1,1]){
    // Set the north wall behind the roof lip and end it at the soffit.
    box(0x276598,9+2.62*s,soffit/2,7.95,2.78,soffit,.08);
    box(0x1665a1,9+4*s,1.75,14,.14,3.5,12);
    for(let j=0;j<=16;j++){
      box(j%4?navy:ivory,9+4.09*s,1.76,8+j*.75,.17,3.5,j%4?.045:.16);
      if(j<16)box(j%2?0x209dd1:0x248bc4,9+4.08*s,2.44,8.375+j*.75,.03,1.5,.73);
    }
    box(ivory,9+4*s,.19,14,.28,.38,12);
    box(0x1776ad,9+s*2.72,1.74,20,2.56,3.48,.12);
    reefPanel(s,20.06,1,1.44,2.56);
    reefPanel(s,7.91,-1,1.23,2.78);
    box(ivory,9+1.44*s,1.13,20.2,.17,2.35,.5).rotation.z=s*.14;
    box(gold,9+1.23*s,1.07,20.16,.04,2.12,.25);
  }
  box(0x145687,9,2.82,20,3.08,1.36,.21);
  box(ivory,9,2.19,20.22,2.81,.16,.51);
  box(gold,9,2.1,20.22,2.55,.045,.45);
  for(const s of [-1,1]){
    box(0xaf6728,9+s*1.12,1.06,20.21,.05,2.06,.05);
    box(gold,9+s*1.06,.98,20.26,.035,.56,.072);
  }
  // Keep the north fascia clear of the roof lip, grid and tunnel arch.
  box(0x145687,9,3.08,7.76,3.08,1.06,.11);
  box(ivory,9,2.55,7.77,2.81,.09,.2);
  box(gold,9,2.49,7.76,2.55,.035,.16);
}

function tunnel(api,g){
  const {T,scene,box,rod,rock}=api;
  const reef=facets(T);
  // Opaque deep-water gradient behind the inhabitants. The dry tube is a
  // single open-ended skin, with depth writes off to avoid sorting fish.
  const backdrop=facets(T),skin=facets(T);
  const point=(i,z)=>[9+1.22*cos(i*PI/16),1.35+1.22*sin(i*PI/16),z];
  const glass=new T.MeshBasicMaterial({color:0x72edff,transparent:true,opacity:.103,
    depthWrite:false,side:T.DoubleSide});
  for(let i=0;i<16;i++){
    skin.quad(point(i,8),point(i,14),point(i+1,14),point(i+1,8),ivory);
    for(const z of [8,14]){
      const p=point(i,z),q=point(i+1,z);
      const top=a=>[a[0],3.5,z];
      if(z===8)backdrop.quad(p,q,top(q),top(p),ivory);
      else skin.quad(p,q,top(q),top(p),ivory);
    }
  }
  for(let j=0;j<=6;j++){
    const z=8+j,end=!j||j===6;
    for(let i=0;i<16;i++)rod(end?navy:0x759eba,point(i,z),point(i+1,z),end?.095:.033,g);
    for(const s of [-1,1])box(end?navy:0x759eba,9+s*1.22,.68,z,end?.19:.07,1.36,end?.19:.07,g);
  }
  for(const s of [-1,1]){
    const x=9+s*3.9,u=9+s*1.22;
    backdrop.quad([x,0,8],[x,3.5,8],[x,3.5,14],[x,0,14],ivory);
    backdrop.quad([x,0,8],[u,0,8],[u,3.5,8],[x,3.5,8],ivory);
    skin.quad([x,.23,14],[u,.23,14],[u,3.5,14],[x,3.5,14],ivory);
    skin.quad([u,0,8],[u,1.35,8],[u,1.35,14],[u,0,14],ivory);
    box(navy,u,.13,11,.17,.26,6,g);
    box(gold,u-s*.09,.132,11,.035,.045,6,g);
    box(0xd5ba78,9+2.55*s,.13,11,2.65,.2,6,g);
    for(let j=0;j<13;j++){
      const x=9+s*(2.1+.7*sin(j*2.8)**2),z=8.24+.45*j;
      rock(j%2?0x35759a:0x56a7ba,x,.34,z,.62,.34+.18*sin(j),.43,g);
      // Winding kelp ribbons twist around a central crease. Taller fronds
      // recede towards the dark back wall behind the branching coral.
      for(let k=-1;k<=1;k++){
        const seed=j*13+k*5+s,h=.72+.94*cos(seed)**2;
        const edge=(i,side)=>{
          const t=i/6,w=.082*(1-t*t),a=seed+t*5;
          return [x+s*.64+.09*sin(a)+side*w*cos(a),.28+h*t,
            z+.09*k+.19*t*k+.06*sin(a*2)+side*w*sin(a)];
        };
        for(let i=0;i<6;i++){
          reef.quad(edge(i,-1),edge(i,1),edge(i+1,1),edge(i+1,-1),
            i<2?0x087883:i<4?0x11b799:0x63df91,i<4?0x158f89:0x39cfa7);
        }
      }
      if(j%3!==1){
        const shade=[0xff758d,0xda71cd,0xff9763][(j+s+2)%3];
        const branch=(p,angle,length,depth)=>{
          const [u,y,v]=p;
          const q=[u+.055*cos(j+depth+angle),y+length*cos(angle),v+length*sin(angle)];
          const r=depth*.009+.014;
          const edge=(point,side)=>[point[0],point[1]-r*side*sin(angle),point[2]+r*side*cos(angle)];
          reef.quad(edge(p,-1),edge(p,1),edge(q,1),edge(q,-1),shade,0xda6092);
          const cross=([x,y,z],sign)=>[x+r*sign,y,z];
          reef.quad(cross(p,-1),cross(p,1),cross(q,1),cross(q,-1),shade,0xf996a7);
          if(depth){
            branch(q,angle*.7+.58,length*.77,depth-1);
            branch(q,angle*.7-.54,length*.67,depth-1);
          }else rock('!#ffb6bd',...q,.029,.031,.03,g);
        };
        branch([9+s*(1.62+.31*cos(j)**2),.26,z],.25*sin(j),.24+.17*cos(j*5)**2,3);
      }
    }
  }
  backdrop.quad([5,3.43,8],[13,3.43,8],[13,3.43,14],[5,3.43,14],ivory);
  const water=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{clock:scene.userData.lake.clock},
    vertexShader:`varying vec3 p;
      void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float clock;
      varying vec3 p;
      void main(){
        vec2 q=p.xz*5.+p.y*.7;
        float t=clock*.6;
        float mesh=sin(q.x+t+cos(q.y))+cos(q.y-t+.5*sin(q.x*2.));
        float glow=exp(-abs(mesh)*4.)*.43;
        float beam=pow(max(0.,sin(q.x*.65+q.y*.53+.3*sin(t))),5.);
        float h=clamp(p.y/3.45,0.,1.);
        vec3 rgb=mix(vec3(.005,.056,.24),vec3(.01,.56,.93),h)
          +vec3(.42,.95,1.)*(h*h*h*glow+.16*beam);
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
      }`
  });
  g.add(new T.Mesh(backdrop.geometry(),water),new T.Mesh(skin.geometry(),glass),
    new T.Mesh(reef.geometry(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  for(let i=0;i<12;i++)box(i%2?0x375c7a:0x426386,9,.027,8.25+.5*i,2.4,.054,.496,g);
  box(ivory,9,3.01,7.91,2.48,.92,.15);
}

function lobby(api,g){
  const {box,rock,cyl,sign,T,animate,group}=api;
  for(let j=0;j<10;j++)for(let i=0;i<8;i++){
    box((i+j)%2?0xf7cb9d:0xffddb5,5.5+i,.023,14.3+j*.6,.995,.046,.594,g);
  }
  box(0xffc892,9,3.33,17,8,.25,6,g);
  for(let i=0;i<=8;i++)box(0xe69e67,5+i,3.177,17,.038,.055,6,g);
  for(let j=0;j<=6;j++)box(0xf2ad73,9,3.174,14+j,8,.061,.037,g);
  for(const side of [-1,1]){
    box(navy,9+3.7*side,3.02,17,.52,.33,6,g);
    box(gold,9+3.42*side,3.04,17,.043,.068,6,g);
    box(navy,9+3.68*side,.21,15.5,.34,.36,2.9,g);
    box(gold,9+3.49*side,.34,15.5,.035,.034,2.9,g);
  }
  // One additive pass of soft pools for the recessed lights and tank bases.
  const pools=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 st; varying vec3 tint;
      void main(){st=uv*2.-1.; tint=instanceColor;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st; varying vec3 tint;
      void main(){float f=max(0.,1.-dot(st,st));gl_FragColor=vec4(tint,f*f*.49);}`
  }),12);
  let index=0;
  function pool(x,y,z,r,color){
    const mat=new T.Matrix4().makeRotationX(-PI/2).scale(new T.Vector3(r,r,1));
    mat.setPosition(x,y,z);
    pools.setMatrixAt(index,mat);
    pools.setColorAt(index++,new T.Color(color));
  }
  for(const x of [6,9,12])for(const z of [15,17,19])pool(x,.049,z,1.71,0xffba55);
  for(const k of [-1,0,1])pool(9+1.61*k,.053,k?18.72:16.5,k?1.36:1.88,k?0xcb7aff:0x37deff);
  g.add(pools);
  for(const x of [6,9,12])for(const z of [15,17,19])cyl(gold,x,3.18,z,.145,.05,.145,g);
  for(const s of [-1,1]){
    box(0xecaf87,9+3.87*s,1.6,17,.09,3.2,6,g);
    box(navy,9+3.8*s,1.65,15.52,.08,1.71,2.75,g);
    box('!#1598cd',9+3.74*s,1.65,15.52,.06,1.52,2.6,g);
    for(let i=0;i<12;i++){
      const x=9+3.64*s,z=14.46+i*.19;
      rock(i%2?0x865dc5:0x31ceba,x,1.03,z,.075,.14+.18*sin(i)**2,.15,g);
      if(i%3){
        const y=1.69+.29*sin(i*2);
        rock(i%2?'!#ffce42':'!#93f4ff',x,y,z,.047,.089,.133,g);
        api.cone(ivory,x,y,z-.15,.073,.13,.079,g).rotation.x=PI/2;
      }
    }
  }
  const jellies=group(0,0,0,g);
  animate.push(t=>jellies.position.y=.09*sin(t*1.8));
  for(const s of [-1,0,1]){
    const x=9+s*1.61,z=s?18.72:16.5,r=s?.44:.8;
    const tank=new T.Mesh(new T.CylinderGeometry(r,r,2.69,24,1,true),
      new T.ShaderMaterial({
        transparent:true,depthWrite:false,uniforms:{ink:{value:new T.Color(s?0x7631f3:0x008ccc)}},
        vertexShader:`varying vec2 st; varying float rim;
          void main(){vec4 v=modelViewMatrix*vec4(position,1.);
            rim=1.-abs(dot(normalize(normalMatrix*normal),normalize(v.xyz)));
            st=uv;gl_Position=projectionMatrix*v;}`,
        fragmentShader:`varying vec2 st; varying float rim; uniform vec3 ink;
          void main(){
            float glow=pow(abs(st.y*2.-1.),4.);
            float shine=pow(max(0.,sin(st.x*50.)),30.)*.23;
            gl_FragColor=vec4(ink+vec3(glow*.69+shine+rim*rim*.65),.33+rim*.51+glow*.13);
            #include <colorspace_fragment>
          }`
      }));
    tank.position.set(x,1.7,z);g.add(tank);
    for(const y of [.24,3.03]){
      cyl(navy,x,y,z,r+.09,.38,r+.09,g);
      cyl(s?'!#dcadff':aqua,x,y<1?.44:2.83,z,r+.01,.055,r+.01,g);
    }
    if(s)for(let i=0;i<3;i++){
      const u=x+.15*cos(i*3),y=1.1+.68*i;
      api.ball(i===1?'!#d8a1ff':'!#ff9aa9',u,y,z,.197,.138,.197,jellies);
      for(let m=0;m<9;m++){
        const a=m*PI*2/9;
        rock('!#ffcbeb',u+.153*cos(a),y-.061,z+.153*sin(a),.057,.045,.057,jellies);
      }
      for(let k=-2;k<=2;k++)box('!#ffc0ed',u+k*.052,y-.2,z,.02,.27,.02,jellies).rotation.z=.08*k;
    }
    else for(let i=0;i<12;i++)rock(i%2?'!#ff8aaa':'!#52cf98',x+.37*sin(i),.64,z+.36*cos(i),.12,.2+.14*sin(i),.13,g);
  }
  box(navy,11.99,.5,18.55,.85,1,2.24,g);
  box(aqua,11.55,.54,18.55,.033,.61,2,g);
  box(navy,11.94,1.22,18.8,.09,.44,.59,g).rotation.z=.24;
  sign('TICKETS',12.18,2.21,17.44,1.32,g).rotation.y=-.74;
  box(navy,5.31,1,18.56,.19,2,2.18,g);
  for(let j=0;j<3;j++){
    box(0x915643,5.745,.37+j*.6,18.56,.69,.09,2.12,g);
    box(gold,6.1,.38+j*.6,18.56,.025,.035,2.12,g);
    for(let k=-1;k<=1;k++){
      const y=.63+j*.6,z=18.56+k*.68;
      rock([0xa4ce40,0xff97ce,0x3ab7ff][j],5.83,y,z,.22,.216,.24,g);
      for(const d of [-1,1])rock(navy,6.012,y+.03,z+d*.083,.037,.047,.037,g);
    }
  }
}

function pond({cyl,tree,lamp,rock,box,group,animate,barriers}){
  const x=11.7,z=5.17-aquariumSite.dz;
  cyl(0x2194aa,x,.082,z,1.39,.164,1.39);
  barriers.push((u,v)=>hypot(u-x,v-z)<1.65);
  const koi=group(x,.21,z);
  animate.push(t=>koi.rotation.y=.56*t);
  for(let i=0;i<20;i++){
    const a=i*PI/10;
    rock(i%2?0xad8986:0xe2bea7,x+1.34*cos(a),.18,z+1.34*sin(a),.31,.23,.29);
    if(i%5===0){
      const u=.74*sin(a),v=.74*cos(a);
      rock(ivory,u,0,v,.28,.069,.103,koi).rotation.y=a;
      rock(0xff6a1f,u,.03,v,.108,.055,.097,koi).rotation.y=a;
      rock(ivory,u-.28*cos(a),0,v+.28*sin(a),.09,.035,.144,koi).rotation.y=a;
      cyl(0x81c33d,x+1.03*sin(a),.18,z+1.03*cos(a),.17,.028,.17);
    }
  }
  for(const [u,v] of [[5.44,20.98],[12.55,21.01],[19.4,1.56],[9,1.65]]){
    tree(u,v,.95);
    barriers.push((a,b)=>hypot(u-a,v-b)<.58);
    for(let i=0;i<15;i++){
      rock(0x73a537,u+.54*sin(i),.22,v+.54*cos(i),.31,.24,.31);
      rock(i%2?0xffadd0:0xffdf57,u+.59*sin(i),.42,v+.59*cos(i),.14,.14,.14);
    }
  }
  // Wrap the pond in a low border, leaving the western approach open.
  for(let i=0;i<23;i++){
    const a=-1.71+i*.123,u=x+1.77*cos(a),v=z+1.55*sin(a);
    rock(i%2?0x447f47:0x86b438,u,.2,v,.39,.26,.34);
    for(let j=0;j<3;j++)rock([0xff7191,0xffce57,0xffb4d4][(i+j)%3],
      u+.18*sin(j*4),.41+.07*cos(i+j),v+.16*cos(j*4),.092,.093,.08);
  }
  for(let j=0;j<5;j++){
    const a=j*1.25;
    for(let k=0;k<6;k++)rock(k%2?0xffb2cc:ivory,x+1.04*sin(a)+.07*cos(k),
      .22,z+1.04*cos(a)+.07*sin(k),.062,.059,.062);
  }
  lamp(10.98,21.4);lamp(7,21.4);lamp(12.5,5.48);
  box(ivory,9,.02,7,2,.04,2);
}

export function aquarium(api){
  const {group,barriers,block,paths,animate}=api;
  const indoors=(x,z)=>abs(x-9)<4.12&&z>7.8&&z<20.41;
  // World visibility belongs to the parent, independent of exhibit culling.
  const g=group(0,0,0,group());
  g.name='Aquarium exhibits';
  shell(api);pond(api);lobby(api,g);tunnel(api,g);schools(api,g);
  // A distant or overhead camera cannot see the tanks through the roof.
  function updateView(eye){
    g.visible=eye.y<10&&hypot(eye.x-9-aquariumSite.dx,eye.z-14-aquariumSite.dz)<23;
  }
  paths.push((x,z)=>indoors(x,z) ? .05 : null);
  for(const s of [-1,1]){
    block(9+s*4,14,.24,12);
    block(9+s*2.67,20,2.7,.26);
    block(9+s*3.32,18.55,1.4,2.3);
    barriers.push((x,z)=>hypot(x-9-s*1.61,z-18.72)<.76);
  }
  barriers.push((x,z)=>hypot(x-9,z-16.5)<1.12||
    (z>=7.73&&z<=14.29&&abs(x-9)>.87&&abs(x-9)<4));
  return {indoors:aquariumSite.query(indoors),updateView,route:[[9,23],[9,18.15],[10.35,17.8],[10.35,15.2],[9,14.85],[9,6.3]].map(p=>aquariumSite.point(...p)),
    destinations:aquariumSite.stops({'Aquarium lobby':[9,20.32,0],'Glass tunnel':[9,14.9,0],'Koi garden':[9,6.3,-PI/2]})};
}
