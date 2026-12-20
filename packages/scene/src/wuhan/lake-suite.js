import {label} from './shop-sign.js';
import {elevation} from './ring.js';

const {PI}=Math;
const oak=0xdba877,white=0xfff3dc,linen=0xe3ddd0,ink=0x284048,blue=0x7ca4b2;
const glow='!#ffefbd',rise=2.68,back=-2.36,front=2.92;
const clamp=n=>Math.max(0,Math.min(1,n));
const stairHeight=z=>rise*clamp((1.94-z)/3.15);

function plant({cyl,rock,rod},p,x,y,z,r){
  cyl(white,x,y+r*.62,z,r*.81,r*1.24,r*.62,p);
  for(let i=0;i<6;i++){
    const a=i*2.4,X=x+r*.76*Math.cos(a),Z=z+r*.76*Math.sin(a),h=y+r*(1.68+i*.21);
    rod(0x496e4c,[x,y+r,z],[X,h,Z],r*.054,p);
    rock(i%2?0x66965a:0x428575,X,h,Z,r*.49,r*.79,r*.33,p).rotation.z=-.82*Math.cos(a);
  }
}

function studio(kit,p){
  const {box,rod,cyl,ball}=kit;
  // Keep the central sight line from the lift to the lake clear.
  box(oak,0,-.088,.28,4.22,.176,5.28,p);
  box(0x376965,2.61,-.088,.28,1.0,.176,5.28,p);
  box(white,0,1.25,back,4.22,2.5,.12,p);
  for(const s of [-1,1]){
    box(linen,s*2.05,1.25,-.44,.12,2.5,3.83,p);
    box(ink,s*.32,1.024,-2.284,.627,2.048,.048,p);
    box(0x7c9495,s*.322,1.026,-2.25,.593,2.02,.024,p);
    box(oak,s*.69,1.07,-2.24,.084,2.14,.127,p);
    box(white,s*1.94,1.26,1.46,.15,2.52,.18,p);
    box(ink,s*.83,1.23,1.46,.049,2.46,.066,p);
    box(ink,s*1.36,.072,1.46,1.012,.063,.072,p);
    for(let i=0;i<4;i++)box(i%2?linen:white,s*(1.84-i*.068),1.25,1.34,.08,2.42,i%2?.143:.116,p);
  }
  box(oak,0,2.122,-2.24,1.47,.082,.127,p);
  label(kit,p,'10 F',0,2.286,-2.278,.47,'#244247','#ffedbc',196);
  box(glow,.824,1.12,-2.275,.079,.16,.048,p);
  box(ink,0,2.406,1.47,3.85,.132,.108,p);
  for(const z of [-1.77,.94])box(glow,0,2.482,z,3.61,.035,.056,p);
  // Low modular sofa and woven rug.
  box(0xb9cacc,.79,.019,-.18,2.15,.031,2.44,p);
  for(const z of [-1.27,.91])box(linen,.79,.041,z,2.14,.011,.072,p);
  box(0x507985,1.56,.209,-.18,.812,.35,2.17,p);
  box(blue,1.861,.578,-.18,.235,.592,2.17,p);
  for(const s of [-1,1]){
    box(blue,1.441,.443,-.18+s*.468,.634,.154,.906,p);
    box(blue,1.51,.546,-.18+s*1.01,.777,.235,.158,p);
    box(s===1?white:0xe5a260,1.661,.702,-.18+s*.67,.166,.389,.402,p).rotation.z=.22;
  }
  cyl(oak,.701,.402,-.17,.326,.064,.326,p);
  cyl(ink,.701,.214,-.17,.05,.33,.05,p);
  cyl(white,.712,.51,-.14,.072,.15,.061,p);
  cyl(0x835230,.712,.586,-.14,.057,.006,.057,p);
  // A narrow desk, flat LCD and an oak daybed in the opposite alcove.
  box(oak,-1.69,.76,.687,.605,.081,1.23,p);
  for(const z of [.126,1.24])box(oak,-1.714,.36,z,.53,.72,.057,p);
  box(ink,-1.853,1.163,.62,.053,.463,.792,p);
  box(0x598996,-1.818,1.163,.62,.025,.407,.742,p);
  box(ink,-1.853,.889,.62,.053,.187,.078,p);
  box(linen,-1.545,.826,.62,.16,.038,.512,p);
  cyl(oak,-1.171,.45,.63,.206,.066,.206,p);
  cyl(ink,-1.171,.225,.63,.052,.45,.052,p);
  plant(kit,p,-1.729,.802,1.135,.103);
  box(oak,-1.48,.17,-1.171,.977,.34,1.989,p);
  box(white,-1.48,.398,-1.171,.95,.15,1.952,p);
  box(0xa0c7d3,-1.48,.488,-.945,.966,.114,1.423,p);
  box(linen,-1.48,.556,-1.903,.708,.161,.358,p);
  for(const [z,tone] of [[-.93,0xc58154],[-1.57,0x478188]]){
    box(oak,-1.97,1.493,z,.049,.78,.565,p);
    box(white,-1.93,1.493,z,.04,.711,.492,p);
    ball(tone,-1.897,1.52,z,.02,.201,.2,p);
  }
  rod(ink,[1.46,2.48,-1.714],[1.46,1.73,-1.714],.014,p);
  ball(glow,1.46,1.682,-1.714,.145,.145,.145,p);
  plant(kit,p,1.533,0,-1.66,.31);
}

function terrace(kit,p){
  const {box,rod,cyl}=kit;
  function rail(x,z,u,v,y,h=y){
    const length=Math.hypot(u-x,v-z),n=Math.ceil(length/.69);
    for(let i=0;i<=n;i++){
      const t=i/n,X=x+(u-x)*t,Z=z+(v-z)*t,Y=y+(h-y)*t;
      rod(ink,[X,Y-.02,Z],[X,Y+.919,Z],.027,p);
    }
    for(const a of [.289,.563,.925])rod(a>.9?oak:ink,[x,y+a,z],[u,h+a,v],a>.9?.039:.016,p);
  }
  rail(-2.04,1.46,-2.04,front,0);
  rail(-2.04,front,3.12,front,0);
  plant(kit,p,-1.712,0,2.546,.229);
  // One continuous flight along the east wall, entered from the balcony.

  for(let i=0;i<16;i++){
    const z=1.94-(i+.5)*3.15/16;
    box(0xdeb78e,2.602,stairHeight(z)-.073,z,1.008,.222,3.15/16+.004,p);
  }
  rail(3.102,front,3.102,1.94,0);
  rail(3.102,1.94,3.102,-1.21,0,rise);
  rail(2.091,1.94,2.091,-1.21,0,rise);
  box(white,0,rise-.091,-.448,4.22,.182,3.942,p);
  box(white,2.606,rise-.091,-1.815,1.012,.182,1.21,p);
  rail(3.102,-1.21,3.102,back,rise);
  rail(-2.04,back,3.102,back,rise);
  rail(-2.04,back,-2.04,1.476,rise);
  rail(-2.04,1.476,2.091,1.476,rise);
  rail(2.091,1.476,2.091,-1.21,rise);
  rail(2.091,1.46,2.091,1.94,0);
  // Lake-facing slatted seat and a low garden on the skyline side.
  for(const x of [-1.49,-.29])box(ink,x,rise+.192,-.47,.099,.384,.46,p);
  for(let i=0;i<4;i++)box(oak,-.89,rise+.411,-.69+i*.144,1.721,.082,.123,p);
  for(let i=0;i<4;i++){
    const x=-.95+i*.536;
    box(0x668681,x,rise+.208,-1.95,.524,.416,.469,p);
    plant(kit,p,x,rise+.392,-1.95,.17+.06*(i%2));
  }
  for(const x of [-1.899,1.958]){
    cyl(ink,x,rise+.33,1.327,.056,.66,.056,p);
    cyl(glow,x,rise+.74,1.327,.079,.18,.079,p);
  }
}

// Dimensions are shared by the apartment, the service bay and the floors below it.
export const suiteScale=.9;
const lobbyHeight=2.65,storey=1.82;
const tenth=lobbyHeight+8*storey;

function facade(kit,base,night){
  const {box,group,rock}=kit;
  const trim=0x376965,glass=0x40647b;
  const face=group(0,0,back,base);
  face.rotation.y=PI;
  box(0xb4b4a7,.5,1.13,-.42,5.22,2.95,3.88,base);
  for(const s of [-1,1]){
    box(ink,s*.96,1.29,1.549,1.64,1.732,.086,base);
    for(const d of [-.38,.38])box(glass,s*.96+d,1.29,1.604,.691,1.54,.046,base);
    box(white,s*.96,.386,1.626,1.76,.114,.191,base);
    box(ink,s*.389,1.055,.052,.756,2.11,.064,face);
    box(0x749797,s*.389,1.065,.092,.673,1.932,.04,face);
    box(white,s*.091,1.012,.133,.032,.42,.042,face);
    box(oak,s*.84,1.081,.07,.114,2.162,.192,face);
    box(glow,s*1.147,1.548,.11,.074,.52,.08,face);
  }
  box(ink,0,2.35,.393,2.981,.128,.98,face);
  box(glow,0,2.273,.767,2.68,.029,.041,face);
  label(kit,face,'↑ 10 F',0,1.803,.128,.714,'#234556','#fff1bb',132);
  // Stop the core inside the top slab so only the finish is exposed.
  const soffit=tenth-.152;
  box(linen,0,(soffit+lobbyHeight)/2,-.42,4.22,soffit-lobbyHeight,3.88,base);
  box(trim,2.61,(soffit+lobbyHeight)/2,.28,1.003,soffit-lobbyHeight,5.28,base);
  box(white,.5,lobbyHeight-.047,.28,5.27,.133,5.29,base);
  for(const s of [-1,1]){
    box(trim,s*2.032,soffit/2,back-.044,.153,soffit,.096,base);
    box(trim,s*2.032,soffit/2,2.824,.153,soffit,.168,base);
  }
  for(let i=0;i<8;i++){
    const y=lobbyHeight+i*storey;
    box(oak,.51,y+.038,.28,5.23,.076,5.28,base);
    box(0x608984,0,y+.315,2.827,4.054,.49,.093,base);
    box(ink,0,y+.624,2.834,4.071,.067,.086,base);
    box(0x263f4a,2.61,y+1.018,2.934,.54,.842,.044,base);
    for(const s of [-1,1]){
      const a=s*.949,h=y+1.012;
      box(glass,a,h,back-.03,1.42,.979,.064,base);
      box(glass,a,h,1.543,1.479,1.319,.063,base);
      box(white,a,h,back-.096,.055,.995,.044,base);
      box(trim,a,h-.558,back-.078,1.601,.086,.183,base);
      box(ink,a,h,1.604,.055,1.362,.056,base);
      for(const d of [-1.33,.462])
        box(glass,s<0?-2.131:3.133,h,d,.053,.967,.915,base);
      if((i*7+s*3+10)%5<2){
        box('!#ffd698',a,h,back-.075,1.39,.948,.016,night);
        box('!#ffe5ae',a,h,1.582,1.421,1.27,.012,night);
      }
    }
    const a=i%2?1.03:-1.03;
    box(0xb46237,a,y+.534,2.915,1.053,.206,.162,base);
    for(let j=-1;j<=1;j++)rock(j?0x629448:0xf58986,a+j*.319,y+.727,2.915,.185,.162,.131,base);
  }
}

// The closed car is rendered alone while passing the inaccessible floors.
export function lakeSuite(kit,body,base,night){
  const {group,box}=kit;
  const {x,z}=base.position;
  const floor=base.position.y+tenth;
  const yaw=base.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
  const world=(u,v)=>[x+suiteScale*(c*u+s*v),z+suiteScale*(c*v-s*u)];
  const local=(X,Z)=>[((X-x)*c-(Z-z)*s)/suiteScale,((X-x)*s+(Z-z)*c)/suiteScale];
  base.scale.set(suiteScale,1,suiteScale);
  const lamps=group(0,0,0,base);
  night.push(lamps);
  facade(kit,base,lamps);
  const p=group(0,tenth,0,base);
  p.name='W05 lake suite';
  studio(kit,p);
  terrace(kit,p);
  const car=group(x,0,z);
  const panel=group(0,0,0,car);
  panel.rotation.y=PI;
  box('!#243d42',0,1.2,-1,5,3,.08,panel);
  for(const s of [-1,1]){
    box('!#8ba4a3',s*.423,1.08,-.91,.833,2.16,.043,panel);
    box('!#e9b988',s*.89,1.17,-.9,.077,2.42,.059,panel);
    box(glow,s*.98,1.16,-.87,.019,2.24,.022,panel);
  }
  const digits=Array.from({length:10},(_,i)=>label(kit,panel,(i+1)+' F',0,2.33,-.891,.52,'#152f37','#ffdc9b',185));
  car.visible=false;
  let level='street',trip=null,seated=false;
  const pos=body.position;
  function action(){
    if(trip)return '';
    const [u,v]=local(pos.x,pos.z);
    if(seated)return '起身';
    if(level==='roof'&&Math.hypot(u+.89,v+.47)<1.39)return '坐下看湖';
    if(level==='street'&&Math.abs(u)<1.02&&v> -4.01&&v<back)return '上十楼';
    if(level==='room'&&Math.abs(u)<.92&&v< -1.16)return '下一楼';
    return '';
  }
  function finish(up){
    const [X,Z]=world(0,up?-1.51:-3.38);
    level=up?'room':'street';
    pos.set(X,up?floor:elevation(X,Z)+.12,Z);
    body.rotation.y=up?yaw:yaw+PI;
    trip=null;
    car.visible=false;
  }
  function surface(X,Z){
    const [u,v]=local(X,Z);
    if(v<back+.24||u< -1.77||u>2.87)return null;
    if(u>2.09){
      if(v>front-.24||u<2.302&&v> -1.41&&v<2.158)return null;
      if(level==='room'&&v<2.158||level==='roof'&&v> -1.41)return null;
      return floor+stairHeight(v);
    }
    const roof=level==='roof'||level==='stairs'&&local(pos.x,pos.z)[1]< -1.21;
    if(roof){
      if(v>1.23||u>1.855&&v> -1.41)return null;
      if(u> -1.46&&u<1.13&&v< -1.49)return null;
      if(u<.22&&v> -1.02&&v<.047)return null;
      return floor+rise;
    }
    if(u>1.77&&v<2.158||v>front-.24)return null;
    if(Math.abs(v-1.46)<.24&&Math.abs(u)>.583)return null;
    if(u< -1.226&&v>2.071)return null;
    if(v<1.42&&(u<-.75||u>.88||Math.hypot(u-.701,v+.17)<.536))return null;
    return floor;
  }
  return {
    floor,x,z,rise,world,yaw,
    arrive(){
      const [X,Z]=world(-1.67,-2.02);
      level='roof';
      pos.set(X,floor+rise,Z);
    },
    get active(){return level!=='street'||!!trip},
    get moving(){return !!trip},
    init(){car.traverse(o=>o.layers.set(1))},
    reset(){seated=false;level='street';trip=null;car.visible=false},
    action,
    interact(reduced){
      if(!action())return;
      if(level==='roof'){seated=!seated;return yaw+PI}
      const up=level==='street';
      if(reduced)finish(up);
      else{trip={up,t:0};car.visible=true}
      return yaw+(up?PI:0);
    },
    update(dt,reduced){
      if(!trip)return;
      trip.t+=dt/2.6;
      if(reduced||trip.t>=1){finish(trip.up);return}
      const t=trip.t**2*(3-2*trip.t),f=trip.up?t:1-t;
      car.position.y=pos.y=base.position.y+(floor-base.position.y)*f;
      digits.forEach((digit,i)=>digit.visible=i===Math.round(f*9));
    },
    clear(X,Z){return surface(X,Z)!==null},
    step(distance){
      if(distance>.0001)seated=false;
      const h=surface(pos.x,pos.z);
      if(h===null)return;
      pos.y=h;
      level=local(pos.x,pos.z)[0]>2.09?'stairs':h>floor+1?'roof':'room';
    },
    frame(camera){
      body.visible=false;
      if(trip){
        camera.layers.set(1);
        camera.position.set(x,pos.y+1.36,z-.98);
        camera.lookAt(x,pos.y+1.88,z+1);
      }else if(seated){
        const [X,Z]=world(-.89,-.41);
        camera.position.set(X,floor+rise+1.206,Z);
      }else{
        camera.position.copy(pos);
        camera.position.y+=1.34;
        camera.rotateX(.068);
      }
    }
  };
}
