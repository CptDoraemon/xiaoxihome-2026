import {trailSign} from './trail-signs.js';
import {wood,steel} from './palette.js';
const {PI,sin,cos,abs,hypot,min,max}=Math;
// Valley-local x, deck height, z. Adjacent paths share their junctions.
// Opposite banks just upstream of the horseshoe. The guardian meshes
// and Lumi's seven flights share a local floor at -3.
export const guards={lumi:[-162.5,44],lulu:[-269.5,44]};
export const bankDeck=19,guardianRise=bankDeck+3;
const [lx,lz]=guards.lumi;
export const pad={x:-146,z:6,y:5.7,r:6.5};
// Square, level T junction. The branch starts at the open side, not
// underneath the approach planks. Ease both ends of the climb.
const halfWidth=1.39,spur=[-162,1.5,8];
const entry=[spur[0],spur[1],spur[2]-halfWidth],exit=[spur[0],spur[1],spur[2]+halfWidth];
const ramp=Array.from({length:9},(_,i)=>{
  const t=i/8,x=spur[0]+halfWidth;
  const ease=t<.2?t*t/.4:t>.8?.8-(1-t)**2/.4:t-.1;
  return [x+(pad.x-7.35-x)*t,spur[1]+(pad.y-spur[1])*ease/.8,
    spur[2]+(pad.z-spur[2])*t*t*(3-2*t)];
});
const seam=[pad.x-6.6,pad.y,pad.z];
const ridge=[-274,18,27];
const fork=[-180,-5,-6],east=[-175,-5.6,-6],west=[-257,-3.5,-6];
const branches=['Mist walk','Mountain lookout','Lumi approach','Lulu lookout'];
const ends=['Mist walk','Mountain lookout','Forest trail','Lulu lookout'];
export const trails={
  'Cliff walk':[[-161.9,-7.5,-12.28],[-161.9,-7.5,-6],[-169,-6.3,-6],east,fork],
  'Lumi approach':[east,[-175,-5.6,-3.8],[-171,-3.4,1],[-164,-.4,4],
    entry,spur,exit,[-165,4.1,12],[-170,6.7,15],[-170,8.6,19],
    [-165,11.5,23],[-162,13.6,27],[-163,15.4,31],
    [lx-1,bankDeck,37],[lx-1,bankDeck,lz-4.5]],
  'Helipad trail':[...ramp,seam],
  'Lulu lookout':[ridge,[-274,18,29],[-277,19.4,31],[-283,22.7,32],
    [-287,24.3,33],[-287.2,25,31],[-287.5,25,22]],
  'Mist walk':[fork,[-180,-6.5,3],[-187,-9,12],[-188,-10.4,20],[-195,-11.4,27],[-195,-11.4,35]],
  'Suspension bridge':Array.from({length:37},(_,i)=>[-180-2*i,-5-2.1*sin(PI*i/36),-6]),
  'Forest trail':[[-252,-5,-6],west,[-261,-2,-6],[-268,1,-12],[-280,5,-12],[-287,7,-6],[-287,10,4],[-281,13,12],[-281,16,21],[-276.8,18,27],ridge,[-269,18,27]],
  'Mountain lookout':[[-287,10,4],[-288.5,10,4],[-297,14,4],[-306,18,-3],[-306,22,-14],[-300,26,-22],[-290,29,-25],[-286,29,-25]]
};
const stops={
  'Helipad':[pad.x-3.7,pad.z,-PI/2,pad.y],
  'Lulu lookout':[-287.48,22.8,-2.34,25],
  'Mist walk':[-195,34,2.55,-11.4],
  'Suspension bridge':[-216,-6,-PI,-7.1],
  'Forest trail':[-280,-12,2.28,5],
  'Falls overlook':[-269.5,27,-1.98,18],
  'Mountain lookout':[-286.5,-25,-2.21,29]
};
const segments=[];
for(const [name,line] of Object.entries(trails)){
  for(let i=1;i<line.length;i++){
    const [x,h,z]=line[i-1],[u,y,v]=line[i];
    const length=hypot(u-x,v-z);
    segments.push({x,h,z,dx:u-x,dz:v-z,dy:y-h,length,name,
      end:i===line.length-1&&ends.includes(name),
      bridge:name==='Suspension bridge'});
  }
}
function sample(x,z,fn){
  for(const s of segments){
    if(abs(x-s.x)>s.length+6||abs(z-s.z)>s.length+6)continue;
    const t=max(0,min(1,((x-s.x)*s.dx+(z-s.z)*s.dz)/(s.length*s.length)));
    const r=hypot(x-s.x-t*s.dx,z-s.z-t*s.dz);
    if(r<6)fn(s,r,s.h+t*s.dy,((x-s.x)*s.dx+(z-s.z)*s.dz)/s.length);
  }
}
export function walkways(api,parent){
  const {T,rod,box,rock,group}=api;
  const deck=group(0,0,0,parent);
  deck.name='Niagara footpaths';
  const lamp='!#ffe299',cable=0x403948;
  const planks=[],colors=[];
  // Miter the deck across bends, with a clear rail opening at each fork.
  for(const [name,line] of Object.entries(trails)){
    const bridge=name==='Suspension bridge';
    const joints=line.map(([x,y,z],i)=>{
      if(line[i]===entry||line[i]===exit)return k=>[x-k*halfWidth,y,z];
      if(line[i]===ramp[0])return k=>[x,y,z+k*halfWidth];
      // The deck is a 16-sided cylinder. Match both facets at its west vertex.
      if(line[i]===seam)return k=>[x+abs(k)*halfWidth*Math.tan(PI/16),y,z+k*halfWidth];
      const axis=(a,b)=>Math.atan2(b[2]-a[2],b[0]-a[0]);
      const a=i?axis(line[i-1],line[i]):axis(line[i],line[i+1]);
      const b=i===line.length-1?a:axis(line[i],line[i+1]);
      const d=Math.atan2(sin(b-a),cos(b-a))*.5;
      const w=(bridge?1.22:halfWidth)/cos(d);
      return k=>[x-k*w*sin(a+d),y,z+k*w*cos(a+d)];
    });
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i],span=hypot(b[0]-a[0],b[2]-a[2]),n=Math.ceil(span/.49);
      function point(f,k,h=0){
        const l=joints[i-1](k),r=joints[i](k);
        return l.map((v,j)=>v+(r[j]-v)*f+(j===1?h:0));
      }
      for(let j=0;j<n;j++){
        const a=j/n,b=(j+1)/n;
        const tint=new T.Color((j+i)%2?0xd38a4b:0xe7ab65);
        const board=(l,r)=>{
          const corners=[point(a,l),point(b,l),point(b,r),point(a,r)];
          if((name==='Cliff walk'||branches.includes(name))&&i===1)
            for(const v of corners)v[1]-=.027;
          for(const id of [0,1,2,0,2,3]){
            planks.push(...corners[id]);
            colors.push(tint.r,tint.g,tint.b);
          }
        };
        if(line[i]===seam){board(-1,0);board(0,1)}
        else board(-1,1);
      }
      for(const k of [-1,1]){
        // Open both sides of each junction, including the continuation
        // across the suspension bridge, keeping the outer rail continuous.
        if(name==='Lumi approach'&&k===-1&&(a===spur||b===spur))continue;
        const gap=p=>k===-1&&(name==='Cliff walk'||bridge||name==='Forest trail')&&
          (p===east||p[0]===fork[0]&&p[2]===fork[2])||
          k===1&&name==='Forest trail'&&(p===ridge||p[0]===-287&&p[2]===4);
        const branch=branches.includes(name);
        const start=i===1&&branch?1.5/span:gap(a)?1.55/span:0;
        const to=gap(b)?1-1.55/span:1;
        if(start>=to)continue;
        for(const h of [-.13,.82]){
          const l=point(start,k,h),r=point(to,k,h);
          rod(h<0?wood:bridge?cable:0xb96431,l,r,h<0?.15:.056,deck);
        }
        if(b===seam){
          const [x,y,z]=point(1,k);
          box(wood,x,y+.36,z,.13,1.06,.13,deck);
          box(lamp,x,y+.92,z,.16,.12,.16,deck);
        }
        if(name==='Helipad trail'&&i%2===0)continue;
        const count=Math.ceil(span/2.75);
        for(let j=0;j<count;j++){
          const f=j/count;
          if((j===0&&a===exit&&k===-1)||f<start||f>to)continue;
          const [x,y,z]=point(f,k);
          box(wood,x,y+.36,z,.13,1.06,.13,deck);
          if((j+i)%3===0)box(lamp,x,y+.92,z,.16,.12,.16,deck);
          if(!bridge&&j%2===0)rod(wood,[x,y-.1,z],[x,-16.1,z],.135,deck);
        }
        if(bridge&&i>1&&i<36){
          // Terminate the main cables at the two inset towers.
          const height=t=>1.16+6.54*(1-4*t*(1-t));
          const l=point(0,k,height((i-1)/36)),r=point(1,k,height(i/36));
          rod(cable,l,r,.071,deck);
          if(i>2)rod(steel,point(0,k,.8),l,.031,deck);
        }
      }
    }
    if(ends.includes(name)){
      const [x,y,z]=line.at(-1);
      const across=name==='Mist walk'||name==='Lulu lookout';
      box(wood,x,y+.8,z,across?2.87:.13,.12,across?.13:2.87,deck);
      for(const k of [-1,1])box(wood,x+(across?1.36*k:0),y+.35,z+(across?0:1.36*k),.13,1,.13,deck);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(planks,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  mesh.receiveShadow=true;
  deck.add(mesh);
  for(const x of [-182,-250]){
    for(const side of [-1,1]){
      box(wood,x,-8,-6+side*1.37,.45,21,.45,deck);
      box(lamp,x,2.58,-6+side*1.37,.45,.18,.45,deck);
      rock(steel,x,-14.5,-6+side*1.47,1.4,2.7,1.4,deck);
    }
    box(wood,x,1.97,-6,.47,.44,3.88,deck);
  }
  // Faces angle toward visitors arriving from the station and the bridge.
  for(const [label,x,y,z,yaw,width] of [
    ['Helipad ←',-163.7,2.85,8.7,PI*.94,1.55],
    ['Bridge ↑',-164,-5.82,-7.37,PI/3,1.28],
    ['Mist Walk ↖',-178.35,-3.81,-4.53,PI*.81,1.56],
    ['Lumi · Helipad ↖',-173.33,-4.23,-4.49,PI*.86,1.92],
    ['Lulu ↗',-272.55,19.38,29.3,PI*1.16,1.1],
    ['Forest · Lulu ↑',-253.8,-3.58,-7.38,PI*.29,1.72],
    ['Lookout →',-285.58,10.86,2,PI*1.27,1.42]
  ])trailSign(api,deck,label,x,y,z,yaw,width);
  function locate(x,z,y){
    const r=hypot(x-pad.x,z-pad.z);
    const threshold=x<pad.x&&abs(z-pad.z)<1.02&&x>=seam[0]&&x<pad.x-5;
    if((threshold||r<pad.r-.1)&&abs(y-pad.y)<.49){
      if(r<2.3||(abs(x-pad.x)<1.35&&z>pad.z)||hypot(x-pad.x-4,z-pad.z+4.3)<.5||
        hypot(x-pad.x+5.66,z-pad.z-1.75)<.5)return;
      return {name:'Helipad',h:pad.y};
    }
    let best=Infinity,hit;
    sample(x,z,(s,r,h,along)=>{
      if(s.end&&along>s.length-.27)return;
      if(r<best&&r<(s.bridge?.92:1.02)&&abs(h-y)<.49){
        best=r;
        hit={h,name:s.name};
      }
    });
    return hit;
  }
  return {
    stops,locate,deck,
    clear(x,z,margin){
      if(hypot(x-pad.x,z-pad.z)<pad.r+margin)return false;
      let clear=true;
      sample(x,z,(s,r)=>{if(r<margin)clear=false});
      return clear;
    },
    cut(x,z,h){
      const gap=hypot(x-pad.x,z-pad.z)-pad.r;
      h=min(h,pad.y-.65+max(0,gap-1)*.65);
      sample(x,z,(s,r,y)=>{
        if(s.bridge||s.name==='Mist walk'||s.name==='Cliff walk'||r>5)return;
        const w=min(1,max(0,(5-r)/2.15));
        h=h+(y-.87-h)*w;
      });
      sample(x,z,(s,r,y)=>{
        if(r<3.3)h=min(h,y-1.28);
      });
      return h;
    }
  };
}
