import {cream,white,gold,wood,steel,tau} from './palette.js';

const {PI,sin,cos,hypot,abs,atan2}=Math;
export const ballparkX=21.75;
const cx=ballparkX,cz=15,step=tau/44;
const navy=0x163775,blue=0x215cbb,trim=0xe2c3ad;
const radius=(x,z)=>hypot(x-cx,z-cz);

function fireworks(T,parent){
  const n=72,positions=new T.BufferAttribute(new Float32Array(n*3),3);
  const colors=new T.BufferAttribute(new Float32Array(n*3),3);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',positions);
  geometry.setAttribute('color',colors);
  const material=new T.PointsMaterial({vertexColors:true,transparent:true,size:.16,depthWrite:false});
  const sparks=new T.Points(geometry,material);
  parent.add(sparks);
  sparks.visible=false;
  sparks.frustumCulled=false;
  for(let i=0;i<n;i++){
    const tint=new T.Color([0xffcd59,0xff6361,0x71ddff][Math.floor(i/24)]);
    colors.setXYZ(i,tint.r,tint.g,tint.b);
  }
  return age=>{
    sparks.visible=age<2.3;
    if(!sparks.visible)return;
    material.opacity=Math.min(1,2.3-age);
    for(let i=0;i<n;i++){
      const burst=Math.floor(i/24),a=i*2.4,t=age-burst*.34;
      const r=1.95*(1-Math.exp(-2*Math.max(t,0)));
      const h=(i%24)/12-1,d=r*Math.sqrt(1-h*h);
      positions.setXYZ(i,3*(burst-1)+cos(a)*d,8+Math.min(0,t)*7+r*h-1.58*t*t,sin(a)*d);
    }
    positions.needsUpdate=true;
  };
}

// Spherical lunes rotate about the foul-side pivots in local space. Squash
// the assembly afterwards so that the ribs always follow the same ellipse.
function canopy({T,group,animate}){
  const dome=group(cx,3.72,cz);
  dome.scale.y=.51;
  dome.name='SkyDome';
  const leaves=[];
  const paint=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true});
  for(let k=0;k<4;k++){
    const leaf=group(0,0,0,dome);
    leaves.push(leaf);
    const pos=[],colors=[];
    function quad(a,b,c,d,color){
      const tint=new T.Color(color);
      for(const v of [a,b,c,a,c,d]){
        pos.push(...v);
        colors.push(tint.r,tint.g,tint.b);
      }
    }
    const radius=5.76+k*.24;
    function point(i,j,offset=0){
      const u=(i-16)*PI/32,v=(k+j/10)*PI/4;
      const r=radius+offset;
      return [r*sin(u),r*cos(u)*sin(v),r*cos(u)*cos(v)];
    }
    for(let i=0;i<32;i++){
      const strip=(a,b,y,h,c)=>quad(point(i,a,y),point(i+1,a,y),point(i+1,b,h),point(i,b,h),c);
      for(let j=0;j<10;j++){
        strip(j,j+1,0,0,[0xf5f2f6,0xfbf1e9,0xe5e8f4,0xf2eff6][(j+3*i)%4]);
      }
      for(const edge of [0,10]){
        const inner=edge===0?.36:9.64;
        strip(edge,inner,.11,.11,white);
        strip(inner,inner,.11,0,0xbcc5dc);
        strip(edge,edge,.11,-.11,cream);
        strip(edge,inner,-.11,-.11,steel);
      }
      // Follow the shell curvature. A single flat chord cut through the
      // neighbouring leaf as the roof retracted.
      if(i%2===0)for(let j=0;j<10;j++)strip(j,j+1,-.04,-.04,0xe2d7c9);
      // Open-web arch visible from the diamond.
      strip(9.7,10,-.39,-.39,steel);
      strip(10,10,-.39,-.32,0xa9b6cb);
      // Butt the diagonals against the two flanges without overlapping
      // their faces on the same radial plane.
      const h=i%2?-.32:-.18,d=i%2?-.18:-.32;
      quad(point(i,10,h),point(i+1,10,d),point(i+1,10,d+.07),point(i,10,h+.07),steel);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,paint);
    mesh.castShadow=mesh.receiveShadow=true;
    leaf.add(mesh);
  }
  const celebrate=fireworks(T,group(cx,0,cz-2));
  let opening=1,target=1,auto=true,last,elapsed=0,age=Infinity;
  function place(value){
    opening=value;
    // Leave narrow exposed bands between the four nested panels, keeping
    // the fully open profile below 0.94 radians above the home gate.
    leaves.forEach((leaf,i)=>leaf.rotation.x=i*(PI/4-.05)*value);
  }
  place(1);
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  animate.push(t=>{
    const dt=last==null?0:Math.max(0,t-last);
    last=t;
    if(reduced?.matches){
      if(!auto)place(target);
      celebrate(age=Infinity);
      return;
    }
    const wasOpen=opening===1;
    if(auto){
      elapsed=(elapsed+dt)%150;
      target=elapsed<60||elapsed>=135?1:0;
      const fraction=elapsed<60?1:elapsed<75?(75-elapsed)/15:elapsed<135?0:(elapsed-135)/15;
      if(fraction!==opening)place(fraction);
    }else if(target!==opening){
      place(opening+Math.sign(target-opening)*Math.min(dt/15,abs(target-opening)));
    }
    if(!wasOpen&&opening===1)age=0;
    else age+=dt;
    celebrate(age);
  });
  function drive(to,instant){
    auto=false;
    target=to;
    if(instant||reduced?.matches)place(target);
  }
  return {
    toggle:instant=>drive(1-target,instant),
    open:instant=>drive(1,instant),
    reset(){auto=true;elapsed=0;target=1;place(1);celebrate(age=Infinity)},
    get opening(){return opening},
    get openingTarget(){return target}
  };
}

function diamond({T,scene,box,cyl}){
  // Clip each mowing stripe to the arc of the warning track.
  const vertices=[],colors=[];
  const turf=3.76;
  const edge=x=>Math.sqrt(Math.max(0,turf*turf-x*x));
  for(let i=0;i<96;i++){
    const a=turf*(i/48-1),b=turf*((i+1)/48-1);
    const color=new T.Color(i%8<4?0x89c33d:0x64aa38);
    for(const [x,z] of [[a,-edge(a)],[a,edge(a)],[b,edge(b)],[a,-edge(a)],[b,edge(b)],[b,-edge(b)]]){
      vertices.push(cx+x,.06,cz+z);
      colors.push(color.r,color.g,color.b);
    }
  }
  // Rounded infield cutout swept between the two foul lines.
  const clay=0xe99252,home=17.65,mound=16.05;
  const dirt=new T.Color(clay);
  for(let j=0;j<32;j++){
    vertices.push(cx,.064,home);
    for(const index of [j+1,j]){
      const a=(index-16)*PI/64;
      vertices.push(cx+3.58*sin(a),.064,home-3.58*cos(a));
    }
    for(let k=0;k<3;k++)colors.push(dirt.r,dirt.g,dirt.b);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const field=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true}));
  field.receiveShadow=true;
  scene.add(field);
  cyl(0xbd673b,cx,.027,cz,4.14,.054,4.14);
  box(0x81bc39,cx,.069,mound,1.71,.006,1.71).rotation.y=PI/4;
  cyl(clay,cx,.075,home,.54,.022,.54);
  cyl(clay,cx,.09,mound,.39,.04,.39);
  box(white,cx,.115,mound,.16,.016,.053);
  for(const side of [-1,1]){
    box(white,cx+side*1.89,.088,home-1.89,.031,.008,5.35).rotation.y=-side*PI/4;
    for(const offset of [.15,.39])box(white,cx+side*offset,.094,home,.018,.008,.52);
    for(const offset of [-.26,.26])box(white,cx+side*.27,.094,home+offset,.26,.008,.018);
    cyl(gold,cx+side*3.82,.96,home-3.82,.024,1.92,.024);
  }
  for(const [x,z] of [[0,home],[1.6,mound],[-1.6,mound],[0,home-3.2]])
    box(white,cx+x,.096,z,.16,.037,.16).rotation.y=PI/4;
}

function marquee({T,scene,sign,box}){
  // A recessed control panel at eye level on the entrance tunnel wall.
  const a=-PI/2+1.5*step;
  const panel=(color,r,y,w,h,offset=0)=>{
    box(color,cx+r*sin(1.5*step)+offset*sin(a),y,cz+r*cos(1.5*step)+offset*cos(a),
      w,h,.041).rotation.y=a;
  };
  panel(steel,5.34,1.34,.84,.62,.066);
  panel(blue,5.34,1.28,.73,.37,.086);
  panel(gold,5.18,1.28,.19,.19,.119);
  panel('!#90ebcd',5.5,1.28,.19,.19,.119);
  const control=sign('ROOF',cx+5.34*sin(1.5*step)+.1*sin(a),1.54,
    cz+5.34*cos(1.5*step)+.1*cos(a),.76);
  control.rotation.y=a;
  // Bend the lettering to the same radius as the tiled parapet.
  const title=sign('ROGERS CENTRE',cx,3.04,cz,5.46,scene,'#e31c27');
  const canvas=title.material.map.image;
  const ctx=canvas.getContext('2d');
  ctx.clearRect?.(0,0,512,96);
  ctx.fillStyle='#b82124';
  ctx.fillText('ROGERS CENTRE',256,71,490);
  title.material.transparent=true;
  title.geometry.dispose();
  title.geometry=new T.PlaneGeometry(5.46,1.02,36);
  const pos=title.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const a=pos.getX(i)/6.83;
    pos.setXYZ(i,sin(a)*6.83,pos.getY(i),cos(a)*6.83);
  }
  const z=10.71;
  box(navy,cx,2.11,z-.13,3.91,1.9,.23);
  box(cream,cx,3.18,z-.14,4.02,.26,.4);
  for(const k of [-1,1]){
    box(steel,cx+k*1.87,1.66,z-.22,.14,3.2,.28);
    box(gold,cx+k*1.88,2.12,z+.01,.035,1.76,.05);
    for(let i=0;i<6;i++)box(i%3===1?gold:0x2487ad,cx+2.09*k,1.14+.31*i,z-.18,.32,.275,.17);
  }
  for(let i=-7;i<=7;i++)box('!#fff1cb',cx+.24*i,3.06,z+.08,.15,.047,.12);
  const screen=sign('TORONTO',cx,2.12,z,3.56);
  const map=screen.material.map;
  map.image.height=224;
  screen.scale.y=224/96;
  function score(hits,pitches){
    const ctx=map.image.getContext('2d');
    ctx.textAlign='center';
    ctx.fillStyle='#10469b';ctx.fillRect(0,0,512,224);
    ctx.fillStyle='#092760';ctx.fillRect(8,64,496,150);
    ctx.fillStyle='#fff';ctx.font='900 42px sans-serif';ctx.fillText('ROGERS CENTRE',256,49);
    ctx.font='bold 30px sans-serif';ctx.fillStyle='#ffda72';
    ctx.fillText('HITS',133,105);ctx.fillText('PITCHES',379,105);
    ctx.fillStyle='white';ctx.font='900 99px sans-serif';
    ctx.fillText(String(hits),133,196);ctx.fillText(String(pitches),379,196);
    map.needsUpdate=true;
  }
  score(0,0);
  return score;
}

// Four bays per section, with two interrupted by the centre-field board
// and an open passage at the south end. The aisle dimensions here also
// drive the radial walk surface below.
function bowl({box,group,animate}){
  const fans=group(cx,0,cz);
  fans.name='Grandstand crowd';
  let seed=248;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let i=-21;i<=22;i++){
    const angle=i*step;
    const gate=abs(i)<=1,aisle=abs(i)%4===2&&abs(i)!==22;
    const tower=abs(i)%11===4||abs(i)%11===7;
    function bay(c,r,y,w,h,d,lateral=0,a=angle){
      return box(c,cx+r*sin(a)+lateral*cos(a),y,cz+r*cos(a)-lateral*sin(a),w,h,d);
    }
    function panel(c,r,y,w,h,d,lateral=0,a=angle){
      const p=bay(c,r,y,w,h,d,lateral,a);
      p.rotation.y=a;
      return p;
    }
    // Limestone piers set forward of the curtain wall. Recessed
    // clerestories repeat the lantern colours of the gatehouses.
    if(!gate){
      panel(cream,6.54,1.74,.18,3.48,.38,-.47);
      panel(steel,6.45,1.52,.96,3.04,.12);
      const plane=tower?6.79:6.55;
      if(tower){
        panel(trim,6.64,1.85,.95,3.7,.43);
        for(const d of [-.44,.44])panel(cream,plane+.07,1.89,.12,3.78,.25,d);
        panel(white,6.59,3.78,1.05,.18,.86);
      }
      for(let j=0;j<(tower?6:4);j++){
        const c=tower&&j<4||j===0&&i%3===0?gold:[0x18638e,0x288eb3,0x4dbbd0,0x147598][j%4];
        panel(c,plane+.027,.34+j*.57,.81,.55,.13);
        panel(steel,plane+.1,.065+j*.57,.84,tower?.06:.028,.04);
      }
      for(const l of [-.143,.143])panel(steel,plane+.1,tower?1.74:1.18,.022,tower?3.44:2.28,.035,l);
      if(!tower)panel(trim,6.56,.09,.97,.18,.29);
    }else{
      panel(gold,6.51,2.35,.96,.39,.16);
      panel(steel,6.61,2.34,.029,.39,.05);
      panel(steel,6.61,2.12,.96,.09,.05);
      panel(cream,5.41,2.53,1,.14,2.63);
      panel('!#fff4bc',5.4,2.448,.082,.024,2.12);
      if(i){
        panel(steel,6.46,1.05,.29,2.1,.18,.29*i);
        panel(gold,6.57,1.05,.2,1.97,.07,.29*i);
        panel(blue,6.61,1.05,.21,.12,.04,.29*i);
      }
    }
    if(!tower){
      panel(trim,6.49,2.99,.99,1.21,.42);
      for(let j=0;j<2;j++)panel(cream,6.72,2.73+j*.525,.955,.513,.104);
      panel(white,6.48,3.59,.99,.12,.71);
    }
    panel(steel,6.07,3.44,.95,.18,.58);
    panel(cream,6.09,3.598,.92,.14,.65);
    if(i%2===0){
      panel(steel,5.82,3.38,.67,.27,.22);
      for(let j=0;j<6;j++)for(const y of [3.32,3.44]){
        panel('!#fff4d0',5.70,y,.08,.084,.035,(j-2.5)*.101);
      }
    }
    if(gate)continue;
    // End walls and guards stop the concourse at the gate.
    if(abs(i)===2){
      const a=Math.sign(i)*step*1.5;
      panel(cream,5.26,1.24,.085,2.48,2.43,0,a);
      panel(blue,5.20,.47,.13,.91,2.31,0,a);
    }
    panel(0xafabb0,5.64,.60,.86,1.2,.72);
    panel(0xf6c381,5.35,1.202,.79,.015,.06);
    if(aisle){
      for(let j=0;j<8;j++){
        const r=4.06+(j+.5)*.155,h=.06+.1425*(j+1);
        panel(trim,r,h/2,r*.145,h,.16);
        panel(cream,r-.073,h-.01,r*.145,.025,.021);
      }
    }else{
      panel(navy,4.04,.22,.61,.44,.15);
      panel(gold,4,.437,.585,.037,.079);
      panel(steel,5.34,1.47,.78,.036,.035);
      for(const s of [-1,1])panel(steel,5.34,1.32,.028,.3,.028,s*.32);
    }
    for(let row=0;row<7;row++){
      const upper=row>=4;
      if(!upper&&aisle)continue;
      const r=upper?5.99+.165*(row-4):4.22+.31*row;
      const h=upper?1.54+.34*(row-4):.34+.235*row;
      const w=r*.143;
      panel(upper?navy:blue,r,h/2,w*1.04,h,upper?.183:.33);
      if(upper&&aisle)continue;
      panel(0x4688dd,r-.044,h+.019,w-.02,.048,.14);
      for(let j=0;j<3;j++){
        const d=(j-1)*w/3;
        panel(j%2?0x164791:0x1c59ba,r+.063,h+.093,w/3-.013,.186,.055,d).rotation.x=.12;
        if(random()>.49||(!upper&&abs(i)>18))continue;
        const shirt=[0xf6f1e5,0xf54037,0x3a91ee,0x133ea6,0xffb33c][Math.floor(random()*5)];
        const skin=[0xffb57f,0xda8853,0x8f4a34][Math.floor(random()*3)];
        const y=h+.117;
        function fan(c,dy,size,height,offset){
          const x=(r+offset)*sin(angle)+d*cos(angle),z=(r+offset)*cos(angle)-d*sin(angle);
          box(c,x,y+dy,z,size,height,size,fans).rotation.y=angle;
        }
        fan(shirt,0,.116,.151,-.051);
        fan(skin,.114,.085,.094,-.055);
        fan(random()<.5?0x422732:shirt,.166,.096,.038,-.059);
      }
    }
    panel(steel,6.32,2.89,.94,.66,.11);
    panel(cream,6.3,2.56,.945,.126,.32);
    panel(gold,6.2,2.79,.58,.101,.076);
    panel(trim,6.21,2.97,.095,.94,.18,.415);
  }
  animate.push(t=>{fans.position.y=.009*sin(t*4.5)});
}

function promenade({tree,box,lamp,block,rock,cyl}){
  for(const side of [-1,1]){
    const x=cx+side*3.55,z=23.14;
    cyl(cream,x,.103,z,1.24,.205,1.24);
    cyl(0x8cba38,x,.214,z,1.13,.048,1.13);
    tree(x,z,.88,false,.22);
    block(x,z,1.91,1.91);
    for(let i=0;i<18;i++){
      const a=i*tau/18;
      const px=x+.86*cos(a),pz=z+.86*sin(a);
      rock(i%2?0x469349:0x80aa3b,px,.36,pz,.285,.22,.25);
      for(let j=-1;j<=1;j++){
        rock([0xf65f95,0xffda55,white][Math.floor(i/3)%3],px+j*.12,.53+.05*cos(i+j),pz+.1*sin(i+j),.103,.09,.1);
      }
    }
    lamp(cx+side*1.76,22.32);
    lamp(cx+side*4.98,23.94);
    for(const d of [-.57,.57]){
      box(steel,x+d,.19,z+1.54,.079,.38,.43);
      box(steel,x+d,.44,z+1.31,.079,.74,.087);
    }
    for(let j=0;j<3;j++){
      box(wood,x,.398,z+1.39+j*.146,1.55,.066,.123);
      box(wood,x,.54+.137*j,z+1.319,1.55,.113,.082);
    }
    block(x,z+1.54,1.51,.4);
  }
}

export function stadium(api){
  const {paths,barriers}=api;
  const roof=canopy(api);
  diamond(api);
  bowl(api);
  promenade(api);
  const score=marquee(api);
  const gate=a=>a<.157;
  const stairs=a=>a<21.5*step&&abs((a/step)%4-2)<.42;
  barriers.push((x,z)=>{
    const r=radius(x,z);
    if(r>6.99||r<3.95)return false;
    const a=abs(atan2(x-cx,z-cz));
    if(gate(a))return false;
    if(a<.253||r>5.765)return true;
    return r<5.36&&!stairs(a);
  });
  paths.push((x,z)=>{
    const r=radius(x,z);
    if(r>6.78)return null;
    if(r<=4.06||gate(abs(atan2(x-cx,z-cz))))return .06;
    if(r>=5.30)return 1.2;
    return .06+.1425*Math.ceil((r-4.06)/.155);
  });
  // Use the second radial aisle. The first faces past the tall tunnel
  // return and cuts off home plate at the lower, seated eye height.
  const a=6*step;
  const seat=[cx+5.6*sin(a),cz+5.6*cos(a),a];
  return Object.assign(roof,{
    destinations:{'Home plate':[cx,17.65,0],'Stadium seat':seat},
    home:[cx,17.65],mound:[cx,16.05],seat,score,
    field:(x,z)=>radius(x,z)<3.95
  });
}
