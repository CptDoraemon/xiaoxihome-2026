import {point} from './layout.js';

const [ox,oz]=point([455,485]);
const {sin,cos,PI,abs}=Math;
const ink=0x1d2837,gray=0x576574,metal=0xb7c1ca,cream=0xffeed1,red=0xc43628;
const gold=0xffb52d,blue=0x1752a5,green=0x277660,wood=0xc78b50,brick=0x984533;
const front=-1.76,back=-13.25,base=.055,split=1.78;
const benchX=-4.1,benchZ=-5.39,pcX=6.91,pcZ=-4.07;

function label(kit,parent,str,x,y,z,width,bg='#1752a5',fg='#fff5d3',height=130){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=height;
  const c=canvas.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,512,height);
  c.fillStyle=fg;c.fillRect(6,6,500,height-12);
  c.fillStyle=bg;c.fillRect(9,9,494,height-18);
  const lines=str.split('|'),h=height/lines.length;
  c.fillStyle=fg;c.font='bold '+Math.min(h*.69,450/Math.max(...lines.map(s=>s.length)))+'px KaiTi,serif';
  c.textAlign='center';
  lines.forEach((s,i)=>c.fillText(s,256,h*(i+.72),464));
  return kit.placard(canvas,x,y,z,width,parent);
}

function glass(kit,parent,x,y,z,w,h,d){
  const {T}=kit;
  const pane=new T.Mesh(new T.BoxGeometry(w,h,d),
    new T.MeshBasicMaterial({color:0x91dffa,opacity:.115,transparent:true,depthWrite:false}));
  pane.position.set(x,y,z);
  parent.add(pane);
}

function tower({box,cyl},p,x,y,z){
  box(ink,x,y+.293,z,.29,.57,.53,p);
  box(metal,x,y+.293,z+.27,.296,.573,.031,p);
  box(ink,x,y+.302,z+.291,.247,.518,.019,p);
  for(let i=0;i<3;i++)box(gray,x,y+.51-i*.059,z+.305,.22,.045,.015,p);
  for(let i=0;i<5;i++)box(gray,x,y+.076+.024*i,z+.306,.175,.009,.017,p);
  cyl(metal,x,y+.304,z+.314,.03,.018,.03,p).rotation.x=PI/2;
  box('!#68dfff',x,y+.239,z+.315,.016,.011,.009,p);
}

function display(kit,p,x,y,z,screen,crt=false){
  const {box,cyl,placard}=kit;
  const d=crt?.53:.089;
  cyl(gray,x,y+.034,z,.193,.063,.134,p);
  box(gray,x,y+.128,z,.088,.225,.074,p);
  box(crt?cream:metal,x,y+.452,z+.045-d/2,.786,.613,d,p);
  box(ink,x,y+.468,z+.051,.714,.529,.019,p);
  if(screen?.isMesh){
    const face=screen.clone();
    face.position.set(x,y+.468,z+.063);
    p.add(face);
  }else if(screen)placard(screen,x,y+.468,z+.063,.689,p);
  else box('!#5b9ed3',x,y+.468,z+.064,.687,.496,.008,p);
  box('!#6affbc',x+.302,y+.179,z+.052,.034,.01,.012,p);
  box(metal,x,y+.018,z+.426,.625,.04,.214,p);
  for(let j=0;j<4;j++)for(let i=0;i<13;i++){
    if(j===3&&abs(i-6)<=2&&i!==6)continue;
    box(ink,x+(i-6)*.045,y+.045,z+.355+j*.046,j===3&&i===6?.204:.038,.02,.035,p);
  }
  kit.ball(ink,x+.435,y+.046,z+.422,.062,.045,.098,p);
}

function wallpaper(boot=false){
  const canvas=document.createElement('canvas');
  canvas.width=560;canvas.height=400;
  const c=canvas.getContext('2d');
  if(boot){
    c.fillStyle='#133567';c.fillRect(0,0,560,400);
    c.fillStyle='#fff7da';c.font='bold 30px monospace';
    c.fillText('SYSTEM CHECK',40,70);
    c.font='22px monospace';
    ['CPU   2.40 GHz','RAM   256 MB','HDD    80 GB','VGA    64 MB'].forEach((s,i)=>c.fillText(s,40,122+i*38));
    c.fillStyle='#86dfa9';c.fillRect(40,309,475,15);c.fillText('OK',464,266);
    return canvas;
  }
  // A tiny pixel-art desktop scene of the ferry under the truss bridge.
  for(let i=0;i<10;i++){
    c.fillStyle=['#5259a4','#847ecb','#c499c4','#ffa07d','#ffcb85','#ffd692','#5271a2','#446093','#344980','#243966'][i];
    c.fillRect(0,i*40,560,40);
  }
  c.fillStyle='#fff1b8';
  for(let j=-38;j<=38;j++){
    const r=Math.sqrt(1444-j*j);
    c.fillRect(400-r,119+j,2*r,1.2);
  }
  for(let i=0;i<62;i++)c.fillRect((i*137)%560,252+i*2,17,2);
  c.fillStyle='#243455';c.fillRect(0,155,560,9);c.fillRect(0,192,560,5);
  c.strokeStyle='#243455';c.lineWidth=5;c.beginPath();c.moveTo(0,160);
  for(let i=1;i<=20;i++)c.lineTo(i*28,i%2?194:160);
  c.stroke();
  for(const x of [76,316,520])c.fillRect(x,194,24,77);
  c.fillStyle='#263964';c.fillRect(170,320,159,20);
  c.fillStyle='#fff0ce';c.fillRect(177,293,146,27);c.fillRect(196,270,59,25);
  c.fillStyle='#db493a';c.fillRect(174,288,149,7);
  c.fillStyle='#27385b';
  for(let i=0;i<8;i++)c.fillRect(184+i*17,299,11,11);
  return canvas;
}

function clerk(kit,p,x,z,girl){
  const {box,ball,rock,rod}=kit;
  const skin=0xffba85,hair=0x302332,shirt=girl?0x382b40:0x274272;
  box(shirt,x,1.146,z,.515,.661,.34,p);
  ball(skin,x,1.683,z+.018,.233,.265,.225,p);
  rock(hair,x,1.804,z-.043,.292,.255,.27,p);
  for(const s of [-1,1]){
    box(ink,x+s*.135,.434,z,.203,.861,.21,p);
    ball(ink,x+s*.085,1.672,z+.23,.017,.027,.016,p);
    if(!girl){
      for(const y of [1.622,1.722])box(ink,x+s*.103,y,z+.245,.187,.014,.018,p);
      for(const dx of [.015,.19])box(ink,x+s*dx,1.67,z+.245,.013,.111,.018,p);
      rod(metal,[x+s*.119,1.453,z+.179],[x,1.237,z+.179],.014,p);
    }else{
      rock(hair,x+s*.226,1.601,z-.047,.094,.348,.229,p);
      rock(0xab2158,x+s*.213,1.488,z+.132,.048,.173,.049,p);
    }
    const hx=x+s*.27,hy=girl?1.129:s<0?1.514:1.262,hz=z+(girl?.46:.682);
    rod(shirt,[x+s*.252,1.395,z],[x+s*.37,1.178,z+.286],.095,p);
    rod(girl?ink:skin,[x+s*.37,1.178,z+.286],[hx,hy,hz],.067,p);
    if(girl)for(let j=0;j<4;j++){
      const t=j/5;
      const a=[x+s*(.37-.1*t),1.178-.049*t,z+.286+.174*t];
      rod(cream,a,[a[0]-s*.01,a[1]-.005,a[2]+.018],.07,p);
    }
    ball(skin,hx,hy,hz,.086,.069,.077,p);
  }
  if(girl){
    rock(hair,x-.084,1.855,z+.168,.211,.1,.097,p).rotation.z=.27;
    for(const s of [-1,1])rod(0xff5097,[x-.218,1.78+s*.051,z+.221],[x-.114,1.78-s*.051,z+.248],.014,p);
  }else{
    box(ink,x,1.691,z+.246,.054,.014,.014,p);
    box(cream,x,1.22,z+.188,.106,.135,.01,p);
  }
}

function cabinet(kit,p,w){
  const {box}=kit;
  box(0x525662,0,.174,0,w,.336,.96,p);
  for(const y of [.345,.654,1.004]){
    for(const s of [-1,1])box(metal,0,y,s*.474,w,.044,.043,p);
    if(y<1)box(gray,0,y,0,w,.031,.935,p);
    box('!#ffdf90',0,y-.029,.419,w-.053,.014,.02,p);
  }
  for(const x of [-w/2,0,w/2])for(const s of [-1,1])box(metal,x,.664,s*.473,.033,.688,.033,p);
  glass(kit,p,0,.675,0,w,.694,.954);
}

function gpu({box,cyl},p,x,y,z){
  box(green,x,y,z,.492,.202,.037,p);
  box(gold,x+.02,y-.112,z,.331,.027,.023,p);
  box(metal,x-.253,y,z,.026,.266,.094,p);
  for(let i=0;i<4;i++)box(ink,x-.18+i*.051,y,z+.021,.036,.081,.016,p);
  for(const [r,c] of [[.094,ink],[.071,gray],[.031,metal]])
    cyl(c,x+.103,y,z+.141-r,.01+r,.025,.01+r,p).rotation.x=PI/2;
  for(let j=0;j<4;j++)box(ink,x+.103,y,z+.095,.137,.009,.009,p).rotation.z=j*PI/4;
}

function assembly(kit,p){
  const {box,group,cyl,rod,rock}=kit;
  cabinet(kit,p,4.82);
  clerk(kit,p,-.15,-.935,false);
  box(0x354078,0,1.041,0,1.58,.031,.851,p);
  box(metal,0,1.081,0,1.34,.046,.786,p);
  for(const s of [-1,1]){
    box(metal,s*.651,1.198,0,.042,.262,.779,p);
    box(metal,0,1.198,s*.377,1.34,.262,.042,p);
  }
  box(ink,0,1.196,.404,1.285,.215,.023,p);
  box(gray,.329,1.226,.423,.52,.095,.023,p);
  for(let j=0;j<8;j++)box(metal,-.57+j*.029,1.198,.422,.013,.149,.014,p);
  cyl(metal,0,1.199,.432,.046,.014,.046,p).rotation.x=PI/2;
  box(green,-.12,1.109,0,.954,.028,.693,p);
  cyl(ink,-.24,1.152,.094,.159,.063,.159,p);
  for(let j=0;j<10;j++)box(metal,-.24,1.208,.094,.285,.093,.018,p).rotation.y=j*PI/10;
  cyl(gray,-.24,1.261,.094,.084,.018,.084,p);
  for(let j=0;j<2;j++)box(green,.131+j*.071,1.19,-.049,.026,.144,.441,p);
  box(gray,.476,1.205,.105,.296,.171,.462,p);
  for(let j=0;j<5;j++)rod([gold,red,ink][j%3],[.394,1.282,j*.037],[.219,1.142,-.254+j*.036],.009,p);
  gpu(kit,p,-.154,1.46,-.254);
  display(kit,p,1.36,1.024,-.22,wallpaper(true));
  rod(metal,[.747,1.062,.343],[.919,1.062,.033],.017,p);
  rod(red,[.919,1.062,.033],[.99,1.062,-.092],.045,p);
  const bin=group(-1.389,1.024,.134,p);
  box(wood,0,.095,0,.524,.19,.665,bin);
  for(const s of [-1,1])box(wood,.25*s,.186,0,.028,.23,.665,bin);
  for(const s of [-1,1])box(0xa96b37,.265*s,.216,0,.011,.03,.625,bin);
  for(let i=0;i<12;i++)box([cream,red,blue,gold][i%4],0,.242,.285-i*.052,.433,.419,.041,bin);
  for(const [r,c] of [[.195,metal],[.182,0xb3b7d6],[.068,cream],[.027,ink]])
    cyl(c,0,.329,.309+(.2-r)*.082,r,.012,r,bin).rotation.x=PI/2;
  label(kit,bin,'游戏合集',0,.429,.335,.243,'#efe4b9','#241c29');
  label(kit,bin,'5 元',0,.106,.341,.25,'#fff1c6','#703223',190);
  const parts=['内存 256M|￥210','奔腾 2.4G|￥560','硬盘 80G|￥520','显卡 64M|￥330'];
  for(let j=0;j<4;j++){
    const x=(j-1.5)*1.096;
    label(kit,p,parts[j],x,.741,.511,.38,'#fff0cb','#a6311c',244);
    for(let k=0;k<3;k++)box([blue,wood,red][(j+k)%3],x,.4+.084*k,0,.94,.079,.641,p);
    if(j===3)gpu(kit,p,x,.858,.04);
    else for(const s of [-1,1]){
      box(j?metal:green,x+s*.237,.84,.05,.425,.169,.032,p);
      if(!j)for(let i=-2;i<=2;i++)box(ink,x+s*.237+i*.073,.84,.081,.052,.104,.021,p);
      else box(j===1?gray:cream,x+s*.237,.841,.076,.174,.138,.022,p);
    }
  }
  const bag=group(-2.05,1.38,-.04,p);
  rock(red,0,0,0,.303,.391,.227,bag);
  box(0xed4636,0,-.079,.166,.393,.256,.105,bag);
  box(cream,0,.029,.224,.374,.021,.012,bag);
  for(const s of [-1,1])rod(ink,[s*.154,.206,-.086],[s*.187,-.238,-.134],.026,bag);
  box(metal,.138,-.006,.229,.019,.068,.012,bag);
  kit.part('ring',ink,0,.352,0,.089,.091,.323,bag);
  box(blue,0,2.485,-1.598,2.661,.635,.105,p);
  label(kit,p,'装 机 之 家',0,2.485,-1.532,2.602);
}

// The long glass counters face the through aisle. Keep the surveyed
// diagonal approach to the north door clear of furniture.
function market(kit,p,solid){
  const {box,group}=kit;
  for(const [x,z,title] of [[benchX,benchZ,'装机之家'],[-6.61,-10.71,'数码配件'],[-10.6,-5.38,'品牌电脑'],[-10.6,-10.71,'光盘软件']]){
    const bay=group(x,0,z,p);
    bay.rotation.y=PI/2;
    solid(x,z,1,4.86);
    if(title==='装机之家'){
      assembly(kit,bay);
      solid(x-.94,z,.49,.59);
    }else{
      cabinet(kit,bay,4.82);
      label(kit,bay,title,0,2.48,-1.57,2.61);
      for(let i=-3;i<=3;i++){
        const u=i*.643;
        box(i%2?green:gray,u,.836,0,.5,.226,.067,bay);
        box(wood,u,.48,0,.51,.221,.66,bay);
        if(!(i%2))tower(kit,bay,u,1.027,0);
      }
    }
    solid(x-1.988,z,.49,4.89);
    box(ink,0,1.294,-2.185,4.86,2.58,.087,bay);
    for(let j=0;j<4;j++){
      box(metal,0,.083+j*.679,-1.936,4.86,.049,.476,bay);
      for(let i=0;i<8;i++){
        const u=(i-3.5)*.591,y=.109+j*.679;
        if(i>=5&&j===1)tower(kit,bay,u,y,-1.937);
        else{
          box([wood,blue,red,0x713d80,green][(i+j*3)%5],u,y+.267,-1.956,.542,.521,.388,bay);
          box(cream,u-.084,y+.424,-1.752,.294,.048,.017,bay);
          box(ink,u,y+.214,-1.751,.247,.196,.015,bay).rotation.z=.39;
          box(metal,u,y+.214,-1.738,.181,.138,.016,bay).rotation.z=.39;
        }
      }
    }
    for(let i=-2;i<=2;i++)box(gray,i*1.196,1.31,-1.697,.047,2.62,.043,bay);
    box('!#fff2c5',0,2.842,-.086,4.54,.066,.083,bay);
  }
}

function snacks(kit,p){
  const {box,cyl,group}=kit;
  cabinet(kit,p,2.083);
  clerk(kit,p,.256,-.917,true);
  const till=group(-.504,1.03,-.195,p);
  till.rotation.y=PI;
  display(kit,till,0,0,-.162,null,true);
  for(let i=0;i<5;i++)box(gray,0,.42+i*.035,-.492,.466,.012,.014,till);
  box(gray,0,.239,-.493,.161,.046,.012,till);
  box(gray,.13,1.05,-.138,.293,.034,.237,p);
  box(cream,.118,1.073,-.128,.223,.013,.141,p);
  box(wood,0,1.26,-1.765,2.011,2.53,.062,p);
  for(let j=0;j<5;j++){
    box(metal,0,.163+j*.47,-1.601,2.01,.039,.351,p);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*.236,color=[gold,green,red,blue][(i+j)%4];
      box(color,x,.371+j*.47,-1.579,.201,.35,.19,p);
      box(cream,x,.38+j*.47,-1.476,.146,.067,.026,p);
      if(!j)box(color,x,.47,.285,.203,.19,.128,p).rotation.z=.16;
    }
  }
  for(let i=0;i<5;i++){
    const x=-.83+i*.173;
    cyl(0xff8522,x,.79,.227,.071,.219,.071,p);
    cyl(cream,x,.919,.227,.035,.05,.035,p);
    cyl(red,x,.953,.227,.039,.025,.039,p);
  }
  for(let i=0;i<3;i++){
    const x=.117+i*.303;
    cyl(red,x,.803,.247,.13,.228,.13,p);
    cyl(cream,x,.917,.247,.141,.027,.141,p);
    label(kit,p,'面',x,.794,.383,.118,'#c13726','#ffeb98',460);
  }
  kit.rod(ink,[.28,3.137,-.281],[.28,2.284,-.281],.019,p);
  kit.cone(wood,.28,2.3,-.281,.272,.235,.272,p);
  kit.ball('!#ffdc74',.28,2.19,-.281,.144,.085,.144,p);
}

function cafe(kit,p,solid){
  const {group,box,rod,rock,ball,part}=kit;
  const desk=group(3.22,0,-3.039,p);
  snacks(kit,desk);
  solid(3.22,-3.669,2.14,2.39);
  const view=wallpaper(),match=wallpaper();
  const c=match.getContext('2d');
  c.fillStyle='#214c49';c.fillRect(0,0,560,400);
  for(let j=0;j<45;j++){
    const x=230+211*sin(j*3.29),y=140+126*cos(j*7.3);
    c.fillStyle=j%2?'#3e7851':'#32644a';c.fillRect(x,y,84,69);
  }
  c.fillStyle='#25364c';c.fillRect(0,329,560,71);
  c.fillStyle='#cdac66';
  for(let i=0;i<6;i++)c.fillRect(182+i*58,342,43,43);
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const x=249+s*79+38*sin(3*j),y=63+j*42;
      c.fillStyle=s>0?'#d45b3c':'#5794db';c.fillRect(x,y,19,27);
      c.fillStyle='#a2eb66';c.fillRect(x-6,y-8,31,4);
    }
  }
  const screens=[view,match].map(canvas=>{
    const map=new kit.T.CanvasTexture(canvas);
    map.colorSpace=kit.T.SRGBColorSpace;
    return new kit.T.Mesh(new kit.T.PlaneGeometry(.689,.492),new kit.T.MeshBasicMaterial({map}));
  });
  for(let j=0;j<3;j++){
    const z=pcZ-j*3.33;
    box(gray,9.12,.776,z,6.36,.099,1.284,p);
    box(metal,9.12,.824,z,6.38,.035,1.302,p);
    solid(9.12,z,6.36,1.32);
    for(let i=0;i<4;i++){
      const x=pcX+i*1.54;
      const special=j===0&&i===0;
      const seat=group(x,0,z,p);
      display(kit,seat,0,.843,-.136,screens[!special&&(i+j)%3?1:0],j===2);
      tower(kit,seat,.467,.087,.066);
      box(gray,-.401,.372,0,.05,.744,1.12,seat);
      box(ink,0,.483,1.121,.61,.127,.625,seat);
      box(ink,0,.887,1.417,.612,.75,.133,seat).rotation.x=.1;
      for(const s of [-1,1]){
        rod(metal,[s*.26,.039,1.41],[s*.23,.46,1.29],.032,seat);
        rod(metal,[s*.26,.039,.81],[s*.23,.46,.899],.032,seat);
        box(gray,s*.327,.71,1.17,.06,.057,.45,seat);
        box(gray,s*.327,.549,1.09,.052,.322,.048,seat);
      }
      solid(x,z+1.121,.68,.76);
      if(special){
        for(const s of [-1,1])ball(ink,s*.144,.986,.34,.052,.092,.093,seat);
        part('ring',ink,0,1.039,.34,.164,.162,.606,seat);
        rod(ink,[.152,.924,.337],[.196,.846,.651],.011,seat);
        rod(ink,[.196,.846,.651],[.196,.371,.703],.011,seat);
      }else if((i+j)%3){
        const shirt=[blue,red,green,cream][(i+j)%4];
        box(shirt,0,.886,1.096,.398,.613,.314,seat);
        ball(0xf7ac7c,0,1.392,1.042,.211,.24,.207,seat);
        rock(0x302128,0,1.484,1.092,.248,.227,.238,seat);
        part('ring',ink,0,1.459,1.065,.247,.243,.524,seat);
        for(const s of [-1,1]){
          ball(gray,s*.229,1.39,1.071,.074,.103,.099,seat);
          rod(shirt,[s*.176,1.104,1.071],[s*.27,.906,.767],.082,seat);
          rod(0xf7ac7c,[s*.27,.906,.767],[s*.22,.918,.317],.061,seat);
          rod(ink,[s*.11,.572,1.068],[s*.149,.48,.571],.092,seat);
          rod(ink,[s*.149,.48,.571],[s*.148,.141,.451],.088,seat);
        }
      }
    }
    box('!#cdf5ff',8.41,2.978,z,5.99,.061,.11,p);
    box('!#ffe0a7',3.685,2.992,z,1.982,.056,.11,p);
  }
  for(let i=0;i<3;i++){
    const x=2.33+i*1.021;
    tower(kit,p,x,.09,-12.61);
    box(wood,x,.959,-12.63,.882,.557,.636,p);
    box(cream,x,.962,-12.31,.323,.163,.024,p);
  }
}

function fittings(kit,p){
  const {box,group,rod,part,ball}=kit;
  // Cable runs, wall fans and wire trays above the back row.
  for(const x of [1.872,12.628]){
    box(0x77998b,x,.565,-7.54,.038,1.13,11.23,p);
    box(gray,x,1.139,-7.54,.055,.043,11.23,p);
  }
  box(0x799585,7.19,.559,-13.147,10.72,1.12,.061,p);
  for(const y of [1.136,2.764])box(gray,7.19,y,-13.086,10.72,.036,.061,p);
  for(const x of [5.76,10.33]){
    box(gray,x,1.938,-13.041,.034,1.69,.037,p);
    const fan=group(x,2.122,-12.842,p);
    rod(ink,[0,0,0],[0,-.24,-.247],.048,fan);
    for(let j=0;j<3;j++){
      const a=j*PI*2/3;
      ball(gray,.183*sin(a),.183*cos(a),0,.093,.171,.031,fan).rotation.z=-a;
    }
    part('ring',ink,0,0,.041,.354,.354,.301,fan);
    for(let j=0;j<9;j++)box(ink,0,0,.077,.013,.709,.013,fan).rotation.z=j*PI/9;
    ball(metal,0,0,.078,.063,.063,.038,fan);
  }
  label(kit,p,'未成年人严禁入内',8.04,2.29,-13.056,3.24,'#fff7e4','#c23f2a',107);
  for(const z of [-6.89,-10.26]){
    for(const s of [-1,1]){
      const x=7.25+5.33*s;
      box(ink,x,1.92,z,.069,1.321,2.135,p);
      for(let j=0;j<5;j++)for(let k=0;k<3;k++)
        box(0x657e8d,x-.043*s,1.524+.398*k,z-.811+j*.405,.052,.361,.367,p);
    }
  }
}

function sideStalls(kit,p,solid){
  const {box,group,rod}=kit;
  const rack=group(1.436,0,-5.274,p);
  rack.rotation.y=-PI/2;
  solid(1.436,-5.274,.531,5.09);
  box(ink,0,1.343,-.198,5.04,2.67,.08,rack);
  for(let j=0;j<4;j++){
    const y=.204+j*.602;
    box(metal,0,y,0,5.09,.047,.455,rack);
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.501;
      if(j===1||j===2){
        box([blue,red,0x665392,green][(i+j)%4],x,y+.278,.047,.432,.519,.284,rack);
        kit.part('ring',metal,x,y+.314,.199,.132,.132,.36,rack);
        box(cream,x,y+.104,.204,.273,.043,.019,rack);
      }else{
        box(wood,x,y+.256,.016,.467,.475,.339,rack);
        box(cream,x,y+.177,.196,.21,.102,.016,rack);
      }
    }
  }
  label(kit,rack,'耳机  ·  音箱  ·  键鼠',0,2.568,.306,3.6,'#194367','#fee294',69);
  for(const [x,z,str] of [[-.65,-3.46,'电脑装机  ←'],[-1.96,-8.49,'数码配件  ↑']]){
    for(const s of [-1,1])rod(ink,[x+s*.815,2.717,z],[x+s*.815,3.04,z],.014,p);
    box(ink,x,2.587,z,2.09,.448,.094,p);
    label(kit,p,str,x,2.587,z+.051,2.048,'#235281','#fff4a9',105);
    label(kit,p,'南门出口  ↑',x,2.587,z-.051,2.048,'#235281','#fff4a9',105).rotation.y=PI;
  }
}

function cyberSign(){
  const canvas=document.createElement('canvas');
  canvas.width=1920;canvas.height=224;
  const c=canvas.getContext('2d');
  for(let i=0;i<28;i++){
    c.fillStyle='rgb('+(210-i*3)+','+(26-i*.6)+',31)';
    c.fillRect(0,i*8,1920,8);
  }
  function slash(x,w,color){
    c.fillStyle=color;c.beginPath();c.moveTo(x,0);c.lineTo(x+w,0);
    c.lineTo(x+w-151,224);c.lineTo(x-151,224);c.fill();
  }
  slash(255,586,'#9c1126');
  slash(255,13,'#ffbd42');
  slash(836,9,'#f76e32');
  for(let i=0;i<4;i++){
    slash(45+i*47,24,'#ed5224');
    slash(1713+i*66,45,['#ffce58','#ff932d','#fb6028','#ea4322'][i]);
  }
  // Pin grid and a cut-out C on the gold chip.
  const gold='#ffca43';
  c.fillStyle=gold;
  for(let i=0;i<5;i++){
    c.fillRect(240+24*i,17,12,180);
    c.fillRect(204,54+24*i,180,12);
  }
  c.fillRect(221,34,146,146);
  c.fillStyle='#83132a';c.fillRect(230,43,128,128);
  c.fillStyle='#fff4a9';c.fillRect(249,62,90,90);
  c.fillStyle='#83132a';c.fillRect(271,84,71,46);
  c.fillStyle=gold;c.fillRect(300,100,49,13);
  c.textAlign='center';
  for(const [dx,dy,color] of [[8,10,'#64152c'],[3,5,'#bd6022'],[0,0,'#fff8de']]){
    for(let i=0;i<6;i++){
      c.font='italic 900 '+(i<2?181:151)+'px "Microsoft YaHei", sans-serif';
      c.fillStyle=!dx&&i<2?'#ffe168':color;
      c.fillText('赛博数码广场'[i],(i<2?516+i*198:912+(i-2)*183)+dx,(i<2?168:149)+dy,186);
    }
  }
  c.fillStyle='#ffe8b0';c.font='italic bold 35px Arial, sans-serif';
  c.fillText('C Y B E R   D I G I T A L   P L A Z A',1173,207);
  c.fillRect(789,191,86,4);c.fillRect(1470,191,72,4);
  return canvas;
}

// The lettering IS the front of the lightbox. Bake the rim and light
// strips into the same mipmapped texture so no faces compete at distance.
function lightbox({T,placard},p,canvas,width,glow){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.fillStyle='#acb9c6';
  c.fillRect(0,0,10,h);c.fillRect(w-10,0,10,h);
  c.fillRect(0,0,w,6);c.fillRect(0,h-6,w,6);
  c.fillStyle=glow;
  c.fillRect(10,6,w-20,4);c.fillRect(10,h-10,w-20,4);
  const depth=.465,height=1.19;
  const shell=new T.BoxGeometry(width,height,depth);
  const index=shell.index.array;
  const face=shell.groups[4]; // +Z
  shell.setIndex([...index.slice(0,face.start),...index.slice(face.start+face.count)]);
  shell.clearGroups();
  const housing=new T.Mesh(shell,new T.MeshStandardMaterial({color:ink}));
  housing.position.z=depth/2;
  p.add(housing);
  const panel=placard(canvas,0,0,depth,width,p);
  panel.scale.y=height/(width*h/w);
  panel.material.map.anisotropy=4;
  panel.name='H09 marquee';
}

function tangren(kit,p){
  const marquee=kit.group(5.576,3.191,front,p);
  const canvas=document.createElement('canvas');
  canvas.width=1320;canvas.height=224;
  const c=canvas.getContext('2d');
  for(let i=0;i<28;i++){
    c.fillStyle='rgb('+[12+i,39+Math.abs(i-15)*3,115+Math.abs(i-12)*6].join(',')+')';
    c.fillRect(0,i*8,1320,8);
  }
  function polygon(color,...points){
    c.fillStyle=color;c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.fill();
  }
  for(let j=0;j<3;j++){
    const x=130+j*64;
    polygon('#136ed4',x,0,x+42,0,x-122,224,x-164,224);
    polygon('#1687de',1320-x,0,1362-x,0,1198-x,224,1156-x,224);
  }
  // Swoosh and star on an early-2000s backlit fascia.
  polygon('#60e7ff',53,183,139,114,318,46,164,141);
  polygon('#ffffff',81,197,172,149,285,104,197,158);
  polygon('#ffda45',219,17,231,76,302,66,245,109,251,173,201,139,131,184,164,116,116,85,183,81);
  polygon('#fffbd7',219,17,210,100,116,85,183,81);
  c.textAlign='center';
  c.font='italic 900 162px "Microsoft YaHei", sans-serif';
  for(const [dx,dy,tint] of [[6,11,'#0a154d'],[3,6,'#22baff'],[0,0,'#f7fdff']]){
    c.fillStyle=tint;
    for(let i=0;i<4;i++)c.fillText('唐人网吧'[i],425+183*i+dx,158+dy,176);
  }
  c.font='italic bold 32px Arial, sans-serif';
  c.fillStyle='#a6f4ff';c.fillText('T A N G R E N    N E T    C A F E',690,211);
  for(const x of [329,968])c.fillRect(x,198,83,4);
  for(const [y,w] of [[77,174],[102,146],[127,117]])
    polygon('#75edff',1091,y,1091+w,y,1082+w,y+12,1082,y+12);
  lightbox(kit,marquee,canvas,6.64,'#64ecff');
}

function envelope(kit,p,solid){
  const {box,group,cyl}=kit;
  const center=(front+back)/2;
  box(0xab967a,0,-.547,center,25.4,1.09,front-back,p);
  box(0x686e72,7.24,-.01,center,10.83,.022,front-back,p);
  for(let i=-12;i<=12;i++)box(gray,i,.002,center,.012,.004,front-back,p);
  for(let j=1;j<12;j++)box(gray,0,.002,front-j,25.32,.004,.012,p);
  for(let j=0;j<5;j++){
    const z=front+.153+j*.306,h=-.165*(j+1);
    box(0xb4a491,0,h-.482,z,25.42,.962,.307,p);
    box(cream,0,h,z+.129,25.42,.012,.038,p);
  }
  const wall=(x,z,w,d,c)=>{
    box(c,x,1.55,z,w,3.14,d,p);
    solid(x,z,w,d);
  };
  for(const x of [-12.72,split,12.72])wall(x,center,.157,front-back,0xded4bb);
  for(const [x,w] of [[-8.71,8.02],[5.65,14.14]])wall(x,back,w,.155,cream);
  for(const [x,w] of [[-7.41,10.62],[1.874,1.016],[10.75,3.96]])wall(x,front,w,.15,brick);
  for(const x of [-10.92,-7.034,.516,4.09,7.78,11.017]){
    box(gray,x,1.546,back-.09,2.61,1.89,.092,p);
    for(let i=-1;i<=1;i++){
      box(0x42677b,x+i*.821,1.55,back-.152,.769,1.73,.053,p);
      box(0x75909e,x+i*.821,2.107,back-.181,.753,.379,.039,p);
    }
    box(metal,x,.617,back-.145,2.71,.133,.271,p);
  }
  for(const x of [-4.71,-1.42]){
    box(gray,x,1.357,back-.135,.083,2.718,.113,p);
    box('!#fff0ba',x,1.355,back-.206,.04,2.61,.028,p);
  }
  for(const x of [-10.39,-7.26,-4.19,10.74]){
    box(ink,x,1.546,front+.095,2.49,1.873,.05,p);
    for(let i=-1;i<=1;i++)box(0x406776,x+i*.784,1.55,front+.138,.731,1.726,.055,p);
    box(metal,x,.601,front+.149,2.62,.128,.25,p);
  }
  for(const x of [-11.98,-2.294,9.116,12.31]){
    cyl(metal,x,1.525,front+.196,.058,3.17,.058,p);
    for(const y of [.594,2.226])cyl(gray,x,y,front+.196,.071,.057,.071,p);
  }
  for(const x of [2.47,8.68]){
    solid(x,front+.283,.123,.811);
    box(metal,x,1.272,front+.283,.106,2.579,.811,p);
    box(0x4e6f79,x,1.308,front+.29,.123,2.233,.673,p);
    box(metal,x,1.058,front+.302,.135,.048,.668,p);
  }
  box(0xdbc8a6,0,3.151,center,25.77,.244,front-back+.27,p);
  for(const x of [-11.6,-7.8,-3.5,.3,4.24,8,11.68])
    box(0x928779,x,2.984,center,.133,.181,front-back,p);
  for(const [x,w,c,levels] of [[-5.46,14.53,0xe7c189,2],[7.26,10.91,brick,1]]){
    box(c,x,3.19+levels*1.157,center,w,2.31*levels,front-back,p);
    box(ink,x,3.18+levels*2.31,center,w+.261,.19,front-back+.241,p);
    for(let k=0;k<levels;k++){
      const y=4.431+2.31*k;
      for(const s of [-1,1]){
        const z=s===1?front:back;
        for(let i=0;i<Math.floor(w/1.8);i++){
          const u=x-w/2+1+i*1.8;
          box(ink,u,y,z+s*.04,1.338,1.258,.096,p);
          for(const t of [-1,1])box(0x446a83,u+t*.31,y,z+s*.1,.567,1.126,.036,p);
          box(cream,u,y-.689,z+s*.12,1.44,.097,.295,p);
        }
      }
      for(const s of [-1,1])for(let i=0;i<5;i++){
        const u=x+s*w/2,z=-3.09-2.14*i;
        box(0x3a556a,u,y,z,.124,1.239,1.562,p);
        box(cream,u,y-.649,z,.27,.083,1.727,p);
      }
    }
  }
  const artwork=cyberSign();
  for(const [x,z,a] of [[-4.72,front,0],[-3.14,back,PI]]){
    const banner=group(x,3.191,z,p);banner.rotation.y=a;
    lightbox(kit,banner,artwork,9.89,'#ffd368');
  }
  for(let j=0;j<7;j++)box(gray,5.576,2.69+j*.083,front+.081,6.44,.074,.144,p);
  tangren(kit,p);
  for(const x of [2.36,8.813]){
    cyl(gray,x,1.34,front+.055,.057,2.67,.057,p);
    box('!#baf4ff',x,1.37,front+.12,.034,2.55,.033,p);
  }
}

// Close views use the same objects as the walkable block.
export function computerMarket(kit,walls,body){
  const block=kit.group(ox,base,oz);
  block.name='电脑城与网吧';
  const solid=(x,z,w,d,h=3.16)=>walls.push([ox+x,oz+z,w/2,d/2,h]);
  envelope(kit,block,solid);
  const hall=kit.group(0,0,0,block),bar=kit.group(0,0,0,block);
  hall.name='电脑城';bar.name='网吧';
  sideStalls(kit,hall,solid);
  market(kit,hall,solid);
  fittings(kit,bar);
  cafe(kit,bar,solid);
  // Bake light falloff into the local material only. No extra lights
  // or shadow passes for the rest of Wuhan.
  const power={value:0};
  function lights(){
    let local;
    block.traverse(mesh=>{
      if(!mesh.isInstancedMesh||!mesh.material.isMeshStandardMaterial)return;
      local??=mesh.material.clone();
      mesh.material=local;
    });
    local.onBeforeCompile=shader=>{
      shader.uniforms.shopPower=power;
      shader.uniforms.shopOrigin={value:block.position};
      shader.vertexShader='varying vec3 shopP; uniform vec3 shopOrigin;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',
        'shopP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz-shopOrigin;\n#include <project_vertex>');
      shader.fragmentShader='varying vec3 shopP; uniform float shopPower;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
        vec3 till=shopP-vec3(3.5,2.19,-3.32);
        vec3 tech=shopP-vec3(-4.1,2.72,-5.39);
        float room=smoothstep(1.65,2.,shopP.x);
        vec3 warm=vec3(1.,.64,.31)*(room*1.96/(.54+dot(till,till))+3.48/(1.+dot(tech,tech)));
        vec3 tubes=mix(vec3(.59,.5,.4),vec3(.4,.64,.91),room);
        float wall=smoothstep(0.,.48,min(12.72-abs(shopP.x),min(shopP.z+13.25,-1.76-shopP.z)));
        outgoingLight+=diffuseColor.rgb*(warm+tubes*.62)*wall*shopPower*(1.-smoothstep(2.97,3.15,shopP.y));
        #include <opaque_fragment>`);
    };
  }
  const p=body.position;
  let view=0;
  function inside(x,z){return abs(x)<12.74&&z>=back&&z<=front}
  function action(){
    if(view)return ['','翻碟箱','离开柜台','起身'][view];
    const x=p.x-ox,z=p.z-oz;
    if(!inside(x,z))return '';
    if(x>benchX&&x<benchX+2.11&&abs(z-benchZ)<2.28)return '看装机';
    if(Math.hypot(x-pcX,z-pcZ-1.286)<1.42)return '上机';
    return '';
  }
  function focus(camera,i){
    const k=Math.max(1,1.29/camera.aspect);
    const [eye,look]=[
      null,
      [[benchX+2.024+1.01*(k-1),2.096,benchZ+.49],[benchX-.08,1.295,benchZ+.19]],
      [[benchX+1.082+.55*(k-1),1.644,benchZ+1.109],[benchX+.183,1.212,benchZ+1.36]],
      [[pcX,1.471,pcZ+1.002+.214*(k-1)],[pcX,1.236,pcZ-.15]]
    ][i];
    camera.position.set(ox+eye[0],base+eye[1],oz+eye[2]);
    camera.lookAt(ox+look[0],base+look[1],oz+look[2]);
  }
  return {
    get active(){return view!==0},
    action,focus,lights,
    light(sun){power.value=.93-.67*sun},
    interact(){
      if(view)view=view===1?2:0;
      else if(action())view=p.x<ox?1:3;
    },
    reset(){view=0},
    floor(x,z,y){
      x-=ox;z-=oz;
      if(inside(x,z))return base;
      if(abs(x)<12.71&&z>front&&z<front+1.53)return Math.max(y,base-(z-front)*.539);
      return y;
    },
    detail(eye){
      const nearby=Math.abs(eye.z-oz+7)<21&&eye.y<15;
      const x=eye.x-ox,z=eye.z-oz;
      hall.visible=nearby&&abs(x+5.5)<18&&(!inside(x,z)||x<split);
      bar.visible=nearby&&abs(x-7)<18&&(!inside(x,z)||x>=split);
    },
    frame(camera,target){
      if(view)focus(camera,view);
      else if(inside(p.x-ox,p.z-oz)){
        camera.position.copy(target);
        camera.position.y=Math.min(2.53,p.y+1.347);
        camera.rotateX(.117);
      }else return false;
      body.visible=false;
      return true;
    }
  };
}
