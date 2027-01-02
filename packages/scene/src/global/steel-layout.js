import {bandWidth,registerLandscape} from './landscapes.js'
import {boxField} from './box-field.js'
import {clamp} from './config.js'
export const X=3*bandWidth
export const sites=[
  ['Granary',-650,0,75,0],['Windmill',0,490,85],['Rail Yard',0,0,100],
  ['Brickworks',0,-490,85],['Depot',650,0,75,1]
].map(([name,x,y,r,owner],i)=>({id:'ABCDE'[i],name,x:X+x,y,r,owner}))
export const bases=[-1,1].map((s,team)=>({id:'HQ',name:team?'East Field':'West Field',team,owner:team,hq:true,x:X+s*1040,y:0}))
export const roads=[]
for(const s of [-1,1]){
  roads.push([[-1040*s,0],[0,0]],[[-1040*s,55],[-620*s,380],[-330*s,490],[0,490]],
    [[-1040*s,-55],[-620*s,-380],[-330*s,-490],[0,-490]],
    [[360*s,-490],[360*s,490]],[[360*s,0],[140*s,148],[0,148]],
    [[360*s,0],[140*s,-148],[0,-148]])
}
export function floor(e,y){
  const x=Math.abs(e-X)
  const k=clamp((950-Math.abs(x))*.006,0,1)*clamp((Math.max(Math.abs(x),Math.abs(y))-124)*.009,0,1)
  return 4+k*(3*Math.sin(.012*x)*Math.sin(.018*y)+2*Math.cos(.019*x+.009*y)+
    clamp((y-100)*.004,0,1)*(7+6*Math.cos(x*.018)*Math.cos((y-440)*.022)))
}
const boxes=[]
function block(x,y,w,d,h,kind,z=floor(X+x,y)){
  boxes.push({x:X+x,y,w,d,h,kind,z})
}
for(const s of [-1,1]){
  for(const x of [605,690])block(x*s,56,32,24,11,'barn')
  block(654*s,-64,25,28,12,'barn')
  block(s*59,54,12,62,5,'freight')
  block(s*84,-61,28,36,10,'station')
  block(116*s,104,10,12,24,'signal')
  block(47*s,548,12,12,19,'mill')
  block(70*s,-437,38,27,10,'kiln')
  block(46*s,-555,27,38,14,'kiln')
  block(94*s,-533,9,9,40,'stack')
  for(let i=0;i<4;i++)block((250+i*56)*s,-410-i%2*50,21,16,8,'barn')
  for(const y of [-107,107])block(997*s,y,15,23,7,'shed')
}
block(0,0,16,32,1.5,'bridge',11)
for(const y of [-19,19])block(0,y,16,6,8.5,'pier')
for(const s of [-1,1])for(let j=0;j<25;j++){
  const y=s*(24+j*4)
  block(0,y,16,4,deckHeight(X,y),'ramp',4)
}
// Each site has a clear lateral approach for a pair to bypass the front.
export const bypass=[105,106,-147,123,105]
const index=boxes=>boxField({x:X,floor,boxes,levels:true,halfWidth:2500,halfLength:1900})
const targets=boxes.filter(b=>b.kind!=='ramp'&&b.kind!=='pier')
targets.forEach((b,structure)=>Object.assign(b,{structure,breakable:true}))
export const bridge=targets.find(b=>b.kind==='bridge')
bridge.raised=true
for(const b of boxes)if(b.kind==='pier')b.structure=bridge.structure
export const layout=index(boxes)

export function battlefield(){
  const local=index(boxes.map(({test,...b})=>b))
  const structures=local.boxes.filter(b=>b.breakable)
  const span=structures[bridge.structure]
  const piers=local.boxes.filter(b=>b.kind==='pier')
  span.fireOffset={x:6.7,y:15}
  span.parts=[{...span},...piers]
  span.fallHeight=span.top-floor(X,0)
  function routeAround(v,point){
    if(!span.gone)return point
    const side=Math.sign(v.y)||1
    if(v.z>0&&Math.abs(v.x-X)<=8)return {x:X,y:side*142}
    // Clear the foot of the approach before turning down the siding.
    const lane=X+(v.x<X?-23:23),y=Math.abs(v.y)
    if(y>210||Math.abs(v.x-X)>48)return point
    if(side*point.y<y&&y>=22){
      const u=Math.min(1,(y-22)/(y-side*point.y))
      if(Math.abs(v.x-X+(point.x-v.x)*u)>14&&Math.abs(v.x-X)>14)return point
      if(y>=124&&Math.abs(v.x-X)<14)return {x:lane,y:side*143}
      return {x:lane,y:side*8}
    }
    if(Math.abs(point.y)>124&&y<124&&Math.abs(point.x-X)<20){
      if(y<22&&Math.abs(v.x-X)<14)return {x:lane,y:0}
      return {x:lane,y:Math.sign(point.y)*145}
    }
    return point
  }
  return {floor,structures,boxes:local.boxes,clear:local.clear,clip:local.clip,routeAround,
    slide(v,r,t){slide(v,local,span.gone,t)},
    onBreak(o){if(o===span)for(const b of piers)b.gone=true}}
}
// Ramp up from either end. Cross traffic retains the road surface under the deck.
export function deckHeight(x,y){
  return Math.abs(x-X)<=8?8.5*clamp((124-Math.abs(y))/102,0,1):0
}
export function slide(v,field=layout,broken=false,t=0){
  const gap=broken&&Math.abs(v.y)<=22
  if(gap&&v.z>0){
    const fall=v.deckFall??={x:v.x,y:clamp(v.y,-19,19),z:v.z,t}
    v.x=fall.x;v.y=fall.y;v.speed=0
    v.z=Math.max(0,fall.z-4.905*(t-fall.t)**2)
    if(v.z)return
  }
  if(v.deckFall)v.deckFall=null
  const rise=gap?0:deckHeight(v.x,v.y)
  v.z=rise&& (Math.abs(v.y)>22||v.z>6)?rise:0
  // The leading edge can touch the first ramp before the centre reaches it.
  const approach=Math.abs(v.x-X)<=8&&Math.abs(Math.abs(v.y)-124)<3
  field.slide(v,2.6,floor(v.x,v.y)+v.z+((v.z||approach) ? .46 : 0),3.3)
}
const unregister=registerLandscape(X,{floor,clipSpans:(a,b,z,dz,g,end,hit)=>layout.clip(a,b,z,z+dz,g,hit)})
if(import.meta.hot)import.meta.hot.dispose(unregister)
