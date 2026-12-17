import {field} from './regions.js';
import {twinProp} from './twin-prop.js';
import {airliner} from './airliner.js';
import {terminal} from './terminal.js';
import {cream,gold,steel,red,white,tau} from './palette.js';

const {sin,cos,abs,hypot,PI}=Math;
const cx=-54,cz=-40.63,heading=1.15,deck=.087;
const asphalt=0x514f60;
function runwayPoint(d,y=deck){
  return [field.dx+cx+d*sin(heading),y,field.dz+cz+d*cos(heading)];
}

function airfield(api){
  const {box,cyl,rock,tree,lamp,paths}=api;
  // A low meadow follows the superellipse of the island, leaving a
  // narrow limestone walk along the shore.
  for(let i=-14;i<=14;i++){
    const z=i*.756;
    const w=11.58*(1-(abs(z)/11.58)**4)**.25;
    box(i%2?0x93b24a:0x91b047,cx,.013,-42+z,w*2,.026,.759);
  }
  for(let i=0;i<105;i++){
    const a=i*tau/105,r=11.27/(sin(a)**4+cos(a)**4)**.25;
    const x=cx+r*cos(a),z=-42+r*sin(a);
    if(abs(abs(x-cx)*cos(heading)-abs(z-cz)*sin(heading))<2.44||
      (x>-46&&z<-37&&z>-44)||z<-52&&abs(x-cx)<5)continue;
    const size=.31+.17*sin(i*3.7)**2;
    rock(i%3?0x689539:0x89b439,x,.16,z,size,.26,size);
    for(let j=0;j<3;j++)rock([0xff7e94,0xffcd45,0xfff0db][(i+j)%3],
      x+.22*cos(2*j),.342+.075*sin(j*i),z+.22*sin(2*j),.1,.103,.104);
  }
  for(const [x,z] of [[-58,-35],[-50,-35.5],[-64.4,-42.3],[-48.4,-48.4],[-60.4,-47.83]]){
    for(let j=0;j<7;j++){
      const u=x+.43*sin(j*2.4),v=z+.32*cos(j*2.4);
      rock(0x4a8a40,u,.21,v,.263,.24,.26);
      api.cone(j%2?0xfe6d92:0xffdfcc,u,.47,v,.112,.55+.36*cos(j*3.7)**2,.112);
    }
  }
  box(0xf3cd9d,cx,.038,-45.97,1.76,.042,3.19);
  box(0xe6c19b,cx,.042,-47.62,10.15,.067,1.56);
  for(const k of [-1,1]){
    const a=k*heading;
    function tile(color,u,y,v,w,h,d){
      const part=box(color,cx+u*cos(a)+v*sin(a),y,cz-u*sin(a)+v*cos(a),w,h,d);
      part.rotation.y=a;
      return part;
    }
    tile(asphalt,0,.049,0,3.86,.066+(k+1)*.002,23.2);
    for(const end of [-1,1]){
      for(let i=0;i<6;i++)tile(white,(i-2.5)*.49,.093,end*10.29,.312,.013,1.61);
      for(let j=2;j<=4;j++)tile(cream,0,.093,end*j*2.05,.079,.015,1.21);
      for(const edge of [-1,1]){
        tile(cream,edge*1.81,.092,7.92*end,.061,.012,7.17);
        for(let j=0;j<6;j++){
          const d=(4.56+1.356*j)*end;
          tile(steel,edge*1.94,.099,d,.14,.076,.14);
          tile(j===5?'!#f55845':gold,edge*1.94,.157,d,.098,.056,.098);
        }
      }
    }
    tile(white,0,.097+(k+1)*.003,0,.084,.011,1.25);
  }
  paths.push((x,z)=>[-1,1].some(k=>abs((x-cx)*cos(heading)-(z-cz)*k*sin(heading))<1.93&&
    abs((x-cx)*k*sin(heading)+(z-cz)*cos(heading))<11.6)?deck:null);
  // Keep the approach corridor and swept wingtips free of taller planting.
  for(const [x,z,size] of [[-63,-48.9,.76],[-62.3,-50.23,.85],[-48.2,-50.4,.73],
    [-45.3,-49.2,.87],[-60,-32.5,.77],[-57.45,-31.87,.84],[-50,-32.31,.81]]){
    tree(x,z,size);
    api.block(x,z,.28,.28);
    for(let i=0;i<23;i++){
      const u=x+1.18*cos(i*2.4),v=z+.67*sin(i*2.4);
      rock(i%3?0x619439:0x9cbc42,u,.159,v,.37,.28,.27);
      rock(i%2?0xff8bac:0xffe687,u,.389,v,.137,.123,.132);
    }
  }
  for(const k of [-1,1]){
    lamp(cx+k*1.69,-47.41);
    for(let j=0;j<13;j++){
      const x=cx+k*(1.25+j*.219),z=-46.64+.14*sin(j);
      rock(0x66983a,x,.201,z,.24,.24,.27);
      rock(j%2?0xff6498:0xffb743,x,.428,z,.099,.136,.119);
    }
  }
  // Service pad to the south, well clear of the active runway.
  cyl(cream,cx,.036,-34.09,2.88,.041,2.88);
  cyl(asphalt,cx,.053,-34.09,2.79,.034,2.79);
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    box(0xffbe44,cx+2.51*sin(a),.078,-34.09+2.51*cos(a),.48,.013,.047).rotation.y=a;
    if(i%4===0)cyl(gold,cx+2.68*sin(a),.108,-34.09+2.68*cos(a),.052,.117,.052);
  }
  twinProp(api,cx,.071,-34.09,-.45,.783);
  box(0xe5bc90,cx,.039,-44.47,1.76,.042,3.29);
  // Continue the access road through the grass to the signed crossing.
  box(asphalt,-47.45,.049,-41.17,4.68,.04,2.72);
  for(let j=0;j<5;j++)box(cream,-48.8,.074,-42.16+j*.49,.65,.009,.212);
  for(let j=0;j<9;j++)box(0xf2cc9f,-48.8-j*.268,.046,-42.8-j*.5,1.06,.048,.57).rotation.y=.49;
}

function approach({box,cyl,lamp,reflection,plank}){
  const [endX,endZ]=field.point(-45.51,-41.3);
  const road=t=>[-31.48+(endX+31.48)*t,0,-30.32+(endZ+30.32)*t+2.4*sin(t*tau)];
  const count=Math.ceil(hypot(endX+31.48,endZ+30.32)/1.5);
  for(let i=0;i<count;i++){
    const a=road(i/count),b=road((i+1)/count);
    const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz),yaw=Math.atan2(dx,dz);
    plank(a,b,false,3.27);
    const shift=(r,h)=>[(a[0]+b[0])/2+r*cos(yaw),h,(a[2]+b[2])/2-r*sin(yaw)];
    box(asphalt,...shift(0,.027),3.27,.025,len+.008).rotation.y=yaw;
    if(i%2===0)box(white,...shift(0,.046),.056,.012,len*.79).rotation.y=yaw;
    for(const s of [-1,1]){
      box(cream,...shift(1.57*s,.05),.143,.11,len+.008).rotation.y=yaw;
      if(i%5===2&&i<count-4){
        const [x,,z]=shift(1.54*s,0);
        lamp(x,z);
        reflection(x,z);
        cyl(steel,x,-.48,z,.158,.91,.158);
      }
    }
  }
}

function controlTower({T,scene,cyl,box,rod,block,animate,group}){
  const x=-60.1,z=-50.36;
  const shaft=new T.Mesh(new T.CylinderGeometry(.71,1.12,4.72,10),
    new T.MeshStandardMaterial({color:0xffe7be,flatShading:true}));
  shaft.position.set(x,2.36,z);
  shaft.castShadow=shaft.receiveShadow=true;
  scene.add(shaft);
  block(x,z,2.26,2.26);
  for(const [y,r,h,tint] of [[.16,1.22,.32,steel],[4.46,.94,.26,cream],[4.67,1.36,.17,steel],
    [4.84,1.42,.19,white],[5.48,1.08,1.12,0x174f77],[6.12,1.45,.22,cream],
    [6.28,1.21,.14,steel],[6.94,.055,1.47,steel]])cyl(tint,x,y,z,r,h,r);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    const at=(r,y)=>[x+r*sin(a),y,z+r*cos(a)];
    box(i%4===0?gold:0x388ab2,...at(1.085,5.48),.515,1.02,.043).rotation.set(-.19,a,0,'YXZ');
    rod(steel,at(1.076,4.91),at(1.29,6.05),.043);
    rod(steel,at(1.36,4.91),at(1.36,5.3),.023);
    box(cream,...at(1.328,5.31),.73,.044,.042).rotation.y=a;
    if(i%3===0)for(let j=0;j<3;j++){
      box(steel,...at(1.04-.095*j,1+j*1.14),.241,.64,.108).rotation.y=a;
      box(gold,...at(1.1-.095*j,1+j*1.14),.13,.5,.032).rotation.y=a;
    }
  }
  const beacon=group(x,7.69,z);
  cyl('!#ff4935',0,0,0,.126,.21,.126,beacon);
  animate.push(t=>beacon.scale.setScalar(.8+.34*sin(t*3)));
}

function windsock({group,cyl,rod,animate}){
  const x=-45.32,z=-41.53;
  cyl(steel,x,1.48,z,.044,2.96,.044);
  cyl(cream,x,.11,z,.181,.22,.181);
  const sock=group(x,2.9,z);
  for(const side of [-1,1])rod(steel,[0,0,0],[.36,side*.22,0],.017,sock);
  for(let i=0;i<7;i++){
    const r=.222-i*.021;
    cyl(i%2?white:red,.49+i*.234,-.008*i*i,0,r,.26,r,sock).rotation.z=PI/2-.066*i;
  }
  animate.push(t=>sock.rotation.set(0,.18*sin(t*1.7),.072*sin(t*4),'YXZ'));
}

// A jet arriving on the northwest heading brakes to the departure mark.
// The next aircraft approaches from the northeast, clear of downtown.
function service({T,animate,scene},jets){
  const dwell=12,roll=2,leg=21,gap=10,cycle=dwell+leg*2+gap;
  const shade=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({
    color:0x332744,transparent:true,depthWrite:false,opacity:.32
  }));
  shade.scale.set(1.03,3.76,1);
  shade.rotation.set(-PI/2,heading,0,'YXZ');
  scene.add(shade);
  const rig={cycle,plane:jets[0],boarding:true};
  function position(t,inbound,out){
    const distance=t<roll?4.5*t*t:18*(t-roll/2);
    const d=4+(inbound?distance:-distance);
    const lift=Math.max(0,distance-(inbound?3:9));
    // Keep the initial climb gentle over the runway.
    const altitude=deck+.24*lift*lift/(lift+8);
    const [x,y,z]=runwayPoint(d,altitude);
    const bend=inbound?Math.max(0,distance-18):0;
    return out.set(x,y,z-1.72*bend*bend/(bend+43));
  }
  const tangent=new T.Vector3();
  function update(t){
    const elapsed=t%cycle,inbound=elapsed>=dwell+leg+gap;
    const hidden=elapsed>=dwell+leg&&!inbound;
    const jet=jets[(Math.floor(t/cycle)+Number(inbound))%2];
    rig.plane=jet;
    rig.boarding=elapsed<dwell;
    for(const other of jets)other.visible=other===jet&&!hidden;
    shade.visible=false;
    if(hidden)return;
    const time=inbound?cycle-elapsed:Math.max(0,elapsed-dwell);
    position(time,inbound,jet.position);
    position(time+.01,inbound,tangent).sub(jet.position).normalize();
    if(inbound)tangent.negate();
    const lift=T.MathUtils.smoothstep(jet.position.y,deck,deck+1.1);
    const pitch=inbound?-.052*lift:-Math.asin(tangent.y)*lift;
    jet.rotation.set(pitch,Math.atan2(tangent.x,tangent.z),0,'YXZ');
    jet.userData.gear.visible=jet.position.y<4;
    shade.visible=jet.position.y<.61;
    if(shade.visible){
      shade.position.set(jet.position.x,.114,jet.position.z);
      shade.material.opacity=.34*(1-T.MathUtils.smoothstep(jet.position.y,.12,.61));
    }
  }
  update(0);
  animate.push(update);
  return rig;
}

export function airport(api){
  const local=field.local(api);
  airfield(local);
  approach(api);
  controlTower(local);
  windsock(local);
  const lounge=terminal(local);
  const jets=[airliner(api),airliner(api,0x14788a)];
  jets.forEach(jet=>jet.traverse(o=>o.castShadow=false));
  const flights=service(api,jets);
  function occupied(x,z){
    const plane=flights.plane;
    if(!plane.visible||plane.position.y>2)return false;
    const dx=x-plane.position.x,dz=z-plane.position.z,a=plane.rotation.y;
    const u=abs(dx*cos(a)-dz*sin(a)),v=dx*sin(a)+dz*cos(a);
    return u<.92&&abs(v)<3.96||u<4&&abs(v+.35*u)<1;
  }
  return Object.assign(flights,{jets,occupied,indoors:field.query(lounge.indoors),
    gate:field.point(...lounge.gate),destinations:field.stops(lounge.destinations),
    apron:field.query((x,z)=>x<-43&&x>-66&&z<-35&&z>-48)});
}
