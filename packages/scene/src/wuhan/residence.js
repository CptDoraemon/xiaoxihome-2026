import {point} from './layout.js';

const [west,axis]=point([231,557]);
const entry=west+2.4,depth=7.6;
const walnut=0x82452e,oak=0xcd8752,cream=0xffedcd,iron=0x293440,glass=0x41677c;
const lamp='!#ffe39b',red=0xd53830,leaf=0x618536;

// Small pixel painting shared by the window and the desktop paint program.
function riverside(ctx,night,paint){
  function rect(color,x,y,w,h){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  for(let i=0;i<6;i++)rect((night?
    ['#121f48','#172959','#20386c','#394d80','#865377','#d67774']:
    ['#64b5e3','#7ac5ee','#95d2ec','#b6e3ef','#d1edf3','#fff3cc'])[i],0,i*16,256,16);
  for(let i=0;i<36;i++){
    const h=5+Math.round(8*Math.cos(i*.41)+9)+(i*13)%19;
    rect(night?'#192649':'#7895ad',i*8,87-h,7,h);
    for(let j=0;j<3;j++)for(let k=2;k<h-1;k+=5){
      if((i+2*j+3*k)%5<2)rect(night?'#ffd689':'#cce8ed',i*8+1+j*2,87-h+k,1,2);
    }
  }
  rect(night?'#202e58':'#4797b7',0,87,256,57);
  for(let i=0;i<90;i++)rect(i%3?'#6989ad':'#ffbc74',i*37%253,89+i*13%53,4+i%9,1);
  if(!paint)return;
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

export function residence(kit,walls,body){
  const {group,box,ball,rock,rod,cyl,placard}=kit;
  const room=group(entry,0,axis);
  room.name='住宅';
  room.rotation.y=-Math.PI/2;
  // Local +X runs south and -Z runs into the building.
  const b=(...args)=>box(...args,room);
  const bar=(color,a,end,r)=>rod(color,a,end,r,room);
  const solid=(x,z,w,d,h=18)=>walls.push([entry-z,axis+x,d/2,w/2,h]);
  function panel(x,y,z,w){
    const canvas=document.createElement('canvas');
    canvas.width=768;canvas.height=432;
    const mesh=placard(canvas,x,y,z,w,room);
    const c=canvas.getContext('2d');
    c.scale(3,3);
    return (night,paint=false)=>{
      riverside(c,night,paint);
      mesh.material.map.needsUpdate=true;
    };
  }
  b(0x925235,0,-.32,-3.8,9.6,.86,depth);
  for(let i=0;i<24;i++)b(i%3?0xa85e38:0xb76e42,0,.115,-.16-i*.316,9.6,.01,.31);
  b(cream,0,3.16,-3.8,9.76,.17,7.8);
  b(cream,0,1.58,-depth,9.7,3.2,.16);
  solid(0,-depth,9.7,.16);
  for(const s of [-1,1]){
    b(cream,s*4.8,1.58,-3.8,.16,3.2,depth);
    solid(s*4.8,-3.8,.16,depth);
    b(0xebb982,s*2.86,1.58,0,3.88,3.2,.18);
    solid(s*2.86,0,3.88,.18);
    b(walnut,s*.92,1.34,0,.13,2.53,.26);
    b(walnut,s*4.69,.22,-3.8,.06,.2,depth);
    b(glass,s*3,1.68,.1,2.32,1.56,.08);
    for(let j=-1;j<=1;j++)b(cream,s*3+j*.77,1.68,.16,.06,1.56,.06);
    b(cream,s*3,.89,.18,2.45,.08,.29);
  }
  b(walnut,0,2.84,0,1.9,.61,.23);
  b(0x377563,0,2.87,.59,3.25,.19,1.55);
  b(lamp,0,2.75,.61,.84,.08,.28);
  b(0x9d4132,0,.13,.49,1.64,.03,.82);
  b(0x9b9d92,0,-.04,.69,2.65,.27,1.39);
  b(walnut,-1,1.28,-.94,.1,2.4,1.72);
  solid(-1,-.94,.1,1.72,2.5);
  ball(0xe6c35c,-.89,1.14,-1.55,.07,.07,.07,room);
  // Nine upper levels with projecting balconies and a lit stairwell.
  b(0xe8bc8e,0,10.35,-3.8,9.6,14.4,depth);
  b(0x527887,0,17.63,-3.8,10,.22,8);
  b(cream,0,18,-3.8,2,.64,2.4);
  for(let i=0;i<9;i++){
    const y=3.2+1.6*i;
    b(cream,0,y+.75,.02,1.36,1.57,.12);
    b(i%3?lamp:glass,0,y+.73,.09,.57,.73,.05);
    for(const s of [-1,1]){
      const x=s*2.83;
      b(cream,x,y,.39,3.45,.12,.92);
      b(0x51847d,x,y+.23,.8,3.44,.42,.12);
      b(iron,x,y+.62,.82,3.45,.05,.05);
      for(let j=-4;j<=4;j++)b(iron,x+j*.413,y+.49,.82,.036,.29,.036);
      for(let j=-1;j<=1;j++){
        b(glass,x+j*.86,y+.76,.05,.76,1.15,.07);
        b(glass,s*4.81,y+.83,-3.8+j*2.27,.05,.88,1.43);
        b(cream,s*4.85,y+.39,-3.8+j*2.27,.18,.08,1.55);
        b(glass,x+j*.86,y+.76,-7.62,.74,1,.06);
      }
      if((i+s)%3===0){
        bar(iron,[x-1.4,y+1.34,.64],[x+1.4,y+1.34,.64],.018);
        for(let j=-1;j<=1;j++)b([cream,0x8fc4d6,0xc45e53][j+1],x+j*.61,y+1,.64,.5,.68,.04);
      }
    }
  }
  function flowers(x,y,z){
    cyl(0x4c8b82,x,y+.12,z,.117,.24,.117,room);
    for(let j=0;j<6;j++){
      const u=x+.143*Math.cos(j),v=z+.14*Math.sin(j),h=y+.46+j%3*.047;
      bar(leaf,[x,y+.16,z],[u,h,v],.012);
      rock(j%2?cream:0xffb445,u,h,v,.079,.083,.08,room);
    }
  }
  // Entry cabinet and lattice screen.
  b(walnut,1.53,.57,-.43,1.05,.9,.58);
  b(oak,1.53,1.04,-.43,1.15,.08,.68);
  flowers(1.52,1.08,-.43);
  solid(1.53,-.43,1.12,.66,1.6);
  for(const z of [-.85,-2.39])b(walnut,2.13,1.58,z,.12,3,.11);
  for(let j=0;j<3;j++)for(const s of [-1,1]){
    bar(oak,[2.13,.16+j,-1.62+s*.76],[2.13,1.16+j,-1.62-s*.76],.034);
  }
  solid(2.13,-1.62,.12,1.64,3);
  // Dining nook.
  b(walnut,-2.81,.91,-3.96,1.55,.12,1.21);
  b(cream,-2.81,.977,-3.96,.55,.016,1.23);
  flowers(-2.81,.985,-3.96);
  solid(-2.81,-3.96,1.6,1.22,1.52);
  for(const s of [-1,1]){
    for(const k of [-1,1])b(walnut,-2.81+s*.64,.49,-3.96+k*.48,.1,.81,.1);
    for(const x of [-3.26,-2.36]){
      const z=-3.96+s*.91;
      for(const u of [-.18,.18])for(const v of [-.18,.18])b(walnut,x+u,.34,z+v,.058,.45,.058);
      b(cream,x,.59,z,.49,.067,.48);
      b(walnut,x,.85,z+s*.22,.45,.62,.07);
      b(cream,x,1.08,z+s*.22,.47,.19,.09);
      solid(x,z,.48,.52,1.17);
    }
    cyl(cream,-2.81+s*.5,.99,-3.96,.18,.04,.18,room);
  }
  for(let i=-1;i<=1;i++){
    const x=-2.81+i*.43,h=2.24+i*.14;
    bar(iron,[x,h,-3.96],[x,3.09,-3.96],.015);
    cyl(lamp,x,h,-3.96,.134,.28,.134,room);
  }
  b(oak,-2.8,1.62,-7.43,2.88,1.46,.13);
  b(0x4a9388,-2.8,1.62,-7.34,2.63,1.23,.06);
  ball(0xffc658,-3.43,1.86,-7.29,.21,.21,.04,room);
  for(let i=0;i<5;i++)rock(0x24596a,-3.77+i*.485,1.48,-7.27,.314,.19+i*.059,.05,room);
  // Window alcove and study.
  const windowView=panel(1.61,1.78,-7.395,4.08);
  b(iron,1.61,1.78,-7.45,4.23,2.44,.1);
  b(iron,.99,1.78,-7.35,.065,2.34,.068);
  b(oak,1.61,.62,-7.28,4.31,.11,.44);
  for(const s of [-1,1])for(let j=0;j<5;j++)
    cyl(j%2?0xe59f65:0xffd194,1.61+s*(1.97+j*.13),1.67,-7.21,.097,2.71,.097,room);
  b(walnut,2.34,.899,-6.53,2.62,.09,1.14);
  solid(2.34,-6.53,2.62,1.14,1.58);
  for(const x of [1.15,3.53])b(oak,x,.49,-6.53,.11,.8,1.05);
  b(iron,3.18,.47,-6.61,.36,.7,.71);
  b('!#70d9ff',3.18,.68,-6.25,.084,.021,.02);
  cyl(iron,2.21,.966,-6.78,.225,.04,.157,room);
  b(iron,2.21,1.066,-6.8,.095,.16,.1);
  b(0x161e2b,2.21,1.37,-6.78,.92,.55,.064);
  panel(2.21,1.37,-6.745,.858)(true,true);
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
  solid(3.45,-5.32,.66,.7,1.38);
  for(const y of [1.47,2.11]){
    b(oak,4.48,y,-5.11,.47,.073,2.55);
    for(let i=0;i<11;i++){
      const h=.26+(i*13%7)*.033;
      b([glass,red,cream,leaf,walnut][i%5],4.44,y+.04+h/2,-6.28+i*.146,.32,h,.132);
      b(cream,4.273,y+.11,-6.28+i*.146,.018,.023,.106);
    }
  }
  flowers(4.45,1.51,-4.2);
  for(const y of [1.39,2.04])b(oak,-4.51,y,-4.04,.43,.06,2.29);
  for(let i=0;i<7;i++){
    const z=-4.96+i*.3;
    cyl(i%2?leaf:glass,-4.49,1.57,z,.095,.31,.095,room);
    cyl(cream,-4.49,1.77,z,.054,.124,.054,room);
  }
  flowers(-4.49,2.07,-4.05);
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
        vec3 table=roomP-vec3(-2.81,2.24,-3.96);
        vec3 hall=roomP-vec3(0.,2.75,.61);
        float pool=1.55/(.45+dot(desk,desk))+3.2/(1.+dot(table,table))+1.5/(1.+dot(hall,hall));
        outgoingLight+=diffuseColor.rgb*vec3(1.,.62,.29)*pool*lampPower*(1.-smoothstep(3.,3.3,roomP.y));
        #include <opaque_fragment>`);
    };
  }
  let night,viewing=false;
  const p=body.position;
  function closeup(camera){
    camera.position.set(entry+6.76-1.25*Math.max(1,1.35/camera.aspect),1.59,axis+2.08);
    camera.lookAt(entry+6.76,1.32,axis+2.21);
  }
  return {closeup,lights,
    light(sun){
      power.value=.27+.77*(1-sun);
      if(night===(sun<.53))return;
      night=sun<.53;
      windowView(night);
    },
    action(){
      if(viewing)return '离开';
      return Math.abs(p.z-axis-2.34)<1.4&&p.x>entry+4.45&&p.x<entry+6?'看看电脑':'';
    },
    get viewing(){return viewing},
    toggle(){viewing=!viewing},
    reset(){viewing=false},
    floor(x,z,y){
      return Math.abs(z-axis)<4.8&&x>entry&&x<entry+depth ? .12 : y;
    },
    frame(camera,focus){
      if(viewing)closeup(camera);
      else if(Math.abs(p.z-axis)<4.8&&p.x>entry-.2&&p.x<entry+depth){
        camera.position.copy(focus);
        camera.position.y=Math.min(2.8,p.y+1.19);
        camera.rotateX(.15);
      }else return false;
      body.visible=false;
      return true;
    }
  };
}
