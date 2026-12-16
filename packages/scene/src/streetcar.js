// Local -Z is the leading end. Both sets of doors share one pair of
// sliding assemblies, so timetable updates only need two transforms.
export function streetcar({T,group,box,cyl,rock,rod,sign}){
  const v=group();
  v.name='TTC 509';
  const red=0xe62332,cream=0xfff3db,steel=0x455062,ink=0x192137,
    yellow=0xffb116,silver=0xa8afba,light='!#fff1b3',amber='!#ffa927';
  const panel=(c,x,y,z,w,h,d,parent=v)=>box(c,x,y,z,w,h,d,parent);
  const pole=(a,b,r=.018,c=yellow)=>rod(c,a,b,r,v);
  const glass=[],body=[],colors=[];
  function face(a,b,c,d,tint){
    const color=tint&&new T.Color(tint);
    for(const p of [a,b,c,a,c,d]){
      if(color){body.push(...p);colors.push(color.r,color.g,color.b)}
      else glass.push(...p);
    }
  }
  // Each profile runs from the broad centre of the windscreen to the
  // chamfer at the corner. The upper cab slopes back under the visor.
  const profile=[
    [.22,.92,3.88,steel],[.34,1.09,3.99,red],[1,1.12,3.99,cream],
    [1.11,1.12,3.98,ink],[1.16,1.12,3.97,null],[2.25,1.12,3.73,ink],
    [2.32,1.12,3.72,cream],[2.62,1.10,3.71,cream],[2.76,.98,3.62]
  ];
  for(const k of [-1,1]){
    for(let i=0;i<profile.length-1;i++){
      const end=([y,w,d])=>[[-w,y,3.55*k],[.19-w,y,d*k],[w-.19,y,d*k],[w,y,3.55*k]];
      const a=end(profile[i]),b=end(profile[i+1]);
      for(let j=0;j<3;j++)face(a[j],a[j+1],b[j+1],b[j],profile[i][3]);
      if(i===4)for(let j=0;j<4;j++)pole(a[j],b[j],.041,ink);
    }
    pole([0,1.12,k*3.98],[0,2.3,k*3.73],.024,ink);
    panel(ink,0,.31,3.98*k,1.79,.175,.075);
    panel(cream,0,2.35,3.602*k,1.89,.077,.208);
    panel(steel,0,.333,3.851*k,1.81,.05,.215);
    for(const s of [-1,1]){
      for(const [c,r,d] of [[steel,.143,4],[k<0?light:'!#ff6347',.105,4.036]])
        cyl(c,s*.701,.71,d*k,r,.051,r,v).rotation.x=Math.PI/2;
      panel(amber,s*.9,2.46,k*3.71,.096,.068,.045);
    }
    panel(ink,0,2.47,k*3.721,1.68,.307,.043);
    const board=sign('509  HARBOURFRONT',0,2.47,k*3.753,1.61,v,'#ffcd48');
    board.rotation.y=k<0?Math.PI:0;
    board.scale.y=.86;
    for(const s of [-1,1])
      panel(cream,.269*s,.711,k*4.003,.321,.042,.017).rotation.z=s*.18;
    panel(cream,0,.71,k*4.004,.255,.199,.02);
    panel(red,0,.72,k*4.017,.21,.15,.012);
    panel(cream,0,.72,k*4.025,.031,.111,.012);
    panel(cream,0,.77,k*4.025,.157,.027,.012);
  }
  panel(ink,0,.238,0,1.82,.167,7.66);
  panel(steel,0,.335,0,2.19,.05,7.68);
  panel(cream,0,2.52,0,2.19,.405,7.11);
  panel(cream,0,2.733,0,1.98,.055,7.24);
  panel(cream,0,2.84,.51,1.24,.2,1.73);
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)panel(steel,side*.625,2.784+j*.056,.51,.02,.027,1.44);
    panel(cream,side*1.034,2.677,0,.157,.14,7.09).rotation.z=-side*.71;
    panel(cream,side*1.065,2.458,0,.112,.299,7.11);
    panel(ink,side*1.08,2.29,0,.081,.075,7.11);
    for(const end of [-1,1]){
      panel(amber,side*1.125,2.483,3.37*end,.024,.065,.15);
      for(const z of [1.88*end,2.82*end]){
        for(const [x,c,r] of [[.716,ink,.215],[.81,silver,.183],[.869,steel,.11]])
          cyl(c,side*x,.234,z,r,.122,r,v).rotation.z=Math.PI/2;
      }
      panel(steel,side*.865,.23,2.35*end,.087,.084,1.02);
    }
    const wall=(a,b,n)=>{
      const z=(a+b)/2,d=b-a,x=side*1.08;
      panel(red,x,.7,z,.08,.64,d);
      panel(0xb82130,x,.375,z,.075,.161,d);
      panel(cream,x,1.051,z,.08,.1,d);
      panel(ink,x,1.125,z,.091,.058,d);
      panel(cream,side*1.032,.73,z,.021,.722,d);
      face([x,1.15,a],[x,1.15,b],[x,2.26,b],[x,2.26,a]);
      for(let i=0;i<=n;i++){
        const at=a+i*d/n;
        panel(ink,x,1.7,at,.088,1.141,.062);
        for(const k of [-1,1]){
          if(i===0&&k<0||i===n&&k>0)continue;
          panel(ink,x,2.222,at+k*.064,.077,.068,.156).rotation.x=-k*.79;
        }
      }
    };
    if(side<0)wall(-3.55,3.55,6);
    else{wall(-3.55,-3.02,1);wall(-1.88,1.88,3);wall(3.02,3.55,1)}
    for(const end of [-1,1]){
      panel(cream,side*1.124,.743,end*.344,.019,.056,.45).rotation.x=-end*.22;
      panel(amber,side*1.126,.912,end*1.74,.018,.07,.084);
    }
    const crest=sign('TTC',side*1.135,.74,0,.5,v,'#fffcf4');
    crest.rotation.y=side*Math.PI/2;
    crest.scale.y=2.3;
  }
  const leaves=[group(0,0,0,v),group(0,0,0,v)];
  for(const z of [-2.45,2.45]){
    panel(yellow,.968,.371,z,.265,.022,1.13);
    for(let j=-4;j<=4;j++)panel(steel,.995,.388,z+j*.118,.142,.013,.042);
    for(const s of [-1,1]){
      const leaf=leaves[s===1?1:0],at=z+.283*s;
      for(const y of [.523,2.107])panel(cream,1.09,y,at,.058,.319,.561,leaf);
      for(const k of [-1,1]){
        panel(cream,1.09,1.317,at+k*.221,.062,1.29,.122,leaf);
        panel(ink,1.09,1.317,at+k*.16,.069,1.276,.032,leaf);
        panel(ink,1.09,1.317+k*.63,at,.069,.033,.331,leaf);
      }
      panel(ink,1.09,1.316,at+s*.272,.063,1.903,.023,leaf);
      panel(yellow,1.015,1.133,at-s*.183,.034,.644,.033,leaf);
      panel(ink,1.09,1.314,z+s*.571,.09,1.913,.05);
      pole([.815,.36,z+s*.582],[.815,2.29,z+s*.582],.029);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(body,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  v.add(new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})));
  const panes=new T.BufferGeometry();
  panes.setAttribute('position',new T.Float32BufferAttribute(glass,3));
  v.add(new T.Mesh(panes,new T.MeshBasicMaterial({color:0x82cdef,transparent:true,opacity:.134,
    side:T.DoubleSide,depthWrite:false})));

  const seats=[];
  // Occupied seats aren't offered by the boarding search. Riders share
  // the shell's existing batches, including the faces and knitted hats.
  function commuter(x,z,coat,skin,hair){
    panel(coat,x,1.075,z,.305,.422,.225);
    rock(hair,x,1.494,z-.011,.216,.235,.206,v);
    rock(skin,x,1.456,z-.079,.187,.189,.178,v);
    if(z<0){
      rock(0x2453ae,x,1.64,z-.05,.237,.143,.229,v);
      panel(0x2453ae,x,1.595,z-.21,.328,.031,.198);
    }else if(z>1){
      rock(hair,x,1.65,z+.107,.135,.127,.116,v);
    }
    for(const s of [-1,1]){
      panel(ink,x+s*.067,1.474,z-.234,.023,.038,.021);
      panel(ink,x+s*.087,.902,z-.208,.137,.119,.392);
      panel(ink,x+s*.087,.669,z-.364,.129,.467,.119);
      panel(cream,x+s*.087,.421,z-.422,.146,.113,.234);
      rod(coat,[x+s*.161,1.22,z],[x+s*.186,1.03,z-.148],.066,v);
      rod(skin,[x+s*.186,1.03,z-.148],[x+s*.083,.986,z-.309],.044,v);
    }
  }
  for(const side of [-1,1]){
    const x=.746*side;
    for(const z of [-1.32,-.42,.48,1.38,3.36]){
      panel(steel,x,.573,z,.291,.412,.344);
      panel(cream,x,.744,z,.542,.098,.494);
      panel(red,x,.814,z,.505,.103,.487);
      panel(cream,x,1.058,z+.212,.529,.64,.089).rotation.x=.1;
      panel(0xce202b,x,1.069,z+.169,.492,.573,.118).rotation.x=.1;
      if(side<0&&z===-1.32)commuter(x,z,0x2883c7,0xbf7242,0x26191a);
      else if(side<0&&z===.48)commuter(x,z,0x428156,0xffc189,0xcdc2be);
      else if(side<0&&z===1.38)commuter(x,z,0xffac25,0xef9959,0x502f26);
      else seats.push([x,1.536,z-.043,side*(z>3?.16:.27)]);
    }
    const rail=side*.447;
    pole([rail,2.151,-2.91],[rail,2.151,3.19],.024);
    for(const z of [-1.877,.03,1.87]){
      pole([rail,2.15,z],[rail*.812,2.33,z],.024);
      if(side<0||z===.03){
        pole([rail,2.15,z],[rail*1.32,1.934,z],.026);
        pole([rail*1.32,1.934,z],[rail*1.32,.36,z],.026);
        panel(steel,rail*1.32,1.28,z,.069,.144,.082);
        panel(red,rail*1.32,1.29,z+.047,.048,.059,.016);
      }
    }
    for(const z of [-2.32,-1.141,-.452,.653,1.405,2.32]){
      panel(steel,rail,2.083,z,.032,.151,.043);
      for(const k of [-1,1])pole([rail,2.014,z],[rail,1.875,z+k*.084],.016);
      pole([rail,1.875,z-.084],[rail,1.875,z+.084],.016);
    }
  }
  for(let j=-3;j<=3;j++){
    panel(silver,0,2.314,j,.62,.034,.229);
    panel(light,0,2.293,j,.55,.035,.166);
    for(const s of [-1,1])for(let i=0;i<3;i++)
      panel(steel,(.598+.044*i)*s,2.304,j,.022,.034,.298);
  }
  // Driver's console, illuminated controls and half-height partition.
  panel(steel,-.519,.74,-3.54,.946,.775,.49);
  panel(ink,-.519,1.127,-3.498,.868,.119,.371).rotation.x=-.18;
  panel('!#45c6f9',-.603,1.203,-3.517,.343,.018,.158).rotation.x=-.18;
  for(let i=0;i<6;i++)panel(i%3?light:amber,-.319+.071*(i%3),1.214-.011*(i>>2),-3.56+.086*Math.floor(i/3),.052,.042,.054);
  pole([-.848,1.15,-3.478],[-.848,1.26,-3.383],.024,steel);
  panel(ink,-.848,1.266,-3.381,.135,.051,.061);
  panel(steel,-.48,.769,-2.156,1.109,.82,.084);
  panel(silver,-.48,1.176,-2.156,1.146,.04,.105);
  panel(steel,-.471,.773,-2.88,.564,.162,.52);
  panel(ink,-.471,1.112,-2.622,.519,.728,.14);
  sign('509  HARBOURFRONT',0,2.129,-2.103,1.328,v,'#ffbc41');
  const operator=group(-.466,.841,-2.861,v);
  operator.name='TTC operator';
  const skin=0xffb879;
  panel(ink,0,.266,0,.334,.447,.248,operator);
  rock(0x4c251c,0,.648,.058,.228,.245,.219,operator);
  rock(skin,0,.644,-.044,.193,.212,.197,operator);
  cyl(ink,0,.822,0,.236,.124,.22,operator);
  panel(ink,0,.77,-.19,.351,.032,.28,operator);
  panel(red,0,.813,-.22,.091,.044,.014,operator);
  for(const s of [-1,1]){
    panel(ink,s*.071,.658,-.22,.029,.046,.02,operator);
    rod(cream,[s*.174,.423,0],[s*.219,.215,-.154],.073,operator);
    rod(skin,[s*.219,.215,-.154],[s*.229,.329,-.441],.048,operator);
  }
  function doors(fraction){
    const slide=Math.max(0,Math.min(1,fraction));
    leaves.forEach((leaf,i)=>leaf.position.set(.087*Math.min(1,slide*6),0,(2*i-1)*.558*slide));
  }
  return {v,doors,driver:[-.466,1.549,-2.861],seats};
}
