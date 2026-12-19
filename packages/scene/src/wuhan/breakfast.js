import {led,stool} from './street-shop.js';
import {point} from './layout.js';
import {elevation} from './ring.js';

const {PI,sin,cos}=Math;
const red=0xc63023,cream=0xffedce,wood=0xac5931,bamboo=0xe3a54e;
const ink=0x303342,steel=0x819399,sauce=0xb96322,green=0x68a23b;
const [cx,cz]=point([167,651]),front=cz-7.65;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));

export function steam(kit,stall,x,y){
  const {T}=kit;
  const plume=kit.group(x,y,0,stall);
  const geometry=new T.IcosahedronGeometry(1);
  const material=new T.MeshBasicMaterial({color:cream,transparent:true,opacity:.115,depthWrite:false});
  const puffs=new T.InstancedMesh(geometry,material,9),matrix=new T.Matrix4();
  puffs.frustumCulled=false;
  plume.add(puffs);
  kit.animate.push(seconds=>{
    for(let i=0;i<puffs.count;i++){
      const t=(seconds*.59+i/9)%1,r=.084*sin(t*PI);
      matrix.makeScale(r,r*1.54,r).setPosition(.07*sin(6*t+i),.05+.56*t,.045*cos(i));
      puffs.setMatrixAt(i,matrix);
    }
    puffs.instanceMatrix.needsUpdate=true;
  });
}

function paperBowl({T,group,cyl,ball,rock,part,rod},stall){
  const bowl=group(0,.96,.15,stall);
  bowl.name='红纸碗';
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=160;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#db1e1b';ctx.fillRect(0,0,1024,160);
  ctx.fillStyle='#ffdf47';
  for(const y of [12,22,133,143])ctx.fillRect(0,y,1024,4);
  ctx.font='bold 78px sans-serif';ctx.textAlign='center';
  for(const x of [171,512,853])ctx.fillText('热干面',x,106);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const cup=new T.Mesh(new T.CylinderGeometry(.19,.139,.183,32,1,false,PI),
    new T.MeshStandardMaterial({map,roughness:.82}));
  cup.position.y=.092;
  bowl.add(cup);
  cyl(cream,0,.183,0,.193,.013,.193,bowl);
  const noodles=group(0,.192,0,bowl);
  cyl(0xeda944,0,0,0,.177,.015,.177,noodles);
  for(let i=0;i<24;i++){
    const a=i*2.4,r=.113*Math.sqrt(i/24);
    const loop=part('ring',i%2?0xffd36c:0xffec9b,r*cos(a),.024-r*.12,r*sin(a),.071,.059,.165,noodles);
    loop.rotation.set(PI/2+.24*sin(a),a*.65,0,'YXZ');
  }
  const topping=group(0,0,0,noodles),garnish=[];
  for(let i=0;i<19;i++){
    const a=i*2.4,r=.013*Math.sqrt(i);
    for(const side of [-1,1]){
      const u=side*.107+r*cos(a),v=r*sin(a),j=a+side;
      rock(side<0?green:0xd58725,u,.039,v,.015,.015,.013,topping);
      garnish.push([u,v,.15*cos(j)*Math.sqrt(i/19),.15*sin(j)*Math.sqrt(i/19)]);
    }
  }
  const paste=group(0,.035,0,noodles);
  ball(sauce,0,.003,0,.092,.019,.08,paste);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    ball(i%2?sauce:0xc5752e,.057*cos(a),0,.059*sin(a),.033,.013,.043,paste).rotation.y=a;
  }
  const sticks=group(0,.23,0,bowl);
  for(const s of [-1,1])rod(wood,[s*.011,-.025,0],[.23+s*.047,.43,.21],.01,sticks);
  const bite=group(0,0,0,sticks);
  for(let j=-2;j<=2;j++){
    const x=j*.005;
    rod(j%2?0xffbc53:0xf5a03c,[x,0,0],[x+.01,-.19+.01*j,.005*j],.005,bite);
  }
  const hand=group(-.165,.077,.062,bowl);
  ball(0xf3b179,0,0,0,.062,.074,.084,hand);
  rod(0x355e9a,[-.01,-.04,.028],[-.145,-.143,.354],.071,hand);
  const tint=new T.Color(),plain=new T.Color(0xffe086),coated=new T.Color(0xe9993f);
  let lastMix;
  return (pour,mix,seat,lift=0)=>{
    hand.visible=bite.visible=!!seat;
    bowl.rotation.y=seat?.rotation.y??0;
    if(seat){
      const yaw=seat.rotation.y;
      bowl.position.copy(seat.position).sub(stall.position);
      bowl.position.x-=.54*sin(yaw);
      bowl.position.z-=.54*cos(yaw);
      bowl.position.y+=.73;
    }else bowl.position.set(0,.96,.15+.096*ease((pour-.8)*5));
    const turn=mix*PI*5;
    paste.visible=pour>.22&&mix<.94;
    paste.scale.setScalar(Math.max(.001,ease((pour-.22)*2)*(1-mix)));
    sticks.visible=mix>0;
    sticks.position.x=.067*cos(turn);
    sticks.position.z=.067*sin(turn);
    sticks.position.y=.23+.06*sin(turn)**2;
    if(seat)sticks.position.set(.035,.236+.224*lift,.105*lift);
    noodles.rotation.y=turn*.7;
    if(lastMix===mix||!topping.children.length)return;
    lastMix=mix;
    const bits=topping.children[0],matrix=bits.instanceMatrix;
    for(const [i,[x,z,u,v]] of garnish.entries()){
      matrix.array[i*16+12]=x+(u-x)*mix;
      matrix.array[i*16+14]=z+(v-z)*mix;
    }
    matrix.needsUpdate=true;
    for(const mesh of noodles.children)if(mesh.isInstancedMesh){
      for(let i=0;i<mesh.count;i++){
        tint.copy(plain).lerp(coated,clamp(1.4*mix-i%5*.08)).multiplyScalar(.83+.16*(i%3));
        mesh.setColorAt(i,mesh.count===1?tint.multiplyScalar(.59):tint);
        if(mesh.count>1)mesh.instanceMatrix.array[i*16+13]=.021+.052*sin(turn+i*.17)**2*sin(PI*mix);
      }
      mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true;
    }
  };
}

function vendor(kit,stall){
  const {group,rock,ball,cyl,rod,box}=kit;
  const skin=0xf3b179;
  box(cream,0,1.03,-.58,.56,.68,.37,stall);
  box(0x344462,0,1.02,-.373,.46,.56,.052,stall);
  for(const s of [-1,1]){
    box(ink,s*.176,1.318,-.375,.053,.2,.045,stall);
    box(ink,s*.135,.46,-.56,.2,.81,.25,stall);
    ball(skin,s*.195,1.54,-.47,.045,.052,.04,stall);
  }
  ball(skin,0,1.539,-.47,.211,.22,.204,stall);
  rock(0x402b29,0,1.655,-.51,.238,.173,.216,stall);
  cyl(cream,0,1.771,-.49,.241,.143,.232,stall).rotation.z=-.09;
  for(const s of [-1,1]){
    ball(ink,s*.075,1.534,-.277,.015,.023,.012,stall);
    box(ink,s*.078,1.588,-.287,.074,.014,.017,stall).rotation.z=-s*.13;
    rod(0x933a30,[0,1.45,-.278],[s*.044,1.468,-.282],.008,stall);
  }
  rod(cream,[.237,1.274,-.53],[.436,1.08,-.29],.104,stall);
  rod(skin,[.436,1.08,-.29],[.244,1.04,.068],.072,stall);
  ball(skin,.224,1.047,.08,.083,.069,.085,stall);
  rod(cream,[-.244,1.28,-.55],[-.473,1.34,-.245],.102,stall);
  const arm=group(-.473,1.34,-.245,stall);
  rod(skin,[0,0,0],[.114,.139,.3],.073,arm);
  ball(skin,.114,.139,.3,.084,.087,.087,arm);
  const spoon=group(.114,.139,.3,arm);
  rod(steel,[0,0,0],[.36,-.045,.095],.019,spoon);
  cyl(steel,.36,-.072,.095,.091,.065,.088,spoon);
  cyl(sauce,.36,-.036,.095,.083,.01,.082,spoon);
  const stream=group(0,1.178,.15,stall);
  cyl(sauce,0,.13,0,.018,.26,.018,stream);
  const bowl=paperBowl(kit,stall);
  return (pour,mix,seat,lift)=>{
    const tilt=ease(pour*5)*(1-ease((pour-.7)/.22));
    arm.rotation.y=-1.14*(1-tilt);
    spoon.rotation.z=-.26*tilt;
    stream.visible=pour>.2&&pour<.72;
    stream.position.x=-.012;
    stream.scale.y=.49;
    stream.scale.x=stream.scale.z=.25+.75*tilt;
    bowl(pour,mix,seat,lift);
  };
}

function counter(kit,stall,west){
  const {box,cyl,rock,rod}=kit;
  stall.name='早点街红棚';
  for(const s of [-1,1])box(ink,s*1.21,1.1,0,.06,2.2,.06,stall);
  for(let i=-6;i<=6;i++){
    const tint=Math.abs(i)===5?cream:red;
    box(tint,i*.207,2.25,-.23,.207,.078,1.84,stall).rotation.x=.19;
    box(tint,i*.207,2.01,.66,.207,.17,.06,stall);
  }
  box(wood,0,.47,0,2.43,.87,.71,stall);
  box(steel,0,.92,0,2.52,.07,.76,stall);
  box('!#ffe1a2',0,2.13,-.32,1.52,.055,.07,stall);
  box(ink,0,2.097,.699,1.97,.49,.075,stall);
  led(kit,kit.group(0,2.097,.749,stall),[[west?'热干面':'烧卖 · 豆皮',west?'#ffdc49':'#fff4bd']],1.93,.45,west?'#ff3c28':'#1ad6bf');
  for(let i=-4;i<=4;i++)box(0x884632,i*.26,.5,.36,.026,.74,.018,stall);
  const x=west?.88:-.68;
  for(let i=0;i<(west?1:3);i++){
    const r=west?.214:.394;
    cyl(bamboo,x,1.04+i*.16,0,r,.16,r,stall);
    cyl(wood,x,1.115+i*.16,0,r+.006,.021,r+.006,stall);
  }
  for(let i=0;i<9;i++){
    const a=i*PI/4,r=i===8?0:west?.139:.263,y=west?1.156:1.52;
    const u=x+cos(a)*r,v=sin(a)*r,w=west?.056:.091;
    rock(cream,u,y,v,w,w,w,stall);
    for(let j=0;j<7;j++){
      const theta=j*2*PI/7+i;
      rock(j%2?0xf1c68e:cream,u+w*.65*cos(theta),y+w*.69,v+w*.65*sin(theta),w*.32,w*.57,w*.33,stall);
      rock(j%2?0x864529:0xc47936,u+w*.34*cos(theta),y+w*(1.04+.09*sin(j)),v+w*.34*sin(theta),w*.23,w*.19,w*.24,stall);
    }
  }
  if(!west){
    steam(kit,stall,x,1.6);
    cyl(ink,.415,.986,0,.382,.062,.382,stall);
    rod(ink,[.74,1,0],[1.08,1.16,0],.039,stall);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      box(cream,.414+i*.176,1.06,j*.176,.17,.087,.17,stall);
      box((i+j)%2?0xe89422:0xf8ba3b,.414+i*.176,1.114,j*.176,.172,.032,.172,stall);
      for(let k=0;k<5;k++){
        const a=k*2.4+i+j;
        rock(k%2?green:wood,.414+i*.176+.054*cos(a),1.13,j*.176+.051*sin(a),.013,.008,.014,stall);
        box(k%2?wood:bamboo,.35+i*.176+k*.03,1.066,j*.176+.085,.021,.024,.009,stall);
      }
    }
    return;
  }
  cyl(steel,-.951,1.126,-.06,.215,.34,.215,stall);
  steam(kit,stall,-.951,1.29);
  cyl(ink,-.951,1.3,-.06,.198,.01,.198,stall);
  rod(wood,[-.94,1.23,-.04],[-1.1,1.65,0],.024,stall);
  for(const [j,tint] of [green,0xe89431,sauce,red].entries()){
    const u=j<2?-.69+j*.191:.41+(j-2)*.19;
    cyl(cream,u,1.018,.216,.084,.12,.084,stall);
    cyl(0x244e9e,u,1.05,.216,.086,.016,.086,stall);
    cyl(tint,u,1.082,.216,.074,.016,.074,stall);
  }
  cyl(steel,.57,1.068,-.102,.08,.217,.08,stall);
  for(let i=-3;i<=3;i++)rod(bamboo,[.57+i*.015,1.14,-.1],[.57+i*.03,1.43+.016*sin(i),-.11],.01,stall);
}

function foldingTable({box,group,cyl,rod},walls,x,z,yaw,color,folded=false){
  const frame=group(x,elevation(x,z)+.12,z);
  frame.name=folded?'靠墙收桌':'早点街折叠桌';
  frame.rotation.y=yaw;
  const top=group(folded?-.13:0,folded?.567:.648,0,frame);
  if(folded)top.rotation.z=1.46;
  box(steel,0,0,0,.602,.052,.766,top);
  box(color,0,.026,0,.581,.014,.746,top);
  for(const s of [-1,1]){
    const a=folded?.085:.226,b=folded?.035:.202,h=folded?.878:.618;
    const d=s>0?.292:.25;
    for(const t of [-1,1]){
      rod(steel,[s*a,.027,t*d],[-s*b,h,t*d],.019,frame);
      cyl(ink,s*a,.032,t*d,.026,.064,.026,frame);
      if(s>0)box(ink,0,(h+.027)/2,t*.314,.053,.051,.017,frame);
    }
    rod(steel,[-s*b,h,-d],[-s*b,h,d],.019,frame);
  }
  if(!folded){
    cyl(red,-.19,.123,-.135,.064,.18,.064,top);
    for(let j=-3;j<=3;j++)rod(bamboo,[-.19+j*.01,.18,-.135],[-.19+j*.017,.35+.012*sin(j),-.135],.007,top);
    box(cream,-.172,.08,.099,.182,.097,.119,top);
    box(0xffffff,-.172,.142,.099,.093,.044,.009,top);
  }
  walls.push([x,z,folded?.19:.316,.398,frame.position.y+(folded?.9:.69)]);
}

function lane(kit,walls,seats){
  const {box,group,rock,cyl}=kit;
  function place(x,z,yaw){
    const seat=group(x,elevation(x,z)+.12,z);
    seat.name='早点街小塑料凳';
    seat.rotation.y=yaw;
    stool(kit,seat,0,0);
    seats.push(seat);
    walls.push([x,z,.206,.206,seat.position.y+.45]);
  }
  foldingTable(kit,walls,cx-1.815,front-6.02,.025,0xf4cb89);
  foldingTable(kit,walls,cx+1.81,front-8.962,PI-.04,0x7dbcb0);
  foldingTable(kit,walls,cx+1.81,front-3.104,PI+.032,cream);
  foldingTable(kit,walls,cx-1.965,front-11.68,PI,0x8db7d1,true);
  foldingTable(kit,walls,cx-4.696,front-.58,-.04,cream);
  for(const s of [-1,1]){
    place(cx+s*4.69,front+.18,s<0?-.42:2.32);
    for(let i=0;i<3;i++){
      const x=cx+s*3.62,z=front-4.56-i*2.95,h=elevation(x,z);
      const shop=group(x,h,z);
      shop.rotation.y=-s*PI/2;
      const height=4.2+(i+s+2)%3*1.28;
      box(i===1?0xe0b284:0xe8d4b7,0,height/2-.1,0,2.94,height+.2,2.72,shop);
      box(ink,0,height,0,3.02,.13,2.85,shop);
      box(wood,0,1,1.38,2.7,1.87,.09,shop);
      for(const j of [-1,0,1]){
        box(j?0x536875:ink,j*.84,.98,1.442,.755,1.68,.05,shop);
        box('!#ffda8c',j*.84,1.56,1.47,.71,.328,.019,shop);
      }
      for(let y=2.71;y<height-.39;y+=1.28){
        for(const side of [-1,1]){
          box(cream,side*.673,y,1.38,1.06,.94,.06,shop);
          box(0x446279,side*.673,y,1.423,.91,.81,.042,shop);
          box(cream,side*.673,y,1.45,.043,.82,.045,shop);
          box(cream,side*1.38,y,0,.215,.93,1.03,shop);
          box(0x547183,side*1.5,y,0,.046,.78,.9,shop);
        }
      }
      const label=(s<0?['面窝','糊汤粉','豆浆油条']:['三鲜豆皮','牛肉粉','鲜肉包'])[i];
      box(ink,0,2.251,1.492,2.36,.477,.066,shop);
      led(kit,group(0,2.251,1.54,shop),[[label,i===1?'#79ffff':'#ffdf65']],2.32,.436,i===1?'#327aff':'#ff3d24');
      for(let j=-5;j<=5;j++)box(j%4===0?cream:i===1?0x18817d:red,j*.265,1.895,1.78,.267,.064,.88,shop).rotation.x=.24;
      const u=i%2?.69:-.69;
      const counter=group(u,0,1.68,shop);
      counter.name='早点街摊台';
      box(wood,0,.46,0,1.24,.93,.46,counter);
      box(steel,0,.93,0,1.29,.055,.5,counter);
      for(let j=-1;j<=1;j++){
        const r=i===1?.145:.181;
        cyl(i===1?steel:bamboo,u+j*.4,1.03,1.68,r,.16,r,shop);
        cyl(i===1?ink:wood,u+j*.4,1.12,1.68,r+.004,.023,r+.004,shop);
        for(let k=-1;k<=1;k++)rock(s>0?cream:0xe49a38,u+j*.4+k*.084,1.16,1.68,.052,.065,.081,shop);
      }
      const toward=s<0?[.42,PI-.42,PI/2]:[PI-.42,.42,PI-.42];
      place(cx+s*1.79,z-s*u+(i===2&&s<0?.17:0),s*toward[i]);
      walls.push([x-s*1.66,z+s*u,.22,.61,h+1.16]);
      walls.push([x,z,1.43,1.47,h+height]);
    }
    for(const dz of [-2.48,-10.73]){
      const x=cx+s*4.44,z=front+dz,y=elevation(x,z);
      const tree=group(x,y,z);
      cyl(wood,0,1.46,0,.102,3,.102,tree);
      for(let j=0;j<5;j++)rock(j%2?0x589348:0x95ad47,cos(j*2.4),3+j*.29,sin(j*2.4),1.21,1.3,1.21,tree);
      walls.push([x,z,.12,.12,y+3.2]);
    }
  }
}

export function breakfast(kit,walls,body){
  kit={...kit,ledTime:{value:0},ledCount:0};
  const seats=[];
  const stalls=[-1,1].map(side=>{
    const x=cx+side*2.97,y=elevation(x,front);
    const stall=kit.group(x,y,front);
    counter(kit,stall,side<0);
    walls.push([x,front-.24,1.22,.61,y+2.32]);
    return stall;
  });
  lane(kit,walls,seats);
  const pose=vendor(kit,stalls[0]),p=body.position;
  let stage='',elapsed=0,seat;
  const distance=s=>Math.hypot(p.x-s.position.x,p.z-s.position.z);
  const nearest=()=>seats.reduce((a,b)=>distance(a)<distance(b)?a:b);
  function dine(s,t){
    seat=s;
    pose(1,1,s,.5-.5*cos(t*3));
  }
  function reset(){stage='';elapsed=0;pose(0,0)}
  reset();
  const canSit=()=>stage==='done'||(!stage&&distance(nearest())<.91);
  function action(){
    if(stage==='served')return '自己拌面';
    if(stage==='eating')return '起身';
    if(stage==='snacks')return '离开';
    if(canSit())return '坐下吃面';
    if(stage||p.z<front+.56||p.z>front+2.26)return '';
    if(Math.abs(p.x-stalls[1].position.x)<1.78)return '烧卖和豆皮';
    if(p.x>=cx-4.65&&p.x<=cx+.12)return '来碗热干面';
    return '';
  }
  function interact(){
    if(!action())return;
    if(canSit()){
      stage='eating';
      dine(nearest(),0);
    }else if(stage==='served')stage='mix';
    else if(stage)return reset();
    else stage=p.x>cx+.12?'snacks':'pour';
    elapsed=0;
  }
  function update(dt,reduced){
    if(stage==='eating'){
      elapsed=reduced?0:elapsed+dt;
      dine(seat,elapsed);
      return;
    }
    if(stage!=='mix'&&stage!=='pour')return;
    elapsed=reduced?1:clamp(elapsed+dt/1.8);
    if(stage==='pour')pose(elapsed,0);
    else pose(1,elapsed);
    if(elapsed===1)stage=stage==='pour'?'served':'done';
  }
  function frame(camera,view=stage){
    if(view==='eating'){
      const yaw=seat.rotation.y;
      camera.position.copy(seat.position);
      camera.position.y+=1.327;
      const reach=.54/Math.max(1,.85/camera.aspect);
      camera.lookAt(seat.position.x-reach*sin(yaw),seat.position.y+1.327-.268,seat.position.z-reach*cos(yaw));
      body.visible=false;
      return;
    }
    const food=view==='snacks',close=['mix','done'].includes(view);
    const {x,y,z}=stalls[food?1:0].position;
    const k=Math.max(1,(food?1.7:close?.8:1.04)/camera.aspect);
    camera.position.set(x+(food?.28:close?.03:.19)*k,y+(food?1.72:close?1.65:1.53),z+(food?1.17:close?.87:1.26)*k);
    camera.lookAt(x,y+(food?1.26:close?1.12:1.35),z+(close?.29:.05));
    body.visible=false;
  }
  return {action,interact,update,frame,reset,pose,
    lights(t){kit.ledTime.value=t},
    previewSeat(t){dine(seats[1],t)},
    get active(){return !!stage}};
}
