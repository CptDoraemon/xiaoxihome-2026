import {galleries,lobby,tile,trim} from './lobby.js';
import {cinema} from './cinema.js';
import {fashionFloor} from './fashion.js';
import {recordShop} from './record-shop.js';
import {signFont} from './shop-sign.js';
import {point} from './layout.js';
import {surface} from './streets.js';

const {PI,cos,sin}=Math;
const stone=0xe7bd97,ivory=0xffe3ba,rose=0xb6785a,bronze=0x754331,ink=0x302932;
const gold=0xe8a343,bulb='!#ffdf86',wine=0xa12729;
const [west,axis]=point([582,529]),base=surface(west,axis)+.173;

// The two prints belong to the lazy Wuhan chunk only.
function poster(kit,parent,night,redraw){
  const {T}=kit;
  const url=night?new URL('./poster-owl.webp',import.meta.url):new URL('./poster-ring.webp',import.meta.url);
  const mat=new T.MeshBasicMaterial({color:night?0x1c3255:0x764521});
  if(typeof Image!=='undefined'){
    mat.map=new T.TextureLoader().load(url.href,()=>{mat.color.set(0xffffff);redraw?.()});
    mat.map.colorSpace=T.SRGBColorSpace;
    mat.map.anisotropy=4;
  }
  const print=new T.Mesh(new T.PlaneGeometry(1.126,1.5764),mat);
  print.position.set(0,1.548,.298);
  print.name=night?'哈利波特海报':'魔戒海报';
  parent.add(print);
  kit.box(bronze,0,1.548,.175,1.208,1.671,.124,parent);
  kit.box(gold,0,1.548,.241,1.165,1.618,.026,parent);
  for(const s of [-1,1]){
    kit.rod(ink,[s*.315,2.52,.16],[s*.315,2.52,.421],.018,parent);
    kit.cyl(bronze,s*.315,2.49,.42,.071,.08,.071,parent);
    kit.ball(bulb,s*.315,2.443,.42,.049,.039,.049,parent);
  }
}

function lettering(kit,parent,text,y,width,height,z,vertical=false){
  const canvas=document.createElement('canvas');
  const w=canvas.width=vertical?192:768,h=canvas.height=Math.round(w*height/width);
  const c=canvas.getContext('2d');
  c.fillStyle=vertical?'#761f17':'#87381d';c.fillRect(0,0,w,h);
  c.fillStyle='#ffdc78';
  for(const x of [5,w-9])c.fillRect(x,6,4,h-12);
  for(const v of [6,h-10])c.fillRect(6,v,w-12,4);
  c.shadowColor='#ff8f19';c.shadowBlur=12;
  signFont(c,vertical?134:Math.floor(h*.74));
  c.textAlign='center';c.textBaseline='middle';
  const rows=text.split('|');
  rows.forEach((line,i)=>c.fillText(line,w/2,(i+.53)*h/rows.length,w-30));
  return kit.placard(canvas,0,y,z,width,parent);
}

function windowBay(kit,p,w,y,h,tone){
  const {box}=kit;
  // Glazing terminates at the frame. A full dark back panel behind the glass
  // used to compete with the lit pane at oblique angles and long distances.
  box(tone,0,y,.133,w-.084,h-.088,.062,p);
  for(const s of [-1,1]){
    box(ink,s*(w/2-.019),y,.151,.038,h,.101,p);
    box(ink,0,y+s*(h/2-.02),.151,w-.076,.04,.101,p);
    box(ink,0,y+s*h*.24,.189,w-.076,.028,.042,p);
  }
  for(const i of [-1,0,1])box(ink,i*w*.242,y,.189,.029,h-.08,.063,p);
  box(ivory,0,y-h/2,.174,w+.077,.071,.154,p);
}

// Projecting jambs catch the light even when looking along the street.
function facade(kit,p,w,index){
  const {box,ball}=kit;
  for(const s of [-1,1]){
    const x=s*(w/2-.058);
    box(ivory,x,6.303,.156,.118,5.489,.155,p);
    box(0xc59270,x,6.295,.252,.052,5.086,.048,p);
    for(const y of [3.711,5.352,7.164,8.888]){
      box(stone,x,y,.223,.157,.157,.181,p);
      box(gold,x,y+.082,.248,.163,.028,.19,p);
    }
  }
  for(const y of [5.355,7.175]){
    // Build a hollow moulding around the stone instead of stacking plaques.
    const inner=w*.602;
    box(stone,0,y,.165,inner,.155,.126,p);
    for(const s of [-1,1]){
      box(ivory,0,y+s*.095,.168,inner,.035,.134,p);
      box(ivory,s*(inner/2+.018),y,.168,.036,.225,.134,p);
      box(gold,s*w*.249,y,.247,.078,.078,.058,p).rotation.z=PI/4;
    }
    box(bronze,0,y+.158,.184,w-.17,.039,.208,p);
  }
  // Balustrade above the canopy, with small amber footlights.
  box(ivory,0,3.589,.293,w+.016,.107,.291,p);
  box(0xa96d48,0,3.928,.412,w+.021,.052,.063,p);
  box(ivory,0,3.977,.412,w+.016,.068,.104,p);
  const n=Math.floor(w/.168);
  for(let k=0;k<n;k++){
    const x=w*((k+.5)/n-.5);
    box(ivory,x,3.768,.413,.048,.288,.047,p);
    box(stone,x,3.773,.413,.076,.084,.076,p);
    if(k%2===0)ball(bulb,x,3.551,.441,.027,.024,.026,p);
  }
  box('!#ffcd72',0,9.072,.228,w,.036,.041,p);
  for(let i=0;i<3;i++){
    const y=4.46+i*1.82,width=w-.208;
    const fabric=(i+index)%2?0x30656b:0x8b3739;
    for(const s of [-1,1]){
      box(fabric,s*width*.426,y,.221,width*.115,1.187,.047,p);
      box(gold,s*width*.426,y-.205,.261,width*.12,.038,.049,p);
    }
    if((i+index)%3===0){
      box(ink,0,y+.476,.238,.018,.296,.014,p);
      ball('!#fff6c5',0,y+.295,.25,.079,.089,.035,p);
    }
    box(ink,0,y+.438,.284,width,.041,.025,p);
    for(let j=-2;j<=2;j++)box(ink,width*.181*j,y+.536,.28,.019,.157,.016,p);
  }
}

function bay(kit,p,w,kind,index,redraw){
  const {box,ball}=kit;
  const entry=kind==='door',print=kind==='print';
  if(!entry){
    box(stone,0,1.77,0,w,3.396,.21,p);
    box(rose,0,-.326,0,w,.788,.251,p);
  }
  box(stone,0,6.395,0,w,5.85,.21,p);
  for(let j=0;j<3;j++){
    const y=4.46+j*1.82;
    windowBay(kit,p,w-.208,y,1.299,(index+j)%4===0?'!#ffdc87':(index+2*j)%3===1?0x615667:'!#e59e54');
  }
  facade(kit,p,w,index);
  for(const [y,h,d,tint] of [[3.428,.21,.379,ivory],[3.579,.057,.403,gold],[8.976,.138,.324,ivory],[9.157,.197,.434,stone],[9.31,.079,.482,ivory]]){
    box(tint,0,y,0,w,h,d,p);
  }
  for(let j=0;j<Math.floor(w/.173);j++)box(ivory,(j+.5)*.173-w/2,9.494,0,.067,.299,.103,p);
  box(ivory,0,9.663,0,w,.089,.231,p);
  if(print){
    poster(kit,p,index>0,redraw);
    box(bronze,0,2.77,.31,w+.09,.117,.634,p);
    box(gold,0,2.834,.31,w+.1,.034,.677,p);
    for(let i=-3;i<=3;i++)ball(bulb,i*.156,2.76,.643,.047,.048,.041,p);
  }
  if(kind==='pier'){
    box(rose,0,1.68,.133,.437,2.483,.066,p);
    box(ivory,0,1.68,.183,.363,2.387,.065,p);
    for(const s of [-1,1])box(bronze,0,1.89+s*.351,.23,.196,.078,.184,p);
    box(bulb,0,1.89,.258,.145,.654,.113,p);
    box(bronze,0,1.89,.332,.019,.66,.024,p);
  }
  if(kind==='shop'){
    windowBay(kit,p,w-.197,1.237,1.834,'!#ffa751');
    windowBay(kit,p,w-.228,2.835,.528,index%2?0x286268:0x6f3633);
    box(gold,0,2.509,.21,w-.124,.047,.124,p);
    for(let j=-2;j<=2;j++)ball(bulb,j*w*.154,2.052,.506,.039,.042,.039,p);
    for(let j=0;j<9;j++){
      const tint=j%2?ivory:index%3?wine:0x286767,x=w*((j+.5)/9-.5);
      box(tint,x,2.237,.385,w/9,.052,.638,p).rotation.x=.37;
      box(tint,x,2.064,.678,w/9,.143,.035,p);
    }
    box(bronze,0,.383,.193,w-.16,.384,.19,p);
    box(rose,0,.59,.202,w-.13,.068,.239,p);
    for(let j=-1;j<=1;j++){
      const x=w*j*.278;
      const color=[0xcb4241,0x297b82,0x405789,0xeab694][(j+Math.abs(index))%4];
      if(index%3===0){
        for(let k=0;k<3;k++){
          box(bronze,x,.676+k*.389,.306,w*.281,.032,.303,p);
          box([color,ivory,0x277167][k],x,.804+k*.389,.308,.244,.191,.121,p);
          kit.part('letter',gold,x,.918+k*.389,.306,.068,.064,.052,p);
          box(gold,x,.813+k*.389,.397,.061,.034,.014,p);
        }
      }else if(index<0){
        box(color,x,.867,.259,.437,.452,.041,p);
        kit.cyl(ink,x,.865,.304,.164,.025,.164,p).rotation.x=PI/2;
        kit.cyl(gold,x,.865,.341,.046,.019,.046,p).rotation.x=PI/2;
      }else{
        box(color,x,1.101,.244,.294,.581,.076,p);
        for(const s of [-1,1])box(color,x+s*.18,1.261,.245,.107,.21,.076,p).rotation.z=s*.429;
        box(ink,x,1.39,.246,.105,.049,.088,p);
        box(gold,x,1.51,.247,.018,.196,.022,p);
      }
    }
  }
}

function entrance(kit,p){
  const {box,rod,ball}=kit;
  // A real opening below the fanlight. The canopy projects over the pavement.
  box(stone,0,3.124,0,2.19,.827,.232,p);
  box(bronze,0,2.77,.336,2.54,.12,1.038,p);
  box(gold,0,2.834,.336,2.573,.042,1.069,p);
  box(rose,0,3.219,.292,2.566,.729,.409,p);
  lettering(kit,p,'民 众 乐 园',3.225,2.534,.69,.538);
  for(let j=-6;j<=6;j++){
    const a=j*.138;
    box(0x973b2d,1.68*sin(a),2.828,-.536+1.677*cos(a),.242,.141,.334,p).rotation.y=a;
    box(gold,1.841*sin(a),2.901,-.536+1.841*cos(a),.266,.029,.037,p).rotation.y=a;
    ball(bulb,1.859*sin(a),2.811,-.536+1.859*cos(a),.049,.05,.049,p);
  }
  for(const s of [-1,1]){
    box(bronze,s*1.055,1.171,0,.134,2.392,.211,p);
    box(gold,s*.983,1.106,.109,.025,2.236,.027,p);
    box(stone,s*.962,2.417,0,.205,.603,.14,p);
    for(const x of [.776,.944])box(ink,s*x,1.038,.013,.041,2.074,.104,p);
    for(const y of [.136,1.963])box(bronze,s*.86,y,0,.178,.123,.112,p);
  }
  box(ink,0,2.047,0,2.103,.063,.142,p);
  for(let i=0;i<20;i++){
    const a=PI*i/20,b=a+PI/20;
    const x=cos(a),u=cos(b),h=2.054+.612*sin(a),k=2.054+.612*sin(b);
    rod(bronze,[x,h,.109],[u,k,.109],.056,p);
    box(stone,(x+u)/2,(2.748+h)/2,0,x-u+.018,2.748-h,.147,p);
    if(i%4===2)rod(gold,[0,2.045,0],[x,h,0],.018,p);
  }
  for(let i=-8;i<=8;i++){
    ball(bulb,i*.149,2.761,.862,.045,.044,.042,p);
    if(!(i%2))for(const z of [.329,.684])ball(bulb,i*.143,2.693,z,.061,.034,.056,p);
  }
}

function blade(kit,p){
  const {box,ball}=kit;
  for(const y of [4.18,6.62])box(ink,0,y,.513,.068,.079,.923,p);
  const board=kit.group(0,0,.923,p);
  board.rotation.y=PI*.294;
  box(bronze,0,5.4,0,.827,3.52,.167,board);
  for(const s of [-1,1]){
    box(wine,0,5.4+s*1.761,0,.517,.517,.132,board).rotation.z=PI/4;
    for(let i=-3;i<=3;i++)ball(bulb,i*.104,5.4+s*(2.075-.105*Math.abs(i)),0,.037,.04,.093,board);
  }
  const face=lettering(kit,board,'环|艺|电|影|城|4F',5.4,.752,3.413,.128,true);
  const reverse=face.clone();reverse.position.z=-.128;reverse.rotation.y=PI;board.add(reverse);
  for(const s of [-1,1])for(let j=-11;j<=11;j++)ball(bulb,s*.403,5.4+j*.151,0,.037,.041,.113,board);
}

function column(kit,p,x,d){
  const {box,ball}=kit;
  box(stone,x,4.656,-d,.196,9.964,.196,p);
  for(const y of [.24,3.48,5.321,7.145,9.191,9.688])box(ivory,x,y,-d,.272,.112,.272,p);
  for(const y of [3.59,9.28])box(gold,x,y,-d,.257,.06,.257,p);
  ball(gold,x,9.846,-d,.093,.097,.093,p);
}

function planter(kit,p,x,z){
  kit.box(rose,x,.214,z,.59,.442,.513,p);
  kit.box(ivory,x,.43,z,.651,.087,.579,p);
  for(let i=0;i<12;i++){
    const a=i*2.4,r=.068*Math.sqrt(i);
    kit.rock(i%2?0x467340:0x6b9734,x+r*cos(a),.529,z+r*sin(a),.119,.114,.113,p);
    kit.rock([0xef5681,0xff94af,ivory][i%3],x+r*cos(a),.637+.023*cos(a),z+r*sin(a),.059,.073,.067,p);
  }
}

// Close the roof around the glazed barrel vault, including its two end panes.
function roof(kit,root,outline){
  const {T,rod,box,ball}=kit;
  const shape=new T.Shape();
  outline.forEach(([x,d],i)=>i?shape.lineTo(x,d):shape.moveTo(x,d));
  const hole=new T.Path();
  hole.moveTo(-.85,3.38);hole.lineTo(-.85,8.02);hole.lineTo(1.61,8.02);hole.lineTo(1.61,3.38);
  shape.holes.push(hole);
  const deck=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.119,bevelEnabled:false}),
    new T.MeshStandardMaterial({color:0xbab8a7,emissive:0x232437}));
  deck.name='民众乐园屋面';
  deck.rotation.x=-PI/2;deck.position.y=9.128;root.add(deck);
  const dome=new T.Mesh(new T.SphereGeometry(1,24,8,0,2*PI,0,PI/2),
    new T.MeshStandardMaterial({color:0x374459,flatShading:true}));
  dome.scale.set(1.57,.84,1.35);
  dome.position.set(0,9.245,-1.977);
  root.add(dome);
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    const at=t=>[1.577*cos(a)*cos(t),9.246+.854*sin(t),-1.977+1.358*sin(a)*cos(t)];
    for(let k=0;k<8;k++)rod(ink,at(k*PI/16),at((k+1)*PI/16),.021,root);
  }
  const glass=new T.MeshBasicMaterial({color:0x90d8ed,transparent:true,opacity:.46,side:T.DoubleSide,depthWrite:false});
  const vault=new T.Mesh(new T.CylinderGeometry(1.23,1.23,4.64,12,1,true,-PI/2,PI),glass);
  vault.name='中庭玻璃穹顶';
  vault.rotation.x=-PI/2;vault.position.set(.38,9.247,-5.7);root.add(vault);
  const pane=new T.CircleGeometry(1.23,12,0,PI);
  for(const z of [-3.38,-8.02]){
    const end=new T.Mesh(pane,glass);
    end.name='拱顶端窗';
    end.position.set(.38,9.247,z);root.add(end);
    box(ink,.38,9.214,z,2.52,.169,.084,root);
    for(let j=1;j<6;j++)rod(bronze,[.38,9.247,z],[.38+1.23*cos(j*PI/6),9.247+1.23*sin(j*PI/6),z],.021,root);
    ball('!#ffe0a2',.38,9.26,z,.123,.123,.061,root);
  }
  for(const x of [-.85,1.61])box(ink,x,9.21,-5.7,.087,.187,4.72,root);
  for(let i=0;i<=12;i++){
    const a=i*PI/12,x=.38+1.23*cos(a),y=9.247+1.23*sin(a);
    box(ink,x,y,-5.7,.033,.033,4.64,root);
    if(i===12)break;
    for(let j=0;j<=7;j++){
      const z=-3.38-j*4.64/7;
      rod(bronze,[x,y,z],[.38+1.23*cos(a+PI/12),9.247+1.23*sin(a+PI/12),z],.023,root);
    }
  }
}

export function minzhong(kit,walls,redraw,body){
  const {group}=kit;
  const root=group(west,base,axis);
  root.name='民众乐园';
  root.rotation.y=-PI/2;
  // Plan coordinates are frontage and depth from the west entrance.
  const block=(x,d,w,l,h=9)=>walls.push([west+d,axis+x,l/2,w/2,base+h]);
  const outline=[[-2.251,11.5],[-2.251,9.686],[-2.251,7.872],[-2.251,6.058],
    [-2.251,4.244],[-2.251,2.43],[-1.984,1.466],[-1.08,.566],[1.08,.566],
    [1.984,1.466],[3.407,1.525],[4.79,1.525],[5.68,2.45],[5.68,4.23],[5.68,6.01],
    [5.68,7.95],[4.85,9.735],[4.01,11.5],[2.445,11.5],[.88,11.5],[-.685,11.5]];
  for(let j=0;j<outline.length;j++){
    const [x,d]=outline[j],[u,v]=outline[(j+1)%outline.length],w=Math.hypot(u-x,v-d);
    const face=group((x+u)/2,0,-(d+v)/2,root);
    face.userData.staticFrontage=true;
    face.rotation.y=Math.atan2(v-d,u-x);
    const index=j-7;
    const kind=!index?'door':Math.abs(index)===1?'print':Math.abs(index)===2||j===11?'pier':'shop';
    bay(kit,face,w,kind,index,redraw);
    column(kit,root,x,d);
    if(!index){entrance(kit,face);continue}
    if(index===3)blade(kit,face);
    if(u===x||v===d){
      block((x+u)/2,(d+v)/2,Math.abs(u-x)+.24,Math.abs(v-d)+.24);
      continue;
    }
    const count=Math.ceil(w/.167);
    for(let n=0;n<count;n++){
      const t=(n+.5)/count;
      block(x+(u-x)*t,d+(v-d)*t,.29,.29);
    }
  }
  roof(kit,root,outline);
  for(const side of [-1,1]){
    planter(kit,root,side*1.66,-.329);
    block(side*1.66,.329,.62,.53,.75);
  }
  const fixtures=levels.map(()=>[]);
  const interior=interiors(kit,root,outline,fixtures);
  const records=recordShop(kit,interior,fixtures[1],levels[1],west,axis,base+levels[1],body);
  const walk=circulation(body,fixtures);
  const theatre=cinema(kit,interior,fixtures[3],levels,west,axis,base+levels[3],body,walk);
  let fill,indoor;
  const floors=[];
  // Tint the reflected light with the actual finish. A uniform emissive
  // wash erased dark wood, brass and fabric once the sun set.
  function bounce(material){
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance *= diffuseColor.rgb;');
    };
    material.customProgramCacheKey=()=>'hall-bounce';
  }
  return {
    lights(){
      // Keep the theatre's warm stonework local to this building.
      root.traverse(o=>{
        if(!o.isInstancedMesh||!o.material.isMeshStandardMaterial)return;
        fill??=o.material.clone();
        o.material=fill;
      });
      fill.emissive.set(0xffd4a0);
      bounce(fill);
      indoor=fill.clone();
      indoor.emissive.set(0xffecd9);
      bounce(indoor);
      interior.traverse(o=>{
        if(o.material===fill)o.material=indoor;
        if(o.isMesh&&/^民众乐园 [1-4]F$/.test(o.name)){
          o.material.emissive.set(0xffe7ce);
          bounce(o.material);
          floors.push(o.material);
        }
      });
    },
    light(sun){
      fill.emissiveIntensity=.32-.27*sun;
      indoor.emissiveIntensity=.84-.55*sun;
      for(const m of floors)m.emissiveIntensity=.57-.38*sun;
    },
    ...walk,records,cinema:theatre,
    detail(eye){
      interior.visible=eye.distanceToSquared(root.position)<36*36;
    }
  };
}

// Local u runs south towards the river, d runs east towards the ferry.
const levels=[0,2.88,5.02,7.16];
const start=3.6,end=7.8,run=end-start;
const voidBox=[-.81,1.56,3.43,7.92];
const rails=[2.82,4.12,5.42];
const inBox=(u,d,[l,r,a,b],margin=0)=>u>l-margin&&u<r+margin&&d>a-margin&&d<b+margin;
const nearest=y=>levels.reduce((n,h,i)=>Math.abs(y-h)<Math.abs(y-levels[n])?i:n,0);

function circulation(body,fixtures){
  let feet=0;
  function ground(u,d,y){
    if(d<start||d>end||u<rails[0]||u>rails[2])return levels[nearest(y)];
    const t=(d-start)/run;
    if(u>rails[1]&&y<.32)return 0;
    if(u>rails[1])return levels[2]-(levels[2]-levels[1])*t;
    const first=levels[1]*t,third=levels[2]+(levels[3]-levels[2])*t;
    return Math.abs(y-first)<Math.abs(y-third)?first:third;
  }
  function inside(u,d){
    return d>.45&&d<11.5&&u> -2.25&&u<Math.min(5.68,9.62-d*.48)
      &&(d>1.61||Math.abs(u)<d+.6);
  }
  return {
    reset(){feet=0},
    takeLift(up){
      feet=up?levels[3]:0;
      body.position.set(west+9.55,base+feet,axis-1.451);
      body.rotation.y=-PI/2;
      return PI/2;
    },
    clear(x,z,street){
      const u=z-axis,d=x-west;
      if(!inside(u,d))return true;
      const y=street?0:feet,next=ground(u,d,y);
      if(Math.abs(next-y)>.32)return false;
      const level=nearest(next);
      if(level&&(d<1.04||d>11.08||inBox(u,d,voidBox,.24)))return false;
      if(d>start-.21&&d<end+.21&&rails.some(edge=>(level||edge!==rails[2])&&Math.abs(u-edge)<.205))return false;
      if(d>start-.2&&d<end+.2&&u>rails[1]&&level===3)return false;
      return !fixtures[level].some(r=>inBox(u,d,r,.25));
    },
    floor(x,z,y){
      const u=z-axis,d=x-west;
      if(!inside(u,d)){feet=0;return y}
      feet=ground(u,d,feet);
      return base+feet-.12;
    },
    frame(camera,focus){
      const p=body.position;
      if(!inside(p.z-axis,p.x-west))return false;
      camera.position.copy(focus);
      camera.position.y=Math.min(p.y+1.34,base+feet+1.73);
      camera.rotateX(.11);
      body.visible=false;
      return true;
    }
  };
}

function interiors(kit,root,outline,fixtures){
  const {T,group,box,rod,ball,cyl}=kit;
  const hall=group(0,0,0,root);
  hall.name='民众乐园中庭';
  function slab(i){
    const shape=new T.Shape();
    outline.forEach(([x,d],n)=>n?shape.lineTo(x,d):shape.moveTo(x,d));
    if(i){
      for(const [l,r,a,b] of [voidBox,[rails[0],rails[2],start,end]]){
        const hole=new T.Path();
        hole.moveTo(l,a);hole.lineTo(l,b);hole.lineTo(r,b);hole.lineTo(r,a);
        shape.holes.push(hole);
      }
    }
    const geo=new T.ExtrudeGeometry(shape,{depth:.125,bevelEnabled:false});
    const floor=new T.Mesh(geo,new T.MeshStandardMaterial({color:tile[i],roughness:.47,emissive:0x262338}));
    floor.rotation.x=-PI/2;floor.position.y=levels[i]-.125;
    floor.receiveShadow=true;floor.name='民众乐园 '+(i+1)+'F';hall.add(floor);
  }
  function fence(u,d,v,e,y){
    const n=Math.ceil(Math.hypot(u-v,d-e)/.156);
    for(let i=0;i<=n;i++)box(bronze,u+(v-u)*i/n,y+.386,-d+(d-e)*i/n,.025,.773,.025,hall);
    for(const h of [.135,.768])rod(gold,[u,y+h,-d],[v,y+h,-e],.032,hall);
  }
  for(const [i,y] of levels.entries()){
    slab(i);
    if(i){
      const [l,r,a,b]=voidBox;
      for(const x of [l,r]){
        fence(x,a,x,b,y);
        box(trim[i],x,y-.122,-(a+b)/2,.107,.213,b-a,hall);
        box(gold,x,y-.195,-(a+b)/2,.122,.032,b-a,hall);
      }
      for(const d of [a,b]){
        fence(l,d,r,d,y);
        box(trim[i],(l+r)/2,y-.122,-d,r-l,.213,.102,hall);
        box(gold,(l+r)/2,y-.195,-d,r-l,.033,.124,hall);
      }
    }
    if(i)for(const d of [start,end]){
      const landing=d===start?i===2:i===1||i===3;
      if(!landing)fence(rails[0],d,rails[2],d,y);
      else if(i===3)fence(rails[1],d,rails[2],d,y);
    }
    if(i)for(const x of [rails[0],rails[2]])fence(x,start,x,end,y);
    const sign=i%2?group(4.746,y,-9.524,hall):group(4.097,y,-1.694,hall);
    sign.rotation.y=i%2?-1.133:PI;
    box(bronze,0,1.36,0,1.179,.537,.099,sign);
    if(i<3){
      const rise=group(i===1?4.77:3.47,y,-(i===1?7.81:3.59),hall);
      rise.rotation.y=i===1?PI:0;
      box(ink,0,.108,0,1.202,.208,.038,rise);
      lettering(kit,rise,'↑ '+(i+2)+'F',.112,.664,.165,.027);
    }
    lettering(kit,sign,['1F 中庭','2F 唱片','3F 服饰','4F 影院'][i],1.36,1.129,.478,.059);
    for(const d of [2.98,5.56,8.49]){
      const x=-2.058;
      if(!i&&d===5.56)continue;
      box(stone,x,y+.97,-d,.173,1.951,.219,hall);
      for(const h of [.15,1.787])box(rose,x,y+h,-d,.242,.091,.278,hall);
      box(bulb,x+.092,y+1.28,-d,.117,.382,.111,hall);
      for(const h of [1.069,1.487])box(bronze,x+.093,y+h,-d,.155,.053,.172,hall);
    }
    if(i){
      for(const d of [4.25,6.977]){
        box(rose,-.697,y+.573,-d,.212,.164,.669,hall);
        for(let j=-3;j<=3;j++){
          kit.rock(j%2?0x45843e:0x738b38,-.685,y+.695,-d+j*.083,.136,.093,.104,hall);
          kit.rock(j%2?0xff95a6:0xf34a78,-.602,y+.735+.046*sin(j*3),-d+j*.089,.058,.062,.062,hall);
        }
      }
    }
    for(const x of [-1.375,2.16])for(const d of [2.95,5.537,8.312]){
      if(!i&&x<0&&d===5.537)continue;
      cyl(gold,x,y+1.847,-d,.107,.053,.107,hall);
      ball(bulb,x,y+1.791,-d,.083,.079,.083,hall);
      rod(bronze,[x,y+1.86,-d],[x,(levels[i+1]??9.19)-.09,-d],.013,hall);
    }
  }
  for(let i=0;i<3;i++){
    const reverse=i===1,l=rails[+reverse],r=l+1.3,n=18;
    const at=t=>[levels[i]+(levels[i+1]-levels[i])*t,-(reverse?end-run*t:start+run*t)];
    for(let j=0;j<n;j++){
      const [y,z]=at((j+.5)/n);
      box(0x485262,(l+r)/2,y-.098,z,1.29,.196,run/n+.003,hall);
      box(gold,(l+r)/2,y+.006,z+(reverse?-1:1)*.108,1.229,.013,.017,hall);
      if(j%3===0)for(const u of [l+.034,r-.034])box(ink,u,y+.365,z,.039,.749,.043,hall);
    }
    for(const u of [l+.034,r-.034]){
      for(const h of [.12,.675,.748]){
        const p=t=>{const [y,z]=at(t);return [u,y+h,z]};
        rod(h===.675?bulb:ink,p(0),p(1),h===.675?.023:.047,hall);
      }
    }
  }
  for(let i=0;i<4;i++){
    const y=levels[i];
    if(i)for(const x of [-1.43,2.24]){
      box(bronze,x,y+.013,-9.506,.034,.016,1.92,hall);
    }
    if(i)box(rose,.405,y+.013,-8.555,3.736,.017,.039,hall);
    // Backlit display panels frame the long north gallery.
    for(const d of [2.054,9.547]){
      const panel=group(-2.132,y,-d,hall);
      panel.rotation.y=PI/2;
      windowBay(kit,panel,1.33,1.009,1.413,i%2?'!#ebad68':'!#ffcc89');
    }
  }
  for(const d of [4.08,5.63,7.18]){
    rod(gold,[.36,10.37,-d],[.36,8.59,-d],.017,hall);
    ball(bulb,.36,8.5,-d,.143,.141,.143,hall);
    cyl(gold,.36,8.632,-d,.134,.049,.134,hall);
  }
  galleries(kit,hall,outline,levels,fixtures);
  stage(kit,hall);
  fixtures[0].push([-2.22,-.901,4.13,7.17]);
  lobby(kit,hall,fixtures[0]);
  fashionFloor(kit,hall,fixtures[2],levels[2]);
  // Reuse the entrance prints and their GPU textures in the box office.
  for(const [name,x] of [['魔戒海报',-.332],['哈利波特海报',1.052]]){
    const print=root.getObjectByName(name).clone();
    print.name=name+' · 影院';
    print.scale.setScalar(.341);
    print.position.set(x,levels[3]+1.141,-10.91);
    box(gold,x,levels[3]+1.141,-10.95,.432,.579,.049,hall);
    hall.add(print);
  }
  return hall;
}

function stage({box,rod,ball,cyl,group},hall){
  const p=group(-1.591,0,-5.63,hall);
  p.rotation.y=PI/2;
  p.name='中庭舞台';
  box(bronze,0,.137,0,3,.275,1.294,p);
  box(gold,0,.274,0,3.03,.038,1.317,p);
  box(ink,0,1.401,-.504,3.092,2.713,.101,p);
  for(let j=-11;j<=11;j++)box(j%2?wine:0x731522,j*.124,1.344,-.39,.135,2.09,.112+.049*cos(j*3),p);
  rod(ink,[-1.52,2.48,.377],[1.52,2.48,.377],.045,p);
  for(let j=-3;j<=3;j++){
    cyl(ink,j*.428,2.36,.377,.082,.194,.082,p);
    cyl([bulb,'!#ff75ac','!#6cfcff'][Math.abs(j)%3],j*.428,2.253,.377,.075,.026,.075,p);
  }
  for(const s of [-1,1]){
    box(ink,s*1.212,.552,.268,.354,.529,.305,p);
    for(const h of [.46,.668])cyl(0x555462,s*1.212,h,.431,h<.5?.126:.057,.019,h<.5?.126:.057,p).rotation.x=PI/2;
  }
  // Brass wings and opal bulbs on either side of the velvet curtain.
  for(const s of [-1,1]){
    box(0x124c52,s*1.771,1.45,-.422,.431,1.547,.071,p);
    for(let j=-2;j<=2;j++){
      const x=s*1.771+j*.072;
      box(gold,x,1.45,-.369,.038,1.349-.236*Math.abs(j),.032,p);
    }
    for(let j=-4;j<=4;j++)ball(bulb,s*1.497,1.391+j*.224,-.247,.039,.039,.039,p);
    for(let j=0;j<4;j++)rod(gold,[s*.238,1.965,-.228],[s*(.647+j*.156),2.146-j*.085,-.228],.014,p);
  }
  for(let j=0;j<8;j++){
    const a=j*PI/4;
    rod(bulb,[0,1.965,-.229],[.218*cos(a),1.965+.218*sin(a),-.229],.013,p);
  }
  ball(gold,0,1.965,-.214,.094,.094,.046,p);
  const guitar=group(-.48,.555,.163,p);
  guitar.rotation.z=-.22;
  for(const s of [-1,1])rod(ink,[-.48,.899,.065],[-.48+s*.147,.299,.18],.018,p);
  for(const [y,r] of [[0,.221],[.241,.172]])ball(0xe29035,0,y,0,r,r,.078,guitar);
  ball(ink,0,.133,.069,.072,.072,.019,guitar);
  box(bronze,0,.579,0,.071,.749,.065,guitar);
  box(rose,0,.962,0,.123,.183,.078,guitar);
  for(let j=0;j<3;j++)box(ivory,j*.015-.015,.399,.082,.005,.969,.005,guitar);
  cyl(ink,.29,.326,.277,.152,.039,.152,p);
  cyl(0xb6c6d2,.29,.854,.277,.019,1.063,.019,p);
  rod(ink,[.29,1.38,.277],[.127,1.51,.403],.03,p);
  ball(0xb6c6d2,.118,1.53,.409,.055,.061,.061,p);
}
