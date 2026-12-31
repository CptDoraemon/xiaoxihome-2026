import {parcels} from './layout.js';
import {treeSites} from './hankou-streets.js';
import {lakePaths,lakeBenches} from './xibeihu.js';
import {flagstone} from './liuduqiao.js';

// Paint the public realm once, in world metres. The island triangles already
// follow the slopes and cut out the metro stairs and both lake basins. Use a
// second, repeating stone sample for the much finer joints at walking height.
const width=2048,height=1344,scale=12.5,left=-94,top=-74;
const cream='#f2e1bf',sand='#dfc29d',grass='#98c77e',turf='#85b674';
const limestone='#d7cbbb',slate='#969d9b';
const outline=id=>parcels.find(p=>p.id===id).outline;

function paint(c,roads,dock){
  c.scale(scale,scale);
  c.translate(-left,-top);
  c.lineJoin='round';
  c.lineCap='round';
  function fill(color){
    c.fillStyle=color;
    c.fill();
  }
  function stroke(color,w){
    c.strokeStyle=color;
    c.lineWidth=w;
    c.stroke();
  }
  function trace(points,closed=false){
    c.moveTo(...points[0]);
    for(const p of points.slice(1))c.lineTo(...p);
    if(closed)c.closePath();
  }
  function area(color,points){
    c.beginPath();
    trace(points,true);
    fill(color);
  }
  function court(color,x,z,w,d,r=.55){
    r=Math.min(r,w/2,d/2);
    c.beginPath();
    c.moveTo(x+r,z);
    c.lineTo(x+w-r,z);c.quadraticCurveTo(x+w,z,x+w,z+r);
    c.lineTo(x+w,z+d-r);c.quadraticCurveTo(x+w,z+d,x+w-r,z+d);
    c.lineTo(x+r,z+d);c.quadraticCurveTo(x,z+d,x,z+d-r);
    c.lineTo(x,z+r);c.quadraticCurveTo(x,z,x+r,z);
    c.closePath();
    fill(color);
  }
  function disc(color,x,z,r){
    c.beginPath();
    c.arc(x,z,r,0,Math.PI*2);
    fill(color);
  }
  function bed(x,z,r=.64){
    disc('#779f60',x,z,r);
    stroke(cream,.14);
    disc('#997456',x,z,r*.51);
  }
  // Each pass covers the whole network before insetting the next colour.
  // This keeps the centre open at forks and across adjoining plazas.
  function walk(routes,w,color,edge,trim=cream){
    c.beginPath();
    for(const path of routes)trace(path);
    stroke(edge,w+.32);
    stroke(trim,w+.14);
    stroke(color,w-.12);
  }
  function line(points,w,color){
    c.beginPath();
    trace(points);
    stroke(color,w);
  }
  function pads(points,w,d,color){
    for(const [x,z] of points){
      court(color,x-w/2,z-d/2,w,d,.25);
      stroke(cream,.13);
    }
  }

  // A grass verge at the outer bank and a shared stone shoulder at roads.
  court('#abc989',left,top,width/scale,height/scale,0);
  area(limestone,[[-81,8],[-82,-11],[-79,-27],[-72,-37],[-47,-45],
    [-42,-52],[57,-53],[56,-40],[41,-20],[20,-10],[-1,-1],
    [-20,9],[-44,24],[-68,28],[-80,23]]);
  area('#c9c1ae',[[-48,-47],[-42,-58],[-31,-65],[-14,-63],[29,-67],
    [62,-70],[56,-42],[-49,-42]]);
  for(const {id,outline} of parcels){
    if(id.startsWith('H')&&id!=='H20')area(limestone,outline);
  }

  // H01. The bank colonnade and bus stop share a continuous esplanade.
  court('#d6ccba',-43.9,-56.2,29.8,8.6,1.65);
  court('#e4d4b8',-37.15,-54.4,12.43,6.48,.96);
  stroke('#af9678',.19);
  walk([[[-47.5,-45.86],[-42.72,-49.2],[-27.6,-49.2],[-20.3,-49.2],[-16.94,-49.78]]],
    1.8,'#e4d4b8','#ab9276');
  pads([[-22.2,-49.97]],4.98,1.59,'#c6b39a');
  for(const x of [-34.1,-27.8])line([[x,-52.1],[x,-48.35]],.17,'#ae9676');
  for(const [x,z] of treeSites.H01)bed(-30.94+x,-47.88+z,.83);

  // H03. A formal axis and stone rings around the red ribbon sculpture.
  court('#c3c2b6',28.3,-61,26.62,12.82,1.89);
  court('#e1d4be',29.28,-59.7,24.69,10.94,1.54);
  stroke('#aa927a',.22);
  for(const x of [38.67,48.11])line([[x,-59.7],[x,-48.8]],.23,'#b39777');
  walk([[[30.53,-55.23],[52.9,-55.23],[54.3,-53.71],[54.3,-50.12],[55.83,-47.3]],
    [[43.39,-60.64],[43.39,-47.14]]],2.24,'#ede1c7','#b79b7b');
  disc('#d1b398',43.39,-55.225,3.14);
  stroke(cream,.21);
  disc('#dfd2b9',43.39,-55.225,2.64);
  stroke('#ab8668',.13);
  pads(treeSites.H03,2.96,1.88,'#b5a48f');

  // H02. Keep the two surveyed circuits and their shared spine. Connect
  // the benches, fountain and each end of the financial district.
  area(grass,outline('H02'));
  court(grass,-13.5,-63.65,40.8,5.3,2.5);
  court(grass,-15.83,-62.22,45.14,13.98,3.7);
  for(const loop of lakePaths){
    area(turf,loop);
    stroke('#90c17a',2.68);
  }
  const [west,east]=lakePaths;
  walk([west,east,[[7.84,-52.18],[7.84,-47.78]],
    [[-19.74,-49.32],[-16.94,-49.78],[-14.22,-50.29],west[7]],
    [east[5],[27.4,-51.52],[30.53,-55.23]]],1.66,'#e8cba2','#b79569');
  // Butt the two lake branches into the financial streets without end caps.
  line([[-21.4,-49.2],[-19.74,-49.32],[-16.94,-49.78]],1.55,'#e6d0aa');
  line([[28.55,-52.92],[30.53,-55.23],[32.4,-55.23]],1.56,'#e9d6b6');
  disc('#e6c99d',7.84,-60.83,3.74);
  stroke(cream,.18);
  for(const [x,z] of lakeBenches){
    court(sand,x-1.26,z-.61,2.52,1.75,.52);
    stroke(cream,.12);
  }

  // H04–05. The sculpture court narrows to the crossing. Continue the
  // park's bevel at each gate, keeping its arched bridge and ride contours.
  area('#cbbaa5',outline('H04'));
  court('#d8c4a8',-71.1,-36.54,19.18,7.42,.96);
  court('#e6d0aa',-56.81,-36.1,4.73,6.96,.79);
  stroke('#a8755a',.22);
  walk([[[-56.14,-32.62],[-53.92,-32.62],[-51.87,-33.46]]],1.8,'#e8d2b3','#b08a65');
  area(grass,outline('H05'));
  stroke(cream,.2);
  for(const [u,v] of treeSites.H05){
    disc(turf,-42.14+u,-35.14+v,1);
  }
  for(const [x,z,u,v,w] of [[-49.31,-33.9,-48,-34.36,2.03],[-37.24,-29.38,-37.24,-28.45,1.82],
    [-21.78,-37.66,-20.02,-37.66,1.69]])walk([[[x,z],[u,v]]],w,'#ebcca1','#c7ae85');

  // H06. Pale terraces from the gate to the atrium and the running track.
  court('#d8c6aa',-16.62,-41.6,25.77,12.31,.71);
  stroke('#c1aa89',.17);
  court(grass,-16,-34.18,1.34,3.82,.61);
  court('#bbbaa9',-14.68,-32.89,6.89,2.87,.32);
  stroke(cream,.15);
  for(let i=0;i<=8;i++){
    const x=-14.47+i*.79;
    line([[x,-32.58],[x,-30.39]],.074,cream);
  }
  court(grass,-2.54,-32.03,4.24,2.02,.87);
  walk([[[-4.48,-28.39],[-4.48,-33.19],[3.1,-33.19]],
    [[-7.07,-31.37],[-4.48,-31.37],[-4.48,-35.28]]],1.98,'#eddbb9','#b59571');
  for(const [x,z] of treeSites.H06)bed(-4.48+x,-29.68+z,.56);

  // H08. A single T through the schoolyard, branching to both gates and
  // the classroom door. The hard court keeps its separate painted lines.
  area('#d5c6ad',outline('H08'));
  court('#9fc680',-77.24,-24.66,24.13,12.27,1.22);
  court('#d8c7a4',-63.3,-24.36,8.83,11.65,.87);
  stroke(cream,.2);
  walk([[[-74.76,-9.71],[-74.76,-15.95],[-62.52,-15.95]],
    [[-69.15,-15.95],[-69.15,-18.47]],
    [[-55.68,-16.04],[-51.94,-16.04]]],1.86,'#e7cda4','#ac926c');
  court('#ebd8b9',-79.19,-12.41,3.32,2.15,.21);
  stroke('#b99a71',.13);
  for(const [x,z] of treeSites.H08){
    bed(-74.76+x,-12.46+z,.59);
  }

  // H09. Cool granite with a separate landing at each door.
  court('#b3b9b9',-48.44,-25.06,27.58,14.8,.62);
  court('#c9cbc6',-47.64,-24.49,25.98,13.91,.4);
  stroke('#8b9698',.18);
  for(const x of [-47.82,-21.28])line([[x,-23.68],[x,-11.63]],.19,'#84959b');
  pads([[-37.5,-24.53]],3.57,1.48,'#ded9c8');

  // H10. Follow the alleys either side of the restaurant, then turn to
  // the water tower. The inlay echoes the octagonal tank above it.
  court('#cfb399',-16.66,-25.38,26.48,14.5,.52);
  walk([[[-4.48,-28.21],[-4.48,-24.65]],
    [[-16.11,-24.65],[8.82,-24.65]],
    [[-8.94,-24.65],[-8.94,-16.4],[-.22,-16.4],[-.22,-24.65]],
    [[-.22,-16.4],[1.26,-17.41],[7.88,-17.41],[10.9,-15.21]]],1.51,'#e0c5a6','#a47e62');
  area('#be9877',Array.from({length:8},(_,i)=>{
    const a=(i+.5)*Math.PI/4;
    return [6.02+2.41*Math.cos(a),-14.98+2.41*Math.sin(a)];
  }));
  stroke(cream,.18);
  for(const [x,z] of treeSites.H10)bed(-4.48+x,-23.66+z,.49);

  // H07. Warm grey stone from Jiqing Street to the shaded seating pocket.
  area('#c5b6a0',outline('H07'));
  walk([[[28.44,-24.36],[34.44,-27.3],[36.26,-33.74],[42.28,-33.6],[44.64,-32.34]],
    [[29.8,-33.74],[36.26,-33.74]],[[28.44,-24.36],[30.89,-19.28]]],
    2.3,'#d6bda0','#a1806a');
  court('#cbb9a2',29.45,-37.09,14.3,5.43,.89);
  stroke('#a98970',.13);
  for(const z of [-36.24,-32.58])line([[29.86,z],[42.98,z]],.16,'#b09780');
  area('#d9c3a3',[[29.51,-24.14],[34.8,-26.8],[36.61,-25.9],[36.17,-24.13],[29.29,-18.1],[28.55,-17.97]]);
  stroke('#ad886e',.21);

  // H20. A green buffer and one continuous inland walk along the stepped
  // terraces, joined to the alleys rather than a second lane over the steps.
  area(turf,outline('H20'));
  const bank=[[10.72,-10.12],[16.94,-13.3],[23.66,-15.68],[26.74,-17.22],
    [32.47,-20.19],[37.38,-24.22],[44.46,-30],[49.56,-35.15],[53.34,-38.76]];
  line(bank,3.47,grass);
  walk([bank,[[26.74,-17.22],[29.8,-19.08],[30.89,-19.28]],
    [[37.38,-24.22],[43.24,-31.01],[44.64,-32.34]]],1.62,'#d8c6a7','#ac8964');

  // H11. Terracotta connects to the ferry and limestone follows the
  // storefronts. The subway opening is cut in the actual land, not painted.
  walk([[[-2.94,-8.96],[1.26,-10.92],[9.38,-10.92],[11.06,-13.86],[11.06,-41.72]]],
    2.5,'#c78d71','#a26754');
  walk([[[11.06,-20.58],[22.96,-20.58],[27.16,-23.94]],[[22.96,-20.58],[23.66,-15.68]],
    [[11.06,-13.86],[16.94,-13.3],[23.66,-15.68]]],1.7,'#d6c4aa','#997662');
  for(const [x,z] of [[11.06,-20.58],[11.06,-13.86],[1.26,-10.92]]){
    court('#cca086',x-1.44,z-1.44,2.88,2.88,.37);
    stroke(cream,.16);
  }
  court('#c8b9a4',14.87,-41.74,6.38,29.51,.67);
  stroke('#a5886b',.17);
  for(const x of [15.75,20.37])line([[x,-41.18],[x,-12.77]],.38,'#9a705d');
  for(const z of [-39.46,-34.85,-30.24,-23.86,-19.25,-14.64]){
    line([[15.75,z],[20.37,z]],.12,cream);
    area('#9a705d',[[18.06,z-.5],[18.56,z],[18.06,z+.5],[17.56,z]]);
    stroke(cream,.12);
  }

  // H12 and H16. Follow the same walking axis all the way from the
  // breakfast stalls to the metro. Keep the tactile ribs at the station.
  court('#c9ae91',-80.17,-7.12,11.91,13.98,.67);
  court('#dabd9c',-77.27,-7.22,5.02,14.14,.57);
  stroke('#a37c5c',.19);
  area('#c7c1ac',outline('H16'));
  court('#cdc4b1',-80.26,9.56,11.97,12.7,1.08);
  walk([[[-82.99,17.08],[-80.22,20.16],[-74.76,20.16],[-74.76,17.08],[-66.92,17.08]]],
    1.66,'#e2cfab','#ad997d');
  court('#dfd1b5',-76.65,9.7,6.97,4.45,.75);
  stroke('#aa9274',.2);
  walk([[[-74.76,-9.01],[-74.76,19.66]]],2.51,'#cd9476','#a56f58');
  for(const [x,z] of treeSites.H16){
    pads([[-74.76+x,12.6+z]],1.19,1.19,slate);
  }

  // H13. Small garden courts at each end of the apartment and a clear
  // threshold, with a quieter strip wrapping round the residential lobby.
  court('#c7c1ae',-65.34,-7.12,12.97,13.39,.72);
  court('#e0cfae',-65.25,-5.62,2.27,10.12,.69);
  stroke('#a79575',.15);
  for(const z of [-6.41,5.37]){
    const west=z>0?-61.59:-63.64;
    court(turf,west,z-.38,-54.75-west,.76,.38);
    stroke(cream,.13);
  }
  pads([[-64.82,-.56]],2.29,2.15,'#e5cfae');

  // H14. The raised market retains its own worn courses and drainage.
  // Carry the same stone out to the night stalls and all three crossings.
  area('#96938c',outline('H14'));
  area('#aaa698',[[-24.1,.4],[-14.78,.4],[-10.99,1.85],[-15.4,5.82],[-22,13.8],[-27,14.4]]);
  walk([[[-49.61,17.08],[-47.74,17.08],[-42.84,16.52],[-42.84,9.1]],
    [[-49.61,7.98],[-47.88,5.6],[-46.76,8.96],[-42.84,8.96]],
    [[-49.61,-.42],[-46.62,-.42]],[[-34.44,-10.26],[-34.44,-6.15]]],
    1.7,'#a4a19a','#7f807c','#c2b8a3');

  // H17. Frame the two stepped entrances in blue-grey granite.
  court('#b9bfbb',-65.7,9.93,13.83,14.8,.92);
  court('#dbd5c2',-65.08,10.54,12.61,13.57,.86);
  stroke('#7f949b',.22);
  for(const s of [-1,1]){
    const x=-58.8+s*5.74;
    pads([[x,17.08]],2.17,5.19,'#9caeb0');
  }
  court(turf,-64.85,24.56,10.45,1.29,.63);
  stroke(cream,.17);

  // H15 and H19. A fan-shaped theatre forecourt, then a continuous
  // sandstone landing from the customs house to the surveyed gangway.
  area('#d8c3a8',outline('H15'));
  court('#d5b9a1',-17.37,-7.16,13.96,8.97,1.5);
  stroke(cream,.17);
  walk([[[-18.76,-.98],[-17.05,-1.84],[-17.05,-7.46],[-10.5,-8.31],[-2.94,-8.96]]],
    1.79,'#dabca0','#aa7861');
  area('#cbb89c',outline('H19'));
  walk([[[1.26,-9.62],[1.26,-8.52],[3.22,-6.3],dock.bank],
    [[-1.56,-4.62],[1.31,-4.62],[3.22,-6.3],[6.04,-5.94]]],
    2.34,'#e1caab','#a97f64');
  disc('#cbac86',3.22,-6.3,1.87);
  stroke(cream,.19);
  disc('#dfc5a5',3.22,-6.3,1.5);

  // Draw all kerbs in one pass over the path ends. Asphalt and markings
  // stay on their original mesh, above the paving.
  const lanes=roads.map(({points})=>points);
  c.beginPath();
  for(const route of lanes)trace(route);
  stroke('#e2dac9',4.14);
  stroke('#b9af9d',3.12);
  stroke('#f2e7cf',2.91);

  // The theatre door is set into the sidewalk itself. Inlay a sunburst
  // between the angled returns and match the bronze of the marquee.
  const x=-16.04,z=-4.48;
  disc('#ac6953',x,z,1.39);
  stroke(cream,.15);
  for(let i=-3;i<=3;i++){
    const a=i*.4;
    line([[x,z],[x-1.32*Math.cos(a),z+1.32*Math.sin(a)]],.085,cream);
  }
  disc('#dca765',x,z,.54);
  stroke(cream,.13);
  // Continue the colour of both commercial landings right to the kerb.
  pads([[-34.81,-10.83]],3.46,.86,'#c5ceca');
  pads([[-28.865,-10.83]],6.39,.86,'#c5ceca');
  pads([[-65.34,17.08],[-52.24,17.08]],.91,3.68,'#9caeb0');
}

// Match the former pavement heights without adding a second surface.
// Keep the apartment sill and the edge of Zhongshan's bevel clear.
function lift(x,z){
  const ramp=t=>Math.max(0,Math.min(1,t));
  const central=ramp((x+51)/2)*ramp((11-x)/2)*ramp((z+46)/3);
  const lobby=ramp((8-Math.abs(x+59))/2)*ramp((8-Math.abs(z))/2);
  const east=ramp((x-10)/2)*ramp((z+45)/4)*ramp((-z-11)/3);
  const verge=ramp((x+84)/4)*ramp((28-z)/4);
  return (.06-.035*central+.019*east)*(1-lobby)*verge;
}

export function hankouGround(kit,xyz,roads,dock){
  const {T}=kit;
  const canvas=document.createElement('canvas');
  canvas.width=width;
  canvas.height=height;
  paint(canvas.getContext('2d'),roads,dock);
  const plan=new T.CanvasTexture(canvas);
  plan.colorSpace=T.SRGBColorSpace;
  plan.anisotropy=4;
  const uv=[];
  for(let i=0;i<xyz.length;i+=3){
    const x=xyz[i],z=xyz[i+2];
    xyz[i+1]+=lift(x,z);
    uv.push((x-left)*scale/width,1-(z-top)*scale/height);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  const material=new T.MeshStandardMaterial({map:plan});
  // Share Zhongshan's mipmapped stone. Cut the joint pattern out of grass.
  kit.hankouStone=flagstone(T,232);
  material.onBeforeCompile=shader=>{
    shader.uniforms.stoneMap={value:kit.hankouStone};
    shader.fragmentShader='uniform sampler2D stoneMap;\n'+shader.fragmentShader.replace(
      '#include <map_fragment>',`#include <map_fragment>
      vec2 metres=vMapUv*vec2(${width/scale},-${height/scale});
      vec3 tile=texture2D(stoneMap,metres/vec2(3.2,3.2)).rgb;
      float stone=smoothstep(-.1,-.04,diffuseColor.r-diffuseColor.g);
      diffuseColor.rgb*=mix(vec3(1.),tile*1.16,stone);`);
  };
  const mesh=new T.Mesh(geo,material);
  mesh.name='汉口街坊铺装';
  mesh.receiveShadow=true;
  return mesh;
}
