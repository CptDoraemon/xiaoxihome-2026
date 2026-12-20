// A miniature behind the auditorium's screen opening. All movement is in 3D.
const {PI,sin,cos}=Math;
const gold='!#ffbc3a',glow='!#fff290',white='!#fff5dc',black='!#292137',red='!#eb393b';

export function crossing(kit,room){
  const {group,box,cyl,rock,rod,cone,ball,part}=kit;
  const stage=group(0,1.34,-1.45,room);
  stage.name='护藕使者';
  const skies=[['#ff9964','#70509a','#28396c'],['#529fcb','#34478b','#121640']].map((colors,i)=>{
    const sky=group(0,0,-5,stage);
    for(let j=0;j<48;j++){
      const k=j/48;
      const c=new kit.T.Color(colors[k<.5?0:1]).lerp(new kit.T.Color(colors[k<.5?1:2]),(2*k)%1);
      box('!#'+c.getHexString(),0,1+j*.175,0,30,.18,.08,sky);
    }
    ball(i?white:glow,-3.74,4.69,.21,.69,.69,.074,sky);
    if(i)for(let j=0;j<93;j++)ball(white,8*sin(j*136),3.8+3.9*(j*.651%1),.13,.019,.019,.019,sky);
    return sky;
  });
  for(let i=0;i<54;i++){
    const h=.46+.97*(.5+.5*sin(i*74));
    box(i%2?'!#605184':'!#504876',(i-27)*.3,1.45+h/2,-4.53,.34,h,.34,stage);
  }
  // Guishan, the truss bridge, and a gold-roofed tower on the opposite shore.
  cyl('!#413763',-4.91,3.26,-4,.065,2.48,.065,stage);
  cyl('!#413763',-4.91,4.02,-4,.221,.21,.221,stage);
  rod(gold,[-4.91,4.1,-4],[-4.91,5.14,-4],.022,stage);
  for(const h of [1.54,1.81])box('!#393052',0,h,-3.83,15,.074,.26,stage);
  for(let j=-18;j<18;j++){
    const x=j*.371;
    rod(black,[x,1.54,-3.73],[x+.186,1.81,-3.73],.03,stage);
    rod(black,[x+.186,1.81,-3.73],[x+.371,1.54,-3.73],.03,stage);
    ball(gold,x,1.882,-3.71,.035,.035,.035,stage);
    if(j%4===0)box(black,x,1.16,-3.8,.175,.82,.232,stage);
  }
  for(let j=0;j<17;j++)rock(j%2?'!#17485c':'!#27556c',4.4+1.64*sin(j*7),1.63+.23*cos(j),-3.3,.83,.96,.63,stage);
  for(let j=0;j<5;j++){
    const y=2.62+j*.5,r=1.12-.091*j;
    cyl('!#ae3c28',4.25,y,-3.35,r*.61,.443,r*.61,stage);
    for(let k=-2;k<=2;k++)box(glow,4.25+k*r*.22,y,-3.35+r*.604,.093,.194,.06,stage);
    cone(gold,4.25,y+.367,-3.35,r,.421,r,stage);
    for(const s of [-1,1])rod(gold,[4.25+s*r*.66,y+.181,-3.35],[4.25+s*r,y+.321,-3.35],.053,stage);
  }
  rod(gold,[4.25,4.93,-3.35],[4.25,5.59,-3.35],.039,stage);
  box('!#176684',0,.38,-1.93,29,.87,5.19,stage);
  const ripples=group(0,.832,0,stage);
  for(let j=0;j<104;j++)box(j%3?'!#4ca9bf':'!#ffce8c',10*sin(97*j),0,-3.45+j*.038,.12+.42*(j%7)/7,.021,.065,ripples);

  // Glints below the prow remain visible from the low seat in row eight.
  const waves=group(0,0,1.029,stage);
  for(let i=0;i<83;i++){
    box(i%5===0?'!#f79167':i%2?'!#3886ac':'!#56afc2',7.5*sin(i*79),.053+.73*(i*17%83)/83,0,.14+(i%9)*.058,.025,.016,waves);
  }
  const boat=group(0,1,0,stage);
  const paper=(points,color)=>{
    const geo=new kit.T.BufferGeometry();
    geo.setAttribute('position',new kit.T.Float32BufferAttribute(points,3));
    boat.add(new kit.T.Mesh(geo,new kit.T.MeshBasicMaterial({color,side:kit.T.DoubleSide})));
  };
  for(const s of [-1,1]){
    paper([0,-.17,.55, s*1.31,-.17,.52, s*2.18,.705,.13],0xffe3be);
    paper([0,-.17,.55, s*2.18,.705,.13, 0,.29,.57],s>0?0xfff4de:0xe1bda9);
    paper([0,.29,.57,s*2.18,.705,.13,0,.23,-.49],0xd08a70);
  }
  paper([-.68,.12,.6,.62,.12,.6,.06,.847,.55],0xfff6df);
  paper([.06,.847,.55,.62,.12,.6,.08,.12,.612],0xf1cba6);

  const panda=group(-.64,.34,0,boat),orange='!#db5627',teal='!#03706c';
  for(const s of [-1,1])rod(black,[s*.176,.04,0],[s*.111,.465,0],.112,panda);
  rock(teal,0,.607,0,.422,.491,.322,panda);
  cyl(gold,0,.493,0,.38,.057,.319,panda);
  for(let j=0;j<7;j++)rock(j%2?orange:'!#913326',-.32-j*.102,.31+j*.075,-.078,.159,.157,.151,panda);
  const face=group(0,1.227,.051,panda);
  rock(orange,0,0,0,.579,.482,.431,face);
  for(const s of [-1,1]){
    cone(white,s*.353,.36,0,.173,.391,.176,face).rotation.z=-s*.431;
    cone(black,s*.353,.36,.062,.123,.282,.13,face).rotation.z=-s*.431;
    rock(white,s*.314,-.103,.251,.198,.202,.14,face);
    rock(black,s*.205,.012,.34,.114,.105,.068,face);
    ball(white,s*.205+.024,.039,.408,.024,.024,.018,face);
    rock(white,s*.197,.159,.317,.104,.042,.043,face);
  }
  rock(white,0,-.141,.399,.228,.164,.11,face);
  rock(black,0,-.084,.49,.086,.059,.048,face);
  cyl(red,0,.879,0,.391,.134,.381,panda);
  const scarf=group(-.27,.88,0,panda);
  box(red,-.451,0,0,.931,.158,.093,scarf);
  box(red,-.973,-.09,0,.31,.147,.093,scarf).rotation.z=.61;
  rod(black,[-.27,.74,.13],[-.481,.43,.26],.096,panda);
  const arm=group(.289,.788,.126,panda);
  rod(black,[0,0,0],[.589,.73,.119],.102,arm);
  rock(teal,.142,.18,.025,.157,.284,.164,arm).rotation.z=-.71;
  const lotus=group(.673,1.184,.18,arm);
  const slice=new kit.T.Shape();
  slice.absarc(0,0,.473,0,2*PI,false);
  for(let j=0;j<8;j++){
    const a=j*2*PI/7,hole=new kit.T.Path();
    if(j===7)hole.absarc(0,0,.064,0,2*PI,true);
    else hole.absellipse(.268*cos(a),.268*sin(a),.132,.081,0,2*PI,true,a);
    slice.holes.push(hole);
  }
  lotus.add(new kit.T.Mesh(new kit.T.ExtrudeGeometry(slice,{depth:.054,bevelEnabled:false,curveSegments:10}),
    new kit.T.MeshBasicMaterial({color:0xffac19})));
  part('ring',glow,0,0,.053,.466,.466,.226,lotus);
  const rays=group(0,0,0,lotus);
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    box(glow,.587*cos(a),.587*sin(a),0,j%2?.076:.144,.019,.022,rays).rotation.z=a;
  }
  rock(black,.607,.784,.135,.127,.126,.114,arm);
  const bird=group(.993,.407,0,boat);
  rock(white,0,.334,0,.428,.391,.35,bird);
  rock(black,-.178,.357,.207,.283,.15,.196,bird);
  rod(white,[.093,.497,0],[.026,1.032,0],.105,bird);
  rock(white,.112,1.085,0,.228,.224,.232,bird);
  ball(black,.204,1.112,.185,.042,.043,.043,bird);
  cone(gold,.449,1.04,.051,.084,.451,.095,bird).rotation.z=-PI/2;
  cone('!#d88d34',.11,1.344,0,.453,.226,.453,bird);
  const paddle=group(.259,.544,.456,bird);
  rod('!#9f461c',[-.256,.263,0],[1.193,-1.07,.281],.052,paddle);
  rock('!#ca7731',1.147,-1.034,.253,.135,.348,.113,paddle).rotation.z=.804;
  rock(white,.144,-.13,0,.138,.139,.138,paddle);
  return (t,late)=>{
    skies[0].visible=!late;skies[1].visible=late;
    const lift=kit.T.MathUtils.smoothstep(t,7,12);
    boat.position.set(-3.49+4.05*kit.T.MathUtils.smoothstep(t,0,11)+6.98*kit.T.MathUtils.smoothstep(t,16,23),1.04+.07*sin(t*3),0);
    boat.rotation.z=.052*sin(t*3+.2);
    boat.rotation.y=.118*sin(t*1.23);
    arm.rotation.z=-.39*(1-lift)+.07*sin(t*2);
    rays.visible=lift>.62;
    waves.position.x=.39*sin(t*1.6);
    lotus.rotation.z=t*.72;
    lotus.scale.setScalar(.75+lift*.4);
    face.rotation.z=-.14+.16*sin(t*1.55);
    scarf.rotation.z=.19*sin(t*5);
    paddle.rotation.z=.37*sin(t*3.02);
    paddle.position.z=.531+.124*cos(t*3.02);
    bird.rotation.z=.103*sin(t*3.02);
    ripples.position.x=-.15*t+.23*sin(t*2);
  };
}
