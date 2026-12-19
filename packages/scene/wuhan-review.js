// Local review only. No imports from the site or the shipped scene entry.
import {islands,parcels,crossings} from './src/wuhan/layout.js';
import {showTerrain,climb,climbLength} from './wuhan-survey.js';
import {route,circuit,busPose,summits} from './src/wuhan/ring.js';
import {streets,docks} from './src/wuhan/streets.js';
import {start,finish,sidewalk} from './wuhan-tracks.js';
import {createWuhan} from './src/wuhan/index.js';
import {lighting,solarClock,shadowQuality,trackSun} from './src/lighting.js';
import {studio,lake} from './src/studio.js';
import {explorer} from './src/explorer.js';
import {flightBeacon} from './src/ferry.js';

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
line(route.map(p=>[p.x,p.z]),3.4,'ring');
for(const {bank,x,z,end} of docks)line([bank,[x,z],end],1.4,'walk');
const selection=draw('polygon',{fill:'#ffc657',opacity:.72});
const buttons=[];
for(const {id,name,entry:[x,y],center,outline} of parcels){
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
    selection.dataset.id=id+' · '+name+'　入口  X '+x.toFixed(2)+'　Z '+y.toFixed(2);
    status.textContent=selection.dataset.id;
  };
}

let mode=0,playing=false,last=0,ready;
async function createView(){
  const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const city=createWuhan({T,studio,explorer,flightBeacon,lake,lighting,advanceSun:solarClock(T),trackSun,shadowQuality});
  const camera=new T.PerspectiveCamera(61,1,.04,500);
  const bus=city.scene.getObjectByName('Route 64');
  const target=new T.Vector3(),pos=city.body.position;
  const targetRotation=new T.Euler(),targetRotationPoint=new T.Vector3();
  let previous;
  return (seconds,dt)=>{
    const walk=mode===2||mode===4;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    if(Math.floor(w*renderer.getPixelRatio())!==canvas.width||Math.floor(h*renderer.getPixelRatio())!==canvas.height){
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
    }
    city.update(dt,walk,'Day',false);
    bus.visible=walk;
    if(mode===5){
      const [x,z]=summits[1];
      camera.position.set(x-3,city.elevation(x,z)+8.2,z);
      camera.lookAt(-50,5,49);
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
      const {x,y,z,pitch,yaw}=busPose(start+seconds*4.1);
      camera.rotation.set(pitch-.095,yaw,0,'YXZ');
      camera.position.set(x,y+.13,z);
      camera.position.add(target.set(0,2.12,-2.18).applyEuler(targetRotation.set(pitch,yaw,0,'YXZ')));
    }
    renderer.render(city.scene,camera);
  };
}

let view;
function render(dt=0){
  const t=Number(slider.value);
  $('output').textContent=t.toFixed(1)+' / '+Number(slider.max).toFixed(1)+' s';
  if(mode&&mode!==3&&view)view(t,dt);
}
function setPlaying(value){
  playing=value;
  play.textContent=value?'暂停':'播放';
  last=performance.now();
}
function tick(now){
  if(playing){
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
  mode=i;
  tabs.forEach(b=>b.setAttribute('aria-pressed',b===tab));
  $('footer').hidden=!!i;
  svg.style.display=i?'none':'block';
  canvas.hidden=!i||i===3;
  $('#controls').hidden=canvas.hidden||i===5;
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
  slider.max=(i===4?climbLength/2:i===1?circuit/4.1:(finish-start)/3).toFixed(2);
  status.textContent='正在载入武汉…';
  play.disabled=true;
  try{
    view=await (ready??=createView());
    if(mode!==i)return;
    render();
    play.disabled=false;
    status.textContent=i===5?'蛇山 · 黄鹤楼向西看长江大桥与龟山':i===4?'东湖栈道 → 折返山径 → 磨山主峰':i===1?'武胜路出发 · 64 路上层前排 · 沿内环一周':'武胜路 → 江汉一桥 → 汉阳 → 长江大桥 → 阅马场';
  }catch(error){
    ready=null;
    status.textContent='载入失败 · '+error.message;
  }
});
