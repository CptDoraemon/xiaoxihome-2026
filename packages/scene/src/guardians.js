import {guardianRise} from './valley-trails.js';

const {PI,sin,cos,abs}=Math;
const fur=0xffc342,honey=0xffaa28,muzzle=0xf79928,ink=0x341f28,
  blush=0xff9186,rose=0xe44f72,pink=0xff91a5,ivory=0xfff3db,orange=0xf36b35;

// Local +X points toward the bridge. The sculpted shell encloses the
// full stair clearance, with an open portal and a recessed crown on Lumi.
export function guardian({T,scene,group,box,rock,rod,cyl,ball},x,z,lumi){
  const g=group(x,guardianRise,z),side=lumi?1:-1;
  g.name=lumi?'Lumi':'Lulu';
  g.rotation.y=PI/2;
  const positions=[],colors=[];
  const segments=32;
  function surface(rows,opening=false){
    for(let j=1;j<rows.length;j++){
      const rgb=new T.Color(rows[j].color).toArray();
      for(let i=-16;i<16;i++){
        if(opening&&j===1&&i>=-3&&i<1)continue;
        const a=rows[j-1].point(i),b=rows[j].point(i);
        const c=rows[j].point(i+1),d=rows[j-1].point(i+1);
        positions.push(...a,...b,...c,...a,...c,...d);
        for(let k=0;k<6;k++)colors.push(...rgb);
      }
    }
  }
  function band([h,depth,width,color,front=0]){
    return {color,point:i=>{
      const a=i*2*PI/segments;
      return [front+depth*cos(a),h,width*sin(a)];
    }};
  }
  const suit=lumi?pink:orange;
  const rows=[
    [-3,4.56,5.65],[-.32,4.56,5.38,0x886a60],[0,4.48,5.18,0xb59578],
    [.02,4.16,4.06,0x7c5343],[1.49,4.09,4.14,honey],
    [1.76,4.48,4.85,suit],[2.65,4.85,5.23,suit],[3.64,4.88,5.26,suit],
    [4.47,4.67,4.98,suit],[4.59,4.73,5.01,lumi?rose:0xda4b28],
    [5.54,4.56,4.71,lumi?pink:fur],[6.85,4.28,4.28,lumi?pink:fur],
    [7.35,4.16,4.12,lumi?ivory:fur],
    [7.68,4.65,4.82,fur,.24],[8.36,5.21,5.56,fur,.42],
    [9.52,5.73,6.14,fur,.6],[10.91,5.82,6.08,fur,.58],
    [12.15,5.55,5.67,fur,.52],[13.34,5.07,5.16,fur,.4],
    [14.24,4.62,4.63,fur,.23],[14.78,4.31,4.18,fur]
  ].map(band);
  if(lumi){
    // Bulging citrus peel rolls in to meet the open summit. Leave the
    // entire centre hollow for the stairwell and the split timber deck.
    const peel=0xff8212;
    surface([[14.82,3.98,3.98],[15.23,4.21,4.21,0xed680d],
      [15.92,4.5,4.5,peel],[16.62,4.53,4.53,peel],
      [17.25,4.34,4.34,0xff9519],[17.75,4.03,4.03,0xffa623],
      [17.97,3.73,3.73,0xffac2e],[17.97,3.51,3.51,peel]].map(band));
    // Leaves hang over the outer shoulder, clear of the deck and view.
    for(const k of [-1,1]){
      const leaf=rock(k<0?0x81be32:0xa1cb38,1.27*k,18.08,4.16,1.63,.39,.76,g);
      leaf.rotation.z=k*.32;
      leaf.rotation.y=k*.23;
      rod(0x618630,[0,18.06,4.03],[k*2.15,18.38,4.13],.08,g);
    }
    // Round the edge of the bonnet into the base of the fruit.
    rows.push(band([15.21,4.18,4.05,pink]),band([15.31,3.94,3.81,pink]),
      band([15.24,3.73,3.63,ivory]),band([14.85,3.61,3.51,rose]));
  }else{
    rows.push(band([15.38,3.11,3.55,fur]),band([15.83,1.7,2,fur]),band([15.99,0,0,fur]));
  }
  surface(rows,lumi);
  const oval=(c,x,y,z,w,h,d)=>ball(c,x,y,z,w,h,d,g);
  const stroke=(c,a,b,r)=>{
    rod(c,a,b,r,g);
    for(const p of [a,b])oval(c,...p,r,r,r);
  };
  cyl(0x6a5052,0,-7.03,0,4.55,8,4.55,g);
  if(lumi){
    for(let i=0;i<=12;i++){
      const a=i*PI/12;
      box(0xe2af7c,4.55,-1.64+1.26*sin(a),-1+1.21*cos(a),.63,.44,.36,g).rotation.x=-a;
    }
    for(const k of [-1,1]){
      box(0xba8866,4.36,-2.31,-1+k*1.34,.86,1.52,.69,g);
      box(0x633f37,4.61,-1.86,-1+k*1.83,.31,1.84,.42,g);
      box('!#ffe292',4.79,-1.44,-1+k*1.83,.27,.63,.33,g);
    }
    // A scalloped fabric edge rises above the eyes and falls behind the ears.
    const bonnet=Array.from({length:8},(_,j)=>({
      color:j===1||j===2?ivory:pink,point:i=>{
        const a=i*2*PI/segments,front=Math.max(0,cos(a));
        const rise=[0,.22,.77][j]??.77,puff=[.1,.35,.34][j]??.34;
        const edge=Math.min(15.03,9.1+5.37*front**.91+rise+.27*cos(14*a));
        const r=6.06+puff-1.66*front**3;
        // Ease each scallop into the same round collar below the windows.
        const t=Math.max(0,j-2)*PI/10,f=cos(t);
        return [(.37+(r+.35)*cos(a))*f+4.03*cos(a)*(1-f),
          edge+(15.28-edge)*sin(t),(r*f+3.97*(1-f))*sin(a)];
      }
    }));
    surface(bonnet);
    for(const k of [-1,1]){
      oval(ivory,4.03,6.97,k*1.28,.58,.71,1.58).rotation.x=k*.19;
      oval(rose,4.77,6.62,k*.89,.51,.58,1.01).rotation.x=k*.21;
      box(rose,4.82,5.92,k*.67,.31,1.34,.58,g).rotation.x=k*.39;
      oval(rose,1.35,11.55,k*6.15,.82,.68,.58);
      for(const j of [-1,1])oval(pink,1.38,11.55+j*.62,k*6.35,.7,.84,.43);
    }
    oval(0xff657d,5.12,6.62,0,.38,.43,.45);
    for(const y of [4.99,5.65])oval(ivory,4.71,y,0,.2,.23,.23);
  }else{
    box(0xe35930,4.82,4.18,0,.18,.62,.38,g);
    oval(0xff8018,0,16.42,0,1.89,1.19,1.86);
    rock(0x82ae32,0,17.99,.57,.51,.33,1.02,g).rotation.x=-.6;
  }
  for(const k of [-1,1]){
    // Short feet and a folded hem, set forward of the stair enclosure.
    oval(fur,2.06,1.04,k*2.68,2.36,1.27,1.93);
    oval(fur,3.19,.46,k*2.72,1.67,.57,1.84);
    oval(suit,2.32,2.04,k*2.67,2.31,.72,2.14);
    for(const j of [-1,0,1])oval(fur,4.32-.2*abs(j),.39,k*2.69+j*.84,.62,.41,.64);
    const ear=oval(fur,lumi?.24:1.19,13.66,k*5.11,1.03,lumi?1.08:1.37,1.01);
    ear.rotation.x=k*.72;
    oval(honey,lumi?.89:1.84,13.7,k*5.16,.56,.88,.64).rotation.x=k*.72;
    const h=lumi?12.63:12.64+k*.14;
    oval(ivory,5.25,h,k*2.41,.51,lumi?.87:1.07,1.02).rotation.y=-k*.39;
    oval(ink,5.69,h-.11,k*2.33,.33,lumi?.64:.74,.67).rotation.y=-k*.31;
    oval(0xffffff,5.99,h+.08,k*2.33+.16,.092,.15,.14);
    if(lumi){
      stroke(ink,[5.99,h+.5,k*1.53],[5.8,h+.63,k*3.43],.105);
      stroke(0xe48927,[5.43,13.15,k*1.31],[5.01,13.53,k*2.53],.109);
      oval(blush,5.07,11.07,k*4.06,.3,.42,.71);
    }
  }
  oval(muzzle,5.87,9.77,0,2.39,2.57,4.87);
  for(const k of [-1,1])oval(0x995027,7.91,10.93,k*.62,.13,.14,.22);
  if(lumi){
    for(let i=-3;i<3;i++){
      const p=t=>[8.16,9.44+.036*t*t,t*.19];
      stroke(0x653125,p(i),p(i+1),.081);
    }
  }else stroke(ink,[8.15,9.18,-.84],[8.15,9.25,.84],.126);

  // One relaxed paw at the hip, the other open toward the viewer.
  const s=side;
  stroke(fur,[.62,6.31,-4*s],[1.38,3.39,-5.51*s],1.01);
  oval(fur,1.43,3.23,-5.53*s,1.13,1.18,1.01);
  oval(honey,2.38,3.39,-5.12*s,.48,.62,.38);
  stroke(fur,[.86,6.11,4.09*s],[4.93,7.42,7.08*s],1.27);
  if(lumi)for(const k of [-1,1])oval(pink,1.23,6.17,k*4.32,1.85,1.53,1.61);
  oval(fur,5.67,8.07,7.42*s,1.04,1.74,1.7);
  for(let i=0;i<4;i++){
    const v=(6.27+i*.77)*s;
    stroke(fur,[5.67,8.86,v],[5.77,11.37-.29*(i-1.43)**2,v],.397);
  }
  stroke(fur,[6.12,7.98,6.52*s],[6.35,9.12,5.73*s],.49);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const shell=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}));
  // Warm reflected light on the statue bands, without another point light.
  shell.material.onBeforeCompile=shader=>{
    shader.uniforms.sunlight=scene.userData.lake.sunlight;
    shader.fragmentShader='uniform float sunlight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.21,.16,.12)*(1.-smoothstep(.34,.78,sunlight));');
  };
  shell.castShadow=shell.receiveShadow=true;
  g.add(shell);
}
