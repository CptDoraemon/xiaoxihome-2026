import {summits,elevation} from './ring.js';
import {observationY} from './hanyang.js';
import {parcels} from './layout.js';

const [sx,sz]=summits[1],x=sx+.65,z=sz-.6,y=elevation(x,z)+.12;
const [entryX,entryZ]=parcels.find(p=>p.id==='W01').entry;
const red=0xac3723,gold=0xffba46,jade=0x147571,wood=0x642925;
const floors=4,storey=2.25,deck=y+(floors-1)*storey;
const balconyRadius=i=>2.55-i*.1;
const {PI,sin,cos,atan2}=Math;

// Swept tile courses. Each hip lifts much faster than the middle of a bay.
function roofs(T,parent){
  const vertices=[],colors=[];
  function panel(a,b,c,d,color){
    const tint=new T.Color(color);
    for(const p of [a,b,c,c,d,a]){
      vertices.push(...p);
      colors.push(tint.r,tint.g,tint.b);
    }
  }
  for(let level=0;level<floors;level++){
    const crown=level===floors-1,r=3.28-level*.12,h=(level+1)*storey-.65+(crown?.52:0);
    function point(i,t,offset=0){
      const side=Math.floor(i/10),u=i/10-side,a=side*PI/4;
      const radius=r*(1-t)+(crown?.03:1.65)*t;
      const lateral=(2*u-1)*.4142;
      const lift=(2*u-1)**4*.48*(1-t)**2;
      return [radius*(sin(a)+lateral*cos(a)),h+lift+t*t*(crown?1.56:.59)+offset,radius*(cos(a)-lateral*sin(a))];
    }
    for(let i=0;i<80;i++){
      for(let j=0;j<5;j++){
        const a=j/5,b=(j+1)/5;
        panel(point(i,a),point(i+1,a),point(i+1,b),point(i,b),i%2?0xe5841b:0xf49c22);
        panel(point(i,b,-.13),point(i+1,b,-.13),point(i+1,a,-.13),point(i,a,-.13),wood);
      }
      panel(point(i,0,-.13),point(i+1,0,-.13),point(i+1,0),point(i,0),gold);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}

export function yellowCrane(T,kit,walls){
  const {group,box,cyl,rock,ball,sign}=kit;
  const tower=group(x,y,z);
  tower.name='黄鹤楼';
  roofs(T,tower);
  box(0xb6a388,0,-2.01,0,5.4,3.58,5.4,tower);
  box(0xf4dfb9,0,-.11,0,5.55,.22,5.55,tower);
  for(let i=0;i<6;i++){
    box(i%2?0xe6cda3:0xf1ddba,-.61,-.17-i*.016,2.905+i*.26,2.84,.32,.26,tower);
  }
  walls.push([x,z,2.7,2.7,deck]);
  for(let i=0;i<floors;i++){
    const h=i*storey,r=balconyRadius(i);
    box(wood,0,h+1,0,2.78,2,2.78,tower);
    // The stone cap is the only walking surface at the entrance.
    if(i)box(red,0,h-.09,0,r*2,.18,r*2,tower);
    for(let side=0;side<4;side++){
      // Bake face transforms before instancing so all bays share batches.
      const angle=side*PI/2,c=cos(angle),s=sin(angle);
      function place(shape,tint,u,v,w,...size){
        const item=shape(tint,u*c+w*s,h+v,w*c-u*s,...size,tower);
        item.rotation.y=angle;
      }
      const top=i===floors-1,lintel=top?1.93:1.43;
      place(box,jade,0,lintel,1.77,4.12,.23,.48);
      place(box,gold,0,lintel-.11,2.02,4.13,.035,.04);
      for(let k=-2;k<=2;k++){
        const u=k*.68;
        if(k!==0||i!==0){
          place(box,'!#ffc66b',u,.82,1.401,.51,.77,.025);
          place(box,wood,u,.82,1.43,.04,.81,.04);
          place(box,red,u,.99,1.43,.52,.045,.035);
        }
        place(box,red,u,lintel+.14,1.99,.23,.16,.55);
        place(box,jade,u,lintel+.24,2.08,.37,.08,.55);
      }
      for(const u of [-1.78,-.82,.82,1.78]){
        place(cyl,red,u,lintel/2,1.76,.093,lintel,.093);
        place(cyl,gold,u,lintel-.19,1.76,.101,.065,.101);
      }
      if(i===0||top)sign('黄鹤楼',2.07*s,h+lintel-.04,2.07*c,1.52,tower,'#ffcf59').rotation.y=angle;
      if(!i)continue;
      for(const height of [.16,.51])place(box,red,0,height,r,2*r,.075,.08);
      for(let j=-6;j<6;j++){
        const u=j*r/6,post=j%3===0;
        place(box,red,u,.29,r,post?.11:.04,post?.66:.43,.08);
        if(post)place(rock,gold,u,.65,r,.09,.1,.09);
      }
    }
  }
  cyl(gold,0,floors*storey+1.79,0,.045,1.05,.045,tower);
  for(let i=0;i<3;i++)ball(gold,0,floors*storey+1.55+i*.23,0,.2-i*.04,.15,.2-i*.04,tower);
  for(const side of [-1,1]){
    const u=side*1.58;
    cyl(wood,u,.64,2.53,.055,1.28,.055,tower);
    box('!#ffd375',u,1.24,2.53,.23,.32,.23,tower);
    box(jade,u,1.44,2.53,.38,.08,.38,tower);
    for(const v of [-2.9,2.86]){
      const a=side*3.1,b=elevation(x+a,z+v)-y;
      cyl(wood,a,b+.7,v,.11,1.65,.11,tower);
      for(let j=0;j<3;j++)rock(j===2?0xeeb239:0x629044,a+side*j*.31,b+1.35+j*.48,v,.97-j*.14,.87,.92,tower);
    }
  }
}

// The west gallery is narrow. Use the visitor's eye instead of pulling the
// chase camera through the upper storey or its overhanging eaves.
export function gallery(body){
  const p=body.position;
  let upstairs=false;
  function action(){
    if(upstairs)return '下楼';
    return Math.abs(p.x-x)<1.95&&p.z-z>2.8&&p.z-z<4.95?'登黄鹤楼':'';
  }
  const pitch=.32,eyeHeight=1.08;
  function visit(aspect){
    upstairs=!upstairs;
    if(!upstairs){
      body.rotation.y=0;
      p.set(entryX,elevation(entryX,entryZ)+.12,entryZ);
      return PI;
    }
    p.set(x-balconyRadius(floors-1)+.2,deck,z);
    // Place the TV tower's observation ring at one third of the viewport.
    // Invert perspective at the initial pitch only, leaving free look intact.
    const [tx,tz]=summits[0],dx=p.x-tx,dz=p.z-tz;
    const rise=(observationY-deck-eyeHeight)/Math.hypot(dx,dz);
    const third=aspect*Math.tan(63*PI/360)/3;
    const offset=Math.atan(third*cos(pitch));
    return atan2(dx,dz)-offset+Math.asin(third*sin(pitch)*rise*cos(offset));
  }
  return {action,visit,pitch,get active(){return upstairs},
    reset(){upstairs=false},
    move(dz){
      p.z=z+Math.max(-.62,Math.min(.62,p.z+dz-z));
      p.y=deck;
    },
    frame(camera,focus){
      camera.position.copy(focus);
      camera.position.y=deck+eyeHeight;
      body.visible=false;
    }
  };
}
