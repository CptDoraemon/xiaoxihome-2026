import {upper} from './highlands.js';
import {pad,guards} from './valley-trails.js';
import {fallsRegion} from './regions.js';
import {trailSign} from './trail-signs.js';

const {PI,sin,cos,atan2,hypot}=Math;
const red=0xdc322e,white=0xfff7e5,trim=0x263643,metal=0x85969c,amber=0xffb735;
const wrap=a=>atan2(sin(a),cos(a));
export const tourSeconds=107;

function landingSite(api){
  const {group,box,rod,cyl,cone}=api;
  const g=group(pad.x,pad.y,pad.z);
  g.name='Falls heliport';
  cyl(0x524842,0,-1.85,0,6.32,3.47,6.32,g);
  cyl(0xcc985a,0,-.17,0,6.69,.24,6.69,g);
  cyl(0x475356,0,-.09,0,6.6,.18,6.6,g);
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    box(amber,4.75*sin(a),.015,4.75*cos(a),.91,.022,.17,g).rotation.y=a;
    if(i%4===0&&i!==24){
      cyl(trim,6.15*sin(a),.087,6.15*cos(a),.135,.18,.135,g);
      cyl('!#ffdb7d',6.15*sin(a),.21,6.15*cos(a),.103,.081,.103,g);
    }
  }
  for(const k of [-1,1])box(white,1.32*k,.014,0,.62,.023,4.3,g);
  box(white,0,.014,0,2.02,.023,.6,g);
  // The striped windsock sits outside the rotor disk.
  rod(metal,[4,0,-4.3],[4,3.84,-4.3],.049,g);
  for(let i=0;i<5;i++){
    const r=.27-.03*i;
    rod(i%2?white:red,[4+i*.32,3.72-i*.07,-4.3],[4.32+i*.32,3.65-i*.07,-4.3],r,g);
  }
  cone('!#ff6054',4,3.94,-4.3,.1,.18,.1,g);
  trailSign(api,g,'Falls Tour',-5.66,1.42,1.75,-PI/2,1.65);
}

// Instruments face the occupants. Bake the markings once, then move only
// the small position light on the route display during the tour.
function instruments(api,inside,route){
  const {group,box,rod,cyl,ball,placard}=api;
  const charcoal=0x162536,edge=0x425c69;
  const panel=group(-.364,1.102,1.347,inside);
  panel.rotation.set(-.32,PI-.22,0,'YXZ');
  box(charcoal,0,0,-.057,.92,.454,.14,panel);
  box(edge,0,.225,-.04,.93,.031,.225,panel);
  box(trim,0,-.06,-.13,.86,.451,.18,panel);
  for(const side of [-1,1]){
    box(edge,.448*side,0,.021,.029,.427,.044,panel);
    for(const k of [-1,1])ball(metal,.448*side,.177*k,.042,.01,.01,.006,panel);
  }
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=320;
  const c=canvas.getContext('2d');
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const text=(s,x,y,size,color='#e9faf5')=>{
    c.fillStyle=color;c.font='bold '+size+'px monospace';c.fillText(s,x,y);
  };
  rect('#111c26',0,0,768,320);
  rect('#253748',0,0,768,46);
  text('C–XFLS',18,34,30);
  text('NIAGARA   /   VFR',275,32,24,'#68ebd4');
  text('NAV',675,32,24,'#ffb64e');
  rect('#347eae',16,60,271,106);
  rect('#916139',16,166,271,95);
  rect('#eff7ff',16,164,271,4);
  for(let i=-4;i<=4;i++){
    const length=i%2?43:82;
    rect('#e3f8ff',151-length/2,164+21*i,length,3);
  }
  rect('#ffc755',45,152,78,8);rect('#ffc755',179,152,78,8);
  rect('#ffc755',146,148,10,16);
  for(let i=0;i<3;i++){
    const x=316+i*55;
    rect('#344852',x,62,36,190);
    rect('#56daa8',x,93,36,113);
    rect('#ffc14c',x,74,36,19);
    for(let j=0;j<11;j++)rect('#14242e',x,71+j*16,16,3);
    rect('#ffffff',x-4,118+17*i,44,7);
  }
  text('ATTITUDE',19,298,23);text('N1  TQ  RPM',309,298,22);
  rect('#113b3b',482,60,269,201);
  const xy=(x,z)=>[628+(x+216)*.72,96+z*.544];
  for(let z=-50;z<300;z++){
    const [u,r]=z>=32?upper(z):[-216,17+Math.max(0,(z+50)*.4)];
    const [x,y]=xy(u-r,z);
    rect('#166c95',x,y,r*1.44,1.5);
  }
  c.beginPath();c.moveTo(...xy(-266,32));c.bezierCurveTo(...xy(-266,72),...xy(-166,72),...xy(-166,32));
  c.strokeStyle='#b5fff7';c.lineWidth=7;c.stroke();
  c.beginPath();
  for(let i=0;i<=80;i++){
    const p=route.getPoint(i/80);
    const q=xy(p.x-fallsRegion.dx,p.z-fallsRegion.dz);
    if(i)c.lineTo(...q);else c.moveTo(...q);
  }
  c.strokeStyle='#ffc055';c.lineWidth=4;c.stroke();
  text('FALLS TOUR',496,299,23,'#68ebd4');
  placard(canvas,0,.021,.021,.83,panel);
  for(let i=0;i<9;i++){
    const x=-.37+i*.092;
    box(i===7?red:metal,x,-.187,.028,.057,.041,.055,panel);
    box(i===7?'!#ff925a':'!#7ae2df',x,-.165,.056,.027,.009,.006,panel);
  }
  const dot=ball('!#fff27b',0,0,.028,.011,.011,.006,panel);
  rod(trim,[-.42,.612,.83],[-.47,1.195,.95],.035,inside);
  box(charcoal,-.47,1.19,.95,.078,.16,.092,inside).rotation.x=-.25;
  ball(red,-.47,1.274,.95,.026,.016,.025,inside);
  // Low padded sills, emergency handles, footwell and headset cable.
  for(const k of [-1,1]){
    box(charcoal,k*.943,.825,.42,.086,.46,1.27,inside);
    box(edge,k*.93,1.051,.42,.102,.048,1.29,inside);
    rod(amber,[k*.883,.98,.68],[k*.883,.98,.94],.023,inside);
    for(const z of [.68,.94])rod(trim,[k*.886,.98,z],[k*.93,.98,z],.032,inside);
    box(0x39414a,.412+k*.139,.6,1.077,.23,.04,.346,inside).rotation.x=-.23;
    for(let j=0;j<4;j++)box(metal,.412+k*.139,.605+j*.017,.965+j*.071,.212,.019,.023,inside);
    ball(0x293d55,.42+k*.131,.952,.727,.124,.121,.211,inside);
    box(edge,k*.74,2.291,.546,.17,.088,1.407,inside);
    rod(trim,[k*.94,1.02,1.04],[k*.87,2.29,1.09],.027,inside);
  }
  rod(trim,[-.22,1.74,.46],[-.17,1.63,.686],.013,inside);
  rod(trim,[-.17,1.63,.686],[-.352,1.631,.779],.013,inside);
  ball(charcoal,-.352,1.631,.779,.051,.039,.031,inside);
  return position=>{
    const [x,y]=xy(position.x-fallsRegion.dx,position.z-fallsRegion.dz);
    dot.position.x=(x/768-.5)*.83;
    dot.position.y=.021+(.5-y/320)*.83*320/768;
  };
}

// Loft the paint and glazing from the same stations. The origin is on
// the cabin centreline and +Z runs toward the nose. Each station gives
// longitudinal position, half width, keel and crown height.
function cabinShell(T,parent){
  const stations=[
    [-2.64,.225,1.285,1.85],[-2.19,.542,.976,2.02],
    [-1.58,.877,.593,2.264],[-1.08,1.02,.414,2.39],
    [-.24,1.098,.326,2.445],[.54,1.058,.355,2.383],
    [1.12,.942,.437,2.19],[1.59,.748,.562,1.916],
    [1.908,.47,.736,1.625],[2.066,.228,.902,1.404],
    [2.118,0,1.143,1.143]
  ];
  const steps=4,around=40,door=4*steps;
  function section(t){
    const i=Math.min(stations.length-2,Math.floor(t)),u=t-i;
    const a=stations[i],b=stations[i+1];
    return a.map((v,j)=>{
      const m=(b[j]-(stations[i-1]||a)[j])*.5;
      const n=((stations[i+2]||b)[j]-v)*.5;
      return v+(b[j]-v)*u*u*(3-2*u)+u*(1-u)*((1-u)*m-u*n);
    });
  }
  function point([z,w,low,high],angle,k=1,offset=0){
    const a=angle*2*PI/around;
    const round=v=>Math.sign(v)*Math.abs(v)**.83;
    return new T.Vector3(k*(w+offset)*round(cos(a)),
      (low+high)*.5+((high-low)*.5+offset)*round(sin(a)),z);
  }
  const vertices=[],faces=[],colors=[],glass=[];
  const rows=(stations.length-1)*steps;
  for(let i=0;i<=rows;i++){
    const s=section(i/steps);
    for(let j=0;j<around;j++){
      vertices.push(...point(s,j).toArray());
      if(!i)continue;
      const u=i*around+j,v=i*around+(j+1)%around;
      const side=j<10?j:j<30?19-j:j-40;
      const glazed=i>door&&side>=-3&&(side<5||i>6*steps);
      const triangles=[u-around,v-around,v,u-around,v,u];
      if(glazed)glass.push(...triangles);
      else{
        faces.push(...triangles);
        const paint=side>=5||side< -4?red:side===-4?white:
          i<=door&&side===-2?red:white;
        const color=new T.Color(paint);
        for(let p=0;p<6;p++)colors.push(color.r,color.g,color.b);
      }
    }
  }
  // Close the aft ring where the tapered boom enters the fuselage.
  const hub=vertices.length/3;
  vertices.push(0,1.568,stations[0][0]);
  const aft=new T.Color(red);
  for(let j=0;j<around;j++){
    faces.push(hub,(j+1)%around,j);
    for(let p=0;p<3;p++)colors.push(aft.r,aft.g,aft.b);
  }
  // Smooth across the paint boundaries, then give each face its own
  // livery colour without blending the white stripe into the red belly.
  const surface=new T.BufferGeometry();
  surface.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  surface.setIndex([...faces,...glass]);
  surface.computeVertexNormals();
  surface.setIndex(faces);
  const shell=surface.toNonIndexed();
  shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const hull=new T.Mesh(shell,new T.MeshStandardMaterial({vertexColors:true,roughness:.48,side:T.DoubleSide}));
  hull.name='Cabin shell';
  parent.add(hull);
  surface.setIndex(glass);
  parent.add(new T.Mesh(surface,new T.MeshStandardMaterial({color:0x4898b4,
    transparent:true,opacity:.26,roughness:.18,depthWrite:false,side:T.DoubleSide})));

  const rubber=new T.MeshStandardMaterial({color:trim});
  function seal(points,radius){
    const path=new T.CatmullRomCurve3(points);
    parent.add(new T.Mesh(new T.TubeGeometry(path,points.length*2,radius,6,false),rubber));
  }
  for(const k of [-1,1]){
    // Wrap the lower edge of the canopy and the two door pillars.
    seal(Array.from({length:rows-door+1},(_,i)=>point(section(4+i/steps),-3,k)),.024);
    for(const t of [4,6])seal(Array.from({length:9},(_,i)=>point(section(t),i-3,k)),t===4?.042:.027);
    // A rounded quarter window follows the curvature of the rear shell.
    const patch=[],indices=[];
    for(let i=0;i<=28;i++){
      const a=2*PI*i/28;
      const square=v=>Math.sign(v)*Math.abs(v)**.59;
      const y=1.83+2.18*square(sin(a));
      for(const r of [0,.5,1])patch.push(...point(section(3.21+.604*r*square(cos(a))),1.83+(y-1.83)*r,k,.016).toArray());
      if(i)for(let j=0;j<2;j++){
        const u=3*i+j;
        indices.push(u-3,u,u+1,u-3,u+1,u-2);
      }
    }
    const pane=new T.BufferGeometry();
    pane.setAttribute('position',new T.Float32BufferAttribute(patch,3));
    pane.setIndex(indices);
    pane.computeVertexNormals();
    parent.add(new T.Mesh(pane,new T.MeshStandardMaterial({color:0x254859,roughness:.25,side:T.DoubleSide})));
  }
}

// Separate bolsters frame a recessed cushion and an open shoulder slot.
function bucketSeat({group,box,rod},parent,x){
  const seat=group(x,0,0,parent);
  seat.name=x>0?'Passenger bucket':'Pilot bucket';
  const pad=0x53697c;
  box(trim,0,.754,.39,.59,.3,.58,seat);
  box(pad,0,.91,.41,.51,.098,.66,seat);
  box(trim,0,1.265,.026,.55,.756,.115,seat).rotation.x=-.12;
  box(pad,0,1.246,.096,.48,.576,.077,seat).rotation.x=-.12;
  for(const k of [-1,1]){
    box(trim,k*.294,.963,.375,.09,.171,.63,seat);
    rod(trim,[k*.29,.98,.15],[k*.264,1.56,.061],.064,seat);
    rod(metal,[k*.144,1.61,-.022],[k*.144,1.78,-.042],.018,seat);
    box(amber,k*.294,1.05,.511,.051,.01,.142,seat);
  }
  box(trim,0,1.825,-.047,.456,.217,.166,seat);
  box(pad,0,1.824,.035,.367,.159,.052,seat);
}

function airframe(api){
  const {T,group,box,ball,cyl,rod}=api;
  const v=group(),outer=group(0,0,0,v),inside=group(0,0,0,v);
  v.name='Niagara helicopter';
  const rotor=group(0,2.89,-.14,outer),tail=group(.18,1.81,-5.17,outer);
  // Open passenger bubble, +Z forward. The pilot and instruments are
  // shared between both views.
  for(const k of [-1,1]){
    const x=.91*k;
    rod(trim,[x,.093,-1.56],[x,.093,1.28],.077,outer);
    rod(trim,[x,.093,1.28],[x,.26,1.71],.077,outer);
    for(const z of [-.93,.85])rod(metal,[x,.12,z],[k*.57,.62,z],.063,outer);
    rod(red,[k*.99,.83,-.24],[k*.96,2.14,-.24],.056,inside);
    box(white,k*.099,2.25,-5.17,.019,.52,.475,outer).rotation.x=-.34;
    // Door handles, step and the pilot's seat.
    box(trim,k*1.014,.815,.14,.069,.057,.25,outer);
    bucketSeat(api,v,k*.46);
    ball(trim,k*.39,2.36,-.77,.26,.25,.64,outer);
    cyl(metal,k*.39,2.34,-1.31,.18,.44,.18,outer).rotation.x=PI/2;
    cyl(trim,k*.39,2.34,-1.54,.145,.05,.145,outer).rotation.x=PI/2;
  }
  cabinShell(T,outer);
  box(trim,0,1.394,-.222,1.68,1.47,.035,v);
  box(trim,0,.575,.54,1.76,.054,1.59,outer);
  ball('!#ffe8a9',0,.878,2.015,.116,.071,.058,outer);
  for(const k of [-1,1])box(k<0?'!#28f49f':'!#ff493e',k*1.042,1.85,-.24,.09,.071,.109,v);
  box(trim,-.44,1.1,1.35,.8,.48,.28,outer).rotation.x=-.21;
  ball(0x263949,-.45,1.31,.426,.28,.4,.25,v);
  ball(white,-.45,1.78,.48,.245,.255,.26,v);
  ball(0x162d39,-.45,1.79,.621,.24,.15,.172,v);
  for(const x of [-.68,-.22]){
    ball(trim,x,1.75,.46,.065,.112,.103,v);
    rod(trim,[x,1.41,.48],[x,1.18,.99],.084,v);
  }
  // A seated version of the visitor for the exterior view only.
  const passenger=group(.43,.92,.42,outer);
  passenger.visible=false;
  ball(0xffb317,0,.32,0,.24,.32,.21,passenger);
  ball(0x30202b,0,.67,-.022,.242,.23,.236,passenger);
  ball(0xffae6c,0,.65,.089,.21,.19,.19,passenger);
  ball(0xe33319,0,.819,.018,.253,.173,.254,passenger);
  cyl(0xc5311b,0,.78,.018,.258,.085,.258,passenger);
  for(const k of [-1,1]){
    ball(trim,k*.087,.667,.259,.024,.032,.024,passenger);
    rod(amber,[k*.204,.45,0],[k*.238,.194,.298],.081,passenger);
    rod(trim,[k*.11,.065,.02],[k*.11,.08,.433],.1,passenger);
  }
  // Red tail boom with a white flash, stabilizer, fin and anti-torque rotor.
  // Taper the boom into the tail, with two painted bands.
  const boom=new T.Group();
  boom.position.set(0,1.698,-3.85);
  boom.rotation.x=-PI/2+.102;
  outer.add(boom);
  const shaft=new T.Mesh(new T.CylinderGeometry(.116,.312,2.91,20),
    new T.MeshStandardMaterial({color:red,roughness:.46}));
  boom.add(shaft);
  for(const y of [.03,.39]){
    const r=.218-y*.196/2.91;
    const band=new T.Mesh(new T.CylinderGeometry(r-.006,r+.006,.176,20,1,true),
      new T.MeshStandardMaterial({color:white}));
    band.position.y=y;
    boom.add(band);
  }
  box(red,0,1.76,-4.39,2.18,.105,.41,outer);
  box(red,0,2.05,-5.1,.19,1.63,.46,outer).rotation.x=-.34;
  ball('!#ff4940',0,2.86,-5.38,.086,.091,.11,outer);
  for(const k of [-1,1]){
    box(trim,0,k*.39,0,.057,.79,.12,tail);
    box(white,0,k*.735,0,.063,.089,.13,tail);
  }
  cyl(trim,0,2.61,-.14,.107,.58,.107,v);
  cyl(metal,0,0,0,.28,.15,.28,rotor);
  for(let i=0;i<3;i++){
    const a=i*2*PI/3;
    box(trim,2.12*sin(a),0,2.12*cos(a),.21,.043,3.94,rotor).rotation.y=a;
    box(amber,3.92*sin(a),.001,3.92*cos(a),.215,.05,.24,rotor).rotation.y=a;
  }
  // Maple silhouettes sit on the two sides of the fin.
  const outline=[[0,.22],[.055,.116],[.095,.149],[.069,.017],[.13,.089],[.14,.046],
    [.201,.058],[.18,-.011],[.209,-.025],[.106,-.114],[.12,-.145],[.015,-.133],[.015,-.21]];
  const badge=new T.ShapeGeometry(new T.Shape([...outline,...outline.slice(1).reverse().map(([x,y])=>[-x,y])]
    .map(([x,y])=>new T.Vector2(x,y))));
  const paint=new T.MeshBasicMaterial({color:red,side:T.DoubleSide});
  for(const k of [-1,1]){
    const leaf=new T.Mesh(badge,paint);
    leaf.position.set(k*.114,2.25,-5.17);
    leaf.rotation.y=PI/2;
    outer.add(leaf);
  }
  // The observation bubble extends down to the passenger's feet.
  // Recess the interior sill so the crest remains visible below the nose.
  box(trim,0,.49,.33,1.96,.18,1.92,inside);
  box(trim,0,.55,1.286,1.68,.11,.11,inside);
  box(trim,0,2.43,.34,2.06,.16,1.78,inside);
  for(const k of [-1,1]){
    rod(trim,[k*.96,.62,-.23],[k*.96,.62,1.19],.048,inside);
    rod(trim,[k*.96,.62,1.19],[k*.54,.58,1.45],.048,inside);
    rod(trim,[k*.54,.58,1.45],[0,.58,1.51],.048,inside);
    rod(trim,[k*.96,2.31,-.23],[k*.96,2.31,1.18],.053,inside);
    rod(trim,[k*.96,2.31,1.18],[0,2.35,1.27],.053,inside);
  }
  inside.visible=false;
  Object.assign(v.userData,{exterior:outer,cockpit:inside,eye:[.39,1.68,.68]});
  return {v,rotor,tail,passenger};
}

// Cross the crest, circle the lake outlet and follow the current home.
// The cabin looks independently of the flight direction through the turns.
export function fallsTour(api){
  const {T}=api;
  landingSite(fallsRegion.local(api));
  const {v,rotor,tail,passenger}=airframe(api);
  const route=new T.CatmullRomCurve3([
    [pad.x,19,pad.z],[-141,30,-21],[-168,35,-39],[-216,29,-32],
    [-245,27,-13],[-251,32,19],[-245,47,53],
    [-250,61,94],[-244,65,140],[-224,72,183],[-246,76,222],
    [-278,79,244],[-298,77,230],[-273,69,198],[-235,61,170],
    [-232,51,123],[-222,58,74],
    [-193,51,63],[-182,38,41],[-179,31,24],[-158,26,20],[pad.x,19,pad.z]
  ].map(([x,y,z])=>new T.Vector3(x+fallsRegion.dx,y,z+fallsRegion.dz)));
  const screen=instruments(api,v.userData.cockpit,route);
  const {smoothstep,lerp,clamp}=T.MathUtils;
  const from=new T.Vector3(),to=new T.Vector3();
  const count=route.points.length-1;
  const direction=t=>{
    route.getPoint(clamp(t-.32,0,count)/count,from);
    route.getPoint(clamp(t+.32,0,count)/count,to);
    return atan2(to.x-from.x,to.z-from.z);
  };
  // Unwrapped bearings avoid a snap across north. The helicopter can
  // crab sideways over the crest while the passenger faces the basin.
  const shots=[
    [0,PI,.1],[4,PI,.1],[8,4.13,.23],[13,5.41,.26],
    [17,5.82,.32],[21,6.28,.33],[24,6.65,.32],[26,6.38,.24],
    [29.9,5.59,.07],[32,5.79,.18],[34,6.41,.4],[38,6.64,.49],
    [42,6.69,.46],[47,5.74,.39],[51,5.56,.37],[54,5.82,.36],
    [57,6.46,.49],[60,7.79,.61],[64,8.51,.57],[68,9.49,.56],
    [72,9.22,.55],[77.5,9.13,.65],[81,9.55,.61],[83,9.32,.48],
    [86,7.95,.19],[89.8,7.03,.03],[92,6.78,.04],[95,8.35,.39],
    [98,8.92,.51],[103,3*PI,.14],[tourSeconds,3*PI,.14]
  ];
  let elapsed=0,spin=0;
  function pose(seconds,reduced){
    // Smooth vertical lift and flare, with zero horizontal speed at both ends.
    const lift=smoothstep(seconds,2,8)*(1-smoothstep(seconds,tourSeconds-8,tourSeconds-2));
    const u=clamp((seconds-6)/(tourSeconds-12),0,1),ease=4.2/(tourSeconds-12);
    const t=count*(u<ease?u*u/(2*ease):u>1-ease?1-ease-(1-u)**2/(2*ease):u-ease/2)/(1-ease);
    const moving=smoothstep(t,0,.7)*(1-smoothstep(t,count-.75,count));
    route.getPoint(t/count,v.position);
    v.position.y=lerp(pad.y,v.position.y,lift);
    screen(v.position);
    const i=Math.max(1,shots.findIndex(s=>s[0]>=seconds));
    const a=shots[i-1],b=shots[i],span=b[0]-a[0],f=(seconds-a[0])/span;
    // Match angular velocity between neighbouring views, stopping only
    // at a reversal. A harmonic mean avoids overshooting either view.
    const bearing=j=>{
      const slope=k=>(shots[k+1][j]-shots[k][j])/(shots[k+1][0]-shots[k][0]);
      const tangent=k=>{
        if(k===0||k===shots.length-1)return 0;
        const l=slope(k-1),r=slope(k);
        return l*r>0?2*l*r/(l+r):0;
      };
      return lerp(a[j],b[j],f*f*(3-2*f))+span*f*(1-f)*((1-f)*tangent(i-1)-f*tangent(i));
    };
    const gaze=bearing(1);
    const course=direction(t);
    // Keep the sight line inside the broad passenger window.
    const offset=(.12+.35*sin(gaze-course))*moving;
    const turn=wrap(direction(t+.24)-direction(t-.24));
    const bank=clamp(turn*.21,-.135,.135)*moving;
    v.rotation.set(.06*moving,gaze-offset,reduced?0:-bank,'YXZ');
    tour.look=offset;
    tour.pitch=bearing(2);
    tour.lift=lift;
    tour.panorama=smoothstep(seconds,11,18)*(1-smoothstep(seconds,21,26))
      +smoothstep(seconds,59,65)*(1-smoothstep(seconds,71,77));
  }
  const tour={v,look:0,pitch:0,lift:0,panorama:0,
    chaseFloor(x,z){
      const [gx,gz]=x<fallsRegion.dx-216?guards.lulu:guards.lumi;
      const distance=hypot(gx+fallsRegion.dx-x,gz+fallsRegion.dz-z);
      return 41-44*smoothstep(distance,8,15);
    },
    reset(){passenger.visible=false;elapsed=0;pose(0,false)},
    advance(dt,reduced=false){
      passenger.visible=true;
      elapsed=Math.min(tourSeconds,elapsed+dt);
      const rpm=smoothstep(elapsed,0,3)*(1-smoothstep(elapsed,tourSeconds-3,tourSeconds));
      // Keep the three blades advancing even at the 20 Hz simulation floor.
      spin+=dt*rpm*(reduced?1.2:19);
      rotor.rotation.y=spin;
      tail.rotation.x=-spin*3.7;
      pose(elapsed,reduced);
      return elapsed>=tourSeconds;
    }
  };
  tour.reset();
  return tour;
}
