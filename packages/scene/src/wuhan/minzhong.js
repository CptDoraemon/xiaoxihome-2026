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
  if(!entry){
    box(stone,0,1.55,0,w+.012,3.96,.21,p);
    box(rose,0,-.326,0,w+.038,.792,.251,p);
  }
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
  hole.moveTo(-.85,3.38);hole.lineTo(-.85,8.02);hole.lineTo(1.61,8.02);hole.lineTo(1.61,3.38);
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
  const vault=new T.Mesh(new T.CylinderGeometry(1.23,1.23,4.64,12,1,true,-PI/2,PI),glass);
  vault.rotation.x=-PI/2;vault.position.set(.38,9.19,-5.7);root.add(vault);
  for(let i=0;i<=12;i++){
    const a=i*PI/12,x=.38+1.23*cos(a),y=9.19+1.23*sin(a);
    box(ink,x,y,-5.7,.033,.033,4.64,root);
    if(i===12)break;
    for(let j=0;j<=7;j++){
      const z=-3.38-j*4.64/7;
      rod(bronze,[x,y,z],[.38+1.23*cos(a+PI/12),9.19+1.23*sin(a+PI/12),z],.023,root);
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
  const walk=circulation(body,fixtures);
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
    ...walk,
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
    clear(x,z,street){
      const u=z-axis,d=x-west;
      if(!inside(u,d))return true;
      const y=street?0:feet,next=ground(u,d,y);
      if(Math.abs(next-y)>.32)return false;
      const level=nearest(next);
      if(level&&(d<1.04||d>11.08||inBox(u,d,voidBox,.24)))return false;
      if(d>start-.21&&d<end+.21&&rails.some(edge=>Math.abs(u-edge)<.205))return false;
      if(d>start-.2&&d<end+.2&&u>rails[1]&&level!==1&&level!==2)return false;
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
    const floor=new T.Mesh(geo,new T.MeshStandardMaterial({color:i?0xe7bd96:0xf1d3b2,roughness:.47,emissive:0x472913}));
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
        box(rose,x,y-.122,-(a+b)/2,.107,.213,b-a,hall);
        box(gold,x,y-.195,-(a+b)/2,.122,.032,b-a,hall);
      }
      for(const d of [a,b]){
        fence(l,d,r,d,y);
        box(rose,(l+r)/2,y-.122,-d,r-l,.213,.102,hall);
        box(gold,(l+r)/2,y-.195,-d,r-l,.033,.124,hall);
      }
    }
    for(const d of [start,end]){
      const landing=d===start?i===0||i===2:i===1||i===3;
      if(!landing)fence(rails[0],d,rails[2],d,y);
      else if(!i||i===3)fence(rails[1],d,rails[2],d,y);
    }
    for(const x of [rails[0],rails[2]])fence(x,start,x,end,y);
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
    for(const x of [-1.43,2.24]){
      box(bronze,x,y+.013,-9.506,.034,.016,1.92,hall);
    }
    box(rose,.405,y+.013,-8.555,3.736,.017,.039,hall);
    // Backlit display panels frame the long north gallery.
    for(const d of [2.054,9.547]){
      const panel=group(-2.132,y,-d,hall);
      panel.rotation.y=PI/2;
      windowBay(kit,panel,1.33,1.009,1.413,i%2?'!#ebad68':'!#ffcc89');
    }
  }
  for(let j=0;j<10;j++){
    const d=1+j*1.04;
    box(rose,.39,.005,-d,3.612,.009,.029,hall);
  }
  for(const u of [-.85,1.63])box(bronze,u,.009,-5.92,.036,.009,9.38,hall);
  for(const d of [4.08,5.63,7.18]){
    rod(gold,[.36,10.37,-d],[.36,8.59,-d],.017,hall);
    ball(bulb,.36,8.5,-d,.143,.141,.143,hall);
    cyl(gold,.36,8.632,-d,.134,.049,.134,hall);
  }
  stage(kit,hall);
  fixtures[0].push([-2.22,-.901,4.13,7.17]);
  stores(kit,hall,fixtures);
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

function stores(kit,hall,fixtures){
  const {group,box,ball,cyl,rod}=kit;
  const colors=[0xe45659,0x34738a,0xf09e32,0xa390cb,0x368977,0xfcb7cf,ivory];
  for(const [i,y] of levels.entries()){
    const p=group(.36,y,-11.201,hall);
    box(bronze,0,.94,0,4.788,1.883,.156,p);
    box(0x432631,0,.88,.092,4.535,1.473,.074,p);
    const name=['民众乐园','音乐天地','时尚衣橱','环艺电影城'][i];
    p.name=name+'店面';
    lettering(kit,p,name,1.673,2.543,.401,.173);
    fixtures[i].push([-2.08,2.84,10.351,11.53]);
    if(i===1){
      for(let j=-5;j<=5;j++){
        const x=j*.389;
        for(let k=0;k<3;k++){
          const h=.396+k*.371;
          box(colors[(j+7+3*k)%7],x,h,.179,.331,.332,.055,p);
          cyl(ink,x,h,.219,.137,.023,.137,p).rotation.x=PI/2;
          cyl(gold,x,h,.239,.037,.019,.037,p).rotation.x=PI/2;
        }
      }
      for(const h of [.207,.579,.948,1.313])box(rose,0,h,.182,4.439,.039,.209,p);
      box(bronze,0,.338,.604,2.62,.677,.387,p);
      for(let j=-6;j<=6;j++)box(colors[(j+7)%7],j*.184,.749,.608,.174,.201,.029,p).rotation.x=-.245;
    }else if(i===2){
      rod(gold,[-2.09,1.381,.32],[2.09,1.381,.32],.026,p);
      for(let j=-4;j<=4;j++){
        const x=j*.453,c=colors[(j+5)%7];
        box(c,x,.863,.348,.311,.562,.092,p);
        for(const s of [-1,1]){
          box(c,x+s*.178,1.035,.35,.141,.23,.09,p).rotation.z=s*.45;
          rod(gold,[x,1.291,.345],[x+s*.135,1.107,.345],.012,p);
        }
        box(ivory,x,1.119,.397,.075,.049,.015,p);
        box(gold,x,1.344,.324,.026,.118,.027,p);
      }
      box(wine,3,.854,.188,.783,1.706,.897,p);
      lettering(kit,group(3,0,.65,p),'大头贴',1.501,.757,.244,0);
      for(let j=0;j<5;j++)box(j%2?0xdf5367:0x903053,2.749+j*.129,.806,.654,.13,1.077,.059,p);
      fixtures[i].push([2.9,3.819,10.46,11.44]);
    }else if(i===3){
      for(let j=-9;j<=9;j++)for(const h of [1.434,1.922])ball(bulb,j*.155,h,.201,.034,.034,.042,p);
      for(const s of [-1,1]){
        box(wine,s*1.742,.866,.194,.831,1.731,.112,p);
        box(bulb,s*1.742,1.176,.255,.332,.298,.021,p);
        rod(gold,[s*1.5,.68,.285],[s*1.5,1.023,.285],.019,p);
      }
      box(rose,0,.391,.433,2.32,.782,.693,p);
      box(gold,0,.801,.433,2.36,.054,.737,p);
      box(ink,0,1.105,.272,.584,.419,.111,p);
      lettering(kit,p,'售 票',1.106,.539,.268,.336);
      for(let j=-5;j<=5;j++)box(j%2?bronze:wine,j*.197,.409,.793,.184,.688,.027,p);
      box(gold,0,.109,.819,2.31,.042,.048,p);
      for(let i=0;i<2;i++)box(0xff9aa6,.352+i*.059,.837,.651,.168,.01,.081,p).rotation.y=i*.44;
    }else{
      for(const s of [-1,1])windowBay(kit,group(s*1.114,0,.056,p),1.86,.842,1.234,'!#ffd585');
      box(rose,0,.415,.523,2.48,.83,.517,p);
      box(ivory,0,.832,.518,2.59,.046,.574,p);
      lettering(kit,p,'服务台',.514,1.183,.322,.804);
    }
  }
}
