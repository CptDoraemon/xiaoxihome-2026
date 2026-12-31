import {islands,crossings,parcels} from './layout.js';
import {route} from './ring.js';
import {streets,docks} from './streets.js';
import {avenue} from './south-road.js';
import {trails} from './hanyang-ground.js';

// The survey and SVG share the same north-up x,z coordinates. Draw once per
// visit so the moving viewBox never needs to rebuild the street network.
export function drawMap(layer,shape,places){
  const pair=([x,z])=>x.toFixed(2)+','+z.toFixed(2);
  const loop=points=>'M'+points.map(pair).join(' ')+'Z';
  for(const {rim,holes} of islands){
    shape(layer,'path',{d:[rim,...holes].map(loop).join(''),'fill-rule':'evenodd',
      fill:'#b0b866',stroke:'#566543','stroke-width':.45});
  }
  for(const {outline} of parcels)shape(layer,'path',{d:loop(outline),fill:'#87663a',opacity:.19});

  const roads=shape(layer,'g',{fill:'none',stroke:'#fff8da','stroke-linejoin':'round','stroke-linecap':'round'});
  const line=(points,width,attrs={})=>shape(roads,'polyline',{
    points:points.map(pair).join(' '),'stroke-width':width,...attrs
  });
  for(const {kind,points} of streets)line(points,kind==='street'?1.1:.58);
  for(const path of trails)line(path,.58);
  for(const road of [route,avenue]){
    const samples=road.filter((_,i)=>i%4===0||i===road.length-1);
    line(samples.map(({x,z})=>[x,z]),1.65);
  }
  for(const {x,z,yaw,length} of crossings){
    const ends=[[x,z],[x-length*Math.sin(yaw),z-length*Math.cos(yaw)]];
    line(ends,2.9,{stroke:'#5d6946'});
    line(ends,1.65);
  }
  for(const {x,z,end,bank} of docks)line([bank,[x,z],end],1.4);
  for(const [x,z] of Object.values(places)){
    shape(layer,'circle',{cx:x,cy:z,r:.94,fill:'#913f24',stroke:'#fff1c9','stroke-width':.3});
  }
}
