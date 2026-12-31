import {point} from './layout.js';

const [west,axis]=point([231,557]);
// Distances are measured east from the street door and south from its centre.
const street=west+1.85,hall=3.4,entry=street+hall,depth=7.6,scale=.75;
const storey=2.7,end=hall+depth*scale;
const floors=5,apartmentIndex=floors-2;
const levels=Array.from({length:floors+1},(_,i)=>storey*i);
const balconyDepth=1.65,balconyMin=-.95,balconyMax=4.18;
const mid=1.61,half=2.04,low=.14,high=2.39;
const left=mid-half,right=mid+half;
const windowCenters=[4.45,6.25,8.05];
const apartmentY=levels[apartmentIndex],roof=levels[floors];
const turn=3.42,start=1.08,run=turn-start;
const outside=(t,u)=>t<-.32||t>hall+depth*scale+.34||Math.abs(u)>5.12;

function stairwell(kit){
  const {group,box,rod,sign,rock}=kit;
  const core=group(street,0,axis);
  core.rotation.y=-Math.PI/2;
  // Run the stairs along the north wall, leaving the south bay over the bus stop.
  const b=(color,u,...args)=>box(color,-u,...args,core);
  const stone=0xcbbba4,green=0x55958a,wall=0xefd4a9;
  const {T}=kit;
  const panes=new T.InstancedMesh(new T.PlaneGeometry(1,1),
    new T.MeshBasicMaterial({color:0x9ccfea,transparent:true,opacity:.095,side:T.DoubleSide,depthWrite:false}),floors*2);
  panes.name='楼道窗';
  core.add(panes);
  let pane=0;
  function windowBay(u,y,h,width,opening){
    const jamb=(width-opening)/2,low=.77,high=h-.29;
    b(green,u,y+low/2,0,width,low,.14);
    b(wall,u,y+(high+h)/2,0,width,h-high,.14);
    for(const s of [-1,1]){
      b(wall,u+s*(width-jamb)/2,y+(high+low)/2,0,jamb,high-low,.14);
      b(iron,u+s*opening/2,y+(high+low)/2,0,.05,high-low,.11);
    }
    b(cream,u,y+low,0,opening+.17,.073,.31);
    for(const v of [high-.32,high])b(iron,u,y+v,0,opening,.043,.1);
    for(const k of (u?[-1,1]:[0]))b(iron,u+k*.49,y+(high+low)/2,0,.042,high-low,.091);
    panes.setMatrixAt(pane++,new T.Matrix4().makeScale(opening,high-low,1).setPosition(-u,y+(low+high)/2,0));
  }
  // Keep the plinth behind the exterior faces, including the recessed bus bay.
  b(stone,1.84,-.45,-end/2,5.84,1.13,end-.08);
  b(stone,-2.92,-.45,-(end+3)/2,3.68,1.13,end-3.08);
  b(green,0,2.36,.5,2.66,.13,1.25);
  b(lamp,0,2.27,.48,.75,.06,.22);
  b(0x9d4132,0,.126,.45,1.68,.024,.81);
  b(stone,0,-.04,.51,2.36,.29,1.05);
  for(let i=0;i<=floors;i++){
    const y=levels[i],top=i===floors,h=top?2.5:storey;
    const open=i===apartmentIndex||top;
    const floor=y+.12;
    // Full landing, intermediate landing and return flight.
    b(stone,0,y+.04,-1.7,2*start,.16,hall);
    if(!top){
      b(stone,4.11,floor+h/2-.08,-1.7,1.38,.16,hall-.16);
      for(let j=0;j<8;j++){
        const u=start+run*(j+.5)/8;
        for(const s of [-1,1]){
          const t=1.7+s*.81,step=floor+h/16*(s<0?j+1:16-j);
          b(stone,u,step-.105,-t,run/8,.21,1.62);
          b(cream,u-s*run/16,step-.005,-t,.036,.027,1.58);
          if(j%2===0)b(iron,u,step+.39,-1.7-s*.04,.034,.8,.038);
        }
      }
      for(const s of [-1,1])rod(walnut,[-start,floor+.83+(s>0?h:0),-1.7-s*.04],
        [-turn,floor+.83+h/2,-1.7-s*.04],.045,core);
    }
    const side=top?1.08:4.8;
    for(const x of [-1.08,side]){
      if(top&&x>0){
        b(cream,x,y+2.29,-1.7,.12,.42,hall);
        b(cream,x,y+.7,-.85,.12,1.4,1.7);
        continue;
      }
      b(cream,x,y+(h+1.06)/2,-1.7,.12,h-1.06,hall);
      b(green,x,y+.53,-1.7,.12,1.06,hall);
    }
    // Street-facing windows and a numbered landing at every turn.
    if(i)windowBay(0,y,h,2.16,1.46);
    else b(wall,0,2.47,0,2.16,.46,.14);
    if(!top){
      windowBay(2.95,y,h,3.74,2.87);
      // The walkable flat already supplies both sides of this partition.
      if(i!==apartmentIndex)b(wall,2.95,y+h/2,-hall,3.74,h,.13);
      b(green,2.95,y+.52,-hall+.08,3.66,1.04,.05);
      if(!i)b(wall,-2.94,h/2,-3.2,3.72,h,.4);
      else{
        const back=i===apartmentIndex?hall-.09*scale:hall;
        b(0xe8bc8e,-2.97,y+h/2,-back/2,3.66,h,back);
        for(let j=-1;j<=1;j++)b(glass,-2.94+j*.89,y+1.38,.035,.78,1.34,.06);
        for(const t of [.82,2.45])b(glass,-4.82,y+1.38,-t,.055,1.34,1.1);
      }
      if(i!==apartmentIndex){
        b(wall,0,y+h/2,-(hall+end)/2,9.6,h,end-hall);
        for(const s of [-1,1]){
          b(glass,-mid+s*half/2,y+(high+low)/2,-end-.04,half-.07,high-low-.025,.07);
          b(iron,-mid+s*half,y+(high+low)/2,-end-.07,.085,high-low,.07);
        }
        b(iron,-mid,y+(high+low)/2,-end-.07,.055,high-low,.08);
      }
      for(const s of [-1,1])for(const t of windowCenters){
        if(i!==apartmentIndex)b(glass,s*4.82,y+1.38,-t,.05,1.34,1.16);
        b(cream,s*4.86,y+.7,-t,.19,.08,1.31);
        b(iron,s*4.89,y+1.38,-t,.045,1.34,.04);
        b(iron,s*4.89,y+1.82,-t,.045,.04,1.16);
      }
      for(let j=-1;j<=1;j++){
        if(i!==apartmentIndex)b(glass,2.69+j*1.06,y+1.38,-end-.095,.93,1.34,.052);
        b(cream,2.69+j*1.06,y+.7,-end-.13,1,.08,.18);
      }
      if(i){
        const width=balconyMax-balconyMin,cx=-(balconyMax+balconyMin)/2;
        const rail=-end-balconyDepth;
        b(cream,cx,y+.04,-end-balconyDepth/2,width,.16,balconyDepth);
        b(green,cx,y+.28,rail,width,.32,.09);
        b(iron,cx,y+1.01,rail,width,.065,.065);
        for(let j=0;j<=16;j++)b(iron,cx+width*(j/16-.5),y+.72,rail,.033,.58,.033);
        for(const x of [-balconyMin,-balconyMax]){
          b(green,x,y+.28,rail+balconyDepth/2,.09,.32,balconyDepth);
          b(iron,x,y+1.01,rail+balconyDepth/2,.065,.065,balconyDepth);
          for(let j=1;j<=5;j++)b(iron,x,y+.72,rail+j*.31,.033,.58,.033);
        }
        if(i%3===1){
          rod(iron,[1.34,y+2.13,rail+.26],[3.81,y+2.13,rail+.26],.018,core);
          for(let j=0;j<3;j++)b([cream,0x8fc4d6,0xc45e53][j],-1.85-j*.72,y+1.72,rail+.26,.52,.82,.04);
        }
      }
    }
    if(!open){
      b(walnut,0,y+1.15,-hall+.04,1.46,2.16,.11);
      b(0x603528,0,y+1.18,-hall+.11,1.21,1.84,.06);
      b(oak,.47,y+1.07,-hall+.17,.19,.051,.08);
    }else b(green,0,y+2.26,-hall+.07,2.16,.49,.19);
    const label=top?'天台':(i+1)+'F';
    sign(label,0,y+(open?2.26:1.62),-hall+.19,open?1.85:1.23,core);
    sign(label,.99,y+1.53,-1.69,1.28,core).rotation.y=-Math.PI/2;
    b(lamp,0,y+h-.095,-1.68,.87,.046,.23);
  }
  // A separate stair enclosure keeps headroom over the final flight.
  b(stone,0,roof+.03,-6.28,9.72,.18,5.76);
  b(stone,-2.97,roof+.03,-1.67,3.78,.18,3.46);
  b(wall,4.8,roof+1.25,-1.7,.16,2.5,3.4);
  for(const z of [0,-hall])b(wall,2.94,roof+1.25,z,3.72,2.5,.14);
  b(cream,1.86,roof+2.54,-1.7,6.18,.18,3.64);
  // Stop the parapet at the stair enclosure. The end pieces run through
  // the corners, so neither the green panels nor their caps overlap.
  for(const [color,y,h,w] of [[green,.39,.72,.16],[cream,.8,.1,.21]]){
    b(color,0,roof+y,-end,9.6+w,h,w);
    const back=end-w/2;
    const stairEdge=hall+.07;
    b(color,4.8,roof+y,-(back+stairEdge)/2,w,h,back-stairEdge);
    b(color,-4.8,roof+y,-end/2,w,h,end-w);
    b(color,-2.97-w/4,roof+y,0,3.66+w/2,h,w);
  }
  for(let j=0;j<5;j++){
    const u=-4.14+j*.55;
    b(0xac5733,-u,roof+.32,-8.56,.42,.41,.42);
    rock(j%2?leaf:0x398358,u,roof+.66,-8.56,.31,.32+j*.066,.29,core);
  }
  return {apartmentY,roof,street,axis,storey};
}
const walnut=0x82452e,oak=0xcd8752,cream=0xffedcd,iron=0x293440,glass=0x41677c;
const lamp='!#ffe39b',red=0xd53830,leaf=0x618536;

// Pixel painting on the desktop monitor.
function riverside(ctx){
  function rect(color,x,y,w,h){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  const sky=['#121f48','#172959','#20386c','#394d80','#865377','#d67774'];
  sky.forEach((color,i)=>rect(color,0,i*16,256,16));
  for(let i=0;i<36;i++){
    const h=5+Math.round(8*Math.cos(i*.41)+9)+(i*13)%19;
    rect('#192649',i*8,87-h,7,h);
    for(let j=0;j<3;j++)for(let k=2;k<h-1;k+=5){
      if((i+2*j+3*k)%5<2)rect('#ffd689',i*8+1+j*2,87-h+k,1,2);
    }
  }
  rect('#202e58',0,87,256,57);
  for(let i=0;i<90;i++)rect(i%3?'#6989ad':'#ffbc74',i*37%253,89+i*13%53,4+i%9,1);
  rect('#222b47',72,106,109,6);
  rect('#db4d35',69,102,115,5);
  rect('#fff3d8',78,90,98,12);
  rect('#fa9663',77,88,100,3);
  rect('#fff3d8',95,79,27,9);
  rect('#273657',99,81,19,5);
  rect('#fff3d8',125,71,2,17);
  rect('#f25a37',127,71,9,5);
  for(let j=0;j<11;j++)rect('#fbac43',81+8.5*j,93,6,6);
  for(const x of [0,236])rect('#ccd5ec',x,0,20,144);
  for(let i=0;i<8;i++){
    rect('#42517b',5,17+i*13,9,8);
    rect(['#7849a4','#855b37','#fffdf1', '#268db0', '#45a874','#fbd763','#f35b46','#25365e'][i],240,39+i*11,12,9);
  }
  rect('#495a94',0,0,256,9);
  rect('#a3acdc',0,134,256,10);
}

export function residence(kit,body,flightBeacon,pulse){
  const {group,box,ball,rock,rod,cyl,placard}=kit;
  const layout=stairwell(kit),furniture=[];
  const liftX=street+1.89,liftZ=axis+.5;
  const beacons=[0,apartmentY].map((y,i)=>{
    const light=flightBeacon(kit,liftX,y+.135,liftZ,'H13',pulse);
    light.name=i?(apartmentIndex+1)+'F':'1F';
    light.scale.set(.41,.82,.41);
    return light;
  });
  const room=group(entry,apartmentY,axis);
  room.scale.z=scale;
  room.name='住宅';
  room.rotation.y=-Math.PI/2;
  // Local +X runs south and -Z runs into the building.
  const b=(...args)=>box(...args,room);
  const bar=(color,a,end,r)=>rod(color,a,end,r,room);
  const solid=(x,z,w,d)=>furniture.push([x,hall-z*scale,w/2+.24,d*scale/2+.24]);
  function panel(x,y,z,w){
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=432;
    const c=canvas.getContext('2d');
    c.scale(3,3);
    riverside(c);
    placard(canvas,x,y,z,w,room);
  }
  b(0x925235,0,.055,-3.8,9.6,.11,depth);
  for(let i=0;i<24;i++)b(i%3?0xa85e38:0xb76e42,0,.115,-.16-i*.316,9.6,.01,.31);
  b(cream,0,storey-.05,-3.8,9.68,.14,depth);
  const {T}=kit;
  const glassPane=new T.MeshBasicMaterial({color:0x82c5eb,opacity:.125,transparent:true,depthWrite:false,side:T.DoubleSide});
  const outerGlass=new T.MeshStandardMaterial({color:glass,roughness:.76});
  const sidePane=new T.PlaneGeometry(1.16/scale,1.34);
  // The dining openings share the facade bays above and below.
  const diningPane=new T.PlaneGeometry(.93,1.34);
  const diningWidth=left+4.85,diningMid=(left-4.85)/2;
  b(cream,diningMid,.355,-depth,diningWidth,.71,.16);
  b(cream,diningMid,(storey+2.05)/2,-depth,diningWidth,storey-2.05,.16);
  let edge=-4.85;
  for(let i=-1;i<=1;i++){
    const x=-2.69+i*1.06;
    b(cream,(edge+x-.465)/2,1.38,-depth,x-.465-edge,1.34,.16);
    edge=x+.465;
    const pane=new T.Mesh(diningPane,glassPane);
    pane.position.set(x,1.38,-depth);
    const reflection=new T.Mesh(diningPane,outerGlass);
    reflection.name='外窗反光';
    reflection.rotation.y=Math.PI;
    reflection.position.set(x,1.38,-depth-.13);
    room.add(pane,reflection);
    b(cream,x,.71,-depth+.15,1.01,.08,.32);
  }
  b(cream,(edge+left)/2,1.38,-depth,left-edge,1.34,.16);
  b(cream,(right+4.85)/2,storey/2,-depth,4.85-right,storey,.16);
  b(cream,mid,(high+storey)/2,-depth,2*half,storey-high,.16);
  for(const s of [-1,1]){
    b(cream,s*4.8,.355,-3.8,.16,.71,depth);
    b(cream,s*4.8,(storey+2.05)/2,-3.8,.16,storey-2.05,depth);
    let edge=hall;
    for(const t of windowCenters){
      const gap=t-.58-edge;
      b(cream,s*4.8,1.38,-(edge+gap/2-hall)/scale,.16,1.34,gap/scale);
      const pane=new T.Mesh(sidePane,glassPane);
      pane.rotation.y=Math.PI/2;
      pane.position.set(s*4.8,1.38,-(t-hall)/scale);
      const reflection=new T.Mesh(sidePane,outerGlass);
      reflection.rotation.y=s*Math.PI/2;
      reflection.position.copy(pane.position);
      reflection.position.x+=s*.05;
      room.add(pane,reflection);
      edge=t+.58;
    }
    b(cream,s*4.8,1.38,-(edge+end-2*hall)/(2*scale),.16,1.34,(end-edge)/scale);
    solid(s*4.8,-3.8,.16,depth);
    b(0xebb982,s*2.86,storey/2,0,3.88,storey,.18);
    solid(s*2.86,0,3.88,.18);
    b(walnut,s*.92,1.34,0,.13,2.53,.26);
    b(walnut,s*4.69,.22,-3.8,.06,.2,depth);
  }
  b(walnut,0,2.52,0,1.9,.36,.23);
  b(walnut,-1,1.28,-.94,.1,2.4,1.72);
  solid(-1,-.94,.1,1.72);
  ball(0xe6c35c,-.89,1.14,-1.55,.07,.07,.07,room);
  function flowers(x,y,z){
    cyl(0x4c8b82,x,y+.12,z,.117,.24,.117,room);
    for(let j=0;j<6;j++){
      const u=x+.143*Math.cos(j),v=z+.14*Math.sin(j),h=y+.46+j%3*.047;
      bar(leaf,[x,y+.16,z],[u,h,v],.012);
      rock(j%2?cream:0xffb445,u,h,v,.079,.083,.08,room);
    }
  }
  // Group the cabinet and screen on the dining side of the open door.
  const cabinetX=-1.59,screenX=-2.16;
  b(walnut,cabinetX,.57,-.51,.74,.9,.58);
  b(oak,cabinetX,1.04,-.51,.82,.08,.68);
  flowers(cabinetX,1.08,-.51);
  solid(cabinetX,-.51,.82,.68);
  for(const z of [-.85,-2.39])b(walnut,screenX,1.38,z,.12,2.5,.11);
  for(let j=0;j<3;j++)for(const s of [-1,1]){
    bar(oak,[screenX,.16+j*.82,-1.62+s*.76],[screenX,.98+j*.82,-1.62-s*.76],.034);
  }
  solid(screenX,-1.62,.12,1.64);
  // Low bed with a folded cotton cover and a pair of pillows.
  const sheet=0x9bd6fa;
  b(walnut,3.13,.35,-1.56,2.99,.38,2.44);
  b(oak,4.59,.72,-1.56,.14,1.16,2.52);
  for(let i=0;i<8;i++)b(walnut,4.505,.979,-.51-i*.3,.044,.47,.18);
  b(sheet,3.08,.628,-1.56,2.9,.222,2.41);
  b(0x84bfec,2.65,.755,-1.56,2.11,.115,2.46);
  b(sheet,3.56,.828,-1.56,.39,.071,2.47);
  for(const s of [-1,1]){
    b(sheet,2.65,.63,-1.56+s*1.22,2.13,.34,.06);
    b(cream,4.11,.832,-1.56+s*.556,.64,.19,.94).rotation.z=.135;
    b(0xe1f5ff,4.28,.945,-1.56+s*.556,.056,.012,.94).rotation.z=.135;
  }
  for(let i=0;i<3;i++)b(0xd5f1ff,1.84+i*.091,.817,-1.56,.042,.012,2.45);
  solid(3.13,-1.56,3,2.52);
  // Dining nook.
  b(walnut,-3.72,.91,-4.26,1.55,.12,1.21);
  b(cream,-3.72,.977,-4.26,.55,.016,1.23);
  flowers(-3.72,.985,-4.26);
  solid(-3.72,-4.26,1.6,1.22);
  for(const s of [-1,1]){
    for(const k of [-1,1])b(walnut,-3.72+s*.64,.49,-4.26+k*.48,.1,.81,.1);
    for(const x of [-4.17,-3.27]){
      const z=-4.26+s*.91;
      for(const u of [-.18,.18])for(const v of [-.18,.18])b(walnut,x+u,.34,z+v,.058,.45,.058);
      b(cream,x,.59,z,.49,.067,.48);
      b(walnut,x,.85,z+s*.22,.45,.62,.07);
      b(cream,x,1.08,z+s*.22,.47,.19,.09);
      solid(x,z,.48,.52);
    }
    cyl(cream,-3.72+s*.5,.99,-4.26,.18,.04,.18,room);
  }
  for(let i=-1;i<=1;i++){
    const x=-3.72+i*.43,h=2.24+i*.14;
    bar(iron,[x,h,-4.26],[x,2.6,-4.26],.015);
    cyl(lamp,x,h,-4.26,.134,.28,.134,room);
  }
  const mural=group(-3.55,1.68,-.19,room);
  mural.rotation.y=Math.PI;
  mural.scale.set(.6,.6,1);
  box(oak,0,0,0,2.88,1.46,.13,mural);
  box(0x4a9388,0,0,.09,2.63,1.23,.06,mural);
  ball(0xffc658,-.63,.24,.14,.21,.21,.04,mural);
  for(let i=0;i<5;i++)rock(0x24596a,-.97+i*.485,-.14,.16,.314,.19+i*.059,.05,mural);
  // The inner pane slides behind the desk to open a level balcony threshold.
  for(const h of [low,high])b(iron,mid,h,-depth,4.19,.045,.26);
  const paneShape=new T.PlaneGeometry(half-.07,high-low-.18);
  function sash(x,z){
    const frame=group(x,(high+low)/2,z,room);
    for(const s of [-1,1]){
      box(iron,0,s*1.091,0,half,.062,.062,frame);
      box(iron,s*(half/2-.027),0,0,.054,2.23,.062,frame);
    }
    frame.add(new T.Mesh(paneShape,glassPane));
    return frame;
  }
  for(const s of [-1,1]){
    b(iron,mid+s*half,(high+low)/2,-depth,.085,2.39,.26);
    for(const y of [low,high])b(0x869593,mid,y,-depth+s*.056,4.08,.021,.027);
  }
  const fixed=mid+half/2;
  sash(fixed,-depth-.056);
  const slider=sash(fixed-.13,-depth+.056);
  box(oak,-.92,-.19,.072,.043,.29,.094,slider);
  let open=true;
  function slide(dt,reduced){
    const target=open?fixed-.13:mid-half/2;
    const delta=target-slider.position.x;
    slider.position.x+=reduced?delta:Math.sign(delta)*Math.min(Math.abs(delta),dt*3.7);
  }
  for(const s of [-1,1])for(let j=0;j<5;j++)
    cyl(j%2?0xe59f65:0xffd194,mid+s*(2.07+j*.13),1.36,-7.21,.097,2.42,.097,room);
  b(walnut,2.34,.899,-6.53,2.62,.09,1.14);
  solid(2.34,-6.53,2.62,1.14);
  for(const x of [1.15,3.53])b(oak,x,.49,-6.53,.11,.8,1.05);
  b(iron,3.18,.47,-6.61,.36,.7,.71);
  b('!#70d9ff',3.18,.68,-6.25,.084,.021,.02);
  cyl(iron,2.21,.966,-6.78,.225,.04,.157,room);
  b(iron,2.21,1.066,-6.8,.095,.16,.1);
  b(0x161e2b,2.21,1.37,-6.78,.92,.55,.064);
  panel(2.21,1.37,-6.745,.858);
  b(iron,2.19,.968,-6.26,.74,.046,.235);
  for(let j=0;j<4;j++)for(let i=0;i<13;i++)b(0x637086,1.86+i*.055,.996,-6.34+j*.053,.045,.018,.043);
  ball(iron,2.74,.983,-6.22,.066,.042,.098,room);
  for(const s of [-1,1]){
    const x=2.21+s*.6;
    b(iron,x,1.079,-6.78,.17,.27,.17);
    ball(0x7586a0,x,1.1,-6.69,.061,.061,.01,room);
  }
  for(let i=0;i<4;i++)b([red,cream,glass,oak][i],1.39,.975+i*.059,-6.52,.31,.058,.42);
  b(cream,3.17,.957,-6.29,.51,.02,.36);
  bar(0xe5a025,[3.06,.982,-6.14],[3.29,.982,-6.4],.015);
  bar(leaf,[3.43,.96,-6.83],[3.43,1.58,-6.83],.027);
  bar(leaf,[3.43,1.58,-6.83],[3.13,1.54,-6.67],.026);
  cyl(leaf,3.13,1.5,-6.67,.145,.14,.145,room);
  cyl(lamp,3.13,1.42,-6.67,.124,.036,.124,room);
  // A chair pushed to one side keeps the path to the window open.
  b(0x386473,3.45,.62,-5.32,.64,.14,.59);
  b(0x386473,3.45,.99,-5.04,.64,.72,.13);
  cyl(iron,3.45,.355,-5.32,.061,.44,.061,room);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4;
    bar(iron,[3.45,.23,-5.32],[3.45+.36*Math.sin(a),.16,-5.32+.36*Math.cos(a)],.032);
  }
  solid(3.45,-5.32,.66,.7);
  for(const y of [1.34,1.93]){
    b(oak,2.97,y,-.33,2.55,.073,.47);
    for(let i=0;i<11;i++){
      const h=.26+(i*13%7)*.033;
      b([glass,red,cream,leaf,walnut][i%5],2+i*.146,y+.04+h/2,-.36,.132,h,.32);
      b(cream,2+i*.146,y+.11,-.528,.106,.023,.018);
    }
  }
  flowers(3.81,1.38,-.33);
  const power={value:0};
  // Restrict lamp falloff to this building's instanced material.
  function lights(){
    let local;
    for(const mesh of room.children){
      if(!mesh.isInstancedMesh||!mesh.material.isMeshStandardMaterial)continue;
      local??=mesh.material.clone();
      mesh.material=local;
    }
    local.onBeforeCompile=shader=>{
      shader.uniforms.lampPower=power;
      shader.vertexShader='varying vec3 roomP;\n'+shader.vertexShader.replace('#include <project_vertex>',
        'roomP=(instanceMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
      shader.fragmentShader='varying vec3 roomP; uniform float lampPower;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 desk=roomP-vec3(3.13,1.42,-6.67);
        vec3 table=roomP-vec3(-3.72,2.24,-4.26);
        vec3 hall=roomP-vec3(0.,2.75,.61);
        float pool=1.55/(.45+dot(desk,desk))+3.2/(1.+dot(table,table))+1.5/(1.+dot(hall,hall));
        outgoingLight+=diffuseColor.rgb*vec3(1.,.62,.29)*pool*lampPower*(1.-smoothstep(3.,3.3,roomP.y));
        #include <opaque_fragment>`);
    };
  }
  let viewing=false;
  const p=body.position;
  function closeup(camera){
    camera.position.set(entry+6.76*scale-1.25*Math.max(1,1.35/camera.aspect),apartmentY+1.59,axis+2.08);
    camera.lookAt(entry+6.76*scale,apartmentY+1.32,axis+2.21);
  }
  // Choose the tread connected to the previous foot height. Jump height
  // never selects a different storey in the same horizontal footprint.
  let footing=.12;
  function surface(x,z,previous){
    const t=x-street,u=z-axis;
    if(previous<.5&&u>1.4&&t<2.7)return undefined;
    if(previous===apartmentY+.12&&t>end-.34){
      if(t>end+balconyDepth-.28||u<balconyMin+.28||u>balconyMax-.28)return null;
      if(t<end+.32&&(!open||u<left+.26||u>slider.position.x-half/2-.26))return null;
      return apartmentY+.12;
    }
    if(outside(t,u))return undefined;
    if(t<.32){
      if(previous<.5&&Math.abs(u)<.76)return .12;
      return null;
    }
    if(t>hall+depth*scale-.34||Math.abs(u)>4.45)return null;
    const near=h=>Math.abs(previous-h)<.46;
    if(near(roof+.12)&&u>1.4)return roof+.12;
    if(t>=hall-.32){
      if(t<hall+.32&&Math.abs(u)>.6)return null;
      if(near(roof+.12)){
        if(t>8.05&&u< -1.45)return null;
        return roof+.12;
      }
      if(!near(apartmentY+.12))return null;
      if(furniture.some(([a,b,w,d])=>Math.abs(u-a)<w&&Math.abs(t-b)<d))return null;
      return apartmentY+.12;
    }
    const along=-u;
    if(along<-.76)return null;
    if(along>start-.29&&along<turn+.29&&Math.abs(t-1.7)<.24)return null;
    for(let i=0;i<levels.length;i++){
      const base=levels[i]+.12;
      if(along<=start){
        if(near(base))return base;
      }else if(i<floors){
        const k=Math.min(1,(along-start)/run);
        const y=base+(levels[i+1]-levels[i])*(t<1.7?k:2-k)/2;
        if(near(y))return y;
      }
    }
    return null;
  }
  function lift(){
    return Math.hypot(p.x-liftX,p.z-liftZ)<.72&&(footing===.12||footing===apartmentY+.12);
  }
  function atWindow(){
    const gap=Math.abs(p.x-(street+end));
    return footing===apartmentY+.12&&gap>=.34&&gap<1.32&&Math.abs(p.z-axis-.1)<.83;
  }
  return {closeup,lights,layout,beacons,slide,
    spawn(){footing=.12;viewing=false},
    clear(x,z,streetLevel=false){
      return surface(x,z,streetLevel ? .12 : footing)!==null;
    },
    floor(x,z,y){
      const height=surface(x,z,footing);
      footing=height??.12;
      return height??y;
    },
    light(sun){
      power.value=.27+.77*(1-sun);
    },
    action(){
      if(viewing)return '离开';
      if(lift())return footing===.12?'直达四楼':'返回一楼';
      if(atWindow())return open?'关阳台门':'开阳台门';
      return Math.abs(footing-apartmentY-.12)<.01&&Math.abs(p.z-axis-2.34)<1.4&&p.x>entry+4*scale&&p.x<entry+6*scale?'看看电脑':'';
    },
    get viewing(){return viewing},
    interact(reduced){
      if(lift()){
        const up=footing===.12;
        footing=up?apartmentY+.12:.12;
        p.set(street+(up ? 2.82 : .85),footing+.12,axis);
        const yaw=up?-Math.PI/2:Math.PI/2;
        body.rotation.y=yaw+Math.PI;
        return yaw;
      }
      if(atWindow()){
        open=!open;
        slide(0,reduced);
      }else if(viewing||this.action())viewing=!viewing;
    },
    reset(){viewing=false},
    frame(camera,focus){
      if(viewing)closeup(camera);
      else if(p.x>street-.3&&surface(p.x,p.z,footing)!=null){
        camera.position.copy(focus);
        camera.position.y=Math.min(footing+1.84,p.y+1.19);
        camera.rotateX(.15);
      }else return false;
      body.visible=false;
      return true;
    }
  };
}
