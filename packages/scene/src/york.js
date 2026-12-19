import {yorkInterior} from './york-interior.js';

const originX=-16,originZ=-18;
// The plaza slab and the continuous indoor tile field share this boundary.
const floorWidth=22,floorDepth=7;
export function yorkFootprint(T,islandX,islandZ){
  const x=originX-islandX,z=islandZ-originZ;
  const path=new T.Path();
  path.moveTo(x-floorWidth/2,z-floorDepth/2);
  path.lineTo(x+floorWidth/2,z-floorDepth/2);
  path.lineTo(x+floorWidth/2,z+floorDepth/2);
  path.lineTo(x-floorWidth/2,z+floorDepth/2);
  path.closePath();
  return path;
}

const radius=3.5, galleryRadius=2.18, storey=2.65;
const stairEnd=2.34, steps=15, roof=3*storey;
const {PI,abs,hypot,sin,cos}=Math;

const flights=[
  {x:4.05,y:0,direction:-1},
  {x:5.4,y:storey,direction:1},
  {x:4.05,y:2*storey,direction:-1},
];
const toWorld=([x,y,z,yaw=0])=>[x+originX,y,z+originZ,yaw];

export const yorkLandings={
  'Vari Hall lobby':toWorld([0,0,2.25]),
  'York third-floor gallery':toWorld([0,2*storey,2.82]),
  'York west classroom':toWorld([-8.55,storey,2.67]),
  'York east classroom':toWorld([8.55,2*storey,2.67]),
  'York west rooftop':toWorld([-7.35,roof,-2.83,PI/2]),
  'York east rooftop':toWorld([7.35,roof,-2.83,-PI/2]),
  'York rear garden':toWorld([0,0,-5.9,PI]),
};

export function yorkCampus(s){
  const {T,group,box,rod,cyl,sign,rock,animate,water}=s;
  const g=group(originX,0,originZ);
  g.name='York University campus';
  const stone=0xc47756, cap=0xffe1b9, grout=0xad6047, bronze=0x293c46;
  const oak=0xc98646, terrazzo=0xe8ba99, copper=0x478d86;
  const glaze=[],handrails=[],obstacles=[];
  const finishTile=document.createElement('canvas');
  finishTile.width=finishTile.height=128;
  const ctx=finishTile.getContext('2d');
  ctx.fillStyle='#e9d7c2';
  ctx.fillRect(0,0,128,128);
  let seed=41;
  for(let fleck=0;fleck<420;fleck++){
    const x=(seed=seed*16807%2147483647)%128;
    const z=(seed=seed*16807%2147483647)%128;
    ctx.fillStyle=['#d8bfa9','#f8ebd9','#c7ad99','#e4cab5'][fleck%4];
    ctx.fillRect(x,z,1+fleck%2,1+fleck%3);
  }
  ctx.fillStyle='#cbb8a6';
  ctx.fillRect(0,0,1,128);
  ctx.fillRect(0,0,128,1);
  const tileMap=new T.CanvasTexture(finishTile);
  tileMap.colorSpace=T.SRGBColorSpace;
  tileMap.wrapS=tileMap.wrapT=T.RepeatWrapping;
  const polished=new T.MeshStandardMaterial({map:tileMap,roughness:.52});
  const classTiles=new T.InstancedMesh(new T.PlaneGeometry(4.64,6.62),polished,4);
  const uv=classTiles.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6,uv.getY(i)*9);
  g.add(classTiles);
  const B=(c,x,y,z,w,h,d)=>box(c,x,y,z,w,h,d,g);
  const cylinder=(c,x,y,z,w,h)=>cyl(c,x,y,z,w,h,w,g);
  const bar=(c,a,b,r)=>rod(c,a,b,r,g);
  function rib(color,a,b,width){
    const start=new T.Vector3(...a),end=new T.Vector3(...b);
    const axis=end.sub(start);
    const beam=B(color,...start.addScaledVector(axis,.5),width,axis.length(),width);
    beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
  }
  const floor=(x,y,z,w,d,c=terrazzo)=>B(c,x,y-.091,z,w,.182,d);
  const obstacle=(x,z,w,d,y)=>obstacles.push({x,z,w,d,y});
  function pane(x,y,z,w,h,angle=0,rail=false){
    (rail?handrails:glaze).push([x,y,z,w,h,angle]);
  }
  function glazing(rows,color,opacity,lit=false){
    const material=new T.MeshStandardMaterial({color,side:T.DoubleSide,transparent:true,opacity,
      depthWrite:false,roughness:.27,metalness:.12});
    material.forceSinglePass=true;
    if(lit){
      material.emissive.setHex(0xff9d48);
      animate.push(()=>{material.emissiveIntensity=.045+1.04*(1-water.sunlight.value)});
    }
    const mesh=new T.InstancedMesh(new T.PlaneGeometry(),material,rows.length);
    const transform=new T.Object3D();
    rows.forEach(([x,y,z,w,h,a],i)=>{
      transform.position.set(x,y,z);
      transform.rotation.y=a;
      transform.scale.set(w,h,1);
      transform.updateMatrix();
      mesh.setMatrixAt(i,transform.matrix);
    });
    g.add(mesh);
    return material;
  }
  function rail(a,b,base,curved=false){
    const dx=b[0]-a[0], dz=b[1]-a[1], width=hypot(dx,dz);
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,angle=Math.atan2(-dz,dx);
    if(!curved)B(oak,x,base+.86,z,width+.025,.065,.065).rotation.y=angle;
    B(bronze,a[0],base+.41,a[1],.035,.84,.035);
    pane(x,base+.43,z,width-.028,.74,angle,true);
  }
  function annulus(y,inner,outer,depth,color){
    const shape=new T.Shape();
    if(color===terrazzo){
      // Cut the atrium out of one slab spanning all four landings.
      // The recesses on the sides leave both stair flights open.
      const edge=3.35,wing=6.1;
      shape.moveTo(-wing,-radius);
      for(const [x,z] of [[wing,-radius],[wing,-stairEnd],[edge,-stairEnd],
        [edge,stairEnd],[wing,stairEnd],[wing,radius],[-wing,radius],
        [-wing,stairEnd],[-edge,stairEnd],[-edge,-stairEnd],[-wing,-stairEnd]])shape.lineTo(x,z);
      shape.closePath();
    }else shape.absarc(0,0,outer,0,2*PI,false);
    if(inner){
      const hole=new T.Path();
      hole.absarc(0,0,inner,0,2*PI,true);
      shape.holes.push(hole);
    }
    const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:32}),
      color===terrazzo?polished:new T.MeshStandardMaterial({color,roughness:.6}));
    if(color===terrazzo)mesh.name='Vari Hall gallery slab';
    mesh.rotation.x=-PI/2;
    mesh.position.y=y-depth;
    mesh.receiveShadow=mesh.castShadow=true;
    g.add(mesh);
  }

  const segments=48, chord=2*radius*sin(PI/segments);
  const angle=i=>(i+.5)*PI*2/segments;
  const ringPoint=(a,r=radius)=>[r*sin(a),r*cos(a)];
  for(let level=0;level<3;level++){
    const y=level*storey;
    for(let i=0;i<segments;i++){
      const a=angle(i),[x,z]=ringPoint(a);
      if(abs(x)>3.25)continue;
      const end=abs(x)<.8;
      const behind=z<0;
      const passage=abs(z)>2.16&&abs(z)<3.29&&abs(x)>1.33;
      const window=(!behind&&abs(x)<1.33)||(level>0&&i%6===2&&!passage);
      const panel=(c,py,w,h,d=.16)=>B(c,x,py,z,w,h,d).rotation.y=a;
      panel(cap,y+2.51,chord+.018,.2);
      if(passage || (level===0&&end)){
        panel(bronze,y+2.36,chord+.02,.11,.18);
        continue;
      }
      if(window){
        const [mx,mz]=ringPoint(a-PI/segments);
        B(bronze,mx,y+1.31,mz,.055,2.39,.065).rotation.y=a;
        panel(grout,y+.15,chord+.02,.3);
        pane(x,y+1.38,z,chord+.01,2.15,a);
      }else{
        for(let course=0;course<5;course++){
          panel([stone,0xd28b64,0xb9694d,0xd7835e,stone][(course+(i%5===0?1:0))%5],
            y+.241+course*.482,chord+.023,.482);
        }
      }
    }
  }
  for(const facing of [-1,1]){
    const z=facing*3.5;
    for(const x of [-.86,.86])B(bronze,x,1.17,facing*3.455,.14,2.34,.21);
    B(bronze,0,2.14,z,1.75,.07,.12);
    B(cap,0,2.43,z,1.87,.14,.24);
    pane(0,2.28,z,1.59,.22);
    for(const x of [-.86,.86]){
      pane(x,1.05,z-.24*facing,.45,2.05,PI/2);
      B(bronze,x,1.04,z-.47*facing,.055,2.08,.055);
      B(oak,x,1.04,z-.39*facing,.084,.31,.035);
    }
  }
  // A cantilevered bronze porch keeps both entrances free of columns.
  for(const face of [-1,1]){
    const depth=face>0?1.14:.87,mid=face*(3.25+depth/2);
    B(bronze,0,2.548,mid,3.14,.146,depth);
    B(oak,0,2.457,mid,2.94,.05,depth-.08);
    for(const x of [-1.24,1.24]){
      B('!#ffe4a9',x,2.421,mid,.066,.028,depth-.2);
      B(bronze,x,1.2,face*3.34,.105,2.4,.13);
      B('!#ffd694',x,1.64,face*3.414,.055,.55,.035);
    }
    const edge=face*(3.25+depth);
    B(0x992437,0,2.65,edge,3.18,.38,.09);
    B(cap,0,2.865,edge,3.22,.055,.14);
    const title=face>0?'YORK UNIVERSITY':'VARI HALL';
    const fascia=sign(title,0,2.65,edge+face*.05,face>0?1.55:1.98,g);
    if(face<0)fascia.rotation.y=PI;
    const ink=fascia.material.map.image.getContext('2d');
    ink.fillStyle='#992437';ink.fillRect(0,0,512,96);
    ink.fillStyle='#fff8e8';ink.font='bold 58px sans-serif';
    ink.fillText(title,256,69,466);
  }
  // York U's white stroke runs off the top and right edges of the red square.
  const crest=sign('U',0,5.28,3.68,1.26,g);
  B(cap,0,5.28,3.601,1.36,1.36,.12);
  const logo=crest.material.map.image;
  logo.width=logo.height=256;
  const mark=logo.getContext('2d');
  mark.fillStyle='#e31837';
  mark.fillRect(0,0,256,256);
  mark.beginPath();
  mark.moveTo(123,0);
  mark.lineTo(123,132);
  mark.bezierCurveTo(123,236,236,236,236,132);
  mark.lineTo(236,0);
  mark.lineWidth=52;
  mark.strokeStyle='#ffffff';
  mark.stroke();
  crest.material.map.needsUpdate=true;

  const tiles=new T.PlaneGeometry(floorWidth,floorDepth);
  const coords=tiles.attributes.uv;
  for(let i=0;i<coords.count;i++)coords.setXY(i,coords.getX(i)*28,coords.getY(i)*10);
  const lobby=new T.Mesh(tiles,polished);
  lobby.name='Vari Hall ground floor';
  lobby.rotation.x=-PI/2;
  lobby.receiveShadow=true;
  g.add(lobby);
  for(const y of [storey,2*storey]){
    annulus(y,galleryRadius,radius,.2,terrazzo);
    annulus(y+.895,galleryRadius-.046,galleryRadius+.046,.072,oak);
    const rim=new T.Mesh(new T.CylinderGeometry(galleryRadius-.014,galleryRadius-.014,.032,64,1,true),
      new T.MeshBasicMaterial({color:0xffc876,side:T.BackSide}));
    rim.position.y=y-.13;
    g.add(rim);
    for(let i=0;i<32;i++){
      const a=i*2*PI/32,b=(i+1)*2*PI/32;
      const start=ringPoint(a,galleryRadius),end=ringPoint(b,galleryRadius);
      rail(start,end,y,true);
    }
  }

  // A standing-seam dome over a continuous clerestory and timber ribs.
  annulus(7.92,3.22,3.65,.22,cap);
  annulus(8.82,3.27,3.72,.16,cap);
  for(let i=0;i<segments;i++){
    const a=angle(i),[x,z]=ringPoint(a);
    pane(x,8.34,z,chord+.008,.78,a);
    const [px,pz]=ringPoint(i*2*PI/segments);
    B(bronze,px,8.37,pz,.052,.76,.065).rotation.y=a;
  }
  const profile=[[3.7,8.82],[3.46,9.16],[3.04,9.55],[2.47,9.91],[1.82,10.21],[1.1,10.43],[.41,10.53]];
  for(const [color,side,offset] of [[copper,T.FrontSide,0],[oak,T.BackSide,-.065]]){
    const dome=new T.Mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y+offset)),48),
      new T.MeshStandardMaterial({color,side,roughness:.71,flatShading:true}));
    dome.castShadow=dome.receiveShadow=true;
    g.add(dome);
  }
  for(let i=0;i<24;i++){
    const a=i*2*PI/24;
    for(let j=1;j<profile.length;j++){
      const [r,y]=profile[j-1],[r2,y2]=profile[j];
      rib(0x41756d,[r*sin(a),y+.015,r*cos(a)],[r2*sin(a),y2+.015,r2*cos(a)],.032);
      rib(oak,[r*sin(a),y-.12,r*cos(a)],[r2*sin(a),y2-.12,r2*cos(a)],.067);
    }
  }
  cylinder(cap,0,10.56,0,.48,.13);
  cylinder(bronze,0,10.68,0,.35,.19);
  cylinder(cap,0,10.81,0,.45,.1);

  // The sloping skylights meet the roof along one continuous diagonal.
  const skylights=[];
  for(const side of [-1,1]){
    const X=x=>x*side;
    // Flat timber-lined bays replace the arc where it crossed the stairs.
    B(bronze,X(3.277),roof/2,0,.145,roof,2.87);
    for(let level=0;level<3;level++){
      const base=level*storey;
      for(let i=-7;i<=7;i++)B(i%2?0x975334:0xa7623f,X(3.19),base+1.22,i*.18,.048,2.44,.163);
      B(oak,X(3.19),base+2.34,0,.075,.16,2.69);
      B('!#ffe0a4',X(3.17),base+2.242,0,.07,.036,2.39);
    }
    // Enclose the crescent between each round wall and the stair stringer.
    for(const end of [-1,1]){
      B(stone,X(1.36),roof/2,end*3.355,.14,roof,.39);
      B(bronze,X(3.34),roof/2,end*1.57,.09,roof,1.55);
      B(terrazzo,X(2.58),roof-.12,end*2.53,1.56,.195,1.98);
      B(cap,X(1.6),roof-.06,end*3.335,.49,.152,.49);
      B(copper,X(2.59),roof+.035,end*2.54,1.62,.106,2.08);
      // Deep jambs and a shaded cornice give the two classroom wings a
      // distinct silhouette without extending the ground footprint.
      for(const x of [6.12,11.01]){
        B(grout,X(x),3.94,end*3.64,.34,7.88,.21);
        B(cap,X(x),4.02,end*3.762,.11,7.63,.058);
      }
      B(bronze,X(8.55),7.81,end*3.71,5.35,.14,.34);
      B(cap,X(8.55),7.94,end*3.72,5.43,.13,.43);
      B(copper,X(4.15),7.88,end*3.56,3.92,.13,.26);
    }
    B(bronze,X(11.21),7.81,0,.31,.14,7.45);
    B(cap,X(11.22),7.94,0,.37,.13,7.51);
    for(let level=0;level<3;level++){
      const y=level*storey;
      if(level>0){
        floor(X(8.55),y,0,4.9,7);
        const tileMatrix=new T.Matrix4().makeRotationX(-PI/2);
        tileMatrix.setPosition(X(8.55),y+.003,0);
        classTiles.setMatrixAt((side===-1?0:2)+level-1,tileMatrix);
      }
      for(const end of [-1,1]){
        const z=end*3.5;
        B(cap,X(8.55),y+.25,z,4.99,.5,.28);
        B(stone,X(8.55),y+2.405,z,5.04,.514,.3);
        B(bronze,X(8.55),y+2.163,end*3.67,4.81,.1,.186);
        B(cap,X(8.55),y+.465,end*3.654,4.79,.104,.227);
        B(bronze,X(4.17),y+2.53,end*3.55,3.79,.17,.162);
        for(let i=0;i<=5;i++){
          const x=X(6.17+i*.96);
          B(cap,x,y+1.37,z,.212,1.75,.38);
          if(i===5)continue;
          const cx=X(6.65+i*.96);
          B(bronze,x,y+1.32,end*3.702,.07,1.67,.043);
          B(bronze,cx,y+1.93,z,.76,.048,.095);
          pane(cx,y+1.36,z,.758,1.72);
        }
        B(bronze,X(2.19),y+1.3,z,.078,2.6,.19);
        pane(X(2.34),y+1.26,z,.29,2.54);
        B(0xd29b74,X(1.77),y+1.3,z,.806,2.62,.16);
        B(bronze,X(4.29),y+.08,z,3.62,.14,.12);
        B(bronze,X(4.29),y+2.55,z,3.62,.09,.12);
        for(let i=0;i<=6;i++){
          const x=2.48+i*.605;
          B(bronze,X(x),y+1.32,z,.055,2.57,.12);
          if(i<6)pane(X(x+.3025),y+1.31,z,.558,2.41);
        }
      }
      B(bronze,X(11.179),y+2.158,0,.185,.1,7.21);
      B(cap,X(11),y+.245,0,.28,.49,7.16);
      B(stone,X(11),y+2.42,0,.3,.48,7.16);
      for(let i=0;i<=7;i++){
        const z=-3.5+i;
        B(i%2?stone:cap,X(11),y+1.38,z,.29,1.78,.23);
        if(i===7)continue;
        pane(X(11),y+1.36,z+.5,.79,1.77,PI/2);
        B(cap,X(11),y+.48,z+.5,.39,.08,.84);
      }
      B(stone,X(6.1),y+1.31,0,.2,2.63,4.63);
      for(const z of [-3.45,-2.32,2.32,3.45])B(oak,X(6.1),y+1.15,z,.21,2.3,.09);
      for(const z of [-2.88,2.88])B(oak,X(6.1),y+2.32,z,.23,.18,1.22);
      sign('CLASSROOM '+(level+1),X(5.976),y+2.29,2.88,.83,g).rotation.y=-side*PI/2;
    }
    // Every slab above grade stops at the stair openings. The cap over the
    // stairs shelters the roof exit but has no walk surface.

    floor(X(8.55),roof,0,5.03,7.12,0xb8a394);
    for(const end of [-1,1]){
      floor(X(4.69),roof,end*2.92,2.69,1.16);
      const z=end*3.5;
      B(cap,X(8.55),roof+.12,z,5.1,.24,.18);
      for(let i=0;i<5;i++)rail([X(6.1+i*.98),z],[X(7.08+i*.98),z],roof-.22);
    }
    for(let z=-3.5;z<3.5;z++)rail([X(10.98),z],[X(10.98),z+1],roof-.12);
    rail([X(6.12),-2.28],[X(6.12),2.28],roof-.12);
    rail([X(6.12),2.28],[X(6.12),3.5],roof-.12);
    B(cap,X(8.55),roof-.14,3.59,5.18,.25,.16);
    B(cap,X(8.55),roof-.14,-3.59,5.18,.25,.16);
    for(let j=0;j<5;j++)for(let k=0;k<7;k++){
      B((j+k)%3===0?0xceb6a4:0xdac0ab,X(6.57+j*.985),roof+.006,k-3,.97,.015,.984);
    }
    // The upper flight has a narrow standing-seam canopy and opens into
    // a glazed pavilion. The adjoining lower canopy is scenery only.
    B(copper,X(5.43),7.83,.95,1.37,.18,5.23);
    B(copper,X(4.75),9.94,-2.61,2.74,.17,1.91);
    for(let seam=0;seam<=6;seam++)B(0x47766f,X(3.42+seam*.437),10.039,-2.61,.027,.034,1.86);
    const slope=Math.atan2(1.99,5.26);
    B(copper,X(4.1),8.86,.91,1.49,.14,Math.hypot(1.99,5.26)).rotation.x=slope;
    for(const x of [3.39,4.82]){
      skylights.push(X(x),7.85,-1.72,X(x),9.85,-1.72,X(x),7.85,3.54);
      bar(bronze,[X(x),7.86,3.54],[X(x),9.85,-1.72],.044);
      for(let i=0;i<6;i++){
        const z=-1.72+i*5.26/6;
        B(bronze,X(x),7.86+(6-i)*1.99/12,z,.048,(6-i)*1.99/6,.051);
      }
    }
    sign('ROOF TERRACE',X(6.056),9.65,-2.88,.84,g).rotation.y=-side*PI/2;
    pane(X(4.73),8.89,-3.49,2.68,1.9);
    B(bronze,X(4.73),9.82,-3.49,2.75,.11,.16);
    pane(X(3.39),8.9,-2.57,1.83,1.9,PI/2);
    pane(X(5.43),8.9,-1.68,1.34,1.94);
    pane(X(6.12),8.9,-2,.65,1.94,PI/2);
    B(bronze,X(6.12),8.92,-1.68,.075,1.99,.081);
    for(const z of [-3.45,-2.32,2.32,3.45])B(bronze,X(6.12),8.94,z,.085,2.01,.085);

    for(const {x,y,direction} of flights){
      for(let i=0;i<steps;i++){
        const z=direction*(-stairEnd+2*stairEnd*(i+.5)/steps), top=y+storey*(i+1)/steps;
        B(terrazzo,X(x),top-.17,z,1.3,.34,2*stairEnd/steps+.015);
        B(cap,X(x),top-.019,z-direction*.14,1.3,.037,.046);
      }
      for(const lip of [-.655,.655]){
        const u=X(x+lip);
        bar(oak,[u,y+.76,-direction*stairEnd],[u,y+storey+.76,direction*stairEnd],.035);
        for(let i=0;i<=5;i++)B(bronze,u,y+.35+.2*i*storey,direction*stairEnd*(.4*i-1),.037,.72,.037);
      }
    }

    for(const z of [-1.45,1.15]){
      const x=X(10.35);
      cylinder(cap,x,roof+.19,z,.34,.38);
      for(let i=0;i<6;i++){
        const a=i*2.4;
        rock(i%2?0xc78b34:0x879b49,x+.23*cos(a),roof+.43+.045*i,z+.23*sin(a),.23,.27,.17,g);
      }
      obstacle(x,z,.68,.68,roof);
    }
    for(const z of [-.75,1.45]){
      const x=X(8.92);
      B(oak,x,roof+.32,z,1.35,.12,.46);
      for(const a of [-.54,.54])B(bronze,x+a,roof+.15,z,.07,.3,.43);
      for(let row=0;row<3;row++)B(oak,x,roof+.46+row*.085,z+.23,1.35,.061,.064);
      obstacle(x,z,1.35,.57,roof);
    }
  }

  const skylightGeometry=new T.BufferGeometry();
  skylightGeometry.setAttribute('position',new T.Float32BufferAttribute(skylights,3));
  skylightGeometry.computeVertexNormals();
  const updateView=yorkInterior(s,g,obstacle);
  const windows=glazing(glaze,0x478ca0,.41,true);
  g.add(new T.Mesh(skylightGeometry,windows));
  glazing(handrails,0xa1c9b8,.16);

  function surface(worldX,worldZ,y){
    const x=worldX-originX,z=worldZ-originZ;
    const u=abs(x),v=abs(z),r=hypot(x,z);
    if(u>11.23||v>3.73)return undefined;
    const link=u>=2.12&&u<6.16;
    const door=v>2.48&&v<(u<1.96?3.09:3.3);
    const rotundaDoor=u<.71&&y<.28;
    if(u>=1.24&&u<1.96&&v>=3.11&&v<3.66)return null;
    if(v>=3.37&&v<=3.66&&!rotundaDoor)return null;
    if(u>=10.83&&u<=11.22)return null;
    if(r>3.36&&r<3.67&&u<3.47&&!door&&!rotundaDoor)return null;
    if(!link&&u<6.02&&r>3.67)return y>.28?null:undefined;
    if(abs(u-6.1)<.14&&(!door||y>roof-.3&&z>0))return null;

    const candidates=[];
    const inRotunda=r<radius&&u<3.54;
    const inWing=u>=6.01&&u<10.83&&v<3.38;
    const landing=u>=1.34&&u<6.16&&v>=stairEnd&&v<3.38&&(u>=3.34||r<3.67||door);
    if(inRotunda||inWing||landing){
      for(let i=0;i<=3;i++){
        if(i===3&&!inWing&&!(landing&&z<0&&u>3.43))continue;
        if(inRotunda&&!landing&&i>0&&r<galleryRadius+.13)continue;
        candidates.push(i*storey);
      }
    }
    if(v<1.45&&u>3.02&&u<3.47)return null;
    if(link&&v<stairEnd){
      if(u>4.64&&u<4.79)return null;
      for(const f of flights){
        if(abs(u-f.x)>.57)continue;
        // Match the physical tread top. A walker can reach only an adjacent tread.
        const tread=Math.floor((z*f.direction+stairEnd)*steps/(2*stairEnd))+1;
        candidates.push(f.y+tread*storey/steps);
      }
      if(u>=4.79)candidates.push(0);
    }
    if(rotundaDoor&&v>=3.35)return 0;
    return candidates.filter(h=>abs(h-y)<=.22&&!obstacles.some(o=>
      abs(o.y-h)<.12&&abs(o.x-x)<o.w/2+.11&&abs(o.z-z)<o.d/2+.11))
      .sort((a,b)=>abs(a-y)-abs(b-y))[0]??null;
  }
  function indoors(x,z){
    const localX=abs(x-originX),localZ=abs(z-originZ);
    return localZ<3.52&&(localX>=2.05&&localX<11.15||hypot(localX,localZ)<3.53);
  }
  return {surface,indoors,roof,updateView,label(x,y,z){
    if(!indoors(x,z))return '';
    const wing=abs(x-originX);
    if(y>roof-.075)return wing<6.1?'Roof access':'York roof terrace';
    if(wing>=6.1)return 'York classroom '+(Math.round(y/storey)+1);
    if(wing>3.57)return 'York stairwell';
    return y>storey-.12?'Vari Hall gallery':'Vari Hall lobby';
  }};
}
