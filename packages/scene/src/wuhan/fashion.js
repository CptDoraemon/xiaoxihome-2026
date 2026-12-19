import {label} from './shop-sign.js';

const {PI,sin,cos}=Math;
const milk=0xffefd9,brass=0xd5995a,plum=0x49263c,denim=0x315280;
const coral=0xef557c,berry=0xb62b5f,mint=0x53bfaf,sky=0x85b6d8;
const light='!#fff3c8',pink='!#ff84b2';
const cloth=[coral,milk,denim,mint,0xffb942,sky,berry];

// A pair of window dummies on separate risers, facing across the atrium.
function outfits({box,rod,cyl,ball,rock},p){
  for(const side of [-1,1]){
    const x=side*.337,jacket=side>0,top=jacket?denim:milk;
    cyl(brass,x,.061,.529,.31,.122,.293,p);
    cyl(light,x,.116,.529,.296,.019,.28,p);
    for(const s of [-1,1]){
      const foot=x+s*.093;
      rod(jacket?sky:milk,[foot,.211,.535],[x+s*.067,.777,.532],jacket?.072:.047,p);
      box(jacket?milk:berry,foot,.197,.569,.136,.105,.218,p);
      box(plum,foot,.147,.569,.138,.023,.22,p);
      rod(milk,[x+s*.217,.758,.576],[x+s*.151,1.068,.529],.042,p);
      rod(jacket?milk:coral,[x+s*.208,jacket?.78:.947,.561],[x+s*.149,1.07,.531],.064,p);
    }
    box(top,x,.947,.531,.317,.335,.201,p);
    cyl(milk,x,1.137,.532,.064,.121,.064,p);
    rock(milk,x,1.278,.534,.123,.149,.122,p);
    if(jacket){
      box(milk,x,.952,.639,.025,.322,.018,p);
      box(coral,x+.086,1.011,.642,.055,.073,.017,p);
      for(const h of [.79,.824])box(milk,x,h,.637,.321,.012,.011,p);
      ball(denim,x,1.373,.531,.135,.078,.137,p);
      ball(denim,x,1.351,.641,.122,.015,.115,p);
    }else{
      for(let j=0;j<14;j++){
        const a=j*PI/7;
        box(j%2?berry:coral,x+.166*sin(a),.679,.534+.139*cos(a),.107,.301,.062,p)
          .rotation.set(-.32,a,0,'YXZ');
      }
      for(let j=0;j<4;j++)box(denim,x,.862+j*.063,.634,.318,.021,.012,p);
      rod(brass,[x-.153,1.113,.607],[x+.166,.775,.693],.016,p);
      box(0xf1a742,x+.149,.751,.692,.169,.129,.077,p);
      box(brass,x+.149,.755,.736,.035,.024,.019,p);
      cyl(brass,x,1.373,.526,.136,.077,.136,p);
      cyl(brass,x,1.34,.526,.186,.014,.186,p);
      cyl(berry,x,1.356,.526,.138,.019,.138,p);
    }
  }
}

function racks(kit,p){
  const {box,rod,ball,part,group}=kit;
  const rail=-1.52;
  rod(brass,[rail-.694,1.432,.377],[rail+.694,1.432,.377],.021,p);
  for(let i=0;i<7;i++){
    const x=rail+(i-3)*.187,c=cloth[i],z=.39;
    const hanger=group(x,0,z,p);
    hanger.rotation.y=-.91;
    rod(brass,[0,1.438,0],[0,1.326,0],.009,hanger);
    for(const s of [-1,1]){
      rod(brass,[0,1.338,0],[s*.174,1.224,0],.012,hanger);
      box(c,s*.184,1.144,0,.112,.193,.071,hanger).rotation.z=s*.47;
    }
    box(c,0,.99,0,.324,.51,.069,hanger);
    box(i%2?milk:plum,0,1.228,.039,.081,.037,.015,hanger);
    if(i%2)box(berry,0,1.11,.039,.115,.091,.013,hanger);
    if(i%2===0)for(let j=0;j<3;j++)box(milk,0,.849+j*.04,.038,.319,.017,.009,hanger);
  }
  box(plum,rail,.375,.391,1.389,.593,.483,p);
  for(let i=0;i<4;i++)for(let j=0;j<5;j++){
    const x=rail+(i-1.5)*.332,y=.147+j*.112;
    box(j%2?denim:sky,x,y,.583,.302,.092,.176,p);
    box(brass,x+.074,y,.675,.079,.049,.009,p);
  }
  for(const y of [.092,.674])box(brass,rail,y,.389,1.402,.036,.594,p);
  for(let row=0;row<4;row++){
    const y=.117+.349*row;
    box(brass,1.527,y,.382,1.346,.041,.484,p);
    box(light,1.527,y-.021,.615,1.331,.019,.018,p);
    for(let j=0;j<3;j++){
      const x=1.527+(j-1)*.434,c=cloth[(row*3+j)%7];
      if(row>=2){
        part('letter',brass,x,y+.188,.399,.075,.103,.047,p);
        box(c,x,y+.11,.425,.273,.178,.121,p);
        box(milk,x,y+.13,.49,.273,.019,.011,p);
        box(brass,x,y+.127,.501,.044,.043,.015,p);
      }else for(const s of [-1,1]){
        ball(milk,x+s*.083,y+.05,.435,.075,.036,.142,p);
        ball(c,x+s*.083,y+.092,.408,.073,.065,.119,p);
        box(milk,x+s*.083,y+.136,.454,.094,.018,.042,p);
      }
    }
  }
}

// Printed examples, not a camera feed. Draw a single sticker sheet for the booth.
function samples(kit,p){
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=512;
  const c=canvas.getContext('2d');
  function dot(x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle=color;c.fill();
  }
  c.fillStyle='#fff5df';c.fillRect(0,0,256,512);
  for(let i=0;i<8;i++){
    const x=68+(i%2)*120,y=69+Math.floor(i/2)*124;
    c.fillStyle=['#62c7ce','#ec7da1','#ab8bcd','#fbc558'][i%4];
    c.fillRect(x-55,y-57,110,114);
    const hair=i%3?'#52243a':'#212839';
    dot(x,y+5,43,hair);
    dot(x,y+30,26,i%2?'#fff6ca':'#664280');
    dot(x,y+6,33,'#ffc38f');
    for(const s of [-1,1]){
      dot(x+s*14,y+5,4,hair);
      dot(x+s*23,y+14,5,'#ff8888');
      if(i%2)dot(x+s*32,y-21,15,hair);
    }
    dot(x-12,y-22,17,hair);
    dot(x,y+18,4,'#b43262');
    c.fillStyle='#fff8a4';c.font='25px sans-serif';
    c.fillText(i%2?'★':'♥',x+26,y-29);
  }
  kit.placard(canvas,-.396,1.192,.522,.282,p);
}

function booth(kit,shop){
  const {box,group,cyl,ball}=kit;
  const p=group(3.227,0,-10.824,shop);
  p.name='大头贴拍贴机';
  box(berry,0,.922,-.318,1.211,1.844,.255,p);
  box(plum,.177,.828,-.161,.767,1.559,.099,p);
  box(coral,-.392,.85,.024,.407,1.693,.955,p);
  box(milk,-.392,.93,.496,.358,1.204,.032,p);
  box(coral,.566,.871,.022,.087,1.742,.947,p);
  box(coral,0,1.738,.041,1.235,.352,.974,p);
  box(pink,0,1.556,.482,1.187,.032,.055,p);
  label(kit,p,'★ 大头贴 ★',0,1.742,.539,1.147,'#b31656','#fff2a9',136);
  for(let i=0;i<10;i++)ball(light,(i-4.5)*.116,1.521,.479,.024,.024,.024,p);
  for(let i=0;i<8;i++){
    const x=.514-i*.073;
    box(i%2?0xcc427a:0xf581a6,x,.956,.437,.078,1.136,.051,p).rotation.z=-.035;
    box(milk,x-.018,.457,.473,.074,.038,.018,p);
  }
  cyl(coral,.123,.365,.149,.196,.089,.196,p);
  cyl(brass,.123,.16,.149,.037,.316,.037,p);
  samples(kit,p);
  box(plum,-.392,.775,.527,.284,.109,.037,p);
  box(milk,-.392,.741,.569,.17,.012,.117,p).rotation.x=.36;
  box(berry,-.391,.531,.505,.301,.181,.04,p);
  for(const s of [-1,1])ball(s>0?light:mint,-.393+s*.068,.54,.531,.042,.042,.032,p);
}

export function fashionFloor(kit,hall,fixtures,y){
  const {group,box}=kit;
  const shop=group(0,y,0,hall);
  shop.name='时尚衣橱店面';
  const p=group(.277,0,-11.228,shop);
  box(plum,0,.953,0,4.55,1.906,.158,p);
  box(0x8f4454,0,.819,.092,1.405,1.585,.042,p);
  for(const x of [-2.24,-.767,.767,2.24]){
    box(brass,x,.812,.343,.062,1.624,.579,p);
    box(light,x,.822,.633,.031,1.568,.017,p);
  }
  box(berry,0,1.755,.356,4.55,.337,.613,p);
  box(light,0,1.579,.537,4.51,.026,.116,p);
  label(kit,p,'时 尚 衣 橱',0,1.751,.681,1.57,'#841b40','#fff4c5',101);
  for(const s of [-1,1])label(kit,p,s<0?'牛仔专区':'鞋包配饰',s*1.532,1.751,.681,1.064,'#572138','#ffd598',104);
  outfits(kit,p);
  racks(kit,p);
  booth(kit,shop);
  // Slim wall displays leave the north gallery clear between the posts and rail.
  for(const [i,d] of [4.24,6.98].entries()){
    const stand=group(-2.132,0,-d,shop);
    stand.rotation.y=PI/2;
    box(plum,0,1,0,1.91,1.753,.096,stand);
    label(kit,stand,i?'棒球帽':'彩色围巾',0,1.69,.062,.889,'#245666','#f8eac9',134);
    if(i)for(const h of [.464,.984])box(brass,0,h,.145,1.846,.024,.277,stand);
    else box(brass,0,1.467,.088,1.846,.023,.111,stand);
    for(let j=-3;j<=3;j++){
      if(i){
        for(const h of [.56,1.08]){
          kit.ball(cloth[(j+(h>1?5:3))%7],j*.248,h,.132,.114,.091,.101,stand);
          kit.ball(milk,j*.248,h-.05,.202,.11,.015,.088,stand);
        }
      }else{
        box(cloth[j+3],j*.24,.976,.103,.198,.961,.069,stand);
        for(const y of [.58,.633,1.33])box(milk,j*.24,y,.142,.197,.019,.017,stand);
      }
    }
    fixtures.push([-2.21,-1.833,d-.955,d+.955]);
  }
  fixtures.push([-2.02,2.57,10.37,11.5],[2.61,3.84,10.264,11.36]);
}
