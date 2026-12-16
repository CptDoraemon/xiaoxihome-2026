// The nose points down local +Z. The wheel contact plane is y=0.
export function airliner({T,group,box,cyl,rod,animate}){
  const plane=group(),exterior=group(0,0,0,plane),cockpit=group(0,0,0,plane);
  const gear=group(0,0,0,exterior);
  plane.name='Island airliner';
  Object.assign(plane.userData,{exterior,cockpit,gear,eye:[0,1.61,2.71]});
  cockpit.visible=false;
  const white=0xfffaf6,red=0xe81f31,navy=0x0c1d34,alloy=0xa1adbf,ink=0x151b29;
  const {cos,sin,PI}=Math;
  // Every adjacent station pair shares the same ring subdivision.
  const positions=[],colors=[];
  function tri(a,b,c,paint){
    const tint=new T.Color(paint);
    for(const p of [a,b,c]){
      positions.push(...p);
      colors.push(tint.r,tint.g,tint.b);
    }
  }
  function quad(a,b,c,d,paint){tri(a,b,c,paint);tri(a,c,d,paint)}
  function loft(stations,paint){
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i];
      for(let j=0;j<a.length;j++){
        const k=(j+1)%a.length;
        quad(a[j],a[k],b[k],b[j],paint(i,j));
      }
    }
  }
  function section(x,y,z,w,h){
    return Array.from({length:20},(_,i)=>[x+w*cos(i*PI/10),y+h*sin(i*PI/10),z]);
  }
  // Tail cone, pressure cabin, sloping windscreen and rounded radome.
  const hull=[[-3.8,1.51,.02,.02],[-3.58,1.51,.22,.19],[-2.78,1.44,.43,.4],
    [-1.99,1.32,.661,.63],[-1.41,1.29,.726,.693],[1.97,1.29,.726,.693],
    [2.45,1.28,.704,.679],[2.87,1.25,.637,.611],[3.3,1.16,.514,.443],
    [3.58,1.12,.36,.299],[3.74,1.115,.205,.173],[3.8,1.113,.009,.009]];
  loft(hull.map(([z,y,w,h])=>section(0,y,z,w,h)),(_,j)=>j>=11&&j<=18?0xe0e5f0:white);
  // Map decals to the exact faceted hull by interpolating between ring vertices.
  function skin(s,z,angle,lift=.008){
    const i=hull.findIndex(row=>row[0]>=z),a=hull[i-1],b=hull[i];
    const f=(z-a[0])/(b[0]-a[0]),mix=j=>a[j]+f*(b[j]-a[j]);
    const j=Math.floor(angle),t=angle-j;
    const sample=fn=>fn(j*PI/10)*(1-t)+fn((j+1)*PI/10)*t;
    return [s*(mix(2)+lift)*sample(cos),mix(1)+(mix(3)+lift)*sample(sin),z];
  }
  for(const s of [-1,1]){
    for(let i=1;i<9;i++){
      const a=hull[i-1][0]+.001,b=hull[i][0];
      quad(skin(s,a,-.32),skin(s,b,-.32),skin(s,b,-.15),skin(s,a,-.15),red);
    }
    function panel(z,w,low,high,paint,lift){
      const p=(u,h)=>skin(s,z+w*u,h,lift);
      const corners=[[-.5,low+.14],[-.37,low],[.37,low],[.5,low+.14],
        [.5,high-.14],[.37,high],[-.37,high],[-.5,high-.14]];
      for(let j=0;j<8;j++)tri(p(0,(low+high)/2),p(...corners[j]),p(...corners[(j+1)%8]),paint);
    }
    for(let i=0;i<8;i++){
      const z=-1.39+i*.419;
      panel(z,.244,.231,1.419,alloy,.012);
      panel(z,.209,.3,1.36,navy,.022);
      panel(z,.163,.739,1.271,0x235483,.031);
    }
    for(const z of [-1.92,2.105]){
      panel(z,.358,-.75,1.762,0x687284,.019);
      panel(z,.319,-.69,1.697,white,.032);
      panel(z,.08,.48,1.01,navy,.052);
    }
    // Broad dark glazing follows the nose taper, interrupted by narrow mullions.
    for(const [start,end] of [[2.572,2.86],[2.884,3.299]]){
      for(let i=0;i<6;i++){
        const p=(j,h)=>skin(s,start+(end-start)*j/6,h,.019);
        const edge=j=>start<2.8?1.69+.05*j:2+.48*j;
        const low=j=>start<2.8?.395:.395+.058*j;
        const mid=j=>(edge(j)+low(j))*.5;
        for(const [a,b,c] of [[low,mid,navy],[mid,edge,0x1f416b]])
          quad(p(i,a(i)),p(i+1,a(i+1)),p(i+1,b(i+1)),p(i,b(i)),c);
      }
    }
    // A shallow cambered section folded up into a painted winglet.
    function wing(x,y,z,chord,h){
      return [[.52,0],[.405,.64],[-.16,1],[-.33,.61],[-.48,.25],
        [-.48,-.09],[-.185,-.4],[.41,-.35]].map(([a,b])=>[s*x,y+h*b,z+a*chord]);
    }
    loft([wing(.46,1.064,.084,1.94,.183),wing(1.52,1.09,-.396,1.33,.115),
      wing(3.71,1.298,-1.316,.59,.051),wing(3.805,1.34,-1.36,.51,.046),
      wing(3.949,1.852,-1.63,.213,.021),wing(3.95,1.864,-1.64,.195,0)],
      (i,j)=>i>=4?red:j===4?alloy:j===3?0xc6d0de:white);
    loft([wing(.175,1.46,-2.94,1.035,.1),wing(1.651,1.58,-3.482,.379,.036),
      wing(1.703,1.586,-3.515,.3,.002)],(i,j)=>i===2||j===0||j===7?red:white);
    // The engine lip turns back into a dark duct, leaving the fan visible.
    const x=s*1.614,y=.646;
    loft([[-.697,.176],[-.523,.223],[-.399,.292],[-.162,.383],[.464,.398],
      [.55,.376],[.58,.345],[.544,.301],[.366,.287]].map(([z,r])=>section(x,y,z,r,r)),
      i=>i<3?ink:i<=4?white:i<8?alloy:navy);
    box(alloy,x,1.04,-.212,.134,.248,.69,exterior).rotation.x=.133;
    cyl(ink,x,y,.33,.29,.075,.29,exterior).rotation.x=PI/2;
    const fan=group(x,y,.41,exterior);
    for(let i=0;i<14;i++){
      const a=i*PI/7;
      box(0x60748a,.161*cos(a),.161*sin(a),0,.231,.032,.041,fan).rotation.z=a+.135;
    }
    cyl(alloy,x,y,.453,.078,.107,.078,exterior).rotation.x=PI/2;
    animate.push(t=>fan.rotation.z=s*t*6);
    box(s>0?'!#ff3543':'!#52ffb1',3.828*s,1.39,-1.158,.061,.042,.055,exterior);
    box('!#fff7ca',.478*s,1.02,3.287,.087,.067,.088,exterior);
    // The two fin faces carry a raised maple leaf.
    const fin=[[.478,-1.63],[.59,-2.071],[1.53,-3.217],[1.57,-3.631],[.179,-3.56],[.147,-2.448]];
    const at=([y,z],side)=>[side*.065,1.219+y,z];
    for(let i=0;i<fin.length;i++){
      const a=fin[i],b=fin[(i+1)%fin.length];
      tri([s*.065,1.933,-2.981],at(a,s),at(b,s),red);
      if(s===1)quad(at(a,1),at(a,-1),at(b,-1),at(b,1),i===1?0xff4354:red);
    }
    const edge=[[0,.45],[.073,.278],[.149,.328],[.113,.083],[.221,.199],[.24,.132],
      [.334,.16],[.288,.021],[.339,-.014],[.146,-.148],[.186,-.219],[.014,-.19],[.023,-.364]];
    for(let i=1;i<edge.length;i++)for(const k of [-1,1]){
      const leaf=([u,h])=>[s*.071,2.092+h,-3.119+k*u];
      tri(leaf([0,0]),leaf(edge[i-1]),leaf(edge[i]),white);
      if(i===edge.length-1)tri(leaf([0,0]),leaf(edge[i]),leaf([0,-.364]),white);
    }
  }
  const shell=new T.BufferGeometry();
  shell.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  shell.computeVertexNormals();
  const mesh=new T.Mesh(shell,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;
  exterior.add(mesh);
  for(const [x,z] of [[-.815,-.43],[.815,-.43],[0,2.352]]){
    rod(alloy,[x,.165,z],[x*.933,x===0?.78:1.09,z-.1],.048,gear);
    rod(ink,[x,.171,z],[x*.881,.614,z-.354],.021,gear);
    for(const k of [-1,1]){
      cyl(ink,x+k*.093,.163,z,.163,.105,.163,gear).rotation.z=PI/2;
      cyl(alloy,x+k*.143,.163,z,.088,.023,.088,gear).rotation.z=PI/2;
    }
  }
  // A shallow, open windscreen frame keeps the horizon unobstructed.
  const dash=(c,x,y,z,w,h,d)=>box(c,x,y,z,w,h,d,cockpit);
  dash(ink,0,1.154,3.44,2.51,.465,.251);
  dash(0x394859,0,1.384,3.43,2.45,.065,.35);
  dash(ink,0,2.167,3.261,2.31,.13,.28);
  const windshield=new T.Mesh(new T.PlaneGeometry(1.74,.8),
    new T.MeshBasicMaterial({color:0xb8e7ff,transparent:true,opacity:.055,depthWrite:false,side:T.DoubleSide}));
  windshield.position.set(0,1.76,3.345);
  windshield.rotation.x=-.271;
  cockpit.add(windshield);
  for(const s of [-1,1]){
    rod(ink,[s*.87,1.381,3.45],[s*.597,2.14,3.238],.046,cockpit);
    dash(0x405066,s*.827,1.286,2.72,.105,.176,1.63);
    for(const x of [.164,.48]){
      dash(0x263e57,s*x,1.239,3.304,.276,.219,.027);
      dash('!#248ec9',s*x,1.287,3.285,.218,.084,.011);
      dash('!#a86b32',s*x,1.197,3.285,.218,.087,.011);
      for(let i=-2;i<=2;i++)dash('!#ffffce',s*x+.038*i,1.243,3.275,.021,.009,.009);
    }
    for(let i=0;i<5;i++)dash(i%3?'!#8be2ff':'!#ffb522',s*(.073+i*.1),1.38,3.25,.041,.016,.018);
  }
  return plane;
}
