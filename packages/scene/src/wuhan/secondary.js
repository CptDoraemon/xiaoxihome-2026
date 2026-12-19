import {point} from './layout.js';

const [ox,oz]=point([669,349]);
const {PI,sin,cos}=Math;
const white=0xfaf5e8,tile=0xd8dfe1,slate=0x324856,iron=0x202833,gold=0xe3ab46;
const wood=0xbc7740,blue=0x32539b,mint=0x8bb9a9,red=0xcd3626,glass=0x426577;
const wingX=-6.6,fieldX=9.62,fieldZ=-6.28;
const front=-5.12,back=-11.45,left=4.8,right=12.1;

function southGate({box,rod,part,placard},yard,solid){
  const stone=0xc18f79;
  for(const s of [-1,1]){
    const x=s*2.01;
    box(stone,x,1.38,0,.59,2.76,.64,yard);
    for(const y of [.18,.84,1.5,2.16,2.74])box(iron,x,y,0,.615,.041,.66,yard);
    box(slate,x,2.86,0,.92,.17,.84,yard);
    for(const k of [-1,1])box(iron,x+k*.45,2.94,0,.27,.115,.87,yard).rotation.z=k*.46;
    box(gold,x,3,0,.185,.14,.18,yard);
    solid(x,0,.61,.68,3.12);
    // Recess the open leaves just inside the two stone piers.
    for(const y of [.26,.61,1.94,2.39])box(iron,x,y,-1.17,.074,.084,1.81,yard);
    for(let j=0;j<=8;j++){
      const z=-.33-j*.21;
      box(iron,x,1.3,z,.05,2.32,.042,yard);
      rod(gold,[x,2.45,z],[x,2.55,z],.035,yard);
      if(j%2)part('ring',gold,x,2.16,z,.16,.16,.44,yard).rotation.y=PI/2;
    }
    solid(x,-1.19,.08,1.81,2.52);
    for(let j=0;j<13;j++){
      const u=s*(2.36+j*.22);
      box(iron,u,1.26,0,.044,2.31,.07,yard);
      box(gold,u,2.45,0,.085,.12,.085,yard).rotation.z=PI/4;
      if(j%2===0)for(const y of [.49,2.14])part('ring',gold,u,y,.038,.159,.159,.38,yard);
    }
    for(const y of [.26,.71,1.94,2.36])box(iron,s*3.67,y,0,2.76,.064,.09,yard);
    solid(s*3.67,0,2.76,.1,2.48);
  }
  const plaque=document.createElement('canvas');
  plaque.width=144;plaque.height=432;
  const ctx=plaque.getContext('2d');
  ctx.fillStyle='#fff4d7';ctx.fillRect(0,0,144,432);
  ctx.fillStyle='#252931';ctx.font='bold 115px serif';ctx.textAlign='center';
  ctx.fillText('中',72,170);ctx.fillText('学',72,340);
  placard(plaque,2.01,1.55,.34,.492,yard);
  function fence(x,z,w,d){
    box(stone,x,.32,z,w,.64,d,yard);
    box(white,x,.67,z,w+.04,.083,d+.04,yard);
    box(iron,x,1.39,z,w,.053,d,yard);
    const n=Math.ceil(Math.max(w,d)/.29);
    for(let j=0;j<=n;j++){
      const u=j/n-.5;
      box(iron,x+(w>d?w*u:0),1.02,z+(d>w?d*u:0),.032,.72,.032,yard);
    }
    solid(x,z,w,d,1.43);
  }
  fence(-8.29,0,6.52,.14);
  fence(-11.55,-5.75,.14,11.5);
  fence(-11.075,-11.5,.95,.14);
  fence(5.74,0,1.42,.14);
  fence(6.45,-.54,.14,1.08);
  fence(9.825,-1.08,6.75,.14);
  fence(13.2,-6.29,.14,10.42);
  fence(9.35,-11.5,7.7,.14);
}

function shelter({box,rod,part,rock},yard,solid){
  const teal=0x317872,chrome=0x9dabb3;
  for(const x of [-10,-6.75,-3.5]){
    box(teal,x,1.13,-.76,.093,2.26,.09,yard);
    for(let j=0;j<6;j++)rod(teal,[x,2.19+.33*sin(j*PI/6),-.47-j*.49],
      [x,2.19+.33*sin((j+1)*PI/6),-.47-(j+1)*.49],.05,yard);
  }
  for(let j=0;j<6;j++){
    const a=j*PI/6,b=(j+1)*PI/6;
    box(0x89b6bd,-6.75,2.22+.165*(sin(a)+sin(b)),-.47-(j+.5)*.49,6.83,.054,.535,yard)
      .rotation.x=Math.atan2(.33*(sin(b)-sin(a)),.49);
  }
  for(const x of [-8.45,-5.1])box('!#fff0c4',x,2.43,-1.95,1.74,.047,.1,yard);
  solid(-6.75,-1.79,6.66,2.19,2.54);
  for(let j=0;j<8;j++){
    const x=-9.6+j*.79,z=-1.78,color=[blue,red,teal,iron,gold,glass,iron,0x87d52a][j];
    for(const s of [-1,1]){
      const center=z+.51*s;
      part('ring',iron,x,.407,center,.315,.315,.7,yard).rotation.y=PI/2;
      part('ring',chrome,x,.407,center,.287,.287,.26,yard).rotation.y=PI/2;
      for(let k=0;k<5;k++)box(chrome,x,.407,center,.009,.568,.009,yard).rotation.x=k*PI/5;
      rod(color,[x+s*.05,.407,z+.51],[x,.85,z+.25],.032,yard);
      rod(chrome,[x+s*.05,.407,z+.51],[x,.41,z],.02,yard);
      rod(iron,[x+s*.05,.407,z-.51],[x,.41,z],.026,yard);
    }
    rod(color,[x,.407,z-.51],[x,.91,z-.21],.033,yard);
    rod(color,[x,.409,z],[x,.98,z-.25],.03,yard);
    rod(color,[x,.415,z],[x,.854,z+.24],.037,yard);
    rod(color,[x,.91,z-.21],[x,.854,z+.24],.029,yard);
    box(iron,x,1,z-.24,.19,.077,.29,yard);
    rod(chrome,[x,.83,z+.26],[x,1.14,z+.29],.029,yard);
    box(iron,x,1.15,z+.29,.62,.053,.055,yard);
    box(slate,x,.81,z+.55,.4,.037,.35,yard);
    for(let i=-2;i<=2;i++)box(chrome,x+.094*i,.934,z+.718,.019,.25,.02,yard);
    box(chrome,x,1.056,z+.72,.408,.024,.028,yard);
    if(j===7){
      rock(red,x,1.048,z+.55,.193,.274,.14,yard);
      box(red,x,1.04,z+.664,.239,.154,.043,yard);
      part('ring',iron,x,1.3,z+.55,.066,.063,.39,yard);
    }
  }
}

function athletics(kit,yard,solid){
  const {box,part,rod}=kit;
  const center=0,z=0,half=1.56;
  // Straight lanes and tangent semicircles share the same radii.
  function band(radius,width,y,color){
    for(const s of [-1,1]){
      box(color,center,y,z+s*radius,half*2,.012,width,yard);
      for(let i=0;i<28;i++){
        const a=(i+.5)*PI/28;
        box(color,center+s*(half+radius*sin(a)),y,z+s*radius*cos(a),
          2*(radius+width/2)*Math.tan(PI/56)+.005,.012,width,yard).rotation.y=a;
      }
    }
  }
  band(2.76,1.02,.085,0xc44d36);
  for(let i=0;i<=3;i++)band(2.25+i*.34,.038,.096,white);
  box(0x539371,center,.044,z,2*half,.089,4.54,yard);
  for(const s of [-1,1]){
    kit.cyl(0x539371,center+s*half,.044,z,2.27,.089,2.27,yard);
    box(white,center,.1,z+s*1.74,6.02,.011,.05,yard);
    box(white,center+s*3.01,.1,z,.05,.011,3.51,yard);
    box(white,center+s*2.33,.1,z,1.36,.011,1.69,yard);
    box(0xc2774e,center+s*2.33,.111,z,1.31,.01,1.6,yard);
    const x=center+s*3.33;
    rod(0x296865,[x,.08,z],[x,2.43,z],.085,yard);
    solid(x,z,.19,.19,2.8);
    rod(iron,[x,2.03,z],[x-s*.49,2.42,z],.048,yard);
    box(white,x-s*.49,2.46,z,.079,.92,1.39,yard);
    box(iron,x-s*.54,2.39,z,.032,.47,.66,yard);
    box(white,x-s*.56,2.39,z,.023,.4,.58,yard);
    part('ring',red,x-s*.81,2.23,z,.225,.225,.49,yard).rotation.x=PI/2;
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      rod(white,[x-s*.81+.21*sin(a),2.23,z+.21*cos(a)],
        [x-s*.81+.144*sin(a+.38),1.98,z+.144*cos(a+.38)],.009,yard);
    }
  }
  box(white,center,.1,z,.048,.011,3.48,yard);
  part('ring',white,center,.106,z,.88,.88,.11,yard).rotation.x=PI/2;
}

function pickup(kit,field,avatar){
  const {body,arms}=avatar;
  const {group,ball,part}=kit;
  const bx=ox+fieldX,bz=oz+fieldZ;
  const players=['dribble','guard','standing'].map((pose,i)=>{
    const player=group(0,0,0,field);
    const stride=student(kit,player,0,0,i===1,pose);
    return {player,stride};
  });
  const orange=group(0,0,0,field);
  orange.name='篮球';
  ball(0xed812e,0,0,0,.143,.143,.143,orange);
  for(const a of [0,PI/2])part('ring',iron,0,0,0,.143,.143,.085,orange).rotation.y=a;
  const p=body.position;
  let phase='',clock=0,shots=0,score=0,hit=false,reduced=false;
  const active=()=>!!phase;
  const progress=()=>1-Math.abs(1-clock*(reduced?.62:1.28)%2);
  const nearby=()=>Math.abs(p.x-bx)<2.4&&Math.abs(p.z-bz)<2.34;
  function set(next){phase=next;clock=0}
  function reset(){if(phase)avatar.pose(0);set('')}
  function interact(){
    if(!phase&&nearby()){
      shots=score=0;
      avatar.reset();
      p.set(bx,.23,bz+.74);
      body.rotation.y=PI;
      set('pass');
    }else if(phase==='aim'){
      hit=progress()>=.6&&progress()<=.9;
      set('shoot');
    }else if(phase==='done')reset();
  }
  function step(dt,slow){
    reduced=slow;
    if(!phase)return;
    clock+=dt;
    if(phase==='pass'&&clock>=.62)set('aim');
    else if(phase==='shoot'&&clock>=.85){
      shots++;
      if(hit)score++;
      set('rebound');
    }else if(phase==='rebound'&&clock>=.82)set(shots===5?'done':'pass');
  }
  function pose({player,stride},x,z,angle,jump){
    player.position.set(x,jump,z);
    player.rotation.y=angle;
    for(const {leg,s} of stride)leg.rotation.z=s*.39*sin(orange.rotation.z*1.75)*Math.min(1,jump*13);
  }
  function draw(t){
    const [mate,guard,wing]=players;
    const wave=sin(t*2.4);
    orange.rotation.z=-t*4;
    if(!phase){
      const u=t%4/4,side=u<.5?1:-1;
      const run=-1.55*cos(2*PI*u);
      pose(mate,run,.72+.26*wave,side>0?PI:0,.074*Math.abs(sin(t*7)));
      pose(guard,run+.52*side,-.21+.23*wave,side>0?0:PI,.09*Math.abs(sin(t*6)));
      pose(wing,-run,-1.16,side>0?0:PI,.069*Math.abs(sin(t*7)));
      const bounce=t*1.8%1;
      orange.position.set(run+side*.36,.26+.74*4*bounce*(1-bounce),mate.player.position.z-side*.28);
      return;
    }
    const flight=phase==='shoot'?Math.min(1,clock/.85):0;
    const rebound=phase==='rebound'?Math.min(1,clock/.82):0;
    const reach=phase==='aim'?1:phase==='pass'?Math.min(1,clock/.62):phase==='shoot'?1-flight:0;
    for(const {arm,elbow,s} of arms){
      arm.rotation.x=-reach*(1.46+1.8*sin(PI*flight));
      arm.rotation.z=s*(.175-.37*reach);
      elbow.rotation.x=-.16-.43*reach;
    }
    const miss=hit?0:.53;
    const collect=phase==='rebound'?rebound:phase==='done'?1:0;
    const returnPass=phase==='pass'?Math.min(1,clock/.62):0;
    const run=phase==='pass'?returnPass:1-collect;
    pose(mate,2.05-.68*run,1.23-.45*(1-run),.32,.05*Math.abs(wave));
    pose(guard,.68+.15*wave,-.28+.38*wave,0,.43*sin(PI*flight));
    pose(wing,1.86+.36*wave,-1.24,-.5,.06*Math.abs(wave));
    if(phase==='aim')orange.position.set(-.32,1.08,.072);
    else if(phase==='shoot'){
      // The descending arc crosses the rim plane before the rebound.
      orange.position.set(-.32+2.84*flight,1.08+1.15*flight+4.85*flight*(1-flight),.072*(1-flight)+miss*flight);
    }else if(phase==='rebound'){
      const h=Math.max(0,1-rebound*1.9);
      orange.position.set(2.52-.81*rebound,.27+1.96*h*h+.82*Math.max(0,(rebound-.526)*2.11),miss+(.91-miss)*rebound);
    }else orange.position.set(1.71-2.03*returnPass,1.09-.01*returnPass+1.66*returnPass*(1-returnPass),.91-.838*returnPass);
  }
  kit.animate.push(draw);
  return {
    active,step,interact,reset,progress,
    get aiming(){return phase==='aim'},
    action:()=>!phase?(nearby()?'加入篮球赛':''):phase==='aim'?'投篮':phase==='done'?'结束比赛':'',
    hint(){
      if(!phase)return '';
      if(phase==='done')return '五球挑战 · 命中 '+score+' / 5';
      const cue=phase==='aim'?'绿区投篮':phase==='pass'?'接球':phase==='shoot'?'出手！':hit?'好球！':'没进';
      return cue+' · '+Math.min(5,shots+(phase==='rebound'?0:1))+'/5 · 已进 '+score;
    },
    frame(camera){
      const k=Math.max(1,.89/camera.aspect);
      camera.position.set(bx+2.52*k,2.16+.61*k,bz+2.63*k);
      camera.lookAt(bx,1.54,bz-.74);
      body.visible=true;
    }
  };
}

const pitch=3.28;
const core=-7.55,inner=1.32,outer=2.91,sweep=1.5*PI,steps=30;

function atrium(kit,yard,solid){
  const {T,box,rod,cyl,rock,ball,part}=kit;
  const hub=kit.group(0,0,core,yard);
  const polar=(r,a,y)=>[r*cos(a),y,-r*sin(a)];
  const step=sweep/steps;
  function slab(shape,depth){
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:24});
    geo.rotateX(-PI/2);
    return geo;
  }
  const stone=new T.MeshStandardMaterial({color:tile});
  const wedge=new T.Shape();
  wedge.absarc(0,0,outer,0,step,false);
  wedge.absarc(0,0,inner,step,0,true);
  wedge.closePath();
  const flight=new T.InstancedMesh(slab(wedge,.18),stone,steps*2);
  flight.name='环形楼梯';
  hub.add(flight);
  const matrix=new T.Matrix4();
  function rail(a,b){
    rod(wood,a,b,.04,hub);
    rod(iron,[a[0],a[1]-.89,a[2]],a,.024,hub);
    rod(iron,[a[0],a[1]-.44,a[2]],[b[0],b[1]-.44,b[2]],.018,hub);
  }
  for(let i=0;i<2*steps;i++){
    const a=(i%steps)*step,y=(i+1)*pitch/steps;
    matrix.makeRotationY(a).setPosition(0,y-.095,0);
    flight.setMatrixAt(i,matrix);
    rod(slate,polar(inner,a+.012,y+.086),polar(outer,a+.012,y+.086),.011,hub);
    for(const r of [inner,outer])rail(polar(r,a,y+.91),polar(r,a+step,y+.91+pitch/steps));
  }
  // The remaining quarter turn is a level landing leading to the classroom.
  const landing=new T.Shape();
  landing.moveTo(inner,0);
  landing.lineTo(4.8,0);
  landing.lineTo(4.8,-2.29);
  landing.lineTo(2.49,-2.29);
  for(let j=6;j>=0;j--){
    const a=j*.147;
    landing.lineTo(3.22*sin(a),-.27-3.22*cos(a));
  }
  landing.absarc(0,0,inner,-PI/2,0,false);
  landing.closePath();
  const floor=slab(landing,.17);
  for(let level=0;level<3;level++){
    const y=pitch*level;
    if(level){
      const deck=new T.Mesh(floor,stone);
      deck.position.y=y-.085;
      hub.add(deck);
      for(let j=-10;j<0;j++)rail(polar(inner,j*step,y+1.02),polar(inner,(j+1)*step,y+1.02));
    }
    for(let i=0;i<6;i++){
      const x=outer+(4.8-outer)*i/6;
      rail([x,y+1.02,0],[x+.315,y+1.02,0]);
      if(level===2)rail([inner+i*.265,y+1.02,0],[inner+(i+1)*.265,y+1.02,0]);
    }
  }
  // A small planted court sits directly under the roof lantern.
  cyl(tile,0,.24,0,1.16,.39,1.16,hub);
  cyl(0x694634,0,.442,0,1.07,.036,1.07,hub);
  part('ring',white,0,.444,0,1.11,1.11,1.22,hub).rotation.x=PI/2;
  solid(0,core,1.76,1.76,.5);
  rod(0x825031,[0,.4,0],[-.12,2.12,.03],.125,hub);
  for(let i=0;i<7;i++){
    const a=i*2.4,r=.58-.065*i,y=2.33+.29*i;
    rod(0x825031,[0,1.54+i*.129,0],polar(r,a,y),.061,hub);
    rock([0x448455,0x73a94e,0x99bd4a][i%3],...polar(r,a,y),.58,.48,.53,hub);
  }
  for(let i=0;i<25;i++){
    const a=i*2.4,r=.43+.51*(i%4)/3;
    rock(i%2?0x4a814d:0x82ad41,...polar(r,a,.58),.21,.18,.2,hub);
    if(i%3)ball(i%2?0xffb133:0xf77962,...polar(r,a,.743),.072,.067,.073,hub);
  }
  const roof=new T.Shape();
  roof.moveTo(-4.13,4.05);roof.lineTo(4.92,4.05);roof.lineTo(4.92,-2.39);
  for(let i=7;i>=-7;i--)roof.lineTo(3.42*sin(i*.135),-.27-3.42*cos(i*.135));
  roof.lineTo(-4.13,-2.39);roof.closePath();
  const opening=new T.Path();
  opening.absarc(0,0,1.44,0,2*PI,false);
  roof.holes.push(opening);
  const cap=new T.Mesh(slab(roof,.18),stone);
  cap.position.y=9.91;
  hub.add(cap);
  part('ring',slate,0,10.1,0,1.46,1.46,1.2,hub).rotation.x=PI/2;
  for(let j=0;j<4;j++)box(slate,0,10.1,0,2.9,.059,.048,hub).rotation.y=j*PI/4;
}

// Student prints along the stair wall, at the eye height of each turn.
function stairArt({box,group,placard},wing){
  for(let i=0;i<6;i++){
    const panel=group(i%3===2?-3.9:1.87-2.78*(i%3),2.02+i*1.04,i%3===2?-7.89:back+.103,wing);
    if(i%3===2)panel.rotation.y=PI/2;
    const canvas=document.createElement('canvas');
    canvas.width=400;canvas.height=272;
    const c=canvas.getContext('2d');
    const [sky,ridge,land,sun]=[
      ['#f5c082','#ca6b40','#623b40','#fff1ad'],
      ['#86c6cd','#408786','#22555d','#ffe39a'],
      ['#a4bfdb','#6675a1','#304265','#ffcb74'],
      ['#efbba1','#ba5e56','#59354a','#fff6ce'],
      ['#f4df9a','#82a06d','#265853','#eb7a42'],
      ['#7693c2','#454e87','#232d54','#fff4c1']
    ][i];
    c.fillStyle=sky;c.fillRect(0,0,400,272);
    const sx=i%2?290:101;
    c.fillStyle=sun;
    for(let j=-36;j<=36;j++){
      const r=Math.sqrt(1296-j*j);
      c.fillRect(sx-r,67+j,2*r,1.3);
    }
    for(let k=0;k<2;k++){
      c.fillStyle=k?land:ridge;
      c.beginPath();c.moveTo(0,225);
      for(let x=0;x<=400;x+=40)c.lineTo(x,141+k*46+27*sin(x*.027+i+k*3));
      c.lineTo(400,225);c.fill();
    }
    c.fillStyle=land;
    if(i%2===0){
      c.fillRect(0,147,400,8);
      for(let j=0;j<8;j++)c.fillRect(22+j*50,154,8,66);
      c.fillRect(267,72,5,77);c.fillRect(258,89,23,13);c.fillRect(269,42,2,31);
    }else{
      for(let j=0;j<4;j++){
        c.fillRect(85-j*6,75+j*22,38+j*12,22);
        c.fillRect(66-j*7,70+j*22,76+j*14,7);
      }
      c.fillRect(102,47,4,27);
    }
    c.fillStyle='#fff4d9';c.fillRect(0,225,400,47);
    c.fillStyle=land;c.font='bold 26px serif';c.textAlign='center';
    c.fillText(['江城朝霞','晴川远眺','汉水暮色','蛇山秋日','长桥飞架','月照楼台'][i],200,259);
    box(wood,0,0,0,1.63,1.155,.072,panel);
    box(white,0,0,.04,1.55,1.075,.017,panel);
    placard(canvas,0,0,.052,1.43,panel);
  }
}

function teachingBlock(kit,yard,solid){
  const {box,sign}=kit;
  atrium(kit,yard,solid);
  stairArt(kit,yard);
  box(tile,8.46,10,-8.28,7.61,.2,6.68,yard);
  // The same openings repeat vertically except for the two ground entrances.
  for(const [x,z,w,d] of [[-4,-8.36,.15,6.33],[.4,back,8.8,.16],
    [-3.24,-5.27,1.55,.16],[3.62,-5.27,2.36,.16],[left,-9.11,.15,4.68]]){
    solid(x,z,w,d,10);
  }
  box(white,-4,4.96,-8.36,.15,9.92,6.33,yard);
  box(white,.4,4.96,back,8.8,9.92,.16,yard);
  for(const [x,w] of [[-3.24,1.55],[3.62,2.36]])box(white,x,4.96,-5.27,w,9.92,.16,yard);
  for(let level=0;level<3;level++){
    const y=level*pitch;
    const floor=kit.group(0,y,0,yard);
    for(let j=0;j<7;j++)box(glass,-3.34+j*1.236,1.71,-11.55,1.09,1.61,.06,floor);
    for(let j=0;j<4;j++)box(glass,-4.09,1.71,-6.19-j*1.43,.05,1.68,1.21,floor);
    for(let j=-6;j<6;j++){
      const a=(j+.5)*.147,x=3.22*sin(a),z=-7.28+3.22*cos(a);
      if(Math.abs(x)<.91&&!level)continue;
      if(!level)solid(x,z,.476,.18,10);
      for(const [h,d,c] of [[.44,.88,white],[2.99,.61,white],[.86,.09,tile],[2.32,.065,tile],[2.69,.09,tile]])
        box(c,x,h,z,.49,d,.15,floor).rotation.y=a;
      box(tile,x-.237*cos(a),1.78,z+.237*sin(a),.055,1.89,.1,floor).rotation.y=a;
    }
    if(!level){
      box(white,0,2.961,-4.16,1.95,.65,.24,floor);
      sign('教学楼',0,2.95,-4.02,1.75,floor);
      box(tile,.4,.006,-8.36,8.8,.15,6.23,floor);
    }else{
      box(white,6.15,1.62,front,1.87,3.32,.16,floor);
      box(glass,6.15,1.82,front+.087,1.68,1.56,.036,floor);
    }
    box(white,left,2.985,-5.94,.16,.59,1.76,floor);
    sign('第 '+(level+1)+' 层',left-.1,2.94,-5.94,1.42,floor).rotation.y=-PI/2;
    box('!#fff4cc',2.4,3.08,-6.3,1.54,.061,.168,floor);
  }
}

// The last grounded height selects the turn, independent of jump height.
function stairs(){
  let feet=0;
  function grade(x,z,y){
    if(x>=0&&z>=0)return pitch*Math.round(y/pitch);
    const angle=(Math.atan2(-z,x)+2*PI)%(2*PI);
    const rise=pitch*angle/sweep;
    return rise+pitch*Math.max(0,Math.min(1,Math.round((y-rise)/pitch)));
  }
  function clear(x,z,street){
    x-=ox+wingX;z-=oz;
    if(x< -4||x>right+.32||z<back-.32||z> -3.64)return true;
    const y=street?0:feet;
    if(x>=left-.28)return !y||z<=front-.35;
    const dz=z-core,r=Math.hypot(x,dz);
    if(y>1&&z> -4.39-.16*Math.min(5,x*x))return false;
    if(x>=0&&dz>=0){
      if(dz<.24&&x>outer-.19)return false;
      return r>inner+.18&&Math.abs(grade(x,dz,y)-y)<.44;
    }
    if(!y&&dz>1.32&&x<0)return r>inner+.18;
    return r>inner+.18&&r<outer-.17&&Math.abs(grade(x,dz,y)-y)<.44;
  }
  function floor(x,z,base){
    x-=ox+wingX;z-=oz;
    if(x< -4||x>right||z<back||z>(x<left?-4.02:front)){
      feet=0;
      return base;
    }
    if(x<left-.28)feet=!feet&&x<0&&z-core>1.32?0:grade(x,z-core,feet);
    return feet+.085;
  }
  let direction=0,heading=0;
  function steer(p,yaw,dt,forward){
    const x=p.x-ox-wingX,z=p.z-oz-core,r=Math.hypot(x,z);
    const angle=Math.atan2(-z,x);
    if(!forward||r>3.25||r<1.43||direction&&Math.cos(heading-yaw)<.93){
      direction=0;
      return null;
    }
    const landing=x>=0&&z>=0;
    if(!direction){
      const along=Math.cos(yaw-angle);
      if(feet===0&&z>2.48&&Math.abs(x)<.88&&cos(yaw)>.74)direction=1;
      else if(!landing||x>1.6&&z<.68||z>1.6&&x<.68){
        if(Math.abs(along)<.32)return null;
        direction=Math.sign(along);
      }else return null;
    }
    if(landing&&((direction>0&&feet>=pitch*2&&angle>-.94)||
       (direction<0&&feet===0&&angle<-.65))){
      direction=0;
      return null;
    }
    const step=Math.min(dt*2.85,.19);
    const next=angle+direction*step/r;
    const radius=r+Math.max(-step*.55,Math.min(step*.55,2.14-r));
    const exiting=landing&&((feet>=pitch*2&&direction>0)||(feet===0&&direction<0));
    const target=exiting?(direction>0?-PI/2:PI):next+(direction<0?PI:0);
    const turn=Math.atan2(sin(target-yaw),cos(target-yaw));
    heading=yaw+Math.max(-dt*4,Math.min(dt*4,turn));
    return {dx:radius*cos(next)-x,dz:-radius*sin(next)-z,yaw:heading};
  }
  return {clear,floor,steer,reset(){feet=direction=0}};
}

function student({box,rod,ball,rock,group},yard,x,z,ponytail,pose='seated'){
  const stride=[];
  const standing=pose!=='seated';
  const skin=0xffbd85,hair=0x30242b,y=standing?1.25:.955;
  box(blue,x,y-.12,z,.31,.41,.434,yard);
  box(white,x,y+.092,z,.32,.217,.45,yard);
  ball(skin,x-.035,y+.358,z,.181,.202,.183,yard);
  rock(hair,x-.013,y+.441,z,.212,.164,.214,yard);
  if(ponytail){
    ball(red,x+.177,y+.406,z,.074,.071,.071,yard);
    rock(hair,x+.235,y+.31,z,.097,.15,.104,yard);
  }
  for(const s of [-1,1]){
    const v=z+s*(standing ? .17 : .122),k=standing?x-.048:x-.28;
    const foot=standing?x+s*.175:k;
    ball(iron,x-.205,y+.359,z+s*.064,.012,.023,.014,yard);
    if(standing){
      const leg=group(x,y-.23,v,yard);
      stride.push({leg,s});
      rod(blue,[0,0,0],[k-x,-.472,0],.081,leg);
      rod(blue,[k-x,-.46,0],[foot-x,-.795,0],.078,leg);
      box(white,foot-x-.047,-.845,0,.231,.102,.133,leg);
    }else{
      rod(blue,[x,y-.23,v],[k,.548,v],.081,yard);
      rod(blue,[k,.56,v],[foot,.225,v],.078,yard);
      box(white,foot-.047,.175,v,.231,.102,.133,yard);
    }
    let hand=[x-.422,.952,z+s*.155];
    if(standing)hand=[x-.18,y-.27,z+s*.26];
    if(pose==='dribble'&&s>0)hand=[x-.35,y-.14,z+.27];
    if(pose==='guard')hand=[x-.23,y+.27,z+s*.53];
    rod(blue,[x,y+.126,z+s*.228],hand,.067,yard);
    rod(white,[x,y+.16,z+s*.237],[(x+hand[0])/2,y+.045,z+s*.24],.076,yard);
    ball(skin,...hand,.061,.056,.058,yard);
  }
  return stride;
}

function classroom(kit,yard,solid,level){
  const {box,cyl,rod,rock,placard}=kit;
  box(0xbfac92,8.45,.047,-8.28,7.3,.095,6.33,yard);
  box(white,8.45,3.28,-8.28,7.54,.18,6.56,yard);
  box(white,8.45,1.68,back,7.36,3.36,.15,yard);
  box(white,left,1.68,-9.11,.15,3.36,4.68,yard);
  solid(8.45,back,7.36,.15,10);
  solid(right,-8.28,.16,6.36,10);
  solid(9.58,front,5.04,.16,10);
  solid(5.02,front,.44,.16,10);
  for(const [x,z,w,d] of [[8.45,back+.09,7.3,.074],[right,-8.28,.16,6.4],[9.58,front,5.04,.16],[5.02,front,.44,.16]]){
    box(mint,x,.51,z,w,1.02,d,yard);
    box(white,x,2.96,z,w,.53,d,yard);
  }
  for(const h of [1.02,2.33,2.71]){
    box(slate,right,h,-8.28,.136,.062,6.3,yard);
    box(slate,9.58,h,front,5.04,.062,.12,yard);
  }
  for(let j=0;j<=10;j++){
    const z=front-j*.63;
    if(j!==5)box(slate,right,1.85,z,.1,1.67,.05,yard);
    if(j===0||j===10)for(let k=0;k<3;k++)
      cyl(k%2?0x5376aa:blue,11.93,1.908,z-.12+k*.094,.069,1.72,.074,yard);
    box(slate,7.06+j*.5,1.85,front,.045,1.72,.12,yard);
  }
  for(const x of [5.23,7.06])box(wood,x,1.41,front,.089,2.8,.19,yard);
  box(white,6.15,3,front,1.87,.63,.17,yard);
  if(!level)kit.sign('教 室',6.15,2.98,front+.098,1.67,yard);
  const board=document.createElement('canvas');
  board.width=960;board.height=320;
  const ctx=board.getContext('2d');
  ctx.fillStyle='#19443c';ctx.fillRect(0,0,960,320);
  ctx.strokeStyle='#f9f1cf';ctx.lineWidth=4;
  ctx.fillStyle='#f9f1cf';ctx.font='28px serif';
  if(level===0){
    ctx.textAlign='center';
    ctx.font='bold 47px serif';
    ctx.fillText('背 影',480,71);
    ctx.font='43px serif';
    ctx.fillText('“我买几个橘子去。',480,157);
    ctx.fillText('你就在此地，不要走动。”',480,231);
    ctx.fillStyle='#ffb545';
    for(const x of [90,142,116]){
      const y=x===116?185:226;
      ctx.beginPath();
      for(let j=0;j<=16;j++){
        const a=j*PI/8;
        ctx[j?'lineTo':'moveTo'](x+24*cos(a),y+21*sin(a));
      }
      ctx.fill();
      ctx.fillStyle='#adcd86';
      ctx.fillRect(x+1,y-25,13,5);
      ctx.fillStyle='#ffb545';
    }
  }else if(level===2){
    ctx.font='bold 46px serif';
    ctx.fillText('光的反射',95,98);
    ctx.font='34px serif';
    ctx.fillText('反射角等于入射角',80,189);
    ctx.fillText('∠i = ∠r',145,252);
    ctx.beginPath();
    ctx.moveTo(453,260);ctx.lineTo(903,260);
    ctx.moveTo(678,260);ctx.lineTo(678,32);
    ctx.moveTo(498,70);ctx.lineTo(678,260);ctx.lineTo(858,70);
    ctx.moveTo(557,164);ctx.lineTo(590,168);ctx.lineTo(587,137);
    ctx.moveTo(766,131);ctx.lineTo(796,135);ctx.lineTo(791,167);
    ctx.stroke();
    ctx.fillText('i',633,200);ctx.fillText('r',712,200);
  }else{
    ctx.beginPath();
    ctx.moveTo(140,247);
    for(const [x,y] of [[283,61],[387,247],[140,247],[283,61],[283,247]])ctx.lineTo(x,y);
    for(const [c,x,y] of [['A',274,48],['B',114,266],['C',395,264]])ctx.fillText(c,x,y);
    for(let i=0;i<=48;i++){
      const a=i*PI/24;
      ctx[i?'lineTo':'moveTo'](654+112*cos(a),163+112*sin(a));
    }
    ctx.moveTo(554,213);ctx.lineTo(727,79);ctx.lineTo(737,238);ctx.lineTo(554,213);ctx.stroke();
  }
  box(wood,4.94,1.774,-9,.13,1.57,4.36,yard);
  placard(board,5.012,1.774,-9,4.26,yard).rotation.y=PI/2;
  box(wood,5.05,.956,-9,.22,.064,4.38,yard);
  box(white,5.089,2.701,-9,.095,.533,2.46,yard);
  box(iron,5.1,2.422,-9,.085,.043,2.57,yard);
  box(wood,5.46,.562,-8.24,.63,.92,1.57,yard);
  box(0xe1a564,5.46,1.03,-8.24,.69,.084,1.72,yard);
  solid(5.46,-8.24,.69,1.72,1.1);
  box(white,5.35,.61,-10.95,.48,1.02,.485,yard);
  cyl(0x5195ce,5.35,1.37,-10.95,.194,.486,.194,yard);
  solid(5.35,-10.95,.48,.49,1.64);
  for(const x of [6.44,8.66,10.88])for(const z of [-6.85,-9.76]){
    box(slate,x,3.072,z,.19,.068,1.74,yard);
    box('!#ffefc2',x,3.024,z,.146,.052,1.68,yard);
  }
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    const x=7.42+i*1.34,z=[-10.36,-9.14,-7.39,-6.17][j];
    solid(x+.24,z,1.13,1.015,1.48);
    box(0xdca466,x,.818,z,.615,.076,1.014,yard);
    box(wood,x,.683,z,.55,.18,.933,yard);
    for(const s of [-1,1]){
      box(slate,x,.464,z+s*.418,.418,.68,.043,yard);
      box(slate,x+.588,.344,z+s*.196,.36,.45,.037,yard);
    }
    box(wood,x+.588,.568,z,.42,.052,.48,yard);
    box(wood,x+.8,.775,z,.065,.41,.48,yard);
    box(white,x,.874,z,.29,.025,.399,yard);
    const n=2+(i*3+j)%5;
    for(let k=0;k<n;k++){
      box(white,x-.042,.88+k*.053,z-.354,.34,.05,.227,yard);
      box([blue,mint,red,gold][k%4],x-.042,.907+k*.053,z-.354,.35,.009,.23,yard);
    }
    if(i===2&&j===2){
      rock(red,x+.939,.762,z,.143,.296,.226,yard);
      box(0xe9482e,x+1.05,.705,z,.056,.187,.296,yard);
    }else if((i+j)%3)student(kit,yard,x+.51,z,j%2);
  }
  for(const s of [-1,1])rod(iron,[10.1,.89,-7.35+s*.106],[10.1,1.139,-7.35],.011,yard);
}

export function secondary(kit,walls,avatar){
  const {body}=avatar;
  const {box,group,tree}=kit;
  const yard=group(ox,0,oz);
  yard.name='中学';
  const solid=(x,z,w,d,h)=>walls.push([ox+x,oz+z,w/2,d/2,h]);
  box(0xd9c6a5,.825,.011,-6.3,24.75,.077,10.44,yard);
  box(0xd9c6a5,-2.55,.011,-.54,18,.077,1.08,yard);
  for(let i=0;i<9;i++)box(i%2?0xe9dabc:0xe2cfab,0,.055,-.212-i*.424,3.57,.017,.415,yard);
  box(0xe9dabc,3.04,.054,-3.51,6.08,.015,1.97,yard);
  southGate(kit,yard,solid);
  shelter(kit,yard,solid);
  const wing=group(wingX,0,0,yard);
  const wingWall=(x,...rest)=>solid(wingX+x,...rest);
  teachingBlock(kit,wing,wingWall);
  for(let i=0;i<3;i++)classroom(kit,group(0,i*pitch,0,wing),i?()=>{}:wingWall,i);
  // Rotate the court so its straights follow the new pedestrian frontage.
  const field=group(fieldX,0,fieldZ,yard);
  field.rotation.y=PI/2;
  const fieldWall=(x,z,w,d,h)=>solid(fieldX+z,fieldZ-x,d,w,h);
  athletics(kit,field,fieldWall);
  for(const [x,z] of [[-10.86,-3.64],[3.74,-1.24],[6.4,-10.68],[12.68,-10.68]]){
    tree(ox+x,oz+z,1.17,false,.04);
    solid(x,z,.29,.29,3.88);
  }
  const court=pickup(kit,field,avatar);
  return {
    ...stairs(),court,
    frame(camera,focus){
      if(court.active()){court.frame(camera);return true}
      const p=body.position,x=p.x-ox-wingX,z=p.z-oz;
      if(x<=-4||x>=right||z<back||z>(x<left?-4:front+.15))return false;
      camera.position.copy(focus);
      camera.position.y=p.y+1.29;
      camera.rotateX(.15);
      body.visible=false;
      return true;
    }
  };
}
