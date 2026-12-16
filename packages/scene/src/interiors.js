import {blue,cream,gold,red,steel,tau,white,wood} from './palette.js';

// Cutaway interiors swap in at the door. All coordinates are local to a room.
export function interiors(s){
  const {group,box,cyl,rod,rock,ball,cone,sign,animate}=s;
  const rooms={};
  function hall(id,name,x,z,links=[],style='stone'){
    const g=group();
    g.visible=false;
    const wet=style==='water';
    const room=rooms[id]={g,name,x,z,doors:[],walls:[],start:[0,7]};
    const wall=wet?0x1676a5:style==='cave'?0x594452:0xe7bb8c;
    box(wet?steel:cream,0,-.12,0,18,.24,21,g);
    for(let i=-8;i<=8;i+=2){
      box(0xcc9e81,i,.005,0,.025,.01,20,g);
      box(0xcc9e81,0,.005,i,18,.01,.025,g);
    }
    for(const k of [-1,1]){
      box(wall,k*9,2.5,0,.25,5,20,g);
      box(wall,0,2.5,k*10,18,5,.25,g);
      for(let i=-8;i<=8;i+=4){
        box(wet?0x0a455c:blue,k*8.82,2.62,i,.15,3.76,3.65,g);
        box(gold,k*8.62,4.45,i,.15,.12,3.75,g);
        cyl(wood,k*7,.51,i,.43,1,.43,g);
        rock(0x75a137,k*7,1.62,i,.81,1,.81,g);
      }
    }
    box(wet?0x227894:wood,0,5,0,18,.18,20,g);
    for(let i=-7;i<=7;i+=2)box(gold,i,4.88,0,.1,.05,19,g);
    function door(x,z,label,to){
      const dir=Math.sign(-z);
      box(steel,x,1.7,z,3.12,3.4,.27,g);
      for(const k of [-1,1]){
        box(wood,x+k*.67,1.48,z+dir*.15,1.3,2.96,.12,g);
        box(gold,x+k*1.41,1.5,z+dir*.22,.05,3,.05,g);
      }
      sign(label,x,3.48,z+dir*.24,3.4,g).rotation.y=dir<0?Math.PI:0;
      room.doors.push({x,z,label,to});
    }
    door(0,9.66,'Exit',null);
    links.forEach(([label,to],i)=>door((i-(links.length-1)/2)*5.8,-9.66,label,to));
    if(!links.length)sign(name,0,3.52,-9.61,6,g);
    return room;
  }
  function desk(room,label){
    const {g,walls}=room;
    cyl(wood,0,.57,1,2,1.14,1.14,g);
    cyl(cream,0,1.13,1,2.16,.12,1.26,g);
    cyl(gold,0,.15,1,2.04,.1,1.18,g);
    sign(label,0,.72,2.2,2,g);
    walls.push([0,1,2.25,1.3]);
    box(steel,.56,1.47,1,.9,.55,.14,g);
    for(let j=0;j<18;j++){
      const a=j*tau/18;
      box(gold,2.6*Math.cos(a),4.2,1+2.6*Math.sin(a),.12,.15,.93,g).rotation.y=-a;
    }
  }
  const york=hall('york','Vari Hall',-16,-14.45,[['West wing','class'],['Library','library'],['East wing','class']]);
  desk(york,'YORK');
  for(const id of ['class','library']){
    const r=hall(id,id==='class'?'Classroom':'Library',-16,-14.45,[['Vari Hall','york']]);
    for(const k of [-1,1])for(let j=-2;j<=2;j++){
      if(id==='class'){
        box(wood,k*3,.83,j*2,3,.18,1,r.g);
        for(const i of [-1,1])box(steel,k*3+i,.42,j*2,.08,.83,.83,r.g);
        box(red,k*3,.55,j*2+.7,1,1,.55,r.g);
      }else{
        box(wood,k*4,1.62,j*2.5,4,3.24,.56,r.g);
        for(let i=0;i<13;i++)for(let f=0;f<4;f++)
          box([red,blue,cream,steel][(i+f)%4],k*4-1.8+i*.3,.52+f*.73,j*2.5+.23,.27,.59,.23,r.g);
      }
      r.walls.push([k*3.5,j*2.25,2.14,.78]);
    }
  }
  const aquarium=hall('aquarium','Aquarium',9,20.3,[['Glass tunnel','reef']],'water');
  desk(aquarium,'TICKETS');
  for(const k of [-1,1]){
    cyl(0x0b8ea7,k*4,2.4,3,1,4.8,1,aquarium.g);
    for(let j=0;j<4;j++)ball('!#ff92d7',k*4,1+j,3.94,.38,.26,.3,aquarium.g);
  }
  const reef=hall('reef','Lake tunnel',9,20.3,[['Lobby','aquarium']],'water');
  for(let z=-9;z<=9;z+=2){
    for(let j=0;j<14;j++){
      const at=i=>[3*Math.cos(i*Math.PI/14),4.55*Math.sin(i*Math.PI/14),z];
      rod(steel,at(j),at(j+1),.094,reef.g);
    }
    for(const k of [-1,1]){
      box(gold,k*2.95,.09,z,.1,.14,2,reef.g);
      const fish=group(k*4.8,2.5+Math.cos(z),z,reef.g);
      ball(z%3?0xffb124:0x69dbea,0,0,0,.28,.29,.67,fish);
      cone(white,0,0,-.72,.35,.5,.13,fish).rotation.x=Math.PI/2;
      animate.push(t=>fish.position.z=z+Math.sin(t+z));
      for(let j=0;j<5;j++)rock(j%2?red:0xf185bc,k*(3.6+j*.55),.4,z,.33,.56+j*.14,.35,reef.g);
    }
  }
  reef.walls.push([-5.8,0,3.1,9],[5.8,0,3.1,9]);
  desk(hall('tower','CN Tower',16,-12.55,[['Elevator','pod']]),'TICKETS');
  const pod=hall('pod','Centre Pod',16,-12.55,[['Lobby','tower'],['Patio','patio'],['SkyPod','sky']]);
  cyl(steel,0,2.5,0,1.1,5,1.1,pod.g);
  for(let j=0;j<13;j++)box(gold,0,.24+j*.36,1.14,.9,.06,.07,pod.g);
  const cave=hall('cave','Lumi lookout',-109,6.5,[['Summit','summit']],'cave');
  for(const k of [-1,1])for(let i=0;i<12;i++)
    rock(0x655465,k*6,2,i*1.5-8,2,3,1.8,cave.g);
  const lounge=hall('lounge','Departures',-54,-46.5,[['Board flight','flight']]);
  for(let i=0;i<6;i++)for(const k of [-1,1]){
    box(blue,k*4,.5,i*2-5,3,.2,.7,lounge.g);
    box(blue,k*4,.95,i*2-5.4,3,1,.14,lounge.g);
  }
  return rooms;
}
