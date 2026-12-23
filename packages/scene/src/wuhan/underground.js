import {riders,liftCab} from './metro-life.js';
import {batchFrontages} from './distance-detail.js';
import {studio} from '../studio.js';
import {metro} from './streets.js';
import {elevation} from './ring.js';
import {stationHall} from './station-hall.js';
import {train,doors,pitch} from './metro-train.js';
import {tunnels} from './metro-platform.js';

const {abs,hypot,PI}=Math;
const exits=[[-2.57,0,PI/2],[0,2.12,PI],[-2.18,1.23,2.09]];

export function underground({T,scene:surface},body){
  const p=body.position,scene=new T.Scene();
  const kit={T,...studio(T,scene)},halls=[];
  let car,set,tunnel,cab,headlamp,passengers,exchange,cycle=0,transit=null;
  let ticket=-1,printing=0,entering=0;
  function descend(){
    if(station<0||level!==1)return;
    entering=1;
    const {x,z}=metro[station];
    p.set(x,-9,z+5.35);
  }
  const vendor=u=>Math.round((u+5.82)/.95);
  function mergeCrowds(root){
    root.traverse(group=>{
      if(group.userData.crowd){
        for(const person of group.children)person.userData.staticFrontage=true;
      }
    });
    batchFrontages({T,scene:root});
  }
  function ensure(i){
    if(halls[i])return halls[i];
    if(!car)buildTrain();
    const hall=halls[i]=stationHall(kit,i,scene);
    hall.visible=false;
    kit.finish();
    mergeCrowds(hall);
    if(!passengers.userData.merged){
      mergeCrowds(passengers);
      passengers.userData.merged=true;
    }
    return hall;
  }
  function buildTrain(){
    scene.background=new T.Color(0x152632);
    const sun=new T.DirectionalLight(0xffeabc,1.47);
    sun.position.set(6,9,4);
    headlamp=new T.PointLight(0xffefd3,0,6);
    scene.add(sun,headlamp,new T.HemisphereLight(0xfff9eb,0xa1aeba,1.93));
    ({car,set}=train(kit,scene));
    cab=liftCab(kit,scene);
    ({root:passengers,update:exchange}=riders(kit,car));
    tunnel=tunnels(kit,scene);
  }
  let station=-1,level=1,stairs=0,motor=0,direction=1;
  let phase='approach',elapsed=0,aboard=false,seated=false;
  const times={approach:3.2,opening:.62,boarding:8,closing:.62,depart:3.2,run:8};
  const nearest=u=>doors.reduce((a,b)=>abs(a-u)<abs(b-u)?a:b);
  const entry=()=>metro.findIndex(({x,z},i)=>{
    const [u,v]=exits[i];
    return hypot(p.x-x-u,p.z-z-v)<1.96&&abs(p.y-elevation(x,z))<1.4;
  });
  const counter=()=>halls[station]?.userData.art.userData.counter;
  function reset(){
    counter()?.reset();
    stairs=motor=0;aboard=seated=false;
    if(transit){
      const {lifts}=halls[station].userData.access;

      lifts.forEach(({lamp,open})=>{lamp.visible=true;open(0)});
    }
    if(station>=0)halls[station].userData.life.tickets.forEach(stub=>stub.visible=false);
    ticket=-1;printing=entering=0;
    transit=null;station=-1;
    cab?.(null,p);
    halls.forEach((hall,i)=>{
      hall.visible=false;
      hall.position.set(metro[i].x,-9,metro[i].z);
    });
  }
  function arrive(i,floor,u,v){
    ensure(i);
    station=i;
    level=floor;
    stairs=motor=0;aboard=seated=false;
    const {x,z}=metro[i];
    p.set(x+u,-9-(floor-1)*4,z+v);
    halls.forEach((g,k)=>g.visible=i===k);
    cycle=0;
    direction=i===2?-1:1;
    phase='approach';elapsed=0;
    service(0);
  }
  function action(){
    if(station<0){
      const i=entry();
      return i<0?'':'进入'+metro[i].name+'站';
    }
    if(entering||stairs||transit)return '';
    const {x,z}=metro[station],u=p.x-x,v=p.z-z;
    if(aboard){
      const b=p.x-car.position.x;
      if(seated)return '起身';
      if(phase==='boarding'&&abs(nearest(b)-b)<1.1)return '下车 · '+metro[station].name;
      if(abs(nearest(b)-b)>1.15&&b> -4.34&&b<pitch+4.34&&abs(b-pitch/2)>1.5)return '坐下';
      return '';
    }
    if(level===2&&counter()?.near(u,v))return counter().action(u);
    if(level===1&&v< -3.42&&u> -6.29&&u< -3.45){
      const j=vendor(u);
      if(j!==station&&j!==ticket)return '购票 · '+metro[j].name;
    }
    if(v>4.28&&abs(u+4.85)<1.08)return '电梯到 B'+liftTarget(u);
    if(level===1&&v>3.48&&abs(u)<1.33)return '出站';
    if(level===3&&v< -1.05&&abs(nearest(u)-u)<1.16&&phase==='boarding'){
      return '上车 · 往'+metro[direction>0?2:0].name;
    }
    if(level===1&&u>4.97&&v>2.94||level===2&&u< -4.97&&v>2.94)return '扶梯下到 B'+(level+1);
    if(level===2&&u>4.97&&v< -2.94||level===3&&u< -5.95&&v< -1.23)return '扶梯上到 B'+(level-1);
    return '';
  }
  // At the landing choose the upper or lower stop by the two call buttons.
  const liftTarget=u=>[0,u< -4.85?2:3,u< -4.85?1:3,u< -4.85?1:2][level];
  function interact(){
    const key=action();
    if(!key)return;
    if(station<0){arrive(entry(),1,0,4.1);return 0}
    const {x,z}=metro[station];
    if(level===2&&counter()?.near(p.x-x,p.z-z)){counter().interact(p.x-x);return PI}
    if(key.startsWith('购票')){
      ticket=vendor(p.x-x);printing=1.44;
      if(station===1){direction=Math.sign(ticket-station);phase='approach';elapsed=0}
      return 0;
    }
    if(key==='出站'){
      const [u,v,yaw]=exits[station];
      reset();
      p.set(x+u,elevation(x+u,z+v)+.12,z+v);
      return yaw;
    }
    if(aboard){
      if(seated){seated=false;p.z=car.position.z;return}
      if(key==='坐下'){
        seated=true;p.z=car.position.z+.885;return 0;
      }
      aboard=false;p.set(x+nearest(p.x-x),-17,z-1.955);return PI;
    }
    if(key.startsWith('上车')){
      aboard=true;p.set(x+nearest(p.x-x),-17,z-4.39);return -direction*PI/2;
    }
    if(key.startsWith('电梯')){
      transit={lift:true,from:level,to:liftTarget(p.x-x),time:0,duration:1.65};
      return PI;
    }
    const down=p.z>z,upper=down?level:level-1;
    const ramp=halls[station].userData.access.escalators[upper-1];
    transit={to:level+(down?1:-1),upper,down,time:0,duration:ramp.duration+.54,x:p.x-x,z:p.z-z};
    return down?0:PI;
  }
  function advanceAccess(dt){
    const {x,z}=metro[station],a=transit;
    const t=Math.min(1,(a.time+=dt)/a.duration);
    const {escalators,lifts}=halls[station].userData.access;
    if(a.lift){
      lifts.forEach(({lamp,open},i)=>{
        lamp.visible=i===a.to-1||i===level-1&&t<.5;
        if(i===a.from-1||i===a.to-1)open(Math.min(1,t*5,(1-t)*5));
      });
      const f=T.MathUtils.smoothstep(t,.16,.84);
      p.y=-9-4*(a.from-1+(a.to-a.from)*f);
      if(t>=.84&&level!==a.to){
        level=a.to;
        p.set(x-4.85,-9-4*(level-1),z+4.56);
      }
      if(t===1)lifts.forEach(({lamp,open})=>{lamp.visible=true;open(0)});
    }else{
      const ramp=escalators[a.upper-1],{run,sx,duration}=ramp;
      const enter=T.MathUtils.smoothstep(a.time,0,.27);
      const exit=T.MathUtils.smoothstep(a.time,duration+.27,duration+.54);
      const progress=T.MathUtils.clamp((a.time-.27)/duration,0,1);
      const f=a.down?progress:1-progress;
      p.set(x+T.MathUtils.lerp(a.x,sx,enter),-9-4*(a.upper-1+f),
        z+T.MathUtils.lerp(a.z,3-run*f,enter)+(a.down?-.61:.61)*exit);
      if(t===1)level=a.to;
    }
    if(t===1)transit=null;
  }
  function move(dx,dz){
    if(seated||transit)return;
    if(Math.abs(dx)+Math.abs(dz)>.001)entering=0;
    const {x,z}=metro[station];
    const n=Math.ceil(hypot(dx,dz)/.075);
    function step(u,v){
      if(level===3&&!stairs&&(aboard||v< -2.65)){
        const b=x+u-car.position.x,r=v+4.39;
        const door=phase==='boarding'&&abs(nearest(b)-b)<.557;
        if(aboard&&r>=1.45&&door)aboard=false;
        else if(r<1.45||aboard){
          if(!aboard&&!door)return;
          const link=abs(b-pitch/2)<.55;
          const aisle=abs(b-nearest(b))<.664?.963:.43;
          if(b< -4.77||b>pitch+4.77||r< -aisle||r>aisle&&!door||link&&abs(r)>.44)return;
          aboard=true;
        }else if(!door)return;
        p.set(x+u,-17,z+v);return;
      }
      if(u< -7.48||u>(level===3?18.48:7.48)||abs(v)>5.42)return;
      if(level===3&&v>3.26&&v<4.42&&[-2.4,3.76,10.7,16.67].some(x=>u>x-1.48&&u<x+2.2))return;
      if(level===3&&v>5.12)return;
      if(v>5.19&&abs(u+4.85)<1.22)return;
      if(stairs){
        if(abs(u-stairs*6.85)>.67)return;
        const upper=stairs===1?1:2;
        const {run}=halls[station].userData.access.escalators[upper-1];
        level=v>3-run/2?upper:upper+1;
        if(v>=3||v<=3-run)stairs=motor=0;
      }else{
        if(level===1&&abs(u)<3.24&&abs(v)<3.23)return;
        if(level===1&&v< -4.23&&abs(u)>1.38)return;
        if(level===2&&(v>(station===2?4.47:4.79)&&u>5.38||station===1&&v< -4.85&&abs(u)<4.78))return;
        if(level===2&&(hypot(u,v)<2.38||abs(v-3.96)<.83&&abs(u)<3&&abs(u-Math.round(u/1.3)*1.3)<.4))return;
        if(level===3&&v< -2.65)return;
        if(level<3&&abs(abs(u)-4.55)<.52&&abs(abs(v)-2.83)<.52)return;
        if(abs(v)<3&&(level<3&&u>5.61||level===2&&u< -5.61||level===3&&v> -1.14&&u< -5.61)){
          const side=Math.sign(u),upper=side===1?1:2;
          if(abs(u-side*6.85)>.67||(level===upper?v<2.88:v>(side===-1?-1.02:-2.88)))return;
          stairs=side;
          motor=level===upper?-1:1;
        }
      }
      const depth=stairs?(stairs===1?0:4)+(3-v)*4/(stairs===1?6:4.14):(level-1)*4;
      p.set(x+u,-9-depth,z+v);
    }
    for(let j=0;j<n;j++){
      if(dx)step(p.x-x+dx/n,p.z-z);
      if(dz)step(p.x-x,p.z-z+dz/n);
    }
  }
  function nextPhase(){
    elapsed=0;
    if(phase==='run'||phase==='depart')cycle=(cycle+1)%3;
    if(phase==='approach')phase='opening';
    else if(phase==='opening')phase='boarding';
    else if(phase==='boarding'){
      // Clear the threshold before either pair of doors closes.
      if(aboard)p.z=Math.min(p.z,car.position.z+.84);
      else if(level===3)p.z=Math.max(p.z,metro[station].z-2.62);
      phase='closing';
    }else if(phase==='closing'){
      phase=aboard?'run':'depart';
      if(aboard)ensure(station+direction);
    }else if(phase==='depart'){
      if(station===1)direction*=-1;
      phase='approach';
    }else{
      const old=station;
      station+=direction;
      const {x,z}=metro[station];
      p.x=x+p.x-car.position.x;
      p.z=z-4.39+p.z-car.position.z;
      car.position.set(x,-17,z-4.39);
      halls[old].visible=false;
      halls[station].position.set(x,-9,z);
      if(station!==1)direction=1-station;
      phase='opening';
    }
  }
  function service(dt,reduced=false){
    const {smoothstep}=T.MathUtils;
    while(dt>=times[phase]-elapsed){
      dt-=times[phase]-elapsed;
      nextPhase();
    }
    elapsed+=dt;
    const {x,z}=metro[station],f=elapsed/times[phase],run=phase==='run';
    const offset=direction*(run?84*smoothstep(f,0,1):phase==='depart'?31*f*f:phase==='approach'?-31*(1-f)**2:0);
    const open=phase==='opening'?f:phase==='closing'?1-f:phase==='boarding'?1:0;
    const wait=phase==='approach'?3.2-elapsed:phase==='depart'?6.4-elapsed:0;
    const remaining=Math.ceil(times[phase]-elapsed);
    const caption=run?'列车已发车':wait?'进站 '+Math.ceil(wait)+' s':phase==='boarding'?'关门 '+remaining+' s':phase==='opening'?'正在开门':'正在关门';
    const hall=halls[station];
    hall.visible=!run||abs(offset)<30;
    const outside=hall.userData.outside;
    outside.g.visible=level===1||stairs===1||transit?.upper===1;
    if(outside.g.visible&&surface.background?.isColor)outside.sky.color.copy(surface.background);
    const lower=level===3||stairs===-1||transit?.upper===2;
    hall.userData.art.visible=level!==3||!!stairs;
    hall.userData.life.level.visible=hall.userData.platform.root.visible=lower;
    if(lower)hall.userData.platform.update(open,phase==='depart'&&station===1?-direction:direction,caption,
      phase==='closing'||phase==='boarding'&&remaining<=3);
    if(aboard)p.x+=x+offset-car.position.x;
    car.position.set(x+offset,-17,z-4.39);
    headlamp.position.set(car.position.x+(direction>0?pitch+7:-7),-16.32,z-4);
    headlamp.intensity=level===3&&phase==='approach'?9:0;
    passengers.visible=lower;
    if(lower)exchange(cycle,phase,elapsed,offset,reduced);
    car.visible=lower;
    set(station,open,direction,phase,remaining,aboard||phase==='boarding'||phase==='opening'||phase==='closing');
    const {t}=tunnel;
    t.visible=car.visible;
    const far=run&&f>=.5;
    t.position.set(x+(far?direction*84:0),-17,z-4.39);
    tunnel.update(station,direction,run,f,reduced);
    if(run){
      const next=halls[station+direction];
      next.visible=abs(offset)>54;
      next.position.set(x+direction*84,-9,z);
      if(next.visible){
        next.userData.life.level.visible=next.userData.platform.root.visible=true;
        next.userData.outside.g.visible=false;
        next.userData.art.visible=false;
        next.userData.platform.update(0,direction,'列车进站');
      }
    }
  }
  function update(dt,reduced,solar){
    if(station<0)return;
    if(entering){
      entering=reduced?0:Math.max(0,entering-dt/.58);
      const v=4.1+1.25*T.MathUtils.smoothstep(entering,0,1);
      p.z=metro[station].z+v;
    }
    const stand=counter();
    if(stand){
      if(solar&&level!==3)halls[station].userData.art.userData.clock?.(solar);
      const {x,z}=metro[station],u=p.x-x,v=p.z-z;
      if(level===2&&!stairs&&!transit&&stand.near(u,v))stand.update(dt,reduced,u,v);
      else stand.reset();
    }
    const access=halls[station].userData.access;
    for(const [i,ramp] of access.escalators.entries()){
      const side=i===0?1:-1;
      const sign=stairs===side?motor:transit?.upper===i+1?(transit.down?-1:1):0;
      if(!sign||reduced)continue;
      const phase=ramp.phase=T.MathUtils.euclideanModulo((ramp.phase||0)-sign*dt/ramp.duration,1/ramp.steps);
      ramp.belt.position.set(ramp.sx,-4*i-4*phase,3-phase*ramp.run);
    }
    if(stairs){
      const {run,duration}=access.escalators[stairs===1?0:1];
      const v=p.z-metro[station].z;
      const end=motor<0?3-run:3;
      move(0,motor*Math.min(dt*run/duration,abs(end-v)+.061));
    }
    if(transit)advanceAccess(dt*(reduced?6:1));
    if(cab(transit,p)){
      halls[station].visible=car.visible=tunnel.t.visible=false;
      return;
    }
    service(level===3?Math.min(30,dt)*(reduced&&phase==='run'?4:1):0,reduced);
    const {x,z}=metro[station],life=halls[station].userData.life;
    life.update(p.x-x,p.z-z,level,phase,dt,reduced);
    if(printing>0){
      printing=Math.max(0,printing-dt);
      life.tickets.forEach((stub,j)=>{
        stub.visible=printing>0&&j===ticket;
        stub.scale.z=reduced?1:T.MathUtils.smoothstep(1.44-printing,0,.47);
      });
    }
  }
  reset();
  return {scene,action,interact,update,move,descend,
    get active(){return station>=0},
    get riding(){return aboard},
    get phase(){return phase},
    get station(){return station},
    get direction(){return direction},
    reset,
    hint(){
      if(station<0)return '';
      const status=counter()?.hint();
      if(status)return ['江城小报','江城咖啡','东湖冷饮'][station]+' · '+status;
      if(printing)return '出票中 · '+metro[ticket].name;
      if(ticket>=0&&level===1&&!transit&&!stairs)return '单程票 · '+metro[ticket].name+'  |  东南下楼';
      if(transit)return (transit.lift?'电梯':'自动扶梯')+' · B'+transit.to;
      if(phase==='run')return '下一站 · '+metro[station+direction].name;
      if(level===3&&!stairs&&phase==='depart'){
        const next=station===1?-direction:direction;
        return metro[station].name+'站 · 下一班往'+metro[next>0?2:0].name;
      }
      if(level===3&&!stairs)return (ticket===station?'到站 · ': '')+metro[station].name+'站 · '+(aboard&&phase==='boarding'?'可下车 · ':'')+'往'+metro[direction>0?2:0].name+' · '+(phase==='boarding'?Math.ceil(8-elapsed)+'秒关门':phase==='closing'?'关门':'候车');
      return metro[station].name+'站 · B'+level+' · '+(stairs?(motor<0?'自动扶梯 ↓':'自动扶梯 ↑'):level===1?'东南下楼 · 南侧出口':level===2?'西南下站台 · 东北上回廊':'北侧乘车 · 西北上楼');
    },
    frame(camera){
      camera.position.copy(p);
      camera.position.y+=seated?1.135:1.48;
      if(entering)camera.position.y+=.16*T.MathUtils.smoothstep(entering,0,1);
      counter()?.frame?.(camera);
      body.visible=false;
    }
  };
}
