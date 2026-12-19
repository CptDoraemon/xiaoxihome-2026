import {tracks,listeningPlayer} from './record-player.js';
import {label} from './shop-sign.js';

const {PI,sin,cos}=Math;
const lacquer=0x613326,wood=0xb96c39,gold=0xe6ae53,ink=0x202331,aluminium=0xb4c1c6;
const lamp='!#ffdd85',mint='!#71f8c2',paper=0xffedc5;

// Three different sleeve designs repeat on the jewel cases and player display.
function artwork(kit,p,index,x,y,z,w){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const c=canvas.getContext('2d');
  const bg=['#153656','#882431','#26575f'][index],accent=['#fab556','#f59159','#98dac5'][index];
  c.fillStyle=bg;c.fillRect(0,0,256,256);
  c.fillStyle=accent;
  if(index===0){
    c.beginPath();c.arc(164,78,51,0,PI*2);c.fill();
    for(let j=0;j<8;j++){
      c.fillStyle=j%2?'#78bcc2':'#204268';
      c.fillRect(0,109+j*9,256,8);
      c.fillStyle=accent;c.fillRect(138+j%3*7,111+j*9,53-j*4,4);
    }
    c.fillStyle='#092339';c.fillRect(0,95,256,7);
    for(let j=0;j<6;j++)c.fillRect(12+j*47,100,7,23);
  }else if(index===1){
    for(let j=0;j<9;j++)c.fillRect(0,21+j*18,108+j*9,4);
    c.fillStyle='#f5b637';c.fillRect(66,55,159,101);
    c.fillStyle='#411d38';c.fillRect(78,66,135,47);
    for(const x of [89,184]){
      c.fillStyle='#fffacc';c.fillRect(x,130,18,12);
      c.fillStyle='#261837';c.fillRect(x,156,18,12);
    }
    c.fillStyle='#fffacc';c.font='bold 34px sans-serif';c.fillText('1',134,101);
  }else{
    for(let j=0;j<15;j++)c.fillRect(12+j*17,10+j*37%87,2,38);
    for(let j=0;j<3;j++){
      c.beginPath();c.arc(58+65*j,102+j*17,29,0,PI*2);c.fill();
    }
    c.fillStyle='#ec92a7';c.beginPath();c.arc(117,104,15,0,PI*2);c.fill();
  }
  c.fillStyle='#fff2d9';c.textAlign='center';c.font='bold 46px serif';c.fillText(tracks[index].title,128,231,234);
  return kit.placard(canvas,x,y,z,w,p);
}

function shopWall(kit,shop){
  const {box,cyl,group,ball}=kit;
  const wall=group(.36,0,-11.18,shop);
  wall.name='音乐天地店面';
  box(lacquer,0,.945,0,4.838,1.909,.203,wall);
  box(ink,0,.911,.108,4.59,1.742,.039,wall);
  label(kit,wall,'音 乐 天 地',0,1.688,.167,2.336,'#882c20','#ffe392',92);
  for(const s of [-1,1]){
    cyl(ink,1.712*s,1.672,.155,.218,.048,.218,wall).rotation.x=PI/2;
    cyl(gold,1.712*s,1.672,.187,.066,.022,.066,wall).rotation.x=PI/2;
    for(let j=0;j<4;j++)ball(lamp,s*(1.233+j*.075),1.678,.187,.025,.025,.021,wall);
  }
  const colors=[0x94a69a,0xdf7745,0x6f89aa,0xf0d5ac,0x8e3e53,0xc1b3d7,0x458a86];
  for(const s of [-1,1])for(const x of [1.128,2.323])box(wood,x*s,.797,.19,.062,1.364,.206,wall);
  for(const h of [.176,.601,1.439]){
    box(wood,0,h,.197,4.751,.069,.235,wall);
    box(lamp,0,h-.047,.285,4.61,.016,.013,wall);
  }
  for(let j=-1;j<=1;j++){
    box(gold,j*.693,1.027,.184,.657,.661,.069,wall);
    artwork(kit,wall,j+1,j*.693,1.027,.223,.622);
  }
  for(const s of [-1,1]){
    for(let k=0;k<2;k++)for(let j=0;j<3;j++){
      const x=s*(1.357+j*.349),y=.817+k*.403;
      box(colors[(j*3+k+2+s)%7],x,y,.196,.327,.322,.085,wall);
      cyl(ink,x,y,.248,.119,.02,.119,wall).rotation.x=PI/2;
      cyl(paper,x,y,.266,.032,.02,.032,wall).rotation.x=PI/2;
    }
  }
  for(let i=0;i<64;i++){
    const x=(i-31.5)*.069;
    box(colors[(i*3+Math.floor(i/6))%7],x,.395,.194,.062,.35-.008*(i%5),.162,wall);
    box(paper,x,.302,.282,.046,.072,.013,wall);
  }
  box(wood,0,.289,.548,2.17,.569,.488,wall);
  for(let j=-5;j<=5;j++){
    const x=j*.184;
    for(let i=0;i<3;i++)box(colors[(j+7+i)%7],x,.648-i*.034,.389+i*.135,.171,.209,.024,wall).rotation.x=-.23;
  }
  label(kit,wall,'本 周 新 碟',0,.316,.809,1.258,'#173551','#fff0b3');
  const used=group(2.492,0,-10.453,shop);
  const selection=group(0,.839,.245,used);
  used.name='二手碟架';
  used.rotation.y=.28;
  box(lacquer,0,.339,0,1.235,.679,.676,used);
  for(let i=0;i<4;i++){
    const z=.249-i*.157;
    box(wood,0,.68+i*.065,z,1.237,.108,.151,used);
    for(let j=-2;j<=2;j++){
      const x=j*.231;
      if(i===0&&j===0)continue;
      box(colors[(i*2+j+5)%7],x,.826+i*.065,z,.213,.222,.033,used).rotation.x=-.261;
      box(paper,x,.902+i*.065,z-.001,.137,.028,.016,used);
    }
  }
  for(const s of [-1,1])box(gold,s*.431,1.197,-.257,.031,.55,.032,used);
  label(kit,used,'二手 CD  ·  5元',0,1.431,-.201,1.282,'#8e211c','#fff392',139);
  box(ink,0,0,0,.215,.215,.028,selection);
  artwork(kit,selection,1,0,0,.019,.207);
  return selection;
}

function listeningDesk(kit,shop){
  const {box,group,cyl,rod,ball}=kit;
  const desk=group(.082,0,-8.206,shop);
  desk.name='耳机试听台';
  desk.rotation.y=PI;
  box(lacquer,0,.39,0,1.54,.771,.451,desk);
  box(wood,0,.795,0,1.605,.059,.529,desk);
  label(kit,desk,'免 费 试 听',0,.526,.239,1.044,'#1c524f','#ffeab3');
  for(const side of [-1,1]){
    const x=side*.671;
    box(ink,x,1.055,-.087,.205,.459,.213,desk);
    for(const [h,r] of [[.985,.081],[1.176,.042]]){
      cyl(aluminium,x,h,.025,r,.021,r,desk).rotation.x=PI/2;
      cyl(ink,x,h,.043,r*.68,.024,r*.68,desk).rotation.x=PI/2;
    }
  }
  const phones=group(-.375,.831,0,desk);
  box(ink,0,.015,0,.261,.03,.159,phones);
  rod(aluminium,[0,0,-.046],[0,.476,-.046],.018,phones);
  box(aluminium,0,.473,-.02,.146,.021,.119,phones);
  for(let i=0;i<16;i++){
    const joint=t=>[.183*cos(t),.248+.259*sin(t),.023];
    rod(ink,joint(i*PI/16),joint((i+1)*PI/16),.021,phones);
  }
  for(const s of [-1,1]){
    ball(ink,s*.151,.216,.023,.057,.105,.098,phones);
    ball(aluminium,s*.191,.216,.023,.033,.073,.069,phones);
  }
  for(let j=0;j<13;j++){
    const bend=t=>[-.206+.286*t,.982-.391*sin(t*PI)-.091*t,.055+.261*sin(t*PI)];
    rod(ink,bend(j/13),bend((j+1)/13),.007,desk);
  }
  const player=group(.187,.831,.017,desk);
  box(aluminium,0,.048,0,.703,.092,.408,player);
  const disc=group(-.114,.103,0,player);
  for(const [r,color,y] of [[.186,ink,0],[.169,0xbbe1ea,.011],[.069,0xf68947,.021],[.021,ink,.033]]){
    cyl(color,0,y,0,r,.014,r,disc);
  }
  box(paper,0,.032,.039,.049,.007,.021,disc);
  box(ink,.207,.099,-.045,.227,.024,.161,player);
  const bars=[];
  for(let j=0;j<9;j++){
    const bar=group(.122+.021*j,.115,.014,player);
    box(j>6?lamp:mint,0,0,-.053,.013,.006,.106,bar);
    bars.push(bar);
  }
  for(let j=0;j<3;j++)box(j===1?0xd3402d:ink,.129+j*.077,.104,.106,.058,.026,.048,player);
  const display=group(.187,1.169,-.18,desk);
  box(ink,0,0,0,.682,.301,.044,display);
  const labels=['试听 · PLAY',...tracks.map((t,i)=>'0'+(i+1)+'  '+t.title)].map((text,i)=>
    label(kit,display,text,0,0,.033,.653,'#0e232a',i?'#7effb8':'#ffe593',198));
  return (index,t)=>{
    labels.forEach((tag,i)=>tag.visible=i===index+1);
    disc.rotation.y=index<0?0:t*3;
    bars.forEach((bar,i)=>bar.scale.z=index<0?.067:.24+.75*Math.abs(sin(t*(7+index)+i*.831)));
  };
}

export function recordShop(kit,hall,fixtures,level,west,axis,height,body){
  const shop=kit.group(0,level,0,hall),player=listeningPlayer();
  shop.name='二楼唱片店';
  const selection=shopWall(kit,shop);
  const show=listeningDesk(kit,shop);
  fixtures.push([-2.08,2.84,10.351,11.53],[-.733,.897,7.949,8.482],[1.78,3.2,9.968,10.964]);
  let track=-1,browse=false,failed=false;
  function reset(){
    player.stop();
    track=-1;browse=failed=false;
    selection.position.set(0,.839,.245);selection.scale.setScalar(1);
    show(-1,0);
  }
  reset();
  function action(){
    if(browse)return '放回唱片';
    if(failed)return '无法播放 · 退出';
    if(track>=0)return track+1<tracks.length?'下一首 · '+tracks[track+1].title:'摘下耳机';
    const p=body.position,d=p.x-west,u=p.z-axis;
    if(Math.abs(p.y-height)>.17)return '';
    if(d>8.45&&d<9.65&&Math.abs(u-.082)<1.014)return '戴耳机试听';
    if(d>8.79&&d<10.13&&Math.abs(u-2.492)<.88)return '翻看二手碟';
    return '';
  }
  function next(){
    if(browse||failed||track===tracks.length-1)return reset();
    track++;
    try{failed=!player.play(track)}catch{failed=true}
    show(track,0);
  }
  function frame(camera,crate=browse){
    const k=Math.max(1,.92/camera.aspect);
    if(crate){
      camera.position.set(west+10.453-1.061*k,height+1.42,axis+2.492+.34*k);
      camera.lookAt(west+10.453,height+.969,axis+2.492);
    }else{
      camera.position.set(west+8.206+.894*k,height+1.46,axis+.082);
      camera.lookAt(west+8.206,height+1.054,axis+.082);
    }
  }
  return {
    get active(){return track>=0||browse},
    get title(){return failed?'无法播放':tracks[track]?.title},
    action,reset,next,frame,
    interact(){
      const prompt=action();
      if(!prompt)return;
      if(prompt==='翻看二手碟'){
        browse=true;
        selection.position.set(0,1.155,.446);
        selection.scale.setScalar(1.71);
      }
      else next();
    },
    update(t){if(track>=0)show(track,t)},
    dispose:player.dispose
  };
}
