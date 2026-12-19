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
  print.position.set(0,1.548,.267);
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
  c.font='bold '+(vertical?134:Math.floor(h*.74))+'px KaiTi,serif';
  c.textAlign='center';c.textBaseline='middle';
  const rows=text.split('|');
  rows.forEach((line,i)=>c.fillText(line,w/2,(i+.53)*h/rows.length,w-30));
  return kit.placard(canvas,0,y,z,width,parent);
}

function windowBay(kit,p,w,y,h,tone){
  const {box}=kit;
  box(ink,0,y,.114,w,h,.066,p);
  box(tone,0,y,.151,w-.068,h-.071,.016,p);
  for(const i of [-1,0,1])box(ink,i*w*.242,y,.169,.026,h,.025,p);
  for(const v of [-.24,.24])box(ink,0,y+h*v,.171,w,.025,.028,p);
  box(ivory,0,y-h/2,.144,w+.077,.071,.141,p);
}

function bay(kit,p,w,kind,index,redraw){
  const {box,ball}=kit;
  const entry=kind==='door',print=kind==='print';
  if(!entry)box(stone,0,1.55,0,w+.012,3.96,.21,p);
  box(stone,0,6.39,0,w+.018,5.84,.21,p);
  for(let j=0;j<3;j++){
    const y=4.46+j*1.82;
    windowBay(kit,p,w-.208,y,1.299,(index+j)%4===0?'!#ffdc87':(index+2*j)%3===1?0x615667:'!#e59e54');
    box(rose,0,y+.898,.11,w*.64,.221,.038,p);
    box(ivory,0,y+.899,.139,w*.581,.159,.028,p);
  }
  for(const [y,h,d,tint] of [[3.428,.21,.379,ivory],[3.579,.057,.403,gold],[8.976,.138,.324,ivory],[9.157,.197,.434,stone],[9.31,.079,.482,ivory]]){
    box(tint,0,y,0,w+.066,h,d,p);
  }
  for(let j=0;j<Math.floor(w/.173);j++)box(ivory,(j+.5)*.173-w/2,9.494,0,.067,.299,.103,p);
  box(ivory,0,9.663,0,w+.034,.089,.231,p);
  if(print){
    poster(kit,p,index>0,redraw);
    box(bronze,0,2.77,.31,w+.09,.117,.634,p);
    box(gold,0,2.834,.31,w+.1,.034,.677,p);
    for(let i=-3;i<=3;i++)ball(bulb,i*.156,2.76,.643,.047,.048,.041,p);
  }
  if(kind==='pier'){
    box(rose,0,1.68,.115,.437,2.483,.056,p);
    box(ivory,0,1.68,.147,.363,2.387,.036,p);
    for(const s of [-1,1])box(bronze,0,1.89+s*.351,.23,.196,.078,.184,p);
    box(bulb,0,1.89,.219,.145,.654,.113,p);
    box(bronze,0,1.89,.281,.019,.66,.024,p);
  }
  if(kind==='shop'){
    windowBay(kit,p,w-.197,1.237,1.834,'!#ffa751');
    windowBay(kit,p,w-.228,2.835,.528,0x755557);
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
      if(index<0){
        box(color,x,.867,.222,.437,.452,.041,p);
        kit.cyl(ink,x,.865,.251,.164,.025,.164,p).rotation.x=PI/2;
        kit.cyl(gold,x,.865,.269,.046,.019,.046,p).rotation.x=PI/2;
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
  lettering(kit,p,'民 众 乐 园',3.225,2.534,.69,.507);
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
  board.rotation.y=PI/2;
  box(bronze,0,5.4,0,.827,3.52,.167,board);
  const face=lettering(kit,board,'环|艺|电|影|城|4F',5.4,.752,3.413,.096,true);
  const reverse=face.clone();reverse.position.z=-.096;reverse.rotation.y=PI;board.add(reverse);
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

// The roof tapers with the riverside boundary, leaving the central vault open.
function roof(kit,root,outline){
  const {T,rod,box,ball}=kit;
  const shape=new T.Shape();
  outline.forEach(([x,d],i)=>i?shape.lineTo(x,d):shape.moveTo(x,d));
  const hole=new T.Path();
  hole.moveTo(-1.23,3.31);hole.lineTo(-1.23,7.01);hole.lineTo(.65,7.01);hole.lineTo(.65,3.31);
  shape.holes.push(hole);
  const deck=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:0x967965,side:T.DoubleSide}));
  deck.rotation.x=-PI/2;deck.position.y=9.19;root.add(deck);
  ball(0x374459,0,9.21,-2.313,1.819,.806,1.838,root);
  for(let j=0;j<12;j++){
    const a=j*PI/6;
    for(let k=0;k<6;k++){
      const at=t=>[1.823*cos(a)*cos(t),9.21+.826*sin(t),-2.313+1.85*sin(a)*cos(t)];
      rod(ink,at(k*PI/12),at((k+1)*PI/12),.021,root);
    }
  }
  const glass=new T.MeshBasicMaterial({color:0x97dff8,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false});
  const vault=new T.Mesh(new T.CylinderGeometry(.959,.959,3.84,12,1,true,-PI/2,PI),glass);
  vault.rotation.x=-PI/2;vault.position.set(-.29,9.19,-5.16);root.add(vault);
  for(let i=0;i<=12;i++){
    const a=i*PI/12,x=-.29+.96*cos(a),y=9.19+.96*sin(a);
    box(ink,x,y,-5.16,.033,.033,3.84,root);
    if(i===12)break;
    for(let j=0;j<=7;j++){
      const z=-3.24-j*3.84/7;
      rod(bronze,[x,y,z],[-.29+.96*cos(a+PI/12),9.19+.96*sin(a+PI/12),z],.023,root);
    }
  }
}

export function minzhong(kit,walls,redraw){
  const {group}=kit;
  const root=group(west,base,axis);
  root.name='民众乐园';
  root.rotation.y=-PI/2;
  // Plan coordinates are frontage and depth from the west entrance.
  const block=(x,d,w,l,h=9)=>walls.push([west+d,axis+x,l/2,w/2,base+h]);
  const outline=[[-2.251,11.5],[-2.251,9.686],[-2.251,7.872],[-2.251,6.058],
    [-2.251,4.244],[-2.251,2.43],[-1.984,1.466],[-1.08,.566],[1.08,.566],
    [1.984,1.466],[2.251,2.43],[2.251,4.244],[1.31,6.058],[.37,7.872],[-.57,9.686],[-1.51,11.5]];
  for(let j=0;j<outline.length;j++){
    const [x,d]=outline[j],[u,v]=outline[(j+1)%outline.length],w=Math.hypot(u-x,v-d);
    const face=group((x+u)/2,0,-(d+v)/2,root);
    face.rotation.y=Math.atan2(v-d,u-x);
    const index=j-7;
    const kind=!index?'door':Math.abs(index)===1?'print':Math.abs(index)===2||j===15?'pier':'shop';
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
  foyer(kit,root,block);
  let fill;
  return {
    lights(){
      // Keep the theatre's warm stonework local to this building.
      root.traverse(o=>{
        if(!o.isInstancedMesh||!o.material.isMeshStandardMaterial)return;
        fill??=o.material.clone();
        o.material=fill;
      });
      fill.emissive.set(0x843f19);
    },
    light(sun){fill.emissiveIntensity=.69-.56*sun},
    floor(x,z,y){
      const d=x-west,u=Math.abs(z-axis);
      return d>.34&&d<6.4&&u<Math.min(2.19,.71+d*.755,4.35-d*.51)?base-.12:y;
    }
  };
}

function foyer(kit,root,block){
  const {box,rod,ball,cyl}=kit;
  const tiles=[0xf6d7a4,0xe6bb88];
  // Trim the tiled floor to the angled shop fronts.
  for(let i=0;i<15;i++){
    const d=.637+i*.401;
    const half=Math.min(2.191,.49+d*.956);
    const edge=Math.min(half,4.327-d*.52);
    const left=-half;
    box(tiles[i%2],(edge+left)/2,-.061,-d,edge-left,.124,.401,root);
    for(const s of [-1,1])box(bronze,s*.843,.004,-d,.041,.007,.401,root);
  }
  for(const s of [-1,1]){
    for(const d of [2.37,4.12]){
      const x=s*1.794;
      box(stone,x,4.54,-d,.235,9.1,.235,root);
      for(const y of [.197,2.77,3.35,5.16,6.98,8.767])box(ivory,x,y,-d,.311,.162,.311,root);
      cyl(bulb,x-s*.165,1.969,-d,.057,.45,.057,root);
      for(const y of [1.728,2.21])cyl(gold,x-s*.165,y,-d,.083,.061,.083,root);
      block(x,d,.328,.318);
    }
    for(const y of [3.415,5.235,7.055]){
      box(stone,s*1.692,y,-3.12,1.037,.191,3.482,root);
      box(gold,s*1.171,y+.514,-3.12,.044,.054,3.439,root);
      for(let j=0;j<19;j++)box(bronze,s*1.171,y+.278,-1.419-j*.19,.021,.434,.022,root);
    }
  }
  for(const s of [-1,1]){
    const gallery=kit.group(s*2.117,0,-3.25,root);
    gallery.rotation.y=-s*PI/2;
    windowBay(kit,gallery,1.386,1.223,1.646,'!#f4b150');
    box(bronze,0,.357,.14,1.55,.298,.207,gallery);
    for(let j=-1;j<=1;j++){
      box([wine,0x916393,0x376373][j+1],j*.387,1.143,.239,.34,.533,.048,gallery);
      ball(gold,j*.387,1.212,.271,.103,.109,.016,gallery);
      box(ivory,j*.387,.97,.276,.225,.035,.013,gallery);
    }
  }
  for(const d of [1.27,3.51,5.571]){
    const y=d<2?3.32:5.031;
    rod(bronze,[0,9.163,-d],[0,y,-d],.018,root);
    ball(bulb,0,y,-d,.138,.162,.138,root);
    cyl(gold,0,y+.137,-d,.126,.046,.126,root);
  }
  const end=kit.group(-.49,0,-6.201,root);
  box(rose,0,1.568,0,3.512,3.32,.163,end);
  block(-.49,6.201,3.512,.163);
  for(const s of [-1,1]){
    box(ink,s*.425,1.126,.169,.812,2.209,.061,end);
    box(0x305052,s*.425,1.185,.214,.748,2.023,.059,end);
    box(bulb,s*.425,1.532,.252,.417,.393,.02,end);
    rod(gold,[s*.102,.824,.27],[s*.102,1.28,.27],.028,end);
    for(let j=0;j<6;j++)box(j%2?wine:0x751e20,s*(.94+j*.117),1.152,.151,.139,2.291,.14+.062*(j%2),end);
  }
  lettering(kit,end,'环 艺 电 影 城   4F',2.703,3.02,.524,.181);
  for(const y of [2.364,3.047])for(let i=-10;i<=10;i++)ball(bulb,i*.146,y,.193,.035,.034,.037,end);
}
