import {metro} from './streets.js';
import {label} from './shop-sign.js';

const {PI}=Math;
const teal=0x158c92,silver=0xc6d2d5,navy=0x21384e,light='!#eeffff';
export const pitch=10.96;
export const doors=[-2.68,2.68,pitch-2.68,pitch+2.68];

// Both coaches and the landing screens share an absolute door grid.
export function train(kit,scene){
  const {box,group,rod,cyl}=kit,car=group(0,0,0,scene);
  car.name='三站线';
  const wings=[-1,1].map(()=>group(0,0,0,car));
  const maps=metro.map(()=>group(0,0,0,car));
  const dots=metro.map(()=>group(0,0,0,car));
  const heads=[-1,1].map(()=>group(0,0,0,car));
  const trim=group(0,0,0,car);
  const posters=['老汉口  |  过早去','东湖绿道  |  樱花季','民众乐园  |  环艺电影城','江汉路  |  新华书店'];
  for(const x of [0,pitch]){
    box(0x627886,x,-.07,0,10.74,.14,2.62,car);
    box(0xf4f6ed,x,2.76,0,10.74,.14,2.62,car);
    for(const k of [-1,1]){
      box(light,x,2.66,k*.72,10.48,.063,.18,car);
      if(k===1)box(navy,x,2.625,0,10.66,.046,.122,car);
      for(const [u,w] of [[-4.445,1.85],[0,3.64],[4.445,1.85]]){
        const b=x+u,z=k*1.23,priority=u!==0;
        box(silver,b,.57,z,w,1.13,.13,car);
        box(silver,b,2.37,z,w,.68,.13,car);
        for(const a of [-1,1])box(silver,b+a*(w/2-.06),1.58,z,.12,.94,.13,car);
        for(const h of [.55,.8])box(teal,b,h,k*1.31,w,.115,.05,car);
        box(priority?0xe89247:teal,b,.51,k*.92,w-.12,.16,.55,car);
        box(priority?0xffb657:0x46b5b4,b,.82,k*1.13,w-.12,.55,.11,car);
        for(let j=-2;j<=2;j++)box(navy,b+j*w*.15,.6,k*.941,.019,.019,.51,trim);
        if(!u){
          label(kit,trim,posters[(x?2:0)+(k>0?1:0)],b,2.34,k*1.146,2.27,x?'#9b3c22':'#136560','#fff3b2',101).rotation.y=k>0?PI:0;
          for(const a of [-1,1])rod(silver,[b+a*1.67,.05,k*.614],[b+a*1.67,2.36,k*.54],.034,car);
        }else if(Math.sign(u)===(x?1:-1)){
          label(kit,trim,'爱心专座',b,2.31,k*1.146,1.17,'#ad4620').rotation.y=k>0?PI:0;
        }
      }
      rod(silver,[x-5.25,2.36,k*.54],[x+5.25,2.36,k*.54],.034,car);
      for(let j=-6;j<=6;j++){
        const u=x+j*.76;
        rod(teal,[u,2.36,k*.54],[u,2.12,k*.54],.025,car);
        for(const a of [-1,1])rod(teal,[u,2.12,k*.54],[u+.101*a,1.94,k*.54],.021,car);
        box(teal,u,1.94,k*.54,.21,.042,.04,car);
      }
      for(const a of [-1,1]){
        const u=x+a*2.68;
        box(silver,u,2.45,k*1.23,1.73,.49,.13,car);
        for(const [i,m] of metro.entries()){
          const line=metro.map((t,j)=>j===i?'● '+m.name:t.name).join(' — ');
          label(kit,maps[i],line,u,2.46,k*1.146,1.94,'#11636c','#fffbd0',88).rotation.y=k>0?PI:0;
          box('!#ffba42',u-k*(i-1)*.62,2.263,k*1.126,.35,.043,.022,dots[i]);
        }
        for(const [j,side] of [-1,1].entries()){
          const door=k===1?wings[j]:car,b=u+side*.43,z=k*1.386;
          for(const [y,h] of [[.5,1],[2.07,.26]])box(silver,b,y,z,.84,h,.068,door);
          for(const r of [-1,1])box(navy,b+r*.37,1.47,z,.1,.94,.072,door);
          for(const y of [.55,.8])box(teal,b,y,z,.84,.115,.09,door);
        }
      }
    }
    const s=x?1:-1,n=x+s*5.35;
    box(navy,n,1.35,0,.13,2.71,2.61,car);
    cyl(0xce392b,n-s*.19,.44,.61,.091,.61,.091,trim);
    box(navy,n-s*.19,.77,.61,.19,.066,.054,trim);
    box(teal,n+s*.48,.57,0,1.07,1.21,2.59,car);
    box(0x172a3e,n+s*.4,1.788,0,.917,1.248,2.53,car).rotation.z=s*.19;
    box(silver,n+s*.309,2.538,0,.78,.29,2.59,car);
    for(const k of [-1,1]){
      box('!#fff7ce',n+s*1.03,.698,k*.862,.071,.172,.521,car);
      if(k===1)box(navy,n+s*1.034,.212,0,.085,.185,2.39,car);
    }
    for(const [j,h] of heads.entries()){
      label(kit,h,'M  '+metro[j*2].name,n+s*.908,2.103,0,1.44,'#0b2025','#ffbd4c').rotation.y=s*PI/2;
    }
  }
  for(const k of [-1,1])box(navy,pitch/2,1.34,k*.92,.24,2.7,.081,car);
  for(const y of [-.06,2.754])box(navy,pitch/2,y,0,.23,.122,1.9,car);
  function set(i,open,dir=1,next=-1,t=0,inside=true){
    wings[0].position.x=-open*.84;wings[1].position.x=open*.84;
    trim.visible=inside;
    maps.forEach((m,j)=>m.visible=inside&&i===j);
    dots.forEach((m,j)=>m.visible=inside&&j===next&&(t%1<.67));
    heads[0].visible=dir<0;heads[1].visible=dir>0;
  }
  return {car,set};
}
