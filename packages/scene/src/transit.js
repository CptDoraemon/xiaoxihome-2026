import {carHalfWidth,carHalfLength} from './driving.js';
import { stations } from './stations.js';
import { streetcar } from './streetcar.js';
import { steel, gold, cream, wood } from './palette.js';
import { cityLanding } from './ferry.js';

const {PI,cos,sin,abs,hypot}=Math;
const quarter=42+7*PI,lap=4*quarter,dwell=8,run=14;
const names=['City Hall','York University','CN Tower','Rogers Centre'];
const rise=z=>abs(z)<10?2.78*cos(z*PI/20)**2:0;
const ring=(x,z)=>hypot(Math.max(0,abs(x)-21),Math.max(0,abs(z)-21))-14;
const level=(x,z)=>abs(x)>32?rise(z):0;

// Separating axes of the streetcar and sedan footprints. Test both
// headings so the corners remain protected at the driveway and bends.
function overlap(tx,tz,angle,x,z,yaw){
  const dx=x-tx,dz=z-tz;
  if(dx*dx+dz*dz>49)return false;
  const c=abs(cos(angle-yaw)),s=abs(sin(angle-yaw));
  return abs(dx*cos(angle)-dz*sin(angle))<1.24+carHalfWidth*c+carHalfLength*s&&
    abs(dx*sin(angle)+dz*cos(angle))<4.18+carHalfLength*c+carHalfWidth*s&&
    abs(dx*cos(yaw)-dz*sin(yaw))<carHalfWidth+1.24*c+4.18*s&&
    abs(dx*sin(yaw)+dz*cos(yaw))<carHalfLength+4.18*c+1.24*s;
}

// Measure distance from City Hall. Local -Z follows the rails, +X faces
// the islands. Both the road cross sections and bogies use this sampler.
export function track(distance){
  const d=((distance+36)%lap+lap)%lap;
  const side=Math.floor(d/quarter),s=d-side*quarter;
  const a=-side*PI/2,b=Math.max(0,s-42)/14;
  const u=21-Math.min(42,s)-14*sin(b),v=21+14*cos(b);
  const x=u*cos(a)+v*sin(a),z=v*cos(a)-u*sin(a);
  return {x,z,y:level(x,z),yaw:PI/2+a-b};
}

function offset({x,z,yaw},right,back){
  return [x+cos(yaw)*right+sin(yaw)*back,z-sin(yaw)*right+cos(yaw)*back];
}

const airportStart=105,airportEnd=117;
export function airportMouth(){
  return Array.from({length:airportEnd-airportStart+1},(_,i)=>
    offset(track(quarter-36+(airportStart+i)*quarter/128),-1.96,0));
}

// Steps relative to the beginning of the west straight, including the bend.
const southTurn=-4,northTurn=20,mimicoEnd=27;
export function tunnelMouth(){
  function row(i){
    const p=track(quarter-36+i*quarter/128);
    return [...offset(p,-1.96,0),p.y];
  }
  return {
    road:Array.from({length:northTurn-southTurn+1},(_,i)=>row(northTurn-i)),
    walk:Array.from({length:mimicoEnd-northTurn+1},(_,i)=>row(northTurn+i))
  };
}

function causeway({T,scene,paths,box,cyl,reflection}){
  const asphalt=0x55566a,edge=0xc6ac94;
  // A swept mesh keeps the rail grooves flush across curves and crests.
  const positions=[],colors=[];
  const point=(p,r,h)=>{
    const [x,z]=offset(p,r,0);
    return [x,p.y+h,z];
  };
  function quad(left,right,end,start,color){
    const c=new T.Color(color);
    for(const v of [left,right,end,left,end,start]){
      positions.push(...v);colors.push(c.r,c.g,c.b);
    }
  }
  function strip(a,b,l,r,h,k,color){
    quad(point(a,l,h),point(a,r,k),point(b,r,k),point(b,l,h),color);
  }
  // Match the actual straight facets of the bend, not an ideal circular arc.
  // Clip each facet to the pier width and share its edge with the asphalt.
  function landing(a,b){
    const {x,width,z}=cityLanding;
    const [u,s]=offset(a,-1.96,0),[v,t]=offset(b,-1.96,0);
    const lo=Math.max(v,x-width/2),hi=Math.min(u,x+width/2);
    if(lo>=hi)return;
    const edgeZ=p=>s+(t-s)*(p-u)/(v-u);
    const l=edgeZ(lo),r=edgeZ(hi),h=-.19;
    quad([lo,0,l],[lo,0,z],[hi,0,z],[hi,0,r],wood);
    quad([lo,h,l],[hi,h,r],[hi,h,z],[lo,h,z],wood);
    if(lo===x-width/2)quad([lo,h,l],[lo,h,z],[lo,0,z],[lo,0,l],wood);
    if(hi===x+width/2)quad([hi,h,r],[hi,0,r],[hi,0,z],[hi,h,z],wood);
  }
  for(let j=0;j<4;j++)for(let i=0;i<128;i++){
    const d=j*quarter-36+i*quarter/128;
    const a=track(d),b=track(d+quarter/128);
    if(j===0)landing(a,b);
    strip(a,b,-1.96,1.96,0,0,asphalt);
    strip(a,b,-1.96,1.96,-.38,-.38,steel);
    for(const k of [-1,1]){
      const step=(j-1)*128+i;
      const open=k<0&&(step>=airportStart&&step<airportEnd||step>=southTurn&&step<mimicoEnd);
      if(!open)strip(a,b,k*1.96,k*1.96,0,-.38,edge);
      strip(a,b,k*.55,k*.75,.006,.006,0x252738);
      strip(a,b,k*.615,k*.708,.016,.016,0xd2e2ea);
      if(open)continue;
      strip(a,b,k*1.61,k*1.66,.009,.009,0xffe1a0);
      const [x,z]=offset(a,k*1.84,0);
      const junction=k>0?(abs(d-j*quarter)<5.5||z<-32&&abs(x+18.1)<5.4):
        z>32&&abs(x+24)<2;
      if(junction)continue;
      strip(a,b,k*1.75,k*1.96,.08,.08,i%4?cream:edge);
      strip(a,b,k*1.75,k*1.75,0,.08,edge);
      for(const y of [.31,.55])strip(a,b,k*1.84,k*1.84,y,y+.037,0xd4c6ae);
      if(i%5===0){
        const light=i%15===0;
        const h=light?.95:.62;
        box(steel,x,a.y+h/2,z,.083,h,.083).rotation.y=a.yaw;
        if(light){
          cyl(gold,x,a.y+.85,z,.077,.24,.077);
          cyl(steel,x,a.y+.997,z,.1,.052,.1);
          reflection(x,z);
        }
      }
    }
    if(i%12===0&&a.y===0){
      cyl(steel,a.x,-.71,a.z,.44,.8,.44);
      box(edge,a.x,-.42,a.z,3.44,.18,.54).rotation.y=a.yaw;
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const deck=new T.Mesh(geometry,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.63}));
  deck.name='TTC causeway';
  deck.receiveShadow=deck.castShadow=true;
  scene.add(deck);
  paths.push((x,z)=>abs(ring(x,z))<1.78?level(x,z):null);
  // A through bay takes the sedan directly to the ring. Keep the separate
  // walkway behind Vari Hall so the car never needs to cross the garden.
  box(asphalt,-20.47,-.136,-31.25,3.52,.31,3.95);
  for(const k of [-1,1])box(cream,-20.47+k*1.59,.027,-31,.064,.01,3.21);
  paths.push((x,z)=>abs(x+20.47)<1.75&&z<-29.31&&z>-33.44?0:null);
  for(const k of [-1,1])box(cream,-20.47+k*.24,.032,-31.1,.066,.014,.87).rotation.y=k*.58;
  box(asphalt,-16,-.149,-31.42,5.38,.31,3.41);
  paths.push((x,z)=>abs(x+16)<2.81&&z<-29.71&&z>-33.4?0:null);
  box(edge,-13.21,.063,-31.42,.12,.13,3.42);
}

export function transit(api){
  causeway(api);
  const stops=names.map((name,i)=>({...track(i*quarter),name}));
  stations(api,stops);
  const {v,doors,driver,seats}=streetcar(api);
  const {T}=api;
  const shadow=new T.Mesh(new T.PlaneGeometry(2.26,7.62),
    new T.MeshBasicMaterial({color:0x1b1b3b,transparent:true,opacity:.43,depthWrite:false}));
  shadow.rotation.x=-PI/2;
  shadow.position.y=.024;
  v.add(shadow);
  const operator=v.getObjectByName('TTC operator');
  const destinations={};
  for(const stop of stops){
    destinations['TTC · '+stop.name]=[...offset(stop,4.56,0),stop.yaw+PI/2];
  }
  let current,next,open=false,seat=null,door=0,phase=0;
  const ease=t=>t*t*(3-2*t);
  let delay=0,last=0,waiting=false;
  function update(time){
    if(time<last)delay=0;
    const t=time-delay,part=t/(dwell+run),i=Math.floor(part)%4;
    const elapsed=t%(dwell+run);
    const f=Math.max(0,(elapsed-dwell)/run);
    const d=quarter*(i+ease(f));
    const front=track(d+2.45),rear=track(d-2.45),mid=track(d);
    // Follow the chord between the two wheel sets. Keep the skirt above
    // the crown when the axles straddle a raised boat passage.
    const x=(front.x+rear.x)/2,z=(front.z+rear.z)/2;
    const car=api.car;
    waiting=overlap(x,z,mid.yaw,car.position.x,car.position.z,car.rotation.y);
    if(waiting)delay+=time-last;
    last=time;
    if(waiting)return;
    phase=elapsed;
    v.position.set(x,Math.max(mid.y-.1,(front.y+rear.y)/2),z);
    v.rotation.set(Math.atan2(front.y-rear.y,hypot(front.x-rear.x,front.z-rear.z)),mid.yaw,0,'YXZ');
    shadow.visible=!mid.y&&!front.y&&!rear.y;
    current=stops[i];
    next=stops[(i+1)%4];
    const fraction=ease(Math.max(0,Math.min(1,phase/.42,(dwell-phase)/.42)));
    open=fraction>.96;
    doors(fraction);
  }
  update(0);
  api.animate.push(update);
  function board(p){
    if(!open)return null;
    const side=(p.x-current.x)*cos(current.yaw)-(p.z-current.z)*sin(current.yaw);
    if(side<1.22)return null;
    let closest=2.2,entry;
    for(const z of [-2.45,2.45]){
      const [x,b]=offset(current,1.12,z);
      const distance=hypot(p.x-x,p.z-b);
      if(distance<=closest){closest=distance;entry=z}
    }
    if(entry===undefined||abs(p.y-.36)>.45)return null;
    return {label:'Board streetcar',run(){
      if(!open)return;
      door=entry;
      seat=seats.reduce((best,s)=>hypot(s[0]-1.12,s[2]-door)<hypot(best[0]-1.12,best[2]-door)?s:best);
    }};
  }
  function clear(){
    seat=null;
    if(operator)operator.visible=true;
  }
  return {
    v,stops,destinations,board,clear,
    drive(){door=-2.45;seat=driver;if(operator)operator.visible=false},
    get aboard(){return !!seat},
    get ready(){return open},
    get label(){return waiting?'Waiting for car to clear':open?current.name+' · E to exit':'Next stop · '+next.name},
    wait(p){
      for(let i=0;i<4;i++){
        const stop=stops[i];
        // Only enter platform mode on the actual platform or its ramp.
        // Passers-by alongside the shelter keep their walking speed.
        const dx=p.x-stop.x,dz=p.z-stop.z;
        const u=dx*cos(stop.yaw)-dz*sin(stop.yaw);
        if(hypot(dx,dz)>5.8||u>4.6&&(stop.name==='Rogers Centre'||abs(dx*sin(stop.yaw)+dz*cos(stop.yaw))>1.08))continue;
        if(waiting)return 'Streetcar waiting for car to clear';
        const n=(i-stops.indexOf(current)+4)%4;
        if(!n&&phase<dwell)return 'Board at either door';
        return stop.name+' · Streetcar in '+Math.ceil((n||4)*(dwell+run)-phase)+' s';
      }
      return '';
    },
    get facing(){return seat?.[3]??0},
    eye(p){
      p.set(seat[0],seat[1],seat[2]).applyQuaternion(v.quaternion).add(v.position);
    },
    exit(p){
      if(!open||!seat)return null;
      const [x,z]=offset(current,2.1,door);
      p.set(x,.36,z);
      clear();
      return current.yaw-PI/2-Math.atan2(door,2.5);
    },
    occupied(x,z){
      const dx=x-v.position.x,dz=z-v.position.z,a=v.rotation.y;
      return abs(dx*cos(a)-dz*sin(a))<1.24&&abs(dx*sin(a)+dz*cos(a))<4.18;
    },
    conflicts:(x,z,yaw)=>overlap(v.position.x,v.position.z,v.rotation.y,x,z,yaw),
    blocksTrack:(x,z)=>abs(ring(x,z))<3.75,
    onTrack:(x,z)=>abs(ring(x,z))<1.78,
    spans:(x,z)=>abs(ring(x,z))<2.1,
    underpass:(x,z)=>abs(x)>32&&abs(x)<38&&abs(z)<3.1,
    level
  };
}
