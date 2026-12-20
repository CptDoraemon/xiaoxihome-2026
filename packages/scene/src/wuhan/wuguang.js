import {point} from './layout.js';
import {label} from './shop-sign.js';
import {neighbour} from './liuduqiao.js';

const {PI,sin,cos,abs,hypot}=Math;
const [x,z]=point([300,328]);
const depth=.78; // The northern ring road curves toward the back of H04.
const site=(u,v,h=0)=>[x+u,.12+h,z+v*depth];
const black=0x18232a,bronze=0x333d42,edge=0x515854,brass=0xc59142;
const stone=0xc5ae91,ivory=0xffedce,glass=0x355870,light='!#fff2bf',wine=0x812039;
const rise=3.68,bottom=-3,top=-9.2,run=bottom-top;
const climb=u=>rise*Math.min(1,Math.max(0,(bottom-u)/run));

// Both figures face the forecourt. Model in profile along the local X axis.
function monuments(kit,plaza){
  const {group,ball,rod,box,cyl,rock,cone}=kit;
  for(const side of [-1,1]){
    const base=group(2.292,0,2.64*side,plaza);
    base.scale.z=1/depth;
    const p=group(0,0,0,base);
    p.scale.setScalar(.88);
    p.rotation.y=PI/2+.27*side;
    cyl(0x645a54,0,.086,0,1.036,.17,.874,p);
    cyl(0x423f3d,0,.205,0,.917,.09,.793,p);
    for(const k of [-1,1])ball(light,.61*k,.186,.586,.094,.033,.081,p);
    const limb=(a,b,r,color=bronze)=>rod(color,a,b,r,p);
    if(side<0){
      // Rearing horse, folded forelegs and a rising arrow.
      ball(black,-.294,1.529,0,.89,.454,.399,p).rotation.z=.42;
      ball(bronze,-.801,1.282,0,.433,.47,.435,p);
      limb([-.981,1.484,0],[-1.36,.94,0],.178,black);
      limb([-1.36,.94,0],[-1.512,.554,.171],.101,black);
      for(const k of [-1,1]){
        const a=[-.532+.14*k,.865,k*.245],b=[-.808+.142*k,.571,k*.272];
        limb([-.812,1.355,k*.182],a,.189);
        limb(a,b,.103,black);
        limb(b,[-.707+.142*k,.299,k*.272],.088);
        box(black,-.66+.142*k,.29,k*.272,.275,.145,.192,p);
        const knee=[.869+.087*k,1.825+.182*k,k*.248];
        limb([.225,1.813,k*.192],knee,.128);
        limb(knee,[.636,1.421+.19*k,k*.271],.074);
        box(black,.593,1.376+.19*k,k*.271,.195,.163,.159,p).rotation.z=.43;
      }
      ball(bronze,.273,2.181,0,.356,.588,.332,p).rotation.z=.21;
      ball(black,.153,2.578,0,.367,.332,.446,p);
      ball(bronze,.168,3.042,0,.268,.319,.267,p);
      rock(black,.1,3.188,-.048,.307,.253,.297,p);
      ball(edge,.403,3.05,.033,.083,.063,.066,p);
      for(const k of [-1,1]){
        ball(edge,.323,3.097,k*.217,.041,.033,.026,p);
        limb([.354,2.981,k*.158],[.377,2.95,0],.019,black);
      }
      const grip=[1.104,3.13,-.11],draw=[.225,2.883,.198];
      limb([.17,2.68,-.292],grip,.104);
      limb([.106,2.645,.31],[-.432,2.787,.283],.129);
      limb([-.432,2.787,.283],draw,.09);
      for(const h of [grip,draw])ball(bronze,...h,.119,.113,.109,p);
      const bow=t=>[.74+.407*cos(t)-.264*sin(t),3.03+.111*cos(t)+.909*sin(t),-.115];
      for(let j=-6;j<6;j++)limb(bow(j*PI/12),bow((j+1)*PI/12),.039,edge);
      for(const k of [-1,1])limb(bow(k*PI/2),draw,.014,edge);
      limb(draw,[1.568,3.268,-.194],.023,edge);
      cone(edge,1.61,3.276,-.204,.073,.211,.073,p).rotation.z=-1.3;
    }else{
      for(const k of [-1,1]){
        const knee=[k*.523,1.079,.186];
        limb([k*.249,1.814,0],knee,.25);
        limb(knee,[k*.679,.425,0],.177,black);
        ball(edge,...knee,.238,.211,.207,p);
        box(black,k*.679,.374,.117,.412,.248,.624,p);
        for(let j=0;j<3;j++)box(bronze,k*(.331+j*.042),1.8-j*.152,.067,.518,.162,.777,p);
        ball(black,k*.517,2.617,0,.339,.252,.369,p);
        for(let j=0;j<3;j++)box(edge,k*.531,2.652-j*.113,.302,.469,.048,.088,p);
        const elbow=[k*.717,2.18,.242];
        limb([k*.558,2.56,0],elbow,.181);
        limb(elbow,[k*.064,2.122+.132*k,.593],.156);
        ball(bronze,k*.064,2.122+.132*k,.593,.176,.139,.163,p);
      }
      ball(bronze,0,2.307,0,.599,.67,.388,p);
      for(let j=0;j<4;j++)box(edge,0,2.241+j*.104,.377,.788,.026,.035,p);
      ball(edge,0,2.453,.401,.13,.127,.031,p);
      cyl(black,0,1.936,0,.55,.16,.438,p);
      ball(bronze,0,3.016,0,.313,.371,.292,p);
      ball(black,0,3.277,0,.42,.289,.403,p);
      cyl(edge,0,3.207,0,.472,.078,.468,p);
      cone(black,0,3.639,0,.12,.316,.12,p);
      for(const k of [-1,1])box(black,k*.125,3.064,.286,.157,.036,.042,p).rotation.z=k*.24;
      box(edge,0,2.974,.296,.068,.156,.075,p);
      // The guard rests both hands on the upright dao, point on the plinth.
      limb([0,1.78,.596],[0,2.504,.596],.073,black);
      ball(edge,0,2.528,.596,.102,.094,.103,p);
      box(edge,0,1.791,.596,.702,.106,.207,p);
      for(const k of [-1,1])ball(black,k*.334,1.817,.596,.086,.092,.111,p);
      box(black,0,1.124,.596,.326,1.265,.108,p);
      box(edge,.137,1.124,.657,.056,1.265,.024,p);
      box(bronze,-.063,1.099,.654,.081,1.214,.016,p);
      cone(black,0,.375,.596,.171,.27,.058,p).rotation.z=PI;
    }
  }
}

function escalators(kit,g){
  const {group,box,rod}=kit;
  const moving=[];
  for(const s of [-1,1]){
    const v=s*.795;
    const belt=group(0,0,v,g),pitch=Math.atan2(rise,run);
    box(black,-6.1,rise/2-.217,0,hypot(run,rise),.349,1.33,belt).rotation.z=-pitch;
    for(const k of [-1,1]){
      const side=k*.659;
      box(0x669096,-6.1,rise/2+.323,side,hypot(run,rise),.769,.082,belt).rotation.z=-pitch;
      rod(black,[bottom,.846,side],[top,rise+.846,side],.057,belt);
      for(const u of [bottom,top]){
        rod(black,[u,climb(u)+.846,side],[u,climb(u),side],.052,belt);
      }
    }
    // One moving batch per belt. The end treads disappear below the landings.
    const flight=group(0,0,0,belt);
    for(let j=-1;j<25;j++){
      const u=top+(j+.5)*run/25,h=climb(u);
      box(0x7a8080,u,h-.108,0,run/25,.217,1.232,flight);
      box(0xf0be46,u+.101,h+.005,0,.035,.012,1.218,flight);
    }
    moving.push({flight,s});
    for(const u of [top,bottom]){
      const a=group(u,climb(u),0,belt);
      box(black,0,.027,0,.23,.05,1.245,a);
      for(const k of [-1,1])box(s<0?0x26c694:0xffae44,0,.059,k*.072,.137,.018,.034,a).rotation.y=-s*k*.608;
    }
  }
  return seconds=>{
    for(const {flight,s} of moving){
      const t=seconds*1.2/(run/25);
      const offset=(s*t-Math.floor(s*t))*run/25;
      flight.position.set(offset,-offset*rise/run,0);
    }
  };
}

function displays(kit,g,stock){
  const {box,ball,cone,cyl,group}=kit;
  for(const s of [-1,1]){
    const p=group(-.44,0,s*2.567,g);
    box(wine,-.522,1.346,0,.074,2.571,1.885,p);
    box(brass,0,.178,0,1.047,.344,1.883,p);
    for(const k of [-1,1]){
      const dress=k*s>0;
      const body=group(0,.34,k*.433,p);
      cyl(black,0,.062,0,.304,.077,.304,body);
      for(const j of [-1,1]){
        box(dress?ivory:black,0,.531,j*.117,.153,.896,.153,body);
        box(black,.05,.157,j*.117,.262,.127,.162,body);
        box(dress?ivory:0x375773,0,1.217,j*.273,.126,.583,.134,body).rotation.x=j*.174;
      }
      ball(ivory,0,1.748,0,.17,.208,.154,body);
      box(dress?0xe45548:0x375773,0,1.211,0,.334,.613,.459,body);
      if(dress)cone(0xdf493d,0,1.05,0,.293,.911,.379,body);
      else box(0xffcb75,.179,1.358,0,.035,.32,.065,body);
      ball(light,0,2.197,0,.135,.051,.135,body);
    }
    for(let j=0;j<4;j++){
      const u=-2.394-j*2.42;
      for(const h of [0,rise]){
        const stand=group(u,h,s*3.236,stock);
        box(j%2?wine:glass,0,1.446,s*.278,2.281,2.883,.105,stand);
        box(stone,0,.384,0,2.249,.759,.657,stand);
        for(let i=0;i<3;i++){
          const y=.79+i*.537;
          box(brass,0,y,0,2.31,.052,.708,stand);
          for(let n=-2;n<=2;n++){
            const tint=[0xcc6142,0xf9c561,0x8cc9be,0xf0d2ab,0xb43458][(n+2+i+j)%5];
            if(h){
              box(tint,n*.422,y+.171,0,.339,.28,.247,stand);
              for(const k of [-1,1])box(brass,n*.422+k*.079,y+.346,0,.028,.118,.054,stand);
              box(brass,n*.422,y+.407,0,.186,.027,.05,stand);
            }else{
              cyl(tint,n*.412,y+.154,0,.119,.231,.123,stand);
              cyl(brass,n*.412,y+.319,0,.071,.083,.072,stand);
            }
          }
        }
        box(light,0,2.608,0,1.954,.051,.109,stand);
      }
    }
  }
}

export function wuguang(kit,walls){
  const {group,box,cyl,ball,rod}=kit;
  const g=group(x,.12,z);
  g.scale.z=depth;
  const solid=(u,v,w,d,h)=>walls.push([x+u,z+v*depth,w/2,d*depth/2,h]);
  // Forecourt and stone inlay facing Zhongshan Park.
  box(stone,1.86,-.045,0,3.85,.083,7.94,g);
  for(const s of [-1,1]){
    box(ivory,1.95,.008,s*1.195,3.897,.019,.13,g);
    solid(2.292,2.64*s,1.71,1.938,4.24);
  }
  monuments(kit,g);
  const animate=escalators(kit,g);
  const stock=group(0,0,0,g);
  displays(kit,g,stock);
  box(0xe5d6c3,-5.72,-.053,0,11.45,.104,7.47,g);
  box(0xf8e9d0,-5.72,7.068,0,11.69,.226,7.794,g);
  for(const [u,w] of [[-1.5,3],[-10.32,2.24]])box(ivory,u,rise-.109,0,w,.218,7.46,g);
  for(const s of [-1,1]){
    box(ivory,-6.1,rise-.109,s*2.703,6.204,.218,2.058,g);
    box(stone,-5.695,3.481,s*3.703,11.469,7.106,.154,g);
    solid(-5.695,s*3.703,11.469,.154,7.14);
    solid(-5.969,s*3.244,9.824,.64,6.87);
    solid(-.461,s*2.58,1.129,1.96,3.25);
    for(const j of [0,1,2,3,4]){
      const u=-1.206-j*2.427;
      box(glass,u,4.843,s*3.812,2.257,1.927,.104,g);
      box(brass,u,3.732,s*3.854,2.34,.104,.12,g);
    }
    for(const v of [1.494,3.62]){
      box(stone,-.06,3.394,s*v,.317,6.857,.223,g);
      box(brass,.111,3.394,s*v,.055,6.885,.058,g);
    }
    box(glass,-.042,5.197,s*2.576,.188,2.468,1.941,g);
    for(const h of [rise+.44,rise+.963])rod(brass,[top,h,s*1.688],[bottom,h,s*1.688],.044,g);
    for(let i=0;i<=12;i++)box(black,top+i*run/12,rise+.492,s*1.688,.046,.984,.046,g);
    for(const u of [-10.18,-6.121,-1.46]){
      box(light,u,6.873,s*2.43,3.184,.093,.211,g);
      if(u!==-6.121)box(light,u,3.391,s*2.331,1.895,.082,.219,g);
    }
    for(const u of [top,bottom]){
      const y=u===top?0:rise;
      box(stone,u,y+.478,s*.819,.099,.953,1.655,g);
      box(brass,u,y+.988,s*.819,.127,.077,1.655,g);
    }
    for(const u of [-.516,-10.86]){
      const y=u===-.516?rise:0;
      cyl(wine,u,y+.29,s*2.63,.272,.58,.27,g);
      for(let k=-1;k<=1;k++)ball(0x347f56,u+k*.169,y+.861,s*2.63,.18,.407,.237,g).rotation.z=-k*.41;
      if(!y)solid(u,s*2.63,.36,.44,y+1.4);
    }
  }
  box(wine,-11.39,3.508,0,.16,7.132,7.391,g);
  solid(-11.39,0,.161,7.4,7.2);
  for(const [y,str] of [[1.94,'香水 · 彩妆'],[rise+1.87,'皮具 · 箱包']])
    label(kit,g,str,-11.278,y,0,2.917,'#782335','#ffe5ae').rotation.y=PI/2;
  for(const [u,v,y] of [[-2.16,2.37,0],[-.591,-2.01,rise]]){
    neighbour(kit,group(0,y,0,g),u,v,v>0?.38:PI+.49,0x9274a4);

  }
  label(kit,g,'↑ 2F',-2.91,2.513,-.795,1.097,'#205843','#fff4dc',180).rotation.y=PI/2;
  label(kit,g,'↓ 1F',-9.25,rise+2.41,.795,1.097,'#205843','#fff4dc',180).rotation.y=-PI/2;
  for(const [u,v,y] of [[-2.91,-.795,2.513],[-9.25,.795,rise+2.41]]){
    const h=u> -3?rise-.219:6.931;
    rod(brass,[u,y+.182,v],[u,h,v],.023,g);
  }
  // Double-height atrium lamps are suspended clear of both handrails.
  for(let i=0;i<9;i++){
    const a=i*PI*2/9,u=-5.012+cos(a)*.76,v=sin(a)*.827,h=5.63+.479*cos(2*a);
    rod(brass,[u,6.98,v],[u,h,v],.021,g);
    cyl(brass,u,h,v,.122,.179,.122,g);
    ball(light,u,h-.189,v,.143,.217,.143,g);
  }
  box(wine,.12,3.211,0,.535,1.109,7.737,g);
  for(const y of [2.662,3.782,6.78])box(brass,.132,y,0,.633,.086,7.815,g);
  label(kit,g,'武汉广场',.417,3.213,0,3.711,'#7e1c32','#ffdf95',122).rotation.y=PI/2;
  box(0x415465,.62,2.557,0,1.288,.119,4.348,g);
  box(light,1.244,2.48,0,.071,.04,4.239,g);
  box(stone,0,rise+.247,0,.216,.51,3.097,g);
  for(const h of [.655,.99])rod(brass,[0,rise+h,-1.49],[0,rise+h,1.49],.039,g);
  for(const s of [-1,1])box(brass,0,rise+.723,s*.769,.046,.53,.046,g);
  // Set back the office tower behind the two public shopping floors.
  const tower=group(-6.74,7.136,0,g);
  tower.name='Wuhan Plaza tower';
  const pitch=1.18;
  function tier(first,count,w,d){
    const y=first*pitch,h=count*pitch,mid=y+h/2;
    box(0x28465e,0,mid,0,w,h,d,tower);
    for(let i=0;i<count;i++){
      box(i%6===5?brass:stone,0,y+(i+.92)*pitch,0,w+.073,.216,d+.086,tower);
    }
    for(const k of [-1,1]){
      for(let j=-3;j<=3;j++){
        const r=j===0?.18:.071;
        box(0x978168,j*w/8,mid,k*(d/2+.049),r,h,.127,tower);
        box(0x978168,k*(w/2+.051),mid,j*d/8,.129,h,r,tower);
      }
      for(const s of [-1,1]){
        box(ivory,k*(w/2-.082),mid,s*(d/2-.089),.473,h+.132,.47,tower);
        box(brass,k*(w/2+.142),mid,s*d/4,.174,h,.217,tower);
      }
    }
    box(ivory,0,y+h,0,w+.44,.164,d+.456,tower);
  }
  tier(0,6,8.76,6.766);
  tier(6,18,7.94,6.315);
  tier(24,5,7.172,5.719);
  tier(29,2,6.308,5.16);
  const roof=31*pitch;
  for(let i=0;i<4;i++){
    const w=5.758-i*.88;
    box(i%2?brass:stone,0,roof+.234+i*.458,0,w,.462,w*.751,tower);
  }
  for(const k of [-1,1]){
    cyl(bronze,k*1.081,roof+2.427,0,.054,1.472,.054,tower);
    ball('!#ff493b',k*1.081,roof+3.182,0,.104,.108,.104,tower);
  }
  let upper=false;
  const onBelt=(u,v)=>u<bottom&&u>top&&abs(v)<1.47;
  return {site,animate,reset(){upper=false},
    carry(a,b,dt=0){
      const u=a-x,v=(b-z)/depth;
      if(!onBelt(u,v))return 0;
      return (v<0?-1:1)*1.2*dt;
    },
    clear(a,b,walking){
      const u=a-x,v=(b-z)/depth,up=walking&&upper;
      if(!up&&abs(u+2.16)<.45&&abs(v-2.37)<.54)return false;
      if(up&&(u>-.34||u> -1.05&&abs(v)>1.49))return false;
      if(u>bottom+.23||u<top-.23||abs(v)>1.997)return true;
      if(abs(v)<.303||abs(v)>1.217)return false;
      return up?u<bottom-.23:u>top+.23;
    },
    floor(a,b,base){
      const u=a-x,v=(b-z)/depth;
      if(onBelt(u,v)){
        upper=u<(bottom+top)/2;
        return climb(u);
      }
      return upper?rise:base;
    },
    overhead(p){
      const u=p.x-x,v=(p.z-z)/depth,h=p.y-.12;
      if(u>0||u< -11.39||abs(v)>3.71)return false;
      if(onBelt(u,v))return h<climb(u)+.13||h>6.66;
      return upper?h<rise+.16||h>6.66:h>rise-.35;
    },
    detail(camera){stock.visible=hypot(camera.x-x,camera.z-z)<24&&camera.y<13}
  };
}
