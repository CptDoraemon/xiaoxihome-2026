import {rangeSite} from './training-data.js'

// Clockwise heading measured from north. Each gate has its own forward
// normal, so a sideways pass through the ring's bounding box cannot score.
const circuit=[
  [224,0,46,0],[224,196,56,0],
  [60,360,73,-1],[-220,360,73,-1],
  [-384,196,58,2],[-384,-196,44,2],
  [-220,-360,34,1],[60,-360,40,1],[224,-196,46,0]
]
export function flightCourse(advanced,record={}){
  const layout=advanced?circuit:[-124,-16,92,200,308].map((y,i)=>[224,y,41+i*4,0])
  const gates=layout.map(([x,y,z,turn])=>{
    const yaw=turn*Math.PI/2
    return {x:rangeSite.x+x,y,z:rangeSite.height+z,yaw,
      nx:Math.round(Math.sin(yaw)),ny:Math.round(Math.cos(yaw)),radius:advanced?27:24,passed:false}
  })
  return {gates,circuit:advanced?{next:0,start:null,time:null,record}:null}
}

// Interpolate at the plane, including the vertical component. Neither
// timing nor clearance depends on which side of a tick the pilot arrives.
export function crossGate(range,from,to,now,dt){
  const lap=range.circuit
  for(const g of range.gates){
    if(g.passed||lap&&g!==range.gates[lap.next])continue
    const start=(from.x-g.x)*g.nx+(from.y-g.y)*g.ny
    const end=(to.x-g.x)*g.nx+(to.y-g.y)*g.ny
    if((start<0)===(end<0))continue
    const f=start/(start-end)
    const x=from.x+(to.x-from.x)*f-g.x,y=from.y+(to.y-from.y)*f-g.y
    const z=from.z+(to.z-from.z)*f-g.z
    const error=Math.hypot(x,y,z)
    if(error>=g.radius||lap&&start>=0){
      if(!lap)continue
      if(error<g.radius*4){
        lap.warning=start>=0?'WRONG WAY':'GATE MISSED'
        lap.until=now+1.6
      }
      return
    }
    g.passed=true
    range.gateTime=now-dt*(1-f)
    if(!lap)continue
    lap.until=0
    lap.start??=range.gateTime
    lap.next++
    if(lap.next===range.gates.length){
      lap.time=range.gateTime-lap.start
      lap.best=lap.time<(lap.record.time??Infinity)
      if(lap.best)lap.record.time=lap.time
    }
    return
  }
}

export function raceTime(t){
  const n=Math.round(t*100)
  return Math.floor(n/6000)+':'+String(Math.floor(n/100)%60).padStart(2,'0')+'.'+String(n%100).padStart(2,'0')
}
