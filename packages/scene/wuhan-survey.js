import {across,crossings,contains,islands,parcels} from './src/wuhan/layout.js';
import {elevation,sea,lakeLevels,ridges,route,summits,hikes} from './src/wuhan/ring.js';
import {docks,surface} from './src/wuhan/streets.js';

const {sin,cos,hypot}=Math;
const foot=id=>parcels.find(p=>p.id===id).entry.slice(0,2);
function track(points){
  const stops=[0];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i];
    stops.push(stops[i-1]+hypot(x-u,z-v));
  }
  function at(s){
    let i=1;
    while(i<points.length-1&&stops[i]<s)i++;
    const t=(s-stops[i-1])/(stops[i]-stops[i-1]);
    const [x,z]=points[i-1],[u,v]=points[i];
    return {x:x+t*(u-x),z:z+t*(v-z)};
  }
  return {at,length:stops.at(-1)};
}
export const {at:climb,length:climbLength}=track(hikes[2].slice().reverse());
const span=({x,z,yaw,length})=>[[x,z],[x-sin(yaw)*length,z-cos(yaw)*length]];
const lines=[
  ['汉口 · 汉阳 · 黄鹤楼',[foot('H16'),...span(crossings[1]),summits[0],...span(crossings[0]),summits[1]]],
  ['武汉关 · 中华路 · 东湖 · 磨山',[foot('H19'),docks[0].bank,[docks[0].x,docks[0].z],docks[0].end,docks[1].end,[docks[1].x,docks[1].z],docks[1].bank,foot('W05'),across([44,32]),ridges[1]]],
  ['西北湖 · 二桥 · 武昌',[[18,-56],foot('H03'),...span(crossings[2]),foot('W07'),foot('W06')]]
];
const decks=[...crossings,...docks,...docks.map(d=>d.access)];
function sample(x,z){
  for(const {x:u,z:v,width,length,yaw} of decks){
    const d=(u-x)*sin(yaw)+(v-z)*cos(yaw);
    if(d>=0&&d<=length&&Math.abs((x-u)*cos(yaw)-(z-v)*sin(yaw))<width/2)return surface(x,z)+.12-sea;
  }
  for(const [i,{rim,holes}] of islands.entries()){
    if(!contains(rim,x,z))continue;
    if(holes.some(loop=>contains(loop,x,z)))return -lakeLevels[i===0?0:1];
    return elevation(x,z)+.12-sea;
  }
  return 0;
}
const palette=['#e5dabb','#c5d59a','#99c38a','#65aa88','#408b76','#31736c','#305964','#273d59','#1c2c48'];
const color=h=>h<=0?'#88c9e2':palette[Math.max(0,Math.min(palette.length-1,Math.floor((h-4)/2)))];
export function showTerrain(host){
  if(host.childElementCount)return;
  const map=document.createElement('canvas'),graph=document.createElement('canvas');
  const nav=document.createElement('nav');
  host.append(nav,map,graph);
  map.width=1060;map.height=790;graph.width=1000;graph.height=220;
  const ctx=map.getContext('2d'),g=graph.getContext('2d');
  const base=document.createElement('canvas');
  base.width=636;base.height=474;
  const paint=base.getContext('2d');
  for(let j=0;j<474;j++)for(let i=0;i<636;i++){
    const h=sample(i/3-100,j/3-79);
    paint.fillStyle=color(h);
    paint.fillRect(i,j,1,1);
  }
  function stroke(points,ink,width){
    ctx.beginPath();
    for(const [x,z] of points)ctx.lineTo(x*5+500,z*5+395);
    ctx.strokeStyle=ink;ctx.lineWidth=width;ctx.stroke();
  }
  function select(index){
    [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
    const points=lines[index][1],{at,length}=track(points);
    ctx.drawImage(base,0,0,map.width,map.height);
    stroke(route.map(p=>[p.x,p.z]),'#ffffffbb',5);
    for(const path of hikes)stroke(path,'#ffe0a0',2);
    stroke(points,'#fff',7);stroke(points,'#b73722',4);
    ctx.font='bold 19px system-ui';
    for(const [name,[x,z]] of [['龟山',summits[0]],['黄鹤楼',summits[1]],['磨山',ridges[1]],['东湖',across([42,30])],['西北湖',[18,-56]]]){
      ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.fillStyle='#173642';
      const text=name+' +'+Math.abs(sample(x,z)).toFixed(0);
      ctx.strokeText(text,x*5+470,z*5+386);ctx.fillText(text,x*5+470,z*5+386);
    }
    for(const [i,c] of palette.entries()){
      ctx.fillStyle=c;ctx.fillRect(15+i*53,741,53,34);
      ctx.fillStyle=i<4?'#13343d':'#fff';ctx.fillText('+'+(4+i*2),19+i*53,766);
    }
    g.fillStyle='#f6f5ee';g.fillRect(0,0,1000,220);
    g.font='18px system-ui';
    for(let i=0;i<=24;i+=6){
      g.fillStyle='#cbd7ce';g.fillRect(50,181-i*7,930,1);
      g.fillStyle='#173642';g.fillText('+'+i,5,188-i*7);
    }
    for(let i=0;i<930;i++){
      const {x,z}=at(i/929*length),h=sample(x,z);
      g.fillStyle=color(h);g.fillRect(50+i,184,1,-Math.abs(h)*7-3);
    }
    g.fillStyle='#173642';g.fillText('0',50,208);g.fillText(length.toFixed(1)+' 单位',866,208);
  }
  lines.forEach(([title],i)=>{
    const b=document.createElement('button');
    b.textContent=title;b.onclick=()=>select(i);nav.append(b);
  });
  select(0);
}
