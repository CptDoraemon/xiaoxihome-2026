import {cream,steel,gold,wood,white} from './palette.js';

const {sin,cos,abs,PI,hypot}=Math;
const scarlet=0xd31c37,slate=0x596472,light='!#fff3bf';

// Local +X points from the rails toward the island. Keep the same transform
// for the paving, the shelter and the walkable area at all four stops.
export function stations(api,stops){
  const {T,scene,box,sign,reflection,rock,paths,barriers}=api;
  const panes=[],tints=[];
  for(const [index,{x,z,yaw,name}] of stops.entries()){
    const c=cos(yaw),s=sin(yaw);
    // A broad, open stair at the ballpark leaves a through walk along
    // the facade instead of trapping pedestrians behind ramp handrails.
    const steps=name==='Rogers Centre';
    const run=name==='City Hall'||name==='York University'?1.28:1.9;
    const world=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
    function tile(color,u,y,v,w,h,d,roll=0){
      const part=box(color,...world(u,y,v),w,h,d);
      part.rotation.set(0,yaw,roll,'YXZ');
      return part;
    }
    function glass(a,b,p,q,color){
      const tint=new T.Color(color);
      for(const v of [a,b,p,a,p,q]){
        panes.push(...world(...v));
        tints.push(tint.r,tint.g,tint.b);
      }
    }
    paths.push((a,b)=>{
      const u=(a-x)*c-(b-z)*s,v=abs((a-x)*s+(b-z)*c);
      if(u>=1.25&&u<=4.6&&v<=5)return .36;
      if(steps)return u>4.6&&u<5.5&&v<1.62 ? .09*(3-Math.floor((u-4.6)/.3)) : null;
      if(u>4.6&&u<=4.6+run&&v<1.08)return .36*(4.6+run-u)/run;
      return null;
    });
    barriers.push((a,b)=>{
      const u=(a-x)*c-(b-z)*s;
      if(u<2.66||u>4.74+run)return false;
      const v=(a-x)*s+(b-z)*c;
      if(u>4.46)return !steps&&abs(abs(v)-1.1)<.19;
      return (v>1.17&&v<4.7&&u>3.08)||
        (v<-3.41&&v>-4.64&&u>3.15)||
        (u>3.78&&abs(abs(v)-4.76)<.22);
    });

    // Stone coping, expansion joints and two rows of tactile paving.
    tile(0x887068,2.925,-.16,0,3.35,.9,10);
    for(let i=0;i<20;i++){
      const v=i*.5-4.75;
      tile(i%3?0xe8c7a5:0xf2d4b6,2.925,.32,v,3.35,.08,.493);
      tile(0xffae19,1.49,.365,v,.29,.014,.48);
      if(abs(v)>1.1)tile(0xffbd32,4.32,.365,v,.2,.014,.48);
    }
    const slope=-Math.atan2(.36,run),span=hypot(.36,run),mid=4.6+run/2;
    if(steps){
      for(let i=0;i<3;i++)tile(cream,4.75+.3*i,.21-.09*i,0,.3,.12,3.24);
    }else tile(0xb89b82,mid,.05,0,span+.04,.24,2.34,slope);
    if(!steps)for(let i=0;i<6;i++){
      const t=(i+.5)/6;
      tile(cream,4.6+t*run,.36*(1-t)-.02,0,span/6-.009,.04,2.23,slope);
    }
    for(const k of [-1,1]){
      const v=k*1.1;
      if(!steps)for(const h of [.13,.44,.76])
        tile(h===.76?white:slate,mid,h+.18,v,span,.062,.077,slope);
      if(!steps)for(const t of [0,.5,1]){
        const u=4.6+run*t,y=.36*(1-t);
        tile(cream,u,y+.4,v,.117,.8,.117);
        if(t!==.5){
          tile(slate,u,y+.072,v,.22,.144,.22);
          tile(gold,u,y+.83,v,.145,.12,.145);
          tile(steel,u,y+.91,v,.165,.045,.165);
        }
      }
      const end=k*4.76;
      tile(slate,4,.47,end,.31,.22,.31);
      tile(steel,4,.87,end,.17,.7,.17);
      tile(light,4,1.28,end,.183,.25,.183);
      tile(steel,4,1.435,end,.241,.074,.241);
      const [a,,b]=world(4,0,end);
      reflection(a,b);
    }
    // A glazed barrel canopy and red steel ribs over the waiting bench.
    for(let i=0;i<10;i++){
      const at=j=>[3.25+1.59*sin((j-5)*.179),1.83+1.59*cos((j-5)*.179)];
      const [a,h]=at(i),[b,k]=at(i+1);
      const u=(a+b)/2,y=(h+k)/2,r=Math.atan2(k-h,b-a),w=hypot(k-h,b-a);
      glass([a,h,1.2],[b,k,1.2],[b,k,4.62],[a,h,4.62],i%3?0xa33778:0xec6683);
      for(let j=0;j<=4;j++){
        const end=j===0||j===4;
        tile(scarlet,u,y,1.2+j*.855,w+.017,end?.105:.063,end?.103:.054,r);
      }
    }
    for(const side of [-1,1]){
      const u=3.25+1.24*side;
      tile(scarlet,u,2.83,2.91,.1,.12,3.5);
      for(let i=0;i<4;i++)tile(light,u,2.756,1.63+i*.855,.064,.034,.64);
    }
    for(let j=0;j<5;j++){
      const v=1.36+j*.78;
      tile(j===0||j===4?scarlet:slate,4.13,1.62,v,.072,2.52,.076);
      if(j<4)glass([4.13,.51,v],[4.13,.51,v+.78],[4.13,2.72,v+.78],[4.13,2.72,v],0x67acd0);
    }
    for(const y of [.5,2.72])tile(slate,4.13,y,2.92,.08,.08,3.16);
    for(const v of [1.47,4.35]){
      tile(scarlet,4.31,1.5,v,.109,2.28,.113);
      tile(steel,4.31,.51,v,.158,.31,.158);
      tile(scarlet,3.86,2.913,v,1.14,.119,.11,-.637);
    }
    // A shared double-sided destination panel and a small line diagram.
    tile(scarlet,3.24,2.76,2.91,.105,.6,3.13);
    const label=sign(name.toUpperCase(),...world(3.304,2.76,2.91),2.94);
    const ctx=label.material.map.image.getContext('2d');
    ctx.fillStyle='#c41531';
    ctx.fillRect(0,0,512,96);
    ctx.fillStyle='#fff6df';
    ctx.fillText(name.toUpperCase(),256,71,479);
    label.rotation.y=yaw+PI/2;
    const back=label.clone();
    back.position.set(...world(3.176,2.76,2.91));
    back.rotation.y=yaw-PI/2;
    scene.add(back);
    tile(steel,4.04,1.82,1.88,.08,1.14,.8);
    tile(white,3.994,1.82,1.88,.02,1.06,.73);
    tile(scarlet,3.978,2.257,1.88,.02,.18,.73);
    for(const side of [-1,1]){
      tile(0x197789,3.97,1.74,1.88+.213*side,.021,.54,.041);
      tile(scarlet,3.97,1.74+.27*side,1.88,.021,.041,.426);
    }
    for(let j=0;j<4;j++)
      tile(j===index?scarlet:steel,3.95,1.74+(j<2?-.27:.27),1.88+(j%3?.213:-.213),.03,.095,.095);
    for(const v of [2.62,3.83]){
      tile(steel,3.66,.57,v,.093,.42,.091);
      tile(steel,3.93,.86,v,.081,.94,.086);
      tile(steel,3.69,.743,v,.57,.072,.085);
    }
    for(let j=0;j<3;j++){
      tile(wood,3.49+j*.158,.815,3.23,.145,.072,1.77);
      tile(wood,3.86,.947+j*.142,3.23,.061,.121,1.77);
    }
    // Waiting passengers face the rails. The bench and their feet sit
    // behind the tactile strip, outside the accessible boarding lane.
    const coats=[0x2477bb,0xf69211,0x156453,0xb73841];
    for(let j=0;j<1+Number(index%2===0);j++){
      const v=2.84+.78*j,coat=coats[(index+2*j)%4];
      const skin=[0xffbf8c,0xc17848,0x8e492f,0xf3ae73][(index+j)%4];
      const hair=[0x472821,0xc9c1b6,0x402533,0x291c2d][(index+j)%4];
      const bulb=(colour,u,y,d,w,h,b)=>rock(colour,...world(u,y,v+d),w,h,b);
      bulb(coat,3.59,1.127,0,.196,.311,.246);
      bulb(hair,3.59,1.594,0,.236,.246,.234);
      bulb(skin,3.516,1.54,0,.21,.208,.211);
      if((index+j)%2===0){
        bulb(coat,3.574,1.719,0,.249,.168,.255);
        bulb(cream,3.58,1.876,0,.078,.078,.078);
      }
      for(const k of [-1,1]){
        tile(steel,3.33,1.567,v+.077*k,.024,.054,.032);
        tile(steel,3.39,.916,v+.098*k,.39,.128,.167);
        tile(steel,3.19,.679,v+.1*k,.158,.457,.155);
        tile(cream,3.14,.438,v+.1*k,.26,.127,.176);
        bulb(coat,3.5,1.155,.219*k,.108,.182,.083);
        bulb(skin,3.398,1.038,.18*k,.087,.091,.084);
      }
      tile(0xdb3d36,3.31,1.16,v,.061,.224,.287,-.34);
      tile(white,3.33,1.254,v,.062,.026,.261,-.34);
    }
    tile(cream,3.78,.55,-4,.83,.38,.86);
    for(let i=0;i<9;i++){
      const u=3.78+.27*cos(i*2.4),v=-4+.29*sin(i*2.4);
      rock(0x659931,...world(u,.786,v),.21,.217,.209);
      rock(i%2?0xff7897:0xffcb39,...world(u,.954,v),.104,.096,.105);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(panes,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  const glass=new T.Mesh(geo,new T.MeshBasicMaterial({
    vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.43
  }));
  glass.material.forceSinglePass=true;
  scene.add(glass);
}
