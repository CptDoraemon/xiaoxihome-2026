// The rail heads sit at -2.795 in the bridge frame. Each car is shorter
// than the covered approach so it can leave the scene inside the hillside.
const orange=0xef651c,lemon=0xffcd45,pine=0x145236,roof=0xadb6bb;
const black=0x222e39,iron=0x52616d,silver=0xd9d7bd,windowBlue=0x214357;
export const spacing=7.67;
const speed=4.9;
export const carCount=5;
export const trainPeriod=length=>(length+carCount*spacing+8)/speed;
export function trainPosition(seconds,length){
  const travel=trainPeriod(length)*speed;
  return (seconds*speed+length*.54+5)%travel-5;
}

export function passengerTrain(kit,deck,length){
  const {group,box,cyl,ball}=kit;
  for(let i=0;i<96;i++){
    const z=-length*(i+.5)/96;
    box(0x725747,0,-2.885,z,2.06,.049,.21,deck);
    for(const side of [-1,1])box(iron,side*.64,-2.858,z,.23,.028,.14,deck);
  }
  for(const side of [-1,1]){
    box(silver,side*.64,-2.8,-length/2,.106,.01,length,deck);
    box(iron,side*1.42,-.591,-length/2,.131,.062,length,deck);
  }
  const train=group(0,-2.795,0,deck);
  train.name='DF4B';
  const cars=[];
  for(let i=0;i<carCount;i++){
    const engine=i===0,car=group(0,0,0,train);
    cars.push(car);
    const block=(color,x,y,z,w,h,d)=>box(color,x,y,z,w,h,d,car);
    block(black,0,.32,0,1.46,.18,7.16);
    block(iron,0,.21,0,1.13,.35,2.7);
    block(engine?orange:pine,0,1,0,1.69,1.22,7.22);
    block(roof,0,1.66,0,1.36,.16,7.24);
    for(const s of [-1,1]){
      block(roof,s*.756,1.636,0,.254,.114,7.24).rotation.z=-s*.58;
      block(black,0,.37,s*3.67,.32,.14,.33);
      block(iron,0,.245,s*2.42,1.52,.19,1.55);
      for(const offset of engine?[-.59,0,.59]:[-.53,.53]){
        const z=s*2.42+offset;
        cyl(black,0,.196,z,.196,1.51,.196,car).rotation.z=Math.PI/2;
        for(const side of [-1,1])cyl(iron,side*.764,.196,z,.108,.034,.108,car).rotation.z=Math.PI/2;
      }
      if(engine){
        block(lemon,s*.849,.96,0,.024,.156,7.23);
        block(lemon,0,.96,s*3.615,1.7,.16,.025);
        block(0xb52e20,0,.244,s*3.51,1.55,.31,.19);
        block(black,0,.612,s*3.62,.575,.151,.045);
        kit.sign('DF4B',0,.612,s*3.648,.56,car).rotation.y=s<0?Math.PI:0;
        for(const side of [-1,1]){
          block(silver,side*.783,.812,s*3.652,.028,.612,.034);
          block(black,side*.391,1.238,s*3.661,.022,.28,.02).rotation.z=-.72;
          block(iron,side*.29,.29,s*3.65,.076,.256,.11).rotation.z=side*.22;
          block(orange,side*.195,.906,s*3.642,.468,.092,.02).rotation.z=side*.24;
        }
        for(const k of [-1,1]){
          block(windowBlue,k*.385,1.31,s*3.618,.68,.418,.047);
          block(silver,k*.385,1.49,s*3.657,.72,.032,.065);
          ball('!#ffe79c',k*.56,.68,s*3.635,.085,.085,.048,car);
          block(windowBlue,k*.849,1.31,s*3.22,.026,.414,.5);
          block(0xb9481a,k*.85,.975,s*2.68,.028,1.13,.42);
          block(windowBlue,k*.875,1.32,s*2.68,.024,.314,.285);
        }
        ball(iron,0,1.655,s*3.556,.17,.155,.16,car);
        ball('!#fff2b0',0,1.655,s*3.653,.11,.1,.091,car);
        for(let j=-2;j<=2;j++){
          block(windowBlue,s*.854,1.373,j*.951,.023,.213,.55);
          for(let k=0;k<5;k++)block(black,s*.861,.727+k*.082,j*.951,.042,.043,.73);
        }
      }else{
        block(black,0,.952,s*3.658,.84,1.31,.18);
        block(lemon,s*.853,.8,0,.03,.058,7.22);
        block(lemon,s*.853,1.502,0,.03,.05,7.22);
        for(const k of [-1,1]){
          block(0x276545,s*.857,.953,k*3.205,.029,1.144,.505);
          block('!#ffda84',s*.88,1.21,k*3.205,.019,.36,.263);
          block(iron,s*.827,.354,k*3.205,.18,.064,.54);
          block(lemon,s*.918,.354,k*3.205,.023,.033,.538);
          block(silver,s*.88,.887,k*2.943,.022,.819,.034);
        }
        for(let j=-4;j<=4;j++){
          const z=j*.629;
          block(silver,s*.853,1.151,z,.03,.525,.54);
          block('!#ffd584',s*.874,1.151,z,.02,.46,.474);
          block(windowBlue,s*.892,.967,z,.017,.12,.474);
          block(iron,s*.894,1.213,z,.019,.031,.484);
        }
        if(i===carCount-1)ball('!#ff3625',s*.666,.75,3.63,.067,.067,.038,car);
      }
    }
    for(const z of [-2,0,2]){
      block(iron,0,1.793,z,engine ? .98 : .54,.118,engine ? .91 : .36);
      if(engine)cyl(black,0,1.858,z,.356,.03,.356,car);
    }
  }
  function advance(seconds){
    const center=trainPosition(seconds,length);
    cars.forEach((car,i)=>{
      const d=center-spacing*i;
      car.position.z=-d;
      car.visible=d>=-4&&d<=length+4;
    });
  }
  advance(0);
  kit.animate.push(advance);
}
