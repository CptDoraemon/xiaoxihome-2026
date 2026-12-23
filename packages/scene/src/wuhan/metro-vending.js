import {label} from './shop-sign.js';

const drinks=[
  ['冰红茶',0xb7312c,'#972e20',0xfcbe38],
  ['橙子汽水',0xe47716,'#b54b09',0xffda4b],
  ['酸梅汤',0x673862,'#572944',0xd55e77]
];
const steel=0xb7c8cb,ink=0x182f37,jade=0x16615e;

function can(kit,parent,x,y,z,i){
  const {box,cyl}=kit;
  const [,color,,fruit]=drinks[i];
  cyl(color,x,y,z,.073,.208,.073,parent);
  for(const k of [-1,1]){
    cyl(steel,x,y+k*.109,z,.068,.015,.068,parent);
    cyl(0xffefcb,x,y+k*.079,z,.074,.012,.074,parent);
  }
  cyl(0xfff0c4,x,y,z+.071,.048,.009,.048,parent).rotation.x=Math.PI/2;
  cyl(fruit,x,y-.005,z+.077,.036,.008,.036,parent).rotation.x=Math.PI/2;
  box(0x186240,x+.015,y+.038,z+.08,.036,.015,.009,parent).rotation.z=.45;
}

// The cabinet faces south in local coordinates. Its rightmost column
// therefore corresponds to the lowest station X coordinate.
export function vending(kit,g){
  const {box,group,cyl,T}=kit;
  const center=6.68,back=5.57,spacing=.555;
  const machine=group(center,-4,back,g);
  machine.rotation.y=Math.PI;
  machine.name='东湖冷饮';
  box(jade,0,1.18,-.123,1.88,2.36,.39,machine);
  box(ink,0,.821,.095,1.79,.915,.058,machine);
  box(jade,0,.405,.243,1.84,.752,.341,machine);
  for(const k of [-1,1]){
    box(jade,k*.899,1.546,.241,.102,1.573,.353,machine);
    box(steel,k*.899,1.523,.426,.036,1.583,.019,machine);
    for(let j=0;j<5;j++)box(ink,k*.621,.23+j*.055,.424,.384,.026,.019,machine);
  }
  box('!#d7f8ea',0,1.708,.093,1.719,.821,.032,machine);
  box(jade,0,2.228,.239,1.853,.287,.373,machine);
  label(kit,machine,'东 湖 冷 饮',0,2.233,.439,1.27,'#105252','#fff9ca',104);
  box('!#fff6ce',0,2.069,.332,1.685,.036,.181,machine);
  box(ink,0,1.262,.277,1.691,.336,.314,machine);
  box(steel,0,.788,.279,1.703,.061,.445,machine);
  box('!#8bf1dd',0,1.086,.326,1.654,.021,.137,machine);
  label(kit,machine,'取 饮 料',0,.527,.423,.625,'#125654','#fff6ce',139);
  for(const y of [1.468,1.783]){
    box(steel,0,y-.034,.254,1.7,.052,.311,machine);
    box(0x416e73,0,y-.023,.415,1.7,.031,.016,machine);
  }
  const columns=drinks.map(([name,,bg],i)=>{
    const x=(i-1)*spacing;
    for(const y of [1.584,1.899])for(const j of [-1,0,1])can(kit,machine,x+j*.167,y,.244,i);
    label(kit,machine,name,x,1.323,.449,.496,bg,'#fff6df',133);
    cyl(steel,x,1.174,.455,.055,.03,.055,machine).rotation.x=Math.PI/2;
    const lamp=group(x,1.174,.477,machine);
    cyl('!#ffdf63',0,0,0,.042,.018,.042,lamp).rotation.x=Math.PI/2;
    for(const s of [-1,1])box('!#ffdf63',s*.146,0,0,.116,.016,.017,lamp);
    const drink=group(x,0,0,machine);
    drink.name=name;
    lamp.visible=drink.visible=false;
    can(kit,drink,0,0,0,i);
    const tab=group(0,.121,0,drink);
    cyl(0x64767e,0,0,-.02,.016,.006,.024,tab);
    cyl(steel,0,.004,-.023,.009,.005,.012,tab);
    cyl(ink,0,.118,.031,.016,.003,.021,drink);
    cyl(steel,0,.001,.025,.018,.005,.023,tab);
    cyl(0x75838c,0,.005,0,.008,.006,.008,tab);
    return {x,lamp,drink,tab};
  });
  const select=u=>T.MathUtils.clamp(Math.round((center-u)/spacing)+1,0,2);
  let index=-1,phase='idle',time=0,lookDown=0;
  function reset(){
    if(index<0)return;
    for(const col of columns)col.drink.visible=col.lamp.visible=false;
    index=-1;phase='idle';time=lookDown=0;
  }
  const ease=(start,end)=>T.MathUtils.smoothstep(time,start,end);
  return {
    reset,
    near:(u,v)=>Math.abs(u-center)<1.06&&v>3.33,
    action(u){
      if(phase==='idle')return '选购'+drinks[select(u)][0];
      return phase==='ready'?'喝'+drinks[index][0]:'';
    },
    hint(){
      if(index<0)return '';
      if(phase==='idle')return '左右移动选饮料';
      if(phase==='drop')return '正在出货';
      return phase==='ready'?'请取饮料':drinks[index][0]+' · 冰凉！';
    },
    interact(u){
      if(phase==='idle'){index=select(u);phase='drop'}
      else if(phase==='ready')phase='sip';
      time=0;
    },
    frame(camera){if(lookDown)camera.rotateX(-lookDown)},
    update(dt,reduced,u,v){
      time+=dt;
      if(phase==='idle')index=select(u);
      if(phase==='drop'&&(reduced||time>=1.05)){phase='ready';time=0}
      if(phase==='sip'&&time>=(reduced?.46:2.04))return reset();
      for(let i=0;i<columns.length;i++)columns[i].lamp.visible=i===index;
      if(phase==='idle')return;
      const {drink,x,tab}=columns[index];
      const drop=phase==='drop',sip=phase==='sip'&&!reduced;
      const lift=sip?ease(.2,.74)-ease(1.42,2.04):0;
      const angle=Math.max(0,Math.atan2(.69,back-v-.45)-.54);
      lookDown=reduced?0:angle*(drop?ease(0,.52):sip?1-ease(0,.65):1);
      const tilt=sip?ease(.64,1.09)-ease(1.3,1.68):0;
      // Start behind the button panel, bounce on the sill and slide out.
      drink.visible=true;
      drink.position.set(T.MathUtils.lerp(x,center-u,lift),
        .936+(drop?.303*(1-ease(.17,.57))+.045*Math.sin(Math.PI*ease(.57,.85)):0)+lift*.371+tilt*.095,
        T.MathUtils.lerp(drop?.24+.107*ease(.57,1):.347,back-v-.415,sip?ease(0,.35)-ease(1.74,2.04):0));
      drink.rotation.x=tilt*.93;
      tab.rotation.x=sip?1.28*ease(.33,.52)-.89*ease(.52,.74):0;
    }
  };
}
