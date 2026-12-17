import {cream,white,gold,steel,tau} from './palette.js';

const bronze=0x76533d;

// The chamber and terrace share the civic podium's world-space floor.
export function chamber(api){
  const {T,scene}=api;
  const {sin,cos,abs,hypot,PI}=Math;
  const X=-16,Y=3.4,Z=10.75,R=2.72,H=2.42;
  // Pivot the chamber east, toward the open escalator landing. Keep
  // terrace furniture, balustrades and the podium in world coordinates.
  const room=api.group(X-Z,0,Z+X);
  room.name='Council chamber';
  room.rotation.y=PI/2;
  const inside=fn=>(...args)=>fn(...args,room);
  const [box,cyl,rock,rod,sign]=[api.box,api.cyl,api.rock,api.rod,api.sign].map(inside);
  const walnut=0x984e2c,oak=0xe19848,scarlet=0xa32036;
  const at=(a,r,h)=>[X+r*sin(a),Y+h,Z+r*cos(a)];
  function bay(c,a,r,h,w,height,d){
    box(c,...at(a,r,h),w,height,d).rotation.y=a;
  }
  const glass=[],shell=[],lining=[],tints=[];
  function panel(a,b,height){
    const up=([x,y,z])=>[x,y+height,z];
    glass.push(...a,...b,...up(b),...a,...up(b),...up(a));
  }
  function mesh(name,vertices,material,colors,parent=room){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const m=new T.Mesh(g,material);
    m.name=name;
    parent.add(m);
    return m;
  }

  // A shallow saucer outside and a warm, folded acoustic lining inside.
  // Offset alternate latitude rings by half a bay for triangular facets.
  const N=40;
  function vault(buffer,radius,rise,base){
    const point=(j,i)=>{
      const a=(i+(j%2)*.5)*tau/N,t=j*PI/14;
      return at(a,radius*cos(t),base+rise*sin(t));
    };
    function triangle(a,b,c,i){
      buffer.push(...a,...b,...c);
      if(buffer===lining){
        const rgb=new T.Color([0xed9d47,0xffbd62,0xf8ae4f,0xffd37c,0xdb8138][i%5]).toArray();
        tints.push(...rgb,...rgb,...rgb);
      }
    }
    for(let j=0;j<7;j++)for(let i=0;i<N;i++){
      const k=i+j%2;
      triangle(point(j,i),point(j,i+1),point(j+1,k),i*7+j);
      if(j<6)triangle(point(j,i+1),point(j+1,k+1),point(j+1,k),i*3+j+2);
    }
  }
  vault(shell,3.06,.87,H+.13);
  vault(lining,2.76,.43,H);
  const roof=mesh('Council dome',shell,new T.MeshStandardMaterial({color:white,roughness:.68}));
  roof.castShadow=roof.receiveShadow=true;
  mesh('Amber soffit',lining,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide}),tints);
  for(let i=0;i<N;i++){
    const a=i*tau/N,b=(i+1)*tau/N,mid=(a+b)/2;
    bay(cream,mid,2.875,H+.062,.483,.136,.355);
    for(const r of [.86,1.76,2.58]){
      const h=H+.43*Math.sqrt(1-(r/2.76)**2)-.055;
      bay('!#fff3c2',mid,r*.997,h,r*.159,.028,.033);
    }
    // Leave six bays clear for the double doors.
    if(i<3||i>=N-3)continue;
    if(i<18||i>=22)panel(at(a,R,0),at(b,R,0),H);
    const pier=i%8===0;
    bay(pier?walnut:steel,a,R,H/2,pier?.19:.036,H,pier?.18:.055);
    for(const h of [.06,1.95,H-.045])bay(steel,mid,R*.997,h,.431,h===1.95?.032:.08,.057);
    if(pier){
      bay(bronze,a,2.61,1.52,.15,.38,.04);
      bay(gold,a,2.58,1.52,.11,.31,.04);
      api.lanterns.push(...at(a+PI/2,2.54,1.52));
    }
  }
  // Doors fold back beside the entrance so the terrace stays navigable.
  for(const k of [-1,1]){
    const x=X+k*1.23,z=Z+2.43;
    box(bronze,x,Y+H/2,z,.075,H,.075);
    panel([x,Y,z],[x+k*.92,Y,z-.46],2.14);
    const end=x+k*.92;
    box(bronze,end,Y+1.07,z-.46,.045,2.14,.055);
    for(const h of [.07,2.1])
      box(bronze,x+k*.46,Y+h,z-.23,1.03,.09,.06).rotation.y=k*.464;
    box(gold,end-k*.12,Y+.95,z-.4,.033,.32,.04);
  }
  box(bronze,X,Y+2.15,Z+2.43,2.48,.075,.09);
  panel([X-1.23,Y+2.15,Z+2.43],[X+1.23,Y+2.15,Z+2.43],H-2.15);

  sign('COUNCIL CHAMBER',X,Y+2.28,Z+2.49,1.34);
  sign('←  LOBBY',X,Y+2.28,Z+2.37,1.14).rotation.y=PI;

  // Mayor's dais, civic crest, flags and clipped bay trees.
  box(0x163952,X,Y+1.21,Z-2.51,1.76,H,.11);
  sign('CITY OF TORONTO',X,Y+1.53,Z-2.447,1.49);
  for(const k of [-1,1]){
    for(let i=0;i<3;i++){
      const h=.17+i*.043+(k===1?.07:0);
      box(cream,X+k*(.07+i*.051),Y+1.76+h/2,Z-2.44,.029,h,.022);
    }
    const x=X+k*.79;
    cyl(bronze,x,Y+.99,Z-2.18,.018,1.98,.018);
    rock(gold,x,Y+2,Z-2.18,.053,.053,.053);
    for(let i=0;i<6;i++){
      const c=k===1?0x184d9c:i===0||i===5?0xcf1b2c:white;
      box(c,x+k*(.03+i*.055),Y+1.32-.019*i,Z-2.16+.019*sin(i*2),.063,.86,.034);
    }
    rock(0xe92b35,x+k*.16,Y+1.26,Z-2.11,.081,.105,.018);
    cyl(cream,X+k*1.29,Y+.193,Z-1.84,.2,.386,.2);
    cyl(walnut,X+k*1.29,Y+.53,Z-1.84,.037,.35,.037);
    rock(0x94b842,X+k*1.29,Y+.86,Z-1.84,.29,.32,.29);
  }
  cyl(oak,X,Y+.049,Z-1.81,.77,.098,.76);
  cyl(walnut,X,Y+.37,Z-1.54,.70,.55,.33);
  cyl(oak,X,Y+.66,Z-1.54,.74,.065,.36);
  box(scarlet,X,Y+.79,Z-2.04,.48,.69,.13);
  cyl(oak,X,Y+.014,Z,1.05,.028,1.05);
  cyl(scarlet,X,Y+.032,Z,1.023,.012,1.023);
  // Each attendee faces the centre. Keep the open centre aisle clear.
  function delegate(a,r,index,base=0){
    const skin=[0xffbf85,0xac6442,0xe39c69,0x8c4936][index%4];
    const hair=[0x45202a,0x251d23,0x966041,0x373040,0xe3d1b7][index%5];
    const suit=[0x233961,0x294463,0x485760,0x6b2844][index%4];
    const local=(x,y,z)=>[X+(r-z)*sin(a)+x*cos(a),Y+y+base,Z+(r-z)*cos(a)-x*sin(a)];
    const form=(c,x,y,z,w,h,d)=>rock(c,...local(x,y,z),w,h,d).rotation.y=a;
    form(suit,0,.567,0,.155,.244,.119);
    form(white,0,.686,.102,.073,.095,.024);
    form(0xbb3e2c,0,.66,.125,.026,.068,.018);
    form(skin,0,.887,.017,.152,.17,.139);
    form(hair,0,.992,-.012,.162,.103,.148);
    if(index%2)form(hair,0,.857,-.084,.165,.154,.091);
    for(const k of [-1,1]){
      form(steel,.05*k,.899,.13,.015,.021,.017);
      rod(steel,local(k*.077,.39,0),local(k*.077,.35,.151),.064);
      rod(steel,local(k*.077,.35,.151),local(k*.077,.085,.164),.052);
      form(0x291e22,k*.077,.06,.199,.061,.049,.098);
      rod(suit,local(k*.12,.719,0),local(k*.197,.542,.135),.056);
      rod(suit,local(k*.197,.542,.135),local(k*.114,.629,.261),.047);
      form(skin,k*.105,.636,.285,.048,.039,.047);
    }
  }
  delegate(PI,1.906,4,.146);
  // Two horseshoe rows with leather chairs, open agendas and microphones.
  for(const k of [-1,1])for(const row of [0,1]){
    const count=row?6:4,r=row?2.01:1.27;
    const step=1.32/count,w=2*r*Math.tan(step/2);
    for(let i=0;i<count;i++){
      const a=k*(.76+(i+.5)*step);
      if((i+row+(k>0?1:0))%3===1)delegate(a,r+.302,i+row+(k>0?3:0));
      bay(walnut,a,r,.264,w,.528,.21);
      bay(oak,a,r,.55,w+.012,.055,.325);
      bay(bronze,a,r+.31,.135,.08,.27,.09);
      bay(scarlet,a,r+.31,.297,.32,.095,.315);
      bay(scarlet,a,r+.452,.482,.32,.392,.078);
      bay(0x97243c,a,r,.587,.22,.018,.155);
      bay(white,a,r,.6,.205,.012,.142);
      rod(steel,at(a+.14/r,r-.09,.58),at(a+.14/r,r+.013,.73),.011);
      rock(steel,...at(a+.14/r,r+.013,.73),.023,.022,.029);
    }
  }
  // Bake the quarter-turn into the shared world-space glazing.
  for(let i=0;i<glass.length;i+=3){
    const x=glass[i],z=glass[i+2];
    glass[i]=X+z-Z;
    glass[i+2]=Z+X-x;
  }
  terraceFurniture(api,panel,X,Y);
  mesh('Council and terrace glazing',glass,new T.MeshStandardMaterial({
    color:0x83c6ef,roughness:.19,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide
  }),null,scene);
  return (x,z)=>{
    if(z>13.57&&abs(x-X)>1.54&&abs(x-X)<5.96)return false;
    // Inverse rotation into the chamber's original aisle coordinates.
    const dx=abs(z-Z),dz=x-X,r=hypot(dx,dz);
    if(dx>1.02&&dx<2.34&&abs(dz-(3.045-.5*dx))<.23)return false;
    if(r>R+.16)return true;
    if(r>R-.16)return dz>0&&dx<1.02;
    if(dz<-.97&&dx<.88)return false;
    if(r>1&&Math.atan2(dx,dz)>.69)return false;
    return true;
  };
}

function terraceFurniture({box,rock},panel,X,Y){
  const {abs,hypot,sin,cos}=Math;
  function railing(x,z,u,v){
    const n=Math.ceil(hypot(u-x,v-z)/1.3);
    panel([x,Y,z],[u,Y,v],.72);
    box(bronze,(x+u)/2,Y+.72,(z+v)/2,abs(u-x)+.05,.045,abs(v-z)+.05);
    for(let i=0;i<=n;i++)box(steel,x+(u-x)*i/n,Y+.36,z+(v-z)*i/n,.036,.72,.036);
  }
  railing(-24.72,14.62,-7.28,14.62);
  for(const side of [-1,1]){
    const x=X+side*8.72;
    railing(x,5.68,x,14.62);
    railing(x,5.68,X+side*3.12,5.68);
    for(const offset of [2.7,4.79]){
      const u=X+offset*side;
      box(cream,u,Y+.15,14.37,2.04,.30,.39);
      box(0x618330,u,Y+.308,14.37,1.97,.026,.34);
      box(gold,u,Y+.16,14.17,.15,.104,.018);
      for(let i=0;i<9;i++){
        const px=u+(i-4)*.214;
        rock(i%2?0x97b426:0x64892a,px,Y+.418,14.37,.178,.147,.162);
        for(let j=0;j<3;j++)rock([0xff7eab,0xffc2d5,white][(i+j)%3],
          px+.073*sin(j*2),Y+.54+.052*sin(i*3+j),14.37+.083*cos(j*2),.068,.071,.075);
      }
      box(cream,u,Y+.315,13.89,1.44,.129,.35);
      for(const k of [-1,1])box(0xb69277,u+k*.54,Y+.13,13.89,.17,.26,.28);
    }
  }
}
