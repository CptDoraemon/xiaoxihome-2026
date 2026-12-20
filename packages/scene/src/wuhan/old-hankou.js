import {point} from './layout.js';
import {label} from './shop-sign.js';
import {neighbour} from './liuduqiao.js';
import {listeningPlayer} from './record-player.js';

const [ox,oz]=point([960,320]);
const {sin,cos,PI,hypot}=Math;
const brick=0xa74832,cream=0xffe4ba,sand=0xdcb98e,slate=0x444453,iron=0x252837;
const jade=0x205355,wood=0x773622,red=0xb42521,brass=0xe1a645,light='!#ffde94';
const beat=.48;

// Original eight-bar tune. Short picked notes answer a sustained bowed line.
export function streetTune(){
  const rate=22050,tau=PI*2,pcm=new Float32Array(Math.round(32*beat*rate));
  function note(start,key,length,bow){
    const first=Math.round(start*beat*rate),duration=length*beat;
    const w=tau*440*2**((key-69)/12);
    for(let j=0;j<duration*rate;j++){
      const t=j/rate;
      const phase=w*t+(bow?.33*sin(34*t)-.8*(1-Math.exp(-42*t)):0);
      const gain=bow?.088*Math.min(1,t*23,(duration-t)*14):.126*Math.min(1,t*350)*Math.exp(-7*t);
      const tone=sin(phase)+.33*sin(2*phase)+.18*sin(3*phase)+.09*sin(5*phase);
      pcm[(first+j)%pcm.length]+=gain*tone;
    }
  }
  const bars=[
    [69,72,74,0,76,74,72,69],[67,0,64,67,69,0,0,0],
    [72,74,76,0,79,76,74,72],[74,0,0,69,67,0,0,0],
    [64,67,69,72,74,0,72,74],[76,0,79,81,79,0,76,74],
    [72,0,69,67,64,67,69,0],[67,64,62,0,60,0,0,0]
  ];
  bars.forEach((melody,b)=>{
    const root=[48,45,48,43,45,48,43,48][b];
    melody.forEach((key,i)=>{
      const at=b*4+i*.5;
      if(key){
        let n=i+1;
        while(n<8&&!melody[n])n++;
        note(at,key,(n-i)*.5,true);
      }
      note(at,root+[0,12,7,12,0,7,12,19][i],1.3,false);
    });
  });
  return pcm;
}

function windowBay({box,rod,cyl},p,x,y,w,arch,lit){
  const tone=lit?'!#ffbd65':0x385061;
  box(cream,x,y,.044,w+.177,1.455,.125,p);
  box(iron,x,y,.108,w,1.337,.065,p);
  box(tone,x,y,.146,w-.094,1.248,.018,p);
  for(const s of [-1,1])box(iron,x+s*w*.181,y,.171,.036,1.27,.046,p);
  for(const h of [-.142,.357])box(iron,x,y+h,.17,w,.037,.049,p);
  box(sand,x,y-.708,.123,w+.294,.113,.29,p);
  if(arch){
    const r=w/2;
    cyl(tone,x,y+.63,.082,r,.128,r,p).rotation.x=PI/2;
    for(let j=0;j<11;j++){
      const t=(j+.5)*PI/11;
      box(cream,x+(r+.056)*cos(t),y+.63+(r+.056)*sin(t),.118,j===5?.212:.121,.31*(r+.06),.155,p).rotation.z=t;
      if(j%2)rod(iron,[x,y+.63,.172],[x+r*cos(t),y+.63+r*sin(t),.172],.018,p);
    }
    box(iron,x,y+.63,.173,w,.053,.041,p);
  }else box(cream,x,y+.762,.117,w+.253,.106,.249,p);
}

function frontage(kit,p,w,levels,bank,seed){
  const {box,rod,rock}=kit;
  const n=Math.max(1,Math.round(w/1.59)),step=w/n;
  for(let j=0;j<n;j++){
    const x=(j+.5)*step-w/2;
    for(let k=0;k<levels;k++){
      const y=k?1.484+2.08*k:1.063;
      windowBay(kit,p,x,y,step*.598,!k,(j+k+seed)%4!==0);
      if(!bank&&k>0&&(k+j+seed)%3===0){
        box(jade,x,y-.577,.294,step*.71,.247,.273,p);
        for(let m=-2;m<=2;m++){
          rock(0x477136,x+m*.17,y-.397,.294,.16,.146,.157,p);
          rock(m%2?red:cream,x+m*.17,y-.315,.322,.061,.08,.068,p);
        }
      }
    }
    if(bank){
      const x0=j*step-w/2+.051;
      box(sand,x0,2.28,.114,.163,4.55,.245,p);
      for(const y of [.24,2.361,4.459])box(cream,x0,y,.146,.267,.178,.29,p);
    }
  }
  for(let k=1;k<=levels;k++){
    const y=.428+2.08*k;
    box(cream,0,y,.089,w,.142,.238,p);
    box(bank?brass:wood,0,y-.109,.062,w,.073,.171,p);
    if(!bank&&k<levels)rod(iron,[-w/2,y+.099,.128],[w/2,y+.099,.128],.031,p);
  }
}

function cornerBank(kit,root,block){
  const {group,box,cyl,ball}=kit;
  const p=group(-4.06,0,4.18,root),r=1.38;
  block(-4.06,4.18,r,r,true);
  cyl(sand,0,2.57,0,r,5.26,r,p);
  for(const y of [.19,2.59,4.79,5.197])cyl(cream,0,y,0,r+.132,.153,r+.132,p);
  for(let j=-1;j<=4;j++){
    const t=j*PI/6;
    const face=group(r*sin(t),0,r*cos(t),p);
    face.rotation.y=t;
    windowBay(kit,face,0,3.67,.57,false,true);
    if(j!==1&&j!==2)windowBay(kit,face,0,1.112,.536,true,true);
    box(cream,.353,3.66,-.023,.086,1.995,.164,face);
    ball(cream,0,5.378,0,.125,.136,.125,face);
  }
  const gate=group(1.032,0,1.032,p);
  gate.rotation.y=PI/4;
  box(jade,0,1.033,0,1.286,2.074,.251,gate);
  for(const s of [-1,1]){
    box(iron,.286*s,1.27,.137,.51,1.181,.042,gate);
    box(light,.286*s,1.31,.162,.405,.928,.016,gate);
    box(brass,.075*s,.85,.185,.036,.356,.033,gate);
    cyl(cream,.752*s,1.147,-.033,.101,2.288,.101,gate);
    ball(light,.752*s,1.907,.132,.109,.147,.108,gate);
  }
  box(jade,0,2.261,.099,1.804,.492,.184,gate);
  label(kit,gate,'汉口银行',0,2.26,.21,1.699,'#15353b','#ffdf94',136);
}

function dining(kit,p,tint){
  const {box,cyl,ball,rod}=kit;
  cyl(iron,0,.36,0,.092,.712,.092,p);
  cyl(0xe0a464,0,.73,0,.527,.078,.527,p);
  cyl(cream,0,.791,0,.258,.044,.258,p);
  for(let i=0;i<15;i++){
    const t=i*2.4,r=.045+.012*i;
    ball(i%3?0xdb3b18:0x57954c,r*cos(t),.84,r*sin(t),.069,.054,.052,p);
  }
  for(const s of [-1,1]){
    const x=s*.738;
    box(red,x,.391,0,.412,.086,.409,p);
    for(const a of [-1,1])for(const b of [-1,1])box(red,x+.159*a,.18,.16*b,.056,.361,.056,p);
    neighbour(kit,p,x,0,-s*PI/2,s>0?tint:0xe2ae57,true,s<0);
    cyl(cream,s*.389,.823,0,.089,.113,.089,p);
    cyl(jade,s*.241,.921,.279,.061,.309,.061,p);
    cyl(jade,s*.241,1.118,.279,.033,.108,.033,p);
    for(const d of [0,.032])rod(wood,[s*.434,.803,-.198-d],[s*.163,.804,-.278-d],.012,p);
  }
}

function musicians(kit,p){
  const {box,cyl,group,ball,rod}=kit;
  const a=neighbour(kit,p,-.51,0,.113,0x295f78,true,true,false,true);
  const b=neighbour(kit,p,.515,0,-.154,red,true,false,false,true);
  for(const x of [-.51,.515]){
    cyl(wood,x,.392,0,.245,.093,.245,p);
    for(const s of [-1,1])box(wood,x+s*.145,.183,0,.083,.366,.228,p);
  }
  // Erhu resonator, long neck, pegs and moving bow.
  cyl(wood,.135,.627,.388,.112,.234,.112,a).rotation.x=PI/2;
  cyl(cream,.135,.627,.509,.095,.018,.095,a).rotation.x=PI/2;
  rod(wood,[.135,.613,.388],[.215,1.697,.388],.027,a);
  for(const y of [1.467,1.592])rod(wood,[.119,y,.388],[.294,y,.388],.019,a);
  rod(cream,[.135,.62,.485],[.213,1.586,.413],.005,a);
  const skin=0xf1b081;
  for(const [person,shirt,hand] of [[a,0x295f78,[.166,1.05,.392]],[b,red,[.192,1.119,.38]]]){
    rod(shirt,[.217,.91,0],[.31,.723,.178],.086,person);
    rod(skin,[.31,.723,.178],hand,.054,person);
    ball(skin,...hand,.065,.071,.066,person);
    rod(shirt,[-.216,.906,0],[-.305,.729,.189],.091,person);
  }
  const arm=group(-.305,.729,.189,a);
  rod(skin,[0,0,0],[0,.056,.28],.051,arm);
  ball(skin,0,.056,.28,.07,.068,.066,arm);
  const bow=group(0,.778,.47,a);
  rod(wood,[-.565,.023,0],[.424,0,0],.016,bow);
  rod(cream,[-.565,.023,0],[.424,.04,0],.006,bow);
  const lute=group(0,.772,.391,b);
  lute.rotation.z=-.446;
  ball(wood,0,0,0,.23,.311,.071,lute);
  ball(0xe7b360,0,0,.025,.212,.298,.063,lute);
  rod(wood,[0,0,0],[0,.775,0],.052,lute);
  for(let j=0;j<7;j++)box(cream,0,.304+j*.059,.053,.115,.014,.018,lute);
  for(const x of [-.033,0,.033])rod(cream,[x,-.154,.093],[x,.731,.062],.005,lute);
  box(wood,0,-.155,.092,.168,.046,.02,lute);
  const pick=group(-.12,.784,.481,b);
  rod(skin,[-.185,-.055,-.288],[0,0,0],.051,pick);
  ball(0xe69a68,0,0,0,.08,.06,.042,pick);
  return t=>{
    arm.rotation.y=.426*sin(PI*t/beat);
    bow.position.x=.28*sin(arm.rotation.y);
    bow.rotation.z=.074*cos(PI*t/beat);
    pick.position.y=.79+.061*sin(2*PI*t/beat);
    b.rotation.y=-.154+.044*sin(PI*t/beat);
  };
}

// The long face follows Jiqing Street. The diagonal returns along the river walk.
function bagong(kit,root){
  const {T,group,box,cyl,rod,ball}=kit;
  const house=group(0,0,0,root);
  house.name='巴公房子';
  const cx=5.76,cz=2.61,r=.843;
  const curve=Array.from({length:9},(_,j)=>{
    const t=-PI/2+j*(PI/2+.846)/8;
    return [cx+r*cos(t),cz+r*sin(t)];
  });
  const outline=[[.883,1.633],...curve,[1.382,7.306],[.043,6.633]];
  const edges=outline.map(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],length=hypot(u-x,v-z);
    return {x,z,u,v,length,nx:(v-z)/length,nz:(x-u)/length};
  });
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,z)));
  function slab(color,y,h){
    const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),
      new T.MeshStandardMaterial({color,roughness:1}));
    mesh.rotation.x=PI/2;
    mesh.position.y=y+h;
    mesh.castShadow=mesh.receiveShadow=true;
    house.add(mesh);
  }
  const clay=0x9f3926,terra=0xbc5935,buff=0xf4c798,roof=0x394149;
  slab(clay,-.151,6.394);
  slab(roof,6.243,.125);
  for(const [i,{x,z,u,v,length:w}] of edges.entries()){
    const face=group((x+u)/2,0,(z+v)/2,house);
    face.rotation.y=Math.atan2(v-z,x-u);
    const rounded=i>=1&&i<=8;
    for(const y of [.23,2.28,4.208,6.183]){
      box(buff,0,y,.035,w+.056,.114,.165,face);
      box(terra,0,y-.104,.023,w+.043,.089,.129,face);
    }
    if(rounded)continue;
    box(terra,0,6.452,0,w,.329,.141,face);
    box(buff,0,6.638,0,w+.099,.075,.218,face);
    const count=Math.max(1,Math.round(w/1.39)),step=w/count;
    for(let j=0;j<count;j++){
      const a=(j+.5)*step-w/2;
      const door=(i===10||i===11&&j===1);
      for(let k=0;k<3;k++){
        const y=1.08+k*1.93;
        if(k===0&&door){
          box(buff,a,1.089,.083,1.088,2.115,.188,face);
          box(jade,a,1.019,.188,.901,2.034,.085,face);
          for(const s of [-1,1]){
            box(light,a+s*.202,1.342,.238,.337,.814,.028,face);
            box(brass,a+s*.074,.812,.258,.037,.256,.033,face);
          }
          box(roof,a,2.106,.331,1.22,.068,.686,face).rotation.x=.135;
        }else{
          const w0=step*.515;
          box(iron,a,y,.038,w0,1.217,.108,face);
          box((j+2*k+i)%4===0?0x385062:'!#ffbe6d',a,y,.102,w0-.094,1.111,.035,face);
          box(iron,a,y,.13,.046,1.161,.044,face);
          box(iron,a,y+.212,.128,w0,.045,.047,face);
          box(buff,a,y-.642,.104,w0+.204,.085,.226,face);
          for(let m=-3;m<=3;m++){
            box(m===0?buff:terra,a+m*w0*.152,y+.708-.016*m*m,.084,w0*.149,.187,.169,face).rotation.z=-m*.164;
          }
        }
        const col=a-step/2+.066;
        box(terra,col,y+.122,.069,.137,1.824,.155,face);
        for(const dy of [-.623,.615])box(buff,col,y+.122+dy,.094,.166,.074,.189,face);
        if(k>0&&(j+i)%3===0&&w>2){
          box(buff,a,y-.617,.263,step*.92,.083,.566,face);
          for(let n=-4;n<=4;n++)box(iron,a+n*step*.106,y-.359,.514,.027,.487,.032,face);
          for(const h of [-.473,-.12])box(iron,a,y+h,.514,step*.911,.043,.046,face);
          for(const s of [-1,1])rod(iron,[a+s*step*.431,y-.12,.516],[a+s*step*.431,y-.12,0],.024,face);
        }
      }
      if(j%2===0){
        box(terra,a,6.496,.019,.254,.461,.248,face);
        box(buff,a,6.748,.019,.314,.083,.293,face);
      }
    }
  }
  const tip=group(cx,0,cz,house);
  tip.rotation.y=PI/2+.362;
  cyl(clay,0,3.232,0,r,6.522,r,tip);
  for(const h of [.22,2.28,4.208,6.183,6.508])cyl(buff,0,h,0,r+.105,.123,r+.105,tip);
  for(let j=-1;j<=1;j++){
    const a=j*.764,face=group(r*sin(a),0,r*cos(a),tip);
    face.rotation.y=a;
    for(const y of [1.068,3.011,4.951]){
      box(iron,0,y,0,.507,1.252,.081,face);
      box(light,0,y,.052,.432,1.155,.035,face);
      box(iron,0,y,.097,.031,1.19,.042,face);
      box(iron,0,y+.202,.091,.462,.04,.044,face);
      box(buff,0,y-.661,.064,.584,.089,.18,face);
      box(buff,0,y+.679,.07,.568,.141,.169,face);
      box(terra,.302,y,.022,.088,1.497,.123,face);
    }
    if(j!==0)ball(light,0,1.748,.265,.078,.105,.078,face);
  }
  // Flared metal cap and finial above the rounded bay.
  const profile=[[6.55,1.039],[6.719,.956],[6.912,.818],[7.245,.764],[7.519,.641],[7.737,.346],[7.944,.069]];
  const cap=new T.Mesh(new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),16),
    new T.MeshStandardMaterial({color:roof,flatShading:true}));
  tip.add(cap);
  for(let i=1;i<profile.length;i++){
    const [y,b]=profile[i-1],[top,t]=profile[i];
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      rod(0x706657,[b*sin(a),y,b*cos(a)],[t*sin(a),top,t*cos(a)],.018,tip);
    }
  }
  cyl(brass,0,8.036,0,.033,.454,.033,tip);
  ball(brass,0,8.212,0,.086,.089,.086,tip);
  for(const [x,z] of [[1.221,2.507],[1.006,5.775],[3.368,2.659]]){
    box(clay,x,6.797,z,.452,.938,.382,house);
    box(buff,x,7.22,z,.536,.097,.467,house);
    box(roof,x,7.306,z,.444,.088,.343,house);
  }
  // Use the same convex footprint for walker clearance and camera clipping.
  return (x,z,y=0)=>{
    const u=x-ox,v=z-oz;
    if(u<-.38||u>7.1||v<1.2||v>7.8||y>8.46)return true;
    if(y>6.87)return hypot(u-cx,v-cz)>1.23;
    return edges.some(e=>(u-e.x)*e.nx+(v-e.z)*e.nz>.36);
  };
}

function streetCorner(kit,root,walls,body){
  const {T,group,box,rod,cyl,rock,ball}=kit;
  const corner=group(0,0,0,root);
  corner.name='街角树荫';
  // The paved pocket fits between the two paths to the embankment.
  function pave(points,y,color){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const mesh=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color}));
    mesh.rotation.x=-PI/2;
    mesh.position.y=y;
    mesh.receiveShadow=true;
    corner.add(mesh);
  }
  pave([[-6.75,9.6],[-1.46,6.94],[.35,7.84],[-.09,9.61],[-6.97,15.64],[-7.71,15.77]],-.02,0xb6a28b);
  pave([[-6.55,9.77],[-1.48,7.28],[.04,8],[-.38,9.42],[-6.88,15.21],[-7.32,15.26]],-.014,0xdaccad);
  const seatX=-4.23,seatZ=10.83,yaw=PI-.43;
  const bench=group(seatX,0,seatZ,corner);
  bench.rotation.y=yaw;
  const frame=0x24433d;
  for(let i=0;i<4;i++){
    box(i%2?0xb86533:0xd78e47,0,.46,(i-1.5)*.139,1.845,.072,.124,bench);
    box(i%2?0xb86533:0xd78e47,0,.59+i*.137,-.246-i*.028,1.845,.116,.066,bench).rotation.x=-.19;
  }
  for(const s of [-1,1]){
    const x=s*.739;
    box(frame,x,.387,0,.084,.074,.568,bench);
    for(const a of [-1,1]){
      rod(frame,[x,.414,a*.12],[x,.022,a*.258],.041,bench);
      box(frame,x,.022,a*.251,.168,.046,.15,bench);
    }
    rod(frame,[x,.411,-.238],[x,1.034,-.369],.036,bench);
    rod(frame,[x,.385,.157],[x,.682,.157],.034,bench);
    rod(frame,[x,.682,.157],[x,.682,-.279],.034,bench);
    for(let j=0;j<4;j++)ball(brass,x,.59+j*.137,-.208-j*.028,.017,.017,.017,bench);
  }
  for(const a of [-.69,-.23,.23,.69]){
    walls.push([ox+seatX+a*cos(yaw),oz+seatZ-a*sin(yaw),.259,.259,1.18,true]);
  }
  const tree=group(-5.883,0,11.524,corner);
  cyl(sand,0,.164,0,.834,.346,.834,tree);
  cyl(cream,0,.346,0,.881,.099,.881,tree);
  cyl(wood,0,.405,0,.739,.027,.739,tree);
  walls.push([ox-5.883,oz+11.524,.866,.866,.545,true]);
  walls.push([ox-5.883,oz+11.524,.209,.209,4.5,true]);
  rod(0x64402b,[0,.386,0],[.135,2.326,-.046],.192,tree);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    const x=1.283*cos(a)+.468,z=1.167*sin(a)-.388;
    rod(0x79543b,[.113,1.845+j*.083,-.037],[x,3.307,z],.094,tree);
    for(let k=0;k<3;k++){
      const t=j*2.4+k*2.094;
      rock([0x538341,0x80a340,0x44794b,0x87a649][(j+k)%4],x+.552*cos(t),3.41+.396*k,z+.53*sin(t),1.021,.781,1.095,tree);
    }
  }
  rock(0x689540,.477,4.648,-.344,1.52,.746,1.346,tree);
  for(let i=0;i<24;i++){
    const x=.604*cos(i*PI/12),z=.604*sin(i*PI/12);
    rock(i%2?0x498151:0x649447,x,.461,z,.155,.124,.169,tree);
    rock(i%3?0xff9177:cream,x,.564+.03*sin(i),z,.069,.073,.071,tree);
  }
  // Low planting follows the river-side edge without narrowing the walking route.
  for(let j=0;j<4;j++){
    const x=-5.852+j*.677,z=13.273-j*.584;
    const border=group(x,0,z,corner);
    border.rotation.y=.712;
    box(sand,0,.163,0,.87,.343,.571,border);
    box(cream,0,.342,0,.881,.062,.612,border);
    for(let i=-1;i<=1;i++){
      rock(0x447346,i*.278,.47,0,.259,.206,.247,border);
      rock(i===0?cream:0xe66353,i*.278,.644,.035,.09,.079,.087,border);
    }
    walls.push([ox+x,oz+z,.428,.428,.726,true]);
  }
  const [x,z]=[ox+seatX,oz+seatZ];
  let seated=false;
  function view(camera){
    camera.position.set(x+.073,1.332,z-.159);
    camera.lookAt(ox-1.44,2.029,oz+5.047);
  }
  return {
    get seated(){return seated},
    action(){
      const u=body.position.x-x,v=body.position.z-z;
      return seated?'起身':hypot(u,v)<1.51&&u*sin(yaw)+v*cos(yaw)>.22?'坐下歇会儿':'';
    },
    interact(){if(this.action())seated=!seated},
    reset(){seated=false},
    frame(camera){
      if(!seated)return false;
      view(camera);
      body.visible=false;
      return true;
    },
    view
  };
}

export function oldHankou(kit,walls,body){
  const {group,box,ball,cyl,rod,rock}=kit;
  const root=group(ox,.118,oz),near=group(0,0,0,root);
  root.name='南京路与吉庆街';
  const block=(x,z,w,d,round=false)=>walls.push([ox+x,oz+z,w,d,7.5,round]);
  function building(x,z,w,d,levels,color,bank=false){
    const h=.48+2.08*levels;
    block(x,z,w/2,d/2);
    box(color,x,h/2-.09,z,w,h+.18,d,root);
    box(slate,x,h+.069,z,w+.12,.129,d+.12,root);
    for(const s of [-1,1]){
      const front=group(x,0,z+s*d/2,root),side=group(x+s*w/2,0,z,root);
      front.userData.staticFrontage=side.userData.staticFrontage=true;
      front.rotation.y=s>0?0:PI;
      side.rotation.y=s*PI/2;
      frontage(kit,front,w,levels,bank,s);
      frontage(kit,side,d,levels,bank,-s);
      box(cream,x+s*(w/2-.103),h+.234,z,.18,.342,d,root);
      box(cream,x,h+.234,z+s*(d/2-.1),w,.346,.18,root);
      if(!bank){
        box(color,x+s*w*.292,h+.381,z,.394,.766,.392,root);
        box(slate,x+s*w*.292,h+.779,z,.481,.113,.478,root);
      }
    }
  }
  building(-4.866,1.311,3.67,7.134,2,sand,true);
  cornerBank(kit,root,block);
  building(-4.472,-5.456,4.578,4.34,3,brick);
  building(-.195,-5.594,3.848,4.294,2,0xc58153);
  building(3.973,-5.45,4.383,4.442,3,brick);
  building(8.149,-5.692,3.855,4.056,2,0xab6a46);
  const rest=streetCorner(kit,root,walls,body);
  const clear=bagong(kit,root);
  // Pavement follows the turn of the public lane. Keep the eastern end open.
  for(const [x,z,w,d] of [[1.402,-.715,16.77,5.73],[-.842,4.542,5.148,5.048],[-4.599,6.689,4.654,2.554]]){
    box(0xcab194,x,-.108,z,w,.142,d,root);
  }
  for(let j=0;j<37;j++)for(let k=0;k<11;k++){
    const x=-5.92+j*.432,z=-2.826+k*.426;
    if((x<-2.852&&z>-2.19)||(x>6.22&&z>1.2-(x-6.22)))continue;
    box([0xb8a999,0xbfae98,0xc7b69e][(j*5+k*7)%3],x,-.031,z,.426,.059,.419,near);
  }
  for(const [x,z,name,color] of [[-4.45,-3.253,'老汉口茶馆',jade],[-.195,-3.413,'',red],[3.973,-3.197,'鲜鱼糊汤粉',red],[8.149,-3.63,'江城大排档',jade]]){
    const p=group(x,0,z,root);
    if(name){
      box(color,0,2.618,.203,3.406,.634,.226,p);
      label(kit,p,name,0,2.617,.333,2.837,color===red?'#991e19':'#123e40','#ffe59c',104);
    }
    for(let k=-6;k<=6;k++){
      box(k%2?cream:color,k*.268,2.165,.473,.265,.046,.914,p).rotation.x=.28;
      box(k%2?cream:color,k*.268,1.978,.904,.265,.139,.043,p);
    }
    box(wood,0,.46,.29,3.316,.92,.451,p);
    box(sand,0,.933,.29,3.382,.073,.51,p);
    block(x,z+.278,1.684,.252);
    for(const s of [-1,1]){
      cyl(iron,s*1.23,1.039,.302,.19,.152,.19,p);
      cyl(brass,s*1.23,1.13,.302,.204,.043,.204,p);
      ball(light,s*1.44,1.973,.79,.104,.123,.104,p);
    }
  }
  {
    const p=group(-2.419,0,3.121,root);
    p.rotation.y=PI/2;
    cyl(iron,0,1.246,0,.039,2.5,.039,p);
    for(const s of [-1,1])label(kit,p,'南京路',0,2.32,s*.064,1.21,'#164e75','#fff7df',169).rotation.y=s>0?0:PI;
    block(-2.419,3.121,.056,.056);
  }
  for(const [x,z] of [[-5.075,5.797],[-2.438,1.58],[6.359,-2.543]]){
    const p=group(x,0,z,near);
    cyl(wood,0,1.424,0,.112,2.84,.112,p);
    cyl(sand,0,.191,0,.359,.386,.359,p);
    for(let i=0;i<9;i++)rock([0x4b7040,0x6e9239,0x326340][i%3],.569*cos(i*2.4),2.979+.165*(i%4),.632*sin(i*2.4),.825,.881,.797,p);
    block(x,z,.357,.357,true);
  }
  const bulbs=group(0,0,0,near);
  for(const x of [1.037,2.719,4.419,6.744]){
    const at=i=>[x+i*(x>6?-.112:.049),3.4+.55*((i-6)/6)**2,(x>6?-3.7:-3.42)+i*(x>6?.482:.459)];
    for(let i=0;i<12;i++){
      rod(iron,at(i),at(i+1),.014,near);
      const [u,y,v]=at(i);
      ball(i%3?light:'!#ff9954',u,y-.073,v,.071,.09,.071,bulbs);
    }
  }
  for(const [x,z,tint] of [[-1.082,-1.826,0xad4254],[3.775,-1.696,0x306975],[7.974,-2.134,0xb5562b]]){
    dining(kit,group(x,0,z,near),tint);
    block(x,z,.993,.51);
  }
  const band=group(1.346,0,-1.954,near);
  const perform=musicians(kit,band);
  const bench=group(1.346,0,-1.794,near);
  box(wood,0,.414,0,1.68,.118,.51,bench);
  for(const x of [-.68,.68])box(iron,x,.185,0,.105,.37,.412,bench);
  block(1.346,-1.706,.86,.576);
  // Follow the diagonal from the lane end to the existing riverside path.
  for(let i=0;i<13;i++){
    const f=(i+.5)/13;
    box(0xc7ad8e,8.4+1.26*f,-.033,1.4+.53*f,.104,.055,1.65,root).rotation.y=-.398;
  }
  let fill;
  const player=listeningPlayer(streetTune);
  let evening=false,active=false;
  const close=()=>hypot(body.position.x-ox-1.346,body.position.z-oz+1.954)<3.13;
  function reset(){rest.reset();active=false;player.stop()}
  return {
    clear,rest,
    get active(){return active||rest.seated},
    action(){return active?'结束听曲':evening&&close()?'听曲':rest.action()},
    interact(){
      if(rest.action())rest.interact();
      else if(active)reset();
      else if(this.action())active=player.play(0);
    },
    reset,dispose:player.dispose,
    lights(){
      near.traverse(mesh=>{
        if(!mesh.material?.isMeshStandardMaterial)return;
        fill??=mesh.material.clone();
        mesh.material=fill;
      });
    },
    update(sun){
      const glow=Math.max(0,1-sun);
      fill.color.setRGB(1+2.1*glow,1+1.28*glow,1+.58*glow);
      evening=sun<.94;
      bulbs.visible=evening;
      band.visible=evening;
      bench.visible=!evening;
      if(active&&(!evening||!close()))reset();
    },
    detail(eye,t){
      near.visible=eye.distanceToSquared(root.position)<39*39;
      if(near.visible&&evening)perform(t);
    }
  };
}
