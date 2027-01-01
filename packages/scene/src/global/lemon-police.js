import {X,roads} from './lemon-data.js'
import {roadside} from './roadside.js'

const width=2.52,sides=[-1,1],white=0xe4edf1,navy=0x104693,boot=0x283344

// A continuous house frontage can replace a barrier. Never rely on a
// demolishable house, since both ends of the new route must stay open.
export function checkpoints(parcels,floor){
  const walls=parcels.filter(b=>b.kind==='house'&&!b.interior&&b.structure==null)
  const barriers=[],boxes=[],cars=[]
  // Paired checkpoints, then abandoned vehicles on the open approaches.
  // Mirrored about the market. Leave drop points and shortcuts clear.
  const fleet=[[-109,-1,1],[-73,1,0],[-56,-1,0],[-21,-1,1],[5,1,0],
    [34,1,1],[61,-1,0],[78,1,0],[99,-1,0],[114,-1,1]]
  for(const road of roads)roadside(road,4.35,5.02,(x,y,angle,side,end)=>{
    const dir=Math.sign(y)
    // Centre a pedestrian opening on the breakable chapel house.
    if(y>38&&y<39&&x>X-6&&x<=X+.01){x-=1.49;y-=.36}
    const c=Math.cos(angle),s=Math.sin(angle)
    const car=fleet.find(([u,t])=>t===side*dir&&Math.abs((x-X)*dir-u)<1.95)
    if(car){
      const yaw=angle+.105*side,u=x-.823*s*side,v=y+.823*c*side
      const cs=Math.cos(yaw),sn=Math.sin(yaw),z=floor(u,v)
      const slope=(floor(u+2*cs,v+2*sn)-floor(u-2*cs,v-2*sn))*.25
      const bank=Math.atan((floor(u-sn,v+cs)-floor(u+sn,v-cs))*.5)
      cars.push({x:u,y:v,z,angle:yaw,slope,bank,police:!!car[2],side})
      for(let j=-2;j<=2;j++){
        const upper=Math.abs(j)<2
        const h=upper?(car[2]?1.48:1.29):.881,r=upper?.794:.862
        const a=j*.836,k=z+slope*a
        boxes.push({kind:'roadblock',material:'metal',x:u+a*cs,y:v+a*sn,z:k-.14,
          w:Math.abs(cs)*.84+Math.abs(sn)*r*2,d:Math.abs(sn)*.84+Math.abs(cs)*r*2,h:h+.14,top:k+h})
      }
      return
    }
    const close=(b,t)=>Math.hypot(Math.max(0,Math.abs(x+c*t-b.x)-b.w/2),
      Math.max(0,Math.abs(y+s*t-b.y)-b.d/2))
    if(!end){
      const left=walls.filter(b=>close(b,-3.76)<2.93)
      if(left.length&&walls.some(b=>close(b,3.76)<2.93&&left.some(l=>
        Math.hypot(Math.max(0,Math.abs(b.x-l.x)-(b.w+l.w)/2),
          Math.max(0,Math.abs(b.y-l.y)-(b.d+l.d)/2))<2.93)))return
    }
    const at=k=>floor(x+c*k,y+s*k)
    const slope=(at(width/2)-at(-width/2))/width
    const z=(at(width/2)+at(-width/2))*.5
    const plain=!end&&Math.abs(Math.round((x-X)*dir/5))%3!==0
    barriers.push({x,y,z,angle,slope,side,end,plain})
    // Split oblique runs into short pieces so the same blocks can be
    // queried by infantry, projectiles and the IFV hull solver.
    const count=Math.abs(s*c)<.02?1:4
    for(let i=0;i<count;i++){
      const u=width*((i+.5)/count-.5),w=width/count
      const h=z+slope*u
      boxes.push({kind:'roadblock',material:'metal',x:x+c*u,y:y+s*u,z:h-.16,
        w:Math.abs(c)*w+Math.abs(s)*.36,d:Math.abs(s)*w+Math.abs(c)*.36,h:1.108,top:h+.948})
    }
  })
  return {barriers,boxes,cars}
}

function bodyPoint({x,y,z,angle:a,slope:k,bank},u,v,h){
  const c=Math.cos(a),s=Math.sin(a),cos=Math.cos(bank),sin=Math.sin(bank)
  const q=v*cos-h*sin
  return [x+u*c-q*s,y+u*s+q*c,z+h*cos+v*sin+u*k]
}

function roadCar(p,car){
  const {angle:a,slope:k,bank,police,side}=car,grade=Math.atan(k)
  const paint=police?0xe9edec:side<0?0x774637:0x68625c
  const glass=police?0x1c394e:0x2a2120,metal=police?0xaeb9c2:0x493633
  const plate=(u,v,h,w,d,b,color,turn=0)=>p.box(...bodyPoint(car,u,v,h),w,d,b,color,-a,bank,grade+turn)
  const tire=(u,v,h,r,d,color)=>p.tube(...bodyPoint(car,u,v,h),r,r,d,color,-a,bank+Math.PI/2)
  // Short wheelbase hatchback with a separate sill, glasshouse and bonnet.
  plate(0,0,.457,4.093,1.67,.404,paint)
  plate(-.594,0,.736,2.927,1.681,.264,paint)
  plate(1.47,0,.748,1.27,1.64,.216,police?paint:0x2f2523)
  plate(-.196,0,1.029,2.279,1.461,.386,glass)
  plate(-.238,0,police?1.424:1.291,1.618,1.511,.103,police?paint:0x39312d,police?0:.079)
  plate(.809,0,1.119,.819,1.449,.083,glass,-.724)
  plate(-1.227,0,1.105,.733,1.462,.082,glass,1.033)
  for(const t of sides){
    plate(2.041*t,0,.421,.139,1.721,.182,boot)
    plate(2.11*t,0,.475,.032,.504,.142,police?white:metal)
    plate(2.055,t*.569,.711,.092,.447,.148,police?(t>0?0xffde99:0xffefcc):boot)
    plate(-2.067,t*.563,.735,.057,.363,.197,police?0xd32618:0x592829)
    plate(.818,.741*t,1.106,.884,.073,.081,paint,-.693)
    plate(-1.251,.749*t,1.107,.721,.085,.177,paint,.99)
    plate(-.236,.751*t,1.113,.084,.068,.561,boot)
    plate(-.243,.854*t,.574,.024,.037,.544,metal)
    plate(.741,.915*t,.931,.207,.259,.129,paint)
    if(police){
      plate(0,.847*t,.683,4.04,.045,.246,navy)
      for(const u of [-.724,.256]){
        plate(u,t*.739,1.171,.854,.041,.318,0x284959)
        plate(u,t*.763,1.273,.835,.021,.082,0x406c80)
        plate(u-.196,t*.864,.862,.185,.054,.042,boot)
      }
    }else{
      // Exposed intake, buckled hood and a blackened wheel arch.
      for(let j=0;j<5;j++)plate(1.188+j*.138,t*.282,.886,.09,.483,.116,metal)
      plate(1.238,t*.271,1.139,.896,.542,.073,paint,.664+.136*t)
      for(let j=0;j<8;j++){
        const u=-1.624+j*.421
        plate(u,t*.851,.727+.058*Math.sin(j),.469,.035,.143,j%2?0x3f302b:0x524037,.13*Math.sin(j))
        tire(u+.07,t*.876,.593+.09*Math.sin(j*4.1),.061,.039,boot)
        if(j>1&&j<6)plate(u,t*.748,1.202,.268,.021,.091,0x483e3e,.7*Math.cos(j*5))
      }
    }
    for(const e of sides){
      const u=e*1.336,r=police?.636:e<0?.531:.574
      tire(u,t*.773,r/2,r,.288,0x20222a)
      tire(u,t*.923,r/2,.411,.044,metal)
      tire(u,t*.953,r/2,.274,.042,boot)
      tire(u,t*.98,r/2,.145,.028,police?white:0x844e33)
    }
  }
  plate(2.071,0,.666,.053,.665,.247,boot)
  if(police){
    for(let i=-2;i<=2;i++)plate(2.103,.119*i,.672,.039,.04,.175,metal)
    plate(-.084,0,1.516,.314,1.314,.081,boot)
    for(const s of sides){
      plate(-.084,.418*s,1.607,.282,.458,.138,s<0?0x004cff:0x1479eb)
      plate(-.084,.421*s,1.639,.292,.416,.039,0x98e6ff)
      plate(-.084,.107*s,1.601,.231,.186,.097,white)
    }
  }else{
    plate(-1.193,0,.9,.879,1.542,.126,0x372c26,-.127)
    plate(.134,0,1.327,.786,1.483,.057,0x51403a,.149)
  }
}

export function barricades(p,{barriers,cars}){
  for(const car of cars){
    p.boxGroup=1+Math.floor((car.x-X+165)/42)+9*Math.floor((car.y+100)/50)
    roadCar(p,car)
  }
  for(const {x,y,z,angle:a,slope:k,side,plain} of barriers){
    const c=Math.cos(a),s=Math.sin(a),pitch=Math.atan(k),length=width*Math.hypot(1,k)
    p.boxGroup=1+Math.floor((x-X+165)/42)+9*Math.floor((y+100)/50)
    if(Math.abs(Math.abs(x-X)-117.5)<1.22){
      // Inbound traffic sees a no-entry disc on the protected HQ line.
      const sign=Math.sign(x-X)
      p.tube(x,y,z+1.635,.081,.081,1.46,boot)
      p.tube(x,y,z+2.22,1.09,1.09,.088,white,0,0,Math.PI/2)
      p.tube(x-.053*sign,y,z+2.22,1.005,1.005,.044,0xd32b23,0,0,Math.PI/2)
      p.box(x-.083*sign,y,z+2.22,.031,.721,.187,white)
    }
    if(plain){
      p.box(x,y,z+.191,length,.56,.413,0xb7aba0,-a,0,pitch)
      p.box(x,y,z+.604,length,.354,.681,0xe7dbbf,-a,0,pitch)
      for(const sign of sides){
        const t=.741*sign
        p.box(x+t*c,y+t*s,z+.613+t*k,.479,.379,.684,0xc54c2a,-a,0,pitch)
      }
      continue
    }
    p.box(x,y,z+.641,length,.358,.614,white,-a,0,pitch)
    p.box(x,y,z+.329,length+.015,.382,.104,navy,-a,0,pitch)
    for(const sign of sides){
      const u=sign*.933,b=x+u*c,d=y+u*s,h=z+u*k
      p.box(b,d,h+.447,.143,.448,.913,navy,-a)
      p.box(b,d,h+.055,.362,.754,.213,boot,-a)
      p.detail=50
      p.box(b,d,h+.202,.114,.471,.09,white,-a)
      if(side===sign){
        p.box(b,d,h+.977,.208,.211,.091,boot,-a)
        p.box(b,d,h+1.09,.142,.151,.149,0xff971c,-a)
        p.box(b,d,h+1.119,.155,.16,.049,0xffed85,-a)
      }
      p.detail=0
    }
  }
  p.boxGroup=0
}

export function policeSigns(T,group,{barriers,cars},{day,sea}){
  if(typeof document==='undefined')return
  const sheet=document.createElement('canvas')
  sheet.width=512;sheet.height=128
  const c=sheet.getContext('2d')
  c.fillStyle='#f8f6e7';c.fillRect(0,0,512,128)
  c.fillStyle='#13438f'
  for(let i=0;i<32;i++){
    c.fillRect(i*16,i%2*16,16,16)
    c.fillRect(i*16,96+i%2*16,16,16)
  }
  c.fillRect(0,34,512,60)
  c.fillStyle='#fffceb';c.font='bold 51px Arial';c.textAlign='center';c.fillText('P O L I C E',256,83)
  for(const s of sides)for(let j=0;j<3;j++){
    const x=256+s*(157+j*34)
    c.strokeStyle='#ffd448';c.lineWidth=12
    c.beginPath();c.moveTo(x,43);c.lineTo(x+15*s,64);c.lineTo(x,85);c.stroke()
  }
  const pos=[],uv=[]
  for(const car of cars)if(car.police)for(const t of sides){
    for(const [i,j] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
      const u=.223+(.5-i)*.838*t
      const [x,y,z]=bodyPoint(car,u,.878*t,.683+(j-.5)*.221)
      pos.push(x-X,z,-y)
      uv.push(.21+.58*i,.218+.564*j)
    }
  }
  for(const {x,y,z,angle:a,slope:k,plain} of barriers)if(!plain)for(const t of sides){
    const c=Math.cos(a),s=Math.sin(a)
    for(const [i,j] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
      const u=(.5-i)*width*t,h=(j-.5)*.572
      const q=u-h*k/(1+k*k)
      pos.push(x-X+c*q-.23*s*t,z+.647+u*k+h/(1+k*k),-y-s*q-.23*c*t)
      uv.push(i,j)
    }
  }
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({map})
  if(day)mat.onBeforeCompile=shader=>day.receive(shader,sea)
  const mesh=new T.Mesh(g,mat)
  mesh.position.x=X;group.add(mesh)
  return ()=>{g.dispose();mat.dispose();map.dispose()}
}
