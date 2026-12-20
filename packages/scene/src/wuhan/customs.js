import {label,signFont} from './shop-sign.js';
import {neighbour} from './liuduqiao.js';
import {docks,surface} from './streets.js';

const stone=0xd4bda1,light=0xffe4bb,base=0x997e69,bronze=0x385551,ink=0x253141;
const glow='!#ffe19a',red=0xb53e32,blue=0x184265;
const {PI,cos,sin}=Math;

function clockHouse(kit,walls){
  const {group,box,cyl,ball}=kit;
  // The narrow south setback keeps the H20 approach open under the colonnade.
  const x=7.76,z=-7.95,y=-.47;
  const root=group(x,y,z);
  root.scale.z=.904;
  walls.push([x,z,3.02,1.41,5.48],[x,z,1.12,1.12,10.78]);
  const band=(h,w,d,t,color)=>box(color,0,h,0,w,t,d,root);
  band(1.97,5.36,2.49,5.06,stone);
  for(let i=0;i<6;i++)band(i*.234-.12,5.86,2.93,.214,i%2?stone:0xc2a88e);
  for(const h of [1.24,4.39,4.73])band(h,6.03,3.13,.14,light);
  band(4.56,5.86,2.98,.21,base);
  band(4.84,5.84,2.94,.09,bronze);
  band(5.01,5.63,2.74,.24,stone);
  band(5.15,5.77,2.84,.068,light);
  const faces=[];
  for(let i=0;i<4;i++){
    const face=group(0,0,0,root);
    face.rotation.y=i*PI/2;
    const side=i%2,d=side?2.69:1.26,n=side?4:8;
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*(side?.915:.783);
      cyl(light,u,2.81,d+.124,.109,2.84,.109,face);
      for(const h of [1.37,4.19]){
        box(light,u,h,d+.124,.312,.144,.304,face);
        cyl(stone,u,h+(h<2?.107:-.115),d+.124,.143,.087,.143,face);
      }
      if(j===n-1)continue;
      const a=u+(side?.4575:.3915);
      if(!side&&j===3){
        box(ink,0,.547,d+.216,.68,1.184,.057,face);
        for(const k of [-1,1])box(0x684336,k*.153,.49,d+.26,.281,1.03,.044,face);
        box(light,0,1.09,d+.267,.795,.087,.144,face);
      }else box(ink,a,.62,d+.258,.391,.587,.037,face);
      for(const h of [1.97,3.44]){
        box(base,a,h,d,.519,1.083,.055,face);
        box((i+j+Math.floor(h))%3?ink:glow,a,h,d+.042,.408,.939,.031,face);
        box(bronze,a,h,d+.07,.033,.957,.031,face);
        box(bronze,a,h+.21,d+.07,.433,.039,.032,face);
        box(light,a,h-.54,d+.058,.588,.077,.151,face);
      }
      for(let k=-1;k<=1;k++)box(light,a+k*.205,4.53,d+.231,.101,.113,.103,face);
    }
    if(!side)label(kit,face,'江 汉 关',0,4.55,d+.344,1.76,'#e4c9a3','#42372e',121);
    if(!side)for(const k of [-1,1]){
      box(bronze,k*.493,.73,1.604,.044,.306,.112,face);
      box(glow,k*.493,.899,1.689,.1,.192,.1,face);
      box(ink,k*.493,1.013,1.689,.149,.044,.149,face);
    }
    // Tall recessed louvers flank the bell chamber above each dial.
    for(const k of [-1,1]){
      const a=k*.876;
      box(light,a,7.04,.99,.184,3.73,.168,face);
      box(light,a,9.34,.914,.201,.88,.193,face);
      box(stone,a,9.84,.914,.273,.152,.285,face);
      ball(light,a,10.02,.914,.102,.126,.102,face);
    }
    for(let j=-2;j<=2;j++){
      box(ink,j*.277,5.85,1,.158,.757,.066,face);
      box(ink,j*.277,9.36,.879,.179,.692,.05,face);
    }
    for(let j=0;j<5;j++)box(bronze,0,9.12+j*.115,.928,1.37,.042,.067,face);
    for(const [r,depth,color] of [[.803,1.054,light],[.746,1.11,ink],[.669,1.152,'!#fff0bd']]){
      cyl(color,0,7.736,depth,r,.083,r,face).rotation.x=PI/2;
    }
    for(let j=0;j<60;j++){
      const a=j*PI/30,big=j%5===0,r=big?.542:.616;
      box(ink,r*sin(a),7.736+r*cos(a),1.202,big?.044:.017,big?.181:.045,.016,face).rotation.z=-a;
    }
    const hand=(len,w,depth)=>{
      const g=group(0,7.736,depth,face);
      box(ink,0,len*.41,0,w,len,.022,g);
      return g;
    };
    faces.push([hand(.45,.069,1.224),hand(.606,.041,1.25)]);
    ball(ink,0,7.736,1.274,.064,.064,.031,face);
  }
  band(6.91,1.969,1.969,4.01,stone);
  band(9.33,1.724,1.724,.985,base);
  for(const h of [5.26,6.34,6.661,8.708,8.93,9.82]){
    band(h,2.246,2.246,.124,light);
    band(h-.112,2.094,2.094,.107,base);
  }
  band(9.96,1.72,1.72,.19,bronze);
  band(10.11,1.41,1.41,.132,bronze);
  cyl(bronze,0,10.569,0,.035,.881,.035,root);
  ball(glow,0,11.024,0,.069,.069,.069,root);
  return clockHands(faces);
}

export function clockHands(faces){
  return solar=>{
    const angle=Math.atan2(solar.x,-solar.y);
    for(const [hour,minute] of faces){
      hour.rotation.z=-2*angle;
      minute.rotation.z=-24*angle;
    }
  };
}

function ticketWindow(kit,walls){
  const {group,box,cyl,ball}=kit;
  const x=-1.14,z=-5.98,y=surface(x,z)+.113;
  const booth=group(x,y,z);
  booth.rotation.y=PI/2;
  walls.push([x,z,.937,1.105,y+2.85]);
  box(blue,0,.388,0,2.2,1.112,1.615,booth);
  box(0x825039,0,1.461,-.736,2.14,1.716,.131,booth);
  for(const side of [-1,1]){
    box(0xe1c19b,side*1.028,1.481,0,.114,1.53,1.553,booth);
    box(blue,side*.966,1.62,.764,.159,1.471,.14,booth);
    box(light,side*.672,1.507,.787,.046,1.044,.053,booth);
  }
  box(0xb37245,0,.988,.762,2.257,.107,.518,booth);
  box(blue,0,2.179,0,2.33,.48,1.78,booth);
  label(kit,booth,'售 票 处',0,2.177,.905,1.761);
  label(kit,booth,'武汉关 → 中华路',0,.619,.827,1.924,'#fff0cc','#193c5b',102);
  box(light,0,2.447,0,2.443,.109,2.114,booth);
  box(blue,0,2.527,.665,2.35,.154,.348,booth);
  for(let j=-5;j<=5;j++){
    const tint=j%2?light:red;
    box(tint,j*.216,2.573,1.024,.217,.081,.82,booth).rotation.x=.264;
    box(tint,j*.216,2.392,1.409,.217,.17,.056,booth);
  }
  box(glow,0,1.906,.671,1.318,.05,.12,booth);
  neighbour(kit,booth,0,.244,0,0x427299);
  cyl(blue,0,1.699,.218,.267,.095,.239,booth);
  box(blue,0,1.656,.447,.363,.038,.16,booth);
  ball(glow,0,1.704,.456,.033,.033,.021,booth);
  for(let j=0;j<3;j++)box(0xffc3a5,-.473+j*.023,1.054+j*.024,.836,.322,.024,.17,booth);
  const stub=group(0,1.319,1.18,booth);
  stub.rotation.x=-.31;
  label(kit,stub,'武汉轮渡  ·  单程客票|武汉关 → 中华路',0,0,0,.733,'#ffddab','#a03428',222);
  stub.visible=false;
  return stub;
}

export function customs(kit,walls,body){
  const clock=clockHouse(kit,walls),stub=ticketWindow(kit,walls);
  const dock=docks.find(d=>d.id==='H19');
  const {group,box,ball,cyl,part,rod}=kit;
  const pier=group(dock.x,dock.top,dock.z);
  pier.rotation.y=dock.yaw;
  const bottom=surface(...dock.end)-dock.top;
  for(const k of [-1,1]){
    for(let j=0;j<=10;j++){
      const t=j/10,d=2+t*(dock.length-4.4);
      box(blue,k*1.17,bottom*t+.39,-d,.046,.74,.046,pier);
    }
    rod(blue,[k*1.17,.421,-2],[k*1.17,bottom+.421,2.4-dock.length],.027,pier);
    box(blue,k*1.213,1.308,1.219,.161,2.566,.157,pier);
    ball(glow,k*1.213,2.617,1.219,.121,.161,.121,pier);
    part('letter',red,k*.853,.948,1.278,.211,.211,.211,pier);
    for(let j=0;j<4;j++){
      const a=j*PI/2;
      box(light,k*.853+sin(a)*.211,.948+cos(a)*.211,1.289,.088,.104,.102,pier);
    }
    for(const d of [dock.length-.39,dock.length-2.136]){
      cyl(ink,k*1.091,bottom+.239,-d,.11,.324,.11,pier);
    }
  }
  box(blue,0,2.605,1.252,3.078,.646,.151,pier);
  label(kit,pier,'武汉关码头',0,2.604,1.346,2.726,'#224467','#ffedc1',115);
  let bought=false;
  return {
    clock,
    action(){
      const p=body.position;
      if(stub.visible)return '收好船票';
      return p.x>.02&&p.x<1.8&&Math.abs(p.z+5.98)<1.28?(bought?'查看船票':'买船票'):'';
    },
    interact(){
      if(!this.action())return;
      bought=true;
      stub.visible=!stub.visible;
    },
    close(){stub.visible=false},
    reset(){stub.visible=false;bought=false},
    view(camera,ticket){
      stub.visible=ticket;
      camera.position.set(ticket?.9:2.29,ticket?.659:.694,-5.98);
      camera.lookAt(-.233,ticket?.211:.541,-5.98);
    },
    frame(camera){
      if(!stub.visible)return false;
      body.visible=false;
      this.view(camera,true);
      return true;
    }
  };
}
