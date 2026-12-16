import {white,cream,gold,wood,steel,red} from './palette.js';

const {PI,sin,cos,abs,hypot}=Math;
const teal=0x165363,navy=0x19304f,alloy=0x98a9ae;

export function terminal(api){
  const {T,scene,box,rock,cyl,sign,block,paths}=api;
  const front=-48.3,rear=-52.6;
  const indoors=(x,z)=>abs(x+54)<4.56&&z>=rear-.12&&z<=front+.26;
  paths.push((x,z)=>indoors(x,z)?.07:null);
  const panes=[];
  function windowBay(x,z,u,v,a,b){
    panes.push(x,.09,z,u,.09,v,u,b,v,x,.09,z,u,b,v,x,a,z);
  }
  // Identical cross sections for the copper soffit, curtain wall and standing seams.
  const height=x=>3.1-.37*cos(x*PI/2.25);
  for(let i=-24;i<24;i++){
    const x=i*.2,a=height(x),b=height(x+.2),r=Math.atan2(b-a,.2);
    const w=hypot(.2,b-a)+.013;
    function strip(color,h,z,depth,d){
      box(color,x-53.9,(a+b)*.5+h,z,w,depth,d).rotation.z=r;
    }
    strip(i%3?0xe2edf2:0xcbdde5,.19,-50.45,.174,5.07);
    strip(i%2?0xcb8042:0xd99551,.054,-50.45,.11,5.05);
    for(let j=-3;j<=3;j++){
      const z=-50.45+j*.831;
      strip(white,.286,z,.05,.044);
      if(j%2){
        strip(abs(j)===3?cream:wood,-.04,z,.14,.132);
        strip(gold,-.102,z,.038,.046);
      }
    }
    if(i%2===0&&i>=-22&&i<22){
      const h=height(x+.4);
      for(const z of [front,rear]){
        if(z===front&&x>=-1.21&&x<1.19)continue;
        windowBay(x-54,z,x-53.6,z,a,h);
        const onBay=i%4===0||i===-22||z===front&&i===-6;
        if(onBay)box(teal,x-54,a/2,z,.053,a,.093);
      }
      if(i%6===0)for(const z of [-51.27,-49.62]){
        cyl(0x884126,x-54,a-.12,z,.127,.043,.127);
        cyl('!#fff6ab',x-54,a-.154,z,.102,.027,.102);
      }
    }
  }
  for(const s of [-1,1]){
    const x=-54+4.45*s;
    block(x,-50.45,.15,4.3);
    box(cream,x,.463,-50.45,.14,.92,4.3);
    box(cream,x,2.49,-50.45,.15,.56,4.3);
    windowBay(x,rear,x,front,2.21,2.21);
    for(let i=0;i<=4;i++)box(i%4?teal:cream,x,1.37,rear+1.075*i,i%4?.098:.22,2.74,i%4?.083:.23);
    const mid=-54+s*2.65;
    block(-54+s*2.74,front,3.42,.16);
    for(const z of [front,rear]){
      box(teal,z===front?-54+2.84*s:mid,.14,z,z===front?3.28:3.68,.19,.11);
      box(teal,mid,2.31,z,3.68,.063,.12);
      box(teal,-54+s*(z===front?1.2:.8),1.39,z,.094,2.78,.11);
    }
    // Open sliding leaves under a separate entrance canopy.
    box(cream,-54+s*1.17,1.17,-47.82,.119,2.34,.126);
    box(wood,-54+s*1.06,1.15,-48.19,.067,2.3,.065);
    box(gold,-54+s*1.01,1.01,-48.13,.037,.48,.04);
    box(teal,-54+s*1.41,.16,-48.19,.76,.17,.063);
    windowBay(-54+s*1.06,-48.19,-54+s*1.76,-48.19,2.27,2.27);
  }
  block(-54,rear,9,.12);
  for(const y of [.14,2.31])box(teal,-54,y,rear,1.6,.083,.113);
  box(cream,-54,2.383,-47.99,2.94,.146,.82);
  box(gold,-54,2.296,-47.66,2.83,.038,.062);
  sign('DEPARTURES',-54,2.569,-47.66,2.16);
  const glass=new T.BufferGeometry();
  glass.setAttribute('position',new T.Float32BufferAttribute(panes,3));
  const skin=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,color:0x3794a4,opacity:.2,depthWrite:false});
  skin.forceSinglePass=true;
  scene.add(new T.Mesh(glass,skin));

  box(0x996957,-54,-.037,-50.45,9,.138,4.3);
  for(let i=0;i<15;i++)for(let j=0;j<7;j++)
    box((i+j)%3?0xffdfbf:0xf9d4ac,i*.6-58.2,.05,j*.61-52.28,.596,.04,.606);
  // Two banks of shell seats with continuous runners and end armrests.
  for(const z of [-49.65,-51.1]){
    block(-51.83,z,2.13,.76);
    box(steel,-51.83,.439,z,2.01,.092,.116);
    for(let i=-1;i<=1;i++){
      const x=-51.83+i*.68;
      box(teal,x,.48,z,.631,.153,.535);
      box(0x308697,x,.538,z,.606,.071,.475);
      box(0x28777e,x,.814,z-.265,.625,.599,.122).rotation.x=-.18;
    }
    for(const s of [-1,1]){
      const x=-51.83+s*1.025;
      box(alloy,x,.737,z,.054,.054,.52);
      box(alloy,x,.583,z+.199,.054,.326,.054);
      for(const d of [-1,1])box(alloy,x-s*.21,.25,z+d*.119,.085,.456,.075).rotation.x=-d*.58;
    }
  }
  // Hard-shell carry-ons with recessed telescopic handles.
  for(const [x,z,col] of [[-52.99,-49.52,0x2964b0],[-50.53,-51.05,red]]){
    box(col,x,.428,z,.335,.594,.232);
    for(let i=-2;i<=2;i++)box(col,x+i*.064,.432,z-.12,.032,.516,.035);
    for(const s of [-1,1]){
      rock(steel,x+.12*s,.115,z,.055,.056,.061);
      box(alloy,x+.086*s,.847,z,.018,.277,.018);
    }
    box(steel,x,.987,z,.225,.041,.058);
  }

  // Gate alcove, boarding display and attendant facing the waiting area.
  box(cream,-56,1.16,-48.37,2.16,2.32,.106);
  for(const s of [-1,1]){
    box(teal,-56+s*.362,1.085,-48.45,.703,2.17,.083);
    box(0x50808e,-56+s*.362,1.17,-48.507,.567,1.836,.049);
    box(gold,-56+s*.112,1,-48.561,.032,.37,.068);
  }
  box(wood,-56,2.423,-48.487,2.27,.49,.148);
  sign('GATE  1',-56,2.423,-48.567,2.196).rotation.y=PI;
  block(-56.529,-49.49,1.39,.63);
  box(wood,-56.529,.55,-49.49,1.39,.974,.63);
  box(cream,-56.529,.602,-49.49,1.408,.81,.652);
  box(wood,-56.529,1.046,-49.49,1.52,.093,.73);
  box(steel,-56.16,1.19,-49.51,.081,.247,.092);
  box(navy,-56.16,1.37,-49.51,.496,.312,.057).rotation.x=.19;
  box(navy,-56.74,1.08,-48.993,.39,.64,.226);
  for(const s of [-1,1]){
    box(white,-56.74+.222*s,1.222,-49.071,.124,.359,.153).rotation.x=.32;
    box(steel,-56.74+.066*s,1.603,-49.16,.027,.042,.022);
  }
  rock(0xffbe86,-56.74,1.588,-48.99,.2,.226,.196);
  rock(0x533327,-56.74,1.725,-48.954,.221,.141,.218);
  rock(0x533327,-56.74,1.761,-48.751,.124,.119,.118);
  box(red,-56.74,1.391,-49.117,.195,.074,.065).rotation.z=.24;
  for(const [x,z] of [[-57.91,-49.4],[-50.06,-48.93],[-57.76,-51.99]]){
    block(x,z,.513,.493);
    rock(cream,x,.333,z,.32,.34,.32);
    for(let j=0;j<8;j++){
      const a=j*2.4;
      rock(j%2?0x6f9d2e:0xa4bd37,x+.164*sin(a),.796+.124*sin(j),z+.164*cos(a),
        .101,.378,.105).rotation.set(.71,a,0,'YXZ');
    }
  }
  return {indoors,gate:[-55.5,-49.62],destinations:{'Departure lounge':[-53.72,-52.04,PI]}};
}
