import {blocks,props} from './yard.js';

const {sin,cos,PI}=Math;
const steel=0x394456,gold=0xffb324,ivory=0xffdfa0,brick=0xad4934,tire=0x242637;
// A single translucent batch for the skylights and one for suspended dust.
export function skylights(T,scene){
  const positions=[],colors=[],dust=[];
  function vertex(x,y,z,intensity){
    positions.push(x,y,z);
    colors.push(intensity,intensity*.82,intensity*.53);
  }
  for(const x of [-12,-3,7,15]){
    for(let i=0;i<8;i++){
      const u=i/4-1,v=u+.25;
      const top=t=>vertex(x+1.8*t,9.65,-6,.12*(1-t*t));
      const bottom=t=>vertex(x+3.1*t+2.3,.06,-4.6,.012*(1-t*t));
      top(u);bottom(u);bottom(v);top(u);bottom(v);top(v);
    }
    for(let i=0;i<42;i++){
      const y=.32+8.7*(i*.618%1);
      dust.push(x+2.3-y*.234+1.68*sin(i*29+x),y,-4.6-y*.144+1.17*cos(i*13));
    }
  }
  const rays=new T.BufferGeometry(),specks=new T.BufferGeometry();
  rays.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  rays.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  specks.setAttribute('position',new T.Float32BufferAttribute(dust,3));
  const material={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  const shafts=new T.Mesh(rays,new T.MeshBasicMaterial({...material,vertexColors:true,side:T.DoubleSide}));
  const motes=new T.Points(specks,new T.PointsMaterial({...material,color:0xffdfad,opacity:.16,size:.018}));
  scene.add(shafts,motes);
  let time=0;
  return (dt,reduced)=>{
    motes.visible=!reduced;
    if(reduced)return;
    time+=dt;
    motes.position.set(.19*sin(.41*time),.15*cos(.59*time),.16*sin(.32*time));
  };
}

export function freightYard(T,scene,k){
  const {box,rod,group,cyl,rock}=k;
  const root=group();
  const tile=(c,x,y,z,w,h,d)=>box(c,x,y,z,w,h,d,root);
  function stencil(text,x,y,z,w,a=0){
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=128;
    const ctx=canvas.getContext('2d');
    ctx.font='bold 98px Arial, sans-serif';ctx.fillStyle='#fff3cb';ctx.textAlign='center';
    ctx.fillText(text,256,100,490);
    const p=k.placard(canvas,x,y,z,w,root);
    p.rotation.y=a;
    p.material.transparent=true;p.material.depthWrite=false;
  }
  // Distinct landmarks on the two approaches. Keep the existing cover footprints.
  for(const side of [-1,1]){
    const x=side*17.5;
    tile(side<0?0x235c66:0xa13829,x,3.16,8.35,7.4,1.98,.085);
    for(const y of [2.28,4.04])tile(ivory,x,y,8.407,7.28,.045,.035);
    stencil(side<0?'汉口轮渡 · 武昌':'江城汽水  伍角',x,3.18,8.43,6.46);
    stencil(side<0?'西  01  车场':'东  02  装卸',x,3.32,7.61,5.6,PI);
    for(let i=0;i<9;i++){
      const u=side*(3+i*2);
      tile(0x809dad,u,9.76,-6,1.94,.08,5.75);
      tile(steel,u+1,9.85,-6,.082,.16,5.78);
    }
    for(let i=0;i<6;i++){
      const u=side*(6+i*5);
      rod(steel,[u,4.82,-70.5],[u+side*2.5,7.23,-70.5],.097,root);
      rod(steel,[u+side*2.5,7.23,-70.5],[u+side*5,4.82,-70.5],.097,root);
      tile(steel,u,7.24,-70.5,5.08,.23,.23);
    }
    for(let i=0;i<7;i++){
      const x=side*(10+i*2);
      tile(0xd6ad69,x,.032,-22,.92,.026,.19).rotation.y=side*.48;
    }
  }
  // Enamel route boards, dock warehouse numbers and a faded year on the bridge.
  stencil('汉口港  ·  2006',0,5.98,22.07,5.4,PI);
  for(const s of [-1,1]){
    const x=s*21.62;
    tile(0x19505b,x,3.44,-16,.076,1.38,5.05);
    stencil(s<0?'西梯  01':'东梯  02',x-s*.052,3.44,-16,4.3,-s*PI/2);
    for(let j=0;j<8;j++){
      tile(0xb8885b,s*19,.012,-4+j*.79,1.06,.018,.12);
    }
  }
  // A pair of old riverside derricks, silhouetted against the opposite bank.
  for(const x of [-31,35]){
    for(const s of [-1,1])rod(gold,[x+s*2,-1,-48],[x,11,-48],.3,root);
    tile(0x26788b,x,10.8,-48,3,2.2,2.8);
    tile(steel,x,11.2,-46.56,2.76,.94,.12);
    rod(gold,[x-3,11.8,-48],[x+8,16,-48],.39,root);
    rod(tire,[x+8,16,-48],[x+8,4,-48],.064,root);
    tile(gold,x+8,4,-48,.53,.88,.53);
  }
  tile(0xb2a59c,0,-.23,0,97,.46,69);
  // Glass strips over the trusses and a low river barge beyond the quay.
  tile(0x3e5763,-9,-.41,-45,26,1.68,5.4);
  tile(0x965041,-9,.38,-45,26.3,.23,5.55);
  tile(ivory,-19,1.72,-45,4,2.7,4.64);
  tile(steel,-19,2.42,-45,4.05,.74,4.69);
  for(let i=0;i<4;i++)tile(i%2?0x495a69:0x8b795e,-14+i*4.61,1.11,-45,4.42,1.43,4.45);
  tile(0x248fbd,0,-1.4,-79,390,.12,89);
  for(let i=0;i<164;i++)tile(i%4?0x67c6db:0xcefcff,70*sin(i*3.4),-1.32,-37-i%41,.6+i%5,.025,.08);
  for(let i=-24;i<=24;i++){
    const h=3+Math.abs(12*sin(i*23.4));
    tile(i%3?0x98abba:0xb6b2ab,i*6,h/2-1,-110+i%3,5,h,8);
  }
  cyl(ivory,17,10,-92,.48,24,1.4,root);
  for(let i=0;i<4;i++)cyl(i%2?steel:ivory,17,21+i,-92,1.96,.92,1.97,root);
  cyl(steel,17,28,-92,.16,10,.3,root);
  for(let i=-7;i<7;i++){
    const x=i*10;
    tile(0xbba991,x,-.6,-72,1.4,10,2.2);
    tile(steel,x,4.5,-72,10,.52,3);
    for(const side of [-1,1])rod(steel,[x+side*5,4,-71],[x,1.6,-71],.11,root);
  }
  for(let i=0;i<26;i++){
    const a=i*5.72;
    tile(0x887869,-46+i*3.62,.012,-32,.7,.024,.27);
    cyl(steel,-46+i*3.62,.27,-32,.22,.52,.2,root);
    for(const s of [-1,1]){
      const z=-33+i*2.65,x=s*(49+sin(a));
      cyl(0x684937,x,2,z,.14,5,.25,root);
      rock([0x438257,0x759740,0x99aa49][i%3],x,4.6+sin(a),z,2.47,2.72,2.62,root);
    }
  }
  const fragile=new Map();
  for(const p of props){
    const g=group(p.x,p.y,p.z,root);
    if(p.kind==='glass'){
      box(0xffd493,0,0,0,p.w,p.h,p.d,g);
    }else{
      box(0xc48041,0,0,0,p.w,p.h,p.d,g);
      for(const s of [-1,1])box(steel,s*.23,0,0,.036,p.h+.018,p.d+.016,g);
      box(ivory,0,.03,.345,.26,.16,.018,g);
    }
    fragile.set(p,g);
  }
  for(const b of blocks){
    const {kind,x,z,w,d,h,color,base:y}=b;
    if(kind==='drum'){
      for(const v of [z-.51,z+.51]){
        cyl(color,x,.69,v,.496,1.38,.496,root);
        cyl(ivory,x,.78,v,.5,.224,.5,root);
        for(const y of [.039,.471,1.028,1.362])cyl(steel,x,y,v,.505,.034,.505,root);
        cyl(steel,x+.161,1.389,v+.127,.072,.019,.072,root);
      }
    }else if(kind==='stair'){
      for(let j=0;j<20;j++){
        const v=z+d/2-(j+.5)*d/20;
        tile(steel,x,h*(j+1)/20-.096,v,3,.192,d/20);
        tile(gold,x,h*(j+1)/20-.029,v+.18,3,.058,.045);
      }
      for(const s of [-1,1]){
        const u=x+s*1.47;
        for(let j=0;j<=5;j++)tile(gold,u,1.16/2+j*h/5,z+d/2-j*d/5,.072,1.16,.072);
        for(const rise of [.62,1.15])rod(gold,[u,rise,z+d/2],[u,h+rise,z-d/2],.055,root);
      }
    }else if(kind==='crate'){
      const nx=Math.max(1,Math.round(w/1.9)),nz=Math.max(1,Math.round(d/1.9)),ny=Math.max(1,Math.round(h/1.8));
      const W=w/nx,H=h/ny,D=d/nz;
      for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)for(let l=0;l<ny;l++){
        const u=b.l+(i+.5)*W,v=b.n+(j+.5)*D,t=y+(l+.5)*H;
        tile((i+j+l)%2?0xb47238:0xdf9f57,u,t,v,W-.02,H-.02,D-.02);
        for(const s of [-1,1]){
          for(const a of [-1,1]){
            tile(0xf0bd79,u+a*(W/2-.065),t,v+s*D/2,.125,H,.07);
            tile(0xe3a969,u,t+s*(H/2-.074),v+a*D/2,W-.17,.133,.08);
            if(s===1&&a===1)rod(0xf5c27c,[u-W*.45,t-a*H*.41,v+D/2],[u+W*.45,t+a*H*.41,v+D/2],.062,root);
          }
          rod(0xffce87,[u+s*W/2,t-H*.45,v-D*.44],[u+s*W/2,t+H*.45,v+D*.44],.076,root);
          rod(0xeeb56f,[u-W*.44,t-H*.41,v+s*D/2],[u+W*.44,t+H*.41,v+s*D/2],.065,root);
        }
      }
    }else if(kind==='truck'||kind==='tram'||kind==='fork'){
      tile(tire,x,.55,z,w,.37,d);
      tile(color,x,h*.49,z,w,.81,d);
      const tram=kind==='tram',cab=tram?x:x-w*.31;
      tile(steel,cab,h*.738,z,tram?w-.2:w*.37,h*.39,d-.2);
      tile(color,cab,h-.073,z,tram?w:w*.42,.146,d);
      for(const s of [-1,1]){
        for(let i=-1;i<2;i++)tile(color,cab,h*.76,z+i*d*.43,tram?w:w*.375,h*.41,.089);
        for(const a of [-1,1]){
          const g=group(x+w*.33*a,.475,z+s*d*.47,root);
          cyl(tire,0,0,0,.464,.34,.464,g).rotation.x=PI/2;
          cyl(0xa8a9a3,0,0,s*.18,.244,.04,.244,g).rotation.x=PI/2;
        }
      }
      if(!tram)tile(kind==='fork'?steel:0x6f704d,x+w*.19,h*.705,z,w*.597,h*.5,d-.06);
      if(kind==='fork')for(const s of [-1,1])tile(steel,x-.99,1.35,z+s*.67,.15,2.7,.12);
    }else{
      tile(color,x,y+h*.5,z,w,h,d);
      if(kind==='container'){
        for(let i=b.l+.13;i<b.r;i+=.413)tile(color,i,h/2,z,.098,h-.12,d+.1);
        for(let i=b.n+.14;i<b.s;i+=.51)tile(color,x,h/2,i,w+.115,h-.16,.092);
        for(const s of [-1,1])tile(steel,x,h/2+s*(h/2-.08),z,w+.08,.14,d+.08);
        if(w>d)stencil('江城港务',x,1.83,z+d/2+.068,3.6);
      }
      if(['wall','hall','booth','shed'].includes(kind)){
        tile(0x93877e,x,h+.012,z,w+.136,.161,d+.138);
        tile(0x726965,x,.273,z,w+.077,.547,d+.077);
      }
      if(kind==='shed'||kind==='booth'){
        for(const s of [-1,1]){
          tile(steel,x+s*w/2,1.61,z,.082,1.87,d*.75);
          for(let i=-1;i<=1;i++)tile(0x79a2ab,x+s*(w/2+.053),1.73,z+d*.238*i,.049,1.34,d*.213);
        }
        tile(steel,x,h+.115,z,w+.51,.161,d+.51);
      }
      if(kind==='wall'&&Math.abs(x)===29){
        const a=x<0?PI/2:-PI/2;
        stencil(x<0?'西站车场':'东装卸区',x-Math.sign(x)*.35,2.04,z,4.5,-a);
      }
      if(kind==='hall'){
        for(const s of [-1,1]){
          for(const i of [-1,1])tile(steel,x+i*(w/2-.16),4,z+s*(d/2-.16),.39,8,.4);
        }
        for(let i=0;i<16;i++){
          const y=.72+i*.34;
          tile(0x90402a,x,y,z,w+.024,.021,d+.024);
          for(let j=.5+(i%2)*.44;j<Math.max(w,d);j+=.88){
            if(w>d)tile(0x9f422e,b.l+j,y-.17,z,.015,.308,d+.019);
            else tile(0x9f422e,x,y-.17,b.n+j,w+.019,.308,.015);
          }
        }
      }
    }
  }
  stencil('转 运 仓 库',0,4.52,-20.36,8,PI);
  stencil('江 城 货 场',0,4.45,8.36,8);
  for(const s of [-1,1]){
    stencil('03',s*21.62,4,1,5,-s*PI/2);
    for(const x of [-13,-5.5,5.5,13]){
      const z=s<0?-20:8;
      tile(steel,x,2.5,z,.195,5,.83);
      for(let j=0;j<6;j++)tile(gold,x,.28+j*.54,z,.225,.236,.852).rotation.z=-.26;
    }
    for(const x of [-19,-15,-10,-5,0,5,10,15,19]){
      if(s>0&&Math.abs(x)>15)continue;
      tile(gold,x,4.36,-14+s*1.45,.073,1.12,.073);
    }
    for(const y of [4.32,4.9])tile(gold,0,y,-14+s*1.45,s>0?30:39,.084,.084);
    for(let j=-4;j<=4;j++){
      tile(gold,j*4.7,.015,-6+s*2,3.38,.027,.147);
      if(s<0)tile(steel,j*4.7,8.41,-6,.26,.34,28);
      for(let i=-3;i<4;i++)rod(steel,[j*4.7,8.42,-4+i*4+s*2],[j*4.7,9.74,-4+i*4],.103,root);
    }
    tile(0x627082,0,9.81,-6+s*8.6,45,.26,11.36);
    tile(steel,0,8.44,-6+s*6,45,.25,.29);
    tile(gold,0,10,-27+s*3,24,.84,.83);
    tile(gold,s*10,10,-27,1.2,.96,7.14);
    for(const x of [-14,0,14]){
      const z=-6+s*6;
      cyl(steel,x,7.63,z,.035,1.62,.035,root);
      cyl(steel,x,6.84,z,.24,.43,.61,root);
      cyl('!#ffe2a0',x,6.599,z,.51,.06,.51,root);
    }
    for(const x of [-15,0,15])tile(0xffce43,x,.013,26+s*2.2,9,.023,.127);
  }
  tile(gold,0,10.45,-27,3,1.13,8.5);
  for(const s of [-1,1])rod(tire,[s*.41,10,-27],[s*.41,6,-27],.049,root);
  tile(gold,0,6,-27,1.17,.87,.8);
  tile(0x958e85,0,6,26,99,.78,7);
  for(const s of [-1,1])tile(gold,0,6.97,26+3.34*s,99,.15,.13);
  for(let i=-8;i<=8;i++)for(const s of [-1,1])tile(steel,i*6,6.72,26+3.34*s,.11,.72,.11);
  return fragile;
}
