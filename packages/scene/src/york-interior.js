const maple=0xd58d51, birch=0xf2c18a, stone=0xe9d9c7;
const red=0xba2634, dark=0x343538, brass=0xb98752;
const lamp='!#ffe5ae';
const {PI,sin,cos}=Math;

export function yorkInterior(s,g,obstacle){
  const {T,box,cyl,rock,rod,part}=s;
  const b=(...args)=>box(...args,g);
  const c=(...args)=>cyl(...args,g);
  const r=(...args)=>rock(...args,g);
  const rail=(...args)=>rod(...args,g);
  function plaque(x,y,z,w,h,background,draw){
    const canvas=document.createElement('canvas');
    canvas.width=512;
    canvas.height=Math.round(512*h/w);
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=background;
    ctx.fillRect(0,0,canvas.width,canvas.height);
    draw(ctx,canvas.height);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    mesh.position.set(x,y,z);
    g.add(mesh);
    return mesh;
  }
  function text(ctx,content,x,y,size,color){
    ctx.font=`bold ${size}px sans-serif`;
    ctx.fillStyle=color;
    ctx.fillText(content,x,y);
  }
  function mark(ctx,h,label){
    text(ctx,label,23,.72*h,.62*h,'#332a28');
    ctx.fillStyle='#ce1729';
    ctx.fillRect(387,.12*h,.76*h,.76*h);
    text(ctx,'U',.15*h+387,.73*h,.63*h,'#ffffff');
  }
  function plant(x,y,z,size){
    c(stone,x,y+.17*size,z,.26*size,.34*size,.26*size);
    c(0x564634,x,y+.343*size,z,.225*size,.019*size,.225*size);
    for(let i=0;i<7;i++){
      const a=2.4*i, spread=size*(.125+.02*(i%3));
      const tip=[x+cos(a)*spread,y+size*(.65+.075*(i%3)),z+sin(a)*spread];
      rail(0x795332,[x,y+.29*size,z],tip,.018*size);
      r([0x648732,0x96ac36,0xaeba42][i%3],...tip,.18*size,.14*size,.19*size).rotation.y=a;
    }
    obstacle(x,z,.55*size,.55*size,y);
  }
  function laptop(x,y,z){
    b(dark,x,y+.014,z,.22,.027,.16);
    b(0x262f3c,x,y+.092,z-.071,.22,.15,.021).rotation.x=-.15;
    b('!#b2cfe0',x,y+.094,z-.058,.191,.118,.005).rotation.x=-.15;
  }
  function book(x,y,z,color){
    b(color,x,y+.021,z,.18,.04,.22).rotation.y=.13;
    b(0xf1e0ca,x,y+.021,z+.006,.166,.022,.216).rotation.y=.13;
  }

  // Inlaid terrazzo medallion and low furniture leave a clear route between doors.
  for(const radius of [1.25,1.67]){
    const ring=part('ring',0xbb9479,0,.018,.12,radius,radius,.004,g);
    ring.rotation.x=-PI/2;
  }
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const a=.71+i*.18,x=side*2.61*sin(a),z=2.61*cos(a);
      const yaw=a*side;
      b(0x722232,x,.13,z,.52,.26,.48).rotation.y=yaw;
      b(i%2?red:0xd03643,x,.27,z,.522,.125,.51).rotation.y=yaw;
      b(red,x+.21*sin(yaw),.43,z+.21*cos(yaw),.521,.24,.115).rotation.y=yaw;
      obstacle(x,z,.48,.48,0);
    }
    plant(2.26*side,-.005,-1.45,.95);
  }
  const deskX=-1.65,deskZ=-2.08;
  for(let i=-2;i<=2;i++){
    const x=deskX+i*.262,z=deskZ-.034*i*i;
    b(stone,x,.32,z,.265,.62,.35).rotation.y=i*.085;
    b(birch,x,.64,z,.28,.067,.43).rotation.y=i*.085;
    b(lamp,x,.074,z+.172,.247,.023,.013).rotation.y=i*.085;
  }
  plaque(deskX,.372,deskZ+.19,.62,.125,'#e9d9c7',(ctx,h)=>mark(ctx,h,'YORK'));
  laptop(deskX-.29,.683,deskZ);
  book(deskX+.29,.683,deskZ,red);
  obstacle(deskX,deskZ,1.36,.51,0);

  // A suspended brass halo lights the open atrium without filling the gallery sightlines.
  for(const y of [2.65,5.3]){
    const strip=part('ring',lamp,0,y-.15,0,2.33,2.33,.045,g);
    strip.rotation.x=-PI/2;
    for(const x of [-2.01,2.01])plant(x,y,-2.32,.78);
  }
  for(const radius of [.87,1.1]){
    const ring=part('ring',lamp,0,6.63,0,radius,radius,.24,g);
    ring.rotation.x=-PI/2;
  }
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    rail(brass,[sin(a)*1.1,6.65,cos(a)*1.1],[sin(a)*.47,8.12,cos(a)*.47],.015);
  }

  // Whiteboards are shared across rooms as original artwork drawn on a canvas.
  const board=plaque(0,0,0,2.58,.92,'#fcf5e7',ctx=>{
    const points=[[146,40],[88,83],[204,83],[59,133],[117,133],[175,133],[233,133]];
    const values=[8,3,12,1,6,10,14];
    points.forEach(([x,y],i)=>{
      if(i){
        const [px,py]=points[Math.floor((i-1)/2)];
        const steps=28;
        for(let j=0;j<=steps;j++){
          ctx.fillStyle='#41628d';
          ctx.fillRect(px+(x-px)*j/steps,py+(y-py)*j/steps,2,2);
        }
      }
    });
    points.forEach(([x,y],i)=>{
      ctx.fillStyle='#fcf5e7';
      ctx.fillRect(x-15,y-13,30,24);
      text(ctx,String(values[i]),x-(values[i]>9?12:6),y+6,20,'#315787');
    });
    text(ctx,'Binary search trees',278,63,20,'#315787');
    text(ctx,'Search: O(log n)',278,97,18,'#315787');
    text(ctx,'In-order traversal',278,130,18,'#315787');
  });
  g.remove(board);
  for(const side of [-1,1])for(const y of [0,2.65,5.3]){
    const x=side*8.55;
    b(maple,x,y+1.23,-3.39,4.47,2.43,.095);
    for(let i=1;i<=9;i++)b(0xbd7544,x,y+i*.25,-3.339,4.44,.012,.01);
    b(brass,x,y+1.51,-3.307,2.66,.995,.065);
    const whiteboard=board.clone();
    whiteboard.position.set(x,y+1.51,-3.269);
    g.add(whiteboard);
    b(0xa88969,x,y+1.022,-3.225,2.55,.045,.14);
    const lectern=x+side*1.52;
    b(maple,lectern,y+.41,-2.66,.52,.82,.43);
    b(birch,lectern,y+.835,-2.66,.59,.07,.51);
    laptop(lectern,y+.88,-2.66);
    obstacle(lectern,-2.66,.62,.54,y);
    plant(x+side*1.81,y,2.81,.78);
    for(const z of [-1.42,-.16,1.11])for(const offset of [-1.22,1.22]){
      const dx=x+offset;
      b(birch,dx,y+.59,z,1.46,.075,.48);
      for(const leg of [-.63,.63])for(const dz of [-.179,.179]){
        b(dark,dx+leg,y+.29,z+dz,.041,.58,.041);
      }
      for(const seat of [-.37,.37]){
        const sx=dx+seat;
        b(red,sx,y+.345,z+.39,.37,.085,.32);
        b(red,sx,y+.526,z+.537,.365,.315,.07).rotation.x=.087;
        for(const leg of [-.13,.13])for(const dz of [.28,.5]){
          b(dark,sx+leg,y+.155,z+dz,.032,.31,.032);
        }
      }
      laptop(dx-.31,y+.633,z);
      book(dx+.33,y+.633,z,offset>0?red:0x507986);
      obstacle(dx,z+.147,1.46,.858,y);
    }
    for(const dz of [-2,0,2])for(const dx of [-1.1,1.1]){
      b(stone,x+dx,y+2.469,dz,.67,.07,1.06);
      b(lamp,x+dx,y+2.427,dz,.59,.019,.98);
    }
  }
}
