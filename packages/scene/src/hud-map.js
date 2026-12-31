import {upper,islets,axis,width,lip,centre,span} from './highlands.js';
import {trails} from './valley-trails.js';
import {woods,field,fallsRegion,cityRadius,southRadius} from './regions.js';
import {walks} from './promenades.js';
import {section} from './western.js';

// North is -Z. The map stays north-up, while the arrow follows the actual
// camera, including the local rotations inside streetcars and aircraft.
export function instruments(root,radar,{forest,airport,falls}){
  const compass=document.createElement('div');
  compass.className='compass';
  compass.innerHTML='<div class="scale"><div class="bearings"></div></div><b></b>';
  root.append(compass);
  const bearings=compass.querySelector('.bearings');
  bearings.setAttribute('aria-hidden','true');
  const points=['N','NE','E','SE','S','SW','W','NW'];
  for(let i=-2;i<11;i++){
    const mark=document.createElement('span');
    mark.textContent=points[(i+8)%8];
    bearings.append(mark);
  }
  function shape(parent,tag,attributes){
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const key in attributes)el.setAttribute(key,attributes[key]);
    parent.append(el);
    return el;
  }
  const map=shape(radar,'svg',{'aria-hidden':true});
  const label=document.createElement('span');
  label.textContent='Map';
  radar.append(label);
  const toronto=shape(map,'g',{});
  const land=shape(toronto,'g',{fill:'#b0b866',stroke:'#566543','stroke-width':.35});
  const roads=shape(toronto,'g',{fill:'none',stroke:'#fff8da','stroke-width':.48,opacity:.8});
  function island(x,z,w,h=w,rx=4){
    shape(land,'rect',{x:x-w/2,y:z-h/2,width:w,height:h,rx});
  }
  const line=(coords,width=.48)=>shape(roads,'polyline',{points:coords.join(' '),'stroke-width':width});
  for(const sign of [-1,1]){
    const x=sign*(2+cityRadius);
    island(x,-2-cityRadius,2*cityRadius,2*cityRadius,6);
    island(x,2+southRadius,2*cityRadius,2*southRadius,6);
    line([[-8,sign*8],[8,-sign*8]],1.3);
  }
  for(const path of Object.values(walks))line(path);
  shape(roads,'rect',{x:-35,y:-35,width:70,height:70,rx:14,'stroke-width':1.3});
  island(0,53,16,16,4);
  line([[0,38],[0,45]],.5);
  line(airport.ramp.map(({x,z})=>[x,z]),1.4);
  for(const sign of [-1,1])line([field.point(-62,-40.63+sign*4),field.point(-46,-40.63-sign*4)],1.4);
  island(field.dx-54,field.dz-42,24,24,5);
  island(fallsRegion.dx-237,fallsRegion.dz,208,262,35);
  island(fallsRegion.dx-291,fallsRegion.dz+260,312,434,65);
  const crest=Array.from({length:51},(_,i)=>{
    const x=centre+span*(i/25-1);
    return fallsRegion.point(x,lip(x));
  });
  const bank=k=>Array.from({length:42},(_,i)=>{
    const z=32-i*4;
    return fallsRegion.point(axis(z)+k*width(z),z);
  });
  shape(land,'polygon',{points:[...bank(-1).reverse(),...crest,...bank(1)].join(' '),fill:'#79afb7'});
  const upstream=k=>Array.from({length:85},(_,i)=>{
    const z=32+5*i,[x,r]=upper(z);
    return fallsRegion.point(x+k*r,z);
  });
  shape(land,'polygon',{points:[...upstream(-1).reverse(),...crest,...upstream(1)].join(' '),fill:'#71acb2'});
  for(const [x,z,rx,ry] of islets)shape(land,'ellipse',{cx:fallsRegion.dx+x,cy:fallsRegion.dz+z,rx,ry,fill:'#97a968'});
  line(crest,2.5);
  for(const path of Object.values(trails))line(path.map(([x,,z])=>fallsRegion.point(x,z)),.9);
  const [hx,hz]=falls.destinations.Helipad;
  shape(map,'circle',{cx:hx,cy:hz,r:3.5,fill:'#294739',stroke:'#f5db8e','stroke-width':.47});
  shape(toronto,'path',{d:'M-1.3 -1.9V1.9M1.3 -1.9V1.9M-1.3 0H1.3',transform:'translate('+hx+' '+hz+')',stroke:'white','stroke-width':.85});
  const highway=[];
  for(let x=-35;x>=-416;x-=3)highway.push([x,section(x).z]);
  line(highway,2);
  line([highway.at(-1),falls.destinations['Falls telescope'].slice(0,2),fallsRegion.point(-161.9,-12.28)],.7);
  island(woods.dx,woods.dz-60,26,26,6);
  line(forest.loop.getSpacedPoints(50).map(p=>woods.point(p.x,p.z)));
  island(woods.dx+7,woods.dz-63,6,7,.5);
  line([woods.point(10,-63),woods.point(18,-63)],1.6);
  shape(land,'ellipse',{cx:woods.dx-2,cy:woods.dz-58,rx:4,ry:3.4,fill:'#75aeb7'});
  for(const [x,z] of [forest.peak,falls.destinations['Lumi summit'],falls.destinations['Lulu lookout'],airport.gate,[-16,10],[16,-16],[-16,-17],[21.75,15],[8.5,16],[0,53]]){
    shape(map,'path',{d:'M0 -1 1 0 0 1 -1 0Z',fill:'#8c4924',transform:'translate('+x+' '+z+')'});
  }
  const cursor=shape(map,'g',{});
  shape(cursor,'path',{d:'M0 0 -4 -7H4Z',fill:'#fff4ce',opacity:.3});
  shape(cursor,'path',{d:'M0 -2 -1.5 1.6 0 .92 1.5 1.6Z',fill:'#c33522',stroke:'#fff9e2','stroke-width':.46});
  let lastHeading,lastPosition,regional;
  function setMap(city){
    regional=city?shape(map,'g',{}):null;
    if(city)city.drawMap(regional,shape,city.places);
    map.replaceChildren(regional??toronto,cursor);
    lastPosition=null;
  }
  function updateMap(camera,point,visible){
    const e=camera.matrixWorld.elements;
    const heading=(Math.round(Math.atan2(-e[8],e[10])*180/Math.PI)+360)%360;
    if(lastHeading!==heading){
      bearings.style.transform='translateX('+(-heading/45*66)+'px)';
      compass.lastChild.textContent=String(heading).padStart(3,'0')+'°';
      lastHeading=heading;
    }
    if(radar.hidden===visible)radar.hidden=!visible;
    if(!visible)return;
    const x=+point.x.toFixed(1),z=+point.z.toFixed(1);
    const hiking=!regional&&Math.hypot(x-woods.dx,z-woods.dz+60)<21;
    const r=regional?40:hiking?20:32;
    const a=hiking?woods.dx:x,b=hiking?woods.dz-60:z;
    const position=[x,z,heading,r].join();
    if(position===lastPosition)return;
    lastPosition=position;
    map.setAttribute('viewBox',[a-r,b-r,r*2,r*2].join(' '));
    cursor.setAttribute('transform','translate('+x+' '+z+') rotate('+heading+') scale('+r/14+')');
  }
  return {updateMap,setMap};
}
