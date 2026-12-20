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
  building(3.537,2.923,4.069,2.019,2,0x907768);
  building(1.319,5.516,2.202,2.214,3,brick);
  // Pavement follows the turn of the public lane. Keep the eastern end open.
  for(const [x,z,w,d] of [[1.402,-.715,16.77,5.73],[-.842,4.542,5.148,5.048],[-4.599,6.689,4.654,2.554]]){
    box(0xcab194,x,-.087,z,w,.142,d,root);
  }
  for(let j=0;j<37;j++)for(let k=0;k<11;k++){
    const x=-5.92+j*.432,z=-2.826+k*.426;
    if((x<-2.852&&z>-2.19)||(x>6.22&&z>1.2-(x-6.22)))continue;
    box([0xb8a999,0xbfae98,0xc7b69e][(j*5+k*7)%3],x,-.031,z,.426,.059,.419,near);
  }
  for(const [x,z,name,color] of [[-4.45,-3.253,'老汉口茶馆',jade],[-.195,-3.413,'吉庆街',red],[3.973,-3.197,'鲜鱼糊汤粉',red],[8.149,-3.63,'江城大排档',jade]]){
    const p=group(x,0,z,root);
    box(color,0,2.618,.203,3.406,.634,.226,p);
    label(kit,p,name,0,2.617,.333,name==='吉庆街'?2.153:2.837,color===red?'#991e19':'#123e40','#ffe59c',name==='吉庆街'?141:104);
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
  for(const [x,z,yaw,name] of [[-2.419,3.121,PI/2,'南京路'],[.106,4.186,PI,'吉庆街']]){
    const p=group(x,0,z,root);
    p.rotation.y=yaw;
    cyl(iron,0,1.246,0,.039,2.5,.039,p);
    for(const s of [-1,1])label(kit,p,name,0,2.32,s*.064,1.21,'#164e75','#fff7df',169).rotation.y=s>0?0:PI;
    block(x,z,.056,.056);
  }
  for(const [x,z] of [[-5.075,5.797],[-2.438,1.58],[.263,6.876],[6.359,-2.543]]){
    const p=group(x,0,z,near);
    cyl(wood,0,1.424,0,.112,2.84,.112,p);
    cyl(sand,0,.191,0,.359,.386,.359,p);
    for(let i=0;i<9;i++)rock([0x4b7040,0x6e9239,0x326340][i%3],.569*cos(i*2.4),2.979+.165*(i%4),.632*sin(i*2.4),.825,.881,.797,p);
    block(x,z,.357,.357,true);
  }
  // Opposite the food stalls, a balcony and striped canvas shade the windows.
  for(let j=0;j<16;j++){
    const x=1.666+j*.249;
    box(j%2?jade:cream,x,2.206,1.583,.247,.058,.742,root).rotation.x=-.32;
    box(j%2?jade:cream,x,2.029,1.238,.247,.148,.049,root);
    box(iron,x,3.132,1.536,.037,.698,.038,root);
  }
  box(cream,3.537,2.802,1.701,4.106,.096,.55,root);
  box(iron,3.537,3.481,1.532,4.106,.061,.065,root);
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
    box(0xc7ad8e,8.4+1.26*f,-.051,1.4+.53*f,.113,.055,1.65,root).rotation.y=-.398;
  }
  let fill;
  const player=listeningPlayer(streetTune);
  let evening=false,active=false;
  const close=()=>hypot(body.position.x-ox-1.346,body.position.z-oz+1.954)<3.13;
  function reset(){active=false;player.stop()}
  return {
    get active(){return active},
    action(){return active?'结束听曲':evening&&close()?'听曲':''},
    interact(){
      if(active)reset();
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
