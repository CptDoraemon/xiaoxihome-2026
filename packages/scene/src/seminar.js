const blue='#173e66',green='#127263',red='#ba4338';
export const courses=[
  ['Calculus','Derivatives and integrals','f(x) = x²','f′(x) = 2x','∫ x² dx = x³/3 + C','f(x)','x'],
  ['Econometrics','Least squares','y = a + bx + e','Minimize Σ e²','Residual = y − ŷ','y','x'],
  ['Accounting','Balance sheet','Assets = liabilities + equity','Assets      $90,000','Debt $35k  +  Equity $55k','Assets','Funding'],
  ['Microeconomics','Market equilibrium','Demand   Q = 80 − 2P','Supply     Q = 20 + P','P* = 20     Q* = 40','Price','Qty'],
  ['Public economics','A tax on sellers','Tax = $6 per unit','Buyers pay $24','Sellers receive $18','Price','Qty'],
  ['Macroeconomics','Aggregate demand','Y = C + I + G + NX','Real output and prices','AD rises when G rises','Prices','GDP']
];

export function lesson(ctx,text,index){
  const [title,topic,...notes]=courses[index];
  text(ctx,title,16,31,26,blue);
  text(ctx,topic,16,60,18,red);
  notes.slice(0,3).forEach((line,i)=>text(ctx,line,16,94+i*31,index===0?21:17,i===2?green:index===0&&i===1?red:blue));
  const mark=(x,y,c,size=3)=>{
    ctx.fillStyle=c;
    ctx.fillRect(320+158*x-size/2,146-101*y-size/2,size,size);
  };
  function line(fn,color){
    for(let n=0;n<=160;n++)mark(n/160,fn(n/160),color);
  }
  text(ctx,notes[3],303,29,15,blue);
  text(ctx,notes[4],439,171,15,blue);
  if(index===2){
    ctx.fillStyle=blue;ctx.fillRect(312,44,69,102);
    ctx.fillStyle=red;ctx.fillRect(410,44,69,40);
    ctx.fillStyle=green;ctx.fillRect(410,84,69,62);
    text(ctx,'90',334,102,18,'white');
    text(ctx,'35',432,70,18,'white');
    text(ctx,'55',432,120,18,'white');
    return;
  }
  line(()=>0,blue);
  for(let i=0;i<101;i++)mark(0,i/100,blue);
  if(index===0){
    // On [0,1] the area is 1/3. The tangent at x = 1/2 has slope 1.
    ctx.fillStyle='#a9dfcd';
    for(let i=2;i<158;i++){
      const height=101*(i/158)**2;
      ctx.fillRect(320+i,146-height,1,Math.max(0,height-2));
    }
    line(x=>x*x,blue);
    for(let i=40;i<=160;i++)mark(i/160,i/160-.25,red);
    mark(.5,.25,red,7);
    text(ctx,'Slope = 1',345,51,14,red);
    text(ctx,'Area = 1/3',330,171,14,green);
    text(ctx,'1',473,165,14,blue);
  }else if(index===1){
    line(x=>.16+.7*x,red);
    for(let i=1;i<18;i++)mark(i/18,.16+.7*i/18+.13*Math.sin(i*7.8),blue,6);
  }else{
    line(x=>.9-.8*x,green);
    line(x=>.1+.8*x,red);
    mark(.5,.5,blue,8);
    if(index===4)line(x=>.29+.8*x,blue);
    if(index===5)line(x=>1.08-.8*x,blue);
  }
}

// Local coordinates follow the room. Keep the centre aisle and both doors open.
export function seminar({group,rock,box,animate},parent,x,y,side,index,obstacle){
  const room=group(x,y,0,parent);
  room.name=courses[index][0]+' seminar';
  const skins=[0x995037,0xd99160,0xf7c595,0x774331,0xe2a77c];
  const coats=[0xca3e33,0x166d72,0x4c5894,0xe5942c,0x744880,0x345572];
  const ink=0x293044;
  const oval=(c,a,b,d,w,h,l)=>rock(c,a,b,d,w,h,l,room);
  function person(u,v,id,teacher){
    const skin=skins[id%5],hair=[0x43251b,0x231d27,0x98472b,0x382a2a][id%4];
    const coat=teacher?ink:coats[id%6],dir=teacher?1:-1;
    const h=teacher?1.26:1.01;
    oval(coat,u,h-.37,v,.208,.30,.148);
    oval(0xf8e8cd,u,h-.163,v,.109,.08,.109);
    oval(skin,u,h,v,.168,.19,.164);
    oval(hair,u,h+.11,v-.035*dir,.182,.125,.174);
    oval(hair,u,h+.024,v-.11*dir,.159,.119,.085);
    oval(0x753d31,u,h-.066,v+.145*dir,.04,.01,.011);
    if(id%3===1)oval(hair,u,h+.16,v-.14*dir,.091,.094,.084);
    for(const k of [-1,1]){
      oval(ink,u+k*.06,h+.014,v+.15*dir,.019,.025,.018);
      oval(skin,u+k*.156,h-.008,v,.031,.044,.035);
      const a=u+k*.097;
      oval(ink,a,teacher?.35:.23,v+(teacher?0:-.21),.078,teacher?.34:.196,.08);
      oval(0x443437,a,.069,v+(teacher?.043:-.265),.085,.066,.123);
      if(!teacher)oval(ink,a,.437,v-.11,.08,.075,.176);
      if(teacher&&k===-side)continue;
      oval(coat,u+k*.2,h-.37,v+.074*dir,.071,.183,.073).rotation.x=-dir*.42;
      oval(skin,u+k*.2,h-.46,v+.206*dir,.065,.064,.135);
    }
    if(teacher){
      oval(coat,u-side*.14,h-.24,v,.091,.091,.092);
      const arm=group(u-side*.146,h-.236,v,room);
      rock(coat,-side*.175,0,0,.232,.07,.073,arm);
      rock(skin,-side*.382,0,0,.081,.065,.063,arm);
      box(0xfef9de,-side*.396,.058,0,.03,.16,.03,arm);
      animate.push(t=>{if(room.visible)arm.rotation.z=-side*(.37+.44*Math.sin(t*1.6+index))});
    }
  }
  person(side*1.45,-3.03,index,true);
  obstacle(x+side*1.45,-3.03,.46,.36,y);
  for(let i=0;i<6;i++){
    const u=(i%2?1:-1)*1.22,v=[-1.42,-.16,1.11][i>>1]+.39;
    const shift=(i+index)%3===0?.37:-.37;
    person(u+shift,v,index*7+i,false);
    if((i+index)%4===1)person(u-shift,v,index*7+i+3,false);
  }
  return room;
}
