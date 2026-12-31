import {mixSeconds} from './src/wuhan/hot-dry-noodles.js';
import {ports} from './src/wuhan/river-ferry.js';
import {squareStop,serviceDistance} from './src/wuhan/arterial.js';
import {createFlight} from './src/wuhan/flight.js';
import {airliner} from './src/airliner.js';
// Local review only. No imports from the site or the shipped scene entry.
import {gardenWalk} from './src/wuhan/streets.js';
import {point as sheetPoint,bankShift,parcels as worldParcels} from './src/wuhan/layout.js';
import plan from './wuhan-a4-7.json';
import {showTerrain,climb,climbLength} from './wuhan-survey.js';
import {route,extraSpan,circuit,station,busPose,summits,sea} from './src/wuhan/ring.js';
import {start,finish,sidewalk} from './wuhan-tracks.js';
import {streetTune} from './src/wuhan/old-hankou.js';
import {listeningPlayer} from './src/wuhan/record-player.js';
import {createWuhan} from './src/wuhan/index.js';
import {lighting,solarClock,shadowQuality,trackSun} from './src/lighting.js';
import {studio,lake} from './src/studio.js';
import {explorer} from './src/explorer.js';
import {flightBeacon} from './src/ferry.js';

const shifted=([x,y,z])=>[x+bankShift[0],y,z+bankShift[1]];
const {islands,bridges:crossings,streets,docks}=plan;
const parcels=plan.parcels.map(p=>p.id==='W06'?{...p,name:'桥头公园',use:'park'}:p);
const $=selector=>document.querySelector(selector);
const svg=$('svg'),canvas=$('article>canvas'),status=$('#status'),slider=$('input'),play=$('#controls button');
const tabs=[...document.querySelectorAll('nav button')];
const styles={
  ring:['内环','#354e64'],street:['支路','#668499'],walk:['步行街','#c05033'],
  lane:['小巷','#ab7137'],access:['连接道','#927973'],lake:['湖畔','#007e77'],trail:['山径','#879124']
};
for(const [name,color] of Object.values(styles)){
  const item=document.createElement('span');
  item.innerHTML='<i style="background:'+color+'"></i>'+name;
  $('footer').append(item);
}
function draw(tag,props){
  const node=document.createElementNS(svg.namespaceURI,tag);
  for(const [k,v] of Object.entries(props))node.setAttribute(k,v);
  svg.append(node);
  return node;
}
for(const {rim,holes} of islands){
  draw('path',{d:[rim,...holes].map(p=>'M'+p.join(' ')+'Z').join(' '),'fill-rule':'evenodd',fill:'#f9f6e8'});
}
for(const {outline} of parcels)draw('polygon',{points:outline.join(' '),fill:'#dce4d9'});
function line(points,width,kind){
  draw('polyline',{points:points.join(' '),stroke:styles[kind][1],'stroke-width':width,
    fill:'none','stroke-linejoin':'round','stroke-linecap':'round'});
}
const airport=crossings.at(-1);
line([[airport.x,airport.z],[airport.x-airport.length*Math.sin(airport.yaw),airport.z-airport.length*Math.cos(airport.yaw)]],2.6,'street');
for(const {kind,points,width} of streets)line(points,width*.68,kind);
line(plan.ring.axis.map(([x,z])=>[x,z]),3.4,'ring');
for(const {bank,x,z,end} of docks)line([bank,[x,z],end],1.4,'walk');
const {center:[rx,rz],yaw,length,width}=plan.airport;
const strip=draw('rect',{x:rx-width/2,y:rz-length/2,width,height:length,fill:'#738694'});
strip.setAttribute('transform','rotate('+(-yaw*180/Math.PI)+' '+rx+' '+rz+')');
draw('line',{x1:rx,y1:rz-length/2+1,x2:rx,y2:rz+length/2-1,stroke:'#fff','stroke-width':.4,'stroke-dasharray':'1.3 1',transform:strip.getAttribute('transform')});
for(const {holes} of islands)for(const loop of holes)draw('polygon',{points:loop.join(' '),fill:'#bbdce2'});
for(const [text,x,y] of [['天河机场',-57,-62],['汉阳',-82,38],['长江大桥',-50,58],['长江二桥',72,-36],['江汉一桥',-76,29],['东湖',46,32]]){
  draw('text',{x,y,'text-anchor':'middle',fill:'#285464','font-size':3,'font-weight':600,stroke:'#f6f5ee','stroke-width':.85,'paint-order':'stroke'}).textContent=text;
}
const selection=draw('polygon',{fill:'#ffc657',opacity:.72});
const zones=parcels.map(p=>draw('path',{d:p.path,fill:'#13806b','shape-rendering':'crispEdges'}));
const transfers=[];
for(const {x,z} of plan.metro)transfers.push(draw('rect',{x:x-2,y:z-2,width:4,height:4,fill:'#723c83'}));
for(const {at:[x,z]} of plan.shelters)transfers.push(draw('circle',{cx:x,cy:z,r:1.6,fill:'#ef9021',stroke:'#fff','stroke-width':.35}));
const [a,b]=plan.docks.map(d=>d.end);
transfers.push(draw('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#145382','stroke-dasharray':'2 1','stroke-width':.9}));
const layerButtons=[...document.querySelectorAll('#layers button')];
function layers(){
  const notes=[];
  [zones,transfers].forEach((nodes,i)=>{
    const on=layerButtons[i].getAttribute('aria-pressed')==='true';
    for(const node of nodes)node.style.display=on?'':'none';
    if(on)notes.push(i?'紫方块为地铁口，橙点为候车棚，虚线为轮渡两端连线。64 路沿内环，1 路预留六渡桥经武胜路、汉阳至阅马场。':'深绿为平面候选区。按 0.25 单位网格扣除水面、路权、入口和站点。精修仍需核对坡度、视线和地基。');
  });
  $('#notes').textContent=notes.join(' ');
}
for(const button of layerButtons)button.onclick=()=>{
  button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');
  layers();
};
layers();
const mark=draw('circle',{r:2.2,fill:'none',stroke:'#a42621','stroke-width':.8,class:'focus',visibility:'hidden'});
const pair=p=>p.map(n=>n.toFixed(2)).join(' / ');
function table(head,rows){
  const element=document.createElement('table');
  for(const [i,row] of [head,...rows].entries()){
    const tr=element.insertRow();
    for(const value of row){
      const td=document.createElement(i?'td':'th');
      td.textContent=value;
      tr.append(td);
    }
  }
  $('#ledger').append(element);
}
table(['区域','东西 × 南北','西北 X / Z','东南 X / Z'],[...islands,{name:'全城',...plan.extent}].map(p=>[p.name,pair(p.size).replace(' / ',' × '),pair(p.min),pair(p.max)]));
table(['桥轴','起点 X / Z','终点 X / Z','长度','宽度','高程','跑步秒数'],crossings.map(p=>[p.name,pair([p.x,p.z]),pair(p.end),p.length,p.width,p.level,p.seconds.toFixed(2)]));
const note=document.createElement('p');
note.textContent='以江面为零点，北向上。内环全长 '+plan.ring.circuit.toFixed(2)+'，总宽 6.8，车行道 4.24，两侧步道各 1.28。过桥时间按 60 Hz 从静止起跑，含加速。';
$('#ledger').append(note);
const buttons=[];
for(const {id,name,entry:[x,y,heading],center,outline,level,area} of parcels){
  draw('circle',{cx:x,cy:y,r:1.05,fill:'#fff',stroke:'#133447','stroke-width':.5});
  const label=draw('text',{x:center[0],y:center[1]+.8,'text-anchor':'middle',fill:'#10354b',
    'font-size':2.65,'font-weight':700,stroke:'#faf9ed','stroke-width':.95,'paint-order':'stroke',cursor:'pointer'});
  label.textContent=id;
  const button=document.createElement('button');
  button.innerHTML='<b>'+id+'</b>'+name;
  $('aside').append(button);
  buttons.push(button);
  label.onclick=()=>button.click();
  button.onclick=()=>{
    tabs[0].click();
    for(const b of buttons)b.setAttribute('aria-pressed',b===button);
    selection.setAttribute('points',outline.join(' '));
    mark.setAttribute('cx',x);mark.setAttribute('cy',y);mark.setAttribute('visibility','visible');
    const direction=['北','西北','西','西南','南','东南','东','东北'][(Math.round(heading*4/Math.PI)+8)%8];
    selection.dataset.id=id+' · '+name+'　入口 '+pair([x,y])+'　朝'+direction+'　高程 +'+level.toFixed(2)+'　候选面积 '+area.toFixed(1)+' 平方单位'+(id==='W04'?'，陆地狭窄，保留顺岸平台。':'');
    status.textContent=selection.dataset.id;
  };
}

let mode=0,playing=false,last=0,ready,angle=8;
let period='Day',sample=null,stats;
const times=[...document.querySelectorAll('#sunlight [data-time]')];
for(const button of times)button.onclick=()=>{
  if(sample)setPlaying(false);
  period=button.dataset.time;
  if(hearing&&period==='Day')setPlaying(false);
  for(const el of times)el.setAttribute('aria-pressed',el===button);
  render();
};
const folk=listeningPlayer(streetTune);
let hearing=false;
function stopFolk(){
  folk.stop();hearing=false;
  $('#folk').textContent='试听小曲';
}
$('#folk').onclick=()=>{
  if(hearing){setPlaying(false);return}
  times[2].click();
  hearing=folk.play(0);
  $('#folk').textContent=hearing?'停止试听':'音频不可用';
  slider.value=0;setPlaying(hearing);
};
let records;
function stopListening(){
  records?.reset();
  $('#listen').hidden=true;
  $('#listen').textContent='戴耳机试听';
}
$('#listen').onclick=()=>{
  if(!records)return;
  records.next();
  $('#listen').textContent=records.title?records.title+' · '+records.action():'戴耳机试听';
  setPlaying(records.active);
  render();
};
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&hearing)setPlaying(false);
  if(document.hidden&&records?.active){stopListening();$('#listen').hidden=false;setPlaying(false)}
});
function viewSelector(id){
  let current=0;
  const buttons=[...document.querySelectorAll('#'+id+' button')];
  buttons.forEach((button,i)=>button.onclick=()=>{
    current=i;
    if(id==='breakfast'){slider.value=i===1 ? mixSeconds/6 : 0;setPlaying(false)}
    if(id==='rides'){slider.value=0;setPlaying(false)}
    if(id==='garden'){
      slider.max=i===4?8:120;
      slider.value=0;
      setPlaying(i===4);
    }
    if(id==='second'||id==='south'){
      slider.max=i===3?(id==='south'?10:18):120;
      slider.value=0;
      setPlaying(i===3);
    }
    if(id==='eastbank'){
      slider.max=i>=4?32:120;
      slider.value=0;
      setPlaying(i>=4);
    }
    if(id==='square'){
      slider.value=0;
      setPlaying(i===2);
    }
    if(id==='snacks'){
      slider.value=0;
      setPlaying(i===1||i===2);
    }
    if(id==='bund'){
      slider.max=[5,6].includes(i)?24:120;
      slider.value=0;
      if(i===4)times[1].click();
      setPlaying(i>=3&&i!==4);
    }
    if(id==='hankou'){
      setPlaying(false);
      slider.value=0;
      $('#folk').hidden=i!==3;
      if(i===3){times[2].click();setPlaying(true)}
    }
    if(id==='promenade'){slider.max=i===3?13.12:i===16?5.66:120;slider.value=0;setPlaying(i===3||i===16)}
    if(id==='hall'){
      stopListening();
      $('#listen').hidden=i!==16;
      slider.max=i===32?12:[29,30].includes(i)?5.6:[22,23].includes(i)?31:120;
      if([22,23,29,30,32].includes(i)){slider.value=0;setPlaying(true)}
      else setPlaying(false);
    }
    if(id==='hall'&&(i===5||i===14))slider.value=0;
    buttons.forEach((item,j)=>item.setAttribute('aria-pressed',i===j));
    render();
  });
  return ()=>current;
}
// Eye-height tour with a short turn on each landing.
const hallRoute=[
  [-1,0,0],[2.7,0,0],[2.7,3.47,0],[3.6,3.47,0],[7.8,3.47,2.88],
  [8.65,3.47,2.88],[8.65,4.77,2.88],[7.8,4.77,2.88],[3.6,4.77,5.02],
  [2.7,4.77,5.02],[2.7,3.47,5.02],[3.6,3.47,5.02],[7.8,3.47,7.16],
  [8.71,3.47,7.16],[8.71,.36,7.16],[9.32,.36,7.16]
];
function hallTour(t){
  let distance=t*1.29;
  for(let j=1;j<hallRoute.length;j++){
    const [d,u,h]=hallRoute[j-1],[x,z,y]=hallRoute[j];
    const span=Math.hypot(x-d,z-u,y-h);
    if(distance<=span){
      const f=distance/span;
      return [d+f*(x-d),h+1.39+f*(y-h),u+f*(z-u)];
    }
    distance-=span;
  }
  return [9.32,8.55,.36];
}
function parcelViews(bank,controls){
  const lots=worldParcels.filter(p=>p.id.startsWith(bank));
  for(const {id,name} of lots){
    const button=document.createElement('button');
    button.textContent=id+' '+name;
    $('#'+controls).append(button);
  }
  return {lots,selected:viewSelector(controls)};
}
const hankouPaving=parcelViews('H','paving'),wuchangPaving=parcelViews('W','wuchangPaving');
// Local review only. Render a contact sheet from the actual parcel cameras
// at the current time of day, without changing the selected camera.
let sheetLot;
const sheetButton=$('#lotSheet button'),sheetLink=$('#lotSheet a'),closePaving=$('#closePaving');
closePaving.onchange=()=>{sheetLink.hidden=true;render()};
function pavingCloseup(city,id){
  const {square,snacks,junction}=city;
  const [sx,sz]=summits[1];
  const at=(x,z,h)=>[x,city.elevation(x,z)+h,z];
  switch(id){
    case 'W01':return [at(sx-.55,sz+6.4,4.11),at(sx+.12,sz+2.41,.53)];
    case 'W02':return [square.site(7.85,3.82,2.64),square.site(6.45,8.61,.6)];
    case 'W03':return [snacks.site(-.48,5.96,2.04),snacks.site(.31,-.62,.51)];
    case 'W04':return [at(28.69,37.68,4.37),at(24.78,35.09,.31)];
    case 'W05':return [junction.site(-5.94,-1.31,2.16),junction.site(-.86,0,.26)];
    case 'W06':return [at(84.86,11.8,2.79),at(85.69,16.23,.2)];
    case 'W07':return [at(99.45,2.1,3.95),at(95.65,2.28,.45)];
    case 'W08':return [[45.48,2.53,56.58],[46.2,.52,49.69]];
    case 'W09':return [[56.31,2.72,51.86],[60.36,.35,48.69]];
    case 'W10':return [[46.94,1.78,57.876],[42.04,2.48,61.376]];
    case 'W11':return [[94.6,19.05,48.14],[98.38,17.26,46.19]];
    case 'W12':return [at(110.6,25.04,2.63),at(109.23,30.43,.4)];
  }
}
sheetButton.onclick=async()=>{
  if(!view||mode!==46)return;
  setPlaying(false);
  sheetButton.disabled=closePaving.disabled=true;
  const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
  sheet.width=1728;
  sheet.height=1488;
  ctx.fillStyle='#f6f5ee';
  ctx.fillRect(0,0,sheet.width,sheet.height);
  ctx.fillStyle='#163747';
  ctx.font='bold 34px system-ui';
  ctx.fillText(closePaving.checked?'武昌  /  铺装近景':'武昌  /  地面铺装',24,54);
  try{
    for(const [i,lot] of wuchangPaving.lots.entries()){
      sheetButton.textContent='绘制中 · '+(i+1)+' / 12';
      await new Promise(requestAnimationFrame);
      if(mode!==46)return;
      sheetLot=lot;
      render();
      const x=24+(i%3)*568,y=83+Math.floor(i/3)*350;
      const w=Math.min(canvas.width,canvas.height*544/294),h=w*294/544;
      ctx.drawImage(canvas,(canvas.width-w)/2,(canvas.height-h)/2,w,h,x,y,544,294);
      ctx.font='600 21px system-ui';
      ctx.fillText(lot.id+'   '+lot.name,x,y+324);
    }
    const url=sheet.toDataURL('image/jpeg',.92);
    sheetLink.href=sheetLink.querySelector('img').src=url;
    sheetLink.hidden=false;
  }finally{
    sheetLot=null;
    sheetButton.disabled=closePaving.disabled=false;
    sheetButton.textContent='生成武昌铺装对照图';
    render();
  }
};
const rideView=viewSelector('rides');
const metroView=viewSelector('metro');
const forestView=viewSelector('forest');
const pavilionView=viewSelector('pavilion');
const ridgeView=viewSelector('ridge');
const boardwalkView=viewSelector('boardwalk');
const trailheadView=viewSelector('trailhead');
const gardenView=viewSelector('garden');
const southView=viewSelector('south');
const secondView=viewSelector('second');
const northEnd=crossings[2];
const distanceToNorth=p=>Math.hypot(p.x-northEnd.x,p.z-northEnd.z);
const northStation=route.reduce((a,b)=>distanceToNorth(a)<distanceToNorth(b)?a:b).s;
const terminalView=viewSelector('tianhe');
const officesView=viewSelector('east');
const lakesView=viewSelector('lakes');
const financeView=viewSelector('finance');
const plazaView=viewSelector('plaza');
const parkView=viewSelector('park');
const groceryView=viewSelector('grocery');
const junctionView=viewSelector('junction');
const eastView=viewSelector('eastbank');
const squareView=viewSelector('square');
const snacksView=viewSelector('snacks');
const landingView=viewSelector('landing');
const quayView=viewSelector('quay');
const bundView=viewSelector('bund');
const oldView=viewSelector('hankou');
const streetView=viewSelector('promenade');
const hallView=viewSelector('hall');
const alleyView=viewSelector('alley');
const marketView=viewSelector('market');
const riceView=viewSelector('rice');
const middleView=viewSelector('secondary');
const flatView=viewSelector('residence');
const primaryView=viewSelector('primary');
const mealView=viewSelector('breakfast');
const stopView=viewSelector('wusheng');
const hillView=viewSelector('hanyang'),towerView=viewSelector('crane'),riverView=viewSelector('jianghan');
const angles=[...document.querySelectorAll('#angles button')];
angles.forEach((b,i)=>b.onclick=()=>{
  if(sample)setPlaying(false);
  angle=i;
  angles.forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
  render();
});
angles.forEach((el,j)=>el.setAttribute('aria-pressed',angle===j));
async function createView(){
  const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const msaa=renderer.getContext().getContextAttributes().antialias;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;
  renderer.info.autoReset=false;
  const setup=performance.now();
  const advance=solarClock(T);
  let cursor=0;
  function advanceSun(time,dt,reduced){
    if(time==='Auto'&&mode>=6)return solarClock(T)(time,cursor,true);
    return advance(time,dt,reduced);
  }
  const city=createWuhan({T,studio,explorer,flightBeacon,lake,lighting,advanceSun,trackSun,shadowQuality,redraw:render});
  records=city.hall.records;
  const initMs=performance.now()-setup;
  const solar=new T.Vector3();
  const camera=new T.PerspectiveCamera(61,1,.04,500);
  const gardenCurve=new T.CatmullRomCurve3(gardenWalk.map(([x,z])=>new T.Vector3(x,0,z)));
  const trolley=city.scene.getObjectByName('Route 1');
  const bus=city.scene.getObjectByName('Route 64');
  const target=new T.Vector3(),pos=city.body.position;
  const targetRotation=new T.Euler(),targetRotationPoint=new T.Vector3();
  const court=city.court,join=$('#pickup button');
  join.onclick=()=>{
    if(!court.active()){
      const [x,z]=sheetPoint([669,349]);
      pos.set(x+9.62,.23,z-6.28);
      slider.value=0;
    }
    court.interact();
    setPlaying(court.active());
    render();
  };
  const port={scene:city.scene,runway:city.runway,hide:[city.body,city.beacon],frame:(cam,aim)=>city.frame(cam,aim,false)};
  let previous,flight,shot;
  return (seconds,dt)=>{
    const guishan=hillView(),crane=towerView(),river=riverView();
    const playingCourt=mode===13&&middleView()===10;
    $('#pickup').hidden=!playingCourt;
    if(!playingCourt&&court.active())court.reset();
    if(playingCourt){
      court.step(dt,false);
      if(court.action()==='结束比赛'&&playing)setPlaying(false);
      join.disabled=court.active()&&!court.action();
      join.textContent=court.active()?court.action()||'比赛中':'加入篮球赛';
      $('#pickup strong').textContent=court.hint()||'五球挑战 · 在绿色区域投篮';
      $('#pickup span').hidden=!court.aiming;
      $('#pickup i').style.left=court.progress()*100+'%';
    }
    if(mode!==44&&city.travel.mounted)city.travel.reset();
    const walk=mode===2||mode===4||court.active();
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(Math.floor(w*renderer.getPixelRatio())!==canvas.width||Math.floor(h*renderer.getPixelRatio())!==canvas.height){
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
    }
    cursor=seconds;
    const nextShot=mode===33?[0,1,3][terminalView()-4]:undefined;
    if(shot!==nextShot){
      flight?.dispose();
      shot=nextShot;
      flight=shot===undefined?null:createFlight({T,studio,airliner,explorer},shot!==3);
    }
    city.update(dt,walk,period,!dt);
    if(flight)city.beacon.visible=false;
    if(mode>=6)city.water.clock.value=seconds;
    if(!walk&&!(mode===6&&angle===5))city.frame(camera,target,false);
    bus.visible=mode===34&&secondView()!==3||mode===24||walk||mode===6||mode===7&&guishan!==4||mode===8&&river!==4;
    camera.layers.set(0);
    trolley.visible=mode===24||walk||mode===6;
    camera.near=.04;
    camera.far=500;
    camera.fov=mode>=10?63:mode===9?62:mode===8?[56,69,72,50,61][river]:mode===7?(guishan===3?33:52):mode===5&&crane===2?63:mode===6&&angle>=9?72:mode===6&&angle!==5?43:61;
    camera.updateProjectionMatrix();
    const show=mode===17?hallView():-1;
    const cinemaView=city.hall.cinema.preview(camera,({20:'ticket',22:'dusk',23:'night',29:'up',30:'down'})[show],seconds);
    if(mode===17&&[15,16].includes(show))records.frame(camera,show===15);
    else if(mode===17){
      if(!cinemaView){
        const [x,z]=sheetPoint([582,529]),y=city.elevation(x,z)+.12;
        const advance=Math.min(1,seconds/6);
        const [eye,aim]=[
          [[-5.71,3.32,10.74],[3.91,4.79,0]],
          [[-5.31,1.65,0],[1,2.19,0]],
          [[6.17,1.61,-5.29],[2.16,2.33,-2.13]],
          [[-.587,1.48,-2.92],[1.02,1.48,-1.53]],
          [[-.587,1.48,2.92],[1.02,1.48,1.53]],
          [[-1.45+advance*5.34,1.54,0],[6.1,2.16,-.38]],
          [[1.69,14.51,7.86],[4.14,8.86,0]],
          [[3.69,1.37,.34],[7.35,3.28,.38]],
          [[5.57,1.31,1.36],[5.64,1.12,-1.55]],
          [[2.31,1.48,2.91],[6.46,2.85,3.62]],
          [[8.41,4.19,.45],[10.86,3.91,.43]],
          [[7.84,6.22,1.19],[10.79,6.01,.97]],
          [[8.14,8.36,.54],[11.21,8.21,.72]],
          [[7.72,8.63,.26],[5.52,3.52,.4]],
          [hallTour(Math.min(seconds,26)),hallTour(Math.min(seconds,26)+.79)],
          null,null,
          [[8.77,6.12,.28],[10.79,6.05,.28]],
          [[8.32,6.16,2.77],[10.41,6.02,3.07]],
          [[8.83,6.19,-1.12],[5.21,6.06,-1.83]],
          null,[[8.37,8.33,2.02],[10.68,8.19,2.51]],
          null,null,
          [[7.54,1.44,.47],[10.87,1.31,.77]],
          [[8.77,1.31,-.83],[11,1.13,-1.24]],
          [[6.98,4,.41],[5.52,.06,.33]],
          [[-.47,14.9,7.38],[5.74,9.28,.37]],
          [[4.09,4.27,.39],[7.61,5.39,.44]],
          null,null,[[9.75,1.26,3.55],[6.46,.93,3.96]],
          [[4.8+18*advance,6.3+5*advance,10.4+14*Math.sin(seconds*Math.PI/12)],[6.4,4.63,3.9]]
        ][show];
        camera.position.set(x+eye[0],y+eye[1],z+eye[2]);
        if(show===14&&eye[0]>=9.31)camera.lookAt(x+11.1,y+8.29,z+.36);
        else if(show===14)camera.lookAt(x+aim[0],y+eye[1]-.113+.35*(aim[1]-eye[1]),z+aim[2]);
        else camera.lookAt(x+aim[0],y+aim[1],z+aim[2]);
      }
    }else if(mode===45||mode===46){
      const {lots,selected}=mode===45?hankouPaving:wuchangPaving;
      const lot=sheetLot??lots[selected()-1];
      if(mode===46&&lot&&closePaving.checked){
        const [eye,aim]=pavingCloseup(city,lot.id);
        camera.position.set(...eye);
        camera.lookAt(...aim);
      }else{
        // W12's survey wraps around the lake to the south. Centre this
        // view on the actual forest paths and two northern bridgeheads.
        const pts=lot?.id==='W12'?[[94,12],[121,41]]:(lot?[lot]:lots).flatMap(p=>p.outline);
        const bounds=i=>{
          const axis=pts.map(p=>p[i]),lo=Math.min(...axis),hi=Math.max(...axis);
          return [(lo+hi)/2,hi-lo];
        };
        const [x,width]=bounds(0),[z,depth]=bounds(1);
        const level=lot?city.elevation(lot.entry[0],lot.entry[1]):0;
        const height=Math.max((width+4)/(sheetLot?Math.min(544/294,camera.aspect):camera.aspect),depth+4)+(lot?.use==='ridge'?6:0);
        // Slice through the buildings so entrances stay visible under high roofs.
        if(lot&&lot.use!=='ridge'){
          camera.near=height-2.2;
          camera.updateProjectionMatrix();
        }
        camera.position.set(x,height+level,z+height*(lot ? .001 : .19));
        camera.lookAt(x,level,z);
      }
    }else if(mode===44){
      const i=rideView(),{travel,body}=city;
      travel.reset();
      if(i===13){
        const shift=8*Math.sin(seconds*.42);
        camera.position.set(34+shift,19,44-shift*.5);
        camera.lookAt(-9+shift,0,25-shift*.5);
      }else if(i===12){
        bus.visible=true;
        camera.position.set(-81,13.8,70.1);
        camera.lookAt(-91.8,1.5,60.2);
      }else if(i>=5){
        const cycle=i===11;
        const name=['爱丽舍','富康','3 系','307','麻木','桑塔纳','Bridge cyclist'][i-5];
        city.traffic(seconds+(cycle?0:(30-(i-4)*(circuit-52)/7)/4.1));
        const car=city.scene.getObjectByName(name);
        camera.position.set(cycle?-14:2.06,cycle?5.8:1.18,cycle?-4.41:-2.57).applyQuaternion(car.quaternion).add(car.position);
        camera.lookAt(car.position.x,car.position.y+.54,car.position.z);
      }else if(!i){
        pos.set(-73.5,.91,16.2);
        travel.interact();
        pos.set(-7.3,.12,-27.16);
        body.visible=true;
        body.rotation.y=.71;
        travel.pose(.23,false);
        camera.position.set(-5.2,1.25,-25.31);
        camera.lookAt(-7.3,.81,-27.16);
      }else if(i===4){
        const {end:[x,z]}=docks[0];
        pos.set(x,sea+.79,z);
        travel.update(0);
        camera.position.set(x+8,sea+6,z+10);
        camera.lookAt(x-2,sea+1.3,z+3.5);
      }else{
        const [a,b]=i===1?[ports[0].u,ports[0].v]:i===2?[-23.8,-7.52]:[-77.2,9.12];
        pos.set(a,i===1?sea+.79:city.elevation(a,b)+.12,b);
        travel.interact();
        let duration=[0,7,4,14][i]+seconds%[1,6,8,5][i];
        for(;duration>0;duration-=.1)travel.update(Math.min(.1,duration));
        camera.rotation.set(-.035,0,0);
        travel.frame(camera);
      }
    }else if(mode===43){
      camera.position.set(-13+seconds*.18,20.5,1);
      camera.lookAt(-18,5,-24);
    }else if(mode===42){
      const i=metroView(),k=i===4?0:i===5?2:1;
      const {x,z}=plan.metro[k],p=city.body.position;
      const [u,v]=[[-2.57,0],[0,2.12],[-2.18,1.23]][k];
      p.set(x+u,city.elevation(x,z),z+v);
      city.travel.subway.interact();
      if(i===2||i===3){
        const move=(u,v)=>city.travel.subway.move(x+u-p.x,z+v-p.z);
        for(const [u,v] of [[6.8,4.1],[6.8,-3.76],[-3.57,-3.76],[-3.57,4.2],[-6.8,4.2],[-6.8,-2]])move(u,v);
        city.travel.subway.update(4);
      }
      const [eye,aim]=[
        [[1,1.57,5.48],[0,.65,-1.3]],
        [[3,-2.51,5.28],[-.61,-1.99,-1.21]],
        [[-4.12,-6.51,2.18],[1.67,-6.76,-4]],
        [[-4.89,-6.53,-4.62],[1.64,-6.43,-4.34]]
      ][i]||[[.4,1.51,-4.4],[0,1.35,4]];
      camera.position.set(x+eye[0],-9+eye[1],z+eye[2]);
      camera.lookAt(x+aim[0],-9+aim[1],z+aim[2]);
    }else if(mode===41){
      const [eye,aim]=[
        [[89,19,22],[107,6,32]],
        [[106.1,8.15,32],[104,7.3,35.8]],
        [[82.5,23.6,34.9],[100.8,4.9,36.1]],
        [[121.6,7.32,43.9],[118.3,4.52,40.4]],
        [[117.44,5.76,36.97],[118.24,4.69,40.88]],
        [[95.25,1.5,34.8],[107,2.29,37.63]]
      ][forestView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===40){
      const {x,z,deck,views}=city.pavilion,i=pavilionView();
      if(i>=3){
        const {yaw,pitch,fov}=views[i-3];
        camera.position.set(x,deck+1.5,z);
        camera.rotation.set(-pitch,yaw,0,'YXZ');
        camera.fov=fov/Math.min(1,Math.max(.52,camera.aspect));
        camera.updateProjectionMatrix();
      }else{
        const [eye,aim]=[
          [[104.4,21.82,56.62],[x,deck+1.38,z]],
          [[94.8,18.64,48.1],[x,deck+2,z]],
          [[x+1,18.48,z-.15],[94.8,18.65,47.65]]
        ][i];
        camera.position.set(...eye);
        camera.lookAt(...aim);
      }
    }else if(mode===39){
      const [eye,aim]=[
        [[57.3,18.9,50.7],[48,5.4,66]],
        [[46.94,1.58,57.876],[42.04,3.21,61.376]],
        [[48.76,8,68.76],[52.6,9.02,68.76]],
        [[48.44,12.6,72],[28,10.7,67.65]],
        [[45.79,12.4,71.75],[26.24,11.16,67.56]]
      ][ridgeView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
      if(ridgeView()===4){
        camera.fov=23/Math.min(1,camera.aspect);
        camera.updateProjectionMatrix();
      }
    }else if(mode===38){
      const [eye,aim]=[
        [[62,14.45,58],[71,0,41]],
        [[62.01,1.48,43.61],[73,.8,42]],
        [[73.84,2.28,44.7],[73.96,.84,39.42]],
        [[69.4,.66,34.45],[71.02,-1.22,38.03]],
        [[70.26,1.68,28.1],[67.87,1.21,22.71]]
      ][boardwalkView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===37){
      const [eye,aim]=[
        [[45.48,2.41,56.58],[46.2,1.28,49.69]],
        [[46.39,1.56,51.42],[46.39,1.49,49.51]],
        [[45.26,1.49,50.96],[44.54,1.31,49.65]],
        [[41.2,1.61,51.4],[42,.86,54.08]],
        [[43.43,2.46,51.74],[47.91,1.1,55.04]]
      ][trailheadView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===36){
      const place=(u,v,h)=>{
        const [x,z]=sheetPoint([u,v]);
        return [x,city.elevation(x,z)+h,z];
      };
      if(gardenView()>=11){
        city.arrive();
        city.opening(camera,gardenView()===12?3.599:city.wideTime(camera.aspect));
      }else if(gardenView()>=5){
        const {world,floor,rise}=city.suite;
        const [eye,aim]=[
          [[0,1.37,-1.91],[0,1.02,.9]],
          [[1.017,1.37,1.227],[-1.55,.86,-.42]],
          [[.033,1.41,1.827],[.1,-4.51,12]],
          [[2.58,1.36,2.71],[2.61,3.27,-.85]],
          [[2.61,rise+1.58,-1.91],[-.28,rise+.63,.08]],
          [[1.39,rise+1.46,-1.91],[-3,rise-3.94,-11]]
        ][gardenView()-5];
        const [ex,ez]=world(eye[0],eye[2]),[ax,az]=world(aim[0],aim[2]);
        camera.position.set(ex,floor+eye[1],ez);
        camera.lookAt(ax,floor+aim[1],az);
      }else if(gardenView()===4){
        const t=Math.min(1,seconds/8);
        const eye=gardenCurve.getPointAt(t),aim=gardenCurve.getPointAt(Math.min(1,t+.18));
        if(t>.82)aim.z+=(t-.82)*12;
        camera.position.set(eye.x,city.elevation(eye.x,eye.z)+1.65,eye.z);
        camera.lookAt(aim.x,city.elevation(aim.x,aim.z)+1.54,aim.z);
      }else{
        const [eye,aim]=[
          [city.junction.site(-3.5,24,7.2),city.junction.site(-10.85,1,9.95)],
          [place(1115,615,1.71),place(1116,650,1.46)],
          [place(1129,657,1.89),place(1129,638,1.1)],
          [city.junction.site(-11.5,-7.18,1.62),city.junction.site(-11.5,0,2.14)]
        ][gardenView()];
        camera.position.set(...eye);
        camera.lookAt(...aim);
      }
    }else if(mode===35){
      const {trail,at}=city.south;
      const place=(u,v,h)=>{
        const [x,y,z]=at(u,v);
        return [x,y+h,z];
      };
      function ride(t,h){
        const f=Math.min(1,t)*(trail.length-1),i=Math.min(trail.length-2,Math.floor(f));
        const [a,b]=trail[i],[u,v]=trail[i+1],x=a+(u-a)*(f-i),z=b+(v-b)*(f-i);
        return [x,city.elevation(x,z)+h,z];
      }
      const t=Math.min(1,seconds/10);
      const [eye,aim]=[
        [place(1187,600,12.3),place(1224,525,1.49)],
        [place(1201,530,2.07),place(1240,537,1.41)],
        [place(1134,666,1.65),place(1160,614,1.23)],
        [ride(t,1.58),t<.87?ride(t+.13,1.32):place(1140-(t-.87)*121,659+(t-.87)*161,1.32)]
      ][southView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===34){
      const i=secondView(),{x,z,yaw:a,length}=northEnd;
      const site=(u,h,d)=>[x+u*Math.cos(a)-d*Math.sin(a),h,z-u*Math.sin(a)-d*Math.cos(a)];
      const ride=northStation-(i===3?length+8:length*.59)+seconds*4.1;
      city.traffic((ride-35)/4.1);
      if(i===3){
        const p=busPose(ride);
        camera.rotation.set(p.pitch+.066,p.yaw,0,'YXZ');
        camera.position.set(p.x,p.y+.13,p.z);
        camera.position.add(target.set(0,2.12,-2.18).applyEuler(targetRotation.set(p.pitch,p.yaw,0,'YXZ')));
      }else{
        const bank=city.bund.site(22,7.19);
        const [eye,aim,fov]=[
          [[bank.x,bank.y+1.62,bank.z],site(0,4.37,23),46],
          [site(36,17,-4),site(0,3.4,length*.5),42],
          [site(2.68,2.73,1.7),site(1,6,18),67]
        ][i];
        camera.fov=2*Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,1.56/camera.aspect))*180/Math.PI;
        camera.updateProjectionMatrix();
        camera.position.set(...eye);
        camera.lookAt(...aim);
      }
    }else if(mode===33){
      if(flight)flight.show(camera,shot,(.5+seconds/5)%1,dt,port);
      else{
        city.beacon.visible=true;
        const [eye,aim]=[
          [[3.64,9.92,2.77],[1,.2,2.37]],
          [[.08,-4.73,1.71],[1.25,.1,1.98]],
          [[-10.4,6.5,3.64],[-1.56,5.12,1.76]],
          [[26.9,26,17],[6,2,1.6]]
        ][terminalView()];
        function site([u,v,h]){
          const [x,z]=city.terminal.world(u,v);
          return [x,h,z];
        }
        camera.position.set(...site(eye));
        camera.lookAt(...site(aim));
      }
    }else if(mode===32){
      const [eye,aim]=[
        [[21.82,15.72,-30.45],[42.78,15.134,-60.26]],
        [[39.533,1.94,-50.857],[43.79,2.25,-55.474]],
        [[36.94,1.898,-53.28],[33.78,1.324,-56.91]],
        [[55.23,11.471,-44.28],[41.37,2.309,-54.27]]
      ][officesView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===31){
      const [eye,aim]=[
        [[7.4,19.9,-41.44],[7.4,0,-55.8]],
        [[11.82,1.728,-56.498],[7.52,1.481,-61.182]],
        [[4.27,1.846,-52.03],[-5.458,-.345,-55.182]],
        [[24.09,2.31,-51.136],[14.87,-.347,-56.973]],
        [[7.218,1.718,-45.829],[7.932,1.238,-56.636]]
      ][lakesView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===30){
      const {site}=city.finance;
      const [eye,aim]=[
        [site(-2.86,7.43,1.84),site(0,-3.14,3.36)],
        [site(-6.211,-2.996,1.618),site(2.61,-3.096,1.972)],
        [site(-.128,-3.766,1.65),site(0,-8.41,1.791)],
        [site(4.84,2.099,1.532),site(8.912,-2.177,1.591)],
        [site(-25.45,19.43,10.36),site(.23,-6.49,12.052)]
      ][financeView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===29){
      const {site}=city.plaza;
      city.plaza.animate(seconds);
      const [eye,aim]=[
        [site(7.41,.12,1.697),site(0,0,2.574)],
        [site(5.77,-.836,1.61),site(2.29,-2.431,2.018)],
        [site(5.93,1.37,1.62),site(2.29,2.431,2.016)],
        [site(-.38,.16,1.54),site(-6.81,0,2.121)],
        [site(-1.162,.034,5.32),site(12.48,-.42,2.13)],
        [site(29.62,-33.42,19.63),site(-5.51,0,22.364)]
      ][plazaView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===28){
      const {site}=city.park;
      city.park.animate(seconds);
      const pivot=city.park.fun.cars[0].getWorldPosition(new T.Vector3());
      const [eye,aim]=[
        [site(-10.12,1.32,1.62),site(-5.88,.33,1.915)],
        [site(-3.47,4.99,1.67),site(1.22,-.52,.96)],
        [site(5.26,.23,2.16),site(12.64,.03,2.68)],
        [site(4.9,1.12,1.69),site(4.9,10.93,1.435)],
        [site(7.22,13,18),site(7.24,0,2.6)],
        [[pivot.x,pivot.y-.46,pivot.z+.52],[pivot.x,pivot.y-1.19,pivot.z-.32]],
        [site(7.5,.001,16),site(7.5,0)]
      ][parkView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===27){
      const {site}=city.grocery;
      const [eye,aim]=[
        [site(-10.56,-2.02,1.88),site(-5,0,1.877)],
        [site(-4.39,.39,1.65),site(-1.48,-1.76,1.45)],
        [site(-.41,.25,1.6),site(2.66,-1.39,1.359)],
        [site(1.2,0,1.56),site(8,0,1.31)],
        [site(-4.36,-3.71,1.52),site(.67,-4.36,2.56)],
        [site(4.14,-2.76,5.65),site(-.72,.97,5.13)],
        [site(-9,9,2.1),site(-3,3,3.81)],
        [site(9,-9,2.1),site(3,-3,3.81)],
        [site(.2,1.17,5.47),site(.2,5.29,5.42)],
        [site(-9,-9,4.6),site(-3,-3,3.92)],
        [site(9,9,4.6),site(3,3,3.92)],
        [site(-7.42,2.62,1.22),site(-5.72,1.35,.42)],
        [site(7.64,-2.71,.84),site(5.78,-1.24,.04)],
        [site(1.96,1.97,1.19),site(1.04,2.5,.68)],
        [site(4.69,3.07,1.31),site(4.32,4.92,.92)],
        [site(-2.2,-2.7,5.36),site(4.75,.22,6.65)],
        [site(4.59,-2.65,5.56),site(3.25,5.14,5.17)],
        [site(2.98,-1.63,5.42),site(2.53,-.33,4.98)],
        [site(-.31,-1.47,5.415),site(0,-.33,4.94)],
        [site(-2.17,1.46,5.47),site(-4.37,.35,5.21)],
        [site(3.85,-3.03,6.82),site(.27,.86,3.95)]
      ][groceryView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===26){
      const {site}=city.junction;
      const [eye,aim]=[
        [site(-7.27,-4.77,1.759),site(-3.458,.393,1.832)],
        [site(-5.69,-1.242,1.684),site(-.59,0,1.329)],
        [site(-.299,.09,.497),site(-2.747,.14,1.731)],
        [site(-3.47,-2.772,1.6),site(-6.61,1.58,1.317)],
        [site(-2.91,1.962,1.634),site(-1.09,10.64,.48)]
      ][junctionView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===25){
      const {site,length}=city.eastBund;
      const at=(s,d,h)=>{
        const p=site(s,d);
        return [p.x,p.y+h,p.z];
      };
      const i=eastView(),s=1+(length-6)*Math.min(1,seconds/32),d=i===4?-.73:6.41;
      const [eye,aim]=[
        [at(30,3.8,5.53),at(13,5.4,5.88)],
        [[9,68,41],[53,-4,2]],
        [[-5,6,16],[-36,1,52]],
        [[64,5,-7],[85,.2,-27]],
        [at(s,d,1.59),at(s+4,d,1.421)],
        [at(s,d,1.59),at(s+4,d,1.421)]
      ][i];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===24){
      const {site}=city.square,i=squareView();
      city.traffic((squareStop-35)/4.1+seconds-4);
      const [eye,aim]=[
        [site(12.87,2.597,1.635),site(.12,9.454,4.79)],
        [site(7.93,3.721,1.651),site(6.47,10.791,2.58)],
        [site(6.71,-4.93,3.38),site(2.3,3.51,1.5)],
        [[-.555,2.932,43.728],[-3.164,6.17,53.72]].map(shifted),
        [site(1.41,-3.811,17.75),site(1.41,8.3)],
        [city.snacks.site(-13.76,4.22,1.83),city.snacks.site(-3.99,4.22,3.13)],
        [site(2.3,2.72,2.09),site(2.3,6.31,1.29)]
      ][i];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===23){
      const {site,pose,view}=city.snacks;
      const i=snacksView();
      if(i===1){
        pose(Math.min(1,seconds/.54));
        view(camera);
      }else{
        const [eye,aim]=[
          [site(-1.39,-3.09,1.51),site(2.71,-.32,1.951)],
          null,
          [site(5.19,-3.12,1.56),site(5.31,2.48,1.91)],
          [site(.63,6.67,1.62),site(.73,-1.42,2.34)],
          [site(2.55,4.55,15),site(2.55,0)]
        ][i];
        camera.position.set(...eye);
        camera.lookAt(...aim);
      }
    }else if(mode===22){
      const {site}=city.landing;
      const at=(a,d,h)=>{
        const {x,y,z}=site(a,d);
        return [x,y+h,z];
      };
      const [eye,aim]=[
        [[-13.37,4.1,12.56],[-4.38,1.64,28.11]].map(shifted),
        [at(9.25,.14,2.68),at(4.61,2.42,2.62)],
        [[-1.59,2.734,32.85],[-5.75,3.61,29.04]].map(shifted),
        [at(5.31,4.72,1.34),at(8.62,5.07,1.31)],
        [at(6.18,.26,1.58),[7.76,2.1,-7.95]]
      ][landingView()];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===21){
      const i=quayView();
      if(i===2||i===3)city.quay.view(camera,i===3);
      else{
        const [eye,aim]=[
          [[-2.68,4.13,6.89],[5.8,2.02,-6.25]],
          [[12.33,7.648,-2.163],[7.76,7.41,-7.95]],
          null,null,
          [[.28,.846,.782],[7.16,-3.17,-1.67]],
          [[9.02,-4.58,-1.62],shifted([-6.58,1.34,29.05])]
        ][i];
        camera.position.set(...eye);
        camera.lookAt(...aim);
      }
    }else if(mode===20){
      const {site,length}=city.bund;
      const eyeAt=(s,d,h)=>{
        const {x,y,z}=site(s,d);
        return [x,y+h,z];
      };
      const i=bundView(),s=1+(length-2)*Math.min(1,seconds/24),d=i===5?-.786:6.593;
      const [eye,aim]=[
        [[49,11.4,4],[31,-1.5,-15]],
        [eyeAt(45,-.618,1.62),eyeAt(34,-.477,2.051)],
        [eyeAt(35,6.55,1.51),eyeAt(23,4.89,1.436)],
        [eyeAt(36,2.03,1.65),eyeAt(26,6.65,5.18)],
        [eyeAt(17,1.11,1.617),[69,1.26,-24]],
        [eyeAt(s,d,1.536),eyeAt(Math.min(length,s+4),d,1.397)],
        [eyeAt(s,d,1.536),eyeAt(Math.min(length,s+4),d,1.397)],
        [eyeAt(4.6,6.79,1.21),eyeAt(13,7.72,3.71)]
      ][i];
      camera.position.set(...eye);
      camera.lookAt(...aim);
    }else if(mode===19&&oldView()===9){
      city.hankou.rest.view(camera);
    }else if(mode===19){
      const [x,z]=sheetPoint([960,320]);
      const [eye,aim]=[
        [[-5.372,1.67,9.346],[-1.91,2.423,4.33]],
        [[.098,1.72,8.891],[-4.463,2.898,3.383]],
        [[-1.86,1.625,.773],[3.424,1.43,-.812]],
        [[1.487,1.345,.43],[1.346,1.226,-1.84]],
        [[5.94,1.64,.019],[10.64,1.32,2.189]],
        [[8.564,17.74,16.127],[.98,1.227,0]],
        [[12.818,1.874,-.256],[4.129,3.667,3.37]],
        [[9.723,15.69,7.47],[2.985,2.977,3.681]],
        [[-1.624,1.783,7.763],[-4.677,1.584,11.313]]
      ][oldView()];
      camera.position.set(x+eye[0],eye[1],z+eye[2]);
      camera.lookAt(x+aim[0],aim[1],z+aim[2]);
    }else if(mode===18&&streetView()===17){
      const [x,z]=sheetPoint([830,367]);
      camera.position.set(x-.21,2.454,z-7.23);
      camera.lookAt(x+3.092,3.116,z-8.186);
    }else if(mode===18&&streetView()>=11){
      city.store.preview(camera,streetView()-11,seconds);
    }else if(mode===18&&streetView()>=6){
      city.diner.seat(camera,streetView()-6);
    }else if(mode===18){
      const [x,z]=sheetPoint([830,367]);
      const v=Math.min(8,-8+seconds*1.22);
      const h=1.54+3.07*Math.min(1,Math.max(0,(5.39-Math.abs(v))/3.45));
      const [eye,aim]=[
        [[-.286,1.69,-14.91],[.11,2.15,-6.012]],
        [[-1.715,1.649,-12.916],[3.252,2.218,-9.26]],
        [[-7.06,1.662,.034],[0,1.835,0]],
        [[0,h,v],[0,h-(v>1.3?.55:.147),v+2.65]],
        [[.129,1.646,10.98],[-1.623,1.663,4.66]],
        [[13.74,23.53,18.39],[0,0,0]]
      ][streetView()];
      camera.position.set(x+eye[0],eye[1],z+eye[2]);
      camera.lookAt(x+aim[0],aim[1],z+aim[2]);
    }else if(mode===16&&alleyView()===17){
      camera.position.set(-16,sea+5.9,36);
      camera.lookAt(-29,sea+2.4,24);
    }else if(mode===16){
      const [x,z]=sheetPoint([455,505]);
      const [eye,aim]=[
        [[.45,1.44,-2.39],[.56,2.61,3.42]],
        [[-.02,1.51,3.85],[3.093,2.28,-4.56]],
        [[.411,1.36,2.24],[.54,2.783,6.98]],
        [[1.382,1.561,4.058],[-1.932,1.334,4.415]],
        [[-4.05,1.17,7.143],[-6.6,.812,8.96]],
        [[.41,1.456,7.16],[-7.442,1.62,7.59]],
        [[2.598,1.532,8.772],[7.87,1.81,7.412]],
        [[16.152,1.66,11.217],[10.648,4.25,4.56]],
        [[12.873,1.514,3.446],[10.51,1.318,1.633]],
        [[-7.747,2.012,8.513],[-7.53,2.214,5.765]],
        [[8.182,1.942,7.475],[8.173,1.312,6.346]],
        [[-12.42,8.2,16.8],[1,1.5,16.8]],
        [[-9.11,1.91,16.74],[2,2.33,16.8]],
        [[-8.36,1.75,24.6],[-8.43,2,16.2]],
        [[-.15,1.86,29.48],[-1.04,1.52,25.82]],
        [[-1.82,.73,27.82],[-2.89,.46,26.87]],
        [[3.32,.81,18.07],[3.87,.53,19.87]]
      ][alleyView()];
      camera.position.set(x+eye[0],city.elevation(x+eye[0],z+eye[2])+eye[1],z+eye[2]);
      camera.lookAt(x+aim[0],city.elevation(x+aim[0],z+aim[2])+aim[1],z+aim[2]);
    }else if(mode===15){
      const [x,z]=sheetPoint([455,485]),view=marketView();
      if(view>=1&&view<=3)city.market.focus(camera,view);
      else{
        const [eye,aim]=[
          [[.391,1.05,4.849],[.94,2.155,-1.45]],null,null,null,
          [[-.81,1.45,-2.19],[-4.31,1.16,-6.21]],
          [[-2.81,1.56,-19.36],[-3.1,2.44,-12.31]],
          [[5.53,1.278,2.49],[5.58,1.913,-2.38]],
          [[4.456,1.552,-1.312],[3.26,1.337,-3.57]],
          [[5.073,1.685,-4.681],[8.33,1.34,-7.31]],
          [[-16+24*Math.sin(seconds*.37),14.3,32+7*Math.cos(seconds*.61)],[0,3.17,-1.4]]
        ][view];
        camera.position.set(x+eye[0],eye[1],z+eye[2]);
        camera.lookAt(x+aim[0],aim[1],z+aim[2]);
      }
    }else if(mode===14){
      const [x,z]=sheetPoint([669,392]),view=riceView();
      if(view===1||view===2)city.rice.seat(camera,view===2);
      else{
        const [eye,aim]=[
          [[-.69,1.62,-6.05],[0,1.99,0]],
          null,null,
          [[-.33,1.65,2.27],[-2.245,1.43,1.04]],
          [[4.23,1.43,5.81],[10.62,2.43,8.78]],
          [[15.75,5.64,-4.12],[10.5,6.14,8.68]],
          [[-.37,1.53,2.05],[2.53,1.34,3.09]],
          [[-5.02,1.76,-2.41],[-3.22,2.57,.25]],
          [[4.82,1.96,-2.12],[3.18,2.88,.12]],
          [[-4.68,2.72,-1.38],[-5.5,2.08,-.5]]
        ][view];
        camera.position.set(x+eye[0],eye[1],z+eye[2]);
        camera.lookAt(x+aim[0],aim[1],z+aim[2]);
      }
    }else if(mode===13){
      const [x,z]=sheetPoint([669,349]),view=middleView();
      const k=Math.max(1,1.25/camera.aspect);
      const [eye,aim]=[
        [[1.18,1.56,5.36*Math.min(k,1.22)],[.13,2.58,0]],
        [[3.82,4.34,6.19],[-3.62,4.86,-5.58]],
        [[-2.38,1.16,-3.47],[-4.53,.99,-1.92]],
        [[4.8,1.91,-8.29],[-1.5,1.56,-8.37]],
        [[4.83,1.56,-8.13],[10.1,1.14,-6.11]],
        [[12.81,2.97,-4.25],[7.18,1.24,-7.08]],
        [[0,1.59,-2.44],[0,1.62,6.3]],
        [[-5.92,1.55,-4.43],[-6.6,1.89,-7.61]],
        [[4.8,5.19,-8.29],[-1.5,4.84,-8.8]],
        [[4.8,8.47,-8.29],[-1.5,8.12,-8.8]],
        [[12.14,2.77,-3.65],[9.62,1.54,-7.02]],
        [[-6.42,6.76,-7.24],[-6.6,2.4,-7.55]],
        [[-4.54,1.98,-7.97],[-7.23,2.85,-11.42]],
        [[-7.76,3.09,-9.29],[-8.01,3.16,-11.34]],
        [[-7.76,6.37,-9.29],[-8.01,6.44,-11.34]]
      ][view];
      camera.position.set(x+eye[0],eye[1],z+eye[2]);
      camera.lookAt(x+aim[0],aim[1],z+aim[2]);
    }else if(mode===12){
      const {street:x,axis:z,apartmentY,roof,storey}=city.flatVisit.layout,view=flatView();
      for(const light of city.flatVisit.beacons)light.visible=true;
      if(view===4)city.flatVisit.closeup(camera);
      else{
        const [eye,aim]=[
          [[-6.2,2.1,-1.85],[0,2.71,0]],
          [[3.72,apartmentY+1.49,-.37],[6.85,apartmentY+1.39,.51]],
          [[7.96,apartmentY+1.55,-2.19],[3.61,apartmentY+1.34,-2.8]],
          [[5.41,apartmentY+1.59,.71],[8.36,apartmentY+1.39,2.18]],
          null,
          [[.85,1.48,.62],[.85,1.8,-3.49]],
          [[.48,apartmentY+1.45,0],[3.42,apartmentY+1.56,0]],
          [[6.31,roof+1.61,4.31],[3.92,roof-1.58,10]],
          [[8.4,apartmentY+1.52,.28],[14,apartmentY-.44,3.67]],
          [[6.34,apartmentY+1.53,.33],[4.52,apartmentY+.91,3.09]],
          [[.98,storey*2+1.52,.21],[-4.5,storey*2-.51,-.72]],
          [[10.14,apartmentY+1.58,-.13],[14.98,apartmentY-.27,3.11]],
          [[14.1,roof*.47,-9.3],[5,roof*.53,0]],
          [[5.7,apartmentY+1.54,-1.06],[9.1,apartmentY+1.37,-2.88]],
          [[6.8,roof+1.53,-2.6],[3.32,roof+.76,-4.52]]
        ][view];
        camera.position.set(x+eye[0],eye[1],z+eye[2]);
        camera.lookAt(x+aim[0],aim[1],z+aim[2]);
      }
    }else if(mode===11){
      const [x,z]=sheetPoint([167,472]),view=primaryView();
      const k=Math.max(1,1.31/camera.aspect);
      if(view===1)city.school.closeup(camera);
      else{
        const [eye,aim]=[
          [[-1,1.54,5.22*k],[-.76,1.39,0]],
          null,
          [[-.12,1.51,-2.04],[5.68,1.92,-5.62]],
          [[5.28,1.39,-5.53],[5.5,1.44,-11.55]],
          [[20.98,1.67,-3.91],[14.13,1.42,-8.44]]
        ][view];
        camera.position.set(x+eye[0],eye[1],z+eye[2]);
        camera.lookAt(x+aim[0],aim[1],z+aim[2]);
      }
    }else if(mode===10){
      const view=mealView(),t=seconds%6;
      const [x,z]=sheetPoint([167,651]);
      const pour=view===1?1:Math.min(1,(t+.75)/1.8);
      const mix=view===1?Math.min(1,t/mixSeconds):0;
      if(view===5)city.meal.previewSeat(seconds);
      else city.meal.pose(pour,mix);
      if(view===5)city.meal.frame(camera,'eating');
      else if(view<3)city.meal.frame(camera,['pour','mix','snacks'][view]);
      else if(view===3){
        camera.position.set(x,2.05,z-2.3);
        camera.lookAt(x,2.13,z-9);
      }else if(view===6){
        camera.position.set(x+.28,1.72,z-12.17);
        camera.lookAt(x-1.74,1.04,z-13.76);
      }else{
        camera.position.set(x,1.94,z-8.98);
        camera.lookAt(x,2.06,z-17);
      }
    }else if(mode===9){
      const [x,z]=sheetPoint([167,651]),k=Math.max(1,1/camera.aspect);
      const [eye,aim]=[
        [[.28,2.32,6],[0,2.26,-1.5]],
        [[.7,2,0],[0,1.88,-8]],
        [[-1.24,2.2,1.16],[2.95,2.41,0]],
        [[-.95,2.05,-.52],[-3.61,1.92,-2.38]],
        [[.16,1.82,3.66],[3.36,1.23,2.55]],
        [[1,12*k,-6],[0,.8,.85]]
      ][stopView()];
      camera.position.set(x+eye[0],eye[1],z+eye[2]);
      camera.lookAt(x+aim[0],aim[1],z+aim[2]);
    }else if(mode===8&&river!==4){
      const b=crossings[1],mid=b.length/2,k=Math.max(1,(river===3?1.65:1)/camera.aspect);
      const point=(u,y,d)=>new T.Vector3(b.x+u*Math.cos(b.yaw)-d*Math.sin(b.yaw),
        y,b.z-u*Math.sin(b.yaw)-d*Math.cos(b.yaw));
      city.traffic((circuit-59+seconds*4.1)/4.1);
      const [eye,aim]=[
        [[15*k,-1.35,mid+1.7],[0,-1.6,mid]],
        [[5.4,-1.85,mid*.5],[-1,.02,mid*.62]],
        [[2.68,2.55,-6],[-2,8.6,mid+6]],
        [[12*k,1+13*k,mid+6+4*k],[-2,1.3,mid+6]]
      ][river];
      camera.position.copy(point(...eye));
      camera.lookAt(point(...aim));
    }else if(mode===7||mode===8){
      const k=Math.max(1,1.1/camera.aspect);
      const distance=(mode===8?-31:-20)+seconds*4.1;
      city.traffic((distance+circuit-35)/4.1);
      if(mode===8||guishan===4){
        const p=busPose(distance);
        camera.rotation.set(p.pitch-.095,p.yaw,0,'YXZ');
        camera.position.set(p.x,p.y+.13,p.z).add(target.set(0,2.12,-2.18).applyEuler(targetRotation.set(p.pitch,p.yaw,0,'YXZ')));
      }else if(guishan===1){
        const a=station(-11,2.68),b=station(-3,1);
        camera.position.set(a.x,a.y+1.38,a.z);
        camera.lookAt(b.x,b.y+1.95,b.z);
      }else{
        const [x,z]=summits[0];
        if(!guishan){
          camera.position.set(x-25*k,11+22*k,z+32*k);
          camera.lookAt(x-2,10.7,z+4);
        }else if(guishan>=5){
          camera.position.set(x+(guishan===5?17:21)*k,guishan===5?12:6,z+(guishan===5?-21:42)*k);
          camera.lookAt(x,5,z+3);
        }else if(guishan===2){
          camera.position.set(x+23*k,12,z-22*k);
          camera.lookAt(x,13.8,z);
        }else{
          const p=station(63,2.68);
          camera.position.set(p.x,p.y+1.38,p.z);
          camera.lookAt(x,10,z+7);
        }
      }
    }else if(mode===6){
      city.traffic(seconds);
      const bridge=crossings[0],mid=bridge.length/2;
      const position=(u,y,d)=>new T.Vector3(bridge.x+u*Math.cos(bridge.yaw)-d*Math.sin(bridge.yaw),
        y,bridge.z-u*Math.sin(bridge.yaw)-d*Math.cos(bridge.yaw));
      const range=Math.max(1,1.4/camera.aspect);
      const [eye,aim]=[
        [[62*range,-3.6,mid-8],[0,.3,mid]],
        [[18*range,6,16],[0,.55,1]],
        [[18*range,6,bridge.length-16],[0,.55,bridge.length-1]],
        [[15*range,-5.55,mid],[0,-2,mid]],
        [[-35*range,19,mid+46*range],[0,0,mid+7]],
        [[2.71,4.12,mid+5.2],[1.2,3.18,mid-1]],
        [[-12*range,1.2,mid+9],[0,.15,mid]],
        [[1.71,.4,mid+11],[0,.15,mid+3]],
        [[-24,sea+1.65,mid+22],[0,.18,mid+7]],
        [[2.18,3.46,3.21],[4.32,3.62,1.38]],
        [[4.38,3.64,.89],[5.2,3.38,4.8]]
      ][angle];
      camera.position.copy(position(...eye));
      if(angle===5){
        city.spawn(city.bridge);
        city.body.rotation.y=bridge.yaw;
        city.body.visible=true;
        city.frame(camera,target.copy(pos).setY(pos.y+1),true);
      }
      camera.lookAt(position(...aim));
    }else if(mode===5){
      const [x,z]=summits[1];
      city.spawn('W01 黄鹤楼');
      if(crane===2){
        const yaw=city.tower.visit(camera.aspect);
        camera.rotation.set(-city.tower.pitch,yaw,0,'YXZ');
        city.frame(camera,target.copy(pos).setY(pos.y+.96),true);
      }else{
        const k=Math.max(1,1.1/camera.aspect);
        if(!crane)camera.position.set(x-9*k,14,z+12*k);
        else camera.position.set(x-3*k,7.5,z+8*k);
        camera.lookAt(x+.65,crane?9.6:12,z-.6);
      }
    }else if(walk){
      const at=mode===4?climb:sidewalk;
      const s=mode===4?seconds*2:Math.min(finish,start+seconds*3),p=at(s),next=at(s+.7);
      if(!dt||previous===undefined){
        pos.set(p.x,city.elevation(p.x,p.z)+.12,p.z);
        city.body.rotation.y=Math.atan2(next.x-p.x,next.z-p.z);
      }else{
        const n=Math.ceil((s-previous)/.05);
        for(let i=1;i<=n;i++){
          const q=at(previous+(s-previous)*i/n);
          city.move(q.x-pos.x,q.z-pos.z,0,dt/n,false);
        }
      }
      previous=s;
      const back=at(s-3.6);
      camera.position.set(back.x,Math.max(pos.y+2.25,city.elevation(back.x,back.z)+2.3),back.z);
      target.set(pos.x,pos.y+(mode===4?1.75:1.14),pos.z);
      if(mode===4&&s>climbLength-3){
        const t=Math.min(1,(s-climbLength+3)/3);
        camera.position.lerp(targetRotationPoint.set(pos.x+2.8,pos.y+3.1,pos.z+3.1),t);
        city.body.rotation.y=Math.atan2(next.x-p.x,next.z-p.z)*(1-t)-Math.PI*.76*t;
        target.y-=t*.75;
        city.scene.fog.near=130;
        city.scene.fog.far=260;
      }
      city.frame(camera,target,true);
      camera.lookAt(target);
    }else{
      previous=undefined;
      const {x,y,z,pitch,yaw}=busPose(serviceDistance(start+seconds*4.1));
      camera.rotation.set(pitch-.095,yaw,0,'YXZ');
      camera.position.set(x,y+.13,z);
      camera.position.add(target.set(0,2.12,-2.18).applyEuler(targetRotation.set(pitch,yaw,0,'YXZ')));
    }
    camera.updateMatrixWorld();
    const {width,height}=canvas,water=city.water;
    water.bufferHeight.value=height;
    solar.copy(water.solar.value).transformDirection(camera.matrixWorldInverse);
    if(solar.z<-.001){
      solar.applyMatrix4(camera.projectionMatrix);
      water.sunDisk.value.set((solar.x+1)*width/2,(solar.y+1)*height/2,Math.min(width,height)*.052);
    }else water.sunDisk.value.set(-10000,-10000,1);
    if(city.syncShadows(1,camera.position))renderer.shadowMap.needsUpdate=true;
    renderer.info.reset();
    if(court.active())court.frame(camera);
    city.lakes.detail(camera.position,seconds);
    city.plaza.detail(camera.position);
    city.grocery.detail(camera.position);
    city.snacks.detail(camera.position,seconds);
    city.eastBund.detail(camera.position,seconds);
    city.bund.detail(camera.position,seconds);
    city.hankou.detail(camera.position,seconds);
    city.promenade.detail(camera.position,seconds);
    city.hall.detail(camera.position);
    city.alley.detail(camera.position,seconds);
    city.meal.lights(seconds);
    city.market.detail(camera.position);
    city.rice.detail(camera.position,seconds);
    if(mode!==42)city.detail(camera,canvas.clientWidth<680);
    renderer.render(mode===42?city.travel.subway.scene:city.scene,camera);
    const {calls,triangles}=renderer.info.render,{geometries,textures}=renderer.info.memory;
    stats={calls,triangles,geometries,textures,initMs,width,height,msaa};
    if(!sample)report();
  };
}

function report(extra=''){
  const s=stats;
  if(!s)return;
  $('#metrics').textContent=s.width+' × '+s.height+' · '+(s.msaa?'MSAA':'无抗锯齿')+' · 1024 阴影 · '+s.calls+' 次绘制 · '+s.triangles+' 三角面 · '+s.geometries+' 几何体 · '+s.textures+' 纹理 · 建场 '+s.initMs.toFixed(0)+' ms '+extra;
}
function stopSample(){
  sample=null;
  $('#measure').disabled=false;
}
$('#measure').onclick=()=>{
  if(!view||sample)return;
  $('#measure').disabled=true;
  sample={frames:[],last:0};
  $('#metrics').textContent='测量中…';
  if(Number(slider.max)-Number(slider.value)<7){slider.value=0;render()}
  setPlaying(true);
};
let view;
function render(dt=0){
  const t=Number(slider.value);
  $('output').textContent=t.toFixed(1)+' / '+Number(slider.max).toFixed(1)+' s';
  if(mode&&mode!==3&&view)view(t,dt);
}
function setPlaying(value){
  if(!value&&hearing)stopFolk();
  if(!value&&records?.active){stopListening();$('#listen').hidden=false}
  if(!value&&sample)stopSample();
  playing=value;
  play.textContent=value?'暂停':'播放';
  last=performance.now();
}
function tick(now){
  if(playing){
    if(sample&&sample.last){
      sample.frames.push(now-sample.last);
      if(sample.frames.length===60){
        const frames=sample.frames.sort((a,b)=>a-b);
        stopSample();
        setPlaying(false);
        report('· 60 帧间隔中位数 '+frames[30].toFixed(1)+' ms · P95 '+frames[56].toFixed(1)+' ms');
        requestAnimationFrame(tick);
        return;
      }
    }
    if(sample)sample.last=now;
    const t=Number(slider.value);
    slider.value=t+Math.min(.1,Math.max(0,(now-last)/1000));
    if(Number(slider.value)>t){
      last=now;
      render(Number(slider.value)-t);
    }
    if(Number(slider.value)>=Number(slider.max)-.005)setPlaying(false);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
slider.oninput=()=>{setPlaying(false);render()};
play.onclick=()=>{
  if(Number(slider.value)>=Number(slider.max)-.005){slider.value=0;render()}
  setPlaying(!playing);
};
new ResizeObserver(()=>render()).observe(canvas);
tabs.forEach((tab,i)=>tab.onclick=async()=>{
  setPlaying(false);
  stopListening();
  mode=i;
  if(i===17&&hallView()===16)$('#listen').hidden=false;
  tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab));
  for(const el of ['footer','#layers','#ledger','#notes'])$(el).hidden=!!i;
  $('article').classList.toggle('map',i===0);
  svg.style.display=i?'none':'block';
  canvas.hidden=!i||i===3;
  $('#controls').hidden=canvas.hidden||i===5;
  $('#lotSheet').hidden=i!==46;
  $('#wuchangPaving').hidden=i!==46;
  $('#paving').hidden=i!==45;
  $('#rides').hidden=i!==44;
  $('#metro').hidden=i!==42;
  $('#forest').hidden=i!==41;
  $('#pavilion').hidden=i!==40;
  $('#ridge').hidden=i!==39;
  $('#boardwalk').hidden=i!==38;
  $('#trailhead').hidden=i!==37;
  $('#garden').hidden=i!==36;
  $('#south').hidden=i!==35;
  $('#second').hidden=i!==34;
  $('#tianhe').hidden=i!==33;
  $('#east').hidden=i!==32;
  $('#lakes').hidden=i!==31;
  $('#finance').hidden=i!==30;
  $('#plaza').hidden=i!==29;
  $('#park').hidden=i!==28;
  $('#grocery').hidden=i!==27;
  $('#junction').hidden=i!==26;
  $('#eastbank').hidden=i!==25;
  $('#square').hidden=i!==24;
  $('#snacks').hidden=i!==23;
  $('#landing').hidden=i!==22;
  $('#quay').hidden=i!==21;
  $('#bund').hidden=i!==20;
  $('#hankou').hidden=i!==19;
  $('#folk').hidden=i!==19||oldView()!==3;
  $('#promenade').hidden=i!==18;
  $('#hall').hidden=i!==17;
  $('#alley').hidden=i!==16;
  $('#market').hidden=i!==15;
  $('#rice').hidden=i!==14;
  $('#secondary').hidden=i!==13;
  $('#pickup').hidden=i!==13||middleView()!==10;
  $('#residence').hidden=i!==12;
  $('#primary').hidden=i!==11;
  $('#breakfast').hidden=i!==10;
  $('#wusheng').hidden=i!==9;
  $('#jianghan').hidden=i!==8;
  $('#hanyang').hidden=i!==7;
  $('#crane').hidden=i!==5;
  $('#angles').hidden=i!==6;
  $('#sunlight').hidden=$('#metrics').hidden=!i||i===3;
  $('#terrain').hidden=i!==3;
  if(i===3){
    showTerrain($('#terrain'));
    status.textContent='高程以江面为零点。选择剖线查看沿途地形，纵向放大。';
    return;
  }
  if(!i){
    status.textContent=selection.dataset.id??'选择地块查看入口。图中圆点为入口，北向上。';
    return;
  }
  slider.value=0;
  slider.max=(i===36&&gardenView()===4?8:i===35&&southView()===3?10:i===34&&secondView()===3?18:i===25&&eastView()>=4?32:i===20&&[5,6].includes(bundView())?24:i===18&&streetView()===3?13.12:i===18&&streetView()===16?5.66:i===17&&hallView()===32?12:i===17&&[29,30].includes(hallView())?5.6:i===17&&[22,23].includes(hallView())?31:i>=6?120:i===4?climbLength/2:i===1?circuit/4.1:(finish-start)/3).toFixed(2);
  status.textContent='正在载入武汉…';
  play.disabled=true;
  try{
    view=await (ready??=createView());
    if(mode!==i)return;
    if(i===46&&!sheetLot)sheetButton.disabled=false;
    render();
    play.disabled=false;
    status.textContent=i===46?'武昌地面 · 逐块查看街巷、湖岸与山径，勾选「近景」切换视角。':i===45?'汉口地面 · 逐块查看入口、人行道和铺装。':i===44?'D6 · 骑行、上层甲板、电车、64 路与武汉关泊位。':i===43?'D6 · 电脑城、中学和水塔周边的屋顶。':i===42?'D5 · 武胜路 ⇄ 江汉路 ⇄ 螃蟹岬。站台左门向西，右门向东。':i===41?'C36 · 东岭红叶林下行至栈道，向南经山脊回西岭。':i===40?'C35 · 从山顶岔路沿石径入亭。按 E 依次远望金融区和黄鹤楼，移动退出。':i===39?'C34 · 从驿站走上西岭石阶，循望江路牌上观景台，按 E 使用望远镜。':i===38?'C33 · 从南岸上栈道，靠近长椅按 E 坐下，移动起身。沿环湖路向北可回到螃蟹岬地铁口。':i===37?'C32 · 在饮水处按 E 喝水，站在地图左侧选环湖平缓线，右侧选磨山登山线。骑行留到 D1。':i===36?'W05 · 螃蟹岬住宅入口按 E 乘梯到十层，走到阳台右侧上天台。长椅旁按 E 看湖，返回电梯按 E 下楼。':i===35?'C30 · 从二桥匝道外沿进入桥头公园。选骑向东湖，沿红色骑行道前往环湖路。':i===34?'C29 · 黄昏从汉口江滩看双塔。选 64 路过桥，从二层前排向汉口出发。':i===33?'C28 · 从联络桥步行进大厅。播放可预览登机、起飞或降落。':i===32?'C27 · 从西北湖沿报刊亭走到红色雕塑，绕过树池接二桥北侧人行道。':i===31?'C26 · 西北湖双环步道。穿过旱喷广场，切到夜间看蓝紫色水幕。':i===30?'C25 · 从机场联络桥到建设银行，穿过柱廊，经过候车亭往西北湖。':i===29?'C24 · 从两座雕塑之间进武广，乘扶梯到二楼望向中山公园。':i===28?'C23 · 西门过拱桥，东侧游乐场，南门去电脑城。':i===27?'C21 · 家乐福。武胜路西门进，穿过生鲜和收银区，从东门去六渡桥夜市。':i===26?'C20 · 螃蟹岬。沿盲道到地铁口，往湖边接东湖步道。地下站厅留到 D5。':i===25?'A4.7 · 武昌江滩，中华路向二桥方向。上层和亲水步道可全程步行。':i===24?'C19 · 64 路和 1 路共站，播放第 4 秒和第 16 秒看两车停靠。沿双头路灯上蛇山，到黄鹤楼南门按 E 登楼。':i===23?'C18 · 靠近鲜肉汤包按 E 揭开蒸笼，移动或再按 E 盖上。铺后小巷通往东湖方向。':i===22?'C17 · 出站沿江往老街，转向另一边去阅马场。宽台阶可以下到亲水平台。':i===21?'C16 · 到售票窗按 E 买票，再按 E 收好。沿浮桥向东走到趸船，隔江望中华路。':i===20?'C15 · 沿江从二桥向江汉关走。石阶全段可上下，选上层或下层漫步自动走查。':i===19?'C14 · 从南京路的老银行转入吉庆街。选排档听曲，再点试听小曲。试玩时傍晚或夜间靠近乐手按 E。':i===18&&streetView()===17?'武汉普通招牌使用菜单字体，LED 点阵字保留原样。':i===18?'C13.3 · 新华书店进门右侧按 E 翻开航天画册，再按 E 翻页，移动放下。隔壁麦当劳按 E 坐下看套餐。':i===17?'民众乐园 · 选「直梯上行」或「直梯下行」看往返过程。试玩时在服务台或售票台左侧按 E 乘梯。':i===16?'C11 · 选「夜间」再点「夜市俯瞰」或「逛夜市」。从宵夜摊往南走，穿过两排彩棚可以绕回街坊支巷。':i===15?'C10 · 电脑城按 E 看装机和碟箱。网吧从南门旁独立进入，前排耳机处按 E 上机。':i===14?'C09 · 靠近红书包按 E 坐下，再按 E 看炒饭、起身。出门向东可绕水塔到江汉路。':i===13?'C08 · 环形楼梯围绕室内花园，通往语文、数学和物理教室。试玩时在球场按 E 加入，绿区投篮，移动离场。':i===12?'C07 · 一楼与四楼光柱可双向传送。书桌左侧按 E 开关阳台推拉门。楼梯通往天台。':i===11?'C06 · 南门左边按 E 看文具。进院右转，沿石板路进教室。东门通电脑城方向。':i===10?'C05 · 切换浇酱、拌面或小吃特写。试玩时到 H12 按 E 点单，等老板浇好酱再按 E 拌面。拌好或靠近红凳按 E 坐下吃面，移动起身。':i===9?'C04 · 地铁口朝西，候车亭靠北侧路口，停车区在雨棚南边。出站向北看红棚。':i===8?'C03 · 从汉口过汉水，沿汉阳西岸转向长江大桥。选 64 路过桥播放前 10 秒。':i===7?'C02 · 汉阳弯道与龟山。播放前 8 秒可看 64 路从江汉一桥驶向长江大桥。':i===6?'B3 · 轮渡机位离水面 1.65 单位。自动模式播放时沿用全城 120 秒昼夜循环。':i===5?'蛇山 · 黄鹤楼向西看长江大桥与龟山':i===4?'东湖栈道 → 折返山径 → 磨山主峰':i===1?'武胜路出发 · 64 路上层前排 · 沿内环一周':'武胜路 → 江汉一桥 → 汉阳 → 长江大桥 → 阅马场';
  }catch(error){
    ready=null;
    status.textContent='载入失败 · '+error.message;
  }
});
if(location.hash==='#wuchang-ground')tabs[46].click();
else if(location.hash==='#hankou-ground')tabs[45].click();
else if(location.hash==='#traffic'||location.hash==='#river-motion'){
  tabs[44].click();
  $('#rides').children[location.hash==='#traffic'?5:13].click();
}
else if(location.hash==='#rides')tabs[44].click();
else if(location.hash==='#roofs')tabs[43].click();
else if(location.hash==='#metro')tabs[42].click();
else if(location.hash==='#moshan-bay'){
  tabs[41].click();
  $('#forest').children[2].click();
}
else if(location.hash==='#forest')tabs[41].click();
else if(location.hash==='#pavilion')tabs[40].click();
else if(location.hash==='#ridge')tabs[39].click();
else if(location.hash==='#boardwalk')tabs[38].click();
else if(location.hash==='#trailhead')tabs[37].click();
else if(location.hash==='#garden')tabs[36].click();
else if(location.hash==='#south')tabs[35].click();
else if(location.hash==='#second')tabs[34].click();
else if(location.hash==='#tianhe')tabs[33].click();
else if(location.hash==='#east')tabs[32].click();
else if(location.hash==='#lakes')tabs[31].click();
else if(location.hash==='#finance')tabs[30].click();
else if(location.hash==='#plaza')tabs[29].click();
else if(location.hash==='#park')tabs[28].click();
else if(location.hash==='#grocery')tabs[27].click();
else if(location.hash==='#junction')tabs[26].click();
else if(location.hash==='#eastbank')tabs[25].click();
else if(location.hash==='#square')tabs[24].click();
else if(location.hash==='#snacks')tabs[23].click();
else if(location.hash==='#landing')tabs[22].click();
else if(location.hash==='#quay')tabs[21].click();
else if(location.hash==='#kite'){tabs[20].click();document.querySelectorAll('#bund button')[7].click();}
else if(location.hash==='#bund')tabs[20].click();
else if(location.hash==='#facade'){
  tabs[17].click();
  document.querySelectorAll('#hall button')[32].click();
}else if(location.hash==='#rest'){
  tabs[19].click();
  document.querySelectorAll('#hankou button')[8].click();
}else if(location.hash==='#bagong'){
  tabs[19].click();
  document.querySelectorAll('#hankou button')[6].click();
}else if(location.hash==='#hankou')tabs[19].click();
else if(location.hash==='#sign'){
  tabs[18].click();
  document.querySelectorAll('#promenade button')[17].click();
}else if(location.hash==='#xinhua'){
  tabs[18].click();
  document.querySelectorAll('#promenade button')[11].click();
}else if(location.hash==='#mcdonalds'){
  tabs[18].click();
  document.querySelectorAll('#promenade button')[6].click();
}else if(location.hash==='#promenade')tabs[18].click();
else if(location.hash==='#hall')tabs[17].click();
if(location.hash==='#alley')tabs[16].click();
if(location.hash==='#market')tabs[15].click();
if(location.hash==='#rice')tabs[14].click();
if(location.hash==='#secondary')tabs[13].click();
if(location.hash==='#residence')tabs[12].click();
if(location.hash==='#primary')tabs[11].click();
if(location.hash==='#noodles'){tabs[10].click();$('#breakfast').children[1].click()}
if(location.hash==='#breakfast')tabs[10].click();
if(location.hash==='#wusheng')tabs[9].click();
if(location.hash==='#jianghan')tabs[8].click();
if(location.hash==='#hanyang')tabs[7].click();
if(location.hash==='#tower')tabs[5].click();
if(location.hash==='#bridge')tabs[6].click();
