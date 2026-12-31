import {pavedGround} from './paving.js';
import {islands,moshanWoods,point} from './layout.js';
import {hikes,summits} from './ring.js';
import {wuchangWalks,gardenWalk} from './streets.js';
import {craneWalk,squareOrigin,hillTrees} from './yuemachang.js';
import {snackFront} from './wuchang-street.js';
import {metroOrigin,stationTrees,lakeLink} from './pangxiejia.js';
import {gardenBeds} from './lake-garden.js';
import {parkRoutes} from './south-park.js';

const plan={width:1536,height:1280,scale:12.5,left:2,top:-20,name:'武昌街坊铺装'};
const cream='#f3e1bc',clay='#b36e54',umber='#a48163';
const grass='#87b572',grove='#6b9f64',moss='#599062';
const {hill,transfer,snacks,quay,metro,garden,bund,lake,landing}=wuchangWalks;

function city({area,disc,court,local,line,walk,stroke,bed,pads}){
  // W01. Wrap the summit and the south flight in a warm stone court.
  // Both climbs terminate on the same axis of the tower's stone plinth.
  const [sx,sz]=summits[1];
  local(sx+.65,sz-.6,0,()=>{
    court('#b69e7b',-4.31,-4.13,8.62,9.25,1.82);
    court('#dfc9a4',-3.99,-3.81,7.98,8.61,1.6);
    stroke(cream,.15);
    for(const s of [-1,1]){
      for(const v of [-2.9,2.86])bed(s*3.1,v,.64);
      line([[s*2.24,3.16],[s*2.24,4.42]],.16,clay);
    }
  });
  walk([hill,craneWalk],1.64,'#d7bd94','#94745b');
  for(const [x,z] of hillTrees)bed(x,z,.75);
  const [gateX,gateZ]=hill.at(-1);
  court('#e3cdaa',gateX-1.84,gateZ-1.16,3.68,2.39,.63);
  stroke(umber,.14);
  for(const s of [-1,1])line([[gateX+s*1.43,gateZ-.79],[gateX+s*1.43,gateZ+.75]],.16,clay);

  // W02. Rotate the transfer plaza to the arcade, keeping the bus shelter
  // and the entrance steps on the same set of bands as the flower beds.
  local(...squareOrigin,()=>{
    court('#ba9d83',-8.86,3.14,21.46,10.81,2.37);
    court('#dbc7a7',-8.54,3.41,20.81,10.21,2.18);
    stroke(cream,.17);
    for(const x of [-7,10.635])bed(x,x<0?6.052:8.424,.78);
    for(const x of [4.166,8.798]){
      pads([[x,8.162]],2.76,1.24,'#aa866a');
      line([[x,3.56],[x,7.47]],.2,'#b58b6c');
    }
    pads([[2.3,6.31]],3.61,1.57,'#bea88a');
    court('#edd4ab',5.2,3.55,2.56,5.64,.29);
    stroke(clay,.15);
    for(const z of [4.32,5.95,7.58]){
      area('#b6674d',[[6.48,z-.37],[6.85,z],[6.48,z+.37],[6.11,z]]);
      stroke(cream,.11);
    }
  });
  walk([transfer],1.9,'#e3ccaa','#b08c70');
  disc('#c59774',...transfer[1],1.82);
  stroke(cream,.16);
  disc('#e6ceac',...transfer[1],1.4);
  stroke('#ae7256',.12);

  // W03. The shop fronts, the shortcuts between kitchens and the narrow
  // back lane all follow the same diagonal as the buildings.
  local(...snackFront,()=>{
    court('#bda78d',-5.34,-7.71,13.91,15.46,1.3);
    stroke('#ebd6b5',.2);
    court('#d7ba95',-2.63,-6.87,5.68,13.07,.68);
    walk([[[5.217,-7.07],[5.217,5.48],[3.68,8.48],[2.56,9.02]],
      [[.49,-3.033],[5.217,-3.033]],[[.55,2.064],[5.217,2.064]]],
      1.32,'#b2a28c','#897861','#d8c6a9');
    for(const [u,v] of [[-2.24,1.703],[3.29,6.141]])disc('#be926e',u,v,.71);
  });
  walk([snacks],2.48,'#c98e70','#9b5d49');
  for(const [x,z] of [snacks[0],snacks.at(-1)]){
    disc('#d8af86',x,z,1.57);
    stroke(cream,.15);
    disc('#be8364',x,z,1.15);
  }

  // W04. Carry the warm promenade down to the ferry. Leave the ramp,
  // river steps and the lower fishing platform to their structural meshes.
  const dock=quay.at(-1);
  line(quay,4.16,'#d5bea0');
  walk([quay,[dock,point([647,807]),transfer[0]],bund],1.93,'#e1c9a4','#aa8264');
  local(...point([675,769]),-Math.atan2(38,58),()=>{
    court('#d7c4a4',-2.62,-.17,12.5,3.51,.64);
    stroke('#a38166',.18);
    for(const v of [.45,2.86])line([[-2.13,v],[9.39,v]],.15,'#ad8467');
    for(const u of [1.19,3.39])bed(u,-.31,.53);
    for(let i=0;i<5;i++){
      const u=4.52+i*1.064;
      line([[u,.43],[u,1.01]],.26,cream);
    }
  });
}

function junction({local,court,pads,walk,stroke,bed,line}){
  // W05. Cool granite on the station axis. Keep the opening and raised
  // tactile tiles intact, with clear bays for bicycles and waiting riders.
  local(...metroOrigin,()=>{
    court('#a3aaa1',-15.9,-2.79,26.69,7.47,1.58);
    court('#d1ccba',-15.61,-2.48,26.13,6.85,1.37);
    stroke('#f5e6c7',.16);
    court('#e4d9bf',-3.81,-1.47,6.16,2.94,.45);
    stroke('#71908c',.22);
    line([[-15.05,-1.69],[10.07,-1.69]],.14,'#809894');
    pads([[-5.67,3.41]],3.38,1.53,'#9da99f');
    for(const [u,v] of stationTrees)bed(u,v,.54);
    for(const x of [4.54,7.81])line([[x-1.31,-.52],[x+1.31,-.52]],.2,'#b69875');
  });
  walk([metro.slice(0,4),lakeLink,[[55.91,26.26],[58.8,27.05],[59.8,29.5]]],1.83,'#dacea9','#83988c');
}

function parks({walk,court,stroke,disc,bed},routes){
  // W06. Branch to the chess table, then join the loop at the north bank.
  // The flower beds and planted ground share the garden model's positions.
  for(const [u,v] of gardenBeds)disc('#77aa63',...point([u,v]),1.04);
  walk([gardenWalk,metro.slice(3),garden,
    [gardenWalk[3],point([1129,638])]],1.66,'#e7cb9e','#ae8b67');
  disc('#e7cb9e',...metro[3],1.27);
  stroke(cream,.14);
  disc('#c09975',...point([1129,638]),2.48);
  stroke(cream,.19);
  disc('#e4c69a',...point([1129,638]),2.23);
  // W07. A continuous footway past the bike stands and pergola. Keep the
  // red cycle lane on its own raised surface with its directional markings.
  const {walk:link,garden:shore,branches}=routes;
  walk([link,shore,...branches,landing,[landing.at(-1),shore[0]],
    [link.at(-1),garden[2]]],1.41,'#e7cb9e','#ae8b67');
  const [x,z]=point([1255,529]);
  court('#d3bba0',x-1.7,z-3.38,3.4,6.76,.66);
  stroke(cream,.19);
  const [bx,bz]=point([1218,546]);
  court('#bebaa6',bx-1.61,bz-1.46,3.22,2.94,.43);
  stroke(cream,.16);
  for(const [u,v] of [[1314,448],[1323,478],[1321,505]]){
    const [a,b]=point([u,v]);
    court('#dbc09a',a-.67,b-1.28,1.48,2.56,.38);
    stroke(cream,.13);
  }
  for(const [u,v] of [[1225,521],[1253,557],[1160,653]])bed(...point([u,v]),.41);
}

// Low, layered greens link the foot of Snake Hill to the Moshan woods.
// Round the forest margins so the surveyed parcel corners stay invisible.
function landscape({court,line,area,stroke,disc}){
  court('#99c67f',plan.left,plan.top,plan.width/plan.scale,plan.height/plan.scale,0);
  for(const patch of moshanWoods){
    area(grove,patch);
    stroke(grove,3.04);
  }
  line([[9.7,58],[17.45,61.5],[23.11,60.4]],12.45,'#76aa67');
  line([[27,69],[53,70.1],[77,65.5],[105.3,55.4]],17.5,'#669b61');
  line([[95,54],[110.6,47.2],[114.4,27],[107,16]],16.4,moss);
  line([[110.5,25.3],[105.6,27.1],[98.1,31.1]],10.04,'#719b55');
  // Follow the rock shelves around the lower lift supports.
  for(const [x,z,r] of [[91.6,42.5,1.52],[92.3,40.4,1.34],[94.2,39.6,1.48],
    [97.2,40.2,1.81],[100.8,40.2,2.19],[104.8,41.4,1.77],[98.6,26.3,2.12]]){
    disc('#779e58',x,z,r);
  }
  // The lake cuts the actual geometry, so the bank can follow every inlet
  // without a mask or a second green surface above the water.
  const shore=islands[2].holes[0];
  line([...shore,shore[0]],3.4,'#8abc76');
  line([...shore,shore[0]],.98,'#b6ca84');
  // Elongated planting beds on the low side of the arterial.
  for(const [x,z,r] of [[36.8,48.9,1.9],[48.2,40.35,2.53],[52.6,31.5,2],
    [55.2,22.6,1.73],[73.8,21.78,1.13],[94.8,12.8,3.8],[101.33,10.23,2.3]]){
    disc(grass,x,z,r);
  }
}

// Hexagonal landings recall the pavilion. The main route retains its
// own raised stair mesh, with a stone shoulder under both sides.
function landingStone({area,stroke},[x,z],r,fill){
  area(fill,Array.from({length:6},(_,i)=>{
    const a=(16+60*i)*Math.PI/180;
    return [x+r*Math.cos(a),z+r*Math.sin(a)];
  }));
  stroke('#efdab1',.13);
}

function hills(tools){
  const {walk,disc,stroke,line}=tools;
  const [spine,east,switchbacks,west,spur]=hikes;
  // W10. The grey border returns under both ends of the raised steps.
  line(west,2.43,'#9baa71');
  walk([west],1.68,'#c5b49a','#827d70','#d9cba9');
  for(const turn of west.slice(1,-1)){
    disc('#988d74',turn[0],turn[1],1.23);
    stroke(cream,.14);
  }
  // W11 and W12. Follow every switchback, including the three bridge
  // landings. The open spillway itself has no terrain to paint.
  walk([spine,east,switchbacks,spur],1.41,'#d8bd90','#927550','#e6d3aa');
  for(const [i,r] of [[1,1.42],[2,1.14],[7,1.6],[8,1.33],[14,1.53]]){
    landingStone(tools,spine[i],r,i<9?'#bca98c':'#c39a6a');
  }
  for(const p of [spur[0],east[1],switchbacks.at(-2)]){
    disc('#ccab79',p[0],p[1],1.07);
    stroke('#efe1bf',.14);
  }
}

function lakeside({disc,walk,line,stroke,bed,court}){
  // W09. Pale buff stone between two green borders, with the same timber
  // threshold at both ends of the actual over-water boardwalk.
  walk([lake],1.76,'#d3c4a0','#487e6c','#f3e3bd');
  for(const i of [3,7]){
    const [x,z]=lake[i];
    disc('#bc9369',x,z,1.42);
    stroke(cream,.17);
    disc('#e3c9a5',x,z,1.11);
  }
  for(const [x,z] of [[56.44,49.2],[66,45.55],[81.71,43.13]])bed(x,z,.67);
  // W08. Fan out from the trail map to the gentle path and the climb.
  court('#c4ad87',43.15,48.23,6.61,4.02,.93);
  stroke(cream,.16);
  court('#dfc7a4',43.47,49.48,5.93,2.88,.59);
  walk([[[46.38,50.92],lake[0]],[lake[0],[41.66,53.62]]],1.48,'#e3cca6','#a98d66');
  court('#aeb29a',39.73,53.13,3.89,1.96,.4);
  stroke(cream,.13);
  for(let i=0;i<=4;i++)line([[40.02+.83*i,53.34],[40.02+.83*i,54.87]],.076,cream);
  for(const site of [[41.35,56.19],[49.49,48.01]])bed(...site,.95);
  disc('#b79570',...lake[0],1.48);
  stroke(cream,.16);
  disc('#e2c297',...lake[0],1.17);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,[x,z]=lake[0],u=Math.cos(a),v=Math.sin(a);
    line([[x+.67*u,z+.67*v],[x+1.04*u,z+1.04*v]],.13,cream);
  }
  disc('#bb8362',...lake[0],.46);
  stroke(cream,.13);
}

// The ground and exposed edges must meet at the same finished height.
export const wuchangLift=(x,z)=>.032+.036*Math.max(0,Math.min(1,(50-x)/5,(z-26)/4));

export function wuchangGround(kit,xyz){
  kit.parkRoutes=parkRoutes(kit.T);
  return pavedGround(kit,xyz,plan,wuchangLift,tools=>{
    landscape(tools);
    city(tools);
    junction(tools);
    parks(tools,kit.parkRoutes);
    hills(tools);
    lakeside(tools);
  });
}
