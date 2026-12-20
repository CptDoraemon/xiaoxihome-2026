const {PI,cos,sin}=Math;
const iron=0x38414b,shadow=0x171e25,rim=0x69747c;

// Broader planes on the main volumes, round sections on trim and fingers.
// Each row specifies centre, width radius and depth radius in sculpture space.
function casting(T,parent,name,material,coarse){
  const vertices=[],indices=[],colors=[];
  function loft(rows,color=iron,sides=12,transform=null,shape=null){
    const broad=rows.some(row=>row[3]>.1&&row[4]>.09);
    if(coarse)sides=Math.max(5,Math.ceil(sides*.5));
    const start=vertices.length/3,tint=new T.Color(color);
    for(const [j,[x,y,z,w,d]] of rows.entries()){
      for(let i=0;i<sides;i++){
        const a=i*2*PI/sides;
        const c=cos(a),s=sin(a),bevel=broad?1+.117*(2*c*s)**2:1;
        const v=new T.Vector3(x+w*c*bevel,y,z+d*s*bevel);
        if(shape)shape(v);
        if(transform)v.applyMatrix4(transform);
        vertices.push(v.x,v.y,v.z);
        colors.push(tint.r,tint.g,tint.b);
        if(j){
          const first=start+(j-1)*sides,k=first+i,l=first+(i+1)%sides;
          indices.push(k,k+sides,l,l,k+sides,l+sides);
        }
      }
    }
    const end=start+(rows.length-1)*sides;
    for(let i=1;i<sides-1;i++)indices.push(start,start+i,start+i+1,end,end+i+1,end+i);
  }
  function shaft(a,b,profile,color=iron,sides=10){
    const from=new T.Vector3(...a),axis=new T.Vector3(...b).sub(from);
    const direction=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().normalize());
    const m=new T.Matrix4().makeRotationFromQuaternion(direction).setPosition(from);
    const len=axis.length();
    loft(profile.map(([t,r,d=r])=>[0,len*t,0,r,d]),color,sides,m);
  }
  function oval(x,y,z,w,h,d,color=iron,tilt=0){
    const m=new T.Matrix4().makeRotationZ(tilt).setPosition(x,y,z);
    const rows=[];
    for(let i=0;i<=6;i+=coarse?2:1){
      const a=(i/6-.5)*PI;
      rows.push([0,h*sin(a),0,w*cos(a),d*cos(a)]);
    }
    loft(rows,color,10,m);
  }
  const line=(a,b,r,color=iron)=>shaft(a,b,[[0,r],[1,r]],color,8);
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material);
    mesh.name=name;
    mesh.castShadow=!coarse;mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }
  return {loft,shaft,oval,line,finish};
}

function guard({loft,shaft,oval,line}){
  // Waist, ribcage, trapezius and neck.
  loft([[0,1.98,0,.32,.196],[0,2.21,0,.388,.258],[0,2.51,0,.299,.193],
    [0,2.73,0,.345,.213],[0,2.968,0,.432,.206],[0,3.012,0,.466,.262],[0,3.228,0,.5,.226],
    [0,3.33,0,.393,.193],[0,3.415,0,.176,.151],[0,3.594,.012,.144,.131]],iron,16,null,v=>{
    if(v.z>0){
      const chest=Math.exp(-(((v.y-3.115)/.137)**2));
      v.z+=chest*(.093-.079*Math.exp(-((v.x/.072)**2)))*Math.min(1,v.z*7);
    }
  });
  for(const s of [-1,1]){
    for(let i=0;i<3;i++)oval(s*.125,2.877-i*.137,.194-i*.009,.132,.092,.061);
    line([0,3.252,.191],[s*.398,3.299,.096],.026);
    const shoulder=[s*.519,3.198,0],elbow=[s*.634,2.679+s*.051,.138];
    loft([[s*.526,3.067,0,.151,.165],[s*.528,3.242,0,.18,.19],
      [s*.499,3.348,0,.139,.144],[s*.469,3.377,0,.069,.096]],iron,8);
    shaft(shoulder,elbow,[[-.07,.123],[.21,.152],[.52,.174],[.81,.132],[1,.119],[1.13,.072]]);
    const hand=[s*.041,2.64+s*.119,.512];
    shaft(elbow,hand,[[-.114,.047],[0,.12],[.23,.149],[.67,.113],[.92,.088],[1,.084]]);
    for(const t of [.27,.67,.864]){
      const at=k=>elbow.map((v,i)=>v+(hand[i]-v)*k);
      line(at(t),at(t+.026),.177-t*.082,rim);
    }
    oval(...hand,.149,.133,.127);
    for(let j=0;j<4;j++)oval(.016*s,hand[1]+.057*(j-1.5),.603,.118,.029,.05,iron,-s*.047);
    oval(s*.104,hand[1]+.038,.572,.041,.098,.049,iron,s*.347);

    // Tapered thigh plates, patellae and fitted greaves.
    const leg=rows=>loft(rows.map(([x,y,z,w,d])=>[s*x,y,z,w,d]));
    leg([[.348,1.37,.049,.126,.132],[.308,1.59,.025,.161,.17],[.262,1.86,0,.206,.211],
      [.217,2.109,0,.236,.234],[.188,2.334,0,.205,.192],[.184,2.432,0,.143,.152]]);
    line([s*.349,1.613,.191],[s*.282,2.277,.215],.017,rim);
    oval(s*.357,1.363,.05,.145,.181,.162);
    leg([[.364,1.242,.14,.04,.032],[.364,1.398,.158,.122,.069],[.344,1.494,.152,.105,.042]]);
    leg([[.493,.378,0,.11,.118],[.492,.564,0,.101,.109],[.462,.806,-.01,.121,.152],
      [.418,1.086,-.031,.149,.179],[.383,1.245,0,.122,.124],[.366,1.343,.04,.117,.119]]);
    for(let j=0;j<8;j++){
      const t=j/7;
      oval(s*(.49-.09*t),.548+t*.583,.104+.034*t,.086+t*.035,.019,.024,rim);
    }
    oval(s*.498,.352,.086,.148,.117,.264);
    oval(s*.506,.292,.113,.169,.058,.278,shadow);
    for(let j=0;j<5;j++)oval(s*(.394+.05*j),.335,.334-.015*j,.034,.039,.072,iron);
  }
  // Bare face under a close-fitting rounded helmet.
  loft([[0,3.409,.119,.061,.075],[0,3.457,.091,.119,.136],[0,3.602,.037,.176,.186],
    [0,3.722,.024,.185,.194],[0,3.859,0,.161,.165],[0,3.934,0,.08,.092]]);
  for(const s of [-1,1]){
    oval(s*.075,3.641,.207,.064,.022,.015,shadow,s*.103);
    oval(s*.084,3.691,.199,.092,.03,.035,iron,s*.161);
    oval(s*.179,3.58,.003,.034,.083,.042);
    oval(s*.149,3.516,.106,.027,.117,.066,iron,-s*.23);
  }
  loft([[0,3.548,.239,.038,.036],[0,3.577,.239,.044,.047],[0,3.696,.207,.018,.012]]);
  oval(0,3.497,.224,.064,.012,.014,shadow);
  loft([[0,3.692,.004,.211,.236],[0,3.731,0,.216,.243],[0,3.815,0,.21,.229],
    [0,3.916,0,.168,.19],[0,3.98,0,.101,.115],[0,4.002,0,.01,.012]],iron,18);
  oval(0,3.709,.007,.22,.024,.247,rim);

  // Flared dao. The cutting edge sweeps back to the tip on the plinth.
  const blade=[[.202,.24,.004],[.121,.285,.085],[.044,.38,.147],[-.031,.524,.207],
    [-.064,.738,.249],[-.058,.977,.247],[-.032,1.395,.218],[0,2.151,.163],[0,2.395,.151]];
  loft(blade.map(([u,h,w])=>[u,h,.529,w,.053]),iron,14);
  for(let i=1;i<blade.length;i++){
    const edge=([u,h,w])=>[u-w,h,.529];
    line(edge(blade[i-1]),edge(blade[i]),.012,rim);
  }
  oval(0,2.407,.52,.246,.05,.183,rim);
  line([0,2.402,.515],[0,3.395,.515],.055,shadow);
  shaft([0,3.316,.515],[0,3.446,.515],[[0,.057],[.36,.107],[.73,.115],[1,.071]]);
}

function archer({loft,shaft,oval,line}){
  shaft([-1.242,1.142,0],[.366,1.975,0],[[0,.156,.181],[.108,.374,.327],
    [.264,.441,.391],[.556,.332,.302],[.803,.357,.333],[1,.21,.259]],iron,10);
  shaft([-1.131,1.547,0],[-1.464,.43,.19],[[0,.12],[.24,.185],[.68,.119],[1,.008]],shadow);
  for(const s of [-1,1]){
    const knee=[-.556+s*.147,.915,s*.221],hock=[-.806+s*.169,.571,s*.224];
    shaft([-.835,1.421,s*.219],knee,[[0,.195],[.34,.23],[.72,.152],[1,.109]]);
    oval(...knee,.109,.119,.108);
    oval(...hock,.067,.075,.072);
    shaft(knee,hock,[[0,.11],[.61,.083],[1,.064]]);
    line(hock,[-.72+s*.169,.325,s*.221],.063);
    oval(-.674+s*.169,.311,s*.221,.117,.089,.087,shadow);
    const elbow=[.425,1.734+s*.124,s*.207],fore=[.977+s*.071,1.847+s*.197,s*.22];
    shaft([.038,2.088,s*.138],elbow,[[0,.119],[.3,.185],[.63,.159],[1,.103]]);
    shaft(elbow,fore,[[0,.103],[.26,.129],[.73,.067],[1,.083]]);
    oval(...fore,.083,.083,.082);
    oval(...elbow,.108,.105,.103);
    shaft(fore,[.737,1.461+s*.218,s*.226],[[0,.084],[.26,.065],[.82,.051],[1,.081]]);
    oval(.696,1.411+s*.218,s*.226,.101,.079,.091,shadow,.49);
  }
  loft([[.157,1.825,0,.347,.284],[.265,2.061,0,.292,.261],[.24,2.244,0,.223,.216],
    [.196,2.412,0,.214,.244],[.141,2.611,0,.24,.34],[.101,2.782,0,.212,.377],
    [.082,2.884,0,.193,.28],[.093,2.997,0,.103,.119],[.098,3.111,0,.115,.108]]);
  for(const s of [-1,1]){
    oval(.286,2.722,s*.161,.124,.136,.19,iron,.171);
    for(let j=0;j<3;j++)oval(.405-.024*j,2.551-j*.118,s*.086,.061,.073,.101);
    oval(.111,2.798,s*.339,.142,.153,.153);
  }
  oval(.136,3.186,0,.196,.244,.178);
  oval(.268,3.106,0,.103,.13,.116);
  oval(.153,3.33,0,.19,.146,.194,shadow);
  for(let j=0;j<7;j++)oval(.038+.09*cos(j),3.276+.051*sin(j),.148*cos(j*2.4),.113,.119,.094,shadow);
  oval(.338,3.183,0,.059,.046,.036);
  for(const s of [-1,1]){
    oval(.282,3.226,s*.104,.046,.018,.028,shadow);
    line([.355,3.091,0],[.317,3.121,s*.087],.013,shadow);
  }
  const grip=[1.199,3.211,-.167],draw=[.291,2.984,.147];
  const arm=(a,b)=>shaft(a,b,[[-.05,.078],[.13,.113],[.44,.121],[.75,.101],[1,.079]]);
  const wrist=(a,b)=>shaft(a,b,[[0,.08],[.23,.099],[.63,.081],[1,.059]]);
  oval(-.518,2.864,.276,.092,.087,.093);
  arm([.124,2.805,-.332],[.693,3.004,-.242]);
  wrist([.681,3.001,-.242],grip);
  arm([.095,2.795,.356],[-.518,2.864,.276]);
  wrist([-.524,2.864,.276],draw);
  for(const p of [grip,draw])oval(...p,.096,.102,.094);
  const bow=t=>[.774+.432*cos(t)-.276*sin(t),3.08+.12*cos(t)+.927*sin(t),-.167];
  for(let j=-8;j<8;j++)line(bow(j*PI/16),bow((j+1)*PI/16),.029+.011*cos(j*PI/16),rim);
  for(const s of [-1,1])line(bow(s*PI/2),draw,.011,rim);
  line(draw,[1.57,3.331,-.289],.018,rim);
  shaft([1.548,3.323,-.282],[1.764,3.383,-.354],[[0,.066],[1,.002]],rim);
}

export function monuments(kit,plaza,depth){
  const {T,box,group}=kit;
  const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.42,roughness:.41});
  // Reflect the warm storefront and cool sky without a per-frame cube camera.
  metal.onBeforeCompile=shader=>{
    // Retain a softened chisel edge without duplicating the indexed vertices.
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      vec3 planeNormal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
      normal=normalize(mix(normal,planeNormal,.48));
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 r=reflect(-normalize(vViewPosition),normal);
      float skyBand=smoothstep(.0,.6,r.y);
      vec3 sheen=mix(vec3(.014,.013,.011),vec3(.108,.152,.214),skyBand);
      sheen+=vec3(.37,.216,.08)*pow(max(0.,dot(r,normalize(vec3(.88,.28,.36)))),9.);
      sheen+=vec3(.14,.19,.32)*pow(max(0.,dot(r,normalize(vec3(-.91,.28,.25)))),13.);
      outgoingLight+=sheen*(.17+min(.65,length(outgoingLight)*2.));
      #include <opaque_fragment>
    `);
  };
  const pairs=[];
  for(const side of [-1,1]){
    const base=group(2.292,0,2.64*side,plaza);
    base.scale.z=1/depth;
    const p=group(0,0,0,base);
    p.scale.setScalar(.88);
    p.rotation.y=PI/2+side*.182;
    box(0x20252a,0,.102,0,1.921,.205,1.557,p);
    box(0x3e444a,0,.222,0,1.953,.036,1.576,p);
    const name=side>0?'武士守护神':'开心人头马';
    const pair=[false,true].map(coarse=>{
      const model=casting(T,p,coarse?name+' LOD':name,metal,coarse);
      if(side>0)guard(model);
      else archer(model);
      const mesh=model.finish();
      mesh.visible=!coarse;
      return mesh;
    });
    pairs.push(pair);
  }
  return near=>{
    for(const [full,lite] of pairs){
      full.visible=near;
      lite.visible=!near;
    }
  };
}
