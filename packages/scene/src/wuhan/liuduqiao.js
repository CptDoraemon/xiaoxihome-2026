import {puppyModel} from '../puppy.js';
import {led,stool} from './street-shop.js';
import {point} from './layout.js';
import {elevation} from './ring.js';
import {steam} from './breakfast.js';
import {label,signFont} from './shop-sign.js';

const [ox,oz]=point([455,505]);
const {PI,sin,cos}=Math;
const streetY=(x,z)=>elevation(ox+x,oz+z)+.158;
const chalk=0xfce9c9,brick=0x965446,rust=0x763c2c,roof=0x474e51;
const dark=0x252936,jade=0x2c6255,red=0xd93626,gold=0xffb528,steel=0x929e9e;
const bamboo=0xd29a4d,blue=0x3773ab,skin=0xffb581,pink=0xe37582;
const colors=[blue,red,0x74ac99,chalk,pink,0x675879,0xeba44c];

// One seamless, mipmapped tile for the whole neighbourhood. The joints
// disappear naturally at overview scale instead of flickering between slabs.
export function flagstone(T,base=141){
  const n=256,data=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const row=Math.floor(j/32);
    const x=(i+(row%2)*32)%64,y=j%32;
    const k=(row*11+Math.floor((i+row%2*32)%n/64)*7)%13;
    const edge=Math.min(x,63-x,y,31-y);
    const grain=((i*17+j*37+i*j*13)%11)-5;
    const value=base+.84*k+grain*.57+(edge===0?-26:edge===1?6:0);
    const at=(i+j*n)*4;
    data[at]=value-5;data[at+1]=value;data[at+2]=value-2;data[at+3]=255;
  }
  const map=new T.DataTexture(data,n,n);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

function paving({T},root){
  const pos=[],rgb=[],uv=[];
  // Trace the east front and the slanted river boundary. Keep the arcade,
  // night stalls and the rear food carts on one continuous grade.
  const edge=[[.98,13.58],[9.1,13.58],[9.8,16.46],[18.48,14.42],
    [21.42,9.73],[25.06,4.15],[27.06,1.92],[28.64,-3.22],[31.5,-14]];
  function patch(x0,x1,u0,u1,z,v,level,tone,turn=false){
    function vertex(x,y){
      const taper=Math.max(0,Math.min(1,-12.9-x));
      pos.push(x,streetY(x,y)+level+.055*taper,y);
      rgb.push(tone,tone,tone);
      if(turn)uv.push(y/4.8,-x/3.68);
      else uv.push(x/4.8,y/3.68);
    }
    vertex(x0,z);vertex(u0,v);vertex(x1,z);
    vertex(x1,z);vertex(u0,v);vertex(u1,v);
  }
  for(let i=1;i<edge.length;i++){
    const [a,w]=edge[i-1],[b,d]=edge[i];
    const rows=Math.ceil((b-a)/.48),cols=Math.ceil((14+Math.max(w,d))/.57);
    for(let j=0;j<rows;j++){
      const z=a+(b-a)*j/rows,v=a+(b-a)*(j+1)/rows;
      const p=14+w+(d-w)*j/rows,q=14+w+(d-w)*(j+1)/rows;
      for(let k=0;k<cols;k++){
        const x=-14+p*k/cols,u=-14+q*k/cols;
        const alley=z>19.5&&z<23.4||z>25.9&&z<29.4;
        const worn=Math.min(Math.abs(z-7.58),Math.abs(z-16.8),Math.abs(z-24.52));
        // Return a single stone border around the stalls at the river edge.
        const border=!k||k===cols-1||i===1&&j===0;
        const tone=border ? .8 : 1+.056*Math.max(0,1-worn/1.6);
        patch(x,x+p/cols,u,u+q/cols,z,v,-.014,tone,alley);
      }
    }
  }
  // Recessed edges and short drain grates, batched with the stone.
  for(const [a,b,z] of [[-11.7,-1.98,5.93],[3.34,11.7,6.25],[-11.75,1.75,9.15],
    [6.18,12,10.05],[-12.8,12.8,14.08],[-12.8,12.8,19.38],[-12.8,5,23.06],[-12.8,1.76,25.46]]){
    for(let x=a;x<b;x+=.44){
      const u=Math.min(x+.44,b);
      patch(x,u,x,u,z,z+.225,.001,.65);
      patch(x,u,x,u,z+.225,z+.276,.002,1.28);
    }
    for(let x=a+1.3;x<b-.7;x+=5.4){
      patch(x,x+.68,x,x+.68,z,z+.213,.013,.36);
      for(let k=0;k<7;k++){
        const u=x+.025+k*.096;
        patch(u,u+.041,u,u+.041,z,z+.213,.017,.9);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  const lane=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,map:flagstone(T)}));
  lane.name='六渡桥石板路';
  lane.receiveShadow=true;
  root.add(lane);
}

function arch(kit,p){
  const {box,rod,group,cyl,ball}=kit;
  const gate=group(.54,streetY(.54,2.65),2.65,p);
  gate.name='六渡桥灯架';
  const iron=0x30313b,bronze=0x965326;
  const bulbs=['!#ffcc5c','!#79dfff','!#ffe5ac','!#ff6794','!#aa94ff'];
  for(const s of [-1,1]){
    const x=s*2.15;
    box(roof,x,.127,0,.49,.254,.52,gate);
    for(const a of [-1,1])for(const b of [-1,1])
      box(iron,x+a*.156,1.57,b*.157,.048,2.82,.048,gate);
    for(let j=0;j<=7;j++){
      const y=.25+j*.357;
      box(iron,x,y,0,.369,.044,.374,gate);
      if(j===7)break;
      for(const a of [-1,1]){
        const d=j%2?.156:-.156;
        rod(iron,[x+d,y,a*.157],[x-d,y+.357,a*.157],.017,gate);
        rod(iron,[x+a*.156,y,d],[x+a*.156,y+.357,-d],.017,gate);
      }
    }
  }
  // Two curved rails and a shallow truss frame the street without a solid lintel.
  const curve=x=>4.235-1.18*(x/2.36)**2;
  for(const side of [-1,1]){
    const z=side*.156;
    for(const y of [2.748,3.053])box(iron,0,y,z,4.97,.049,.049,gate);
    for(let j=0;j<=32;j++){
      const x=(j-16)*.1475,y=curve(x);
      for(const offset of [0,-.34]){
        if(j)rod(iron,[x-.1475,curve(x-.1475)+offset,z],[x,y+offset,z],.029,gate);
        ball(bulbs[(j+(offset?2:0))%5],x,y+offset,z*1.17,.024,.024,.024,gate);
      }
      if(j%2===0){
        rod(iron,[x,2.748,z],[x,y,z],.015,gate);
        if(j<32)rod(iron,[x,2.748,z],[x+.295,3.053,z],.013,gate);
        ball('!#ffdf91',x,2.91,z,.033,.042,.033,gate);
      }
    }
    for(const s of [-1,1])for(const x of [.54,1.08,1.66])
      rod(iron,[0,3.04,z],[x*s,curve(x)-.34,z],.022,gate);
  }
  for(const [i,char] of [...'六渡桥'].entries()){
    const x=(i-1)*1.21,y=curve(x)-.173;
    cyl(bronze,x,y,0,.315,.48,.315,gate).rotation.x=PI/2;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const c=canvas.getContext('2d');
    c.fillStyle='#fffbd0';
    signFont(c,181);
    c.textAlign='center';
    c.fillText(char,128,190);
    for(const s of [-1,1]){
      cyl('!#ff9a16',x,y,s*.245,.269,.022,.269,gate).rotation.x=PI/2;
      kit.part('ring','!#fff3a0',x,y,s*.259,.264,.264,.21,gate);
      const sign=kit.placard(canvas,x*s,y,s*.271,.545,gate);
      sign.material.alphaTest=.44;
      sign.rotation.y=s>0?0:PI;
    }
  }
}

function upper(kit,face,w,levels,i){
  const {box,rod,cyl,part}=kit;
  const n=Math.max(1,Math.floor(w/1.37));
  const top=2.57+levels*2.13;
  for(let j=0;j<levels;j++){
    const y=3.61+j*2.13;
    for(let k=0;k<n;k++){
      const x=w*((k+.5)/n-.5),q=i*7+k+3*j;
      box(jade,x,y,.036,1.087,1.308,.108,face);
      for(let s=-1;s<=1;s++)
        box(q%3?0x476072:'!#f9b95a',x+.327*s,y,.102,.284,1.149,.046,face);
      box(jade,x,y+.26,.133,1.02,.046,.034,face);
      box(steel,x,y-.686,.127,1.23,.087,.31,face);
      if(q%3===0){
        box(steel,x,y-.711,.346,1.34,.108,.782,face);
        for(let t=-4;t<=4;t++)box(dark,x+t*.148,y-.349,.708,.024,.708,.029,face);
        box(dark,x,y+.011,.712,1.32,.05,.05,face);
        for(const s of [-1,1])box(dark,x+s*.645,y+.011,.388,.036,.051,.667,face);
        box(colors[q%7],x+.158,y-.133,.743,.443,.42,.043,face);
        box(chalk,x+.158,y-.259,.771,.436,.047,.018,face);
      }else if(q%3===1){
        box(0xddd5bc,x-.147,y-.688,.177,.779,.428,.325,face);
        cyl(roof,x-.311,y-.688,.356,.171,.022,.171,face).rotation.x=PI/2;
        for(let t=-2;t<=2;t++)box(steel,x-.311,y-.688+t*.049,.374,.268,.013,.013,face);
        part('ring',chalk,x-.311,y-.688,.387,.139,.139,.123,face);
        rod(steel,[x+.215,y-.69,.227],[x+.421,y-.498,.112],.026,face);
      }else{
        for(let t=-3;t<=3;t++)box(steel,x+t*.143,y-.009,.214,.018,1.237,.031,face);
        box(steel,x,y+.68,.141,1.22,.069,.42,face).rotation.x=.22;
      }
    }
  }
  box(roof,0,top,.143,w+.12,.155,.471,face);
  cyl(0x737477,w/2-.059,top/2,.128,.054,top,.054,face);
  for(let j=0;j<levels;j++)box(dark,w/2-.059,2.43+j*2.13,.133,.161,.061,.164,face);
}

// Local +Z faces the lane. Keep the serving hatch and the west aisle open.
function fishShop(kit,p,wall,w,d){
  const {box,ball,rod,cyl,group,rock}=kit;
  p.name='干烧小黄鱼';
  const half=w/2;
  function fixture(x,z,width,depth,height,color,y=height/2){
    box(color,x,y,z,width,height,depth,p);
    wall(x,z,width,depth);
  }
  fixture(0,-d+.075,w,.15,2.65,0xe9d5ac);
  for(const side of [-1,1]){
    fixture(side*(half-.075),-d/2,.15,d,2.64,0xf3deb8);
    box(jade,side*(half-.161),.49,-d/2,.03,.98,d-.06,p);
    box(rust,side*(half-.075),1.22,.038,.18,2.44,.096,p);
    box('!#fff0b5',side*.88,2.514,-1.72,1.12,.052,.153,p);
  }
  box(0xf6e9cb,0,2.588,-d/2,w-.31,.08,d-.31,p);
  box(jade,0,.49,-d+.161,w-.31,.98,.032,p);
  box(brick,0,2.349,-.082,w-.3,.417,.16,p);
  // Tiled cooking station and stainless pass.
  fixture(-.68,-.62,2.14,.76,.844,0x427571);
  box(steel,-.68,.876,-.62,2.19,.067,.81,p);
  box(chalk,-.68,.709,-.226,2.11,.098,.036,p);
  wall(-.68,-1.78,2.14,1.64);
  box(steel,-.68,.433,-3.39,2.11,.865,.49,p);
  box(roof,-.68,.89,-3.39,2.15,.064,.53,p);
  box(bamboo,-.68,1.57,-3.47,2.09,.056,.328,p);
  for(let i=0;i<6;i++){
    const x=-1.49+i*.293;
    cyl(i%2?rust:dark,x,1.745,-3.43,.068,.281,.075,p);
    cyl(red,x,1.917,-3.43,.038,.074,.038,p);
    cyl(chalk,x,1.733,-3.43,.078,.093,.078,p);
  }
  for(let i=0;i<4;i++)cyl(chalk,-.28,.961+i*.067,-3.32,.18,.085,.105,p);
  box(steel,-1.086,2.28,-.813,.525,.55,.364,p);
  box(roof,-1.086,2.001,-.813,1.19,.143,.746,p);
  box('!#ffe4a0',-1.086,1.923,-.533,.78,.025,.099,p);
  const chef=neighbour(kit,p,-1.08,-1.406,0,chalk,false,false,false,true);
  box(rust,0,.99,.169,.369,.561,.04,chef);
  cyl(chalk,0,1.78,0,.238,.146,.224,chef);
  const ladle=group(.215,1.207,0,chef);
  rod(chalk,[0,0,0],[.138,-.137,.19],.082,ladle);
  rod(skin,[.138,-.137,.19],[.07,.018,.441],.061,ladle);
  rod(steel,[.125,.119,.326],[-.15,-.126,.777],.019,ladle);
  ball(steel,-.15,-.126,.777,.09,.037,.084,ladle);
  rod(chalk,[-.205,1.187,0],[-.31,1.053,.221],.087,chef);
  rod(skin,[-.31,1.053,.221],[-.32,1.115,.469],.056,chef);
  rod(dark,[-.32,1.115,.469],[-.186,1.041,.629],.032,chef);
  kit.animate.push(t=>{ladle.rotation.y=.17*sin(t*3);ladle.rotation.x=-.09-.08*cos(t*3)});
  function dish(x,y,z,pan){
    const plate=group(x,y,z,p);
    cyl(pan?dark:chalk,0,0,0,.31,.092,.204,plate);
    cyl(0x993212,0,.05,0,.276,.019,.276,plate);
    for(const s of [-1,1]){
      const fish=group(0,.094,s*.092,plate);
      if(s<0)fish.rotation.y=PI;
      rock(0xe58a25,.039,0,0,.176,.061,.068,fish);
      ball(dark,.162,.035,.015,.014,.014,.014,fish);
      for(const a of [-1,1])rock(gold,-.157,0,a*.026,.064,.025,.027,fish).rotation.y=a*.55;
      for(let i=-1;i<=1;i++)box(i?0x76b244:red,.063*i,.057,0,.022,.021,.093,fish).rotation.y=.37;
    }
    if(pan)steam(kit,plate,0,.139);
  }
  cyl('!#ff8833',-1.08,.946,-.62,.224,.068,.196,p);
  dish(-1.08,1.021,-.62,true);
  dish(-.116,.958,-.62,false);
  fixture(1.134,-2.88,.948,.75,.765,bamboo);
  box(chalk,1.134,.781,-2.88,.976,.066,.779,p);
  stool(kit,p,1.134,-2.172);
  wall(1.134,-2.172,.43,.43);
  dish(1.09,.864,-2.88,false);
  cyl(chalk,1.476,.899,-2.65,.113,.15,.064,p);
  for(const x of [.726,.765])box(rust,x,.825,-2.87,.018,.018,.48,p);
}

function frontage(kit,face,w,i,title,overStalls=false){
  const {box,rod,ball}=kit;
  const fish=title==='干烧小黄鱼';
  const awning=fish?red:[jade,brick,blue,red,0x6b7356][i%5];
  if(!fish)for(const side of [-1,1]){
    const x=side*w*.209;
    box(jade,x,1.185,.061,w*.394,1.971,.149,face);
    for(let j=-1;j<=1;j++)box(i%2?'!#e29a4a':0x675647,x+j*w*.116,1.391,.15,w*.103,1.136,.045,face);
    box(roof,x,1.58,.181,w*.377,.052,.033,face);
  }
  if(!title){
    for(let j=0;j<13;j++)box(0x657377,0,.197+j*.147,.204,w*.43,.136,.062,face);
  }else{
    // Clear the taller night stalls as well as the shop's own awning.
    const y=overStalls?2.957:2.345,z=overStalls?1.927:.956;
    for(const side of [-1,1]){
      const x=side*w*.356;
      box(steel,x,y,z/2,.05,.055,z,face);
      if(overStalls)rod(steel,[x,y+.65,.03],[x,y,z-.11],.023,face);
    }
    box(dark,0,y,z,w*.974,.616,.149,face);
    const [ink,rim]=fish?['#ffdc38','#ff3828']:[
      ['#ff99dc','#ff428b'],['#77faff','#427aff'],['#ffda45','#ff3838'],['#85ffbf','#16cb97']
    ][i%4];
    const ice=title==='阿里山蜜豆冰';
    const sign=kit.group(0,y,z+.103,face);
    sign.name=title;
    led(kit,sign,[[title,ice?'#ffdc38':ink]],w*.947,.548,ice?'#427aff':rim);
  }
  const n=Math.ceil(w/.28);
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5),c=i%3&&j%2?chalk:awning;
    box(c,x,2.095,.493,w/n+.002,.062,.965,face).rotation.x=.245;
    box(c,x,1.911,.958,w/n,.143,.035,face);
  }
  for(const s of [-1,1])rod(roof,[s*w*.443,1.57,.135],[s*w*.443,2,.87],.023,face);
  if(title){
    ball('!#ffe295',0,1.896,.535,.079,.103,.079,face);
  }
}

export function neighbour(kit,p,x,z,angle,shirt,seated=false,elder=false,walking=false,customArms=false){
  const {group,box,ball,rock,rod}=kit;
  const person=group(x,0,z,p);person.rotation.y=angle;
  const y=seated?.739:1.025;
  box(shirt,0,y,0,.435,.594,.314,person);
  ball(skin,0,y+.515,.024,.21,.236,.206,person);
  rock(elder?0xc4beb5:0x352830,0,y+.596,-.023,.245,.216,.244,person);
  if(elder)ball(steel,0,y+.567,-.222,.123,.127,.12,person);
  for(const s of [-1,1]){
    ball(dark,s*.084,y+.52,.222,.014,.023,.014,person);
    if(!walking){
      const knee=seated?.339:.044;
      rod(roof,[s*.117,y-.194,0],[s*.132,.47,knee],.096,person);
      rod(dark,[s*.132,.478,knee],[s*.148,.085,knee+.066],.084,person);
      box(0x41312b,s*.148,.074,knee+.113,.159,.107,.23,person);
    }
    if(customArms)continue;
    rod(shirt,[s*.217,y+.17,0],[s*.278,y-.062,.154],.085,person);
    rod(skin,[s*.278,y-.062,.154],[s*.18,y+.051,.363],.058,person);
    ball(skin,s*.18,y+.051,.363,.067,.065,.062,person);
  }
  return person;
}

function bambooBed(kit,p){
  const {box,rod,ball,group}=kit;
  for(let j=-4;j<=4;j++)rod(bamboo,[-1.05,.419,j*.087],[1.05,.419,j*.087],.042,p);
  for(const s of [-1,1]){
    for(const t of [-1,1])box(rust,s*.922,.204,t*.32,.082,.422,.091,p);
    rod(0x805229,[s*.926,.376,-.418],[s*.926,.376,.418],.059,p);
  }
  box(0x6fa3aa,-.592,.507,-.083,.427,.1,.469,p);
  const granny=neighbour(kit,p,.456,.044,-.28,0x864772,true,true);
  const fan=group(.176,.792,.361,granny);
  rod(bamboo,[0,-.09,0],[0,.29,0],.017,fan);
  ball(0xf2cb77,0,.342,0,.19,.229,.027,fan);
  for(let j=-3;j<=3;j++)rod(0xcf8842,[0,.142,.029],[.047*j,.449,.029],.006,fan);
  kit.animate.push(t=>fan.rotation.x=-.27+.44*sin(t*3.8));
  stool(kit,p,-1.406,.076);
}

// Keep the cabin proportions and joint pivots, with short routes along the walls.
function alleyPets(kit,at,detail,back){
  const pets=[
    ['竹床下的小狗',-5.51,8.71,PI-.38,1,0xd9a15a,'nap',detail],
    ['南巷橘猫',-2.89,26.87,.77,1.11,0xe18a39,'sit',back],
    ['支巷灰猫',-9.09,21.35,0,1.04,0x747b8c,'walk',back],
    ['夜市口的小狗',3.87,19.87,PI,1.37,0xac643c,'sniff',back]
  ].map(([name,x,z,yaw,size,fur,pose,parent],i)=>{
    const animal=at(x,z,yaw,parent);
    animal.name=name;
    animal.scale.setScalar(size);
    const cat=pose==='sit'||pose==='walk';
    const {body,head,front,back:hind,tail}=puppyModel(kit.T,animal,{cat,fur});
    const nap=pose==='nap',sit=pose==='sit';
    if(nap||sit){
      body.rotation.x=nap?0:-.5;
      front.rotation.x=nap?-1.42:.95;
      hind.rotation.x=nap?-.94:-.8;
    }
    return (eye,time)=>{
      const dx=eye.x-ox-x,dz=eye.z-oz-z;
      animal.visible=parent.visible&&dx*dx+dz*dz+eye.y**2<18**2;
      if(!animal.visible)return;
      const t=time+i*1.7;
      const blink=head.children[0].morphTargetInfluences;
      blink[0]=nap?1:Math.max(0,1-Math.abs(t%4.7-2.1)*12);
      if(nap){
        body.position.y=.12+.006*sin(t*2.3);
        head.rotation.set(.88,-.48,-.23);
        tail.rotation.x=-1;
        return;
      }
      const sniff=cat?0:kit.T.MathUtils.smoothstep(sin(t*1.4),-.5,.85);
      if(pose==='walk'){
        const phase=t*.65;
        const v=z+1.03*sin(phase);
        animal.position.set(x,streetY(x,v),v);
        animal.rotation.y=PI*kit.T.MathUtils.smoothstep(-cos(phase),-.24,.24);
        front.rotation.x=.42*sin(11*sin(phase))*Math.abs(cos(phase));
        hind.rotation.x=-front.rotation.x;
      }
      body.position.y=(sit?.20:.25)+.004*sin(t*3)-.048*sniff;
      body.rotation.x=sit?-.5:.37*sniff;
      if(!cat){
        front.rotation.x=-1.36*sniff;
        hind.rotation.x=-body.rotation.x;
      }
      head.rotation.set(sit?.34+.12*sin(t):.73*sniff,.4*sin(t*1.1),.09*sin(t*2));
      tail.rotation.set(sit?-.75:0,0,cat?.34*sin(t*2):.6*sin(t*9));
    };
  });
  return (eye,t)=>{for(const update of pets)update(eye,t)};
}

function kiosk(kit,p){
  const {box,cyl,ball}=kit;
  box(jade,0,.431,.516,2.426,.865,.61,p);
  box(bamboo,0,.88,.516,2.51,.071,.713,p);
  for(let i=0;i<9;i++){
    const x=(i-4)*.261;
    box(colors[i%7],x,1.401,.236,.227,.331,.124,p);
    if(i<5){
      cyl(i%2?0xd44827:gold,x,1.046,.626,.108,.247,.108,p);
      cyl(chalk,x,1.176,.626,.11,.028,.11,p);
      box(chalk,x,1.05,.733,.135,.074,.014,p);
    }else{
      cyl(0xff851d,x,1.034,.661,.072,.223,.074,p);
      cyl(chalk,x,1.186,.661,.039,.116,.039,p);
      cyl(red,x,1.243,.661,.045,.022,.045,p);
    }
  }
  box(jade,0,.546,.833,1.69,.062,.026,p);
  for(const s of [-1,1]){
    box(bamboo,s*.888,.158,1.058,.541,.32,.457,p);
    for(let j=0;j<6;j++)ball(j%2?gold:0x89ad48,s*.888+.14*(j%3-1),.339,1.058+.067*(j<3?-1:1),.08,.079,.08,p);
  }
}

function supper(kit,p,hot,noodles=false){
  const {box,cyl,ball,rod,group}=kit;
  neighbour(kit,p,noodles?.26:-.28,.39,0,noodles?jade:hot?pink:chalk);
  box(steel,0,.448,1,2.585,.894,.568,p);
  box(roof,0,.924,1,2.641,.062,.623,p);
  box(hot?brick:blue,0,.739,1.294,2.56,.136,.02,p);
  box(chalk,0,.627,1.294,2.56,.036,.02,p);
  const pan=group(noodles?.26:-.277,.974,1,p);
  if(hot){
    cyl(dark,0,.075,0,.304,.154,.304,pan);
    for(const s of [-1,1])box(dark,s*.341,.138,0,.124,.034,.054,pan);
    if(noodles){
      for(let j=0;j<14;j++){
        const a=j*2.4;
        const loop=kit.part('ring',j%2?0xffce82:0xe8a758,.098*cos(a),.174+j*.004,.098*sin(a),.117,.079,.72,pan);
        loop.rotation.set(PI/2,0,a);
        box(j%2?jade:red,.163*sin(a),.226,.138*cos(a),.053,.022,.029,pan).rotation.y=a;
      }
      box(dark,-.75,.977,1,.878,.055,.464,p);
      for(let i=0;i<8;i++)box('!#ff5a17',-1.09+.097*i,1.008,1,.052,.022,.358,p);
    }else for(let j=0;j<28;j++){
      const a=j*2.4,r=.045*Math.sqrt(j);
      const color=[0xb56535,0xe8ba77,red,jade];
      kit.rock(color[j%4],r*sin(a),.174,r*cos(a),.052,.047,.064,pan).rotation.y=a;
    }
    steam(kit,pan,0,.178);
    rod(steel,[.099,.134,-.26],[.161,.067,.135],.026,pan);
    for(let j=0;j<7;j++){
      const x=-1.124+j*(noodles?.12:.083);
      rod(bamboo,[x,1.032,.744],[x,1.032,1.285],.011,p);
      for(let t=0;t<3;t++)box(t%2?0xc26335:0x813a1a,x,1.042,.82+t*.091,.069,.066,.08,p);
    }
  }else{
    // Shaved ice on a shallow steel platter with two spoons.
    cyl(0xc6d5de,0,.024,0,.313,.062,.313,pan);
    ball(0xf4fbff,0,.068,0,.234,.162,.22,pan);
    kit.rock(0xfff3cf,0,.188,0,.156,.127,.145,pan);
    for(let j=0;j<40;j++){
      const a=j*2.4,r=.04*Math.sqrt(j);
      const c=j<14?[0x602844,0xfff7ce]:[0x993737,0x86933d];
      kit.rock(c[j%2],r*sin(a),.08+.22*Math.max(0,1-r*r/.048),r*cos(a),.028,.023,.032,pan);
    }
    for(const s of [-1,1]){
      ball(steel,s*.179,.131,.091,.049,.018,.066,pan);
      rod(steel,[s*.179,.132,.091],[s*.308,.246,.228],.014,pan);
    }
    const machine=group(.848,.956,1,p),green=0x209269;
    box(green,0,.048,0,.479,.094,.438,machine);
    box(green,0,.42,-.159,.229,.71,.126,machine);
    cyl(green,0,.317,0,.202,.087,.202,machine);
    cyl(0xc7ecff,0,.441,0,.138,.186,.138,machine);
    cyl(steel,0,.545,0,.151,.032,.151,machine);
    cyl(steel,0,.633,0,.036,.162,.036,machine);
    box(green,0,.748,0,.397,.121,.431,machine);
    rod(steel,[.18,.746,0],[.332,.63,0],.022,machine);
    ball(red,.332,.63,0,.044,.044,.044,machine);
    for(let j=0;j<3;j++){
      const x=-1.104+j*.179;
      cyl(j%2?gold:chalk,x,1.057,1,.08,.204,.08,p);
      rod(pink,[x,1.091,1],[x+.042,1.288,1.002],.013,p);
    }
  }
  for(let j=0;j<5;j++)cyl(chalk,noodles?-.15:.382,.995+j*.058,.953,.156,.091,.156,p);
  if(hot)for(const x of [.729,.988]){
    cyl(x>.8?red:gold,x,1.074,1,.093,.23,.093,p);
    cyl(chalk,x,1.202,1,.063,.055,.063,p);
  }
}

function backLanes(kit,at,solid,back){
  const {box,rod,cyl,ball}=kit;
  // Recessed doors and surface wiring on the otherwise blind end walls.
  for(const [i,[x,z,s,d,n]] of [
    [-9.545,21.35,1,3.22,3],[-7.29,21.22,-1,2.98,4],
    [2.21,21.21,1,2.85,3],[4.51,20.91,-1,2.12,2],
    [-9.505,27.51,1,2.92,2],[-7.135,27.28,-1,2.72,3],[-3.705,27.28,1,2.72,3]
  ].entries()){
    const f=at(x,z,s*PI/2,back);
    upper(kit,f,d,n,2+i);
    box(i%2?jade:rust,-.28,1,.021,.926,2,.06,f);
    for(let j=0;j<3;j++)box(i%2?0xf3b457:0x40525b,-.55+.27*j,1.49,.061,.219,.74,.024,f);
    box(steel,.062,.884,.088,.047,.188,.053,f);
    box(i%2?blue:jade,-.28,2.17,.279,1.34,.061,.65,f).rotation.x=.187;
    for(let j=0;j<=i%3;j++){
      const u=.39+j*.229;
      box(steel,u,1.54,.053,.206,.33,.119,f);
      box(dark,u,1.593,.118,.136,.083,.02,f);
      rod(dark,[u,1.7,.072],[u,2.508,.072],.016,f);
    }
    for(let j=0;j<3;j++)box(dark,0,2.45+.048*j,.079,d,.022,.026,f);
    if(i%2===0)kit.ball('!#ffcd79',-.28,2.057,.218,.067,.099,.067,f);
    if(i===6||i===1)led(kit,kit.group(.64,1.081,.165,f),[[i===6?'冰啤酒':'配钥匙','#ffcc56']],.712,.297,'#ff3930');
  }
  for(const [x,z,stack] of [[-13.29,27.6,2],[-6.51,25.62,3],[-3.32,28.16,2],[6.38,22.27,1]]){
    const p=at(x,z,.17*sin(x),back);
    for(let j=0;j<stack;j++){
      const color=[blue,red,jade][j],y=.135+j*.255;
      box(color,0,y,0,.524,.243,.368,p);
      box(color,0,y+.106,0,.547,.048,.39,p);
      for(const s of [-1,1])box(roof,0,y+.046,s*.187,.186,.046,.016,p);
    }
    for(let j=0;j<8;j++){
      const u=(j%4-1.5)*.12,v=j<4?-.09:.09,y=stack*.255;
      if(stack===2){
        cyl(jade,u,y+.076,v,.049,.159,.049,p);
        cyl(jade,u,y+.182,v,.022,.087,.022,p);
        cyl(gold,u,y+.225,v,.028,.021,.028,p);
      }else ball(j%2?0x689542:0xa7c650,u,y+.029,v,.065,.084,.08,p);
    }
    solid(x,z,.55,.4);
  }
  bike(kit,at(-11.38,23.24,PI,back),true);
  solid(-11.38,23.24,1.75,.45);
}

function southCart(kit,p){
  const {box,rod,group}=kit;
  p.name='南巷烧烤炒粉';
  supper(kit,p,true,true);
  for(const s of [-1,1]){
    rod(steel,[s*1.22,.83,.81],[s*1.22,2.36,.81],.029,p);
    kit.part('ring',dark,s*.95,.138,1.295,.139,.139,.91,p);
  }
  box(red,0,2.38,.7,2.81,.083,1.45,p).rotation.x=.085;
  box('!#ffedb2',0,2.263,1.164,2.31,.065,.067,p);
  box(roof,0,2.61,1.283,2.34,.554,.127,p);
  led(kit,group(0,2.61,1.36,p),[['烧烤  炒粉','#ffdd61']],2.29,.507,'#ff4028');
}

function table(kit,p){
  const {cyl,box,rod,ball}=kit;
  cyl(0xc68b54,0,.758,0,.518,.075,.518,p);
  cyl(steel,0,.361,0,.064,.713,.064,p);
  for(const s of [-1,1]){
    stool(kit,p,s*.829,0);
    neighbour(kit,p,s*.829,0,-s*PI/2,s>0?blue:0x489c87,true);
    cyl(chalk,s*.29,.847,0,.119,.115,.119,p);
    cyl(0xca5622,s*.29,.907,0,.102,.012,.102,p);
    for(let i=0;i<2;i++)rod(dark,[s*.296,.88,.03*i],[s*.481,1.016,.07*i],.011,p);
    cyl(jade,s*.083,.934,-.278,.053,.27,.053,p);
  }
  ball(red,0,.833,.152,.17,.059,.142,p);
  box(chalk,0,.837,-.084,.16,.083,.109,p);
}

export function bike({box,rod,part,cyl},p,motor,empty=false){
  p.userData.keepSilhouette=true;
  const c=empty?0x3584a9:motor?0x882927:0x74ad39;
  for(const s of [-1,1]){
    part('ring',dark,s*.561,.32,0,.298,.298,motor?1.58:.736,p);
    part('ring',steel,s*.561,.32,0,.269,.269,.331,p);
    for(let j=0;j<6;j++)box(steel,s*.561,.32,0,.014,.535,.013,p).rotation.z=j*PI/6;
    rod(c,[s*.561,.32,0],[0,.335,0],.037,p);
  }
  rod(c,[-.56,.32,0],[-.161,.798,0],.036,p);
  rod(c,[0,.335,0],[-.161,.798,0],.035,p);
  rod(c,[0,.335,0],[.459,.848,0],.038,p);
  rod(c,[-.145,.729,0],[.453,.827,0],.038,p);
  rod(steel,[.56,.32,0],[.404,1.088,0],.035,p);
  rod(dark,[.397,1.062,-.279],[.397,1.062,.279],.034,p);
  box(dark,-.205,.862,0,motor?.729:.269,.094,.172,p);
  if(motor){
    box(c,-.267,.651,0,.947,.292,.326,p);
    box(c,.448,.823,0,.158,.44,.391,p);
    cyl(chalk,.55,.922,0,.101,.062,.103,p).rotation.z=PI/2;
    box(dark,-.603,1,0,.32,.213,.292,p);
  }else{
    box(roof,.696,.839,0,.351,.242,.383,p);
    if(!empty)box(red,.692,1.032,0,.232,.266,.244,p);
  }
}

function passers(kit,p,market=false){
  const {group,rod,box,ball,cyl,part}=kit;
  // Follow the bends instead of cutting through the stall fronts.
  const route=market?[[-12,16.8],[-6,16.72],[1,16.9],[10.7,16.8]]:[[-11.5,7.4],[-1.2,7.4],[.5,7.6],[4.3,8.44],[8.5,8.09],[12.3,7.22]];
  const lengths=[0];
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i],a=route[i-1];
    lengths.push(lengths[i-1]+Math.hypot(x-a[0],z-a[1]));
  }
  const length=lengths.at(-1);
  for(let i=0;i<4;i++){
    const walker=group(0,0,0,p);
    const person=neighbour(kit,walker,0,0,0,[chalk,blue,0x739f6a,0xc97647][i],false,false,true);
    const legs=[];
    for(const s of [-1,1]){
      const hip=group(s*.11,.859,0,person);
      rod(roof,[0,0,0],[0,-.746,0],.089,hip);
      box(dark,0,-.791,.05,.17,.119,.251,hip);
      legs.push(hip);
    }
    if(i%2){
      box(i===1?red:dark,0,1.061,-.217,.374,.496,.22,person);
      box(chalk,0,1.145,-.331,.276,.04,.022,person);
      for(const s of [-1,1])box(roof,s*.153,1.1,.166,.043,.442,.032,person);
    }else if(i===0){
      cyl(chalk,0,1.082,.387,.171,.141,.171,person);
      cyl(bamboo,0,1.158,.387,.151,.02,.151,person);
      part('ring',blue,0,1.149,.387,.169,.169,.133,person).rotation.x=PI/2;
      rod(bamboo,[0,1.14,.38],[.262,1.409,.388],.01,person);
    }else{
      part('ring',bamboo,.208,.943,.356,.166,.163,.224,person);
      cyl(bamboo,.208,.731,.356,.185,.223,.185,person);
      for(let k=0;k<4;k++)ball(k%2?jade:gold,.12+.053*k,.873,.355,.063,.098,.097,person);
    }
    kit.animate.push(t=>{
      const u=(t*(.79+.06*i)+[5,18,28,40][i])%(2*length);
      const s=u<length?1:-1,d=s===1?u:2*length-u;
      let k=1;
      while(k<lengths.length-1&&lengths[k]<d)k++;
      const [x,z]=route[k-1],[b,c]=route[k],f=(d-lengths[k-1])/(lengths[k]-lengths[k-1]);
      const px=x+(b-x)*f,pz=z+(c-z)*f+.39*s;
      walker.position.set(px,streetY(px,pz),pz);
      walker.rotation.y=Math.atan2(s*(b-x),s*(c-z));
      const swing=.351*sin(d*7.12);
      person.position.y=.032*Math.abs(swing/.351);
      legs[0].rotation.x=swing;legs[1].rotation.x=-swing;
    });
  }
}

function shopLights(root){
  const power={value:0};
  const stone=root.getObjectByName("六渡桥石板路");
  let local;
  root.traverse(mesh=>{
    if(mesh===stone||!mesh.material?.isMeshStandardMaterial)return;
    local??=mesh.material.clone();
    mesh.material=local;
  });
  local.onBeforeCompile=shader=>{
    shader.uniforms.alleyPower=power;
    shader.uniforms.alleyOrigin={value:root.position};
    shader.vertexShader='varying vec3 alleyP; uniform vec3 alleyOrigin;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`
      vec4 alleyLocal=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        alleyLocal=instanceMatrix*alleyLocal;
      #endif
      alleyP=(modelMatrix*alleyLocal).xyz-alleyOrigin;
      #include <project_vertex>`);
    shader.fragmentShader='varying vec3 alleyP; uniform float alleyPower;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
      vec3 buffet=alleyP-vec3(5.,.46,6.83);
      vec3 snack=alleyP-vec3(-1.13,.72,4.54);
      vec3 bed=alleyP-vec3(-5.75,.42,8.47);
      vec3 table=alleyP-vec3(8.18,.41,9.57);
      vec3 ice=alleyP-vec3(8.26,.44,6.36);
      vec2 strip=vec2(abs(alleyP.z-16.8)-1.52,alleyP.y-.47);
      float market=(1.-smoothstep(10.,13.,abs(alleyP.x)))*smoothstep(.2,.65,alleyPower);
      outgoingLight+=diffuseColor.rgb*mix(vec3(1.,.77,.48),vec3(.65,.85,1.),.5+.5*sin(1.44*alleyP.x))*market*2.3/(1.+dot(strip,strip));
      vec3 cart=alleyP-vec3(-1.79,.42,26.12);
      float pool=2.74/(1.+dot(cart,cart))+2.3/(.92+dot(buffet,buffet))+1.8/(.94+dot(snack,snack))
        +1.56/(1.+dot(bed,bed))+1.96/(1.+dot(table,table));
      outgoingLight+=diffuseColor.rgb*alleyPower*(vec3(1.,.51,.19)*pool+vec3(.36,.64,1.)*1.4/(.91+dot(ice,ice)));
      #include <opaque_fragment>`);
  };
  stone.material.onBeforeCompile=local.onBeforeCompile;
  return power;
}

function overhead(kit,p){
  const {group,rod,box}=kit;
  const poles=[[-1.81,3.228],[-1.503,9.023],[2.966,6.042],[6.421,9.83],[12.447,4.541],[-9.55,6.14],[-4.94,9.07]];
  for(const [x,z] of poles){
    const y=streetY(x,z);
    rod(steel,[x,y-.13,z],[x,y+5.54,z],.073,p);
    box(roof,x,y+5.18,z,.819,.063,.093,p);
    for(const s of [-1,1])box(chalk,x+s*.299,y+5.26,z,.099,.143,.089,p);
    box(steel,x,y+1.791,z,.25,.439,.279,p);
  }
  // Rear runs anchor directly to brickwork on either side of the lanes.
  poles.push([-10.81,22.7],[-10.15,26.12],[-5.89,25.99],[-4.94,22.59],[1.83,22.55],[5.07,20.37],[-9.61,20.44],[-7.19,21.96]);
  function run(a,b,h,sag,offset,dia,color){
    const [x,z]=poles[a],[u,v]=poles[b];
    const peg=t=>[x+(u-x)*t+offset,h+streetY(x,z)*(1-t)+streetY(u,v)*t-sag*4*t*(1-t),z+(v-z)*t];
    for(let j=0;j<8;j++)rod(color,peg(j/8),peg((j+1)/8),dia,p);
    return peg;
  }
  for(const [a,b] of [[0,1],[0,2],[1,2],[1,6],[2,4],[3,4],[5,6],[0,5],[1,3],[7,8],[8,9],[9,10],[7,10],[11,12],[13,14]]){
    for(let j=-1;j<=1;j++)run(a,b,5.29,.45+.156*j+.16*sin(a*b),j*.293,.015,dark);
    run(a,b,4.39,.93+.23*sin(b),0,.022,dark);
  }
  // Bare bulbs share a sagging lead over the supper stalls.
  const string=run(2,3,4.156,.462,0,.016,dark);
  for(let j=1;j<10;j++){
    const [x,y,z]=string(j/10);
    rod(roof,[x,y,z],[x,y-.101,z],.026,p);
    kit.ball(j%2?'!#ffca5a':'!#fff4be',x,y-.15,z,.059,.081,.059,p);
  }
  for(const [a,b] of [[0,2],[5,6],[3,4],[7,8],[9,10],[11,12],[13,14]]){
    const peg=run(a,b,a>=7?3.88:4.21,.244,0,.014,bamboo);
    const count=a>=7?3:5;
    for(let j=1;j<=count;j++){
      const [x,y,z]=peg(j/(count+1));
      const shirt=group(x,y,z,p);
      shirt.rotation.y=-Math.atan2(poles[b][1]-poles[a][1],poles[b][0]-poles[a][0]);
      const c=colors[(a+j)%7];
      if(j%3===0){
        for(const s of [-1,1])box(blue,s*.115,-.422,0,.19,.82,.049,shirt).rotation.z=s*.07;
      }else{
        box(c,0,-.325,0,.452,.639,.041,shirt);
        for(const s of [-1,1])box(c,s*.27,-.149,0,.162,.299,.043,shirt).rotation.z=s*.517;
        if(j%2)for(let i=0;i<4;i++)box(chalk,0,-.118-.139*i,0,.456,.04,.048,shirt);
      }
      for(const s of [-1,1])box(bamboo,s*.141,.008,0,.039,.116,.059,shirt);
      kit.animate.push(t=>shirt.rotation.x=.072*sin(t*1.78+j*.735+a));
    }
  }
}

function corner(kit,p){
  const {box,cyl,rod,part}=kit;
  const cream=0xd4b184;
  cyl(brick,0,3.372,0,1.496,7.15,1.496,p);
  for(const y of [.33,2.22,4.49,6.79]){
    cyl(cream,0,y,0,1.581,.133,1.581,p);
    cyl('!#ffd289',0,y+.075,0,1.588,.028,1.588,p);
  }
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    const bay=kit.group(0,0,0,p);
    bay.rotation.y=a;
    box(cream,.393,3.557,1.45,.091,6.38,.097,bay);
    for(let j=0;j<3;j++){
      const y=1.265+j*2.216;
      box(dark,0,y,1.493,.508,1.362,.071,bay);
      box(i%3?'!#f5b44f':roof,0,y,1.54,.401,1.196,.034,bay);
      box(dark,0,y,1.569,.037,1.223,.041,bay);
      box(dark,0,y+.282,1.57,.484,.047,.031,bay);
      if(j){
        box(cream,0,y-.69,1.579,.76,.082,.359,bay);
        for(let k=-2;k<=2;k++)box(dark,k*.133,y-.45,1.739,.027,.425,.028,bay);
        box(dark,0,y-.234,1.739,.688,.046,.044,bay);
      }
    }
  }
  cyl(cream,0,6.967,0,1.719,.182,1.719,p);
  kit.ball(0x375d5b,0,7.012,0,1.455,1.189,1.455,p);
  for(let i=0;i<8;i++)part('ring',bamboo,0,7.013,0,1.45,1.19,.15,p).rotation.y=i*PI/8;
  rod(roof,[0,8,0],[0,8.786,0],.05,p);
  kit.ball('!#ffcd66',0,8.536,0,.121,.157,.121,p);
}

function stop(kit,p){
  const {box,rod,cyl,group}=kit;
  const frame=group(10.64,streetY(10.64,1.4),1.4,p);
  for(const s of [-1,1])box(jade,s*1.405,1.185,0,.093,2.451,.092,frame);
  box(jade,0,2.352,.306,3.634,.161,1.328,frame);
  box('!#ffe6ad',0,2.248,.514,3.032,.057,.077,frame);
  box(chalk,0,1.36,.015,2.856,1.461,.096,frame);
  for(const s of [-1,1]){
    const panel=group(0,0,0,frame);panel.rotation.y=s>0?0:PI;
    label(kit,panel,'六 渡 桥',0,1.784,.078,2.685,'#1d604b','#fff8cc',97);
    label(kit,panel,'1 路 电 车   ·   阅 马 场 方 向',0,1.243,.078,2.649,'#fff3d5','#215957',76);
    for(let j=0;j<8;j++)box(0xb64930,-1.121+j*.318,.939,.073,.073,.093,.021,panel);
    box(blue,0,.939,.068,2.316,.021,.014,panel);
  }
  for(const s of [-1,1])box(jade,s*.892,.226,.281,.072,.45,.332,frame);
  box(bamboo,0,.471,.286,2.32,.108,.419,frame);
  neighbour(kit,frame,.539,.344,0,0x4778ab,true);
  const umbrella=group(-.38,0,.422,frame);
  umbrella.rotation.z=.28;
  rod(dark,[0,.05,0],[0,1.03,0],.027,umbrella);
  kit.cone(blue,0,.461,0,.109,.746,.111,umbrella).rotation.x=PI;
  cyl(chalk,0,.664,0,.097,.043,.097,umbrella);
}

// The counters stay put during the day so opening time never traps a walker.
function bazaar(kit,at,solid,detail){
  const {group,box,rod,ball}=kit;
  const night=group(0,0,0,detail);
  night.name='六渡桥夜市';
  night.visible=false;
  const roofs=[red,blue,0xffb720,0xece7d1,0x253e83,0xe44135,0x527993];
  const specials={
    2:['时尚眼镜','太阳镜','#79ffff','#2566fc'],
    3:['帽子专卖','十元一顶','#ffed83','#ff4732'],
    6:['手机维修','专业贴膜','#eefcff','#578eff'],
    7:['旧书摊','漫画杂志','#a7ff97','#21bd91']
  };
  const positions=[-10.55,-6.02,-3.78,-1.54,.7,5.76,7.99,10.22];
  for(const s of [1,-1])for(const [i,x] of positions.entries()){
    const z=16.8-s*(2.04+.08*sin(i*4+s)),yaw=s===1?0:PI;
    const base=at(x,z,yaw,detail),g=at(x,z,yaw,night);
    const k=i+(s===1?0:3),fabric=roofs[k%7],h=2.14+.112*cos(k*4);
    solid(x,z,1.86,1.23);
    box(steel,0,.391,.27,1.83,.775,.636,base);
    box(chalk,0,.796,.27,1.9,.052,.69,base);
    box(fabric,0,.46,.602,1.82,.683,.021,base);
    for(const a of [-1,1]){
      for(const b of [-1,1])box(steel,a*.911,h/2,b*.574,.035,h,.035,base);
      box(fabric,a*.511,h+.206,0,1.11,.044,1.57,g).rotation.z=-a*.389;
      box(fabric,0,h-.059,a*.769,2.068,.137,.046,g);
      box(dark,0,h-.131,a*.548,1.86,.082,.078,g);
      box(k%3?'!#e6faff':'!#ffdf91',0,h-.144,a*.586,1.77,.061,.063,g);
    }
    box(fabric,0,h,-.568,1.87,.103,.122,base);
    if(k%4===0){
      box(steel,0,1.87,.21,1.82,.031,.031,g);
      // Give each sleeve its own space, including its rotated corners.
      for(let j=0;j<4;j++){
        const u=.442*(j-1.5),c=colors[(j+k)%7];
        rod(steel,[u,1.88,.21],[u,1.72,.21],.014,g);
        box(c,u,1.4,.21,.274,.644,.094,g);
        box(chalk,u,1.711,.21,.114,.053,.127,g);
        for(const a of [-1,1])box(c,u+.145*a,1.531,.21,.074,.269,.119,g).rotation.z=a*.21;
        box(c,u,.874,.39,.327,.089,.288,g);
      }
    }else if(k%4===1){
      for(let j=0;j<3;j++){
        const y=.853+.343*j;
        box(roof,0,y,.231,1.72,.033,.392,g);
        for(let b=0;b<5;b++){
          const u=(b-2)*.331;
          box(chalk,u,y+.046,.227,.247,.05,.144,g);
          box(colors[(j+b+k)%7],u-.045,y+.109,.227,.158,.094,.142,g).rotation.z=-.17;
        }
      }
      for(const a of [-1,1])box(steel,a*.834,1.178,.138,.032,.72,.037,g);
    }else{
      const special=k%4===2&&specials[i];
      neighbour(kit,g,.31,-.246,-.31,colors[k%7]);
      if(special)g.name=special[0];
      if(special&&i===2){
        for(let row=0;row<3;row++){
          const y=.88+row*.212,z=.49-row*.162;
          box(roof,0,y,z,1.67,.216,.061,g);
          for(let j=-2;j<=2;j++){
            const u=j*.324;
            box(gold,u,y+.042,z+.038,.26,.016,.015,g);
            for(const a of [-1,1])ball([dark,0x643c38,0x254164][row],u+a*.071,y,z+.05,.064,.058,.017,g);
          }
        }
      }else if(special&&i===3){
        for(let j=0;j<10;j++){
          const u=(j%5-2)*.348,z=j<5?.44:.128,c=colors[j%7];
          ball(c,u,.837,z,.148,.137,.142,g);
          ball(c,u,.844,z+.111,.14,.018,.112,g);
          box(chalk,u,.911,z+.12,.076,.044,.015,g);
        }
      }else if(special&&i===7){
        for(let j=-2;j<=2;j++)for(let b=0;b<4+j%3;b++){
          const u=j*.331,y=.847+b*.058;
          box(chalk,u,y,.27,.302,.052,.417,g);
          box(colors[(j+b+2)%7],u,y+.027,.27,.31,.009,.424,g);
          box(roof,u-.156,y,.27,.011,.058,.423,g);
        }
      }else for(let j=0;j<9;j++){
        const u=(j-4)*.191;
        box(dark,u,.852,.372,.169,.059,.298,g);
        if(special){
          box(colors[(j+k)%7],u,.889,.372,.142,.019,.267,g);
          box(dark,u-.041,.905,.464,.035,.014,.038,g);
        }else{
          for(let b=0;b<3;b++)ball(b===1?gold:pink,u,.903,.278+.089*b,.046,.026,.038,g);
        }
      }
      if(special){
        const [title,subtitle,ink,rim]=special;
        rod(steel,[-.91,h,.574],[-.91,2.73,.574],.027,g);
        rod(steel,[-.91,2.73,.574],[-.91,2.73,1.23],.022,g);
        const board=group(-.91,2.56,1.23,g);
        board.rotation.y=PI/2;
        box(roof,0,0,0,1.1,.68,.114,board);
        led(kit,board,[[title,ink],[subtitle,ink]],1.05,.64,rim,.069);
      }
    }
    if(i%2===(s===1?1:0))neighbour(kit,g,-.28,1.054,PI+.23*sin(i),colors[(k+1)%7]);
  }
  passers(kit,night,true);
  for(const x of [-10.65,-5.82,.52,6.82]){
    for(let j=0;j<3;j++){
      const a=x+j*.092,y=(x>0?3.81:5.62)+.31*j+.42*sin(x);
      rod(dark,[a,y,11.9],[a+.53,y-.83,16.74],.014,detail);
      rod(dark,[a+.53,y-.83,16.74],[a+(x>6?-.55:.94),y+.14,20.25],.014,detail);
    }
  }
  return night;
}

export function liuduqiao(kit,walls){
  const {box,group,rod,cyl,rock}=kit;
  const root=group(ox,0,oz);
  root.name='六渡桥与小巷';
  const detail=group(0,0,0,root),motion=[];
  const local={...kit,animate:motion,ledTime:{value:0},ledCount:0};
  const solid=(x,z,w,d,h=2)=>walls.push([ox+x,oz+z,w/2,d/2,streetY(x,z)+h]);
  function at(x,z,yaw=0,parent=detail){
    const g=group(x,streetY(x,z),z,parent);
    g.rotation.y=yaw;
    return g;
  }
  paving(kit,root);
  arch(kit,root);
  for(const x of [-1.61,2.69])solid(x,2.65,.53,.76,4);
  const plaster=0xb7ab98,aged=0xa49989;
  const lots=[
    [-10.09,4.21,1.41,2.99,2,brick,'佐尔美时装'],
    [-7.53,4.19,3.59,3.15,3,plaster,'理 发'],
    [-3.87,4.093,3.639,2.989,2,brick,'副 食 店'],
    [-10.138,11.279,2.467,3.416,3,aged,''],
    [-6.939,11.389,3.825,3.829,1,brick,'干烧小黄鱼'],
    [-3.265,11.349,3.409,3.959,2,plaster,'针线百货'],
    [.112,11.632,3.289,3.108,1,brick,'家常小炒'],
    [5.093,3.622,3.484,4.471,2,brick,'香辣花甲'],
    [8.197,4.179,2.645,2.328,3,aged,'阿里山蜜豆冰'],
    [7.581,11.306,2.773,1.656,1,brick,'串 串'],
    [-11.32,21.35,3.55,3.22,3,brick,'改衣锁边'],
    [-5.68,21.22,3.22,2.98,4,plaster,'百货批发'],
    [-2.44,21.2,3.13,2.89,2,brick,''],
    [.72,21.21,2.98,2.85,3,aged,'皮鞋护理'],
    [5.83,20.91,2.64,2.12,2,brick,'寄 卖'],
    [-11.21,27.51,3.41,2.92,2,plaster,'干 洗'],
    [-5.42,27.28,3.43,2.72,3,brick,'便利店'],
    [10.18,11.75,2.32,2.61,3,aged,'']
  ];
  for(const [i,[x,z,w,d,n,c,title]] of lots.entries()){
    const h=2.57+n*2.13,y=streetY(x,z);
    const fish=title==='干烧小黄鱼';
    if(fish){
      box(c,x,y+(h+2.57)/2,z,w,h-2.57,d,root);
      const front=z-d/2;
      fishShop(local,at(x,front,PI,root),(u,v,width,depth)=>solid(x-u,front-v,width,depth),w,d);
    }else box(c,x,y+h/2-.23,z,w,h+.46,d,root);
    box(roof,x,y+h,z,w+.16,.157,d+.16,root);
    if(!fish)solid(x,z,w,d,h);
    const south=z<7;
    for(const s of [-1,1]){
      const f=at(x,z+s*d/2,s>0?0:PI,root);
      f.userData.staticFrontage=true;
      upper(kit,f,w,n,i+(s===1?0:1));
      const rear=i===10?'卤 菜':i===12?'杂 货':i===14?'缝 补':'';
      frontage(local,f,w,i,south===(s===1)?title:rear,s<0&&z>19&&z<23);
    }
    if(i===2||i===7||i===5||i===6||i===0||i===9){
      const s=i===7||i===0?-1:1;
      const end=at(x+s*w/2,z,s*PI/2,root);
      end.userData.staticFrontage=true;
      upper(kit,end,d,n,i+2);
      frontage(local,end,d,i+1,i===2?'小 卖 部':i===7?'生煎包':'');
    }
  }
  corner(kit,at(10.824,4.701,0,root));
  solid(10.824,4.701,3.02,3.02,8.7);
  stop(kit,root);
  solid(10.64,1.607,3.11,.72,2.4);
  overhead(local,detail);
  passers(local,detail);
  neighbour(kit,at(-.548,5.266),0,0,-PI/2,0x9290bb);
  neighbour(kit,at(2.633,4.1),0,0,PI/2,0xdb9463);
  neighbour(kit,at(-9.067,8.755),0,0,2.073,0x6685a7);
  for(const [x,z] of [[1.02,9.429],[1.749,9.668],[2.327,9.764]])stool(kit,at(x,z),0,0);
  // Project beyond the awning with the lower edge clear of passing heads.
  for(const [x,z,s,lines,rim] of [
    [3.72,5.858,1,[['香辣花甲','#ff6345'],['现炒现卖','#ffdf45']],'#ff375b'],
    [8.964,5.343,1,[['阿里山','#67eaff'],['蜜豆冰','#ffdc38']],'#6864ff'],
    [-2.57,5.588,1,[['冰棒汽水','#77ffff']],'#527aff'],
    [6.89,10.478,-1,[['烧烤','#ff6331'],['烤筋子','#ffc537']],'#ff3930']
  ]){
    const board=at(x,z+s*1.32,PI/2);
    const h=lines.length*.429;
    box(roof,0,3.187,0,1.393,h+.05,.124,board);
    led(local,group(0,3.187,0,board),lines,1.36,h,rim,.077);
    for(const y of [3.187-h*.33,3.187+h*.33])rod(dark,[s*.68,y,0],[s*1.32,y,0],.031,board);
  }
  kiosk(kit,at(-2.05,4.45,PI/2));
  solid(-1.528,4.45,1.007,2.464,1.53);
  bambooBed(local,at(-5.95,8.929,PI));
  solid(-6.13,8.929,2.87,.921,.53);
  supper(local,at(5.038,5.854),true);
  solid(5.038,6.544,2.585,1.34,1.451);
  supper(local,at(8.144,5.344),false);
  solid(8.144,5.947,2.591,1.254,1.57);
  table(kit,at(7.94,9.869));
  solid(7.94,9.869,2.186,1.019,.89);
  bike(kit,at(-3.733,6.048),false);
  solid(-3.733,6.048,1.75,.443,1.14);
  bike(kit,at(-8.037,6.098,PI),true);
  solid(-8.037,6.098,1.747,.44,1.21);
  for(const [x,z] of [[-2.892,9.049],[-9.531,9.083],[2.932,4.71],[-11.386,6.053]]){
    const g=at(x,z);
    cyl(rust,0,.219,0,.195,.382,.195,g);
    cyl(bamboo,0,.411,0,.23,.066,.23,g);
    for(let j=0;j<7;j++){
      const a=j*2.4;
      rock(jade,.153*sin(a),.575,.157*cos(a),.081,.26,.114,g).rotation.z=.49*cos(a);
      if(j%2)rock(pink,.145*sin(a),.807,.134*cos(a),.078,.081,.079,g);
    }
    solid(x,z,.346,.346,.88);
  }
  for(const [x,z] of [[-.437,5.808],[-7.513,7.161],[3.706,8.385]]){
    const g=at(x,z);
    g.rotation.x=.04;
    cyl(roof,0,0,0,.324,.024,.324,g);
    for(let i=-2;i<=2;i++)box(steel,0,.017,i*.088,.404,.012,.017,g);
  }
  const back=group(0,0,0,root),evening=[];
  const night=bazaar({...local,animate:evening},at,solid,back);
  backLanes(local,at,solid,back);
  southCart(local,at(-1.94,25.12,0,back));
  solid(-1.94,25.85,2.65,1.27);
  table(kit,at(.78,25.57,0,back));
  solid(.78,25.57,2.21,1.05);
  bike(kit,at(-4.87,25.4,PI,back),true);
  solid(-4.87,25.4,1.75,.44,1.6);
  neighbour(kit,at(-9.77,23.37,0,back),0,0,1.09,blue);
  const pets=alleyPets(kit,at,detail,back);
  let power;
  return {
    lights(){power=shopLights(root)},
    light(sun){power.value=.87-.71*sun;night.visible=sun<.94},
    detail(eye,t,reduced=false){
      detail.visible=eye.distanceToSquared(root.position)<36*36;
      if(detail.visible)for(const fn of motion)fn(t);
      back.visible=(eye.x-ox)**2+(eye.z-oz-17)**2+eye.y**2<33**2;
      if(back.visible&&night.visible)for(const fn of evening)fn(t);
      pets(eye,reduced?0:t);
      local.ledTime.value=reduced?0:t;
    }
  };
}
