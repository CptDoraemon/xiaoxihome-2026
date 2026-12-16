import {cream,white,steel,wood,gold,tau} from './palette.js';
const {cos,sin,PI}=Math;

// A shallow relief of the Toronto waterfront, behind the escalator.
function mural({box,cyl,rock,ball}){
  const sky=['!#ffb071','!#ff968e','!#ea91b9','!#ae94db','!#779fe6','!#67c8ff'];
  for(let j=0;j<6;j++) box(sky[j],-16,1.08+.32*j,5.947,10,.321,.02);
  cyl('!#ffdc63',-19.63,2.12,5.965,.5,.01,.5).rotation.x=PI/2;
  for(let j=0;j<36;j++){
    const x=-20.82+j*.275,h=.29+.9*(.5+.5*sin(j*13.71))*cos(j*.73)**2;
    box(['!#7064a2','!#4775bd','!#374990'][j%3],x,.92+h/2,5.98,.27,h,.016);
    box('!#ffbf80',x-.114,.92+h/2,5.989,.04,h,.008);
    rock(j%3?'!#598c65':'!#95c94b',x,1,6.01,.23,.12+.1*cos(j)**2,.02);
  }
  ball('!#ffdbb2',-19.12,1,6,.61,.38,.018);
  box('!#ffecbf',-18.29,1.85,6,.092,1.78,.02);
  ball('!#faf9e2',-18.29,2.28,6.01,.19,.076,.022);
  box('!#e2314b',-18.29,2.42,6.01,.044,.06,.02);
  box('!#1899ce',-16,.61,6,10,.72,.021);
  for(let i=0;i<54;i++){
    box(i%3?'!#79d7f9':'!#ffd582',-20.5+9*((i*.618)%1),.62+.28*sin(i*73),6.02,.13+.54*cos(i)**2,.023,.008);
  }
}

export function lobby(s){
  const {box,cyl,ball,rod,rock,part,sign}=s;
  const obstacles=[];
  box(cream,-16,1.6,5.86,17,3.2,.12);
  mural(s);
  // Soft reflected window and lamp bands break up the polished stone.
  const {T,scene}=s;
  const polish=new T.Mesh(new T.PlaneGeometry(16.9,8.6),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 point;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        point=world.xyz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader:`
      varying vec3 point;
      void main(){
        vec3 v=normalize(cameraPosition-point);
        vec2 p=point.xz+vec2(16.,-10.15);
        vec2 mirrored=p-v.xz*2.85/max(.12,v.y);
        float window=exp(-abs(p.y-4.3)*.48)*(.5+.5*cos(6.28*mirrored.x*.34));
        float glow=exp(-abs(length(mirrored)-.88)*2.8);
        vec2 spot=fract(mirrored/2.6)-.5;
        float light=exp(-dot(spot,spot)*31.);
        gl_FragColor=vec4(vec3(1.,.61,.22)*(.18*glow+.11*light)+vec3(.12,.13,.2)*window,.67);
      }`
  }));
  polish.position.set(-16,.021,10.15);
  polish.rotation.x=-PI/2;
  scene.add(polish);
  // Stone joints and alternating polished tiles sit just above plaza grade.
  box(0xb59082,-16,-.02,10.15,17,.052,8.66);
  for(let i=0;i<17;i++)for(let j=0;j<9;j++){
    box((i+j)%2?0xf8ddc7:0xf2cdb7,-24+i,.012,6.285+j*.965,.992,.012,.958);
  }
  // Keep the stair well clear of both the slab and the timber lining.
  function soffit(x,z,w,d){
    box(0x864427,x,3.26,z,w,.1,d);
    const n=Math.ceil(w/.24);
    for(let j=0;j<n;j++)
      box(j%3?0xe89b58:0xd78242,x-w/2+(j+.5)*w/n,3.183,z,w/n-.016,.014,d);
  }
  soffit(-16,11.035,17,6.93);
  soffit(-16,5.9,5.6,.16);
  for(const side of [-1,1]){
    soffit(-16+5.65*side,6.675,5.66,1.71);
    const x=-16+8.42*side;
    box(cream,x,.21,10.15,.16,.42,8.7);
    box(cream,x,3.07,10.15,.16,.26,8.7);
    for(let i=0;i<11;i++){
      box(steel,x,1.62,5.97+i*.839,.105,2.68,.066);
      box(steel,x,2.44,6.39+i*.839,.11,.064,.86);
    }
    for(const z of [6.3,8.65,11.25,14.08]){
      box(white,x-.1*side,1.6,z,.23,3.2,.37);
      box(wood,x-.23*side,2.36,z,.08,.59,.21);
      box('!#fff1ac',x-.28*side,2.36,z,.06,.47,.16);
    }
    for(const z of [8.2,10.8,13.42])for(const offset of [2.5,5.25,7.45]){
      box(wood,-16+offset*side,3.176,z,.37,.05,.37);
      box('!#fff0ad',-16+offset*side,3.144,z,.28,.024,.28);
    }
    const px=-16+side*5.82,pz=6.62;
    obstacles.push([px,pz,.73,.73]);
    cyl(cream,px,.24,pz,.355,.46,.355);
    cyl(wood,px,.85,pz,.055,.87,.055);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      rock(i%3?0x79a329:0x3d8736,px+.22*sin(a),1.41+.07*sin(i*5),pz+.22*cos(a),.31,.36,.31);
      rock(i%2?0xff71a9:0xffbdd1,px+.23*cos(a),.53,pz+.23*sin(a),.123,.125,.13);
    }
    rock(0xaeca24,px,1.69,pz,.37,.27,.36);
  }
  // Brass wall trim and a pair of standards beside the mural.
  for(const k of [-1,1]){
    const x=-16+4.86*k;
    cyl(steel,x,.072,6.62,.27,.13,.27);
    cyl(0xc59552,x,1.31,6.62,.029,2.6,.029);
    ball(gold,x,2.64,6.62,.071,.071,.071);
    for(let j=0;j<9;j++){
      const px=x-k*(.048+j*.094);
      box(k<0?(j<2||j>6?0xeb2222:white):0x27489b,px,1.79-.032*j,6.62+.044*sin(j*1.8),.11,1.19,.068);
    }
    rock(k<0?0xe62632:white,x-k*.428,1.65,6.716,.162,.19,.035);
  }
  for(const side of [-1,1]){
    const x=-16+side*2.63;
    sign(side<0?'← WEST LIFT':'EAST LIFT →',x,2.71,10.54,1.61);
    for(const k of [-1,1])box(steel,x+.7*k,3,10.53,.028,.41,.028);
    box(wood,x,2.71,10.51,1.69,.45,.05);
  }
  // Halo pendant and a brass-edged carpet framing the information desk.
  for(let i=0;i<3;i++){
    const a=tau*i/3;
    cyl(wood,-16+.88*cos(a),2.98,10.15+.88*sin(a),.013,.44,.013);
  }
  part('ring',wood,-16,2.78,10.15,.88,.88,1.44).rotation.x=PI/2;
  part('ring','!#fff8ba',-16,2.725,10.15,.88,.88,.86).rotation.x=PI/2;
  const oval=(c,y,w,h,d)=>cyl(c,-16,y,10.15,w,h,d);
  oval(gold,.027,2.01,.014,1.28);
  oval(0xb21930,.041,1.96,.015,1.23);
  oval('!#89edff',.1,1.57,.105,.79);
  oval(cream,.535,1.59,.78,.79);
  for(let i=0;i<60;i++){
    const a=tau*i/60;
    cyl(0xeab789,-16+1.575*cos(a),.54,10.15+.78*sin(a),.026,.76,.026);
  }
  oval(wood,.976,1.68,.11,.84);
  box(steel,-16,.66,10.96,1.06,.25,.084);
  sign('INFO',-16,.66,11.01,1);
  box(steel,-15.27,1.14,10.44,.081,.23,.073);
  box(steel,-15.27,1.39,10.44,.57,.35,.047).rotation.x=.18;
  rock(cream,-16.96,1.14,10.42,.125,.133,.123);
  for(let i=-2;i<=2;i++)rock(0xd33231,-16.96+i*.062,1.34,10.42,.056,.148,.057).rotation.z=-i*.39;
  // Receptionist with navy blazer, lapels and a red scarf.
  const navy=0x243461,skin=0xffb075;
  ball(navy,-16,1.18,10.11,.265,.34,.186);
  s.cone(white,-16,1.35,10.27,.114,.28,.04).rotation.x=PI;
  box(0xe53237,-16,1.34,10.315,.05,.16,.024);
  ball(0x492632,-16,1.74,10.07,.265,.29,.235);
  ball(0x492632,-16.2,1.68,9.95,.142,.143,.146);
  ball(skin,-16,1.69,10.16,.232,.246,.215);
  ball(0x512a21,-16.08,1.879,10.27,.196,.085,.106).rotation.z=.36;
  for(const k of [-1,1]){
    ball(0x30171b,-16+k*.084,1.717,10.361,.018,.029,.016);
    rod(navy,[-16+.21*k,1.34,10.1],[-16+.33*k,1.11,10.32],.082);
    rod(navy,[-16+.33*k,1.11,10.32],[-16+.119*k,1.102,10.48],.075);
    ball(skin,-16+.087*k,1.099,10.5,.09,.059,.082);
    rod(0x943a30,[-16,1.598,10.361],[-16+.049*k,1.618,10.36],.009);
  }
  return obstacles;
}
