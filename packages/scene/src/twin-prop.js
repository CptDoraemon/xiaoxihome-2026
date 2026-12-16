import {steel,white,gold,tau} from './palette.js';

// Shared by the flying club apron and the island airstrip. Nose along +Z.
export function twinProp({T,group,box,cyl,ball,rod,barriers},x,y,z,yaw,size,parent,mobile=false){
  const body=group(x,y,z,parent),gear=group(0,0,0,body),props=[];
  Object.assign(body.userData,{gear,props});
  body.name='Flying club twin';
  body.rotation.y=yaw;
  body.scale.setScalar(size);
  const paint=0xd61929,ink=0x212333,silver=0xbfcbd4;
  const pos=[],colors=[];
  function quad(a,b,c,d,color){
    const rgb=new T.Color(color);
    for(const p of [a,b,c,a,c,d]){
      pos.push(...p);
      colors.push(rgb.r,rgb.g,rgb.b);
    }
  }
  // Shaped sections let the lower red stripe sweep up into the tail.
  const sections=[[-2.29,1.043,.043,.04],[-1.94,1.012,.142,.119],
    [-.61,.841,.334,.261],[.04,.804,.442,.345],[.78,.807,.421,.359],
    [1.36,.792,.272,.245],[1.65,.798,.013,.013]];
  const at=([d,h,w,r],a)=>[w*Math.cos(a),h+r*Math.sin(a),d];
  for(let j=0;j<sections.length-1;j++)for(let i=0;i<24;i++){
    const a=i*tau/24,b=(i+1)*tau/24,l=sections[j],r=sections[j+1];
    quad(at(l,a),at(r,a),at(r,b),at(l,b),i>=13&&i<=22||j<5&&(i===0||i===11)?paint:white);
  }
  for(const s of [-1,1]){
    const wing=(u,v,h)=>[s*u,.837-u*.062+.12*h, .081+v*(.647-u*.125)];
    for(const [a,b,c] of [[-1,-.38,paint],[-.38,.25,white],[.25,1,paint]]){
      quad(wing(.29,a,0),wing(2.96,a,0),wing(2.96,b,0),wing(.29,b,0),paint);
      quad(wing(.29,a,1),wing(2.96,a,1),wing(2.96,b,1),wing(.29,b,1),c);
      quad(wing(2.96,a,0),wing(2.96,b,0),wing(2.96,b,1),wing(2.96,a,1),paint);
    }
    for(const a of [-1,1])quad(wing(.29,a,0),wing(.29,a,1),wing(2.96,a,1),wing(2.96,a,0),paint);
    const fin=(d,h)=>[s*.047,h,d];
    quad(fin(-1.49,1.02),fin(-2.03,1.98),fin(-2.38,1.98),fin(-2.28,1.02),paint);
    quad([s*.05,1.12,-2.04],[s*.05,1.88,-2.2],[s*.05,1.88,-2.34],[s*.05,1.12,-2.23],white);
    box(paint,s*.534,1.048,-1.837,1.03,.085,.438,body);
    box(white,s*.631,1.094,-1.86,.64,.015,.156,body);
    const u=s*.982;
    ball(paint,u,.784,.182,.33,.311,.737,body);
    cyl(ink,u,.784,.786,.234,.103,.234,body).rotation.x=Math.PI/2;
    const rotor=group(u,.784,.915,body);
    props.push(rotor);
    for(let j=0;j<3;j++){
      const a=j*tau/3+.13*s;
      for(const [r,l,c] of [[.352,.543,ink],[.66,.081,gold]]){
        box(c,r*Math.sin(a),r*Math.cos(a),0,.119,l,.041,rotor).rotation.z=-a;
      }
    }
    ball(silver,u,.784,.955,.118,.118,.173,body);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const shell=new T.Mesh(geometry,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}));
  shell.castShadow=shell.receiveShadow=true;
  body.add(shell);
  const canopy=new T.Mesh(new T.SphereGeometry(1,18,8,0,tau,0,Math.PI/2),
    new T.MeshStandardMaterial({color:0x69c7f4,transparent:true,opacity:.39,roughness:.18,depthWrite:false}));
  canopy.position.set(0,1.022,.129);
  canopy.scale.set(.373,.58,.843);
  body.add(canopy);
  for(let i=0;i<10;i++){
    const arch=j=>[.354*Math.cos(j*Math.PI/10),1.02+.549*Math.sin(j*Math.PI/10),-.137];
    rod(white,arch(i),arch(i+1),.017,body);
  }
  box(0xc07944,0,1.228,-.155,.409,.382,.109,body).rotation.x=-.23;
  box(steel,0,1.129,.611,.41,.184,.133,body);
  for(const u of [-.11,0,.11])box(gold,u,1.168,.541,.061,.044,.015,body);
  for(const s of [-1,0,1]){
    const d=s?-.179:1.137,u=s*1.18;
    rod(silver,[s*.951,.655,d-.07],[u,.176,d],.055,gear);
    cyl(ink,u,.176,d,.176,.106,.176,gear).rotation.z=Math.PI/2;
    cyl(silver,u,.176,d,.093,.12,.093,gear).rotation.z=Math.PI/2;
  }
  if(!mobile)barriers.push((a,b)=>{
    const u=((a-x)*Math.cos(yaw)-(b-z)*Math.sin(yaw))/size;
    const v=((a-x)*Math.sin(yaw)+(b-z)*Math.cos(yaw))/size;
    return Math.abs(u)<.65&&v>-2.5&&v<1.81||Math.abs(u)<3.07&&Math.abs(v)<.69;
  });
  return body;
}
