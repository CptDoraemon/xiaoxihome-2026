import {label} from './shop-sign.js';

const brass=0xd5a454,light='!#ffeb99',dark=0x202638;
const duration=5.6,u=-1.451,door=10.367;
const ease=t=>{const a=Math.min(1,Math.max(0,t));return a*a*(3-2*a)};

function panels(kit,p,inside){
  return [-1,1].map(s=>{
    const panel=kit.group(.259*s,0,0,p);
    kit.box(inside?'!#607783':0x698493,0,.812,0,.518,1.62,.025,panel);
    kit.box(inside?'!#b3bcad':0xc4c9ba,0,.88,.021,.317,1.31,.014,panel);
    for(const h of [.32,.91,1.481])kit.box(inside?'!#d6ab62':brass,0,h,.034,.32,.024,.012,panel);
    return panel;
  });
}

// The lift sits in the depth of the shopfront, in front of the common backing.
export function expressLift(kit,hall,levels,west,axis,base,body,walk){
  const {group,box,ball}=kit,top=levels[3];
  const stops=[0,top].map((y,i)=>{
    const frame=group(u,y,-door,hall);
    frame.name=i?'四楼影院直梯':'一楼影院直梯';
    for(const s of [-1,1]){
      box(dark,s*.576,.815,-.32,.119,1.63,.76,frame);
      box(brass,s*.558,.854,.084,.049,1.723,.108,frame);
      box(light,s*.558,.96,.142,.021,.934,.013,frame);
    }
    // Keep the lintel forward of the moving ceiling and above the door leaves.
    box(dark,0,1.752,.032,1.23,.238,.064,frame);
    box(brass,.592,1.072,.138,.082,.221,.043,frame);
    ball(light,.592,1.077,.168,.027,.027,.019,frame);
    label(kit,frame,i?'↓ 直达一楼':'↑ 四楼影院',0,1.746,.075,1.028,'#28394c','#ffe49b',105);
    return panels(kit,frame,false);
  });
  const cabin=group(u,0,-door,hall);
  cabin.name='民众乐园轿厢';
  box('!#24504e',0,.838,-.709,1.11,1.72,.04,cabin);
  box('!#daae6b',0,.76,-.676,1.055,.044,.039,cabin);
  box('!#ece1c2',0,.028,-.348,1.034,.035,.703,cabin);
  box('!#e6c899',0,1.659,-.369,1.028,.046,.689,cabin);
  for(const s of [-1,1]){
    box('!#385453',s*.532,.822,-.358,.036,1.643,.759,cabin);
    box('!#c99856',s*.502,.774,-.358,.031,.043,.711,cabin);
    box(light,s*.469,1.447,-.357,.021,.028,.7,cabin);
    for(let j=0;j<3;j++)box('!#b9895b',s*(.154+j*.107),1.136,-.676,.037,.55-.138*j,.023,cabin);
  }
  box('!#28433f',0,1.636,-.033,1.024,.045,.043,cabin);
  const face=group(0,0,-.029,cabin);
  face.rotation.y=Math.PI;
  const leaves=panels(kit,face,true);
  const display=group(0,1.329,.067,face);
  box('!#112438',0,0,0,.384,.201,.022,display);
  const digits=levels.map((_,i)=>label(kit,display,(i+1)+' F',0,.019,.015,.282,'#102538','#ffdf82',183));
  const gauge=group(-.142,-.065,.019,display);
  box(light,.141,0,0,.282,.013,.009,gauge);
  let trip=null,isolated=false;
  function slide(pair,open){
    pair.forEach((leaf,i)=>{
      leaf.scale.x=1-.996*open;
      leaf.position.x=(i?1:-1)*.259*(1+open);
    });
  }
  function reset(){
    if(trip)walk.takeLift(trip.up);
    trip=null;
    cabin.visible=false;
    for(const pair of stops){
      slide(pair,0);
      for(const leaf of pair)leaf.visible=true;
    }
  }
  reset();
  function pose(t,up,fromX,fromZ,actor,camera){
    const progress=ease((t-.31)/.38),f=up?progress:1-progress;
    const board=ease((t-.09)/.13),out=ease((t-.78)/.14),turn=ease((t-.192)/.116);
    const doors=v=>Math.min(ease(v/.09),ease((.31-v)/.09));
    const open=doors(t)+doors(1-t);
    const moving=t>=.31&&t<=.69;
    if(isolated!==moving){
      // As in City Hall, intermediate floor slabs disappear only inside the closed car.
      isolated=moving;
      cabin.traverse(o=>o.layers.set(moving?1:0));
    }
    cabin.visible=true;
    cabin.position.y=top*f;
    stops.forEach((pair,i)=>{
      slide(pair,doors(i===Number(up)?1-t:t));
      for(const leaf of pair)leaf.visible=!moving;
    });
    slide(leaves,open);
    display.visible=moving;
    const current=levels.reduce((a,h,i)=>Math.abs(h-f*top)<Math.abs(levels[a]-f*top)?i:a,0);
    digits.forEach((digit,i)=>digit.visible=i===current);
    gauge.scale.x=.03+.97*f;
    const x=fromX+(west+door+.541-fromX)*board-(door+.541-9.55)*out;
    const z=fromZ+(axis+u-fromZ)*ease(t/.09);
    const y=base+top*f;
    if(actor){
      actor.position.set(x,y,z);
      actor.rotation.y=Math.PI*(.5-turn);
    }
    if(camera){
      camera.layers.set(moving?1:0);
      const seated=board*(1-out),angle=Math.PI*turn;
      camera.fov=63+seated*19;
      camera.updateProjectionMatrix();
      camera.position.set(x,y+1.29-.122*seated,z);
      camera.lookAt(x+Math.cos(angle),camera.position.y+.126*seated-.073,z+Math.sin(angle));
    }
  }
  return {
    reset,
    start(up){
      trip={up,x:body.position.x,z:body.position.z,t:0};
      return Math.PI/2;
    },
    update(dt,reduced){
      trip.t=reduced?1:Math.min(1,trip.t+dt/duration);
      if(trip.t===1){reset();return true}
      pose(trip.t,trip.up,trip.x,trip.z,body);
      return false;
    },
    frame(camera){pose(trip.t,trip.up,trip.x,trip.z,null,camera)},
    preview(camera,up,seconds){
      pose(Math.min(1,seconds/duration),up,west+9.07,axis+u,null,camera);
    }
  };
}
