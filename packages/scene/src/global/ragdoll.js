import {altitude,ground} from './elevation.js'
import {floorBelow,slide} from './terrain.js'
import {clamp} from './config.js'

// Verlet particles and distance constraints live entirely in the local
// effects object. Neither the revive position nor the hit volume moves.
const dt=1/60
function body(a,t,blast){
  const nodes=[],links=[],base=altitude(a)
  const c=Math.cos(a.yaw),s=Math.sin(a.yaw),n=a.i%2?1:-1
  const dx=blast?a.x-blast.x:0,dy=blast?a.y-blast.y:0
  const bearing=blast?Math.atan2(dx,dy):(a.from??a.yaw)+Math.PI
  const force=blast?clamp(10-Math.hypot(dx,dy)*1.15,2,8.6):.76
  function node(x,y,z,r){
    const k=nodes.length,twist=Math.sin(k*7.23+a.i)*.61,gun=k===15
    const u=a.x+c*x+s*y,v=a.y-s*x+c*y
    const h=base+(a.prone?.19+z*.085:a.low?z*.75:z)
    const speed=force*(.67+.33*z)+(gun?1.57:0)
    nodes.push({x:u,y:v,z:h,r,px:u-dt*(speed*Math.sin(bearing)+twist),
      py:v-dt*(speed*Math.cos(bearing)-twist),pz:h-dt*((blast?force*.77:0)+twist+(gun?1.89:0))})
  }
  function link(i,j,min,max=min){
    links.push({a:nodes[i],b:nodes[j],min,max})
  }
  node(0,0,.86,.203);node(0,.04,1.36,.211);node(0,.087,1.617,.192)
  link(0,1,.521);link(1,2,.26);link(0,2,.737,.78)
  for(const side of [-1,1]){
    const k=nodes.length
    node(side*.224,0,1.336,.128);node(side*.324,.159,1.09,.087);node(side*.174,.417,1.207,.08)
    node(side*.136,0,.826,.125);node(side*.161,.085,.467,.107);node(side*.169,side*.104,.112,.105)
    link(1,k,.224);link(k,k+1,.31);link(k+1,k+2,.313)
    link(k,k+2,.21,.612);link(1,k+1,.29,.515);link(0,k,.524)
    link(k,2,.361);link(0,k+3,.137);link(k,k+3,.522)
    link(k+3,k+4,.391);link(k+4,k+5,.409);link(k+3,k+5,.41,.795)
    link(0,k+4,.39,.52);link(1,k+4,.59,.941)
  }
  link(3,9,.448);link(6,12,.273);link(3,12,.635);link(9,6,.635)
  link(7,13,.195,.781);link(8,14,.16,1.147)
  node(.174*n,.411,1.194,.078)
  return {nodes,links,start:t,clock:t,base,gun:a.slot,yaw:a.yaw+n*.76}
}

function integrate(r){
  for(const p of r.nodes){
    const x=p.x,y=p.y,z=p.z
    p.x+=(x-p.px)*.994;p.y+=(y-p.py)*.994;p.z+=(z-p.pz)*.994-15*dt*dt
    p.px=x;p.py=y;p.pz=z
    // A single height query per joint per step, reused in the solver.
    const floor=ground(x,y)
    p.floor=(r.base-floor>.28?floorBelow(p,z):floor)+p.r
  }
  for(let i=0;i<5;i++){
    for(const {a,b,min,max} of r.links){
      const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,d=Math.sqrt(x*x+y*y+z*z)||.00001
      const w=.5*(1-clamp(d,min,max)/d)
      a.x+=w*x;a.y+=w*y;a.z+=w*z
      b.x-=w*x;b.y-=w*y;b.z-=w*z
    }
    for(const p of r.nodes)if(p.z<p.floor){
      p.z=p.floor
      p.px+=(p.x-p.px)*.37;p.py+=(p.y-p.py)*.37
      p.pz=p.z+Math.min(0,p.z-p.pz)*.083
    }
  }
  for(const k of [0,1,2,15]){
    const p=r.nodes[k],x=p.x,y=p.y
    slide(p,p.r,p.z-p.r)
    p.px+=p.x-x;p.py+=p.y-y
  }
}

export function casualties(){
  const bodies=new Map()
  function fall(a,t,blast){
    if(a.drop||a.swim||a.human)return
    if(bodies.size>=9)bodies.delete(bodies.keys().next().value)
    bodies.set(a,body(a,t,blast))
  }
  function update(t){
    for(const [a,r] of bodies){
      if(a.hp||t<r.start||t-r.start>7&&!a.down){bodies.delete(a);continue}
      // Once at rest, the pose stays available without further simulation.
      const end=Math.min(t,r.start+2.45)
      while(r.clock+dt<=end+1e-7){integrate(r);r.clock+=dt}
    }
  }
  return {bodies,fall,update}
}
