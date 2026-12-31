import {tileFloor,cooker,deskFan,television} from './showroom.js';
import {point} from './layout.js';
import {elevation} from './ring.js';
import {label} from './shop-sign.js';
import {neighbour} from './liuduqiao.js';

const [x,z]=point([281,683]),floor=.35;
const blue=0x164492,red=0xd52734,white=0xfff4df,steel=0x657785,ink=0x233b50;
const glow='!#fff6d9',green=0x398060;
const site=(u,v,h=0)=>[x+u,floor+h,z+v];
const steps=9,rise=3.95,start=-3.25,end=3.25,lip=-3.44;
function grade(a,b,base){
  const u=Math.abs(a-x),v=Math.abs(b-z);
  if(v>5.4||u>6.8)return base;
  if(u<=5)return floor-.12;
  if(v>1.48)return base;
  const t=Math.ceil((u-5)*steps/1.8)/steps;
  return floor-.12+(base+.12-floor)*t;
}

// Shared bays on the river side. Keep glazing clear of shelves and floor slabs.
function southWindows({T,box},parent,sill,head,height){
  const center=(head+sill)/2,h=head-sill;
  const panel=(color,x,y,w,d,z=5.29,depth=.22)=>box(color,x,y,z,w,d,depth,parent);
  panel(white,0,sill/2,9.6,sill);
  panel(white,0,(height+head)/2,9.6,height-head);
  for(const side of [-1,1]){
    panel(white,side*4.6,center,.4,h);
    panel(steel,0,side>0?head:sill,8.87,.064,5.29,.28);
  }
  for(let i=-4;i<=4;i++)panel(i%2?steel:blue,i*1.09,center,i%2?.049:.105,h,5.29,.252);
  panel(white,0,sill-.064,8.98,.064,5.36,.416);
  const glass=new T.Mesh(new T.PlaneGeometry(8.8,h),new T.MeshBasicMaterial({
    color:0x72b5d8,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide
  }));
  glass.position.set(0,center,5.29);
  glass.name='Carrefour south glass';
  parent.add(glass);
}

// Continuous fascia around the 10 x 10.8 shell. The long faces meet the
// returns at a butt joint, with no overlapping top or outside faces.
function exterior({box,group},g){
  function band(color,y,h,projection){
    for(const s of [-1,1]){
      box(color,0,y,s*(5.4+projection/2),10+2*projection,h,projection,g);
      box(color,s*(5+projection/2),y,0,projection,h,10.8,g);
    }
  }
  band(red,2.785,.095,.114);
  band(blue,3.918,.214,.132);
  band(red,4.135,.105,.108);
  band(blue,6.87,.37,.132);
  box(0xeee6d5,0,7.17,0,10.38,.23,11.18,g);

  // The stair wall stays solid behind the north panels. Match their heads
  // and sills to the clear south windows and the two shopfronts.
  for(const side of [-1,0,1]){
    const face=group(side*5,rise,side?0:-5.4,g);
    face.rotation.y=side?side*Math.PI/2:Math.PI;
    const pitch=side?1.39:1.25;
    const span=7*pitch;
    for(let j=-3;j<=3;j++){
      box(0x41617b,j*pitch,1.6,.018,pitch-.052,1.82,.064,face);
      box(0x749eb1,j*pitch,1.98,.057,pitch-.074,.99,.025,face);
    }
    for(let j=0;j<=7;j++){
      box(j%2?steel:blue,j*pitch-span/2,1.6,.056,.068,1.82,.107,face);
    }
    for(const h of [.69,2.51])box(steel,0,h,.061,span+.08,.064,.124,face);
    box(white,0,.626,.087,span+.19,.064,.18,face);
    if(!side){
      for(let j=-3;j<=3;j++){
        box(0xddd8c9,j*pitch,1.31-rise,.024,pitch-.055,2.24,.066,face);
        for(let k=-2;k<=2;k++)box(0xb5bec1,j*pitch,1.33-rise+k*.134,.066,.83,.057,.052,face);
      }
    }
  }
}

export function supermarket(kit,walls){
  const {box,group,ball,rod}=kit;
  const g=group(x,floor,z),stock=group(0,0,0,g);
  const block=(color,u,h,v,w,y,d,parent=g)=>box(color,u,h,v,w,y,d,parent);
  function solid(u,v,w,d,h){
    walls.push([x+u,z+v,w/2,d/2,floor+h]);
  }
  block(0xb7b5ae,0,-.68,0,10,1.36,10.8);
  for(let i=-4;i<=4;i++)for(let j=-5;j<=5;j++)
    block((i+j)%2?0xe6ddcc:0xf4ead7,i*1.1,.005,j*.97,1.095,.01,.966);
  exterior(kit,g);
  southWindows(kit,g,2.12,2.67,rise-.22);
  block(white,0,1.865,-5.29,9.6,3.73,.22);
  for(const s of [-1,1]){
    solid(0,s*5.29,10,.22,4.3);
    const face=group(s*4.9,0,0,g);
    face.rotation.y=s*Math.PI/2;
    for(const side of [-1,1]){
      solid(s*4.9,side*3.44,.2,3.92,4.3);
      // Stop the storefront at the full-height masonry return.
      block(white,side*5.21,1.24,0,.38,2.48,.2,face);
      block(0x376382,side*3.25,1.24,0,3.54,2.48,.2,face);
      for(let j=0;j<4;j++){
        block(0x6392a9,side*(1.9225+j*.885),1.37,.109,.84,1.94,.054,face);
        block(white,side*(2.365+j*.885),1.34,.133,.056,2.31,.09,face);
      }
      block(red,side*3.25,1.01,.18,3.54,.081,.055,face);
      block(white,side*1.48,1.24,.04,.09,2.48,.29,face);
    }
    block(white,0,3.105,0,10.8,1.25,.2,face);
    block(white,0,3.32,.143,4.62,.934,.096,face);
    label(kit,face,'家乐福',.76,3.32,.205,2.93,'#fff8ea','#114099',145);
    // Faceted red and blue arrows around the white C.
    for(const k of [-1,1])block(k<0?red:blue,-1.51+k*.23,3.32,.216+k*.006,.565,.565,.06,face).rotation.z=Math.PI/4;
    ball(white,-1.51,3.32,.266,.239,.385,.022,face);
    ball(blue,-1.372,3.32,.295,.122,.127,.017,face);
    block(blue,0,2.419,.61,5.54,.11,1.32,face);
    block(glow,0,2.341,.99,4.96,.027,.075,face);
    label(kit,face,s<0?'入口':'出口',0,2.215,1.272,1.1,'#144393','#ffffff',168);
    const treads=[];
    for(let i=0;i<steps;i++){
      const d=5.1+i*.2,h=grade(x+s*d,z,elevation(x+s*d,z))+.12-floor;
      treads.push([s*d,h]);
      block(0xd8cfb9,s*d,h-.62,0,.2,1.24,2.46);
      for(const side of [-1,1])block(0x879da3,s*d,h-.62,side*1.355,.2,1.24,.25);
    }
    // Both doors follow different street slopes. Seat each post on its
    // actual tread, clear of the door jamb and the exposed stair edge.
    for(const v of [-1.37,1.37]){
      const ends=[treads[1],treads.at(-2)].map(([u,y])=>{
        kit.cyl(steel,u,y+.019,v,.078,.038,.078,g);
        kit.cyl(steel,u,y+.449,v,.031,.822,.031,g);
        ball(steel,u,y+.86,v,.041,.041,.041,g);
        return [u,y+.86,v];
      });
      rod(steel,ends[0],ends[1],.036,g);
      solid((ends[0][0]+ends[1][0])/2,v,Math.abs(ends[1][0]-ends[0][0])+.08,.08,.91);
    }
  }
  const floors=upstairs(kit,g);
  for(const v of [-2,0,2,4]){
    block(steel,0,3.67,v,9.72,.12,.084);
    for(const u of [-3,0,3])block(glow,u,3.58,v,2.33,.067,.173);
  }
  for(const u of [-3.6,-2.3,2.8]){
    block(steel,u,7.52,3.8,1.11,.48,1.16);
    for(let i=-3;i<=3;i++)block(ink,u,7.77,3.8+i*.13,.91,.022,.054);
  }
  const products=[0xec522b,0xf1a514,0x83ba43,0x416f39,0xfece39,0xb34454];
  for(const s of [-1,1]){
    // Low produce tables leave a sightline to the opposite door.
    const v=s*1.94;
    solid(-2,v,2.76,1.26,.94);
    block(green,-2,.356,v,2.76,.712,1.26);
    for(let i=0;i<3;i++){
      const u=-2.91+i*.91,color=products[i+(s>0?3:0)];
      block(0xc88947,u,.743,v,.896,.155,1.22);
      for(let a=-1;a<=1;a++)for(let b=-2;b<=2;b++){
        const top=a===0&&Math.abs(b)<2;
        ball(color,u+a*.244,.889+(top?.112:0),v+b*.216,.131,.124,.127,stock);
        if(top)ball(0x418535,u+.056,1.122,v+b*.216,.056,.027,.035,stock);
      }
      block(0xffdf57,u,.671,v-s*.659,.49,.172,.035);
      label(kit,stock,['2.98','3.50','1.99','1.68','2.50','3.98'][i+(s>0?3:0)],u,.69,v-s*.686,.445,'#ffdf57','#b91418',160).rotation.y=s>0?Math.PI:0;
    }
    const sign=group(-2,2.81,v,g);
    sign.rotation.y=-Math.PI/2;
    label(kit,sign,s>0?'新鲜蔬菜':'时令水果',0,0,0,1.75,'#227558');
    for(const k of [-1,1])block(steel,-2,3.375,v+k*.69,.02,.718,.02);
    // Wall shelves and a shorter gondola for drinks and groceries.
    for(const [u,v0,w,levels] of [[0,4.84*s,8.86,4],[.61,2.39*s,.94,3]]){
      if(v0< -4)continue;
      solid(u,v0,w,.64,levels*.48+.22);
      const back=.239,front=.32;
      block(white,u,levels*.24,v0+s*(back+.045),w,levels*.48,.09);
      for(let j=0;j<levels;j++){
        const h=.17+j*.476;
        // End the shelf at the inner face of the backboard, including the
        // short double-sided aisle displays. No overlapping end faces.
        block(steel,u,h,v0+s*(back-front)/2,w-.018,.07,back+front);
        block(j%2?red:blue,u,h,v0-s*(front+.011),w,.075,.022);
        const n=Math.floor(w/.302);
        for(let i=0;i<n;i++){
          const a=u+(i-(n-1)/2)*.302,color=[red,blue,green,0xf5b728,0x67c4ce,0xf0743a][(Math.floor(i/4)+j+(s>0?1:0))%6];
          if((s<0||v0>4&&a<0)&&j>0){
            kit.cyl(j===1?0x873527:color,a,h+.167,v0,.112,.256,.112,stock);
            kit.cyl(red,a,h+.348,v0,.062,.105,.062,stock);
            kit.cyl(j===1?red:white,a,h+.176,v0,.117,.117,.117,stock);
            continue;
          }
          block(color,a,h+.214,v0,.258,.354,.36,stock);
          block(white,a,h+.24,v0-s*.187,.198,.11,.017,stock);
        }
      }
    }
    label(kit,g,s>0?'休闲食品':'酒水饮料',s*2.18,1.526,4.449,2.39).rotation.y=Math.PI;
    const lane=group(2.52,0,s*1.62,g);
    solid(2.52,s*1.62,2.19,.72,1.37);
    block(blue,0,.43,0,2.19,.86,.72,lane);
    block(ink,0,.883,0,2.21,.064,.74,lane);
    block(steel,.27,1.032,0,.084,.302,.074,lane);
    block(ink,.27,1.274,0,.52,.37,.106,lane);
    block(0x76d8ca,.27,1.276,-s*.057,.426,.25,.02,lane);
    block(0xffc53a,-.68,1.058,0,.23,.28,.29,lane);
    block(red,-.338,1.093,0,.22,.36,.217,lane);
    neighbour(kit,g,2.64,s*2.36,s>0?Math.PI:0,red);
    solid(2.64,s*2.36,.44,.42,1.78);
    block(blue,3.39,1.73,s*1.62,.068,1.81,.068);
    label(kit,g,s>0?'02 收银':'01 收银',3.33,2.59,s*1.62,1.46).rotation.y=-Math.PI/2;
  }
  neighbour(kit,g,-2.24,3.49,Math.PI+.3,0x9465a7);
  solid(-2.24,3.49,.44,.42,1.78);
  // Nested wire trolleys beside the entrance, outside the through aisle.
  for(let j=0;j<3;j++){
    const cart=group(-4.16,0,2.21+j*.47,stock);
    for(const k of [-1,1]){
      for(const end of [-1,1])ball(ink,k*.208,.087,end*.296,.038,.087,.087,cart);
      rod(steel,[k*.213,.13,-.34],[k*.213,.13,.34],.023,cart);
      rod(steel,[k*.213,.13,-.34],[k*.213,.97,-.48],.023,cart);
      for(let n=0;n<5;n++)rod(steel,[k*.21,.46,n*.164-.393],[k*.243,.819,n*.19-.427],.013,cart);
      for(const h of [.46,.635,.817])block(steel,k*.224,h,-.06,.027,.023,.753,cart);
      block(steel,0,.811,k*.38-.06,.498,.023,.026,cart);
    }
    block(steel,0,.458,-.061,.449,.028,.677,cart);
    block(red,0,.974,-.48,.522,.061,.067,cart);
  }
  solid(-4.16,2.63,.49,1.83,1);
  return {site,grade,floors,overhead(p){
    const u=Math.abs(p.x-x),v=Math.abs(p.z-z);
    return floors.ceiling(p)||
      u>=4.96&&u<6.24&&v<2.78&&p.y>floor+2.06&&p.y<floor+2.56;
  },detail(camera){
    floors.light(kit.sky);
    stock.visible=Math.abs(camera.x-x)<15&&Math.abs(camera.z-z)<15&&camera.y<9;
  }};
}
// The indoor lights are fixed. Shade the inside faces together so sunlight
// leaking across shadow-map texels at the roofline cannot stripe the walls.
const innerX=4.78,innerZ=5.16,ceilingY=3.085,clearance=.18;
function lining({T},room){
  const positions=[],colors=[];
  const wall=new T.Color(0xcdbfb1),roof=new T.Color(0xa69691);
  function panel(a,b,lo,hi){
    for(const [p,h] of [[a,lo],[b,lo],[b,hi],[a,lo],[b,hi],[a,hi]]){
      positions.push(p[0],h,p[1]);
      const light=(.72+.28*h/ceilingY)*(a[0]===b[0] ? .94 : 1);
      colors.push(wall.r*light,wall.g*light,wall.b*light);
    }
  }
  const nw=[-innerX,-innerZ],ne=[innerX,-innerZ],se=[innerX,innerZ],sw=[-innerX,innerZ];
  for(const [a,b] of [[nw,ne],[ne,se],[sw,nw]])panel(a,b,0,ceilingY);
  panel(se,sw,0,.69);
  panel(se,sw,2.51,ceilingY);
  panel(se,[4.4,innerZ],.69,2.51);
  panel([-4.4,innerZ],sw,.69,2.51);
  for(const [u,v] of [nw,ne,se,nw,se,sw]){
    positions.push(u,ceilingY,v);
    colors.push(roof.r,roof.g,roof.b);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const shell=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true}));
  shell.name='Carrefour interior';
  room.add(shell);
  return shell.material.color;
}

function upstairs(kit,g){
  const {box,group,ball,rod}=kit;
  let room=group(0,rise,0,g);
  const tint=lining(kit,room);
  tileFloor(kit,room,lip,start,end);
  const fixtures=[];
  const b=(...args)=>box(...args,room);
  const wall=(u,v,w,d)=>fixtures.push([u,v,w/2+.28,d/2+.28]);
  const gap=(u,v)=>v<lip&&u>=start&&u<end;
  // The slab stops along the stairwell. The two landings stay open at opposite ends.
  b(0xe1e4dd,0,-.11,.98,10,.22,8.84);
  for(const s of [-1,1]){
    b(0xe1e4dd,s*4.125,-.11,-4.42,1.75,.22,1.96);
    if(s>0)southWindows(kit,room,.69,2.51,3.105);
    else b(white,0,1.5525,-5.29,9.6,3.105,.22);
    b(white,s*4.9,1.5525,0,.2,3.105,10.8);
  }
  // Close just the exterior edge behind the stairs, leaving both landings open.
  b(0xe1e4dd,0,-.11,-5.29,end-start,.22,.22);
  for(const v of [-3.9,-1.4,1.1,3.6])for(const u of [-2.3,2.3])b(glow,u,3.043,v,3.54,.058,.169);
  for(let j=0;j<26;j++){
    const u=start+(j+.5)*.25,h=rise*(j+1)/26;
    box(0xb6b7ae,u,h/2,-4.31,.25,h,1.74,g);
    box(0xf3c44b,u-.098,h+.006,-4.31,.047,.014,1.71,g);
    if(j%2===0)box(steel,u,h+.446,-3.476,.037,.894,.039,g);
  }
  rod(blue,[start,.92,-3.476],[end,rise+.92,-3.476],.05,g);
  for(let j=0;j<=13;j++)b(steel,start+j*.5,.47,lip+.036,.044,.94,.044);
  for(const h of [.42,.94])b(blue,0,h,lip+.036,6.57,.061,.064);
  for(const h of [.42,.94])b(blue,start,h,-4.31,.062,.065,1.76);
  for(let i=0;i<5;i++)b(steel,start,.47,-4.31+i*.41-.82,.042,.94,.042);

  label(kit,g,'2F 家居家电 →',-2.86,2.62,-5.127,2.77);
  label(kit,room,'← 1F 收银区',2.813,1.88,-5.117,2.13);
  room=group(0,0,0,room);
  room.userData.furnishings=true;
  // Bedding displays, folded towels and a wall of television sets.
  for(const [j,u] of [-2.53,0,2.53].entries()){
    const cloth=[0x73b6c4,0xe78d7c,0x76aa83][j];
    b(0x915638,u,.234,3.42,1.86,.462,2.51);
    b(white,u,.527,3.42,1.89,.177,2.48);
    b(cloth,u,.649,3.064,1.91,.084,1.76);
    for(const s of [-1,1])ball(white,u+s*.438,.714,4.287,.416,.112,.296,room);
    b(white,u,.695,2.57,1.908,.019,.112);
    wall(u,3.42,1.89,2.51);
    b(0x936240,u,.36,-.33,1.36,.71,1.34);
    b(0xcdb28b,u,.741,-.33,1.398,.058,1.376);
    b(0x587288,u,.081,-.33,1.375,.089,1.355);
    wall(u,-.33,1.36,1.34);
    for(let i=0;i<3;i++){
      if(j===0){
        for(let k=0;k<4;k++)b(k%2?cloth:white,u+(i-1)*.413,.836+k*.114,-.33,.399,.108,.87);
      }else if(j===1)cooker(kit,room,u+(i-1)*.435,i);
      else deskFan(kit,room,u+(i-1)*.435,i);
    }
  }
  label(kit,room,'家纺床品',0,2.52,4.9,2.5).rotation.y=Math.PI;
  label(kit,room,'生活电器',1.19,2.53,-.32,2.24).rotation.y=Math.PI;
  for(const [i,v] of [-1.52,.1,1.72].entries()){
    b(steel,-4.497,.37,v,.55,.74,1.53);
    b(ink,-4.213,.38,v,.026,.58,1.422);
    for(const side of [-1,1])b(0xb7c9cc,-4.19,.428,v+side*.11,.035,.034,.117);
    television(kit,room,v,i);
  }
  wall(-4.493,.1,.55,4.81);
  let upper=false,range=Infinity;
  const direction=new kit.T.Vector3();
  const onFlight=(u,v)=>gap(u,v)&&v> -5.18;
  const lowerLanding=(u,v)=>u>=-4.8&&u<start&&v<lip&&v> -5.18;
  const progress=u=>(u-start)/(end-start);
  const stepHeight=u=>rise*Math.ceil(progress(u)*26)/26;
  function follows(p){
    const u=p.x-x,v=p.z-z;
    return upper||onFlight(u,v)||lowerLanding(u,v);
  }
  function follow(camera,focus,dt){
    const u=focus.x-x,v=focus.z-z;
    const stairs=onFlight(u,v);
    // Feet land on individual treads. The lens follows the continuous grade.
    if(stairs){
      const shift=rise*progress(u)-stepHeight(u);
      focus.y+=shift;
      camera.position.y+=shift;
    }
    direction.subVectors(camera.position,focus);
    const requested=direction.length();
    direction.normalize();
    const {x:dx,y:dy,z:dz}=direction;
    const h=focus.y-floor;
    let limit=requested;
    // Intersect the arm with the room planes directly. Marching in fixed
    // increments made an otherwise steady pan advance in 12 cm steps.
    if(dx)limit=Math.min(limit,(Math.sign(dx)*(innerX-clearance)-u)/dx);
    if(dz)limit=Math.min(limit,(Math.sign(dz)*(innerZ-clearance)-v)/dz);
    if(dy>0)limit=Math.min(limit,(rise+ceilingY-clearance-h)/dy);
    if(stairs||!upper){
      const slope=rise/(end-start);
      if(dx*slope>dy)
        limit=Math.min(limit,(h-rise*progress(u)-.34)/(dx*slope-dy));
      // While below the landing keep the lens in the stairwell opening.
      const below=rise-.22-clearance-h;
      // Approach the slab gradually even when the arm is nearly horizontal.
      const under=Math.max(0,below)/Math.max(dy,.38);
      if(!stairs)limit=Math.min(limit,under);
      else if(h<rise+clearance){
        if(dx<0)limit=Math.min(limit,Math.max(under,(start+clearance-u)/dx));
        if(dz>0)limit=Math.min(limit,Math.max(under,(lip-clearance-v)/dz));
      }
    }
    if(dy<0&&!stairs&&upper)limit=Math.min(limit,(rise+clearance-h)/dy);
    // Never ease through a wall. Restore distance gently as it clears.
    limit=Math.max(0,limit);
    range=range>=limit?limit:range+Math.min(dt*4,(limit-range)*(-Math.expm1(-8*dt)));
    camera.position.copy(focus).addScaledVector(direction,range);
    return range;
  }
  return {
    follows,follow,
    reset(){upper=false;range=Infinity},
    clear(a,b,walking){
      const u=a-x,v=b-z;
      if(Math.abs(u)>5.32||Math.abs(v)>5.62)return !upper||!walking;
      if(v<lip+.24&&v> -5.4&&u>start-.235&&u<end+.235){
        if(v>lip-.24)return false;
        if(upper&&walking&&u<start+.23)return false;
        if((!upper||!walking)&&u>end-.23)return false;
      }
      if(!upper||!walking)return true;
      return Math.abs(u)<4.51&&Math.abs(v)<4.89&&!fixtures.some(([a,b,w,d])=>Math.abs(u-a)<w&&Math.abs(v-b)<d);
    },
    floor(a,b,base){
      const u=a-x,v=b-z;
      if(onFlight(u,v)){
        upper=u>0;
        return floor-.12+stepHeight(u);
      }
      if(!upper&&!lowerLanding(u,v))range=Infinity;
      return upper?floor-.12+rise:grade(a,b,base);
    },
    light(sky){
      // Keep some warm fill from the fixtures when the sky turns blue.
      tint.copy(sky.color).lerp(sky.groundColor,.24).multiplyScalar(.37*sky.intensity);
      tint.addScalar(.38*Math.max(0,sky.intensity-.65));
    },
    // Reserve space for the corners of the near plane, even in ultrawide views.
    near(camera){
      const t=Math.tan(camera.fov*Math.PI/360);
      return Math.min(.055,(clearance-.02)/Math.hypot(1,t,t*camera.aspect));
    },
    ceiling(p){
      const u=p.x-x,v=p.z-z;
      if(Math.abs(u)>5.12||Math.abs(v)>5.46)return false;
      if(upper&&(Math.abs(u)>=innerX-clearance||Math.abs(v)>=innerZ-clearance||
        p.y>=floor+rise+ceilingY-clearance))return true;
      if(gap(u,v))return p.y>floor+rise+2.95;
      return upper?p.y<floor+rise+clearance:p.y>floor+3.42;
    },
    get upper(){return upper}
  };
}
