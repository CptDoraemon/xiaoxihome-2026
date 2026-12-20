import {ridges,elevation} from './ring.js';
import {label} from './shop-sign.js';

const {PI,sin,cos,abs,hypot,atan2}=Math;
const [junctionX,junctionZ]=ridges[1];
const dx=5.36,dz=-2.96,run=hypot(dx,dz),x=junctionX+dx,z=junctionZ+dz;
const deck=17.14,heading=atan2(-dx,-dz);
const wood=0x723529,red=0xb14632,bronze=0xc88d48,jade=0x236560;
const stone=0xcbbda0,cream=0xf1dfb8,ink=0x203d46;
const angle=i=>PI*(16+60*i)/180;
const radial=(i,r,y)=>[r*cos(angle(i)),y,r*sin(angle(i))];

// The two western bays face the tower and the lake skyline. Each tile
// course lifts more sharply near a hip than in the middle of a bay.
function canopy({T,rod,cyl,ball},root){
  const pos=[],rgb=[];
  function panel(a,b,c,d,tint){
    const color=new T.Color(tint);
    for(const p of [a,b,c,a,c,d]){
      pos.push(...p);
      rgb.push(color.r,color.g,color.b);
    }
  }
  for(let i=0;i<6;i++){
    const point=(u,t,h=0)=>{
      const radius=3.62*(1-t)+.09*t;
      const y=3.24+1.82*t*t+.63*(2*u-1)**4*(1-t)**3+h;
      return [radius*((1-u)*cos(angle(i))+u*cos(angle(i+1))),y,
        radius*((1-u)*sin(angle(i))+u*sin(angle(i+1)))];
    };
    for(let k=0;k<12;k++){
      const u=k/12,v=(k+1)/12;
      for(let j=0;j<6;j++){
        const a=j/6,b=(j+1)/6;
        panel(point(u,a),point(u,b),point(v,b),point(v,a),k%2?0x285658:0x39706b);
        panel(point(u,a,-.13),point(v,a,-.13),point(v,b,-.13),point(u,b,-.13),wood);
        if(k===0)rod(ink,point(0,a,.063),point(0,b,.063),.087,root);
      }
      panel(point(u,0),point(v,0),point(v,0,-.13),point(u,0,-.13),bronze);
    }
    ball(bronze,...point(0,0,.1),.097,.115,.097,root);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();
  const roof=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}));
  roof.castShadow=roof.receiveShadow=true;
  root.add(roof);
  cyl(ink,0,5.08,0,.22,.24,.22,root);
  ball(bronze,0,5.36,0,.162,.217,.162,root);
  cyl(bronze,0,5.65,0,.031,.344,.031,root);
}

function structure(kit,root){
  const {group,box,cyl,rod,rock}=kit;
  const hex=(color,y,r,h)=>{
    const geo=new kit.T.CylinderGeometry(r,r,h,6);
    const mesh=new kit.T.Mesh(geo,new kit.T.MeshStandardMaterial({color}));
    mesh.rotation.y=PI/2-angle(0);
    mesh.position.y=y;
    mesh.receiveShadow=true;
    root.add(mesh);
  };
  hex(0x837b6b,-.36,2.89,.56);
  hex(cream,-.08,2.98,.16);
  hex(stone,.007,2.75,.022);
  for(let i=0;i<6;i++){
    const [u,,v]=radial(i,2.5,0);
    const floor=elevation(x+u,z+v)-deck;
    cyl(0x918573,u,(floor-.84)/2,v,.232,.84-floor,.232,root);
    cyl(stone,u,.122,v,.239,.259,.239,root);
    cyl(wood,u,.314,v,.184,.139,.184,root);
    cyl(red,u,1.67,v,.131,2.676,.131,root);
    for(const h of [.412,2.59,2.94])cyl(bronze,u,h,v,.153,.061,.153,root);
    const [a,,b]=radial(i+.5,2.5*cos(PI/6),0);
    const bay=group(a,0,b,root);
    bay.rotation.y=PI/2-angle(i+.5);
    const beam=(tint,y,w,h,d)=>box(tint,0,y,0,w,h,d,bay);
    beam(wood,2.946,2.73,.256,.235);
    beam(jade,2.795,2.42,.136,.19);
    beam(bronze,2.713,2.34,.037,.209);
    for(const k of [-1,1]){
      rod(wood,[k*1.19,2.28,0],[k*.71,2.82,0],.073,bay);
      box(bronze,k*.956,2.65,0,.13,.13,.203,bay).rotation.z=PI/4;
      box(jade,k*1.193,3.102,0,.604,.156,.55,bay);
    }
    // Keep the west entrance open, with a low rail at the skyline.
    if(i!==2){
      beam(wood,.765,2.48,.092,.13);
      beam(red,.257,2.42,.086,.095);
      for(let j=-3;j<=3;j++)box(red,j*.295,.507,0,.047,.46,.071,bay);
      if(i!==3){
        box(wood,0,.428,-.223,2.26,.12,.443,bay);
        for(const k of [-1,1])box(red,k*.88,.221,-.221,.091,.418,.323,bay);
      }
    }else{
      box(wood,0,2.75,.197,1.55,.437,.106,bay);
      label(kit,bay,'磨山亭',0,2.75,.263,1.49,'#154746','#ffe0a0',139);
    }
    // Soft light under the eaves, away from the open viewing axes.
    rod(wood,radial(i,2.35,3.04),radial(i,3.45,3.62),.087,root);
    cyl(ink,...radial(i,2.86,3.018),.024,.542,.024,root);
    cyl('!#ffda8a',...radial(i,2.86,2.637),.106,.296,.106,root);
    for(const h of [2.462,2.809])cyl(wood,...radial(i,2.86,h),.139,.066,.139,root);
    const petal=rock(jade,...radial(i,.36,.02),.314,.012,.126,root);
    petal.rotation.y=-angle(i);
    rod(wood,radial(i,2.5,3.04),radial(i,.12,4.62),.088,root);
  }
  cyl(bronze,0,.031,0,.185,.026,.185,root);
  cyl(wood,0,4.135,0,.049,1.138,.049,root);
  cyl(bronze,0,3.56,0,.416,.093,.416,root);
  cyl('!#ffe0a1',0,3.461,0,.318,.131,.318,root);
  canopy(kit,root);
}

function summit(kit,root){
  const {box,cyl,rock,rod}=kit;
  for(let j=0;j<9;j++){
    const t=(j+.5)/15;
    box(j%2?stone:cream,-dx*(1-t),-.097,-dz*(1-t),j<4?1.09:1.33,.149,run/15-.007,root).rotation.y=heading;
  }
  const path=kit.group(-dx,0,-dz,root);
  path.rotation.y=heading;
  box(0x827964,0,-.547,-2.61,1.28,.874,2.15,path);
  for(const k of [-1,1]){
    for(const s of [2.53,3.55]){
      cyl(0x887967,k*.707,.291,-s,.062,.758,.062,path);
      cyl(cream,k*.707,.677,-s,.088,.081,.088,path);
    }
    for(const h of [.225,.578])box(wood,k*.707,h,-3.04,.071,.068,1.03,path);
  }
  for(const [u,v,w,h] of [[-2.19,-1.64,1.2,1.59],[-.45,-2.18,1.49,2.12],
    [1.26,-2.06,1.26,2.06],[2.44,-.86,1.12,1.69],[2.54,1.01,.94,1.69],
    [1.28,2.03,1.26,2.32],[-.22,2.36,1.13,2.39],[-1.56,1.96,1.14,1.5]]){
    const y=elevation(x+u,z+v)-deck;
    rock(0x807c6d,u,Math.min(-h-.08,y*.5),v,w,Math.max(h,-y*.58),w,root);
    rock(0x729249,u,-.53,v,w*.8,.374,w*.74,root);
  }
  for(const [u,v,k] of [[3.86,-1.95,1],[4.45,-3.97,.89],[2.24,-4.43,.67],[-2.85,-3.33,.72],[-4.45,-3.66,.82]]){
    const y=elevation(x+u,z+v)-deck;
    const trunk=[u+.48*k,y+2.37*k,v];
    rod(0x684637,[u,y-.36,v],trunk,.137*k,root);
    for(let i=0;i<4;i++){
      const a=i*2.4,top=[u+k*cos(a),y+(2.25+i*.374)*k,v+k*sin(a)];
      rod(0x714832,trunk,top,.075*k,root);
      rock([0x376a40,0x648c3e,0x305d45,0x7f9e45][i],...top,1.17*k,.586*k,1.04*k,root);
    }
  }
  for(let i=0;i<34;i++){
    const t=i*.17,u=3.24*cos(t),v=3.24*sin(t);
    if(abs(t-2.72)<.51||v>2.38)continue;
    const y=elevation(x+u,z+v)-deck;
    rock(i%2?0x688634:0x3b7547,u,y+.145,v,.51,.39,.45,root);
    for(let k=0;k<3;k++)rock(k?0xe36971:0xffbd93,u+.19*cos(2*k),y+.473,v+.17*sin(2*k),.133,.147,.121,root);
  }
}

export function moshanPavilion(kit,body){
  const root=kit.group(x,deck,z);
  root.name='磨山观景亭';
  structure(kit,root);
  summit(kit,root);
  const views=[
    {yaw:.665,pitch:.012,fov:35},
    {yaw:1.738,pitch:.098,fov:21}
  ];
  const prompts=['望金融区','望黄鹤楼','退出观景'];
  let view=0;
  function surface(a,b){
    const u=a-x,v=b-z;
    if(abs(u)>6||abs(v)>3.6)return;
    const along=run+(u*dx+v*dz)/run,lateral=(u*dz-v*dx)/run;
    if(along>.94&&along<=run&&abs(lateral)<.445){
      // The entrance post is slightly off the approach axis.
      if(hypot(u-2.5*cos(angle(2)),v-2.5*sin(angle(2)))<.49)return null;
      return 17;
    }
    if(along>2.3&&along<3.65&&abs(lateral)<.988)return null;
    const r=hypot(u,v);
    if(r<1.65)return 17;
    if(r<2.91)return null;
  }
  function frame(camera){
    if(view){
      camera.position.set(x,deck+1.5,z);
      camera.fov=views[view-1].fov/Math.min(1,Math.max(.52,camera.aspect));
      camera.updateProjectionMatrix();
    }else if(surface(body.position.x,body.position.z)===17){
      camera.position.copy(body.position);
      camera.position.y+=1.43;
    }else return false;
    body.visible=false;
    return true;
  }
  return {
    x,z,deck,heading,views,surface,frame,
    reset(){view=0},
    action(){return hypot(body.position.x-x,body.position.z-z)<1.43?prompts[view]:''},
    interact(){
      view=(view+1)%3;
      return views[view-1]??{yaw:heading+PI,pitch:.12};
    }
  };
}
