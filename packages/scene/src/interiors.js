import {blue,cream,gold,steel,wood} from './palette.js';

// Cutaway interiors swap in at the door. All coordinates are local to a room.
export function interiors(s){
  const {group,box,cyl,rock,sign}=s;
  const rooms={};
  function hall(id,name,x,z,links=[],style='stone'){
    const g=group();
    g.visible=false;
    const room=rooms[id]={g,name,x,z,doors:[],walls:[],start:[0,7]};
    const wall=style==='cave'?0x594452:0xe7bb8c;
    box(cream,0,-.12,0,18,.24,21,g);
    for(let i=-8;i<=8;i+=2){
      box(0xcc9e81,i,.005,0,.025,.01,20,g);
      box(0xcc9e81,0,.005,i,18,.01,.025,g);
    }
    for(const k of [-1,1]){
      box(wall,k*9,2.5,0,.25,5,20,g);
      box(wall,0,2.5,k*10,18,5,.25,g);
      for(let i=-8;i<=8;i+=4){
        box(blue,k*8.82,2.62,i,.15,3.76,3.65,g);
        box(gold,k*8.62,4.45,i,.15,.12,3.75,g);
        cyl(wood,k*7,.51,i,.43,1,.43,g);
        rock(0x75a137,k*7,1.62,i,.81,1,.81,g);
      }
    }
    box(wood,0,5,0,18,.18,20,g);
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
  const cave=hall('cave','Lumi lookout',-109,6.5,[['Summit','summit']],'cave');
  for(const k of [-1,1])for(let i=0;i<12;i++)
    rock(0x655465,k*6,2,i*1.5-8,2,3,1.8,cave.g);
  return rooms;
}
