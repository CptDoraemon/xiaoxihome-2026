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
  box(oak,-.75,-.088,.28,5.72,.176,5.28,p);
  box(0x376965,2.61,-.088,.28,1.0,.176,5.28,p);
  box(linen,west+.06,1.25,-.42,.12,2.5,3.88,p);
  box(linen,2.05,1.25,-.42,.12,2.5,3.88,p);
  box(linen,-2.786,1.25,1.46,1.626,2.5,.12,p);
  box(linen,-2.854,1.25,doorZ,1.512,2.5,1.694,p);
  elevator(kit,p,-2.098,PI/2,'8 F');
  for(const s of [-1,1]){
    box(white,s*1.94,1.26,1.46,.15,2.52,.18,p);
    box(ink,s*.83,1.23,1.46,.049,2.46,.066,p);
    box(ink,s*1.36,.072,1.46,1.012,.063,.072,p);
    for(let i=0;i<4;i++)box(i%2?linen:white,s*(1.84-i*.068),1.25,1.34,.08,2.42,i%2?.143:.116,p);
  }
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
  const bed=kit.group(-1.454,0,1.502,p);
  box(oak,-1.48,.17,-1.171,.977,.34,1.989,bed);
  box(white,-1.48,.398,-1.171,.95,.15,1.952,bed);
  box(0xa0c7d3,-1.48,.488,-.945,.966,.114,1.423,bed);
  box(linen,-1.48,.556,-1.903,.708,.161,.358,bed);
  for(const [z,tone] of [[-.93,0xc58154],[-1.57,0x478188]]){
    box(oak,-2.006,1.493,z,.049,.78,.565,bed);
    box(white,-1.963,1.493,z,.04,.711,.492,bed);
    ball(tone,-1.897,1.52,z,.02,.201,.2,bed);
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
  // One continuous flight along the east wall, entered from the balcony.

  for(let i=0;i<16;i++){
    const z=1.94-(i+.5)*3.15/16;
    box(0xdeb78e,2.602,stairHeight(z)-.073,z,1.008,.222,3.15/16+.004,p);
  }
  // The continuous balcony side panel already protects the stair landing.
  rail(3.102,1.94,3.102,-1.21,0,rise);
  rail(2.091,1.94,2.091,-1.21,0,rise);
  box(white,-.75,rise-.091,-.448,5.72,.182,3.942,p);
  box(white,2.606,rise-.091,-1.815,1.012,.182,1.21,p);
  rail(3.102,-1.21,3.102,back,rise);
  rail(-3.54,back,3.102,back,rise);
  rail(-3.54,back,-3.54,1.476,rise);
  rail(-3.54,1.476,2.091,1.476,rise);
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
const levels=8,upper=(levels-1)*rise,west=-3.61,doorZ=-1.51;

function elevator(kit,parent,x,angle,text){
  const {group,box}=kit;
  const face=group(x,0,doorZ,parent);
  face.rotation.y=angle;
  for(const s of [-1,1]){
    box(ink,s*.317,1.044,.023,.631,2.088,.05,face);
    box(0x789697,s*.317,1.021,.065,.604,2.042,.045,face);
    box(oak,s*.672,1.071,.061,.082,2.142,.127,face);
  }
  box(oak,0,2.122,.061,1.426,.082,.127,face);
  label(kit,face,text,0,2.284,.066,.609,'#244247','#ffedbc',161);
  box(glow,.772,1.12,.062,.062,.156,.048,face);
}

function facade(kit,base,night){
  const {T,box,rock}=kit;
  const trim=0x376965,glass=0x40647b;
  // One outward-facing skin. Even lit panes have no inward face.
  const panes=[],lit=[];
  function pane(list,x,y,z,w,h,angle){
    const dx=Math.cos(angle)*w/2,dz=-Math.sin(angle)*w/2;
    for(const [s,t] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]])
      list.push(x+s*dx,y+t*h,z+s*dz);
  }
  for(let i=0;i<levels;i++){
    const y=i*rise;
    if(i<levels-1){
      box(linen,-.75,y+1.25,-.42,5.72,2.5,3.88,base);
      box(trim,2.61,y+1.25,.28,1,2.5,5.28,base);
      box(oak,-.25,y-.088,.28,6.72,.176,5.28,base);
    }
    box(white,-.25,y-.096,back-.059,6.76,.224,.192,base);
    box(trim,-.25,y+2.443,back-.069,6.76,.11,.139,base);
    for(let j=0;j<=6;j++){
      const x=west+j*1.12;
      box(j%3?ink:trim,x,y+1.211,back-.07,j%3?.061:.117,2.422,.13,base);
      if(j===6)continue;
      pane(panes,x+.56,y,back-.041,1.12,2.441,PI);
      if((i*3+j)%7<2)pane(lit,x+.56,y,back-.061,1.12,2.441,PI);
    }
    for(const s of [-1,1]){
      const x=s<0?west:3.11;
      box(white,x,y-.096,-.42,.157,.224,3.91,base);
      if(s===1&&i===levels-1)box(trim,3.067,y+1.249,-.42,.084,2.498,3.88,base);
      for(const z of [doorZ,.49]){
        if(i===0&&s<0&&z===doorZ)continue;
        pane(panes,x+s*.026,y+.42,z,1.31,1.76,s*PI/2);
        box(trim,x+s*.045,y+.371,z,.169,.098,1.48,base);
        box(ink,x+s*.052,y+1.29,z,.056,1.756,.051,base);
      }
    }
    // Butt the fascia against the slab edge. Its top must never cover the deck.
    const fascia=.154;
    box(white,-.25,y-.091,front+fascia/2,6.76,.182,fascia,base);
    for(const x of [-2.71,-1.07,1.07,2.61]){
      const z=x>2?front:1.568;
      pane(panes,x,y+.079,z+.035,x>2?.79:1.446,2.264,0);
      if((i+Math.round(x))%3===0&&x<2)pane(lit,x,y+.079,z+.055,1.446,2.264,0);
      if(x<2)box(ink,x,y+1.21,z+.069,.062,2.27,.044,base);
    }
    for(const x of [west+.04,3.086]){
      box(trim,x,y+1.25,front-.072,.107,2.5,.119,base);
      box(ink,x,y+.52,2.206,.072,.83,1.37,base);
    }
    for(const a of [.289,.563,.925])box(a>.9?oak:ink,-.25,y+a,front,6.68,.048,.055,base);
    for(let j=1;j<10;j++)box(ink,west+.672*j,y+.466,front,.042,.923,.046,base);
    box(0xb46237,-2.62,y+.534,front+.055,1.053,.206,.162,base);
    for(let j=-1;j<=1;j++)rock(j?0x629448:0xf58986,-2.62+j*.319,y+.727,front+.055,.185,.162,.131,base);
  }
  box(white,-.25,levels*rise-.095,back-.056,6.76,.224,.19,base);
  for(const [data,parent,material] of [[panes,base,new T.MeshStandardMaterial({color:glass,shadowSide:T.FrontSide})],
    [lit,night,new T.MeshBasicMaterial({color:0xffdfa2})]]){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(data,3));
    geometry.computeVertexNormals();
    const skin=new T.Mesh(geometry,material);
    skin.name='W05 glazing';
    parent.add(skin);
  }
  elevator(kit,base,west,-PI/2,'↑ 8 F');
}

// The closed car is rendered alone while passing the inaccessible floors.
export function lakeSuite(kit,body,base,night){
  const {group,box}=kit;
  const {x,z}=base.position;
  const floor=base.position.y+upper;
  const yaw=base.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
  const world=(u,v)=>[x+suiteScale*(c*u+s*v),z+suiteScale*(c*v-s*u)];
  const local=(X,Z)=>[((X-x)*c-(Z-z)*s)/suiteScale,((X-x)*s+(Z-z)*c)/suiteScale];
  base.scale.set(suiteScale,1,suiteScale);
  const lamps=group(0,0,0,base);
  night.push(lamps);
  facade(kit,base,lamps);
  const p=group(0,upper,0,base);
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
  const digits=Array.from({length:levels},(_,i)=>label(kit,panel,(i+1)+' F',0,2.33,-.891,.52,'#152f37','#ffdc9b',185));
  car.visible=false;
  let level='street',trip=null,seated=false;
  const pos=body.position;
  function action(){
    if(trip)return '';
    const [u,v]=local(pos.x,pos.z);
    if(seated)return '起身';
    if(level==='roof'&&Math.hypot(u+.89,v+.47)<1.39)return '坐下看湖';
    if(level==='street'&&u<west&&u>west-1.75&&Math.abs(v-doorZ)<.87)return '上八楼';
    if(level==='room'&&u<-.98&&v<-.96)return '下一楼';
    return '';
  }
  function finish(up){
    const [X,Z]=world(up?-1.41:west-1.18,doorZ);
    level=up?'room':'street';
    pos.set(X,up?floor:elevation(X,Z)+.12,Z);
    body.rotation.y=yaw+(up?PI-.61:-PI/2);
    trip=null;
    car.visible=false;
  }
  function surface(X,Z){
    const [u,v]=local(X,Z);
    if(v<back+.24||u<west+.29||u>2.80)return null;
    if(u>2.09){
      if(v>front-.24||u<2.302&&v> -1.41&&v<2.158)return null;
      if(level==='room'&&v<2.158||level==='roof'&&v> -1.41)return null;
      return floor+stairHeight(v);
    }
    const roof=level==='roof'||level==='stairs'&&local(pos.x,pos.z)[1]< -1.21;
    if(roof){
      if(v>1.23||u>1.855&&v> -1.41)return null;
      if(u> -1.46&&u<1.13&&v< -1.49)return null;
      if(u> -2.01&&u<.22&&v> -1.02&&v<.047)return null;
      return floor+rise;
    }
    if(u>1.77&&v<2.158||v>front-.24)return null;
    if(Math.abs(v-1.46)<.24&&Math.abs(u)>.583)return null;
    if(u< -1.226&&u> -2.18&&v>2.071)return null;
    if(u< -1.77&&v<1.46)return null;
    if(v<1.42&&(u<-.75&&v>-.96||u>.88&&v> -1.45||Math.hypot(u-.701,v+.17)<.536))return null;
    return floor;
  }
  return {
    floor,x,z,rise,world,yaw,
    arrive(){
      const [X,Z]=world(west+.31,back+.26);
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
      return yaw+(up?-.61:PI/2);
    },
    update(dt,reduced){
      if(!trip)return;
      trip.t+=dt/2.6;
      if(reduced||trip.t>=1){finish(trip.up);return}
      const t=trip.t**2*(3-2*trip.t),f=trip.up?t:1-t;
      car.position.y=pos.y=base.position.y+(floor-base.position.y)*f;
      digits.forEach((digit,i)=>digit.visible=i===Math.round(f*(levels-1)));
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
