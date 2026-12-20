import {lakeSuite,suiteScale} from './lake-suite.js';
import {metro,shelters} from './streets.js';
import {parking} from './wusheng.js';
import {neighbour} from './liuduqiao.js';
import {label} from './shop-sign.js';

const {PI,cos,sin}=Math;
const {x,z}=metro.find(m=>m.name==='螃蟹岬');
const angle=.52,c=cos(angle),s=sin(angle);
const steel=0x274451,jade=0x117b80,teal=0x25a7ae,cream=0xffebc5,stone=0xc9bba6;
const light='!#fff0bb',navy=0x154996,red=0xc33d29,wood=0x9d522f;
function site(u,v,h=0){return [x+c*u+s*v,.12+h,z-s*u+c*v]}
function local(a,b){return [c*(a-x)-s*(b-z),s*(a-x)+c*(b-z)]}

// Cut only the rendered paving. B1–B3 remain reserved below the landing.
export const stairOpening=[[-1.83,-.93],[1.83,-.93],[1.83,.93],[-1.83,.93]].map(([u,v])=>{
  const [a,,b]=site(u,v);
  return [a,b];
});

function entrance(kit,g){
  const {T,box,rod,ball,rock,group}=kit;
  const arch=(u,a)=>[u,1.717+.934*sin(a),1.062*cos(a)];
  const verts=[];
  for(let j=0;j<16;j++){
    const a=PI*j/16,b=PI*(j+1)/16;
    const l=arch(-1.96,a),r=arch(1.96,a),p=arch(-1.96,b),q=arch(1.96,b);
    verts.push(...l,...r,...q,...l,...q,...p);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.computeVertexNormals();
  const glass=new T.Mesh(geo,new T.MeshStandardMaterial({
    color:0x2ecbdf,roughness:.24,transparent:true,opacity:.53,side:T.DoubleSide,depthWrite:false
  }));
  g.add(glass);
  for(let j=0;j<=5;j++){
    const u=-1.96+j*.784;
    for(let i=0;i<16;i++)rod(jade,arch(u,i*PI/16),arch(u,(i+1)*PI/16),j===0?.066:.043,g);
    for(const k of [-1,1])box(jade,u,1.208,k*1.029,.084,1.091,.092,g);
    if(j%2===1)box(light,u,2.49,0,.092,.054,.968,g);
  }
  for(const a of [0,PI/4,PI/2,3*PI/4,PI])
    box(teal,0,1.717+.934*sin(a),1.062*cos(a),3.983,.067,.077,g);
  for(let i=0;i<8;i++){
    const u=-1.83+(i+.5)*.196,y=.042-i*.155;
    box(i%2?0x8b9193:0xa2a1a0,u,y-.111,0,.197,.221,1.829,g);
    box(cream,u-.078,y+.008,0,.03,.013,1.717,g);
  }
  box(steel,.791,-1.263,0,2.12,.202,1.902,g);
  for(const k of [-1,1]){
    box(stone,0,-.208,k*.969,3.741,2.331,.159,g);
    box(steel,0,.982,k*.969,3.839,.087,.182,g);
    for(let j=0;j<8;j++)box(0xad9e8e,j*.459-1.608,-.133,k*.883,.016,2.12,.013,g);
    for(let j=0;j<5;j++)box(0xad9e8e,0,.723-j*.41,k*.882,3.681,.018,.014,g);
    rod(0xf6b34f,[-1.949,.898,k*.788],[-.28,-.324,k*.788],.042,g);
    rod(0xf6b34f,[-.28,-.324,k*.788],[.24,-.324,k*.788],.042,g);
    for(let i=0;i<4;i++){
      const u=-1.71+i*.392,y=.418-i*.309;
      box(steel,u,y,k*.862,.179,.102,.047,g);
      box(light,u,y,k*.829,.118,.074,.018,g);
    }
    label(kit,g,'螃蟹岬',0,1.41,k*1.104,1.92,'#193d73','#fff7db',125).rotation.y=k===1?0:PI;
  }
  // Closed gate until the underground concourse opens.
  box(steel,.245,-.318,0,.117,2.044,1.823,g);
  for(let j=0;j<18;j++)box(0x476374,.166,.582-j*.099,0,.062,.079,1.751,g);
  box(stone,1.795,-.129,0,.147,2.122,1.915,g);
  label(kit,g,'螃蟹岬',-2.036,2.051,0,1.624,'#113a75','#fff8e4',142).rotation.y=-PI/2;
  const marker=group(-1.775,0,-1.061,g);
  box(steel,0,1.52,0,.084,3.098,.084,marker);
  box(navy,0,3.014,0,.682,.682,.682,marker);
  for(let j=0;j<4;j++){
    const a=j*PI/2;
    kit.sign('M',.355*sin(a),3.014,.355*cos(a),.628,marker,'#ffffff').rotation.y=a;
  }
  const bird=group(-1.69,.827,.786,g);
  rock(0x865032,0,.096,0,.146,.099,.078,bird);
  rock(cream,-.046,.075,0,.087,.062,.074,bird);
  ball(0x694231,-.094,.171,0,.076,.071,.069,bird);
  for(const k of [-1,1]){
    ball(0x201c1a,-.123,.191,k*.057,.012,.012,.012,bird);
    rod(wood,[0,0,k*.032],[0,.086,k*.032],.011,bird);
  }
  rod(0xe4a039,[-.151,.161,0],[-.212,.152,0],.016,bird);
  rod(wood,[.086,.109,0],[.251,.153,0],.027,bird);
}

function stop(kit,p){
  const {box,cyl,rod,group}=kit;
  for(const k of [-1,1]){
    cyl(jade,k*1.572,1.209,0,.061,2.402,.061,p);
    rod(jade,[k*1.572,1.846,0],[k*1.572,2.264,.984],.046,p);
    box(steel,k*.697,.249,.307,.093,.484,.367,p);
    const face=group(0,0,0,p);
    if(k<0)face.rotation.y=PI;
    label(kit,face,'螃 蟹 岬',0,1.973,.098,2.079,'#fff1cd','#164c46',114);
  }
  box(jade,0,1.972,0,2.193,.552,.162,p);
  box(jade,0,2.364,.412,3.437,.127,1.452,p);
  box(teal,0,2.442,.412,3.447,.067,1.461,p);
  box(light,0,2.271,.948,2.821,.055,.058,p);
  box(cream,-1.191,1.079,.042,.544,1.258,.086,p);
  label(kit,p,'64 路',-1.191,1.533,.109,.504,'#17584e','#fffecb',239);
  for(let i=0;i<8;i++){
    box(i===3?red:steel,-1.36,1.297-i*.099,.111,.056,.052,.019,p);
    box(steel,-1.149,1.297-i*.099,.11,.261,.021,.019,p);
  }
  for(let i=0;i<4;i++)box(wood,.187,.469,.132+.105*i,2.141,.078,.094,p);
  neighbour(kit,p,-.377,.263,0,0x516d97,true);
  neighbour(kit,p,.609,.263,0,0xe49644,true,true);
}

function shops(kit,p,w,n,i,name){
  const {box,cyl,rock}=kit,h=n*1.723+2.463;
  const color=[0xe5c6ac,0xd59c7c,0xe5d6bc,0xccaa91][i];
  box(color,0,h/2-.128,-1.114,w,h+.256,2.228,p);
  box(steel,0,h,-1.114,w+.175,.135,2.383,p);
  box(color,.34,h+.362,-1.241,w*.51,.689,1.087,p);
  const back=kit.group(0,0,-2.228,p);
  back.rotation.y=PI;
  box(steel,0,.176,.032,w-.02,.4,.093,back);
  box(steel,-.764,1.04,.077,1.026,2.089,.126,back);
  box(wood,-.764,.68,.152,.854,1.282,.05,back);
  box(light,-.764,1.667,.155,.849,.589,.049,back);
  box(jade,-.764,2.189,.216,1.36,.112,.528,back).rotation.x=.162;
  box(steel,.677,1.398,.076,1.163,1.052,.127,back);
  for(const side of [-1,1])box(0x46697a,.677+side*.267,1.398,.154,.493,.926,.064,back);
  for(let j=0;j<n;j++){
    const y=3.168+j*1.723;
    box(cream,0,y-.697,.047,w-.02,.088,.13,back);
    for(const side of [-1,1]){
      const a=side*w*.218;
      box(steel,a,y,.06,1.116,1.088,.124,back);
      for(const k of [-1,1])box((i+j+side+k)%4?0x426477:light,a+k*.256,y,.142,.468,.963,.058,back);
      box(steel,a,y+.184,.191,1.07,.05,.054,back);
      if((j+i)%2===(side+1)/2){
        box(wood,a,y-.475,.226,.9,.189,.226,back);
        for(let k=-2;k<=2;k++)rock(k%2?0x518b40:0x82a837,a+k*.164,y-.317,.24,.152,.147,.135,back);
      }else{
        box(cream,a,y-.64,.19,.648,.316,.287,back);
        cyl(steel,a-.125,y-.64,.347,.12,.041,.12,back).rotation.x=PI/2;
      }
    }
  }
  for(const k of [-1,1]){
    box(steel,w*.221*k,1.069,.05,w*.425,1.963,.099,p);
    box(k===1?0x456172:light,w*.221*k,1.111,.112,w*.379,1.706,.036,p);
    box(wood,w*.221*k,.907,.153,.043,1.451,.035,p);
  }
  label(kit,p,name,0,2.132,.162,w-.219,i%2?'#175444':'#a1342a','#fff3ca',98);
  for(let j=-6;j<=6;j++){
    const a=j*w/13,tint=j%2?cream:i%2?jade:red;
    box(tint,a,1.782,.44,w/13+.001,.064,.798,p).rotation.x=.24;
    box(tint,a,1.634,.825,w/13+.001,.121,.06,p);
  }
  if(i===2){
    for(const h of [.43,.89,1.35]){
      box(cream,-w*.221,h,.185,1.28,.052,.121,p);
      for(let j=0;j<6;j++){
        const a=-w*.221+(j-2.5)*.194;
        cyl([red,teal,0xffbf43][(j+Math.round(h*2))%3],a,h+.143,.191,.063,.236,.063,p);
        cyl(cream,a,h+.278,.191,.039,.037,.039,p);
      }
    }
  }
  // Give the two end walls facing the interchange their own windows.
  if(i===1||i===2){
    const end=kit.group((i===1?-1:1)*w/2,0,-1.114,p);
    end.rotation.y=i===1?-PI/2:PI/2;
    box(steel,0,1.014,.031,1.64,1.964,.076,end);
    for(const k of [-1,1])box(light,k*.39,1.146,.09,.683,1.526,.074,end);
    label(kit,end,name,0,2.155,.114,1.801,'#165750','#fff3ca',131);
    for(let j=0;j<n;j++){
      const h=3.168+j*1.723;
      box(cream,0,h-.643,.048,2.24,.095,.134,end);
      for(const k of [-1,1]){
        box(steel,k*.464,h,.064,.769,1.044,.104,end);
        box((j+k)%3?0x47687b:light,k*.464,h,.139,.656,.936,.065,end);
        box(steel,k*.464,h+.181,.194,.695,.049,.041,end);
        box(steel,k*.464,h,.197,.038,.99,.044,end);
      }
      box(wood,0,h-.431,.262,1.763,.202,.229,end);
      for(let m=-5;m<=5;m++)rock(m%2?0x709536:0x3b783b,m*.151,h-.277,.27,.119,.137,.131,end);
    }
  }
  for(let j=0;j<n;j++){
    const y=3.168+j*1.723;
    box(cream,0,y-.697,.024,w,.089,.093,p);
    for(const k of [-1,1]){
      const u=k*w*.221;
      box(steel,u,y,.052,w*.371,1.049,.099,p);
      for(const l of [-1,1])box((j+i+k+l)%4?0x365367:light,u+l*w*.082,y,.118,w*.146,.921,.04,p);
      box(steel,u,y+.219,.148,w*.359,.034,.037,p);
      if((j+k+i)%3===0){
        box(0xa75332,u,y-.414,.207,.694,.196,.266,p);
        for(let a=-2;a<=2;a++)rock(a%2?0x599843:0x8faa3e,u+a*.132,y-.256,.238,.113,.154,.121,p);
      }
      if(j%2===0){
        box(0xe9deca,u,y-.67,.167,.628,.298,.307,p);
        cyl(steel,u-.114,y-.67,.331,.117,.026,.117,p).rotation.x=PI/2;
      }
    }
  }
}

export function pangxiejia(kit,body){
  const {group,box,ball,cyl,rod,rock}=kit;
  const root=group(x,0,z);
  root.rotation.y=angle;
  const at=(u,v,yaw=0)=>{
    const g=group(u,.043,v,root);
    g.rotation.y=yaw;
    return g;
  };
  entrance(kit,root);
  const [busU,busV]=local(...shelters.find(p=>p.name==='螃蟹岬').at);
  const shelter=at(busU,busV,PI);
  shelter.scale.x=.87;
  stop(kit,shelter);
  const rack=at(-5.67,3.41);
  rack.scale.setScalar(.77);
  parking(kit,rack,'螃蟹岬');
  const bounds=[[busU,busV-.231,1.401,.322],[-5.67,3.41,1.215,.473]];
  const night=[],u0=-11.5,v0=1.02;
  const base=group(...site(u0,v0));
  base.rotation.y=angle;
  const suite=lakeSuite(kit,body,base,night);
  bounds.push([u0-.25*suiteScale,v0-.42*suiteScale,3.36*suiteScale,1.94*suiteScale]);
  for(const [u,v,w,n,i,name] of [[4.542,-.03,3.228,3,2,'便利店'],[7.809,-.03,3.173,4,3,'面包房']]){
    shops(kit,at(u,v,PI),w,n,i,name);
    bounds.push([u,v+1.114,w/2,1.114]);
  }
  for(const [u,v] of [[.147,1.651],[2.454,-.992],[9.69,-.817]]){
    const g=at(u,v);
    cyl(stone,0,.126,0,.332,.199,.332,g);
    cyl(0x7f553a,0,1.36,0,.126,2.51,.126,g);
    for(let j=0;j<6;j++){
      const a=j*2.4;
      rod(wood,[0,1.528,0],[.627*sin(a),2.63,.627*cos(a)],.078,g);
      rock([0x477a38,0x80aa3e,0xa3b636][j%3],.731*sin(a),2.74+.39*(j%3),.731*cos(a),.882,.912,.927,g);
    }
    bounds.push([u,v,.198,.198]);
  }
  for(const u of [-8.05,1.172,7.59]){
    const p=at(u,-1.192);
    cyl(steel,0,1.484,0,.048,2.971,.048,p);
    for(const k of [-1,1]){
      rod(steel,[0,2.934,0],[k*.338,2.765,0],.036,p);
      ball(light,k*.338,2.614,0,.119,.164,.119,p);
      cyl(steel,k*.338,2.779,0,.142,.054,.142,p);
    }
    bounds.push([u,-1.192,.053,.053]);
  }
  for(let i=0;i<14;i++){
    box(0xeba838,-2.57,.061,-1.42+i*.271,.252,.033,.249,root);
    if(i<2)box(0xeba838,-2.306+i*.268,.061,.018,.252,.033,.249,root);
  }
  return {
    site,suite,night,light(sun){for(const lamps of night)lamps.visible=sun<.86},
    clear(a,b){
      if(Math.abs(a-x)>19||Math.abs(b-z)>13)return true;
      const [u,v]=local(a,b);
      if(u>=-1.835&&u<2.103&&Math.abs(v)<1.218)return u<-.155&&Math.abs(v)<.514;
      return !bounds.some(([px,pz,w,d])=>Math.abs(u-px)<w+.275&&Math.abs(v-pz)<d+.275);
    },
    grade(a,b,h){
      if(Math.abs(a-x)>2.3||Math.abs(b-z)>2.3)return h;
      const [u,v]=local(a,b);
      return Math.abs(v)<.936&&u>=-1.83&&u<1.83?-Math.min(1.16,(u+1.83)*.741):h;
    }
  };
}
