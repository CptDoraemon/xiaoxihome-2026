import {cream,steel,wood} from './palette.js';

const {sin,cos,PI}=Math;
const walnut=0x643b29,brass=0xd69549,black=0x1c202b;

// Looking through the door toward the back wall, right is negative Z.
export function furnishCabin(s){
  const {box,block,cyl,rock,rod}=s;
  const desk=-64.51;
  box(wood,9.46,.954,desk,.88,.093,1.54);
  for(const side of [-1,1]){
    box(walnut,9.47,.55,desk+side*.662,.77,.72,.097);
  }
  box(walnut,8.75,.612,desk,.47,.085,.5);
  box(0x216467,8.75,.682,desk,.48,.082,.49);
  box(walnut,8.54,.842,desk,.072,.47,.5).rotation.z=.09;
  for(const dx of [-.17,.17])for(const side of [-1,1])
    box(steel,8.75+dx,.385,desk+side*.18,.049,.39,.049);
  block(9.2,desk,1.44,1.55);
  // The display faces west. The narrow chassis and vents face the pier.
  box(steel,9.63,1.021,desk,.25,.04,.38);
  box(steel,9.69,1.19,desk,.069,.33,.094);
  box(black,9.67,1.447,desk,.08,.585,.988);
  box('!#16334b',9.626,1.45,desk,.012,.52,.93);
  for(let i=0;i<9;i++){
    const length=.19+.42*cos(i*3.8)**2;
    box(i%3?'!#77dfc2':'!#ffbc67',9.615,1.654-i*.05,desk-.38+length/2+.04*(i%3),.006,.015,length);
  }
  for(let i=0;i<10;i++)box(steel,9.713,1.57,desk-.22+i*.05,.011,.057,.017);
  box(black,9.25,1.022,desk-.06,.183,.033,.51);
  for(let j=0;j<4;j++)box(steel,9.18+j*.043,1.042,desk-.06,.026,.014,.47);
  rock(cream,9.23,1.036,desk+.349,.072,.041,.051);

  // A terracotta pot on the opposite side of the doorway.
  const x=9.38,z=-61.53;
  cyl(0xb85b39,x,.416,z,.231,.452,.231);
  cyl(0xe38750,x,.62,z,.257,.09,.257);
  cyl(0x4a3227,x,.672,z,.22,.024,.22);
  block(x,z,.52,.52);
  for(let i=0;i<11;i++){
    const a=i*2.4,h=.93+.54*(i/11),r=.294-.014*i;
    const tip=[x+cos(a)*r,h,z+sin(a)*r];
    rod(0x336342,[x,.68,z],tip,.014);
    rock([0x51934e,0x1f7657,0x93b847][i%3],...tip,.128,.221,.053)
      .rotation.set(.91-.069*i,PI/2-a,0,'YXZ');
  }

  const shelf=s.group(4.39,.19,-62.96);
  shelf.name='Cabin bookcase';
  shelf.rotation.y=PI/2;
  block(4.39,-62.96,.62,1.88);
  box(walnut,0,.59,-.258,1.85,1.18,.061,shelf);
  for(const side of [-1,1])box(walnut,side*.899,.59,0,.068,1.18,.55,shelf);
  for(let j=0;j<3;j++){
    const y=.055+j*.381;
    box(wood,0,y,0,1.73,.06,.56,shelf);
    for(let i=0;i<15;i++){
      const h=.212+.096*sin(i*7.1+j*2)**2,u=(i-7)*.113;
      box([cream,0xbd422d,0x29716a,0xe9942e,0x344776,0x973446,0x6e9c8b][(j*3+i)%7],
        u,y+.03+h/2,.096,.106,h,.294,shelf);
      box(i%2?brass:cream,u,y+h-.026,.246,.083,.014,.009,shelf);
    }
  }
  box(wood,0,1.186,0,1.93,.081,.625,shelf);
  photography(s,shelf,1.227);
  stove(s);
}

function photography({T,group,box,cyl},shelf,y){
  const rubber=0x101319,graphite=0x343946,metal=0x777e89;
  function badge(parent,caption,x,y,z,w,h){
    const canvas=document.createElement('canvas');
    canvas.width=384;canvas.height=96;
    const g=canvas.getContext('2d');
    g.fillStyle='#14171e';g.fillRect(0,0,384,96);
    g.font='italic bold 78px sans-serif';
    g.textAlign='center';g.fillStyle='#ffffff';g.fillText(caption,192,77,368);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    label.position.set(x,y,z);
    parent.add(label);
    return label;
  }
  const body=group(-.405,y,-.075,shelf);
  body.name='Nikon Z6 II + NIKKOR Z 24-120mm f/4 S';
  body.rotation.y=.87;
  box(black,0,.12,0,.392,.235,.149,body);
  box(rubber,-.155,.111,.067,.111,.216,.13,body);
  box(0xc02725,-.151,.2,.135,.084,.016,.012,body).rotation.z=.13;
  box(graphite,.02,.247,0,.16,.086,.157,body);
  box(metal,.02,.297,0,.085,.015,.08,body);
  for(const k of [-1,1])cyl(rubber,.15*k,.249,0,.043,.028,.043,body);
  cyl(metal,-.15,.244,.093,.026,.02,.026,body);
  badge(body,'Nikon',.02,.255,.08,.144,.052);
  badge(body,'Z 6II',.157,.197,.076,.069,.024);
  function ring(d,r,length,color){
    cyl(color,.024,.121,d,r,length,r,body).rotation.x=PI/2;
  }
  ring(.087,.117,.024,metal);
  ring(.22,.101,.25,black);
  for(const d of [.12,.14,.22,.24,.26,.28,.30])ring(d,.109,.015,rubber);
  ring(.18,.103,.009,metal);
  badge(body,'24–120 f/4',-.089,.121,.222,.186,.041).rotation.y=-PI/2;
  ring(.344,.114,.04,graphite);
  ring(.366,.095,.009,rubber);
  ring(.372,.077,.006,0x194962);
  ring(.376,.051,.005,0x101c36);
  ring(.38,.023,.004,0x425586);
  cyl('!#abf2eb',.059,.151,.382,.012,.004,.012,body).rotation.x=PI/2;
  const tele=group(.356,y,.034,shelf);
  tele.name='NIKKOR Z 100-400mm f/4.5-5.6 VR S';
  cyl(black,0,.296,0,.113,.584,.113,tele);
  cyl(rubber,0,.025,0,.124,.05,.124,tele);
  cyl(graphite,0,.134,0,.128,.052,.128,tele);
  box(black,.137,.134,0,.095,.056,.056,tele);
  box(graphite,.18,.174,0,.04,.195,.079,tele);
  cyl(metal,0,.202,0,.115,.009,.115,tele);
  for(const h of [.232,.25,.268,.399,.42,.441,.462,.483,.504,.525])
    cyl(rubber,0,h,0,.123,.014,.123,tele);
  cyl(graphite,0,.572,0,.135,.066,.135,tele);
  cyl(rubber,0,.609,0,.126,.014,.126,tele);
  cyl(0x28475b,0,.618,0,.103,.008,.103,tele);
  badge(tele,'100–400',0,.333,.115,.164,.039);
}

function stove({T,group,box,cyl,block,animate,lanterns}){
  const hearth=group(5.06,.19,-64.68);
  hearth.name='Cabin stove';
  hearth.rotation.y=.72;
  block(5.06,-64.68,1.27,1.24);
  box(steel,0,.033,0,1.29,.063,1.01,hearth);
  for(const k of [-1,1])for(const j of [-1,1])box(black,k*.41,.125,j*.267,.085,.16,.083,hearth);
  box(black,0,.612,0,1.08,.862,.706,hearth);
  box(steel,0,1.075,0,1.17,.084,.794,hearth);
  cyl(black,0,2.47,0,.129,2.74,.129,hearth);
  for(const h of [1.19,1.94,3.67])cyl(steel,0,h,0,.152,.059,.152,hearth);
  cyl(black,0,3.867,0,.217,.073,.217,hearth);
  box(brass,0,.625,.357,.915,.69,.029,hearth);
  // One opaque firebox surface. The simulation clock freezes with the scene.
  const time={value:0};
  const fire=new T.Mesh(new T.PlaneGeometry(.859,.635),new T.ShaderMaterial({
    uniforms:{time},
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform float time;
      void main(){
        float x=st.x,y=st.y,t=time;
        float heat=-1.;
        for(int i=0;i<6;i++){
          float f=float(i),phase=3.73*f;
          float height=.5+.13*sin(phase+4.*t)+.09*cos(2.*phase-7.3*t)+.21*sin(f*.59);
          float sway=.068*sin(phase+5.*t-y*6.)+.053*sin(2.7*t-y*9.);
          float offset=x-(f+.5)/6.-sway*y;
          float radius=abs(offset)*6.2;
          heat=max(heat,1.-y/height-radius*radius*(.42+y));
        }
        float flicker=.95+.05*sin(4.*t)+.04*sin(8.7*t);
        vec3 c=vec3(.038,.009,.008)+vec3(.78,.12,.012)*exp(-3.7*y)*flicker;
        c+=vec3(.88,.12,.01)*smoothstep(-.09,.04,heat);
        c+=vec3(.33,.46,.012)*smoothstep(.09,.21,heat);
        c+=vec3(.1,.46,.27)*smoothstep(.39,.52,heat);
        for(int i=0;i<7;i++){
          float f=float(i),rise=fract(.61*f+t*(.42+.065*f));
          vec2 p=vec2(.1+.8*fract(.386*f)+.045*sin(6.*rise+f+t),.12+.87*rise);
          float d=length((st-p)*vec2(1.8,.85));
          c+=vec3(1.,.56,.09)*(1.-smoothstep(.004,.016,d))*(1.-rise);
        }
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  }));
  fire.name='Cabin fire';
  fire.position.set(0,.625,.388);
  hearth.add(fire);
  animate.push(t=>{time.value=t%3600});
  box(brass,.487,.62,.394,.038,.229,.071,hearth);
  for(const k of [-1,1])cyl(0x824128,k*.128,.389,.474,.054,.51,.054,hearth).rotation.z=PI/2+k*.144;
  lanterns.push(5.38,.79,-64.31);
}
