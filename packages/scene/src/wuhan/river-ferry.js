import {docks} from './streets.js';
import {sea} from './ring.js';
import {label} from './shop-sign.js';

const {sin,cos,hypot,PI}=Math;
export const ports=docks.map(({end:[x,z],yaw,name},i)=>{
  // The north bank steps extend past the tip of the floating dock.
  const along=i ? .81 : 3.86;
  const u=x+along*sin(yaw),v=z+along*cos(yaw);
  return {u,v,x:u+3.18*cos(yaw),z:v-3.18*sin(yaw),yaw:yaw+PI,name};
});

export function riverFerry(kit,body){
  const {group,box,cyl,part}=kit,boat=group(),p=body.position;
  boat.name='武汉轮渡';
  const navy=0x163865,red=0xc94732,milk=0xffefcf;
  box(navy,0,.21,0,3.17,.86,8.9,boat);
  box(milk,0,.638,0,3.23,.14,8.96,boat);
  for(const y of [2.45,4.23]){
    box(y>3?red:milk,0,y,0,3.28,.114,7.74,boat);
    for(const x of [-1,1])box('!#ffdd89',x,y-.075,0,.05,.046,7,boat);
  }
  for(const k of [-1,1]){
    for(let j=-3;j<=3;j+=1.5){
      cyl(milk,k*1.49,2.43,j,.047,3.5,.047,boat);
      part('letter',0x222b37,k*1.63,.41,j,.248,.248,.25,boat).rotation.y=PI/2;
    }
    for(const y of [.72,2.52]){
      for(const j of [-1,1]){
        box(red,k*1.51,y+.54,j*2.13,.056,.065,3.04,boat);
        box(0xa86b36,k*.95,y+.36,j*1.92,.39,.104,2.2,boat);
        box(0x895434,k*1.16,y+.56,j*1.92,.07,.49,2.2,boat);
      }
      box(red,0,y+.52,k*3.68,3.04,.066,.062,boat);
      for(let j=-2;j<=2;j++)box(milk,j*.67,y+.26,k*3.68,.042,.52,.042,boat);
    }
    part('letter',0xf56c31,k*1.53,3.11,1.34,.28,.28,.32,boat).rotation.y=PI/2;
    label(kit,boat,'武汉关 ⇄ 中华路',k*1.565,2.33,0,2.56,'#194574').rotation.y=k*PI/2;
  }
  const ramp=group(1.66,.716,0,boat);
  box(0xbb9975,.35,0,0,.89,.062,1.15,ramp);
  let from=0,elapsed=0,active=false,upper=true;
  const duration=14;
  function nearest(){return ports.findIndex(d=>hypot(p.x-d.u,p.z-d.v)<1.65)}
  function update(dt){
    if(!active){
      const i=ports.findIndex(d=>hypot(p.x-d.u,p.z-d.v)<13);
      if(i>=0)from=i;
      elapsed=0;
    }else elapsed=Math.min(duration,elapsed+dt);
    const a=ports[from],b=ports[1-from],t=elapsed/duration,f=t*t*(3-2*t);
    boat.position.set(a.x+(b.x-a.x)*f,sea,a.z+(b.z-a.z)*f);
    // Ease away broadside, then hold a straight heading in open water.
    const heading=Math.atan2(ports[1].x-ports[0].x,ports[1].z-ports[0].z);
    const turn=(x,y)=>Math.atan2(sin(y-x),cos(y-x));
    const blend=x=>x*x*(3-2*x);
    const away=blend(Math.min(1,f*4)),alongside=blend(Math.max(0,4*f-3));
    boat.rotation.y=a.yaw+turn(a.yaw,heading)*away+turn(heading,b.yaw)*alongside;
    ramp.visible=t===0||t===1;
    if(active)p.copy(boat.position);
  }
  update(0);
  const look=new kit.T.Quaternion();
  return {
    get active(){return active},update,
    reset(){active=false;update(0)},
    action(){
      if(!active)return nearest()<0?'':'登船去'+ports[1-nearest()].name;
      return elapsed===duration?'下船':upper?'去下层':'去上层';
    },
    hint:()=>active?'轮渡 · '+ports[from].name+' → '+ports[1-from].name:'',
    interact(){
      if(!active){from=nearest();upper=active=true;update(0);return 0}
      else if(elapsed<duration)upper=!upper;
      else{
        const d=ports[1-from];
        active=false;
        p.set(d.u,sea+.79,d.v);
        body.rotation.y=d.yaw+PI;
        update(0);
        return d.yaw;
      }
    },
    frame(camera){
      const {x,z}=boat.position;
      camera.position.set(x,sea+(upper?3.74:1.93),z);
      look.copy(camera.quaternion);
      camera.lookAt(-40,sea+4,32);
      camera.quaternion.multiply(look);
      body.visible=false;
    }
  };
}
