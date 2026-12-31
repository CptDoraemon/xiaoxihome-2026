const ink=0x202836,metal=0xb6c5c8,glass=0x28445a,cream=0xffefc4;
const head='!#fff2c9',tail='!#e4321b',amber='!#ffa233';
const cars=[
  // Name, paint, length, roof height, front and rear pillars, tailgate.
  ['爱丽舍',0x56c0af,2.55,.94,-.7,.8,false],
  ['富康',0xa13542,2.34,.95,-.71,1.02,true],
  ['3 系',0x345181,2.62,.87,-.72,.86,false],
  ['307',0xe3b86e,2.42,1.04,-.85,1.05,true],
  ['麻木',0xaf3926,1.86],
  ['桑塔纳',0x363e4b,2.62,.93,-.67,.77,false]
];

// Join successive chamfered cross-sections. The lower body, window band
// and roof share their edges, including the raked front and rear screens.
function bodywork(T,p,sections){
  const xyz=[],rgb=[];
  let previous;
  for(const [y,r,f,b,bevel,paint] of sections){
    const row=[[-r+bevel,f],[r-bevel,f],[r,f+bevel],[r,b-bevel],
      [r-bevel,b],[-r+bevel,b],[-r,b-bevel],[-r,f+bevel]].map(([x,z])=>[x,y,z]);
    const color=new T.Color(paint);
    function face(...points){
      for(const v of points){xyz.push(...v);rgb.push(color.r,color.g,color.b)}
    }
    if(previous)for(let j=0;j<8;j++){
      const k=(j+1)%8;
      face(previous[j],row[j],row[k],previous[j],row[k],previous[k]);
    }
    if(!previous||y===sections.at(-1)[0])for(let i=1;i<7;i++){
      if(previous)face(row[0],row[i+1],row[i]);
      else face(row[0],row[i],row[i+1]);
    }
    previous=row;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  p.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.48})));
}

function wheel({cyl},p,x,z,r){
  const side=Math.sign(x);
  for(const [tint,size,w,d] of [[ink,1,.14,0],[metal,.62,.025,.071],[0x516073,.335,.03,.074],[cream,.16,.032,.078]]){
    cyl(tint,x+side*d,r,z,r*size,side?w:2*d+w,r*size,p).rotation.z=Math.PI/2;
  }
}

function tricycle(kit,p,paint){
  const {box,rod,cyl,rock}=kit,green=0x265f50;
  wheel(kit,p,0,-.73,.185);
  box(ink,0,.215,.19,.81,.104,1.26,p);
  box(paint,0,.409,.51,.82,.35,.67,p);
  box(0x572e26,0,.618,.534,.784,.083,.45,p);
  box(0x572e26,0,.744,.755,.8,.25,.086,p);
  box(ink,0,.518,-.164,.39,.098,.336,p);
  box(paint,0,.425,-.446,.444,.371,.134,p).rotation.x=-.23;
  box(green,0,1.215,.22,.95,.119,1.425,p);
  box(cream,0,1.151,.22,.96,.049,1.441,p);
  box(green,0,.94,.875,.872,.41,.055,p);
  box(glass,0,.951,.906,.645,.226,.017,p);
  box(0x335376,0,.404,.854,.32,.105,.023,p);
  for(const s of [-1,1]){
    wheel(kit,p,s*.404,.55,.19);
    box(paint,s*.421,.46,.54,.132,.09,.545,p);
    box(tail,s*.318,.476,.858,.108,.12,.034,p);
    for(const z of [-.4,.168,.802])rod(green,[s*.37,.256,z],[s*.412,1.155,z],.023,p);
    rod(metal,[s*.09,.185,-.73],[s*.074,.755,-.505],.026,p);
    rod(ink,[0,.77,-.5],[s*.27,.768,-.43],.022,p);
    rod(0x286481,[s*.09,.814,-.15],[s*.226,.769,-.443],.046,p);
    rock(ink,s*.13,.475,-.29,.061,.153,.115,p);
  }
  rock(0x2b6992,0,.719,-.144,.151,.219,.13,p);
  rock(0xe6a56b,0,.993,-.173,.122,.138,.132,p);
  rock(ink,0,1.063,-.15,.132,.089,.144,p);
  for(const [tint,r,z] of [[ink,.114,-.644],[head,.084,-.69]])cyl(tint,0,.585,z,r,.067,r,p).rotation.x=Math.PI/2;
}

export function roadVehicle(kit,i){
  const {box,rod,group,T}=kit,p=group();
  const [name,paint,length,h,f,b,hatch]=cars[i];
  p.name=name;
  p.userData.keepSilhouette=true;
  if(i===4)tricycle(kit,p,paint);
  else{
    const l=length/2,front=f+(i===5?.237:.333),rear=b-(hatch?.11:.26);
    const lower=i===0?0xe8e3c9:paint;
    bodywork(T,p,[
      [.171,.439,-l+.057,l-.061,.087,ink],[.244,.48,-l,l,.085,ink],
      [.38,.49,-l,l,.098,lower],[.469,.49,-l+.016,l-.007,.089,paint],
      [.543,.456,f,b,.061,paint],[h-.07,.395,front,rear,.06,glass],
      [h-.036,.396,front,rear,.062,paint],[h,.337,front+.066,rear-.069,.075,paint]
    ]);
    for(const side of [-1,1]){
      for(const z of [-.622*l,.614*l]){
        wheel(kit,p,side*.445,z,.189);
        for(let j=0;j<7;j++){
          const at=a=>[side*.492,.189+.211*Math.sin(a),z+.211*Math.cos(a)];
          rod(ink,at(j*Math.PI/7),at((j+1)*Math.PI/7),.013,p);
        }
      }
      const pillar=(a,b,r,color)=>rod(color,[side*.455,.542,a],[side*.396,h-.068,b],r,p);
      pillar(f+.051,front+.05,.023,paint);
      pillar(.105,.105,.024,ink);
      pillar(b-.052,rear-.042,hatch?.044:.035,paint);
      box(metal,side*.47,.532,.025,.017,.02,b-f-.18,p);
      box(ink,side*.491,.361,-.01,.019,.043,1.12,p);
      for(const z of [-.05,.519])box(metal,side*.486,.475,z,.024,.029,.114,p);
      box(ink,side*.502,.589,f+.142,.147,.076,.115,p);
      box(paint,side*.526,.6,f+.12,.112,.063,.089,p);
      box(head,side*.311,.407,-l,.205,.094,.036,p);
      box(amber,side*.416,.402,-l+.03,.046,.084,.034,p);
      box(tail,side*.325,.403,l,.176,.118,.034,p);
      box(cream,side*.286,.404,l+.021,.043,.075,.015,p);
      box(ink,0,.27,side*l,.887,.075,.069,p);
      box(0x295792,0,.299,side*(l+.044),.272,.093,.02,p);
    }
    box(ink,0,.409,-l-.006,.349,.091,.024,p);
    box(metal,0,.41,-l-.024,.317,.018,.013,p);
    if(hatch)box(paint,0,h-.034,rear,.799,.042,.144,p);
    if(i===0){
      box(ink,0,h+.021,0,.45,.057,.167,p);
      box('!#fff5bf',0,h+.102,0,.402,.128,.139,p);
      for(const s of [-1,1])box(0x258175,0,h+.097,s*.071,.271,.042,.01,p);
    }
  }
  return {model:p,half:length/2+.06};
}
