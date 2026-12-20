import {label} from './shop-sign.js';
import {neighbour} from './liuduqiao.js';

const {PI,sin,cos,abs}=Math;
const wood=0xb5713b,edge=0xe2a357,walnut=0x6b3926,ivory=0xffebc9,red=0xb01e29,ink=0x243346;
const palette=[0x297686,0xffbc47,0xa52e2b,0xede3ba,0x32487d,0x72998b,0xe57548,0x783259];

// Each pair is printed on opposite sides of a hinged leaf.
function illustration(i){
  const canvas=document.createElement('canvas');
  canvas.width=320;canvas.height=400;
  const c=canvas.getContext('2d');
  const paper='#ffedc7',gold='#ffbc52',blue='#3475ca',dark='#172b56',orange='#ef5929';
  function rect(color,...a){c.fillStyle=color;c.fillRect(...a)}
  function disc(color,x,y,r){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*PI);c.fill();
  }
  function shape(color,...points){
    c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);
    for(const v of points.slice(1))c.lineTo(...v);
    c.fill();
  }
  function line(color,w,...points){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(...points[0]);
    for(const v of points.slice(1))c.lineTo(...v);
    c.stroke();
  }
  rect(paper,0,0,320,400);
  rect(dark,14,14,292,318);
  for(let j=0;j<104;j++){
    const x=21+((j*97+i*32)%276),y=22+((j*j*7+j*83+i*97)%300);
    disc(j%4?paper:gold,x,y,j%3?.95:1.9);
    if(j%17===0){rect(paper,x-5,y-.6,10,1.2);rect(paper,x-.6,y-5,1.2,10)}
  }
  if(i===0){
    disc(blue,160,496,202);
    shape(orange,[125,224],[161,330],[195,224]);
    shape(gold,[139,219],[160,305],[182,219]);
    for(const x of [122,160,198]){
      const y=x===160?48:126;
      shape(orange,[x-16,y+32],[x,y],[x+16,y+32]);
      rect(paper,x-16,y+32,32,219-y);
      rect(orange,x-16,192,32,15);
      rect('#7192bc',x-16,227,32,8);
    }
    disc(dark,160,104,10);
    for(let j=0;j<8;j++)disc(j%2?paper:'#abcde8',53+j*30,313,17);
  }else if(i===1){
    shape(orange,[129,97],[160,31],[191,97]);
    rect(paper,129,97,62,180);
    for(let j=0;j<3;j++){
      const y=102+j*58;
      rect(j===0?blue:gold,137,y,46,48);
      rect(paper,145,y+6,5,36);
      line(orange,3,[182,y+23],[216,y+23],[235,y+5]);
      disc(paper,236,y+4,6);
    }
    for(const x of [140,160,180])shape('#92adcc',[x-5,277],[x+5,277],[x+10,300],[x-10,300]);
  }else if(i===2){
    disc('#8bdcff',160,169,103);disc(blue,160,169,99);
    shape('#6ebd9c',[65,148],[108,98],[175,129],[157,168],[114,176],[94,206]);
    shape('#6ebd9c',[157,208],[220,170],[244,211],[199,251],[172,244]);
    const orbit=Array.from({length:65},(_,j)=>{
      const t=j*PI/32;
      return [160+130*cos(t),168+56*sin(t)-78*cos(t)];
    });
    line(paper,2,...orbit);disc(gold,...orbit[5],10);
  }else if(i===3){
    rect(paper,35,167,250,7);
    for(const x of [32,211]){
      rect(gold,x,132,77,73);
      for(let a=0;a<4;a++)for(let b=0;b<4;b++)rect(blue,x+3+a*18,135+b*17,16,15);
    }
    rect(paper,121,107,78,128);rect(gold,129,117,62,110);
    disc(blue,160,159,22);disc(dark,160,159,14);
    line(paper,5,[160,107],[160,66]);disc(orange,160,63,7);
    shape(paper,[109,243],[211,243],[160,268]);disc(gold,160,277,7);
  }else if(i===4){
    disc(blue,232,77,29);disc('#7cbfaa',225,67,13);
    shape('#9196b0',[14,213],[77,150],[121,202],[234,140],[306,192],[306,332],[14,332]);
    rect('#c9c6c6',14,241,292,91);
    for(const x of [91,229]){
      line(gold,6,[160,192],[x,260]);
      rect(dark,x-18,260,36,6);
    }
    rect(gold,112,154,96,54);rect(paper,129,106,62,48);rect(dark,138,118,44,22);
    for(let j=0;j<7;j++)disc('#88899c',39+j*39,281+23*sin(j),6+j);
  }else{
    disc(paper,160,122,66);disc('#e8902f',160,122,52);disc(dark,160,122,45);
    shape(blue,[125,111],[157,86],[186,94],[153,108]);
    for(const s of [-1,1]){
      line(paper,28,[160+s*29,193],[160+s*69,231],[160+s*88,203]);
      line(paper,31,[160+s*21,233],[160+s*29,295]);
      rect(orange,160+s*29-16,266,32,10);
    }
    rect(paper,116,173,88,76);rect(blue,131,194,58,36);
    for(const x of [143,160,177])disc(gold,x,211,5);
  }
  rect(paper,0,332,320,68);
  c.fillStyle=dark;c.font='bold 25px serif';
  c.fillText(['火箭升空','火箭剖面','环绕地球','人造卫星','月球着陆','太空漫步'][i],24,374);
  c.fillStyle='#a2442c';c.font='20px serif';c.fillText('0'+(i+1),263,373);
  return canvas;
}

function album({group,box,placard},p){
  const book=group(1.32,.821,-.837,p);
  book.rotation.order='YXZ';
  book.rotation.y=-PI/2;
  book.rotation.x=-PI/2+.327;
  box(red,0,0,-.034,.754,.483,.027,book);
  box(ivory,0,0,-.014,.731,.46,.033,book);
  const leaves=[0,1].map(()=>group(0,0,.008,book));
  for(let i=0;i<6;i++){
    const inner=i>0&&i<5,back=inner&&i%2===0;
    const pivot=inner?leaves[Math.floor((i-1)/2)]:book;
    const page=placard(illustration(i),i===0?-.18:.18,0,inner?(back?-.001:.001):.004,.36,pivot);
    if(back)page.rotation.y=PI;
  }
  return progress=>{
    leaves.forEach((leaf,i)=>{
      const t=Math.min(1,Math.max(0,progress-i));
      leaf.position.z=.008+.003*(i===0?1-t:t);
      leaf.rotation.y=-PI*t*t*(3-2*t);
    });
  };
}

function shelf({box},p,n,rows){
  const w=n*.082+.074,h=rows*.318+.086;
  box(walnut,0,h/2,-.108,w,h,.041,p);
  for(const s of [-1,1])box(wood,s*(w/2-.015),h/2,0,.03,h,.266,p);
  for(let j=0;j<=rows;j++){
    const y=.058+j*.318;
    box(edge,0,y,0,w,.046,.267,p);
    if(j===rows)break;
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*.082,b=.207+.046*sin(i*1.43+j*7),z=.012+.012*cos(i+j);
      box(palette[(i*5+j*3+Math.floor(i*i*.321+j*i*.49))%8],x,y+.023+b/2,z,.078,b,.178,p);
      box(ivory,x,y+.073,z+.092,.066,.028,.008,p);
    }
  }
}

export function bookstore(kit,p,walls,body,[ox,oy,oz]){
  const {box,group,rod,rock}=kit;
  const block=(x,z,w,d)=>walls.push([ox-z,oz+x,d/2,w/2,oy+2.2]);
  const detail=group(0,0,0,p);
  box(ivory,0,-.058,-1.804,4.15,.121,3.61,p);
  box(ivory,0,2.16,-1.804,4.15,.081,3.61,p);
  box(ivory,0,1.07,-3.555,4.15,2.14,.11,p);
  block(0,-3.37,4.15,.48);
  for(const s of [-1,1]){
    box(ivory,s*2.027,1.076,-1.805,.095,2.152,3.61,p);
    block(s*2.027,-1.805,.095,3.61);
    block(s*1.377,0,1.4,.07);
    box(wood,s*1.377,.143,0,1.4,.286,.086,p);
    for(const x of [.677,1.77])box(ink,s*x,1.055,0,.052,2.11,.058,p);
    box(ink,s*1.377,1.793,0,1.4,.045,.051,p);
    for(let i=0;i<3;i++){
      const z=-.59-1.16*i;
      box(walnut,s*.98,2.082,z,.187,.065,.79,p);
      for(const x of [-.042,.042])rod('!#fff9e2',[s*.98+x,2.041,z-.37],[s*.98+x,2.041,z+.37],.026,p);
    }
    const side=group(s*1.837,0,-2.35,detail);
    side.rotation.y=-s*PI/2;
    shelf(kit,side,17,5);
    block(s*1.84,-2.35,.27,1.475);
  }
  for(let j=-1;j<=1;j++)shelf(kit,group(j*1.311,0,-3.36,detail),15,4);
  label(kit,p,'新华书店',0,1.755,-3.483,2.233,'#ac171f','#fff2d8',130);
  // A low display divides the window alcove from the longer wall shelves.
  const display=group(-1.22,0,-.615,detail);
  display.rotation.y=PI/2;
  shelf(kit,display,10,2);
  box(wood,-1.483,.36,-.615,.41,.721,.901,p);
  block(-1.42,-.615,.67,.91);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const z=-.324-j*.292;
    box(ivory,-1.414,.744+.047*i,z,.35,.043,.23,detail);
    box(palette[(j*3+i)%8],-1.414,.767+.047*i,z,.358,.008,.238,detail);
  }
  const reader=neighbour(kit,detail,-1.086,-2.13,PI/2,0x647fa4);
  reader.scale.setScalar(.87);
  for(const s of [-1,1]){
    box(0xa43727,s*.103,1.067,.388,.217,.266,.033,reader).rotation.y=-s*.39;
  }
  block(-1.004,-2.13,.679,.468);
  box(wood,1.32,.687,-.837,.863,.081,1.197,p);
  for(const s of [-1,1])box(walnut,1.32,.341,-.837+s*.49,.748,.683,.068,p);
  block(1.32,-.837,.863,1.197);
  const poster=group(1.958,1.387,-.865,detail);
  poster.rotation.y=-PI/2;
  box(walnut,0,0,0,.528,.652,.035,poster);
  kit.placard(illustration(2),0,0,.022,.486,poster);
  box(walnut,1.505,.771,-.837,.048,.095,.692,detail);
  const turn=album(kit,detail);
  box(red,1.19,.274,-1.613,.391,.537,.232,detail);
  box(0x882632,1.19,.198,-1.486,.317,.284,.077,detail);
  rod(ink,[1.11,.564,-1.61],[1.27,.564,-1.61],.029,detail);
  for(const s of [-1,1])rod(ink,[1.19+s*.08,.49,-1.61],[1.19+s*.08,.56,-1.61],.016,detail);
  block(1.19,-1.613,.403,.255);
  box(wood,1.585,.787,-.344,.114,.125,.123,detail);
  for(let i=0;i<5;i++)rock(0x558746,1.585+.051*sin(i*2.5),.889,-.344+.051*cos(i*2.5),.049,.088,.049,detail);

  const pos=body.position;
  const inside=()=>abs(pos.z-oz)<2.075&&pos.x>ox&&pos.x<ox+3.61;
  let page=-1,progress=0;
  function reset(){page=-1;progress=0;turn(0)}
  function focus(camera,view){
    const k=Math.max(1,.968/camera.aspect);
    const [eye,target]=[
      [[0,1.35,.345],[0,1.068,-3.35]],
      [[-.504,1.297,-1.498],[1.32,.895,-.68]],
      [[1.32-.527*k,.821+.425*k,-.837],[1.32,.821,-.837]]
    ][view];
    const world=([x,y,z])=>[ox-z,oy+y,oz+x];
    camera.position.set(...world(eye));
    camera.lookAt(...world(target));
  }
  reset();
  return {
    get active(){return page>=0},
    action(){
      if(page>=0)return progress<page?'':page===2?'放下书':'翻页';
      return inside()&&abs(pos.x-ox-.837)<.76&&pos.z-oz>-.235?'翻开航天画册':'';
    },
    interact(){
      if(!this.action())return;
      if(page===2)reset();
      else page++;
    },
    reset,
    update(dt,reduced){
      if(progress<page){
        progress=reduced?page:Math.min(page,progress+dt/.58);
        turn(progress);
      }
    },
    preview(camera,i,t){
      focus(camera,Math.min(i,2));
      const flip=start=>Math.min(1,Math.max(0,(t-start)/.58));
      turn(i===5?flip(1.5)+flip(3.58):Math.max(0,i-2));
    },
    detail(eye){detail.visible=Math.hypot(eye.x-ox,eye.z-oz)<18},
    frame(camera){
      if(page>=0)focus(camera,2);
      else if(inside()){
        camera.position.set(pos.x,Math.min(oy+1.85,pos.y+1.27),pos.z);
        camera.rotateX(.12);
      }else return false;
      body.visible=false;
      return true;
    }
  };
}
