import {label} from './shop-sign.js';

const issue=[
  ['街头','坐上64路，兜个大圈',[
    '武胜路上，一辆双层巴士靠了站。',
    '两个伢抢着上楼，直奔第一排。',
    '车子一拐，树梢贴着玻璃扫过去。',
    '“下不下？”“再坐一站！”']],
  ['夜市','六渡桥的夜，越晚越香',[
    '收摊的布篷才卷起一半，隔壁的',
    '小方桌已经支到了巷子口。老板',
    '端出一盘干烧小黄鱼，筷子还没',
    '摆齐，就有人喊着要添碗饭。']],
  ['江城','一声汽笛，两岸灯火',[
    '江汉关的钟敲了六下。有人拎着',
    '一兜橘子赶上轮渡，靠栏杆站定。',
    '剥开头一个，船刚离开武汉关。',
    '分完最后一个，中华路就到了。']]
];

// A single piece of original print artwork, redrawn only when the leaf changes.
function printPage(c,page){
  const [section,title,lines]=issue[page];
  const ink='#242d31',red='#ad3424',paper='#fff1d3',blue='#286471',gold='#f7b850';
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function text(str,x,y,size,color=ink,width=570){
    c.fillStyle=color;c.font='bold '+size+'px SimSun, serif';c.fillText(str,x,y,width);
  }
  function disc(color,x,y,r){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();
  }
  function poly(color,...points){
    c.beginPath();c.moveTo(...points[0]);
    for(const p of points.slice(1))c.lineTo(...p);
    c.fillStyle=color;c.fill();
  }
  rect(paper,0,0,640,800);
  rect(red,27,24,586,5);
  text('江城小报',30,109,76,red);
  text('2006 年 4 月 15 日',373,66,24,226);
  text('星期六 · 周末特刊',373,103,24,226);
  rect(ink,28,126,584,3);
  text(title,30,197,49);
  const night=page===1;
  rect(night?ink:page?'#efa179':'#98c8c6',30,220,580,244);
  if(!night)disc('#ffe1a1',493,279,38);
  for(let i=0;i<20;i++){
    const h=31+i*37%82;
    rect(night?'#47405a':'#668588',30+i*29,381-h,29,h);
    for(let j=0;j<3;j++)rect(night?gold:paper,38+i*29,392-h+j*19,9,6);
  }
  rect(page===2?blue:ink,30,377,580,87);
  if(!page){
    for(const x of [88,557]){
      rect(ink,x-6,308,12,99);
      for(let j=0;j<3;j++)disc(blue,x+25*(j-1),295-18*(j%2),32);
    }
    rect(red,128,261,379,158);
    rect(paper,128,321,379,21);
    for(let j=0;j<7;j++)for(const y of [272,350])rect(ink,140+52*j,y,44,40);
    text('64',461,303,29,gold);
    for(const x of [197,435]){disc(ink,x,418,24);disc(paper,x,418,11)}
    for(let j=0;j<6;j++)rect(paper,51+96*j,448,47,4);
  }else if(night){
    for(const s of [-1,1]){
      const x=s<0?48:401;
      rect('#fcce86',x,301,190,115);
      rect(red,x,258,190,50);
      text(s<0?'干烧小黄鱼':'蜜豆冰',x+16,295,31,paper);
      for(let j=0;j<5;j++)rect(j%2?red:paper,x+j*38,308,38,22);
      rect('#81402a',x,379,190,37);
      for(let j=0;j<4;j++)disc(gold,x+30+42*j,365,12);
    }
    for(let j=0;j<9;j++)disc(gold,56+j*66,235+24*Math.sin(j*Math.PI/8),5);
    for(const x of [228,295,381]){
      disc(ink,x,346,17);rect(x===295?red:blue,x-21,363,42,54);
      rect(ink,x-15,417,11,29);rect(ink,x+4,417,11,29);
    }
  }else{
    rect(ink,30,331,580,11);
    for(let j=0;j<7;j++)rect(ink,58+83*j,341,9,39);
    rect(ink,305,252,5,57);rect(red,310,252,47,22);
    rect(paper,225,303,171,52);rect(red,218,296,187,9);
    rect(paper,130,354,361,48);
    for(let j=0;j<9;j++)rect(blue,142+39*j,361,28,22);
    for(let j=0;j<4;j++)rect(ink,236+39*j,313,27,23);
    poly(ink,[109,392],[539,392],[489,433],[153,433]);
    rect(red,112,392,422,8);
    for(let j=0;j<9;j++)rect('#b1d9c9',48+62*j,441+j%2*11,43,4);
  }
  rect(ink,30,481,580,2);
  lines.forEach((line,j)=>text(line,32,539+j*53,33));
  rect(red,30,724,580,3);
  text(section+'  /  武汉',32,770,26,red);
  text('第 '+(page+1)+' 版  /  共 3 版',392,770,24,212);
}

export function newsstand(kit,g){
  const {box,group,T}=kit,stall=group(6.73,-4,5.59,g);
  stall.rotation.y=Math.PI;
  const green=0x15564f,brass=0xc39656,paper=0xf8e8c9;
  box(green,0,1.17,-.055,1.94,2.34,.31,stall);
  box(0x713f26,0,1.23,.111,1.82,1.78,.036,stall);
  for(const k of [-1,1])box(brass,k*.961,1.25,.138,.059,2.51,.269,stall);
  label(kit,stall,'报 刊 亭',0,2.262,.201,1.89,'#115048','#ffedae',108);
  for(let j=-5;j<=5;j++){
    box(j%2?0x197063:paper,j*.194,2.541,.16,.194,.094,.724,stall).rotation.x=.163;
    box(j%2?0x197063:paper,j*.194,2.405,.509,.194,.157,.056,stall);
  }
  box('!#fff2bb',0,2.042,.307,1.825,.043,.081,stall);
  const cover=document.createElement('canvas');
  cover.width=320;cover.height=400;
  const print=cover.getContext('2d');
  print.scale(.5,.5);
  printPage(print,0);
  const display=kit.placard(cover,0,1.706,.378,.348,stall);
  const titles=['故事','电脑','江城','旅行','足球'];
  const colors=['#b43e2e','#214779','#a63522','#167368','#58254c'];
  for(let row=0;row<3;row++){
    const y=.358+row*.551;
    box(green,0,y-.029,.23,1.908,.071,.392,stall);
    for(let j=0;j<5;j++){
      const x=(j-2)*.357,i=(j+row*2)%5;
      box(paper,x,y+.234,.244,.327,.465,.171,stall);
      if(row===2&&j===2)continue;
      box(row===1?0xf9e0af:0xd4dbda,x,y+.234,.338,.306,.45,.031,stall);
      if(row===2)label(kit,stall,titles[j],x,y+.392,.363,.302,colors[j],'#fff9df',175);
      else box([0xae3924,0x255072,0x198370,0x995328,0x584379][i],x,y+.387,.359,.305,.101,.016,stall);
      box([0x176286,0xb53b26,0x30755c,0xb17425,0x654278][i],x-.052,y+.22,.364,.163,.171,.02,stall);
      for(let k=0;k<4;k++)box(green,x+.093,y+.146+k*.046,.366,.088,.017,.021,stall);
    }
    box(brass,0,y+.088,.398,1.916,.029,.032,stall);
  }

  const canvas=document.createElement('canvas');
  canvas.width=640;canvas.height=800;
  const sheet=kit.placard(canvas,0,0,0,1,g);
  sheet.name='江城小报';
  sheet.visible=false;
  sheet.material.depthTest=sheet.material.depthWrite=false;
  sheet.material.transparent=true;
  sheet.renderOrder=10;
  const shade=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    color:0x081727,transparent:true,opacity:.61,depthTest:false,depthWrite:false
  }));
  shade.renderOrder=9;
  shade.visible=false;
  g.add(shade);
  const offset=new T.Vector3();
  let page=-1,printed=-1,turn=0;
  function draw(){
    if(printed===page)return;
    printPage(canvas.getContext('2d'),page);
    sheet.material.map.needsUpdate=true;
    printed=page;
  }
  function reset(){page=-1;turn=0;sheet.visible=shade.visible=false;display.visible=true}
  return {
    reset,
    near:(u,v)=>Math.abs(u-6.73)<1.11&&v>3.59,
    action:()=>turn?'':page<0?'翻开江城小报':page===issue.length-1?'放下报纸':'翻页',
    hint:()=>page<0?'':'第 '+(page+1)+' 版 · '+issue[page][0],
    interact(){
      if(page===issue.length-1)return reset();
      if(++page===0){draw();sheet.visible=shade.visible=true;display.visible=false}
      else turn=1;
    },
    update(dt,reduced){
      if(!turn)return;
      turn=reduced?0:Math.max(0,turn-dt/.36);
      if(turn<=.5)draw();
    },
    frame(camera){
      if(page<0)return;
      const distance=.32;
      const height=2*distance*Math.tan(camera.fov*Math.PI/360);
      const width=height*Math.min(.54,camera.aspect*.89);
      offset.set(0,height*.031,-distance).applyQuaternion(camera.quaternion);
      sheet.position.copy(camera.position).add(offset);
      g.worldToLocal(sheet.position);
      sheet.quaternion.copy(camera.quaternion);
      shade.position.copy(sheet.position);
      shade.quaternion.copy(camera.quaternion);
      shade.scale.set(height*camera.aspect*1.03,height*1.1,1);
      sheet.rotateY(Math.sin(turn*2*Math.PI)*.17);
      sheet.scale.set(width*(.04+.96*Math.abs(Math.cos(turn*Math.PI))),width,1);
    }
  };
}
