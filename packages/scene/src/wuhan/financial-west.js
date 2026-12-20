import {clockHands} from './customs.js';
import {point} from './layout.js';
import {label,signFont} from './shop-sign.js';
import {neighbour} from './liuduqiao.js';

const [x,z]=point([480,219]);
const site=(u,v,h=0)=>[x+u,.12+h,z+v];
const {PI,sin,cos,abs}=Math;
const cream=0xffe9be,stone=0xd3b58b,sand=0xae8963,ink=0x233646;
const blue=0x004599,silver=0xc7d9e6;
const jade=0x155450,glass=0x245665,brass=0xc99243,glow='!#fff2c9';

// Keep the glass crown and the masonry bank on a common set of vertical bays.
function skyline(kit,g,solid,windows){
  const {box,group,cyl,ball}=kit;
  function office(u,v,w,d,n,base,tint,frame){
    const p=group(u,base,v,g),pitch=1.37,h=n*pitch;
    box(tint,0,h/2,0,w,h,d,p);
    windows.add(p,0,w,d,n,pitch,6);
    for(let i=1;i<=n;i++){
      const ledge=i%5===0;
      box(ledge?frame:ink,0,i*pitch-.086,0,w+(ledge?.24:.065),ledge?.28:.151,d+(ledge?.24:.065),p);
    }
    for(const s of [-1,1]){
      for(let i=-2;i<=2;i++){
        box(frame,w*i/6,h/2,s*(d/2+.062),.098,h,.146,p);
        box(frame,s*(w/2+.062),h/2,d*i/6,.146,h,.098,p);
      }
      for(const k of [-1,1])box(frame,k*(w/2-.091),h/2,s*(d/2-.091),.426,h+.13,.426,p);
    }
    box(frame,0,h+.14,0,w+.45,.212,d+.45,p);
    box(ink,0,h+.548,0,w*.78,.687,d*.78,p);
    box(frame,0,h+.927,0,w*.816,.081,d*.816,p);
    return base+h+.97;
  }
  const top=office(1.18,-10.76,7.22,5.458,16,5.7,0x216071,0xe0cda6);
  const crown=group(1.18,top,-10.76,g);
  for(let i=0;i<5;i++){
    const w=5.32-i*.711;
    box(i%2?brass:glass,0,.268+i*.54,0,w,.55,w*.709,crown);
  }
  cyl(ink,0,4.04,0,.062,3.15,.062,crown);
  ball('!#ff4734',0,5.666,0,.118,.119,.118,crown);
  box(stone,1.18,2.874,-11.833,7.29,5.748,3.376,g);
  solid(1.18,-11.833,7.29,3.376,top+4);
  office(10.46,-9.31,5.45,6.439,11,3.69,0x354863,0x96aab0);
  box(ink,10.46,1.876,-9.31,5.63,3.746,6.63,g);
  solid(10.46,-9.31,5.63,6.63,20);
  for(let i=-2;i<=2;i++){
    box(0x62929a,10.46+i*1.036,1.574,-5.963,.959,2.784,.121,g);
    box(brass,10.46+i*1.036,1.57,-5.887,.037,2.702,.042,g);
  }
  box(ink,10.46,2.91,-5.55,4.697,.154,1.039,g);
  box(glow,10.46,2.805,-5.074,4.391,.038,.042,g);
  label(kit,g,'西湖大厦',10.46,3.33,-5.917,2.19,'#243547');
  office(-7.57,-6.42,3.574,3.861,6,0,0x55859a,stone);
  solid(-7.57,-6.42,3.616,3.97,9.48);
}

function bankSign(kit,parent,u,h,v,width,inverse=false,title='中国建设银行'){
  const canvas=document.createElement('canvas');
  canvas.width=896;canvas.height=132;
  const c=canvas.getContext('2d'),blueInk='#004599',white='#ffffff';
  const bg=inverse?white:blueInk,fg=inverse?blueInk:white;
  c.fillStyle=bg;
  c.fillRect(0,0,896,132);
  c.fillStyle=fg;
  c.beginPath();c.arc(80,66,55,0,2*PI);c.fill();
  c.fillStyle=bg;
  c.beginPath();
  c.moveTo(80,37);
  for(const [a,b] of [[106,63],[144,25],[144,42],[112,74],[104,71],[80,95],[51,66]])
    c.lineTo(a,b);
  c.fill();
  c.fillStyle=fg;
  signFont(c,106);
  c.textAlign='center';
  c.fillText(title,516,103,704);
  kit.placard(canvas,u,h,v,width,parent);
}

function hall(kit,g,solid){
  const {box,group,cyl,ball}=kit;
  const wall=(u,v,w,d)=>{
    box(cream,u,2.185,v,w,4.352,d,g);
    solid(u,v,w,d,5.74);
  };
  wall(0,-10.12,10.75,.236);
  for(const s of [-1,1]){
    wall(s*5.257,-7.29,.223,5.632);
    wall(s*3.26,-4.54,4.165,.178);
    for(let i=0;i<3;i++){
      const u=s*(1.884+1.29*i);
      box(blue,u,2.147,-4.397,1.156,3.757,.154,g);
      box(0x35628a,u,2.265,-4.295,.991,3.162,.074,g);
      box(silver,u,2.265,-4.246,.044,3.186,.044,g);
      for(const h of [1.288,3.146])box(silver,u,h,-4.229,1.011,.057,.037,g);
    }
    box(blue,s*1.138,1.598,-4.473,.112,3.211,.354,g);
    box(silver,s*1.134,1.626,-4.274,.053,3.258,.046,g);
    box(ink,s*1.766,.447,-7.803,3.532,.881,.817,g);
    box(stone,s*1.766,.947,-7.803,3.532,.128,.902,g);
    solid(s*1.766,-7.803,3.532,.9,1.146);
    for(const i of [0,1]){
      const u=s*(.87+i*1.726);
      const clerk=neighbour(kit,g,u,-8.483,s*.137,i?0x42527d:0x7a3147);
      box(cream,-.102,1.157,.162,.113,.069,.016,clerk);
      if(i)ball(0x352830,0,1.69,-.184,.127,.129,.132,clerk);
      solid(u,-8.483,.457,.534,1.815);
      box(ink,u-.364,1.241,-7.791,.587,.427,.091,g);
      box(0x517078,u-.364,1.057,-7.791,.083,.174,.087,g);
      box(cream,u+.33,1.027,-7.562,.427,.029,.243,g);
      label(kit,g,'0'+(s<0?2-i:3+i),u,2.36,-7.809,.642,'#004599','#fff6cc',334);
      box(brass,u+s*.418,2.36,-7.85,.846,.036,.037,g);
      box(brass,u+s*.836,1.883,-7.683,.053,1.763,.059,g);
    }
    for(let j=0;j<3;j++){
      const v=-5.19-j*.639;
      box(0x546f85,s*3.83,.423,v,.538,.117,.564,g);
      box(0x546f85,s*4.117,.731,v,.112,.532,.547,g);
      box(ink,s*3.83,.207,v,.082,.427,.082,g);
    }
    solid(s*3.9,-5.836,.757,1.857,1);
    cyl(blue,s*4.477,.32,-7.498,.32,.66,.32,g);
    for(let i=-2;i<=2;i++)ball(0x3d8058,s*4.477+i*.103,.979,-7.498,.133,.529,.173,g).rotation.z=-i*.236;
    solid(s*4.477,-7.498,.62,.62,1.44);
  }
  box(blue,0,3.676,-4.528,2.36,1.302,.216,g);
  label(kit,g,'营业厅',0,3.537,-4.379,1.73,'#004599');
  // Queue dispenser and waiting area keep the centre aisle open.
  box(blue,1.974,.556,-5.17,.613,1.112,.468,g);
  box(ink,1.974,1.299,-5.17,.617,.471,.462,g);
  box(0x90c8bb,1.974,1.281,-4.933,.476,.292,.027,g);
  box(cream,1.974,.953,-4.901,.177,.029,.16,g);
  label(kit,g,'取号',1.974,1.713,-5.12,.66,'#004599','#fff2cf',212);
  solid(1.974,-5.17,.643,.532,1.84);
  neighbour(kit,g,-3.794,-5.818,PI/2,0x9d6541,true,true);
  neighbour(kit,g,2.413,-6.739,PI-.18,0x416a68);
  solid(2.413,-6.739,.422,.391,1.71);
  for(let i=-4;i<=4;i++)for(let j=0;j<5;j++)
    box((i+j)%2?0xeee1ca:0xe2d2ba,i*1.142,-.012,-5.061-j*1.096,1.134,.023,1.088,g);
  for(let i=-2;i<=2;i++){
    box(glow,i*1.827,4.106,-7.611,.178,.051,4.062,g);
    box(0xf6dcbc,i*1.827,2.148,-9.965,1.524,3.481,.115,g);
  }
  bankSign(kit,g,0,3.514,-9.863,3.784,true);
}

export function financialWest(kit,walls,windows){
  const {group,box,cyl,ball,tree,rock}=kit;
  const g=group(x,.12,z);
  const solid=(u,v,w,d,h)=>walls.push([x+u,z+v,w/2,d/2,h+.12]);
  skyline(kit,g,solid,windows);
  hall(kit,g,solid);
  // Leave a through route between the columns and the glazed lobby.
  box(0xe6d7bc,0,-.046,-3.076,11.157,.079,4.18,g);
  for(let i=-5;i<=5;i++)box(sand,i*1.003,-.003,-2.769,.027,.01,3.319,g);
  box(stone,0,4.397,-5.727,11.063,.478,9.298,g);
  box(blue,0,5.063,-5.727,11.165,.922,9.371,g);
  for(const [y,w] of [[4.506,11.29],[5.596,11.56],[5.842,11.378]])
    box(y===5.596?cream:silver,0,y,-5.728,w,.149,9.729,g);
  bankSign(kit,g,0,5.084,-1.019,5.902);
  for(const s of [-1,1]){
    for(const i of [0,1,2]){
      const u=s*(1.37+i*1.717);
      cyl(cream,u,2.109,-1.773,.248,3.927,.248,g);
      for(const h of [.112,4.039])box(stone,u,h,-1.773,.826,.232,.829,g);
      for(const h of [.269,.417,3.788,3.918])cyl(h===.417||h===3.788?brass:cream,u,h,-1.773,.339,.105,.339,g);
      solid(u,-1.773,.801,.801,4.21);
      cyl(glow,u,4.091,-3.143,.21,.064,.21,g);
    }
    for(const v of [-1.561,-4.196,-7.512,-9.967])box(sand,s*5.371,5.095,v,.07,.887,.193,g);
    for(let i=0;i<3;i++)box(silver,s*4.231,4.913+i*.163,-1.01,1.957,.023,.041,g);
  }
  // Cash machines tucked into the western approach.
  box(blue,-7.59,1.471,-4.376,3.445,2.918,.341,g);
  bankSign(kit,g,-7.59,2.565,-4.192,3.144,false,'24小时自助银行');
  for(const u of [-8.311,-6.849]){
    box(0xbac1bd,u,1.081,-3.989,1.134,2.147,.457,g);
    box(ink,u,1.481,-3.734,.726,.517,.052,g);
    box(0x62bcb8,u,1.481,-3.704,.613,.422,.018,g);
    box(0x63727c,u,1.039,-3.656,.967,.124,.327,g);
    box(ink,u,.777,-3.738,.58,.08,.047,g);
    solid(u,-3.993,1.136,.694,2.179);
  }
  const stop=group(8.741,0,-1.911,g);
  box(ink,0,2.299,0,4.439,.159,1.343,stop);
  box(jade,0,2.144,.625,4.393,.316,.093,stop);
  label(kit,stop,'金融西街',0,2.129,.688,1.569,'#124840','#fff9de',102);
  for(const s of [-1,1])box(ink,1.966*s,1.127,-.454,.081,2.246,.09,stop);
  box(ink,0,.456,-.279,2.804,.125,.439,stop);
  box(ink,0,.788,-.467,2.804,.628,.083,stop);
  box(0xf4e1c4,-1.654,1.153,-.43,.527,1.771,.083,stop);
  label(kit,stop,'64',-1.654,1.804,-.372,.456,'#135560','#ffefbc',365);
  for(let i=0;i<9;i++)box(i%2?jade:brass,-1.654,1.438-i*.109,-.371,.339,.033,.017,stop);
  for(const s of [-1,1])box(ink,s*1.147,.201,-.276,.081,.417,.324,stop);
  neighbour(kit,stop,.627,-.204,.05,0xb65b38,true);
  solid(8.741,-2.23,4.139,.648,2.321);
  for(const [u,v] of [[-10.52,-3.741],[6.53,-6.344],[13.971,-3.741],[12.161,-2.446]]){
    tree(x+u,z+v,1.328,false,.074);
    solid(u,v,.231,.231,2.34);
    for(let k=-1;k<=1;k++)rock(0x549550,u+.389*k,.25,v,.428,.32,.372,g);
  }
  const clock=group(5.825,0,-2.116,g);
  cyl(ink,0,1.433,0,.083,2.852,.083,clock);
  cyl(brass,0,.195,0,.276,.39,.276,clock);
  solid(5.825,-2.116,.54,.54,3.439);
  cyl(brass,0,3.115,0,.606,.242,.606,clock).rotation.x=PI/2;
  const faces=[];
  for(const s of [-1,1]){
    const face=group(0,3.115,s*.131,clock);
    face.rotation.y=s>0?0:PI;
    cyl(glow,0,0,0,.531,.028,.531,face).rotation.x=PI/2;
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      box(ink,.433*sin(a),.433*cos(a),.022,.025,.087,.015,face).rotation.z=-a;
    }
    const hour=group(0,0,.048,face),minute=group(0,0,.074,face);
    box(ink,0,.102,0,.052,.252,.019,hour);
    box(ink,0,.157,0,.033,.363,.019,minute);
    ball(brass,0,0,.096,.045,.045,.015,face);
    faces.push([hour,minute]);
  }
  return {site,clock:clockHands(faces),overhead(p){
    return abs(p.x-x)<5.53&&p.z<z-1.078&&p.z>z-10.241&&p.y>4.128;
  }};
}
