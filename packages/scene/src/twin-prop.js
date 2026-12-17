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
    if((j===2||j===3)&&i>=2&&i<10)continue;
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
  // Remove the upper eight facets between the bulkheads. Carry their
  // exact edges down to the cockpit floor and across the sliding canopy.
  const arches=[],glass=[];
  for(let i=2;i<=4;i++){
    const rim=Array.from({length:9},(_,k)=>at(sections[i],(k+2)*tau/24));
    const [x,y,z]=rim[0];
    if(i!==3){
      for(let j=0;j<8;j++)quad(rim[j],rim[j+1],[rim[j+1][0],y,z],[rim[j][0],y,z],white);
      quad([x,y,z],[-x,y,z],[-x,.758,z],[x,.758,z],ink);
    }
    if(i>2){
      const [a,b,c]=arches.at(-1)[0];
      for(const s of [-1,1]){
        quad([s*a,b,c],[s*x,y,z],[s*x,.758,z],[s*a,.758,c],steel);
        rod(white,[s*a,b,c],[s*x,y,z],.019,body);
      }
      quad([a,.758,c],[x,.758,z],[-x,.758,z],[-a,.758,c],ink);
    }
    arches.push(rim);
  }
  const arch=(z,w,h,y)=>Array.from({length:9},(_,i)=>{
    const a=i*Math.PI/8;
    return [w*Math.cos(a),y+h*Math.sin(a),z];
  });
  const canopy=[arches[0],arch(-.32,.332,.508,.956),arch(.04,.383,.616,.976),
    arch(.375,.375,.524,.981),arches[2]];
  for(let i=1;i<canopy.length;i++)for(let j=0;j<8;j++){
    const a=canopy[i-1],b=canopy[i];
    glass.push(...a[j],...a[j+1],...b[j],...b[j],...a[j+1],...b[j+1]);
    if(i===1||i===4)rod(white,b[j],b[j+1],.014,body);
  }
  const dome=new T.BufferGeometry();
  dome.setAttribute('position',new T.Float32BufferAttribute(glass,3));
  dome.computeVertexNormals();
  const glazing=new T.Mesh(dome,new T.MeshStandardMaterial({
    color:0x82cef2,transparent:true,opacity:.24,roughness:.18,depthWrite:false,side:T.DoubleSide
  }));
  glazing.name='Tour canopy';
  body.add(glazing);
  box(0x9b5637,0,.847,-.056,.397,.102,.345,body);
  box(0xc07944,0,1.069,-.233,.403,.502,.102,body).rotation.x=-.21;
  box(ink,0,1.318,-.284,.253,.125,.091,body);
  box(steel,0,1.013,.61,.58,.256,.167,body);
  for(let j=-2;j<=2;j++){
    cyl(silver,j*.108,1.064,.518,.049,.015,.049,body).rotation.x=Math.PI/2;
    cyl(ink,j*.108,1.064,.51,.044,.012,.044,body).rotation.x=Math.PI/2;
    for(let k=-2;k<=2;k++){
      const a=k*.87;
      box(white,j*.108+.035*Math.sin(a),1.064+.035*Math.cos(a),.502,.004,.009,.003,body).rotation.z=-a;
    }
    box(gold,j*.108,1.074,.499,.005,.041,.004,body).rotation.z=.51*j;
  }
  rod(ink,[0,.818,.33],[0,1.008,.297],.016,body);
  rod(ink,[-.103,1.008,.297],[.103,1.008,.297],.013,body);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const shell=new T.Mesh(geometry,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}));
  shell.castShadow=shell.receiveShadow=true;
  shell.name='Twin shell';
  body.add(shell);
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
