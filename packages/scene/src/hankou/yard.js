// Metres, north is -Z. Rendering, navigation and hits share this layout.
export const blocks=[];
function put(kind,x,z,w,d,h,color,base=0){
  blocks.push({kind,x,z,w,d,h,color,base,l:x-w/2,r:x+w/2,n:z-d/2,s:z+d/2,top:base+h});
}
const brick=0xb75839,wood=0xcb8843;
export const walkHeight=3.8;
for(const s of [-1,1]){
  put('wall',s*48,0,.6,68,3,brick);
  put('wall',0,s*34,96,.5,s<0?1.03:3,0x747472);
  for(const [x,w] of [[-17.5,9],[0,11],[17.5,9]])put('hall',x,s<0?-20:8,w,.62,8,brick);
  for(const [z,d] of [[-14.5,11],[2.5,11]])put('hall',22*s,z,.62,d,8,brick);
  for(const z of [-20,8])for(const x of [-9.25,9.25])put('lintel',x,z,7.5,.65,3,brick,5);
  put('lintel',22*s,-6,.65,6,3,brick,5);
  put('stair',18*s,-8.75,3,7.5,walkHeight,0x475360);
  for(const x of [6,15])put('column',x*s,-14,.42,.42,walkHeight,0x364253);
  for(const z of [-14,6])put('wall',39*s,z,17,.6,3.1,brick);
  for(const z of [-10.5,2.5])put('wall',29*s,z,.62,6.4,3.1,brick);
  put('shed',44*s,-6,6,10,4.1,s>0?brick:0x527974);
  put('wall',35*s,21,10,.54,2.6,brick);
  put('wall',30*s,18,.56,6,2.6,brick);
  put('wall',42*s,10.5,10,.57,2.8,brick);
  put('container',36*s,-30,10,3.1,3,0x3970a8);
  put('container',31*s,-25,8,3.2,3.2,0xc8522f);
  put('container',41*s,-21,3.2,8,3,0x46769c);
  for(const z of [-30,-24])put('crane',s*10,z,1,1,10,0xf6b323);
  for(const x of [8,25,42])put('pier',x*s,26,1.65,2,6,0x978f83);
  put('crate',s*31,-1.95,1.8,2.6,2.5,wood);
  put('crate',s*25.6,-6.32+s*.72,1.94,3.34,2.16,wood);
  put('drum',s*20.6,4.2,1.02,2.04,1.38,0xb33b27);
  put('drum',s*24,-16,1.02,2.04,1.38,0x275e87);
  put('crate',s*38,16,3.4,1.8,1.65,wood);
  put('crate',s*22,-28,3.6,2,2.2,wood);
  put('crate',s*18,17,3.6,3.6,1.68,wood);
  put('crate',s*14,29,3.4,2,2,wood);
}
// Break the uninterrupted sightline down the catwalk. Leave a wide
// centre lane and both stair landings unobstructed.
for(const side of [-1,1]){
  put('crate',side*10,-13.01,2.4,.9,1.54,wood,walkHeight);
  put('crate',side*4,-15.01,1.9,.9,1.24,wood,walkHeight);
}
put('deck',0,-14,39,3,.18,0x4c5662,walkHeight-.18);
for(const [x,z,w,d,h] of [
  [-17,-18,5,2,3.5],[0,-18,4,2,2],[15,-18,3,2,3],[-13,-6,4,2,2.1],
  [-12,-4,2,2,1.13],[-14,4,4,4,2.8],[-4,1,2,4,2.1],[-1,2,4,2,1.2],
  [3,-9,4,2,2.35],[11,-5,4,2,1.35],[17,3,2,4,2.5],[0,14,4,2,2],
  [-27,12,3,2,1.42],[1,25,2,3,2.42],[-5,-27,3,2,1.32]
])put('crate',x,z,w,d,h,wood);
put('truck',10,16,6,2.5,2.45,0x467355);
put('truck',39,2,5,2.4,2.32,0x396991);
put('tram',-38,-3,3.2,9,3.3,0xe3a44a);
put('fork',10,3,2.2,3.3,2.2,0xffad16);
put('booth',23,16,4,4,3.3,0xeac791);
// Fragile cargo sits on solid cover, outside the navigation grid.
export const props=blocks.filter(b=>b.kind==='crate'&&!b.base&&b.h<=1.42).map(b=>({
  kind:'crate',x:b.x,y:b.top+.31,z:b.z,w:.78,h:.62,d:.67
}));
for(const z of [-20,8])for(const side of [-1,1])for(let i=-2;i<=2;i++){
  props.push({kind:'glass',x:i*1.35,y:6.72,z:z+side*.34,w:1.22,h:1.25,d:.05});
}
export const starts=[[-34,-5],[-36,-20],[-35,15],[34,-5],[36,-20],[35,15]];
export const zone=(x,z)=>z< -20?'沿江码头':z>22?'桥下通道':z>8?'分拣场':Math.abs(x)<22?'转运仓库':x<0?'西站车场':'东装卸区';
export function floor(x,z,y){
  if(Math.abs(x)<=19.5&&z>=-15.5&&z<=-12.5&&y>3.2)return walkHeight;
  if(Math.abs(Math.abs(x)-18)<=1.5&&z>=-12.5&&z<=-5)return (-5-z)*walkHeight/7.5;
  return 0;
}
export function clear(x,z,y=0,r=.37,h=1.8){
  if(Math.abs(x)>47.5||Math.abs(z)>33.5)return false;
  for(const b of blocks){
    if(x+r<=b.l||x-r>=b.r||z+r<=b.n||z-r>=b.s||y>=b.top||y+h<=b.base)continue;
    if(b.kind==='deck'&&y>walkHeight-.32&&Math.abs(Math.abs(x)-18)<=1.5)continue;
    if(b.kind==='stair'&&floor(x,z,y)<=y+.28)continue;
    return false;
  }
  return true;
}
export function move(actor,dx,dz){
  const a=actor;
  for(const axis of [0,1]){
    const x=a.x+(axis?0:dx),z=a.z+(axis?dz:0);
    const ground=floor(x,z,a.y);
    if(ground>a.y+.31||!clear(x,z,Math.max(a.y,ground),.36,a.crouch?1.24:1.8))continue;
    a.x=x;a.z=z;
    if(ground>a.y||a.grounded&&ground>a.y-.32)a.y=ground;
  }
}
// Slab intersection with nonzero direction components supplied by the caller.
export function ray(x,y,z,ix,iy,iz,l,r,b,t,n,s){
  const x1=(l-x)*ix,x2=(r-x)*ix,y1=(b-y)*iy,y2=(t-y)*iy,z1=(n-z)*iz,z2=(s-z)*iz;
  const enter=Math.max(0,Math.min(x1,x2),Math.min(y1,y2),Math.min(z1,z2));
  return enter<=Math.min(Math.max(x1,x2),Math.max(y1,y2),Math.max(z1,z2))?enter:Infinity;
}
export function trace(x,y,z,dx,dy,dz,max=130){
  const ix=1/(dx||1e-9),iy=1/(dy||1e-9),iz=1/(dz||1e-9);
  let d=dy<0?Math.min(max,-y/dy):max;
  for(const b of blocks){
    if(b.kind==='stair'){
      for(let j=0;j<8;j++)d=Math.min(d,ray(x,y,z,ix,iy,iz,b.l,b.r,0,b.top*(8-j)/8,b.n+j*b.d/8,b.n+(j+1)*b.d/8));
    }else d=Math.min(d,ray(x,y,z,ix,iy,iz,b.l,b.r,b.base,b.top,b.n,b.s));
  }
  return d;
}
