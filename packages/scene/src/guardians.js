import {guardianRise} from './valley-trails.js';
import {sculpture,blob,blend,front,polar,hollow} from './sculpt.js';

const {PI,cos,sin,abs,hypot}=Math;
const fur=0xffd45c,palm=0xf6bd45,ink=0x2a1d22,peel=0xff8420,leaf=0x86b832,
  stone=0x7a6060,ledge=0xa98d80,shorts=0xef6a3c,seam=0xd9552c,
  pink=0xf49fac,rose=0xe67f92,ivory=0xfff3e4;

// Two capybaras from one family. The skull and blunt snout share a single
// surface, with the eyes high and wide. Local +X points toward the bridge.
const centre=[.6,10.4,0];
const face=blend(
  blend(blob(.1,12.35,0,5.1,3.75,4.75),blob(.1,10.75,0,5.1,3.25,5.95),1.6),
  blob(2.6,10.5,0,4.75,2.95,4.95,3),1);
const snout=phi=>1/hypot(cos(phi)/(cos(phi)>0?.56:1),sin(phi)/1.2);

// One arm hangs. The other, on side s, holds up a hand nearly half as
// tall as the head. out widens the stance around a broader body.
function arms({limb,lump},s,out=0){
  const z=v=>s*(v+out),r=v=>-s*(v+out);
  limb(fur,[[.1,6.4,r(3.5),1.25],[.4,5,r(4.95),1.3],[.9,3.6,r(5.45),1.2]]);
  lump(fur,[1.25,2.85,r(5.45)],[1.2,1.15,1.05],{power:2.4});
  lump(fur,[2.1,2.95,r(4.75)],[.5,.7,.42]);
  limb(fur,[[.2,6.3,z(3.3),1.45],[1.9,6.1,z(5.8),1.5],[3.5,7.1,z(7.4),1.45],[3.85,8.2,z(7.6),1.45]]);
  lump(fur,[3.9,9.1,z(7.6)],[.95,1.6,1.75],{power:3,detail:2,wobble:.015});
  lump(palm,[4.72,9,z(7.65)],[.22,1.15,1.25],{wobble:.015});
  for(let i=0;i<4;i++){
    const v=6.35+.85*i,h=[12.05,12.6,12.35,11.75][i];
    limb(fur,[[3.9,9.9,z(v),.45],[3.95,11.2,z(v+.02*i),.47],[3.9,h,z(v+.03*i),.43]],7,.03);
  }
  limb(fur,[[4,8.5,z(6.5),.6],[4.25,9.1,z(5.75),.56],[4.35,9.9,z(5.45),.48]],7,.03);
}

// Both fruits use the same elliptical profile.
const fruit=a=>[16.42+1.19*sin(a),1.89*cos(a),1.86*cos(a),peel];

// Place smooth details on the faceted face, turned square to the visitor.
function pin({T,ball},g){
  const unit=new T.Vector3(1,0,0),normal=new T.Vector3();
  return (color,y,z,out,size,square=.6)=>{
    const s=front(face,y,z);
    normal.set(...s.normal).lerp(unit,square).normalize();
    const at=s.point.map((v,i)=>v+normal.getComponent(i)*out);
    const m=ball(color,...at,...size,g);
    m.quaternion.setFromUnitVectors(unit,normal);
    return {at,turn:m.quaternion.clone()};
  };
}

// Sleepy and slow, with a soft belly over the shorts and two stubby legs.
export function lulu(api,x,z){
  const {T,scene,group}=api,g=group(x,guardianRise,z);
  g.name='Lulu';
  g.rotation.y=PI/2;
  const form=sculpture(T,scene,g,7321),{lathe,limb,lump,head}=form;
  lathe([[-11,4.9,4.9,stone],[-3,5.1,5.9,stone],[-.3,4.7,5.6,ledge],[0,4.5,5.4,ledge],[0,0,0,ledge]],13,.06);
  head(face,centre,snout,0xffa038,fur);
  // Shoulders slope straight into the head. The belly rests on the waistband.
  lathe([[4.4,3.9,4.3,fur],[5.1,4.25,4.65,fur],[5.75,4.5,4.75,fur],[6.4,4.1,4.4,fur],[7.5,3.4,3.7,fur],[8.6,2.8,3,fur]],14);
  lathe([[2.2,0,0,shorts],[2.3,2.8,3.2,shorts],[3,4.4,4.95,shorts],[3.9,4.6,5.05,shorts],
    [4.85,4.55,4.95,seam],[5.2,4.5,4.9,seam],[5.2,3.9,4.2,seam]],16,.02);
  lump(seam,[4.5,4.5,0],[.2,.55,.3],{power:4});
  for(const k of [-1,1]){
    // Trouser leg, leg and a broad foot, with daylight in between.
    lathe([[1.8,2.1,1.95,seam,.35,2.75*k],[2.05,2.6,2.25,shorts,.4,2.75*k],[3.2,3.2,2.3,shorts,.5,2.65*k]],11,.03);
    lathe([[0,2.1,1.9,fur,.3,2.75*k],[.8,2.1,1.9,fur,.3,2.75*k],[2.2,1.9,1.75,fur,.3,2.7*k]],11,.03);
    lump(fur,[1.9,.75,2.75*k],[1.7,.95,1.95],{power:3.2,detail:2,wobble:.015});
    for(const j of [-1,0,1])lump(fur,[3.1-.12*j*j,.55,2.75*k+j*1.18],[.75,.62,.66],{power:3});
    const turn=[.55*k,-.25*k,0];
    lump(fur,[-.1,14.95,4.35*k],[.75,1.3,1.15],{turn});
    lump(palm,[.5,14.95,4.42*k],[.4,.95,.82],{turn});
  }
  arms(form,-1);
  lathe([...[-1.5,-.95,-.5,0,.5,.95,1.25].map(fruit),[17.5,0,0,peel]],12,.03);
  limb(0x6b7a2c,[[0,17.45,0,.12],[.05,18.05,-.05,.1]],5);
  lump(leaf,[.05,18.4,.6],[.15,.36,.85],{turn:[-.55,0,0],power:1.6});

  // Wide whites and small pupils that don't quite agree with each other.
  const on=pin(api,g);
  for(const [k,dy,dz] of [[-1,.02,.17],[1,-.13,-.02]]){
    const y=13.85,v=2.35*k;
    on(0xfffbf0,y,v,.02,[.5,.98,.92]);
    on(ink,y+dy-.03,v+dz,.36,[.23,.55,.52]);
    on(0xffffff,y+dy+.2,v+dz+.17,.56,[.07,.16,.15]);
  }
  limb(ink,[[9.62,-.85],[9.58,-.3],[9.48,.35],[9.4,.75]].map(([y,z])=>[...front(face,y,z).point,.17]),6,0);
  form.finish();
}

// Dreamy, in a frilled bonnet and romper. She is built around the
// stairwell, so every surface is trimmed clear of it and the doorway.
export function lumi(api,x,z){
  const {T,scene,group,box,ball}=api,g=group(x,guardianRise,z);
  g.name='Lumi';
  g.rotation.y=PI/2;
  const crown=Array.from({length:12},(_,i)=>[cos(i*PI/6),0,sin(i*PI/6),1.5]);
  const form=sculpture(T,scene,g,4507,[hollow(-3.62,3.62,-3.2,14.95,-2.24,2.24),
    hollow(3.5,8,-3.3,-.45,-2.13,.13),[...crown,[0,-1,0,-14.9],[0,1,0,16.1]]]);
  const {lathe,limb,lump,head,skin}=form;
  lathe([[-11,4.7,5.5,stone],[-3.05,4.72,5.8,stone],[-.3,4.62,5.6,ledge],[0,4.5,5.45,ledge],[0,0,0,ledge]],18,.02,4);
  head(face,centre,snout,0xfdc04a,fur);
  // Gathered bloomers below a fitted waist.
  lathe([[2.2,4.2,4.7,pink],[2.6,4.8,5.25,pink],[3.7,5.1,5.5,pink],[4.8,4.95,5.3,pink],
    [5.45,4.55,4.8,rose],[5.6,4.58,4.82,pink],[6.6,4.5,4.7,pink],[7.6,4.35,4.55,pink],[8.6,4.3,4.5,pink]],18,.02);
  lathe([[6.85,5.1,5.15,ivory],[7.1,5.1,5.15,ivory],[7.8,4.5,4.65,ivory]],16,.015);
  for(const side of [-1,1])box(0x9c5560,side*3.72,1.2,0,.16,2.6,4.7,g);
  // A bow from flared wings, a knot and two tails.
  const bow=([x,y,z],[u,v],size)=>{
    const at=(a,b,c,r)=>[x+(u*a+v*c)*size,y+b*size,z+(v*a+u*c)*size,r*size];
    for(const k of [-1,1]){
      limb(rose,[at(0,-.15,0,.2),at(.5*k,-.8,.02,.27),at(.72*k,-1.45,.04,.34)],5);
      limb(pink,[at(.15*k,0,.08,.24),at(.85*k,.18,.1,.5),at(1.35*k,.28,.06,.6)],6);
    }
    lump(rose,at(0,0,.22,0).slice(0,3),[.36*size,.4*size,.36*size],{power:3});
  };
  for(const k of [-1,1]){
    // Frilled cuffs over short legs. The recess between them hides the stairs.
    const z=3.45*k;
    lathe([[1.55,4.3,1.8,ivory,.3,z],[1.95,4.2,1.7,ivory,.3,z],[2.05,4.4,1.8,pink,.3,z],[2.6,4.45,1.8,pink,.3,z],[3.3,3.9,1.3,pink,.3,z]],18,.03,3);
    lathe([[0,3.8,1.55,fur,.25,z],[1,3.8,1.55,fur,.25,z],[2.2,3.7,1.5,fur,.25,z]],14,.02,3);
    lump(fur,[2.9,.72,z],[1.75,.95,1.68],{power:3.2,detail:2,wobble:.015});
    for(const j of [-1,0,1])lump(fur,[4.15-.12*j*j,.53,z+j*1.02],[.75,.62,.6],{power:3});
    const turn=[.55*k,-.25*k,0];
    lump(fur,[.5,14.8,5.5*k],[.75,1.3,1.15],{turn});
    lump(palm,[1.1,14.8,5.57*k],[.4,.95,.82],{turn});
    lump(pink,[.3,6.35,4.6*k],[1.85,1.6,1.5],{power:2.3,detail:2,wobble:.04});
    bow([.5,12.1,6.95*k],[1,0],.95);
  }
  // Sleeve bands follow the two upper arms.
  for(const [at,axis,r] of [[[1.15,6.2,5.5],[.55,-.06,.83],1.72],[[.38,5.15,-5.35],[.18,-.7,-.69],1.52]])
    lump(ivory,at,[r,r,.4],{power:2.6,detail:2,wobble:.05,
      turn:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...axis).normalize())});
  arms(form,1,.55);
  bow([5.2,6.55,0],[0,1],1.25);
  for(const y of [4.5,3.7])lump(ivory,[y>4?5.02:5.12,y,0],[.2,.3,.3],{wobble:0});

  // Bonnet: a puffed cap behind the face and a deep zigzag frill.
  const cap=blob(-.3,11.9,0,5.75,3.95,6.5,2.8);
  const rim=phi=>{
    const down=(1-cos(phi))/2;
    return .94+.62*down+.75*down**4;
  };
  head(cap,centre,rim,null,pink,24);
  const skull=polar(face,centre),cloth=polar(cap,centre),folds=40;
  const frill=(turn,lift,wave)=>Array.from({length:folds},(_,i)=>{
    const phi=i*2*PI/folds,t=rim(phi),up=i%2?1:-1;
    const a=skull(t,phi),b=cloth(t,phi);
    const outer=hypot(...a.map((v,k)=>v-centre[k]))>hypot(...b.map((v,k)=>v-centre[k]))?skull:cloth;
    return outer(t+turn,phi,lift+wave*up);
  });
  skin([frill(.22,.04,0),frill(.17,.5,.1),frill(.09,.95,.22),frill(-.07,.4,.14),frill(-.06,-.4,0)],
    [ivory,ivory,ivory,ivory]);

  // The peel stops at the stair opening below and the little deck above.
  lathe([...[-.56,-.3,0,.3,.56,.86].map(fruit),[17.29,1.12,1.1,peel]],24,0);
  // The sprout stands behind the railing.
  limb(0x6b7a2c,[[-1.36,17,0,.12],[-1.5,17.7,0,.11],[-1.6,18.35,0,.09]],5);
  for(const k of [-1,1])lump(leaf,[-1.65,18.9,1.15*k],[.17,.5,1.35],{turn:[-.5*k,0,0],power:1.6});

  // Big round eyes, wide open and gazing at nothing in particular.
  const on=pin(api,g);
  for(const k of [-1,1]){
    const {at,turn}=on(0xfffbf0,13.65,2.35*k,.02,[.5,1,.98],.8);
    // Pupils and glints sit in the eyeball's own frame.
    for(const [color,offset,size] of [[ink,[.15,.07,-.12*k],[.42,.74,.7]],
      [0xffffff,[.5,.36,.14-.12*k],[.1,.23,.21]],[0xffffff,[.53,-.16,-.22-.12*k],[.07,.11,.11]]]){
      const p=new T.Vector3(...offset).applyQuaternion(turn);
      ball(color,at[0]+p.x,at[1]+p.y,at[2]+p.z,...size,g).quaternion.copy(turn);
    }
    // Two short lashes at each outer corner.
    for(const [h,w] of [[.5,.42],[.12,.5]])
      limb(ink,[[at[0]+.2,at[1]+h,at[2]+.86*k,.09],[at[0]+.2,at[1]+h+.22,at[2]+(.9+w)*k,.06]],5,0);
    on(0xffa552,9.9,3.4*k,-.04,[.12,.95,1.05],0);
  }
  // A small open smile with two front teeth.
  const lip=9.75,[mx]=front(face,lip-.2,0).point;
  lump(0x7a2f35,[mx-.02,lip,0],[.16,.82,.8],{power:2.2,detail:3,wobble:0,without:[[0,-1,0,-lip]]});
  for(const k of [-1,1])lump(0xfffbf0,[mx+.1,lip-.2,.2*k],[.12,.24,.18],{power:5,detail:2,wobble:0});
  limb(ink,[-1.05,-.8,-.4,0,.4,.8,1.05].map(v=>[...front(face,lip+(abs(v)>1?.14:0),v).point,.1]),6,0);
  form.finish();
  doorway(api,g);
}

function doorway({T,scene,box},g){
  // Joined radial sections replace the intersecting flat fronts of the
  // old rectangular arch blocks. Both jambs end at the spring line.
  const arch=sculpture(T,scene,g,317);
  const rings=Array.from({length:15},(_,i)=>{
    const a=i*PI/14;
    const point=(x,r)=>[x,-1.55+r*sin(a),-1+r*cos(a)];
    return [point(4.16,1),point(4.86,1),point(4.86,1.56),point(4.16,1.56)];
  });
  arch.skin(rings,rings.map((_,i)=>i%2?0xe2af7c:0xd79d69));
  arch.finish();
  for(const k of [-1,1]){
    box(0xba8866,4.36,-2.31,-1+k*1.34,.86,1.52,.69,g);
    box(0x633f37,4.61,-1.86,-1+k*1.83,.31,1.84,.42,g);
    box('!#ffe292',4.79,-1.44,-1+k*1.83,.27,.63,.33,g);
  }
}
