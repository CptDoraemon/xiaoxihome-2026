import {rainbowBridge} from './qingchuan.js';
import {eastForest} from './east-forest.js';
import {secondBridge} from './second-bridge.js';
import {tianhe,airportBridge} from './tianhe.js';
import {crossings} from './layout.js';

import {deckHeight,elevation,summits,sea,roadDistance} from './ring.js';
import {buildStreets} from './streets.js';
import {bridgeWalk} from './bridge-walk.js';
import {passengerTrain} from './passenger-train.js';
import {cyclist} from './cyclist.js';
import {yangtze} from './yangtze.js';
import {jianghan} from './jianghan.js';
import {hanyang} from './hanyang.js';
import {yellowCrane} from './yellow-crane.js';
import {arterial} from './arterial.js';

export function buildStudy(T,kit){
  const {scene,box,cyl,group,sign,rock}=kit;
  const solid=group(),flat=group(),walls=[],links=[],lanterns=[];
  scene.userData.lanterns=lanterns;
  eastForest(kit,walls);
  const lightTower=hanyang(kit,walls);
  yellowCrane(T,kit,walls);
  {
    const [x,z]=summits[1];
    for(let j=0;j<26;j++){
      const a=j*2.4,r=4+j%5*.72,u=x+r*Math.sin(a),v=z+r*Math.cos(a);
      if(u<x-3||v>z+5||v>z+2&&u<x+2)continue;
      const y=elevation(u,v);
      if(y>5&&u<x+3.7&&v>z-4.6&&roadDistance(u,v)>4.5)rock(j%2?0x418358:0x68a249,u,y+.42,v,1.22,1.12,1.22,solid);
    }
  }
  const drive=arterial(kit,flat);
  cyclist(kit);
  let bridgeFrame;
  buildStreets(kit,flat,solid,walls,links);
  for(const b of crossings){
    const {x,z,length:l,yaw,width:w}=b;
    links.push(b);
    const main=b===crossings[0],airport=b===crossings[3],h=deckHeight[crossings.indexOf(b)];
    const deck=group(x,h,z);deck.rotation.y=yaw;
    if(b===crossings[4]){
      rainbowBridge(kit,deck,l,w);
      continue;
    }
    if(b===crossings[1]){
      jianghan(kit,deck,l,w);
      continue;
    }
    if(airport){
      airportBridge(kit,deck,l,w,sea);
      continue;
    }
    if(main){
      yangtze(kit,deck,l,w);
      bridgeFrame=bridgeWalk(kit,deck,l,w);
      passengerTrain(kit,deck,l);
      continue;
    }
    secondBridge(kit,deck,l,w);
  }
  const {gate,runway,terminal}=tianhe(kit);
  return {gate,runway,terminal,flat,walls,links,drive,bridgeFrame,lightTower};
}
