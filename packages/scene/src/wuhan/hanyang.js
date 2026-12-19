import {station,elevation,roadDistance,bridgeStart,summits,sea} from './ring.js';
import {islands,contains} from './layout.js';

const {sin,cos,PI,hypot}=Math;
const stone=0xe6d7b5,iron=0x345267,cream=0xfff4da;
const [tx,tz]=summits[0],base=elevation(tx,tz);
export const observationY=base+13;

function riverside(kit,walls){
  const {group,box,rod,cyl,ball}=kit;
  const bend=group();
  bend.name='汉阳弯道';
  // Follow the longer outside arc at roughly uniform spacing, even at the
  // tightest point. Keep a continuous walking strip inside the balustrade.
  let last;
  for(let s=-19;s<bridgeStart-.9;s+=.05){
    const {x,z,a}=station(s,3.32);
    if(last&&hypot(x-last.x,z-last.z)<.63)continue;
    const y=elevation(x,z)+.12;
    if(last){
      for(const h of [.18,.61])rod(h>.5?iron:stone,[last.x,last.y+h,last.z],[x,y+h,z],h>.5?.042:.075,bend);
      for(const t of [.33,.67]){
        box(iron,x+(last.x-x)*t,y+(last.y-y)*t+.39,z+(last.z-z)*t,.033,.42,.033,bend).rotation.y=-a;
      }
    }
    box(stone,x,y+.32,z,.13,.68,.13,bend).rotation.y=-a;
    box(iron,x,y+.69,z,.16,.06,.16,bend).rotation.y=-a;
    walls.push([x,z,.09,.09,y+.72]);
    last={x,z,y};
  }
  for(const s of [-17.5,-12,-8,-4,0,5.8]){
    const {x,z,a}=station(s,3.32),y=elevation(x,z)+.12;
    cyl(iron,x,y+1.48,z,.056,2.96,.056,bend);
    cyl(iron,x,y+.38,z,.1,.76,.1,bend);
    const u=x+.55*sin(a),v=z-.55*cos(a);
    rod(iron,[x,y+2.67,z],[u,y+3.01,v],.046,bend);
    ball(iron,u,y+3,v,.33,.09,.17,bend).rotation.y=PI/2-a;
    kit.scene.userData.lanterns.push(u,y+2.91,v);
    ball('!#ffe5a1',u,y+2.94,v,.28,.057,.14,bend).rotation.y=PI/2-a;
  }
  // Short planted retaining courses on the hill side of the bend.
  for(let s=-16;s<7;s+=.48){
    const {x,z,a}=station(s,-3.64),y=elevation(x,z);
    box(Math.floor(s)%2?0xb1a792:0xc8b998,x,y+.09,z,.49,.34,.41,bend).rotation.y=-a;
    kit.rock(sin(s*8)>.6?0x9ab644:0x478657,x,y+.34,z,.38,.27,.32,bend);
  }
}

function woodland(kit){
  const {rock,cyl,group}=kit;
  const hill=group(),{rim}=islands.find(i=>i.name==='汉阳');
  hill.name='龟山山林';
  // Scatter on the surveyed terrain with a local seed. Keep the bridge
  // approach clear and leave an apron around the tower's circular base.
  let seed=813;
  function random(){
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  const leaves=[0x246653,0x367955,0x58954c,0x78a94d,0x438557,0x9cb542,0xd58737];
  for(let i=0;i<210;i++){
    const a=i*2.4,r=2.5+Math.sqrt(i)*.68;
    const x=tx+cos(a)*r,z=tz+sin(a)*r*.87;
    const size=.8+random()*.74;
    if(!contains(rim,x,z)||roadDistance(x,z)<3.72+size||hypot(x-tx,z-tz)<2.35)continue;
    const y=elevation(x,z);
    cyl(0x654631,x,y+.42*size,z,.085,1.48*size,.085,hill);
    const tint=leaves[Math.floor(random()**1.3*leaves.length)];
    rock(tint,x,y+1.21*size,z,size,size*1.25,size,hill).rotation.y=a;
    rock(tint,x+.38*size,y+1.71*size,z-.16*size,size*.67,size*.94,size*.7,hill);
  }
  // Break up the sheer cut bank on the two exposed faces of Guishan.
  for(let j=1;j<=6;j++){
    const [x,z]=rim[j],[u,v]=rim[j+1],n=Math.ceil(hypot(u-x,v-z)/1.12);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,a=x+(u-x)*t,b=z+(v-z)*t;
      if(roadDistance(a,b)<4.7)continue;
      const h=elevation(a,b)-sea;
      for(const k of [.18,.56,.85]){
        const w=1.05+random()*.77;
        rock(k>.8?0x657853:random()<.5?0x667568:0x81826b,a,sea+h*k,b,w,h*.27,w*.9,hill).rotation.y=random()*PI;
      }
      rock(0x548241,a,sea+h,b,1.18,.65,1.23,hill);
      const tint=leaves[Math.floor(random()*5)];
      rock(tint,a,sea+h+.67,b,1.24,1.15,1.21,hill);
      if(random()>.4)rock(tint,a+.42,sea+h*.76,b-.19,1.51,1.26,1.42,hill);
    }
  }
}

export function hanyang(kit,walls){
  riverside(kit,walls);
  woodland(kit);
  const {T,group,cyl,box,ball}=kit;
  const tower=group(tx,base,tz);
  tower.name='龟山电视塔';
  walls.push([tx,tz,2,2,base+1.8],[tx,tz,.68,.68,observationY]);
  const glass=0x263e55,trim=0xa9b8bb;
  function band(y,r,h,color){
    cyl(color,0,y,0,r,h,r,tower);
  }
  band(.12,2.27,.28,stone);
  band(.47,2.07,.49,glass);
  band(.77,2.13,.18,cream);
  band(1.22,1.77,.8,glass);
  band(1.67,1.82,.13,cream);
  for(let i=0;i<24;i++){
    const a=PI*i/12;
    box(cream,2.03*sin(a),.48,2.03*cos(a),.09,.48,.1,tower).rotation.y=a;
  }
  const shaft=new T.Mesh(new T.CylinderGeometry(.38,.74,10.35,24),
    new T.MeshStandardMaterial({color:cream,emissive:0xff6949,roughness:.88}));
  shaft.name='Guishan shaft';
  shaft.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance*=mix(vec3(.36,2.9,11.),vec3(1.,.36,.36),smoothstep(.08,.8,vGuishan));');
    shader.vertexShader='varying float vGuishan;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vGuishan=position.y/10.35+.5;');
    shader.fragmentShader='varying float vGuishan;\n'+shader.fragmentShader;
  };
  shaft.position.y=6.875;
  shaft.receiveShadow=shaft.castShadow=true;
  tower.add(shaft);
  const ring=observationY-base;
  band(ring-1.08,.58,.26,trim);
  band(ring-.86,.81,.22,glass);
  for(let i=-2;i<=2;i++){
    const r=1.3-.09*i*i;
    band(ring+i*.35,r,.26,glass);
    band(ring+i*.35+.14,r+.05,.127,cream);
  }
  band(ring+.97,.67,.29,cream);
  band(ring+1.37,.39,.59,glass);
  band(ring+1.75,.53,.16,trim);
  band(ring+3,.23,2.52,cream);
  for(let i=0;i<9;i++)band(ring+4.36+i*.275,.092-i*.006,.28,i%2?cream:0xca4939);
  ball('!#ff4533',0,ring+6.66,0,.083,.083,.083,tower);
  const lights=group(0,0,0,tower);
  for(const i of [-1,0,1]){
    const r=1.36-.09*i*i;
    cyl('!#ff994d',0,ring+i*.35+.14,0,r,.088,r,lights);
  }
  cyl('!#ff6938',0,1.65,0,1.83,.082,1.83,lights);
  return sunlight=>{
    const night=T.MathUtils.smoothstep(1-sunlight,.04,.48);
    shaft.material.emissiveIntensity=night*.63;
    lights.visible=night>.36;
  };
}
