import {armoredMatch,armoredStep,seatsFor} from './armored-conquest.js'
import {bases,sites,X,battlefield,bypass} from './steel-layout.js'
import {terrain,backdrop} from './steel-art.js'

import {destruction} from './destruction.js'
import {breach} from './breach.js'

const material=(hits,name='stone')=>({hits,material:name,volume:true,blastRadius:2.5,
  crackAt:2,lightHits:0,blastHits:{Cannon:2,TOW:2,Rockets:1,Bomb:6,default:0}})
function workshop(hits,name){
  return {...material(hits,name),onImpact:(b,p,origin,t)=>breach(b,p,origin,t,{roof:.32,thickness:.36,minHits:2})}
}
const types={barn:workshop(4,'wood'),shed:workshop(4,'wood'),mill:material(4),freight:material(4,'metal'),
  station:workshop(6),signal:material(6),kiln:workshop(6),stack:material(6),bridge:{...material(24,'metal'),blastRadius:.65,crackAt:6,
    blastHits:{Cannon:2,TOW:2,Rockets:.5,Bomb:6,default:0}}}

const pads=[]
for(const [route,lane,n,y] of [['C','Rail',5,0],['B','Hill',4,63],['D','Works',4,-63]]){
  for(let i=0;i<n;i++){
    const j=[0,-1,1,-2,2][i]
    pads.push({type:'tank',route,label:lane+' '+(i+1),jobs:['Driver','HMG / repair'],
      approach:route==='D'?-524:undefined,x:63-Math.abs(j)*12,y:y+j*11,offset:j*23,reserve:i>=n-2,depart:0,respawn:18})
  }
}
for(let i=0;i<2;i++){
  const s=i?1:-1
  pads.push({type:'jet',runway:true,carryBomb:true,x:-94+i*24,y:-80,label:'Fighter '+(i+1),jobs:['Pilot'],depart:30+8*i,respawn:75,escort:i===0,patrol:i?3:1},
    {type:'gunship',x:0,y:s*103,label:'Gunship '+(i+1),jobs:['Pilot','Gunner'],depart:20,respawn:60,patrol:i?1:3})
}
const choices=seatsFor(pads)
export const deployments=[choices,choices]
const spec={bases,sites,pads,choices,tickets:520,limit:1200,bleed:[0,8,16,28,40,56],
  brief:'Hold three flags. Only tanks can capture.',
  field:{terrain,backdrop,bypass,
    view:{x:X,y:0,halfWidth:1200,halfLength:800,scale:(w,h,k=1)=>Math.min((w-32)/2400,(h-40)/1600)*k,miniScale:w=>w/720}}
}
export function create(settings={}){
  const {onBreak,...local}=battlefield()
  const m=armoredMatch(settings,{...spec,field:{...spec.field,...local}})
  Object.assign(m.field,destruction(m,m.field,{targets:local.structures,types,onBreak}))
  return m
}
export {armoredStep as step}
