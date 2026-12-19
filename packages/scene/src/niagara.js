import {parkSign,trailSign} from './trail-signs.js';
import {lulu,lumi} from './guardians.js';
import {mountains} from './highlands.js';
import {waterfall} from './waterfall.js';
import {walkways,guards,guardianRise,bankDeck} from './valley-trails.js';
import {cream,steel,wood} from './palette.js';

const {abs,sin,cos,hypot,PI}=Math;
const light='!#ffdf88';
const X=-174,Z=-17.5; // station balcony origin
const [gx,gz]=guards.lumi;

// Local +x faces the upper lake. Each flight and its collision strip use
// the same endpoints. At overlapping floors only accept a reachable step.
export function niagara(api){
  const {box,rod,cyl,group,paths}=api;
  const valley=gorge(api);
  lumi(api,gx,gz);
  lulu(api,...guards.lulu);
  let g=group(X,0,Z);
  g.name='Lumi trail';
  const terrace=[];
  let floors=terrace;
  function slab(x,y,z,w,d,color=wood){
    box(color,x,y-.1,z,w,.2,d,g);
  }
  function rail(a,b,n){
    for(const h of [.34,.75])rod(h>.5?0xe69748:wood,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.047,g);
    for(let i=0;i<=n;i++){
      const [x,y,z]=a.map((v,j)=>v+(b[j]-v)*i/n);
      box(wood,x,y+.36,z,.105,.83,.105,g);
      if(i%3===0)box(light,x,y+.81,z,.12,.065,.12,g);
    }
  }
  function stairs(a,b,y,rise,z,n,width=1.8,turn=false){
    for(let i=0;i<n;i++){
      const x=a+(b-a)*(i+.5)/n;
      slab(x,y+rise*(i+1)/n,z,abs(a-b)/n,width,i%2?0xd38b55:0xe4a36b);
    }
    for(const k of [.04-width/2,width/2-.04]){
      // Keep the centre clear where the narrow flight doubles back.
      const t=turn&&k<0?.73:1;
      rail([a,y,z+k],[a+(b-a)*t,y+rise*t,z+k],Math.ceil(n*t/4));
    }
    floors.push((u,v)=>abs(v-z)<=width/2-.25&&(u-a)*(u-b)<=0?y+rise*(u-a)/(b-a):null);
  }

  // Balcony projects from the station's west wall.
  for(let i=0;i<20;i++){
    const z=-4+(i+.5)*.3;
    slab(13.9,-7.5,z,4,.293,i%2?0xb86939:0xc78143);
  }
  for(const z of [-3.8,-1,1.8]){
    rod(wood,[12,-7.68,z],[15.8,-11,z],.16,g);
    box(wood,14,-7.82,z,4,.27,.27,g);
  }
  rail([12,-7.5,-4],[15.6,-7.5,-4],4);
  rail([12,-7.5,-4],[12,-7.5,2],6);
  // Fan the outer rim into the gorge, away from the return stairs.
  const rim=a=>[12.1+3.5*cos(a),-7.5,2+3.5*sin(a)];
  for(let i=0;i<24;i++){
    const a=i*PI/24,b=(i+1)*PI/24;
    if(i<9||i>=15)rail(rim(a),rim(b),1);
    if(i%4===0)rod(wood,[rim(a)[0],-7.68,rim(a)[2]],[15.8,-12,1.7],.13,g);
  }
  for(let i=0;i<18;i++){
    const v=3.5*(i+.5)/18;
    slab(12.1,-7.5,2+v,2*Math.sqrt(12.25-v*v),.191,i%2?0xc78143:0xb86939);
  }
  rail([8.6,-7.5,2],[12,-7.5,2],4);
  // Focus beyond the near headland and the walkway beneath the lens.
  const sx=10,sz=2.6,aim=-.73;
  const clearScope=(u,v)=>hypot(u-sx,v-sz)>.39;
  const telescope={label:'View the falls',eye:[X+sx,-6.33,Z+sz],yaw:PI+aim,pitch:-.13,fov:32,near:43};
  floors.push((u,v)=>v>=1.75&&hypot(u-12.1,v-2)<3.25&&
    (u>=12.22||v>=2.22)&&clearScope(u,v)?-7.5:null);
  box(wood,14,-7.12,-3.45,1.9,.12,.5,g);
  box(wood,14,-6.87,-3.7,1.9,.55,.08,g);
  for(const x of [13.3,14.7])box(steel,x,-7.34,-3.45,.13,.35,.4,g);
  cyl(steel,sx,-7,sz,.09,1,.09,g);
  const barrel=d=>[sx+d*sin(aim),-6.38+d*.13,sz+d*cos(aim)];
  rod(steel,barrel(-.28),barrel(.38),.15,g);
  rod(cream,barrel(.38),barrel(.45),.17,g);
  trailSign(api,g,'← Lumi',12.09,-6.16,-2.55,PI/2,1.08);
  floors.push((u,v)=>u>=12&&u<=15.6&&v>=-3.78&&v<=2.01&&
    (u<15.42||abs(v+1)<1.65)&&u>12.2&&
    !(v< -2.96&&abs(u-14)<1.21)&&clearScope(u,v)?-7.5:null);
  // Turn the door, stairs and summit together to face the bridge.
  g=group(gx,guardianRise,gz);
  g.name='Lumi stairs';
  g.rotation.y=PI/2;
  floors=[];
  slab(3.25,-3,-1,2.5,1.8);
  floors.push((u,v)=>u>=2&&u<=4.5&&abs(v+1)<=.65?-3:null);
  for(const z of [-1.86,-.14])rail([2,-3,z],[4.5,-3,z],3);
  const rise=2.6,top=17.32,landing=-3+6*rise;
  for(let i=0;i<6;i++){
    const k=i%2?1:-1,y=-3+rise*i,h=y+rise;
    stairs(-2*k,2*k,y,rise,k,15,1.8,i===5);
    slab(2.75*k,h,0,1.5,3.8);
    floors.push((u,v)=>u*k>=2&&u*k<=3.24&&abs(v)<=1.65&&
      (u*k>=2.21||abs(abs(v)-1)<=.65||(i===5&&abs(v)<=.34))?h:null);
    rail([3.43*k,h,-1.87],[3.43*k,h,1.87],4);
    for(const side of [-1,1])rail([2*k,h,side*1.87],[3.43*k,h,side*1.87],2);
    box(steel,k*3.46,h+1.46,0,.21,.53,.24,g);
    box(light,k*3.34,h+1.46,0,.12,.4,.2,g);
  }

  for(const k of [-1,1]){
    box(0xaa593f,0,5.94,k*2.12,6.86,17.88,.14,g);
    for(let i=0;i<7;i++){
      box(0xdb9263,0,-2.92+rise*i,k*2.03,6.85,.14,.08,g);
      for(const u of [-2.72,0,2.72])box(0xba7250,u,-1.7+rise*i,k*2.03,.12,2.51,.09,g);
    }
  }
  box(0xc47650,-3.51,5.94,0,.12,17.88,3.96,g);
  box(0xc47650,3.51,7.44,0,.12,14.88,3.96,g);
  box(0xc47650,3.51,-1.5,1,.12,3,2.08,g);

  // A narrow ship stair runs up the centre of the fruit. Leave its
  // opening clear between the two handrails on the tiny summit.
  stairs(2,-.4,landing,top-landing,0,23,1.18);
  for(let i=0;i<24;i++){
    const z=(i-11.5)*.1,edge=Math.sqrt(1.24**2-z*z);
    const end=abs(z)<.6?-.4:edge;
    slab((end-edge)/2,top,z,edge+end,.099);
    if(end<0)slab((edge+1.02)/2,top,z,edge-1.02,.099);
  }
  for(const k of [-1,1])rail([-.4,top,k*.59],[1.02,top,k*.59],2);
  const fruitRim=(i,h)=>[1.17*cos(i*PI/12),top+h,1.17*sin(i*PI/12)];
  for(let i=0;i<24;i++){
    if(i%3===0)rod(wood,fruitRim(i,-.09),fruitRim(i,.67),.033,g);
    for(const h of [.32,.65])rod(h>.5?0xffc574:wood,fruitRim(i,h),fruitRim(i+1,h),.026,g);
  }
  floors.push((u,v)=>hypot(u,v)<.97&&
    (u<-.58||(u<=-.4&&abs(v)<=.34)||abs(v)>.77)?top:null);

  function surface(x,z,y){
    const station=z< -10;
    for(const floor of station?terrace:floors){
      const h=station?floor(x-X,z-Z):floor(gz-z,x-gx);
      if(h===null)continue;
      const level=station?h:h+guardianRise;
      if(abs(y-level)<.48)return level;
    }
    return valley.locate(x,z,y)?.h??null;
  }
  const destinations={'Lumi entrance':[gx-1,gz-4.25,PI,bankDeck],'Lumi summit':[gx,gz+.78,1.46,top+guardianRise]};
  paths.push((x,z)=>x< -158.4?surface(x,z,-7.5):null);
  function guide(p){
    const path=valley.locate(p.x,p.z,p.y);
    if(path){
      for(const [name,[x,z]] of Object.entries(valley.stops))
        if(hypot(x-p.x,z-p.z)<1.35)return name;
      return path.name;
    }
    if(p.z< -11)return 'Niagara · Follow Lumi trail to the helipad';
    if(p.y>=top-.01+guardianRise)return 'Lumi summit';
    const flight=Math.min(7,1+Math.floor((p.y-bankDeck)/rise));
    return 'Lumi · Flight '+flight+' of 7';
  }
  destinations['Falls telescope']=[X+sx+.85,Z+sz,telescope.yaw,-7.5];
  Object.assign(destinations,valley.stops);
  return {surface,destinations,guide,telescope,height:valley.height,update:valley.update};
}

function gorge(api){
  const {group,box,rock}=api;
  const g=group();
  g.name='Niagara gorge';
  parkSign(api,g);
  const paths=walkways(api,g);
  const height=mountains(api,g,paths);
  const update=waterfall(api,g);
  // Rock cut around the west opening of the original station vault.
  box(0x695561,-157.15,-9,-24.75,2,20,6.1,g);
  box(0x695561,-157.15,-9,-12.45,2,20,5.5,g);
  // Stone jambs frame the opening in the continuous forested headland.
  for(const side of [-1,1]){
    const z=-18.5+side*3.65;
    box(0x705864,-158.78,-5.25,z,1.38,11,3.51,g);
    for(let i=0;i<5;i++){
      rock(i%2?0x775f58:0x907060,-159.12,-7.65+i*2.03,z+.18*sin(i),.76,1.54,1.56,g);
    }
  }
  box(0x695561,-158.78,-.45,-18.5,1.54,1.95,7.52,g);
  return {...paths,height,update(distance,compact,throughLens){
    // Exclude the entire near walkway from the magnified image to avoid
    // cutting a visible section out of the bridge at the near plane.
    paths.deck.visible=!throughLens;
    update(distance,compact);
  }};
}
