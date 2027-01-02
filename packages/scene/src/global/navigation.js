import {bearing,dist,nearest} from './config.js'

// Steering is evaluated at Bot think rate. Give way around the closest
// teammate, including a stationary player, without pushing either body.
export function spread(m,a,p){
  const field=m.field
  let vx=p.x-a.x,vy=p.y-a.y
  const length=Math.hypot(vx,vy)||1
  vx/=length;vy/=length
  let closest,limit=1.65
  for(const b of m.units){
    if(b===a||!b.hp||b.team!==a.team)continue
    const dx=b.x-a.x,dy=b.y-a.y
    if(Math.abs(dx)>limit||Math.abs(dy)>limit||vx*dx+vy*dy<-.38)continue
    const d=Math.hypot(dx,dy)
    if(d<limit){closest=b;limit=d}
  }
  if(!closest)return Math.atan2(vx,vy)
  const side=vy*(closest.x-a.x)-vx*(closest.y-a.y)
  const turn=Math.abs(side)<.08?(a.i<closest.i?1:-1):side<0?1:-1
  const strength=Math.min(1.25,1.9-limit)
  for(const s of [turn,-turn]){
    const dx=vx+vy*strength*s,dy=vy-vx*strength*s
    const k=1.1/Math.hypot(dx,dy)
    if(!field.clear||field.clear(a.x+dx*k,a.y+dy*k,.53))return Math.atan2(dx,dy)
  }
  return Math.atan2(vx,vy)
}

// Walk towards a waypoint without walking through an unreachable wall.
// A close, checked approach (for example, to a patient) bypasses the
// route cache so moving targets never evict shared objective routes.
export function advanceOnFoot(m,a,input,goal,stop,direct=false){
  const field=m.field
  const p=direct||!field.nav?goal:field.nav.next(a,goal)
  if(!p||dist(a,p)<=.38||!p.precise&&!goal.storey&&dist(a,goal)<=stop){
    a.stuckAt=null
    return false
  }
  a.yaw=direct||p.precise?bearing(a,p):spread(m,a,p)
  input.run=!field.tactics?.waiting?.(a)&&(!a.target||dist(a,a.target)>22)
  input.f=p.precise?Math.min(1,dist(a,p)/(input.run?1.08:.675)):1
  if(!a.stuckAt||dist(a,a.stuckAt)>1)a.stuckAt={x:a.x,y:a.y,t:m.t}
  else if(m.t-a.stuckAt.t>1.6)a.stalled=m.t+2.1
  return true
}

// Sparse routes for large outdoor maps. A map may override the next
// point near a bridge or exit and choose a lateral offset for each actor.
export function roadNavigation(road,{direct=90,rejoin=30,lane,approach}={}){
  function next(a,goal){
    const override=approach?.(a,goal)
    if(override)return override
    if(dist(a,goal)<direct)return goal
    const end=road.findIndex(p=>p===goal||p.i!=null&&p.i===goal.i)
    if(end<0)return goal
    const n=nearest(a,road),index=road.indexOf(n)
    if(index===end)return goal
    const step=road[index+Math.sign(end-index)]
    const p=dist(a,n)>rejoin&&dist(a,step)>dist(n,step)?n:step
    const offset=lane?.(a,goal)
    if(!offset)return p
    const yaw=bearing(n,step)
    return {x:p.x+Math.cos(yaw)*offset,y:p.y-Math.sin(yaw)*offset}
  }
  return {next}
}

// Each destination shares one reverse flood among all actors. Destruction
// invalidates the grid once, even when several obstacles break on one tick.
export function gridNavigation({x,y,halfWidth,halfLength,clear,floor,
  spacing=1,radius=.53,maxRise=.62,lookAhead=3,cacheSize=48}){
  const cx=Math.floor(halfWidth/spacing),cy=Math.floor(halfLength/spacing)
  const w=cx*2+1,h=cy*2+1,size=w*h
  if(!(spacing>0&&w>0&&h>0&&size<=4e6&&cacheSize>=1&&lookAhead>=1))
    throw Error('Invalid navigation grid')
  const dirs=[w,-w,1,-1,w+1,w-1,-w+1,-w-1]
  const east=i=>x+(i%w-cx)*spacing,north=i=>y+(Math.floor(i/w)-cy)*spacing
  const location=i=>({x:east(i),y:north(i)})
  const cells=new Uint8Array(size),z=new Float32Array(size),links=new Uint8Array(size)
  const queue=new Int32Array(size),routes=new Map()
  let dirty=true
  const queued=new Uint8Array(size)
  const opened=new Set()
  function connect(i){
    let mask=0
    for(let k=0;k<8;k++){
      const j=i+dirs[k]
      if(!cells[j]||Math.abs(z[i]-z[j])>maxRise)continue
      // Neighbours at the ends of different rows are never adjacent.
      if(k===2&&i%w===w-1||k===3&&i%w===0)continue
      if(k>=4){
        const a=k<6?0:1,b=k%2?3:2
        if(!(mask&1<<a)||!(mask&1<<b))continue
      }
      mask|=1<<k
    }
    links[i]=mask
  }
  function refresh(){
    routes.clear();links.fill(0)
    for(let i=0;i<size;i++){
      const px=east(i),py=north(i)
      cells[i]=Number(!!clear(px,py,radius))
      if(cells[i])z[i]=floor(px,py)
    }
    for(let i=0;i<size;i++)if(cells[i])connect(i)
    dirty=false
  }
  // Removing an obstacle only adds links. The old distances are still
  // upper bounds. Revisit the footprint and its one-cell diagonal halo,
  // then propagate improvements instead of rebuilding every route.
  function openBox(o){
    if(dirty)return
    const l=Math.max(0,cx+Math.floor((o.l-radius-x)/spacing))
    const r=Math.min(w-1,cx+Math.ceil((o.r+radius-x)/spacing))
    const s=Math.max(0,cy+Math.floor((o.s-radius-y)/spacing))
    const n=Math.min(h-1,cy+Math.ceil((o.n+radius-y)/spacing))
    for(let row=s;row<=n;row++)for(let col=l;col<=r;col++){
      const i=row*w+col
      if(cells[i]||!clear(east(i),north(i),radius))continue
      cells[i]=1
      z[i]=floor(east(i),north(i))
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(col+dx>=0&&col+dx<w&&row+dy>=0&&row+dy<h)opened.add(i+dy*w+dx)
      }
    }
  }
  // Initial routing and repairs share the same wavefront. A repair
  // starts at the changed cells and may shorten a previously visited path.
  function flood(hops,tail){
    let head=0
    while(head<tail){
      const i=queue[head++%size],next=hops[i]+1
      queued[i]=0
      for(let k=0;k<8;k++)if(links[i]&1<<k){
        const j=i+dirs[k]
        if(hops[j]&&hops[j]<=next)continue
        hops[j]=next
        if(!queued[j]){queue[tail++%size]=j;queued[j]=1}
      }
    }
  }
  function repair(){
    for(const i of opened)if(cells[i])connect(i)
    for(const hops of routes.values()){
      let tail=0
      for(const i of opened)if(hops[i]){queue[tail++]=i;queued[i]=1}
      flood(hops,tail)
    }
    opened.clear()
  }
  function snap(p){
    const col=cx+Math.round((p.x-x)/spacing),row=cy+Math.round((p.y-y)/spacing)
    if(col<0||col>=w||row<0||row>=h)return -1
    const i=row*w+col
    if(cells[i])return i
    let best=Infinity,id=-1
    for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
      if(col+k<0||col+k>=w)continue
      const q=i+w*j+k
      if(!cells[q])continue
      const d=dist(p,location(q))
      if(d<best){best=d;id=q}
    }
    return id
  }
  function route(goal){
    if(dirty)refresh()
    else if(opened.size)repair()
    const root=snap(goal)
    if(root<0)return
    if(routes.has(root))return routes.get(root)
    const hops=size>65535?new Uint32Array(size):new Uint16Array(size)
    hops[root]=1;queue[0]=root
    flood(hops,1)
    if(routes.size>=cacheSize)routes.delete(routes.keys().next().value)
    routes.set(root,hops)
    return hops
  }
  function next(a,goal){
    const hops=route(goal)
    if(!hops)return
    const start=snap(a)
    if(!hops[start])return
    let i=start
    for(let step=0;step<lookAhead&&hops[i]>1;step++){
      let best=i,score=Infinity
      for(let k=0;k<8;k++)if(links[i]&1<<k){
        const j=i+dirs[k]
        if(!hops[j]||hops[j]>=hops[i])continue
        const dx=east(j)-goal.x,dy=north(j)-goal.y
        const value=dx*dx+dy*dy
        if(value<score){best=j;score=value}
      }
      const p=location(best)
      if(step&&(!clear((a.x+p.x)/2,(a.y+p.y)/2,radius)||
        !clear((a.x+3*p.x)/4,(a.y+3*p.y)/4,radius)))break
      i=best
    }
    return location(i)
  }
  // Tactical overlays can reuse one wavefront to find the nearest reachable
  // exit. Keep every turn so the line cannot take a shortcut across a gap.
  function closestRoute(origin,goals){
    if(!goals.length)return
    const hops=route(origin)
    if(!hops)return
    let best=Infinity,i,goal
    for(const p of goals){
      const id=snap(p)
      if(hops[id]&&hops[id]<best){best=hops[id];i=id;goal=p}
    }
    if(!goal)return
    const points=[location(i)]
    let last
    while(hops[i]>1){
      let step,score=Infinity
      for(let k=0;k<8;k++)if(links[i]&1<<k){
        const j=i+dirs[k]
        if(hops[j]!==hops[i]-1)continue
        const d=(east(j)-origin.x)**2+(north(j)-origin.y)**2
        if(d<score){score=d;step=dirs[k]}
      }
      if(!step)return
      if(last&&last!==step)points.push(location(i))
      i+=step;last=step
    }
    points.push(location(i))
    return {goal,points:points.reverse()}
  }
  // Closures can split a connected component. Discard distances but only
  // resample the changed rectangle and reconnect its one-cell border.
  function refreshBox(o){
    if(dirty)return
    const l=Math.max(0,cx+Math.floor((o.l-radius-x)/spacing)-1)
    const r=Math.min(w-1,cx+Math.ceil((o.r+radius-x)/spacing)+1)
    const s=Math.max(0,cy+Math.floor((o.s-radius-y)/spacing)-1)
    const n=Math.min(h-1,cy+Math.ceil((o.n+radius-y)/spacing)+1)
    routes.clear()
    for(let row=s;row<=n;row++)for(let col=l;col<=r;col++){
      const i=row*w+col,px=east(i),py=north(i)
      cells[i]=Number(!!clear(px,py,radius))
      z[i]=floor(px,py)
      links[i]=0
    }
    for(let row=s;row<=n;row++)for(let col=l;col<=r;col++){
      const i=row*w+col
      if(cells[i])connect(i)
    }
  }
  return {next,closestRoute,reachable:(a,b)=>!!route(b)?.[snap(a)],openBox,refreshBox,invalidate(){dirty=true;opened.clear()}}
}
