// A4.1 is frozen. Subsequent surveys must use a separate version and file.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {surveyParcels as currentParcels,contains,surveyIslands as islands,surveyCrossings as crossings,point,bankShift} from './src/wuhan/layout.js';
import {surveyStreets,metro,docks as currentDocks,shelters as currentShelters,surface} from './src/wuhan/streets.js';
import {buildRing,halfDeck,halfRoad,sea,lakeLevels,ridges} from './src/wuhan/ring.js';
import {gaits,footMotion} from './src/locomotion.js';

// Keep the historical A4.7 land use for the frozen survey.
const shelters=currentShelters.map(s=>s.name==='公寓'?{...s,name:'街坊住宅'}:s);
const parcels=currentParcels.map(p=>p.id==='H13'?{...p,name:'街坊住宅'}:p.id==='W06'?{...p,name:'湖景住宅',use:'home'}:p);
const streets=surveyStreets();
const {route,circuit,summits,elevation}=buildRing(crossings,0);

const docks=currentDocks.map(d=>{
  const [x,z]=d.bank,top=elevation(x,z);
  return {...d,top,grade:top-elevation(x+Math.sin(d.yaw),z+Math.cos(d.yaw))};
});
const cell=.25,pad=cell/Math.sqrt(2);
const round=v=>Number(v.toFixed(3));
const level=([x,z])=>round(surface(x,z,elevation)+.12-sea);
const end=({x,z,length,yaw})=>[x-length*Math.sin(yaw),z-length*Math.cos(yaw)];
function bounds(points){
  const [xz,zz]=[0,1].map(i=>points.map(p=>p[i]));
  const min=[Math.min(...xz),Math.min(...zz)],max=[Math.max(...xz),Math.max(...zz)];
  return {min,max,size:max.map((v,i)=>v-min[i])};
}
function seconds(length){
  const motion=footMotion();
  let frames=0;
  while(length>0){length-=motion.step(1/60,gaits.Run.speed,0)[0];frames++}
  return round(frames/60);
}
const exclusions=[];
function protect(points,radius,closed=false){
  for(let i=closed?0:1;i<points.length;i++){
    const [x,z]=points.at(i-1),[u,v]=points[i],dx=u-x,dz=v-z;
    const r=radius+pad;
    exclusions.push({x,z,dx,dz,len:dx*dx+dz*dz,r2:r*r,
      left:Math.min(x,u)-r,right:Math.max(x,u)+r,top:Math.min(z,v)-r,bottom:Math.max(z,v)+r});
  }
}
for(const {rim,holes} of islands)for(const loop of [rim,...holes])protect(loop,.16,true);
for(const {outline,entry} of parcels){
  protect(outline,0,true);
  protect([entry,entry],1);
}
protect(route.map(({x,z})=>[x,z]),halfDeck);
for(const {kind,points,width} of streets)protect(points,width/2+(kind==='street' ? .775 : 0));
for(const b of [...crossings,...docks,...docks.map(d=>d.access)])protect([[b.x,b.z],end(b)],b.width/2);
for(const {at:[x,z]} of shelters)protect([[x-1.7,z+.48],[x+1.7,z+.48]],.65);
for(const p of [[640,343],[801,913],[917,888]]){
  const [x,z]=point(p);
  protect([[x-1,z],[x+1,z]],.5);
}
const holes=islands.flatMap(i=>i.holes);
function survey({id,name,use,entry,center,outline}){
  const {min,max}=bounds(outline);
  const nearby=exclusions.filter(e=>e.right>=min[0]&&e.left<=max[0]&&e.bottom>=min[1]&&e.top<=max[1]);
  // A full cell must fit inside one parcel, clear of public corridors and
  // water. Reserve the whole underground station box for foundations.
  function available(x,z){
    if(!contains(outline,x,z)||holes.some(loop=>contains(loop,x,z)))return false;
    if(parcels.some(p=>p.id!==id&&contains(p.outline,x,z)))return false;
    if(metro.some(m=>Math.abs(m.levels[0].x-x)<m.levels[0].width/2+cell/2&&Math.abs(m.levels[0].z-z)<m.levels[0].depth/2+cell/2))return false;
    for(const e of nearby){
      if(x<e.left||x>e.right||z<e.top||z>e.bottom)continue;
      const a=x-e.x,b=z-e.z,t=e.len?Math.max(0,Math.min(1,(a*e.dx+b*e.dz)/e.len)):0;
      if((a-t*e.dx)**2+(b-t*e.dz)**2<=e.r2)return false;
    }
    return true;
  }
  let path='',area=0;
  for(let z=Math.floor(min[1]/cell)*cell;z<max[1];z+=cell){
    let from;
    for(let x=Math.floor(min[0]/cell)*cell;x<=max[0]+cell;x+=cell){
      if(available(x+cell/2,z+cell/2))from??=x;
      else if(from!==undefined){
        path+='M'+from+' '+z+'h'+(x-from)+'v'+cell+'H'+from+'Z';
        area+=cell*(x-from);
        from=undefined;
      }
    }
  }
  return {id,name,use,entry,center,level:level(entry),outline,area,path};
}
const plan={
  version:'06C · B/5 · A4.7',cell,extent:bounds(islands.flatMap(i=>i.rim)),
  islands:islands.map(i=>({...i,...bounds(i.rim)})),
  river:0,lakeLevels,peaks:[...summits,...ridges].map(([x,z])=>[x,z,level([x,z])]),
  airport:{center:point([220,136]),yaw:2.18,width:5.2,length:36,gate:point([240,212])},
  bridges:crossings.map(b=>({...b,end:end(b),level:level([b.x,b.z]),seconds:seconds(b.length)})),
  ring:{width:2*halfDeck,road:2*halfRoad,sidewalk:halfDeck-halfRoad,circuit,
    axis:route.map(({x,z,y})=>[x,z,y+.12-sea])},
  streets,metro,docks,shelters,parcels:parcels.map(survey)
};
const file=new URL('./wuhan-a4-7.json',import.meta.url);
const data=JSON.stringify(plan,(_,v)=>typeof v==='number'?round(v):v)+'\n';
const base=JSON.parse(readFileSync(new URL('./wuhan-a4.json',import.meta.url),'utf8'));
const next=JSON.parse(readFileSync(new URL('./wuhan-a4-3.json',import.meta.url),'utf8'));
const merged=JSON.parse(readFileSync(new URL('./wuhan-a4-4.json',import.meta.url),'utf8'));
const pedestrian=JSON.parse(readFileSync(new URL('./wuhan-a4-5.json',import.meta.url),'utf8'));
const wide=JSON.parse(data);
const previousBanks=JSON.parse(readFileSync(new URL('./wuhan-a4-6.json',import.meta.url),'utf8'));
assert.ok(wide.bridges[2].length>previousBanks.bridges[2].length+12);
for(const parcel of pedestrian.parcels){
  const after=wide.parcels.find(p=>p.id===parcel.id);
  const offset=parcel.id.startsWith('W')?bankShift:[0,0];
  for(const k of ['entry','center','outline']){
    const move=p=>p.map((n,i)=>round(n+(offset[i]??0)));
    const target=k==='outline'?parcel[k].map(move):move(parcel[k]);
    assert.deepEqual(after[k],target,'A4.7 rigid placement '+parcel.id);
  }
}
for(const i of [0,2])assert.ok(wide.bridges[i].length>pedestrian.bridges[i].length);
for(const i of [1,3])assert.deepEqual(wide.bridges[i],pedestrian.bridges[i]);
const old=structuredClone(merged);
old.version=pedestrian.version;
[old.metro[1].x,old.metro[1].z]=point([806,394]).map(round);
for(const parcel of old.parcels){
  const updated=pedestrian.parcels.find(p=>p.id===parcel.id);
  if(parcel.id==='H11')Object.assign(parcel,{entry:[...parcel.entry.slice(0,2),round(-Math.PI/2)],area:updated.area,path:updated.path});
  assert.deepEqual(parcel,updated,'A4.5 changed '+parcel.id);
}
const crossing=point([830,367]).map(round),junction=point([830,414]).map(round);
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
for(const road of old.streets){
  for(const [anchor,node] of [[[780,367],crossing],[[789,414],junction]]){
    const i=road.points.findIndex(p=>same(p,point(anchor).map(round)));
    if(i>=0&&road.points[i+1]?.[0]>node[0])road.points.splice(i+1,0,node);
  }
}
old.streets.splice(old.streets.findIndex(r=>r.points.includes(junction))+1,0,{
  kind:'lane',width:1.65,points:[point([830,263]).map(round),crossing,junction,point([822,474]).map(round)]
});
assert.deepEqual(pedestrian,old,'Only the H11 pedestrian link and station entrance may change');
const allowed=structuredClone(next);
allowed.version=merged.version;
allowed.parcels=allowed.parcels.filter(p=>p.id!=='H18');
const expanded=merged.parcels.find(p=>p.id==='H14');
const original=allowed.parcels.find(p=>p.id==='H14');
assert.deepEqual(expanded.entry,original.entry);
assert.ok(expanded.area>original.area);
Object.assign(original,expanded);
const outside=roads=>roads.filter(r=>!r.points.some(([x,z])=>x>=-50.55&&x<=-18.5&&z>=5&&z<=17.2));
assert.deepEqual(outside(allowed.streets),outside(merged.streets));
allowed.streets=merged.streets;
assert.deepEqual(merged,allowed,'A4.4 only merges the Liuduqiao blocks and their lanes');
const parcel=id=>next.parcels.find(p=>p.id===id);
const prior=JSON.parse(readFileSync(new URL('./wuhan-a4-2.json',import.meta.url),'utf8'));
const previous=prior.parcels.find(p=>p.id==='H15');
const {outline,area,path,...fixed}=parcel('H15');
assert.ok(area>previous.area);
assert.deepEqual({...fixed,outline:previous.outline,area:previous.area,path:previous.path},previous);
Object.assign(previous,parcel('H15'));
prior.version=next.version;
assert.deepEqual(next,prior,'Only H15 may expand towards the river in A4.3');
Object.assign(base.parcels.find(p=>p.id==='H15'),parcel('H15'));
for(const id of ['H06','H11']) {
  const old=base.parcels.find(p=>p.id===id);
  assert.deepEqual(parcel(id).entry,old.entry);
  Object.assign(old,parcel(id));
}
const school=bounds(parcel('H06').outline),shops=bounds(parcel('H10').outline);
assert.equal(school.min[0],shops.min[0]);
assert.equal(school.max[0],shops.max[0]);
assert.equal(school.min[1],bounds(parcel('H11').outline).min[1]);
const [nx,nz]=point([780,263]).map(round);
const north=next.streets.find(s=>s.kind==='walk'&&s.points.at(-1)[0]===nx&&s.points.at(-1)[1]===nz);
assert.ok(north);
north.points.pop();
base.version=next.version;
assert.deepEqual(next,base,'Only H06, H11, H15 and the north pedestrian link may change');
if(process.argv.includes('--write-a4-7'))writeFileSync(file,data);
assert.ok(readFileSync(file,'utf8').trim()===data.trim(),'Wuhan A4.7 differs from the survey.');
console.log(plan.version,'frozen survey matched');
