import {hikes,elevation} from './ring.js';
import {label} from './shop-sign.js';
import {contains,parcels} from './layout.js';
import {streets} from './streets.js';

const {cos,sin,hypot,abs,PI,atan2}=Math;
const granite=0x88877c,sand=0xdac69e,iron=0x314741,oak=0xb07c49;
const trail=hikes[3];
const ridge=parcels.find(p=>p.id==='W10').outline;
const turns=[[48.76,67.16,6],[48.76,68.76,6.56],[52.6,68.76,8.21],[52.6,72,9.56],[48.5,72,11.12]];
const pad=.71;
const flights=turns.slice(1).map(([u,v,top],i)=>{
  const [x,z,base]=turns[i],d=hypot(u-x,v-z);
  const dx=(u-x)/d,dz=(v-z)/d,start=i?pad:0,length=d-start-pad;
  return {x,z,base,dx,dz,start,length,rise:top-base};
});
const clamp=t=>Math.min(1,Math.max(0,t));

// All heights are in the same datum as the hiking trail. Keep the raised
// steps isolated from the adjacent hillside except at their lower landing.
// Flatten the last tread at each turn so adjacent flights meet on a landing.
const approaches=trail.slice(1).map(([u,v,h],i)=>{
  const [x,z,y]=trail[i],length=hypot(u-x,v-z);
  const start=i ? .74 : 0,end=i===trail.length-2?length:length-.74;
  const grade=s=>y+(h-y)*clamp((s-start)/(end-start));
  return {x,z,u,v,h,dx:(u-x)/length,dz:(v-z)/length,length,start,end,grade};
});
// Recess only the rendered turf below the stone landings. The surveyed
// contours and the rest of the lake circuit stay untouched.
export function westTurf(x,z,h){
  if(z<57||z>67.16||x<41||x>58)return h;
  for(const f of approaches){
    const s=clamp(((x-f.x)*f.dx+(z-f.z)*f.dz)/f.length)*f.length;
    const d=hypot(x-f.x-s*f.dx,z-f.z-s*f.dz);
    if(d<1.25)h=Math.min(h,f.grade(s)-.07+Math.max(0,d-.81));
  }
  return h;
}
function surface(x,z){
  if(z<57||z>74||x<41||x>58)return;
  if(z<67.16){
    let best=.84,level;
    for(const f of approaches){
      const s=clamp(((x-f.x)*f.dx+(z-f.z)*f.dz)/f.length)*f.length;
      const d=hypot(x-f.x-s*f.dx,z-f.z-s*f.dz);
      if(d<best){
        best=d;
        level=f.grade(s);
      }
    }
    return level;
  }
  if(z>73.75||x<45.28||x>54.03)return;
  if(x>=46.34&&x<=48.5&&abs(z-72)<.87)return 11.12;
  for(const f of flights){
    const u=x-f.x,v=z-f.z,s=u*f.dx+v*f.dz;
    if(abs(u*f.dz-v*f.dx)>.55||s<-(f.start ? .55 : 0)||s>f.start+f.length+.55+pad)continue;
    return f.base+f.rise*clamp((s-f.start)/f.length);
  }
  return null;
}

function approach(kit,root){
  const {box,cyl,rod}=kit;
  for(let i=1;i<trail.length;i++){
    const {x,z,u,v,h,length,dx,dz,start,end,grade}=approaches[i-1];
    const y=trail[i-1][2];
    const turn=-atan2(dz,dx),n=Math.ceil(abs(h-y)/.143),run=(end-start)/n;
    for(let j=0;j<n;j++){
      const s=start+(j+.5)*run,a=x+s*dx,b=z+s*dz,H=grade(s);
      box([0xc9b799,0xbead94,0xd6c3a5][j%3],a,H-.108,b,run+.009,.45,1.59,root).rotation.y=turn;
      for(const side of [-1,1]){
        box(granite,a+side*.835*dz,H-.122,b-side*.835*dx,run+.014,.56,.122,root).rotation.y=turn;
      }
    }
    // Breaks at the landings let visitors turn or join the overlook spur.
    const side=i===2?1:-1;
    let prev;
    for(let j=0;j<=4;j++){
      const s=1.09+j*(length-2.18)/4;
      const a=x+s*dx+side*.816*dz,b=z+s*dz-side*.816*dx,H=grade(s);
      cyl(iron,a,H+.492,b,.05,.941,.05,root);
      if(prev){
        rod(oak,prev,[a,H+.949,b],.055,root);
        rod(iron,[prev[0],prev[1]-.416,prev[2]],[a,H+.533,b],.019,root);
      }
      prev=[a,H+.949,b];
    }
    if(i<trail.length-1){
      cyl(granite,u,h-.193,v,.997,.504,.997,root);
      cyl(sand,u,h+.084,v,.98,.072,.98,root);
    }
  }
}

function lookout(kit,root){
  const {box,cyl,rod,rock}=kit;
  function rail(a,b){
    for(const [x,y,z] of [a,b])cyl(iron,x,y+.47,z,.052,1,.052,root);
    for(const h of [.46,.91]){
      rod(h>.5?oak:iron,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],h>.5 ? .054 : .024,root);
    }
  }
  for(const [i,f] of flights.entries()){
    const {x,z,dx,dz,length,rise,start,base}=f;
    const count=Math.ceil(rise/.146),depth=length/count;
    const at=(s,h,w)=>[x+s*dx+w*dz,h,z+s*dz-w*dx];
    for(let j=0;j<count;j++){
      const s=start+(j+.5)*depth,H=base+rise*(j+.5)/count;
      const [a,,b]=at(s,H,0);
      box(granite,a,(H+3)/2,b,depth,H-3,1.59,root).rotation.y=-atan2(dz,dx);
      box(j%2?sand:0xc8bda4,a,H+.052,b,depth+.008,.14,1.62,root).rotation.y=-atan2(dz,dx);
    }
    for(const w of [-.735,.735])rail(at(start,base,w),at(start+length,base+rise,w));
    const [a,b,H]=turns[i+1];
    if(i<3){
      box(granite,a,(H+3)/2,b,1.43,H-3,1.43,root);
      box(sand,a,H+.052,b,1.45,.14,1.45,root);
      rail([a+pad*dx,H,b+pad*dz],[a+pad*dx+pad*dz,H,b+pad*dz-pad*dx]);
    }
  }
  // Split granite crags frame the view west, with a dark seam between strata.
  for(const [x,z,y,w,h,d] of [
    [47.1,69.52,6.9,1.64,2.84,1.69],[47.42,69.91,9.65,1.67,2.17,1.16],
    [46.19,69.53,11.51,1.08,2.38,.92],[45.7,69.9,12.71,.79,1.49,.89],
    [46.35,73.77,8.32,1.93,4.37,1.16],[46.21,73.78,12.04,1.02,1.72,.78],
    [48.51,73.56,7.22,2.52,4.11,1.07],[51.32,73.48,6.81,2.24,3.74,1.18],
    [53.55,72.89,6.43,1.13,3.68,1.73],[53.63,69.57,5.79,1.14,3.24,1.94],
    [50.36,70.32,7.34,1.82,2.67,1.16],[51.58,70.27,8.38,.75,1.78,.99],
    [47.1,71.87,6.53,2.38,4.53,1.79]
  ]){
    const crag=rock(y>10?0xa29b83:0x78786b,x,y,z,w,h,d,root);
    crag.rotation.y=x;
    if(y>6.6)rock(0x748c45,x,y+.72*h,z,w*.86,.37,d*.87,root);
  }
  box(granite,47.48,10.814,72,3.45,.61,2.27,root);
  for(let j=0;j<7;j++)box(j%2?sand:0xd4bc91,45.986+j*.5,11.16,72,.492,.16,2.29,root);
  for(const z of [70.96,73.04])rail([46,11.12,z],[49.13,11.12,z]);
  rail([46,11.12,70.96],[46,11.12,73.04]);
  // A pair of windswept pines clings to the sheltered face.
  for(const [x,y,z,k] of [[50.42,9.26,70.12,1],[46.93,8.42,68.37,-1],[54.13,7.56,71.9,1]]){
    rod(0x66462e,[x,y,z],[x+.37*k,y+1.32,z],.115,root);
    for(let i=0;i<3;i++){
      const u=x+k*(i%2?-.42:.86),h=y+1.54+i*.36;
      rod(0x66462e,[x+.34*k,y+1.14,z],[u,h,z+.22*i],.066,root);
      rock(i===1?0x42813d:0x265c44,u,h,z+.22*i,.94,.394,.82,root);
    }
  }
  for(const [x,z,h] of [[48.09,68.91,6.56],[53.25,68.44,8.21],[53.21,72.43,9.56],[49.04,72.99,11.12]]){
    cyl(iron,x,h+.552,z,.074,.96,.074,root);
    cyl('!#ffd58e',x,h+1.096,z,.099,.196,.099,root);
    cyl(iron,x,h+1.22,z,.142,.061,.142,root);
  }
  // Brass sight along the parapet.
  box(iron,46.08,12.136,72,.22,.14,.84,root);
  for(const z of [71.87,72.13]){
    rod(0xcc974f,[46.28,12.36,z],[45.84,12.3,z-.09],.094,root);
    rod(iron,[46.34,12.37,z+.014],[46.275,12.36,z],.078,root);
    rod(0x5a9eac,[46.351,12.371,z+.016],[46.34,12.37,z+.014],.056,root);
  }
  cyl(iron,46.07,12.211,72,.063,.25,.063,root);
}

function woodland(kit,root,walls){
  const {rock,cyl,rod}=kit;
  let seed=34;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const lines=streets.flatMap(({points,width})=>points.slice(1).map(([x,z],i)=>{
    const [a,b]=points[i],dx=x-a,dz=z-b;
    return {a,b,dx,dz,width,inv:1/(dx*dx+dz*dz)};
  })).filter(({a,b,dx,dz})=>Math.max(b,b+dz)>54&&Math.min(a,a+dx)<65);
  function near(x,z,r){
    return lines.some(({a,b,dx,dz,width,inv})=>{
      const u=x-a,v=z-b,t=clamp((u*dx+v*dz)*inv);
      return hypot(u-t*dx,v-t*dz)<r+width/2;
    });
  }
  for(let i=0;i<500;i++){
    const x=24+37*random(),z=58+18*random();
    if(!contains(ridge,x,z)||x>44&&x<55&&z>66||near(x,z,.84))continue;
    const y=elevation(x,z);
    if(i<130){
      const h=1.8+random()*2.32;
      cyl(0x634738,x,y+.34*h,z,.086,.91*h,.143,root);
      for(let k=0;k<3;k++){
        const a=k*2.4+i,u=x+.617*sin(a),v=z+.617*cos(a);
        rod(0x69503b,[x,y+.54*h,z],[u,y+.8*h,v],.056,root);
        rock([0x336742,0x638832,0x235e45,0x749741,0xa7ad42][i%5],u,y+(.73+.1*k)*h,v,1.08,.866,1.04,root);
      }
      walls.push([x,z,.123,.123,y+h]);
    }else{
      const r=.19+.61*random();
      rock([0x73963d,0x547c41,0x92917f,0x82933c][i%4],x,y+.124,z,r,r*.86,r,root);
      if(i%9===0)for(let j=-1;j<=1;j++)rock(j?0xf69482:0xe64b66,x+j*.149,y+r*.87,z,.144,.176,.135,root);
    }
  }
}

export function westRidge(kit,walls,body){
  const root=kit.group();
  root.name='磨山西岭';
  approach(kit,root);
  lookout(kit,root);
  woodland(kit,root,walls);
  for(const [x,z,angle,text] of [[45.24,57.05,1.01,'磨山西岭'],[47.34,66.42,-2.38,'望江 ↗']]){
    const y=elevation(x,z);
    kit.cyl(iron,x,y+.83,z,.064,1.66,.064,root);
    kit.box(oak,x,y+1.52,z,1.82,.53,.086,root).rotation.y=angle;
    label(kit,root,text,x+.052*sin(angle),y+1.52,z+.052*cos(angle),1.76,'#315541').rotation.y=angle;
  }
  let viewing=false;
  return {
    trail,turns,surface,
    reset(){viewing=false},
    action(){
      const {x,z,y}=body.position;
      if(viewing)return '收起望远镜';
      if(x<48.55&&x>46&&abs(z-72)<.85&&y>11)return '远眺长江大桥';
    },
    interact(){viewing=!viewing},
    frame(camera){
      if(viewing){
        camera.position.set(45.79,12.4,71.75);
        camera.fov=Math.min(65,23/Math.min(1,camera.aspect));
        camera.updateProjectionMatrix();
      }else if(body.position.z>=67.16&&surface(body.position.x,body.position.z)!=null){
        camera.position.copy(body.position);
        camera.position.y+=1.34;
      }else return false;
      body.visible=false;
      return true;
    }
  };
}
