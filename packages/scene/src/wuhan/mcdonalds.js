import {neighbour} from './liuduqiao.js';

const red=0xd62223,wine=0x96151b,yellow=0xffba14,white=0xffefd4,black=0x252535,blue=0x2364b3;
const {PI,sin,cos,abs}=Math;

function arches({rod},p,x,y,z,r){
  for(const s of [-1,1]){
    const at=t=>[x+s*r*(1+cos(t*PI/10)),y+r*3*sin(t*PI/10),z];
    for(let i=0;i<10;i++)rod('!#ffcb16',at(i),at(i+1),r*.24,p);
  }
}

function policeCar(kit,p){
  const {box,cyl}=kit;
  box(red,0,.071,0,.342,.073,.151,p);
  box(red,-.017,.126,0,.195,.071,.141,p);
  box(black,0,.041,0,.349,.017,.147,p);
  for(const s of [-1,1]){
    box(blue,-.017,.131,s*.071,.167,.046,.006,p);
    box(red,-.023,.131,s*.074,.009,.052,.006,p);
    box(yellow,0,.082,s*.076,.325,.009,.004,p);
    box(red,0,.081,s*.079,.082,.053,.005,p);
    arches(kit,p,0,.058,s*.082,.014);
    box(blue,-.017+s*.099,.13,0,.006,.047,.128,p);
    box(white,.172,.076,s*.052,.009,.027,.034,p);
    box(wine,-.172,.071,s*.052,.009,.028,.037,p);
    box(s>0?'!#ff3132':'!#327aff',-.02,.18,s*.026,.043,.026,.05,p);
    for(const t of [-1,1]){
      cyl(black,t*.111,.044,s*.074,.044,.036,.044,p).rotation.x=PI/2;
      cyl(yellow,t*.111,.044,s*.094,.025,.009,.025,p).rotation.x=PI/2;
    }
  }
  box(black,.174,.072,0,.008,.04,.066,p);
  for(const y of [.063,.073,.083])box(white,.179,y,0,.005,.004,.063,p);
  box(white,-.02,.166,0,.051,.009,.118,p);
}

function lunch(kit,p){
  const {box,cyl,rod,group,rock}=kit;
  box(0x723627,0,.018,0,1.077,.036,.68,p);
  box(white,0,.039,0,1.028,.009,.637,p);
  for(const s of [-1,1]){
    box(0x723627,s*.53,.045,0,.02,.035,.68,p);
    box(0x723627,0,.045,s*.331,1.06,.035,.021,p);
  }
  const cup=group(-.411,.046,-.192,p);
  cyl(white,0,.152,0,.097,.304,.097,cup);
  cyl(red,0,.177,0,.099,.119,.099,cup);
  arches(kit,cup,0,.139,.1,.023);
  cyl(white,0,.306,0,.109,.024,.109,cup);
  rod(red,[0,.31,0],[-.045,.485,0],.012,cup);
  const carton=group(-.116,.044,-.172,p);
  box(red,0,.134,0,.304,.267,.23,carton);
  for(const s of [-1,1]){
    box(red,0,.321,s*.056,.305,.166,.015,carton).rotation.x=-s*.77;
    arches(kit,carton,0,.384,s*.01,.038);
  }
  arches(kit,carton,0,.071,.12,.042);
  const fries=group(-.377,.047,.133,p);
  box(red,0,.079,0,.197,.157,.124,fries);
  arches(kit,fries,0,.045,.065,.026);
  for(let j=0;j<15;j++){
    const i=j%5-2;
    box(j%3?yellow:0xffdc64,i*.041,.181,.034*(Math.floor(j/5)-1),.03,.17+.064*sin(j*8),.026,fries).rotation.z=-i*.13;
  }
  for(const s of [-1,1]){
    const wing=group(-.085+s*.104,.109,.15,p);
    wing.rotation.y=s*.39;
    for(let i=0;i<5;i++){
      const r=.048+i*.008;
      rock(i%2?0xde7321:0xcc5618,.011*sin(i),0,(i-2)*.055,r,r,r,wing);
      for(let k=0;k<6;k++){
        const a=k*.59;
        rock((i+k)%2?0xfa9a30:0xe87923,r*cos(a),r*sin(a)*.87,(i-2)*.055,.019,.02,.025,wing);
      }
    }
  }
  const toy=group(.315,.049,.034,p);
  toy.rotation.y=-.51;
  policeCar(kit,toy);
}

function playground(kit,p){
  const {box,rod,ball,cyl}=kit;
  box(blue,0,.17,0,1.19,.34,1.63,p);
  for(let i=0;i<70;i++)ball([red,yellow,blue,0x61ae67][(i*7+Math.floor(i/7))%4],i%7*.157-.46,.366+.033*sin(i),Math.floor(i/7)*.156-.71,.087,.089,.087,p);
  for(const x of [-.53,.53])for(const z of [-.76,.76]){
    cyl(red,x,1.19,z,.043,2.38,.043,p);
    if(x>0)rod(yellow,[x,2.28,z],[-x,2.28,z],.033,p);
  }
  box(red,0,1.31,.434,1.11,.084,.661,p);
  for(let j=0;j<5;j++)rod(blue,[.26,.55+j*.181,.13],[.493,.55+j*.181,.13],.032,p);
  for(let j=0;j<12;j++){
    const t=j/11,y=1.31-.872*(1-cos(t*PI))/2,z=.12-t*.804;
    box(yellow,-.13,y,z,.588,.116,.117,p);
    for(const s of [-1,1])ball(yellow,-.13+s*.259,y+.069,z,.061,.115,.085,p);
  }
  const child=neighbour(kit,p,-.13,.34,PI,0x5eac75);
  child.position.y=1.35;
  child.scale.setScalar(.51);
}

function counter(kit,p){
  const {box,cyl}=kit;
  box(red,0,.468,-2.62,4.12,.936,.499,p);
  box(white,0,.949,-2.62,4.18,.073,.544,p);
  box(red,0,1.86,-3.42,4.18,.713,.16,p);
  arches(kit,p,0,1.956,-3.32,.047);
  for(let j=-3;j<=3;j++){
    const x=j*.56;
    box(black,x,1.733,-3.287,.556,.407,.06,p);
    box(j%2?'!#d62620':'!#ffab24',x,1.735,-3.25,.495,.36,.021,p);
    if(j%2){
      box(red,x,1.687,-3.231,.184,.142,.017,p);
      for(let i=-2;i<=2;i++)box(yellow,x+i*.041,1.811,-3.231,.029,.107+.05*cos(i),.018,p);
    }else if(j===0){
      box(white,x,1.711,-3.23,.152,.215,.022,p);
      box(red,x,1.717,-3.216,.154,.081,.014,p);
      box(white,x,1.824,-3.225,.184,.022,.036,p);
      box(white,x,1.857,-3.227,.019,.054,.018,p);
    }else{
      box(white,x,1.64,-3.22,.33,.024,.02,p);
      for(const side of [-1,1]){
        kit.rock(0xae4817,x+.07*side,1.72,-3.216,.076,.067,.034,p);
        kit.rod(white,[x+.07*side,1.738,-3.219],[x+.12*side,1.813,-3.219],.016,p);
      }
    }
  }
  const staff=neighbour(kit,p,.46,-3.101,0,white);
  staff.scale.setScalar(.91);
  box(red,0,1.101,.172,.346,.42,.023,staff);
  cyl(red,0,1.706,0,.255,.146,.255,staff);
  box(red,0,1.647,.224,.404,.034,.203,staff);
  arches(kit,staff,0,1.667,.258,.027);
  box(black,-.069,1.102,-2.63,.403,.25,.142,p);
  box(0x438787,-.069,1.116,-2.549,.322,.104,.032,p);
  for(const x of [-1.62,-1.39,-1.16]){
    cyl(white,x,1.201,-2.62,.09,.429,.09,p);
    for(let k=0;k<6;k++)cyl(red,x,1.147+k*.045,-2.62,.093,.018,.093,p);
  }
}

export function restaurant(kit,p,walls,body,origin){
  const {group,box,cyl}=kit;
  const [ox,oy,oz]=origin;
  // The facade faces west. Local X runs south and negative Z goes into the shop.
  const block=(x,z,w,d)=>walls.push([ox-z,oz+x,d/2,w/2,oy+2.25]);
  box(white,0,1.09,-3.56,4.36,2.18,.1,p);
  box(white,0,2.159,-1.805,4.36,.082,3.61,p);
  box(0xc59d76,0,-.054,-1.805,4.36,.11,3.61,p);
  block(0,-2.96,4.36,1.2);
  for(const s of [-1,1]){
    box(white,s*2.127,1.072,-1.805,.105,2.145,3.61,p);
    block(s*2.127,-1.805,.105,3.61);
    block(s*1.437,0,1.484,.098);
    box(wine,s*1.437,.142,0,1.484,.28,.1,p);
    for(const x of [.695,1.477,2.08])box(black,x*s,1.146,0,.059,2.081,.074,p);
    for(let i=0;i<16;i++)box(red,s*2.066,1.02+.218*(i%2),-.115-i*.218,.027,.217,.217,p);
  }
  for(let i=0;i<10;i++)for(let j=0;j<8;j++){
    const x=(i-4.5)*.436,z=-(j+.5)*.45;
    box((i+j)%2?0xffdaa9:0xffefcf,x,.003,z,.429,.016,.443,p);
    if(i%3===1&&j%3===2)box('!#fff4d2',x,2.106,z,.397,.032,.399,p);
  }
  counter(kit,p);
  const play=group(1.437,0,-1.116,p);
  play.scale.y=.86;
  playground(kit,play);
  block(1.437,-1.116,1.19,1.63);
  box(red,-1.936,.618,-.881,.213,1.235,1.527,p);
  box(red,-1.735,.434,-.881,.525,.189,1.524,p);
  block(-1.735,-.881,.525,1.524);
  box(0xffc97c,-1.123,.811,-.869,.84,.087,1.296,p);
  cyl(black,-1.123,.382,-.869,.084,.766,.084,p);
  block(-1.123,-.869,.84,1.296);
  const bag=group(-1.736,.534,-1.393,p);
  box(wine,0,.316,0,.293,.584,.39,bag);
  box(red,.141,.225,0,.113,.317,.308,bag);
  box(white,.199,.312,0,.012,.017,.292,bag);
  box(black,0,.632,0,.058,.047,.178,bag);
  for(const s of [-1,1])box(black,0,.589,s*.077,.058,.096,.029,bag);
  const tray=group(-1.123,.855,-.869,p);
  tray.rotation.y=-PI/2;
  lunch(kit,tray);
  const pos=body.position;
  let view=0;
  const inside=()=>abs(pos.z-oz)<2.17&&pos.x>ox&&pos.x<ox+3.61;
  function seat(camera,i){
    const k=Math.min(1.84,Math.max(1,1.31/camera.aspect));
    const [eye,target]=[
      [[0,1.36,.42],[0,1.02,-2.94]],
      [[-1.777,1.384,-.71],[.523,.535,-1.329]],
      [[-1.124-.546*k,.97+.649*k,-.865],[-1.124,.98,-.865]],
      [[-1.157-.403*k,.985+.189*k,-.554+.075*k],[-1.157,.974,-.554]],
      [[-.593,1.295,-2.013],[1.418,1.113,-1.113]]
    ][i];
    const world=([x,y,z])=>[ox-z,oy+y,oz+x];
    camera.position.set(...world(eye));
    camera.lookAt(...world(target));
  }
  return {
    seat,
    get active(){return view!==0},
    action(){
      if(view)return ['','看看套餐','看看小警车','起身'][view];
      return inside()&&pos.z-oz<.256&&pos.x-ox<1.94?'坐下':'';
    },
    interact(){if(this.action())view=(view+1)%4},
    reset(){view=0},
    detail(eye){tray.visible=Math.hypot(eye.x-ox,eye.z-oz)<10},
    frame(camera){
      if(view)seat(camera,view);
      else if(inside()){
        camera.position.set(pos.x,Math.min(oy+1.84,pos.y+1.29),pos.z);
        camera.rotateX(.12);
      }else return false;
      body.visible=false;
      return true;
    }
  };
}
