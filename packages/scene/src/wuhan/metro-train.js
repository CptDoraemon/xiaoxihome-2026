import {metro} from './streets.js';
import {label} from './shop-sign.js';

const {PI}=Math;
const teal=0x0a9996,silver=0xebe5d8,navy=0x1b303f,light='!#ffe7ab';
export const pitch=10.96;
export const doors=[-2.68,2.68,pitch-2.68,pitch+2.68];

// The cross sections wrap around the corners of the cab. The two ends
// share both meshes and materials. Local +Z points along the driver's view.
function cabShell(T){
  const body=[],colors=[],glass=[],tint=new T.Color();
  const outline=[[-1.30,0],[-1.30,.59],[-1.245,.79],[-1.10,.92],[-.89,.978],[0,1],
    [.89,.978],[1.10,.92],[1.245,.79],[1.30,.59],[1.30,0]];
  const sections=[
    [-.116,1.22,.94],[.096,1.421,.99],[.21,1.477,1],[.55,1.49,1],
    [.665,1.49,1],[.8,1.49,1],[.915,1.49,1],[1.065,1.465,1],
    [1.137,1.454,1],[2.174,1.21,.99],[2.486,1.136,.966],
    [2.594,1.097,.954],[2.746,.997,.92],[2.83,.793,.86]
  ];
  const vertex=([h,d,w],i)=>[outline[i][0]*w,h,d*outline[i][1]];
  function quad(points,color){
    for(const i of [0,1,2,0,2,3]){
      if(color===null)glass.push(...points[i]);
      else{
        body.push(...points[i]);
        tint.set(color);colors.push(tint.r,tint.g,tint.b);
      }
    }
  }
  for(let j=1;j<sections.length;j++){
    const a=sections[j-1],b=sections[j];
    for(let i=0;i<outline.length-1;i++){
      const window=j===9&&i!==1&&i!==8;
      const surround=j>=8&&j<=11;
      const color=window?null:surround?navy:j===4||j===6?teal:j===1?0x707e85:silver;
      quad([vertex(a,i),vertex(a,i+1),vertex(b,i+1),vertex(b,i)],color);
    }
  }
  for(const row of [sections[0],sections.at(-1)]){
    for(let i=0;i<5;i++)quad([vertex(row,i),vertex(row,i+1),vertex(row,9-i),vertex(row,10-i)],silver);
  }
  function geometry(vertices){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();
    return geo;
  }
  const shell=geometry(body);
  shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const frame=new T.Mesh(shell,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  const screen=new T.Mesh(geometry(glass),new T.MeshBasicMaterial({
    color:0x285874,opacity:.32,transparent:true,depthWrite:false,side:T.DoubleSide
  }));
  screen.material.forceSinglePass=true;
  return [frame,screen];
}

function cabs(kit,car,heads){
  const {T,group,box,rod,cyl}=kit;
  const shell=cabShell(T);
  const trim=0x526270,black=0x101e2a;
  for(const s of [-1,1]){
    const end=(s===1?pitch:0)+s*5.37;
    const cab=group(end,0,0,car);
    cab.name=s>0?'East cab':'West cab';
    cab.rotation.y=s*PI/2;
    for(const mesh of shell)cab.add(mesh.clone());
    // Recessed destination box, driver's windscreen, single swept wiper.
    box(black,0,2.341,1.188,1.62,.371,.084,cab).rotation.x=-.23;
    for(const [j,h] of heads.entries()){
      const sign=label(kit,h,'M  '+metro[j*2].name,end+s*1.245,2.338,0,1.546,'#0b1923','#ffc254',103);
      sign.rotation.order='YXZ';sign.rotation.y=s*PI/2;sign.rotation.x=-.23;
    }
    rod(black,[-.41,1.04,1.493],[.219,1.475,1.415],.024,cab);
    rod(black,[-.088,1.316,1.463],[.628,1.727,1.349],.024,cab);
    box(black,0,.172,1.467,.665,.371,.144,cab);
    box(trim,0,.166,1.578,.43,.249,.14,cab);
    box(black,0,.17,1.657,.27,.111,.04,cab);
    for(const k of [-1,1]){
      box(black,k*.839,.455,1.435,.574,.278,.141,cab).rotation.y=k*.21;
      for(const d of [-1,1]){
        const x=k*(.828+d*.128),z=1.509-.029*d;
        cyl(trim,x,.456,z,.115,.048,.115,cab).rotation.x=PI/2;
        for(const [j,h] of heads.entries()){
          const leading=s===(j?1:-1);
          const lamp=leading?'!#fff6bd':d===1?'!#ff3220':0x593434;
          cyl(lamp,end+s*(z+.033),.456,-s*x,.089,.025,.089,h).rotation.z=PI/2;
        }
      }
      // Partition sidelights and a narrow sealed door facing passengers.
      box(silver,k*.861,1.32,-.038,.851,2.646,.098,cab);
      box(trim,k*.434,1.32,-.064,.062,2.647,.137,cab);
      box(black,k*.361,1.529,-.057,.087,1.073,.104,cab);
      box(0xacb9b9,k*.835,1.619,-.105,.631,.787,.042,cab);
      for(let j=0;j<7;j++)box(trim,k*.833,1.391+j*.079,-.136,.491,.024,.025,cab);
    }
    box(silver,0,.507,-.058,.813,1.011,.085,cab);
    box(silver,0,2.341,-.057,.821,.595,.107,cab);
    for(const y of [1.026,2.021])box(black,0,y,-.062,.714,.063,.113,cab);
    label(kit,cab,'驾驶室',0,2.284,-.122,.784,'#1d4455').rotation.y=PI;
    box(trim,.289,.836,-.127,.173,.054,.044,cab);
    cyl(0xbd3328,-.535,.417,-.231,.085,.597,.085,cab);
    box(black,-.535,.735,-.231,.172,.056,.058,cab);
    // Console visible from both the platform and the partition window.
    box(trim,0,.558,.978,2.113,.923,.423,cab);
    box(black,0,1.039,.961,2.176,.127,.535,cab);
    for(const k of [-1,1]){
      box(navy,k*.271,1.224,1.084,.479,.288,.074,cab).rotation.x=.21;
      box(k>0?'!#7bc6e2':'!#88dfb9',k*.271,1.225,1.037,.407,.212,.023,cab).rotation.x=.21;
      for(let j=0;j<4;j++)box(j===1?'!#ffae4c':teal,k*(.571+j*.109),1.121,.855,.073,.054,.072,cab);
    }
    rod(black,[.462,1.089,.877],[.462,1.306,.756],.023,cab);
    box(trim,.462,1.313,.755,.163,.053,.056,cab);
    box(navy,-.51,.648,.414,.434,.108,.444,cab);
    box(navy,-.51,.974,.221,.432,.631,.109,cab);
    box(light,0,2.527,.527,1.303,.061,.158,cab);
  }
}

// One live texture per wall, shared by both coaches. Looking at the platform
// reverses screen-right relative to the train's local X axis.
function routeDisplay(kit,parent,side){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=116;
  const c=canvas.getContext('2d');
  const panel=kit.placard(canvas,doors[0],2.45,side*1.122,1.86,parent);
  panel.name=side>0?'Platform-side map':'Track-side map';
  panel.rotation.y=side>0?PI:0;
  for(const door of doors.slice(1)){
    const copy=panel.clone();
    copy.position.x=door;
    parent.add(copy);
  }
  const ink='#0a2532',paper='#f9f7e7',green='#007978',gold='#ffbf48';
  function dot(x,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,60,r,0,2*PI);c.fill();
  }
  let previous='';
  return (station,dir,phase,seconds,near)=>{
    const key=station+':'+dir+':'+phase+':'+seconds+':'+near;
    if(key===previous)return;
    previous=key;
    const run=phase==='run',target=run?station+dir:station;
    const warning=phase==='closing'||phase==='boarding'&&seconds<=3;
    const status=run?(near?'即将到达':'下一站'):phase==='closing'?'正在关门':'本站';
    const action=phase==='boarding'?seconds+'秒关门':side>0?'本侧开门':'对侧开门';
    c.fillStyle=paper;c.fillRect(0,0,512,116);
    c.fillStyle=ink;c.fillRect(0,0,512,44);
    c.font='bold 30px sans-serif';c.textAlign='left';c.fillStyle=gold;
    c.fillText(status+'  '+metro[target].name,12,33,252);
    c.fillStyle=warning?'#ba3329':side>0?green:'#455863';
    c.fillRect(286,0,226,44);
    c.textAlign='center';c.fillStyle=paper;
    c.fillText(phase==='closing'?'请勿靠门':action,399,33,216);
    const x=i=>256-side*(i-1)*168;
    for(let j=0;j<2;j++){
      const passed=dir>0?j<station:j>=station;
      c.fillStyle=passed?'#9caeb1':green;
      c.fillRect(Math.min(x(j),x(j+1)),56,168,8);
      const mid=(x(j)+x(j+1))/2;
      c.beginPath();c.moveTo(mid-side*dir*12,60);
      c.lineTo(mid+side*dir*9,48);c.lineTo(mid+side*dir*9,72);c.fill();
    }
    c.font='bold 32px sans-serif';
    for(const [i,stop] of metro.entries()){
      const color=(i-target)*dir<0?'#657a80':ink;
      dot(x(i),i===target?14:10,color);
      dot(x(i),i===target?10:5,i===target?gold:paper);
      c.fillStyle=i===target?green:color;
      c.fillText(stop.name,x(i),108,155);
    }
    panel.material.map.needsUpdate=true;
  };
}

// Both coaches and the landing screens share an absolute door grid.
export function train(kit,scene){
  const {box,group,rod,cyl}=kit,car=group(0,0,0,scene);
  car.name='三站线';
  const wings=[-1,1].map(()=>group(0,0,0,car));
  const heads=[-1,1].map(()=>group(0,0,0,car));
  const trim=group(0,0,0,car);
  const maps=[-1,1].map(side=>routeDisplay(kit,trim,side));
  const posters=['老汉口  |  过早去','东湖绿道  |  樱花季','民众乐园  |  环艺电影城','江汉路  |  新华书店'];
  for(const x of [0,pitch]){
    box(0x818782,x,-.07,0,10.74,.14,2.62,car);
    box(0xf4f6ed,x,2.76,0,10.74,.14,2.62,car);
    for(const k of [-1,1]){
      box(light,x,2.628,k*.753,10.48,.074,.192,car);
      box(0x998060,x,2.638,k*.916,10.48,.089,.036,car);
      if(k===1)box(0xc9c1ae,x,2.645,0,10.66,.061,.631,car);
      for(const [u,w] of [[-4.445,1.85],[0,3.64],[4.445,1.85]]){
        const b=x+u,z=k*1.23,priority=u!==0;
        box(silver,b,.57,z,w,1.13,.13,car);
        box(silver,b,2.37,z,w,.68,.13,car);
        for(const a of [-1,1])box(silver,b+a*(w/2-.06),1.58,z,.12,.94,.13,car);
        for(const y of [1.134,2.036])box(navy,b,y,k*1.23,w-.037,.071,.157,car);
        for(const side of [-1,1])box(navy,b+side*(w/2-.117),1.585,k*1.23,.066,.831,.159,car);
        for(const h of [.6075,.8575])box(teal,b,h,k*1.31,w,.115,.05,car);
        const seats=priority?3:6,span=(w-.19)/seats;
        box(navy,b,.477,k*.926,w-.114,.127,.534,car);
        for(let j=0;j<seats;j++){
          const x=b+span*(j-(seats-1)/2);
          box(priority?0xe89247:teal,x,.56,k*.911,span-.015,.092,.561,car);
          box(priority?0xffb657:0x38b6a9,x,.817,k*1.113,span-.018,.503,.12,car).rotation.x=.152*k;
        }
        if(!u){
          label(kit,trim,posters[(x?2:0)+(k>0?1:0)],b,2.34,k*1.146,2.27,x?'#9b3c22':'#136560','#fff3b2',101).rotation.y=k>0?PI:0;
          for(const a of [-1,1])rod(silver,[b+a*1.67,.05,k*.614],[b+a*1.67,2.36,k*.54],.034,car);
        }else if(Math.sign(u)===(x?1:-1)){
          label(kit,trim,'爱心专座',b,2.31,k*1.146,1.17,'#ad4620').rotation.y=k>0?PI:0;
        }
      }
      rod(silver,[x-5.25,2.36,k*.54],[x+5.25,2.36,k*.54],.034,car);
      // Leave a sightline to each route display from the aisle.
      for(const offset of [-4.76,-4.16,-3.56,-1.8,-1.2,-.6,0,.6,1.2,1.8,3.56,4.16,4.76]){
        const u=x+offset;
        rod(0xb8844b,[u,2.36,k*.54],[u,2.12,k*.54],.025,car);
        for(const a of [-1,1])rod(teal,[u,2.12,k*.54],[u+.101*a,1.94,k*.54],.021,car);
        box(teal,u,1.94,k*.54,.21,.042,.04,car);
      }
      for(const a of [-1,1]){
        const u=x+a*2.68;
        box(silver,u,2.45,k*1.23,1.73,.49,.13,car);
        box(navy,u,2.45,k*1.15,1.909,.457,.042,trim);
        for(const s of [-1,1]){
          box(navy,u+s*.863,1.114,k*1.268,.052,2.231,.157,car);
          rod(0xbd9c63,[u+s*.937,.751,k*1.053],[u+s*.937,2.063,k*1.053],.027,car);
          for(const y of [.751,2.063])rod(0xbd9c63,[u+s*.937,y,k*1.053],[u+s*.937,y,k*1.207],.026,car);
        }
        for(const [j,side] of [-1,1].entries()){
          const door=k===1?wings[j]:car,b=u+side*.43,z=k*1.386;
          for(const [y,h] of [[.5,1],[2.07,.26]])box(silver,b,y,z,.84,h,.068,door);
          for(const r of [-1,1])box(navy,b+r*.37,1.47,z,.1,.94,.072,door);
          for(const y of [1,1.94])box(navy,b,y,z,.672,.059,.073,door);
          for(const y of [.6075,.8575])box(teal,b,y,z,.84,.115,.09,door);
          box(navy,b-side*.398,.493,z,.033,.958,.08,door);
        }
      }
    }
    for(const u of [-3.78,3.78]){
      box(navy,x+u,-.187,0,1.64,.142,1.87,car);
      for(const k of [-1,1])for(const a of [-1,1]){
        cyl(navy,x+u+a*.536,-.132,k*.732,.106,.229,.106,car).rotation.x=PI/2;
      }
    }
    for(const u of [-2.963,2.963]){
      box(0xb5bcb6,x+u,2.922,0,2.21,.181,1.306,car);
      for(let j=-3;j<=3;j++)box(navy,x+u+j*.261,2.603,0,.101,.034,.548,trim);
    }
    for(let j=-4;j<=4;j++)box(0xa9b4ae,x+j*1.171,2.666,0,.034,.043,2.23,trim);
  }
  heads[0].name='Westbound lamps';heads[1].name='Eastbound lamps';
  cabs(kit,car,heads);
  // Bellows and overlapping threshold plates join the two coach floors.
  for(const k of [-1,1]){
    for(let j=-2;j<=2;j++)box(j%2?navy:0x53616b,pitch/2+j*.047,1.318,k*.911,.046,2.64,j%2?.157:.097,car);
    for(const s of [-1,1]){
      box(silver,pitch/2+s*.132,1.36,k*.981,.092,2.724,.628,car);
      box(navy,pitch/2+s*.144,1.264,k*.655,.124,2.528,.067,car);
    }
  }
  box(navy,pitch/2,2.586,0,.383,.265,1.712,car);
  box(0x939e9e,pitch/2,-.037,0,.221,.09,1.471,car);
  for(const s of [-1,1])box(0xf0ad34,pitch/2+s*.159,.012,0,.043,.018,1.234,car);
  function set(i,open,dir,phase,seconds,inside){
    wings[0].position.x=-open*.84;wings[1].position.x=open*.84;
    trim.visible=inside;
    if(inside)for(const update of maps)update(i,dir,phase,phase==='boarding'?seconds:0,phase==='run'&&seconds<=2);
    heads[0].visible=dir<0;heads[1].visible=dir>0;
  }
  return {car,set};
}
