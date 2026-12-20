import {label} from './shop-sign.js';
import {crossing} from './lotus-film.js';

const {PI,abs,sin,cos}=Math;
const gold=0xe2a149,wine=0x921735,cream=0xffebc7,black=0x27192a;
const lamp='!#ffdd86',red='!#921534',dark='!#221527';
const times=['18:30','20:30'];

function snacks(kit,p){
  const {box,rock,cyl,group}=kit;
  box(wine,0,.38,0,.99,.76,.635,p);
  for(let i=-4;i<=4;i++)box(cream,i*.108,.394,.32,.049,.671,.014,p);
  box(gold,0,.783,0,1.035,.058,.711,p);
  for(const s of [-1,1])for(const z of [-.24,.24])box(gold,s*.413,1.14,z,.035,.741,.035,p);
  box(wine,0,1.53,0,.957,.209,.638,p);
  box(lamp,0,1.406,0,.853,.027,.523,p);
  label(kit,p,'爆 米 花',0,1.532,.332,.756,'#9c1123','#ffedac',121);
  for(let i=0;i<76;i++){
    const r=.036*Math.sqrt(i);
    rock(i%3?0xffcd53:cream,r*cos(i*2.4)-.066,.925-r*.21+.046*sin(i),r*.64*sin(i*2.4),.066,.072,.067,p);
  }
  const tub=group(.222,.812,.202,p);
  cyl(cream,0,.127,0,.117,.252,.117,tub);
  for(let j=0;j<8;j++)box(wine,.114*cos(j*PI/4),.123,.114*sin(j*PI/4),.012,.229,.046,tub).rotation.y=-j*PI/4;
  for(let j=0;j<14;j++)rock(j%2?cream:gold,.096*cos(j*2.4),.259+.037*sin(j),.078*sin(j*2.4),.046,.045,.042,tub);
}

export function liftDoors(kit,p,up){
  const {box,ball}=kit;
  const lift=kit.group(-1.811,0,.169,p);
  lift.name=up?'一楼影院直梯':'四楼影院直梯';
  box(black,0,.932,0,1.236,1.868,.136,lift);
  for(const s of [-1,1]){
    box(0x698493,s*.259,.812,.074,.507,1.62,.092,lift);
    box(0xc4c9ba,s*.259,.897,.125,.318,1.313,.016,lift);
    for(const h of [.32,.91,1.481])box(gold,s*.259,h,.139,.32,.024,.012,lift);
    box(gold,s*.558,.854,.084,.049,1.723,.108,lift);
    box(lamp,s*.558,.96,.142,.021,.934,.013,lift);
  }
  box(gold,.592,1.072,.138,.082,.221,.043,lift);
  ball(lamp,.592,1.077,.168,.027,.027,.019,lift);
  label(kit,lift,up?'↑ 四楼影院':'↓ 直达一楼',0,1.746,.141,1.028,'#28394c','#ffe49b',105);
}

function foyer(kit,hall,y,fixtures){
  const {group,box,ball,rod,cyl,rock}=kit;
  const p=group(.36,y,-11.201,hall);
  p.name='环艺电影城店面';
  fixtures.push([-2.12,3.88,10.313,11.5]);
  box(black,.482,.948,0,5.85,1.9,.165,p);
  box(wine,0,1.687,.229,2.59,.422,.453,p);
  label(kit,p,'环 艺 电 影 城',0,1.696,.47,2.41,'#941612','#ffe287',71);
  for(let j=-11;j<=11;j++)for(const h of [1.477,1.914])ball(lamp,j*.113,h,.459,.031,.031,.031,p);
  box(wine,0,.39,.571,2.268,.78,.526,p);
  box(gold,0,.79,.57,2.32,.066,.583,p);
  for(let j=-9;j<=9;j++)box(0x723223,j*.116,.397,.843,.083,.693,.02,p);
  for(let i=0;i<2;i++){
    const x=i?.537:-.537;
    label(kit,p,'护藕使者 '+times[i],x,.567,.868,1.012,'#392038','#ffcd77',137);
    box(cream,x,.898,.626,.253,.146,.244,p);
    box(black,x,.918,.752,.192,.034,.011,p);
    box(0xff95af,x,.905,.802,.144,.009,.112,p).rotation.x=.21;
  }
  // Usher in a waistcoat behind the two ticket printers.
  box(wine,0,.941,.352,.317,.397,.226,p);
  rock(0xffbd93,0,1.257,.399,.148,.156,.145,p);
  rock(black,0,1.338,.361,.171,.119,.148,p);
  ball(black,.132,1.349,.296,.077,.072,.077,p);
  for(const s of [-1,1]){
    ball(black,s*.055,1.269,.526,.013,.019,.011,p);
    rod(cream,[s*.155,1.09,.382],[s*.218,.934,.554],.054,p);
    ball(0xffbd93,s*.217,.917,.591,.054,.05,.057,p);
    box(wine,s*.034,1.111,.482,.068,.047,.027,p).rotation.z=s*.34;
  }
  box(cream,0,1.104,.468,.155,.111,.022,p);
  snacks(kit,group(1.722,0,.483,p));
  for(const s of [-1,1]){
    const x=2.863+s*.278;
    box(wine,x,.856,.148,.542,1.71,.118,p);
    for(const a of [-1,1])box(gold,x+a*.233,.876,.214,.016,1.607,.018,p);
    for(let j=0;j<4;j++)for(const a of [-1,1])ball(gold,x+a*.113,.267+.365*j,.221,.022,.021,.018,p);
    rod(gold,[x-s*.177,.676,.273],[x-s*.177,1.061,.273],.026,p);
  }
  label(kit,p,'4 厅',2.863,1.758,.236,1.07,'#810e26','#ffdf82',115);
  liftDoors(kit,p,false);
  for(let i=0;i<7;i++)box(lamp,1.275+i*.267,.023,1.175,.115,.018,.041,p);
  const tickets=times.map((time,i)=>{
    const pair=group(i?.537:-.537,1.041,.988,p);
    for(let j=0;j<2;j++){
      const paper=group(j?.143:-.143,0,0,pair);
      paper.rotation.z=j?-.044:.044;
      label(kit,paper,'环艺电影城|护藕使者 '+time+'|4厅 8排 '+(12+j)+'座',0,0,.004,.28,'#ffabc3','#631736',356);
      for(let k=-4;k<=4;k++)box(black,.139,k*.021,.007,.004,.009,.003,paper);
    }
    pair.visible=false;
    return pair;
  });
  return tickets;
}

function auditorium(kit){
  const {box,group,ball,rock}=kit;
  // Isolated from the walkable city. Only visible during the guided screening.
  const room=group(0,-44,0);
  room.name='环艺四厅';
  room.visible=false;
  const film=crossing(kit,room);
  for(const s of [-1,1]){
    box(dark,s*5.96,4,6,.21,9,17,room);
    box(dark,s*5.412,4,0,1.226,9,.1,room);
    for(let j=0;j<18;j++){
      box(j%2?'!#511533':'!#73152d',s*5.46,3.96,.146+j*.22,.54,8,.231,room);
      if(j%5===0)box(lamp,s*5.17,3.29,1+j*.58,.079,.652,.128,room);
    }
  }
  box(dark,0,.48,0,12,1.76,.12,room);
  box(dark,0,7.23,0,12,2.32,.12,room);
  box(dark,0,7.96,5,13,.16,19,room);
  box(dark,0,-.115,6,13,.2,17,room);
  for(let j=0;j<8;j++){
    const z=2.12+j*1.12,y=j*.18;
    box('!#421426',0,y-.096,z,12,.192,1.124,room);
    for(const s of [-1,1]){
      box(lamp,s*3.65,y+.012,z+.52,.67,.017,.032,room);
      box(lamp,s*4.16,y+.19,z,.062,.091,.192,room);
    }
    for(let i=-8;i<=8;i++){
      const x=i*.594+(abs(i)>5?Math.sign(i)*.82:0);
      box('!#56112b',x,y+.236,z,.55,.461,.447,room);
      box(red,x,y+.555,z+.173,.532,.724,.153,room).rotation.x=.108;
      ball(red,x,y+.911,z+.214,.266,.076,.077,room);
      box(dark,x+.273,y+.542,z,.068,.093,.562,room);
      if(j<7&&(i*17+j*3)%5===0&&abs(i)>1){
        rock(j%2?'!#42426b':'!#794147',x,y+.807,z,.226,.316,.167,room);
        rock('!#281b29',x,y+1.146,z,.201,.237,.198,room);
      }
    }
  }
  const title=label(kit,room,'护 藕 使 者',0,4.78,.035,3.74,'#531d36','#ffdc6b',121);
  const end=label(kit,room,'剧 终',0,3.91,.035,2.47,'#421b36','#ffe391',156);
  return {room,show(camera,t,late,reduced){
    const smooth=kit.T.MathUtils.smoothstep;
    const enter=reduced?1:smooth(t,0,2.4),sit=reduced?1:smooth(t,2.4,4.7);
    camera.position.set(3.65*(1-sit),room.position.y+3.07-.22*enter-.394*sit,13.68-3.34*enter-.36*sit);
    camera.lookAt(0,room.position.y+2.25+.73*enter+.34*sit,0);
    camera.far=26;
    camera.fov=360/PI*Math.atan(Math.max(.357,.516/camera.aspect)+.19*(1-sit));
    camera.updateProjectionMatrix();
    const elapsed=Math.max(0,t-5);
    title.visible=t<6.4;
    end.visible=t>=28;
    film(reduced?13:elapsed,late);
  }};
}

export function cinema(kit,hall,fixtures,level,west,axis,height,body,walk){
  const tickets=foyer(kit,hall,level,fixtures);
  const {room,show}=auditorium(kit);
  let choice=-1,elapsed=0,phase='lobby';
  function reset(){
    choice=-1;
    elapsed=0;
    phase='lobby';
    room.visible=false;
    for(const pair of tickets)pair.visible=false;
  }
  function zone(){
    const p=body.position,d=p.x-west,u=p.z-axis;
    if(d<8.91||d>10.31)return '';
    if(u<-.844&&abs(p.y-(height-level))<.17)return 'up';
    if(abs(p.y-height)>.17)return '';
    if(u<-.844)return 'lift';
    if(u<1.566)return 'counter';
    if(u<2.627)return 'snacks';
    if(u<3.91)return 'door';
    return '';
  }
  function action(){
    if(phase==='ticket')return '收好电影票';
    if(phase==='show')return '提前离场';
    const area=zone();
    if(area==='up')return '直达四楼影院';
    if(area==='lift')return '直达一楼';
    if(area==='counter'){
      const slot=Number(body.position.z-axis>.36);
      return times[slot]+(choice===slot?' · 查看票根':choice<0?' · 取票':' · 换场');
    }
    if(area==='door'&&choice>=0)return '四厅 · 入座';
    return '';
  }
  function hint(){
    if(phase!=='lobby')return '';
    if(zone()==='counter'&&choice<0)return '左窗 18:30 黄昏场 · 右窗 20:30 夜场';
    if(zone()==='door'&&choice<0)return '请先到左侧售票台取票';
    if(zone()==='snacks')return choice<0?'← 售票台':'四厅入口 →';
    if(choice>=0)return '护藕使者 · '+times[choice]+' · 四厅 8排 12、13座 →';
    return '';
  }
  function interact(){
    if(!action())return;
    if(phase==='show'){reset();return}
    if(phase==='ticket'){
      tickets[choice].visible=false;
      phase='lobby';
      return;
    }
    const area=zone();
    if(area==='lift'||area==='up'){
      reset();
      return walk.takeLift(area==='up');
    }
    if(zone()==='counter'){
      choice=Number(body.position.z-axis>.36);
      tickets[choice].visible=true;
      phase='ticket';
    }else{
      phase='show';
      elapsed=0;
      room.visible=true;
    }
  }
  function stub(camera,i){
    const x=west+10.213,z=axis+(i?.897:-.177);
    camera.position.set(x-Math.max(.399,.536/camera.aspect),height+1.094,z);
    camera.lookAt(x,height+1.041,z);
  }
  return {
    reset,action,hint,interact,
    get active(){return phase!=='lobby'},
    update(dt){
      if(phase==='show'&&(elapsed+=dt)>=31)reset();
      if(choice>=0&&phase==='lobby'&&body.position.y<height-.42)reset();
    },
    frame(camera,reduced){
      if(phase==='ticket')stub(camera,choice);
      else show(camera,elapsed,choice===1,reduced);
    },
    preview(camera,view,t){
      room.visible=view==='dusk'||view==='night';
      tickets[0].visible=view==='ticket';
      if(view==='ticket')stub(camera,0);
      if(room.visible)show(camera,t,view==='night',false);
      return room.visible||tickets[0].visible;
    }
  };
}
