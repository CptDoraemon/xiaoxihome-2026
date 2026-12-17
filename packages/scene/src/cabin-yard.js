import {woods} from './regions.js';
import {cream,steel,wood} from './palette.js';

export function cabinYard({T,box,cyl,rock,cone,block,group,animate}){
  // Roof bracket and tilted flat-panel Starlink terminal.
  const mount=group(8.62,5.55,-63.12);
  mount.name='Starlink';
  cyl(steel,0,.22,0,.065,.82,.065,mount);
  const dish=group(0,.65,0,mount);
  dish.rotation.set(-.22,.35,-.45);
  box(steel,0,0,0,.72,.087,1.06,dish);
  box(0xf8fcff,0,.063,0,.78,.057,1.12,dish);
  // The kennel opens east, beside the boardwalk.
  const house=group(11.12,.025,-68.82);
  house.name='Doghouse';
  block(11.12,-68.82,1.18,1.18);
  box(wood,0,.06,0,1.27,.12,1.16,house);
  box(0x297778,-.54,.5,0,.1,.86,1.14,house);
  box(0x28303a,-.47,.36,0,.03,.62,.62,house);
  for(const s of [-1,1]){
    box(0x56b5af,0,.46,s*.525,1.15,.8,.1,house);
    box(0x66c4bc,.54,.46,s*.417,.1,.8,.3,house);
    box(cream,.604,.4,s*.28,.05,.61,.05,house);
    box(0x30334b,0,1.03,s*.32,1.5,.095,.86,house).rotation.x=s*.65;
  }
  for(let i=0;i<6;i++)box(0x66c4bc,.54,.787+i*.085,0,.109,.09,1.12-i*.182,house);
  box(cream,.608,.716,0,.05,.055,.61,house);
  cyl(0xd83935,.92,.08,0,.175,.15,.175,house);
  cyl(0x80492f,.92,.158,0,.143,.018,.143,house);

  const dog=group(0,0,0),head=group(0,.47,.29,dog),tail=group(0,.37,-.31,dog);
  dog.name='Cabin puppy';
  const fur=0xc87230,white=0xffe4b6;
  rock(fur,0,.32,0,.207,.204,.405,dog);
  rock(white,0,.31,.25,.168,.18,.16,dog);
  cyl(0xc63430,0,.437,.263,.18,.071,.172,dog);
  rock(fur,0,.112,0,.235,.212,.224,head);
  rock(white,0,.052,.163,.152,.1,.119,head);
  rock(steel,0,.099,.268,.061,.042,.043,head);
  rock(0xf37f79,0,-.02,.235,.049,.063,.04,head);
  rock(fur,0,.114,-.09,.08,.19,.084,tail).rotation.x=-.63;
  rock(white,0,.26,-.135,.084,.102,.086,tail);
  const legs=[];
  for(const k of [-1,1]){
    cone(fur,.142*k,.305,-.021,.105,.231,.096,head).rotation.z=-k*.16;
    rock(steel,.097*k,.155,.182,.031,.035,.032,head);
    rock(white,.101*k,.198,.156,.052,.028,.039,head);
    for(const l of [-1,1]){
      const leg=group(.114*k,.26,.215*l,dog);
      legs.push([leg,k*l]);
      rock(fur,0,-.086,0,.072,.132,.077,leg);
      rock(white,0,-.204,.027,.071,.055,.099,leg);
    }
  }
  const goal=new T.Vector3();
  dog.position.set(12,.03,-66.3);
  let last=0;
  animate.push((t,p)=>{
    const dt=Math.min(.1,Math.max(0,t-last));last=t;
    const x=p?.x-woods.dx,z=p?.z-woods.dz;
    const greet=x>10.9&&x<14&&z>-67.1&&z<-62&&Math.abs(p.y)<1;
    const lap=t%19,phase=lap*.78,eat=lap>13&&lap<17;
    goal.set(11.82+.42*Math.cos(phase),.03,-66.48+.86*Math.sin(phase));
    if(eat)goal.set(12.04,.03,-68.31);
    if(greet)goal.set(T.MathUtils.clamp(x,11.1,12.4),.03,T.MathUtils.clamp(z-.77,-66.86,-64.72));
    const dx=goal.x-dog.position.x,dz=goal.z-dog.position.z;
    const speed=Math.min(1,Math.hypot(dx,dz)*9);
    dog.position.lerp(goal,1-Math.exp(-dt*4));
    if(greet||eat||speed>.2){
      const angle=greet?Math.atan2(x-dog.position.x,z-dog.position.z):eat?Math.PI:Math.atan2(dx,dz);
      dog.rotation.y+=Math.atan2(Math.sin(angle-dog.rotation.y),Math.cos(angle-dog.rotation.y))*Math.min(1,dt*9);
    }
    dog.position.y=.03+.165*T.MathUtils.smoothstep(dog.position.z,-66.54,-66.29)*(1-T.MathUtils.smoothstep(dog.position.x,12.08,12.32));
    head.rotation.x=eat&&!greet?.82:greet?-.32:.09*Math.sin(t*3);
    head.rotation.z=.15*Math.sin(t*2);
    tail.rotation.z=.74*Math.sin(t*(greet?17:10));
    for(const [leg,sign] of legs)leg.rotation.x=sign*.61*Math.sin(t*13)*speed;
  });
}
