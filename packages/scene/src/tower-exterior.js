const {PI,sin,cos}=Math;

// A single exterior skin. Outward-facing panes leave the existing clear
// glass, furnishings and panoramic views intact on the inside.
export function towerExterior(T,tower,water){
  const points=[],colors=[],lights=[];
  const ivory=0xffecd3,stone=0xe0bfa5,bronze=0x925629,ink=0x132c43;
  const scarlet=0xec3040,amber=0xffb344;
  const tint=new T.Color();
  function vertex(p,color,light){
    points.push(...p);
    tint.setHex(color);
    colors.push(tint.r,tint.g,tint.b);
    lights.push(light);
  }
  function panel(a,b,c,d,color,top=color,light=0){
    vertex(a,color,light);vertex(b,color,light);vertex(c,top,light);
    vertex(a,color,light);vertex(c,top,light);vertex(d,top,light);
  }
  const radial=(r,y,a)=>[r*sin(a),y,r*cos(a)];
  // Each row gives the height and radius of the next rim and the finish
  // of the face leading to it. No solid disks across the lift or hatches.
  function turn(n,rows){
    for(let i=0;i<n;i++){
      const a=i*2*PI/n,b=(i+1)*2*PI/n;
      for(let j=1;j<rows.length;j++){
        const [y,r]=rows[j-1],[h,s,color,light]=rows[j];
        panel(radial(r,y,a),radial(r,y,b),radial(s,h,b),radial(s,h,a),color,color,light);
      }
    }
  }

  // Continuous flared buttresses. Keep the front slot clear of the
  // lift's 1.38 m square floor openings all the way to the Centre Pod.
  const rows=[[3.32,1],[3.92,.84],[4.75,.68],[5.9,.5],[7.4,.35],
    [9.9,.19],[13,.065],[16,.012],[18.6,0],[19.7,.025],[20.45,.105],
    [21.1,.24],[21.56,.4]];
  function fin(section,paint){
    let previous;
    for(const [y,t] of rows){
      const next=section(t).map(([x,z])=>[x,y,z]);
      if(previous)for(let i=0;i<next.length;i++){
        const j=(i+1)%next.length;
        panel(previous[i],previous[j],next[j],next[i],paint[i]);
      }
      previous=next;
    }
  }
  for(const side of [-1,1]){
    fin(t=>{
      const outline=[[.69,.32],[.69,1.15+.62*t],[.88+.72*t,1.12+1.23*t],
        [1.04+3.12*t,.65+.75*t],[.94+3.28*t,.22+.14*t],[.38,-.44]];
      if(side<0)outline.reverse();
      return outline.map(([x,z])=>[side*x,z]);
    },[stone,ivory,0xf7ddc3,ivory,stone,stone]);
  }
  fin(t=>[[-.69,.08],[.69,.08],[.32+.63*t,-1.29-3.01*t],
    [-.32-.63*t,-1.29-3.01*t]],[stone,0xf5d6ba,ivory,0xf5d6ba]);
  panel([-.71,3.32,.66],[.71,3.32,.66],[.71,21.53,.66],[-.71,21.53,.66],0x0b3559,0x2682a9,.44);

  // Folded ribs spring out from the shaft, leaving the lift bay open.
  for(let i=2;i<=10;i++){
    const a=i*PI/6;
    const shoulder=[[19.24,.64],[20.12,1.26],[20.87,1.85],[21.54,2.42]];
    for(let j=1;j<shoulder.length;j++){
      const [y,r]=shoulder[j-1],[h,s]=shoulder[j];
      for(const k of [-1,1]){
        const fold=[radial(r,y,a),radial(r*.68,y,a+k*.21),
          radial(s*.68,h,a+k*.21),radial(s,h,a)];
        if(k<0)fold.reverse();
        panel(...fold,k<0?ivory:stone);
      }
    }
  }

  // Wrap each pod in a splayed window band with a slim bronze reveal.
  function pod(n,bottom,r,top,s){
    for(let i=0;i<n;i++){
      const a=i*2*PI/n,b=(i+1)*2*PI/n;
      const pane=(u,v,low,high,glow)=>{
        panel(radial(r,bottom,u),radial(r,bottom,v),radial(s,top,v),radial(s,top,u),low,high,glow);
      };
      pane(a,a+.019,ink,ink,0);
      pane(a+.019,b,0x092a4c,i%5===2?0x4aadc8:0x237da8,.48);
      if(i%4!==0){
        const u=a+.035,v=b-.014;
        const y=bottom+.12,h=y+.16+(i%3)*.045;
        const lip=y=>r+(s-r)*(y-bottom)/(top-bottom)+.018;
        panel(radial(lip(y),y,u),radial(lip(y),y,v),radial(lip(h),h,v),radial(lip(h),h,u),
          bronze,amber,1.5);
      }
    }
  }
  turn(40,[[21.51,2.12],[21.72,2.71,stone],[22.06,3.29,ivory],
    [22.21,3.37,bronze],[22.34,3.37,amber,1.5],[22.43,3.36,ink]]);
  pod(40,22.43,3.36,23.77,3.96);
  turn(40,[[23.77,3.96],[23.88,4.01,ink],[24.05,4.01,scarlet,.72],
    [24.12,3.97,ivory],[24.47,3.61,ivory],[24.65,3.31,stone],[24.83,2.86,ivory]]);
  turn(28,[[30.92,1.55],[31.52,2.03,ivory],[31.64,2.05,bronze],
    [31.73,2.05,amber,1.5],[31.99,2.01,ink]]);
  pod(28,31.99,2.01,32.96,2.07);
  turn(28,[[32.96,2.07],[33.16,2.08,ink],[33.29,2.08,scarlet,.72],
    [33.38,2.06,ivory],[33.68,1.96,ivory],[33.84,1.39,stone],[33.85,.52,ivory]]);

  // The canopy projects over the circular lobby and its open doorway.
  turn(48,[[2.59,4.78],[2.64,5.32,bronze],[2.71,5.39,amber,1.4],
    [3.01,5.39,ivory],[3.23,4.97,ivory],[3.33,4.53,stone]]);
  // Round enamel maple leaf badge over the front doors.
  for(let i=0;i<24;i++){
    const a=i*PI/12,b=(i+1)*PI/12;
    const badge=(r,a,z)=>[r*sin(a),2.91+r*cos(a),z];
    panel(badge(.53,a,5.4),badge(.53,b,5.4),badge(.46,b,5.45),badge(.46,a,5.45),bronze);
    for(const p of [badge(0,0,5.45),badge(.46,b,5.45),badge(.46,a,5.45)])vertex(p,ivory,.55);
  }
  const half=[[0,1],[.21,.59],[.39,.7],[.29,.12],[.56,.39],[.61,.22],
    [.94,.3],[.85,-.06],[1,-.11],[.48,-.54],[.55,-.71],[.05,-.64],[.05,-1]];
  const leaf=[...half,...half.slice(1).reverse().map(([x,y])=>[-x,y])];
  for(let i=0;i<leaf.length;i++){
    const [x,y]=leaf[i],[u,v]=leaf[(i+1)%leaf.length];
    for(const p of [[0,2.91,5.49],[u*.34,2.91+v*.32,5.47],[x*.34,2.91+y*.32,5.47]])
      vertex(p,0xe3142b,.7);
  }

  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setAttribute('glow',new T.Float32BufferAttribute(lights,1));
  geometry.computeVertexNormals();
  const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.58});
  finish.onBeforeCompile=shader=>{
    shader.uniforms.sunlight=water.sunlight;
    shader.vertexShader='attribute float glow; varying float illumination;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nillumination=glow;');
    shader.fragmentShader='uniform float sunlight; varying float illumination;\n'+
      shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(illumination+.34*(1.-sunlight));');
  };
  const exterior=new T.Mesh(geometry,finish);
  exterior.name='CN Tower exterior';
  exterior.castShadow=exterior.receiveShadow=true;
  tower.add(exterior);
}
