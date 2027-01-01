// East offset and northing in metres, with B at the origin. The route axis
// is stretched by 8/6 to keep travel times at Global Action's sprint speed.
// The street façade must leave this entire walkable strip open.
export const eastServiceEntry=[22,43,-74,-65]
export const spec={
  version:1,origin:-8192,halfWidth:45,halfLength:200,
  tickets:{16:600,24:900,32:1200},bleed:[0,0,10,30],limit:1800,
  capture:24,cap:4,front:147,grace:5,near:15,sight:50,hold:240,restock:25,
  blackout:540,duration:30,
  // Allow larger teams more time for nearby medics to reach their casualties.
  squads:{16:{wait:4,east:1,west:1},24:{wait:4,east:2,west:1},32:{wait:7,east:3,west:2}},
  flags:[
    {id:'A',name:'Café Street',s:205,width:36,length:40,height:8,
      pads:[[-10,-91],[10,-91],[-13,-86],[13,-86],[-11,-64],[11,-64],[-4,-57],[4,-57],[12,-77],[-12,-77]]},
    {id:'B',name:'Ticket Hall',s:150,width:28,length:32,height:5,
      pads:[[-12,-12],[12,-12],[-12,12],[12,12],[-8,-7],[8,-7],[-8,7],[8,7],[-15,0],[15,0]]},
    {id:'C',name:'Platform',s:95,width:24,length:40,height:5,
      pads:[[-9,91],[9,91],[-9,84],[9,84],[-10,67],[10,67],[-8,57],[8,57],[-10,76],[10,76]]}
  ],
  // Each strip is [west, east, south, north]. Their union defines both
  // the wall outline and the walkable floor. Routes overlap at landings.
  rooms:[
    [-22,22,145,200],[-22,22,-200,-145],
    [-20,20,96,112],[-20,20,-112,-96],
    [-17,-11,109,149],[3,15,109,149],[-16,-8,-149,-109],[2,16,-149,-109],
    [-28,26,43,99],[-25,24,-99,-43],
    [-24,-17,18,46],[-10,-3,18,46],[4,11,18,46],
    [-22,22,-21,21],[-19,-13,-46,-18],[-4,4,-46,-18],[13,19,-46,-18],
    // East service passage between platform and street. West alley to HQ.
    [22,40,65,74],[34,40,20,74],[30,40,16,23],[30,36,-27,20],
    [30,43,-30,-24],[37,43,-74,-26],eastServiceEntry,
    [-40,-17,-162,-154],[-40,-33,-162,-3],[-39,-18,-10,-3],
    // Maintenance gate on the north wall opens only after a sustained hold.
    [15,21,18,46]
  ],
  ramps:[[-24,-17,22,46],[-10,-3,22,42],[4,11,22,42],
    [-19,-13,-52,-19],[-4,4,-47,-20],[13,19,-52,-19]],
  routes:{
    north:[[-5,176],[8,167],[9,153],[9,107],[4.6,99],[4.6,87],[4,74],[4,60],[6,49],[7,45],[7,18],[7,0]],
    south:[[-5,-176],[8,-167],[9,-153],[9,-107],[3,-98],[3,-74],[3,-54],[0,-46],[0,-18],[3,0]],
    east:[[0,73],[12,67.5],[37,67.5],[37,20],[33,20],[33,-27],[39,-27],[39,-49],[40,-67],[14,-67],[6,-67],[0,-73]],
    west:[[-6,-158],[-36.5,-158],[-36.5,-7],[-12,-7]]
  }
}
