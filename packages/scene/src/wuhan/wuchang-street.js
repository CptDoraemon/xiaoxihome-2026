import {point} from './layout.js';
import {elevation} from './ring.js';
import {label} from './shop-sign.js';
import {led,stool} from './street-shop.js';
import {neighbour} from './liuduqiao.js';
import {steam} from './breakfast.js';

const {sin,cos,PI}=Math;
const [ox,oz]=point([804,777]),angle=.508,c=cos(angle),s=sin(angle);
const wood=0x844023,dark=0x492b25,slate=0x3b464d,ivory=0xffedc8,amber='!#ffc677';
const bamboo=0xe0a254,rim=0xb86d34,jade=0x236758,red=0xb82c22;
function site(u,v,h=0){
  const x=ox+c*u-s*v,z=oz+s*u+c*v;
  return [x,elevation(x,z)+.12+h,z];
}

// Facades face local +Z. The two roof pitches meet above the ridge beam.
function shop(kit,p,w,d,levels,tint,name,index){
  structure(kit,p,w,d,levels,tint);
  frontage(kit,p,w,levels,name,index);
  // The corner has a second storefront facing the road.
  if(index===3)return;
  const {group,box,rock}=kit,back=group(0,0,-d,p);
  back.rotation.y=PI;
  box(slate,0,.045,.026,w-.04,.56,.094,back);
  if(index!==0){
    const door=index%2?-.24:.24;
    box(dark,door*w,1.025,.07,.947,2.15,.137,back);
    box(wood,door*w,.68,.158,.77,1.19,.065,back);
    box(amber,door*w,1.64,.153,.78,.643,.052,back);
    box(wood,door*w,1.64,.201,.047,.66,.054,back);
    box(slate,door*w,2.18,.173,1.24,.09,.393,back).rotation.x=.16;
    box(dark,-door*w,1.46,.063,.97,.967,.126,back);
    for(let k=-1;k<=1;k++)box(0x486065,-door*w+k*.284,1.46,.143,.232,.787,.06,back);
  }
  for(let j=0;j<levels;j++){
    const y=3.568+j*1.89;
    box(wood,0,y-.853,.052,w-.01,.102,.133,back);
    for(const side of [-1,1]){
      const x=side*w*.226;
      box(dark,x,y,.062,.886,1.175,.135,back);
      box((index+side+j)%3?0x3a5559:amber,x,y,.144,.743,1.036,.054,back);
      for(const dx of [-.178,0,.178])box(wood,x+dx,y,.192,.033,1.053,.051,back);
      for(const dy of [-.295,.287])box(wood,x,y+dy,.187,.769,.046,.042,back);
      box(0xb8a38d,x,y-.63,.128,.966,.099,.307,back);
      if(side===(index%2?1:-1)){
        box(rim,x,y-.483,.191,.694,.182,.187,back);
        for(let k=-2;k<=2;k++)rock(k%2?0x599040:0x779d46,x+k*.126,y-.333,.212,.124,.143,.135,back);
      }
    }
  }
}
function structure(kit,p,w,d,levels,tint){
  const {box,cyl,group,rod,rock,ball}=kit,h=2.68+levels*1.89;
  box(tint,0,(h-.72)/2,-d/2,w,h+.72,d,p);
  roof(kit,p,w,d,h,tint);
}
function frontage(kit,p,w,levels,name,index){
  const {box,cyl,group,rock,ball}=kit;
  box(0x695951,0,-.031,.032,w,.62,.086,p);
  box(dark,0,1.16,.068,w-.16,2.19,.113,p);
  for(const k of [-1,1]){
    box(wood,k*(w/2-.102),1.241,.119,.151,2.568,.192,p);
    box(slate,k*(w/2-.102),.133,.129,.214,.57,.25,p);
    if(index!==0){
      box(k<0?0x354849:0x412d28,k*w*.223,1.077,.139,w*.394,1.912,.076,p);
      for(let j=-1;j<=1;j++){
        box(k<0?amber:0x6c4735,k*w*.223+j*w*.11,1.394,.195,w*.093,.709,.039,p);
        box(wood,k*w*.223+j*w*.11,.478,.19,w*.079,.761,.043,p);
      }
    }
  }
  for(let i=0;i<levels;i++){
    const y=3.568+i*1.89,n=w>3.1?3:2;
    box(wood,0,y-.852,.05,w+.04,.107,.149,p);
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*(w-.26)/n;
      box(dark,x,y,.071,.818,1.218,.131,p);
      box((j+i+index)%3?0x324247:amber,x,y,.153,.691,1.066,.043,p);
      for(let k=-1;k<=1;k++)box(wood,x+k*.178,y,.197,.036,1.094,.044,p);
      for(const dy of [-.28,.28,.416])box(wood,x,y+dy,.197,.741,.036,.043,p);
      box(0xbea482,x,y-.642,.173,.947,.084,.386,p);
      if((i+j+index)%3===1){
        box(0xa84a31,x,y-.486,.326,.572,.201,.191,p);
        for(let k=-2;k<=2;k++)rock(k%2?0x6c952c:0x355e30,x+k*.11,y-.32+.07*cos(k),.33,.119,.19,.129,p);
      }
    }
  }
  box(dark,0,2.396,.196,w-.078,.586,.208,p);
  if(index%2)led(kit,group(0,2.398,.325,p),[[name,index===1?'#ffb735':'#ff6341']],w-.164,.511,'#ffcf6f');
  else label(kit,p,name,0,2.392,.325,w-.235,index===0?'#931f19':'#18483f','#ffe5ab',Math.round(267/(w-.235)));
  const awning=index%2?jade:red;
  for(let j=0;j<13;j++){
    const color=j%2&&index!==0?ivory:awning;
    box(color,(j-6)*w/13,2.001,.513,w/13+.002,.051,.802,p).rotation.x=.213;
    box(color,(j-6)*w/13,1.873,.901,w/13+.002,.124,.053,p);
  }
  if(!index)return;
  box(wood,0,.383,.447,w*.757,.777,.493,p);
  box(ivory,0,.814,.448,w*.811,.087,.584,p);
  if(index===9){
    const clay=0x312825;
    for(let j=0;j<4;j++){
      const x=(j-1.5)*.58;
      cyl(0x553c30,x,.889,.458,.226,.061,.213,p);
      cyl(clay,x,1.046,.458,.204,.286,.157,p);
      cyl(0x493631,x,1.182,.458,.22,.056,.216,p);
      for(const side of [-1,1])box(clay,x+side*.224,1.129,.458,.089,.053,.123,p);
      if(j!==1){
        cyl(clay,x,1.24,.458,.101,.061,.214,p);
        ball(0x291f1d,x,1.294,.458,.054,.045,.054,p);
      }else{
        cyl(0xb35f2c,x,1.214,.458,.189,.018,.189,p);
        for(const a of [-.086,.061]){
          cyl(0xf2c993,x+a,1.236,.491,.058,.032,.058,p);
          for(let i=0;i<5;i++)cyl(0x9c522e,x+a+.032*cos(i*1.257),1.254,.491+.032*sin(i*1.257),.009,.006,.009,p);
          rock(0xbc8461,x+a,1.231,.384,.065,.041,.048,p);
        }
      }
    }
    return soupCounter(kit,p);
  }
  for(const k of [-1,1]){
    const x=k*w*.177;
    if(index%2){
      cyl(0x797675,x,.934,.451,.256,.146,.256,p);
      cyl(index===1?0xea9d28:0x89371e,x,1.013,.451,.23,.018,.23,p);
      for(let i=-2;i<=2;i++)box(index===1?0xffc95e:0xc45f2e,x+i*.077,1.048,.452,.071,.058,.36-.071*Math.abs(i),p);
    }else if(index===6){
      box(rim,x,.91,.44,.465,.09,.418,p);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const a=x+.138*i,b=.44+.13*j;
        cyl(k<0?0xffcf7b:0xc6d392,a,1.008,b,.061,.107,.061,p);
        ball(red,a,1.067,b,.013,.007,.013,p);
      }
    }else{
      cyl(ivory,x,1.001,.442,.189,.304,.189,p);
      cyl(jade,x,1.173,.442,.205,.064,.205,p);
      kit.ball(wood,x,1.229,.442,.049,.053,.049,p);
    }
  }
}

function soupCounter(kit,p){
  const {T,group,box,cyl,ball,rock,rod}=kit;
  const lid=group(-.29,1.24,.458,p);
  cyl(0x312825,0,0,0,.101,.061,.214,lid);
  ball(0x291f1d,0,.054,0,.054,.045,.054,lid);
  const tray=group(0,0,0,p),bowl=group(.14,.87,.879,tray);
  box(wood,.075,.806,.912,.96,.074,.361,tray);
  box(bamboo,.075,.853,.912,.88,.018,.34,tray);
  const profile=[[0,0],[.081,0],[.084,.021],[.136,.061],[.169,.146],[.158,.146],[.122,.073],[.068,.029],[0,.029]];
  bowl.add(new T.Mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),20),new T.MeshStandardMaterial({color:ivory})));
  kit.part('ring',0x235895,0,.143,0,.165,.165,.146,bowl).rotation.x=PI/2;
  const serving=group(0,0,0,bowl);
  cyl(0xad5627,0,0,0,.148,.014,.148,serving);
  for(const a of [-.052,.051]){
    cyl(0xffdb9a,a,.012,.034,.046,.024,.046,serving);
    for(let i=0;i<6;i++)cyl(0x995226,a+.026*cos(i*PI/3),.025,.034+.026*sin(i*PI/3),.006,.004,.006,serving);
    rock(0x98502e,a,.02,-.054,.054,.039,.049,serving);
    box(0xf6d6ab,a,.049,-.055,.034,.013,.029,serving);
    for(let i=0;i<3;i++)box(0x5a9339,a+.033*cos(i*3),.014,.097*sin(i*4),.024,.014,.016,serving).rotation.y=i;
  }
  const scoop=group(0,0,0,tray);
  ball(0x738992,0,0,0,.097,.052,.095,scoop);
  cyl(0xb6662b,0,.032,0,.082,.016,.082,scoop);
  rod(slate,[.074,0,0],[.312,.24,.016],.017,scoop);
  rod(wood,[.31,.24,.016],[.433,.365,.022],.028,scoop);
  const moves=[],vapor=group(-.29,1.235,.458,p);
  steam({...kit,animate:moves},vapor,0,0);
  const eye=new T.Vector3(-.091,1.77,1.486),aim=new T.Vector3(-.105,1.197,.624);
  const ease=x=>{const a=Math.min(1,Math.max(0,x));return a*a*(3-2*a)};
  let phase=0,t=0;
  function pose(){
    const lift=phase===1?ease(t/.62):phase===3?1-ease((t-1.48)/.49):phase?1:0;
    lid.position.set(-.29,1.24+.236*lift+.12*sin(PI*lift),.458-.208*lift);
    lid.rotation.x=-1.38*lift;
    tray.visible=phase>0;
    const ladle=ease((t-.64)/.76);
    scoop.visible=phase===1&&t>.62&&t<1.65;
    scoop.position.set(-.29+.43*ladle,1.261+.216*sin(PI*ladle)-.114*ladle,.458+.421*ladle);
    scoop.rotation.z=ease((t-1.26)/.34)*1.16;
    const sip=phase===3?ease(t/.68)-ease((t-.98)/.59):0;
    bowl.position.set(.14-.226*sip,.87+.61*sip,.879+.39*sip);
    bowl.rotation.x=sip*.61;
    const fill=phase===1?ease((t-1.24)/.39):phase===3?1-ease((t-.42)/.52):1;
    serving.visible=fill>.01;
    serving.position.y=.04+.073*fill;
    serving.scale.setScalar(.54+.46*fill);
    vapor.visible=lift>.28;
  }
  function reset(){phase=t=0;pose()}
  reset();
  return {
    reset,get active(){return !!phase},
    action:()=>phase===2?'喝排骨藕汤':'',
    interact(){if(!phase||phase===2){phase++;t=0;pose()}},
    update(dt,reduced){
      if(!phase||phase===2)return;
      t+=dt;
      if(reduced||t>=(phase===1?1.66:2)){
        if(phase===3)return reset();
        phase=2;t=0;
      }
      pose();
    },
    frame(camera){
      camera.position.copy(eye).applyMatrix4(p.matrixWorld);
      camera.lookAt(aim.clone().applyMatrix4(p.matrixWorld));
    },
    detail(time,reduced){
      if(reduced)vapor.visible=false;
      if(vapor.visible)for(const move of moves)move(time);
    }
  };
}

function roof({box,rod},p,w,d,h,tint){
  for(const k of [-1,1]){
    const tilt=.342,len=(d*.5+.46)/cos(tilt);
    const z=-d/2+k*(d*.25+.23);
    box(slate,0,h+.081,z,w+.164,.128,len,p).rotation.x=k*tilt;
    const n=Math.ceil(w/.211);
    for(let j=0;j<=n;j++){
      const x=(j/n-.5)*w;
      rod(0x566068,[x,h+.175+sin(tilt)*len/2,-d/2],[x,h+.175-sin(tilt)*len/2,-d/2+k*(d/2+.46)],.044,p);
    }
    box(dark,0,h+.044-sin(tilt)*len/2,-d/2+k*(d/2+.39),w+.22,.158,.104,p);
    box(tint,k*(w/2-.046),h+.119,-d/2,.137,.541,d*.89,p);
    box(slate,k*(w/2-.046),h+.417,-d/2,.204,.098,d*.934,p);
  }
  rod(slate,[-w/2-.161,h+.177+(d*.5+.46)*.356,-d/2],[w/2+.161,h+.177+(d*.5+.46)*.356,-d/2],.091,p);
}

function kitchen(kit,p){
  const {box,cyl,group,ball,rod,rock,part}=kit;
  box(wood,0,.377,.808,3.19,.976,.63,p);
  box(0x322727,0,.888,.823,3.34,.086,.739,p);
  box(bamboo,0,.802,1.136,3.19,.074,.049,p);
  const seller=neighbour(kit,p,.685,.44,0,ivory);
  cyl(ivory,0,1.688,.01,.253,.154,.253,seller);
  box(jade,0,1.004,.179,.361,.453,.033,seller);
  for(const [x,n] of [[-1.194,4],[1.204,3],[-.785,2]]){
    for(let j=0;j<n;j++){
      cyl(bamboo,x,1.016+j*.17,.694,.209,.163,.209,p);
      cyl(rim,x,1.083+j*.17,.694,.214,.027,.214,p);
    }
    rod(wood,[x-.068,.966+n*.17,.698],[x+.068,.966+n*.17,.698],.028,p);
  }
  const tray=group(-.068,1.025,.866,p);
  cyl(bamboo,0,0,0,.344,.173,.344,tray);
  cyl(rim,0,.056,0,.353,.022,.353,tray);
  cyl(ivory,0,.091,0,.32,.014,.32,tray);
  part('ring',bamboo,0,.128,0,.34,.34,.34,tray).rotation.x=PI/2;
  const fine=group(0,0,0,tray);
  for(let i=0;i<7;i++){
    const a=i*PI/3,x=i?.207*cos(a):0,z=i?.207*sin(a):0;
    ball(0xffe4b1,x,.153,z,.093,.068,.093,fine);
    for(let j=0;j<10;j++){
      const b=j*PI/5;
      const fold=rock(ivory,x+.042*cos(b),.198,z+.042*sin(b),.031,.046,.024,fine);
      fold.rotation.set(0,-b,.894,'YXZ');
    }
    part('ring',0xf0c180,x,.235,z,.023,.017,.023,fine).rotation.x=PI/2;
  }
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    box(bamboo,.336*sin(a),.185,.336*cos(a),.067,.136,.022,tray).rotation.y=a;
  }
  part('ring',rim,0,.247,0,.337,.337,.337,tray).rotation.x=PI/2;
  const lid=group(0,.275,0,tray);
  cyl(bamboo,0,0,0,.352,.047,.352,lid);
  for(let i=-5;i<=5;i++){
    const d=2*Math.sqrt(.106-i*i*.00336);
    box(i%2?0xe6b366:0xe1a551,i*.058,.027,0,.054,.016,d,lid);
  }
  part('ring',rim,0,.038,0,.341,.341,.341,lid).rotation.x=PI/2;
  for(const k of [-1,1])rod(wood,[k*.094,.036,0],[k*.064,.094,0],.015,lid);
  rod(wood,[-.064,.094,0],[.064,.094,0],.016,lid);
  const vapor=group(0,.152,0,tray);
  steam(kit,vapor,-.104,.019);
  steam(kit,vapor,.123,.056);
  cyl(ivory,.522,.971,1.016,.116,.072,.116,p);
  cyl(0x552615,.522,1.01,1.016,.102,.012,.102,p);
  for(let i=0;i<6;i++)box(0xffcb76,.52+.039*sin(i),1.021,1.015+.036*cos(i),.081,.007,.009,p).rotation.y=i*1.87;
  for(const k of [-1,1])rod(bamboo,[.373+k*.01,.945,.723],[.359+k*.023,.945,1.182],.009,p);
  return {fine,lid,vapor};
}

export function wuchangStreet(kit,body){
  const {group,box,cyl,rod,ball,rock}=kit,root=group(ox,0,oz);
  root.rotation.y=-angle;
  const motion=[],local={...kit,animate:motion,ledTime:{value:0},ledCount:0};
  const blocks=[];
  function at(u,v,yaw=0){
    const p=group(u,site(u,v)[1],v,root);
    p.rotation.y=yaw;
    return p;
  }
  // Survey coordinates are diagonal to the grid. Keep collision and paving
  // in the same frame so the narrow side passage is open for its full length.
  function row(u,v,side,w,d,levels,tint,name,index){
    const p=at(u,v,side*PI/2);
    shop(local,p,w,d,levels,tint,name,index);
    blocks.push([u-side*d/2,v,d/2+.12,w/2]);
    blocks.push([u+side*(index?.42:.704),v,index?.29:.48,w*.39]);
    return p;
  }
  const stall=row(3.142,-.517,-1,3.61,1.26,2,0xe6c399,'鲜肉汤包',0);
  const {fine,lid,vapor}=kitchen(local,stall);
  row(2.65,-5.18,-1,2.87,2.135,1,0xc17e5b,'三鲜豆皮',1);
  row(2.974,4.012,-1,2.415,1.386,1,0xcda278,'桂花糊米酒',2);
  const corner=row(-2.712,4.22,1,3.04,1.278,2,0xd4c7af,'糊汤粉',3);
  const streetFace=group(0,0,-1.278,corner);
  streetFace.rotation.y=PI;
  const soup=frontage(local,streetFace,3.04,2,'铫子煨汤',9);
  blocks.push([-4.4,4.22,.29,1.19]);
  row(6.797,-5.892,-1,3.325,.813,2,0xcb986e,'老茶馆',4);
  row(6.819,-2.522,-1,3.255,.785,1,0xe6ceb1,'炸藕夹',5);
  row(6.738,.826,-1,3.35,.826,2,0xd19d81,'手工糕点',6);
  row(6.817,4.068,-1,2.99,.659,1,0xe9cf9b,'精武鸭脖',7);
  // Rear wall of the steamer shop, overlooking the shortcut.
  for(const z of [-1.61,-.53,.55]){
    box(dark,4.43,1.57,z,.084,1.086,.772,root);
    box(amber,4.486,1.57,z,.044,.91,.654,root);
    for(const k of [-1,0,1])box(wood,4.527,1.57,z+k*.183,.052,.941,.04,root);
    box(wood,4.531,1.65,z,.05,.048,.73,root);
  }
  // Slate runs from the north entrance through the two breaks in the row.
  const paths=[[5.217,-.723,1.37,12.12],[2.894,-3.033,3.218,1.131],[2.864,2.064,3.284,1.299]];
  for(const [x,z,w,d] of paths){
    const nx=Math.ceil(w/.55),nz=Math.ceil(d/.42);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=x+w*((i+.5)/nx-.5),v=z+d*((j+.5)/nz-.5);
      const tile=box((i+2*j)%3?0xad9885:0xb6a28c,u,site(u,v)[1]-.092,v,w/nx-.006,.17,d/nz-.006,root);
      tile.rotation.z=Math.atan2(site(u+.2,v)[1]-site(u-.2,v)[1],.4);
    }
  }
  for(let i=0;i<8;i++){
    const u=5.174-i*.189,v=5.57+i*.366;
    box(i%2?0xad9885:0xb6a28c,u,site(u,v)[1]-.085,v,1.394,.17,.399,root).rotation.y=-.478;
  }
  for(const [u,v,rot] of [[-2.24,1.703,.135],[3.29,6.141,-.33]]){
    const p=at(u,v,rot);
    blocks.push([u,v,.431,.459]);
    cyl(wood,0,.637,0,.455,.091,.455,p);
    for(const k of [-1,1]){
      rod(slate,[.28,.025,k*.209],[-.28,.607,k*.209],.031,p);
      rod(slate,[-.28,.025,k*.209],[.28,.607,k*.209],.031,p);
      stool(kit,p,0,k*.784);
      cyl(ivory,0,.76,k*.207,.127,.143,.127,p);
      cyl(0xa05126,0,.836,k*.207,.113,.015,.113,p);
    }
    neighbour(kit,p,0,.784,PI,rot>0?0x386074:0xcc602e,true);
  }
  for(const [u,v] of [[1.982,-2.124],[-1.98,5.991],[6.29,5.766],[2.21,-6.899]]){
    const p=at(u,v);
    cyl(0xb85e3b,0,.21,0,.211,.422,.211,p);
    for(let j=0;j<7;j++)rock(j%2?0x447734:0x83a445,.123*cos(j),.541,.142*sin(j),.086,.258,.119,p).rotation.z=.5*cos(j);
  }
  // A projecting shop blade can be read from either end of the street.
  const blade=group(-1.46,3.145,.988,stall);
  for(const h of [-.382,.382])rod(dark,[0,h,-.985],[0,h,.47],.039,blade);
  box(wood,0,0,0,.144,1.227,.831,blade);
  for(const k of [-1,1]){
    const board=label(kit,blade,'汤|包',k*.083,0,0,.754,'#9e2419','#ffe69c',781);
    board.rotation.y=k*PI/2;
  }
  for(const [v,name] of [[-1.51,'鲜肉'],[-.682,'蟹黄'],[.148,'三鲜']]){
    const board=group(2.996,1.58,v,root);
    board.rotation.y=-PI/2;
    label(kit,board,name,0,.106,0,.541,'#ffe1a2','#853322',231);
  }
  for(const z of [-5.01,-.242,3.777]){
    const h=z<0?4.49:4.15;
    for(let j=0;j<8;j++){
      const y=i=>h-.399*sin(i*PI/8);
      rod(slate,[4.36+j*.31,y(j),z],[4.36+(j+1)*.31,y(j+1),z],.016,root);
      if(j%2)ball(amber,4.36+j*.31,y(j)-.071,z,.064,.101,.064,root);
    }
  }
  neighbour(kit,at(1.506,-5.39),0,0,PI/2,0xa43b32);
  neighbour(kit,at(5.878,3.732),0,0,PI/2,0x2d6669);
  const center=new kit.T.Vector3(...site(2.3,-.517));
  let open=false,progress=0;
  function pose(t){
    const tilt=t*1.896;
    lid.position.set(0,.275+.35*sin(tilt),.35*(cos(tilt)-1));
    lid.rotation.x=-tilt;
    vapor.visible=t>.12;
  }
  function view(camera){
    camera.position.set(...site(1.454,-.237,1.783));
    camera.lookAt(...site(2.276,-.578,1.112));
  }
  function reset(){soup.reset();open=false;progress=0;pose(0)}
  reset();
  return {
    site,reset,view,pose,
    clear(x,z){
      const dx=x-ox,dz=z-oz;
      if(Math.abs(dx)>14||Math.abs(dz)>15)return true;
      const u=c*dx+s*dz,v=c*dz-s*dx;
      return !blocks.some(([a,b,w,d])=>Math.abs(u-a)<w+.272&&Math.abs(v-b)<d+.272);
    },
    action(){
      if(soup.active)return soup.action();
      if(open)return '盖上蒸笼';
      const dx=body.position.x-ox,dz=body.position.z-oz,u=c*dx+s*dz,v=c*dz-s*dx;
      if(u< -4.82&&u> -6.72&&Math.abs(v-4.22)<1.47)return '揭开铫子';
      return u>.22&&u<2.13&&Math.abs(v+.517)<1.22?'揭开蒸笼':'';
    },
    interact(){
      if(soup.active||this.action()==='揭开铫子')return soup.interact();
      if(open)reset();
      else if(this.action())open=true;
    },
    update(dt,reduced){
      soup.update(dt,reduced);
      if(!open)return;
      progress=reduced?1:Math.min(1,progress+dt/.54);
      pose(progress*progress*(3-2*progress));
    },
    frame(camera){
      if(soup.active){body.visible=false;soup.frame(camera);return true}
      if(!open)return false;
      body.visible=false;
      view(camera);
      return true;
    },
    detail(eye,time,reduced=false){
      const distance=eye.distanceToSquared(center);
      soup.detail(time,reduced);
      fine.visible=distance<13*13;
      if(vapor.visible&&fine.visible)for(const move of motion)move(reduced?0:time);
      local.ledTime.value=reduced||distance>35*35?0:time;
    }
  };
}
