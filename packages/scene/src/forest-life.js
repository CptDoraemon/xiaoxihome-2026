import {woods} from './regions.js';
import {cream} from './palette.js';

const {sin,cos,hypot}=Math;
const dark=0x30252a;
const herd=[
  [9.65,-51.84,-.74,1,0xaa572e],
  [7.42,-49.85,2.16,.89,0xc36d36],
  [9.22,-50.24,1.43,.59,0xe5944c]
];

export function clearing(x,z){
  return x>3&&z> -53.7;
}

export function forestLife({T,group,rock,rod,block,animate},ridge){
  const animals=group();
  animals.name='Hiking Island wildlife';
  const near=(p,x,z)=>hypot(p?.x-woods.dx-x,p?.z-woods.dz-z);
  const graze=[];
  herd.forEach(([x,z,yaw,size,coat],i)=>{
    const deer=group(x,ridge(x,z),z,animals);
    deer.name=['Buck','Doe','Fawn'][i];
    deer.scale.setScalar(size);
    deer.rotation.y=yaw;
    block(x,z,.72*size,.68*size);
    const fur=(c,a,b,d,w,h,l)=>rock(c,a,b,d,w,h,l,deer);
    fur(coat,0,.792,0,.231,.282,.584);
    fur(cream,0,.688,0,.193,.193,.522);
    fur(cream,0,.864,-.55,.095,.16,.065).rotation.x=-.49;
    for(const k of [-1,1]){
      for(const front of [-1,1]){
        const u=k*.127,v=front*.35;
        fur(coat,u,.622,v,.096,.247,.133);
        const knee=[u,.318,v-front*.075];
        const ankle=[u,.072,v+.039*k];
        rod(coat,[u,.59,v],knee,.047,deer);
        rod(0x794429,knee,ankle,.034,deer);
        fur(dark,u,.054,ankle[2]+.012,.053,.061,.074);
      }
      if(i===2)for(let n=0;n<7;n++){
        const a=n*.73-2.17;
        fur(cream,k*.209*cos(a*.5),.86+.045*sin(4*a),.43*sin(a),.026,.026,.033);
      }
    }
    const neck=group(0,.84,.35,deer);
    const head=group(0,.507,.243,neck);
    rock(coat,0,.239,.114,.141,.352,.165,neck).rotation.x=.46;
    rock(cream,0,.228,.214,.091,.228,.079,neck).rotation.x=.46;
    rock(coat,0,0,0,.176,.192,.24,head);
    rock(coat,0,-.065,.182,.118,.11,.17,head);
    rock(cream,0,-.116,.208,.101,.071,.126,head);
    rock(dark,0,-.055,.326,.081,.056,.055,head);
    for(const k of [-1,1]){
      rock(coat,k*.176,.144,-.05,.079,.181,.058,head).rotation.z=-k*.82;
      rock(0xf3b69a,k*.189,.155,-.009,.046,.122,.027,head).rotation.z=-k*.82;
      rock(dark,k*.139,.017,.105,.035,.042,.037,head);
      rock(cream,k*.154,.031,.128,.012,.012,.012,head);
      if(i===0){
        const branch=(from,to,r)=>rod(0x775037,[k*from[0],from[1],from[2]],[k*to[0],to[1],to[2]],r,head);
        const fork=[.173,.399,-.125];
        branch([.077,.137,-.062],fork,.032);
        branch(fork,[.31,.607,.045],.024);
        branch(fork,[.115,.61,-.061],.019);
        branch([.227,.48,-.06],[.275,.506,.119],.018);
      }
    }
    graze.push((t,p)=>{
      const alert=1-T.MathUtils.smoothstep(near(p,x,z),1.6,3.5);
      const dip=T.MathUtils.smoothstep(sin(t*(.64+.09*i)+2*i),-.42,.64)*(1-alert);
      neck.rotation.x=1.78*dip+.04*sin(t*2+i);
      head.rotation.x=.08*sin(t*3+i)-.52*dip;
      head.rotation.y=.41*sin(t*1.07+2*i)*(1-dip);
    });
  });
  animate.push((t,p)=>{
    if(!animals.visible)return;
    for(const pose of graze)pose(t,p);
  });
  return animals;
}
