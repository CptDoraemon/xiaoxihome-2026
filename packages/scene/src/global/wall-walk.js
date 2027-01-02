import {gridNavigation} from './navigation.js'
import {terraces} from './terraces.js'
import {altitude} from './elevation.js'

// Convex walkable strips and landings above an independent street grid.
// Keep the upper flood separate: two routes can cross at the same XY.
export function wallWalk({x:X,top,strips,landings,entries,bounds,spans=[]}){
  const deck=terraces([{pads:[...strips,...landings],top}])
  const onDeck=(x,y)=>!!deck.find(x-X,y)||spans.some(b=>!b.gone&&x>=b.l&&x<=b.r&&y>=b.s&&y<=b.n)
  const high=a=>altitude(a)>=top-.33
  const contains=a=>high(a)&&onDeck(a.x,a.y)
  // Horizontal scanlines for the physical underside. Merge adjacent tiles so
  // the broad phase and projectile queries see only one continuous slab.
  function slabs(boxes){
    const rows=new Map()
    for(const {l,r,s,n,edges} of deck.regions.slice(0,strips.length)){
      for(let y=Math.floor(s)+.5;y<n;y++){
        let left=l,right=r
        for(const e of edges){
          if(!e.dy)continue
          const x=e.x+(y-e.y)*e.dx/e.dy
          if(e.dy>0)right=Math.min(right,x)
          else left=Math.max(left,x)
        }
        if(right<=left)continue
        if(!rows.has(y))rows.set(y,[])
        rows.get(y).push([left,right])
      }
    }
    for(const [y,intervals] of rows){
      let prev
      for(const [l,r] of intervals.sort((a,b)=>a[0]-b[0])){
        if(prev&&l<=prev.end)prev.end=Math.max(prev.end,r)
        else{
          prev={kind:'walkway',raised:true,deck:'perimeter',y,z:top-.48,h:.48,d:1,start:l,end:r}
          boxes.push(prev)
        }
        prev.x=X+(prev.start+prev.end)/2
        prev.w=prev.end-prev.start
      }
    }
  }
  function attach(field){
    const ground=field.nav,support=field.support
    field.support=(x,y,z)=>z>=top-.32&&onDeck(x,y)?top:support(x,y,z)
    const nav=gridNavigation({...bounds,x:X,floor:()=>top,lookAhead:2,
      clear:(x,y,r)=>onDeck(x,y)&&field.clear(x,y,r,top)})
    function access(a,stage){
      let best,score=Infinity
      for(const p of entries)if(p.stage===stage){
        const d=(a.x-p.x)**2+(a.y-p.y)**2
        if(d<score){best=p;score=d}
      }
      return best
    }
    field.nav={...ground,next(a,goal){
      const stage=field.objectives?.[0]?.i
      if(contains(a)){
        if(goal.wall||onDeck(goal.x,goal.y)&&field.floor(goal.x,goal.y)>=top-.01)
          return nav.next(a,goal)
        const exit=access(a,stage)
        if(exit&&!field.upper?.find(a.x-X,a.y,stage))return nav.next(a,exit)
      }else if(goal.wall){
        const entry=access(a,stage)
        if(entry)return ground.next(a,entry)
      }
      return ground.next(a,goal)
    }}
    return nav
  }
  function constrain(a){
    if(!high(a))return false
    if(onDeck(a.x,a.y))return true
    let edge=deck.nearest(a.x-X,a.y,undefined,1)
    if(!edge)for(const b of spans)if(!b.gone){
      const x=Math.min(b.r,Math.max(b.l,a.x)),y=Math.min(b.n,Math.max(b.s,a.y))
      if((x-a.x)**2+(y-a.y)**2<1){edge=[x-X,y];break}
    }
    if(!edge)return false
    const height=altitude(a)
    a.x=X+edge[0];a.y=edge[1]
    a.z=Math.max(0,Math.max(height,top)-altitude({x:a.x,y:a.y}))
    a.vz=Math.max(0,a.vz||0)
    return true
  }
  return {contains,onDeck,slabs,attach,constrain}
}

// Fixed patrols follow waypoints in either direction. Progress is local to
// the unit and resets on redeployment; orders and combat still use Rush AI.
export function patrolLoop(points){
  const progress=new WeakMap()
  return function next(a,dir){
    let state=progress.get(a)
    const distance=p=>Math.hypot(a.x-p.x,a.y-p.y)
    if(!state||state.life!==a.deaths){
      let i=0
      for(let j=1;j<points.length;j++)if(distance(points[j])<distance(points[i]))i=j
      state={life:a.deaths,i}
      progress.set(a,state)
    }
    if(distance(points[state.i])<2.4)state.i=(state.i+dir+points.length)%points.length
    return points[state.i]
  }
}
