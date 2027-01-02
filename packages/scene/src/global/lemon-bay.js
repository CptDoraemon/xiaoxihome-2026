import {townMatch} from './town-conquest.js'
import {rideOptions} from './motor-pool.js'
import {sites,roads,cameras,X} from './lemon-data.js'
import {sectors} from './lemon-upper.js'
import {layout,floor,baseAt,walls} from './lemon-layout.js'
import {ambience,backdrop,terrain} from './lemon-art.js'
import {breach,stagedCover} from './breach.js'

export {townStep as step} from './town-conquest.js'

const bases=[-1,1].map((s,team)=>({
  id:'HQ',name:team?'East Gate':'West Gate',hq:true,team,owner:team,x:X+s*145,y:0,yaw:-s*Math.PI/2,
  pads:Array.from({length:32},(_,i)=>({x:X+s*(143+Math.floor(i/8)*2.05),y:((i+3)%8-3.5)*2.55}))
}))
const near=[[-10,0],[10,0],[0,9],[0,-9],[4,2],[-4,-2],[-10,-9],[10,9],[-2,5],[3,-6]]
const pads=[near,
  [[-10,-7],[9,-7],[-4,-1],[5,-1],[-10,5],[5,3],[0,-5],[1,-2],[5,-7],[-9,-2]],
  [[-10,1],[10,-1],[0,9],[0,-9],[-5,2],[5,-2],[-8,10],[8,-10],[-5,-3],[5,3]],
  [[-11,-5],[11,0],[0,7],[4,-7],[-8,0],[7,-2],[-3,2],[4,1],[-12,7],[1,-8]],near]
const lines=roads.map((path,i)=>({type:'ifv',armorScars:true,name:i?'Harbour IFV':'Hillside IFV',
  path,route:i?'D':'B',squads:i?[6,7]:[1,2]}))
const options=rideOptions(lines)
export const deployments=[options,options]
const spec={
  sites:sites.map((p,i)=>({...p,offsets:pads[i],paired:i===2})),bases,floor,layout,baseAt,grace:5,
  homes:[0,4],center:2,opening:[[0,1,1,2,2,2,3,3],[4,1,1,2,2,2,3,3]],
  view:{x:X,y:0,halfWidth:160,halfLength:100,scale:(w,h,k=1)=>Math.min((w-44)/320,(h-54)/200)*k,miniScale:w=>w/115},
  tickets:1200,limit:1800,bleed:[0,0,0,10,20,30],
  sectors,brief:'Explosives and IFV fire bring down red-tiled houses. Use stairs at C and D. Hold three flags.',
  damage:{
    house:{material:'stone',hits:6,crackAt:2,lightHits:0,heavyHits:1,
      onImpact:(b,p,origin,t)=>breach(b,p,origin,t,{roof:.74,thickness:.24,minHits:2}),
      volume:true,blastRadius:2.35,shielded:true,blastHits:{frag:1,gl:2,at:3,C4:6,default:1}},
    shutters:{material:'stone',hits:14,heavyHits:14,blastRadius:2.8,shielded:true,
    sill:{hits:5,height:.96,material:'stone'}},
    barricade:{material:'wood',hits:9,heavyHits:9,blastRadius:2.25,shielded:true,sill:{hits:4,height:.64,material:'wood'}}},
  // The IFV can turn off the road. Solid ground-level scenery, including
  // the sea wall and shop piers, blocks it. Ignore overhanging trim.
  vehicles:{lines,options,drop:4,release:10,obstacle:b=>!b.raised||b.kind==='post',
    limit:v=>(v.x-X)*(v.model?-1:1)>walls-5}
}
export function create(settings={}){
  const m=townMatch(settings,spec)
  stagedCover(m,{crackAt:2,burnAt:8,heavy:4,radius:2.7,heights:[0,1.106,1.016],
    blast:{C4:8,at:8,gl:5,frag:3}})
  Object.assign(m.field,{ambience,backdrop,terrain,cameras})
  return m
}
