// This catalog is loaded with the game. Keep map code behind load().
export const maps=[
  {id:'wake',name:'Wake Island',mode:'Conquest',players:'32 vs 32',region:'Pacific',
    vehicles:true,art:'sea',detail:'Capture six flags by land, sea and air.',
    load:()=>import('./simulation.js')},
  {id:'metro',name:'Operation Metro',mode:'Conquest',players:'32 vs 32',region:'Transit',
    vehicles:false,art:'tunnel',detail:'Fight on foot through three levels of a transit hub.',
    load:()=>import('./metro.js')},
  {id:'lemon-bay',name:'Lemon Bay',mode:'Conquest',players:'32 vs 32',region:'Aegean',
    vehicles:true,antiAir:false,art:'harbour',detail:'Take the hillside by IFV or fight through the alleys to the ferry.',
    load:()=>import('./lemon-bay.js')},
  {id:'steel-tide',name:'Steel Tide',mode:'Conquest',players:'32 vs 32',region:'Eastern Europe',
    vehicles:true,antiAir:false,art:'harvest',detail:'Crew a tank, cover the skies and seize the rail junction.',
    load:()=>import('./steel-tide.js')},
  {id:'first-light',name:'First Light',mode:'Rush',players:'32 vs 32',region:'Pacific',
    vehicles:true,antiAir:false,art:'carrier',detail:'Fast-rope in. Destroy both targets in each sector, from deck to engines.',
    load:()=>import('./first-light.js')},
  {id:'starfall',name:'Starfall',mode:'Rush',players:'32 vs 32',region:'Mediterranean',
    vehicles:false,antiAir:false,art:'fort',detail:'Arm both targets in each sector or disarm them under artillery fire.',
    load:()=>import('./starfall.js')},
  {id:'range',name:'Training Range',mode:'Free practice',players:'Solo',practice:true,
    vehicles:true,art:'sand',detail:'Try every vehicle and shoot at marked targets.',
    load:()=>import('./training.js')}
].sort((a,b)=>Number(!!a.practice)-Number(!!b.practice))

export const mapNumber=map=>String(maps.indexOf(map)+1).padStart(2,'0')
