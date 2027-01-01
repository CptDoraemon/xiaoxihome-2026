import {dist,clamp} from './config.js'

// A flight consists of solid treads, plus a landing with a clear underside.
// Map art, collision and navigation share this single survey in world metres.
export function stairFlight({x,y,width,steps,dx,dy,start,end,landing,thickness=.22,id}){
  const run=Math.hypot(dx,dy),ux=dx/run,uy=dy/run
  if(!run||dx&&dy||!(steps>0&&end>start&&(end-start)/steps<=.3))throw Error('Invalid stair survey')
  const parts=[]
  function span(t,l,z,top,kind){
    parts.push({x:x+t*ux,y:y+t*uy,w:ux?l:width,d:ux?width:l,z,h:top-z,top,kind,
      material:'stone',deck:id,tread:kind==='step',raised:kind!=='step',
      incline:kind==='step'?{x:ux*(end-start)/run,y:uy*(end-start)/run,rise:(end-start)/steps}:null})
  }
  const length=run/steps
  for(let i=0;i<steps;i++)span((i+.5)*length,length+.0001,start-.43,start+(end-start)*(i+1)/steps,'step')
  span(run+landing/2,landing,end-thickness,end,'landing')
  return parts
}

// Connect short, surveyed upper routes to the existing street flood grid.
// Follow the same segments in reverse when orders change or a post expires.
// Never snap a soldier directly to a waypoint on a different floor.
export function storeyNavigation(field,sites){
  const base=field.nav,byId=new Map(sites.map(s=>[s.id,s.route]))
  function routeAt(a){
    if(a.storey)return byId.get(a.storey)
    if(!a.z)return
    const h=field.floor(a.x,a.y)+a.z,deck=field.deckAt(a.x,a.y,h)
    return deck&&h-deck.top<1.35?byId.get(deck.deck):undefined
  }
  function project(p,path){
    let nearest=Infinity,index=0
    for(let i=1;i<path.length;i++){
      const u=path[i-1],v=path[i],dx=v.x-u.x,dy=v.y-u.y
      const t=clamp(((p.x-u.x)*dx+(p.y-u.y)*dy)/(dx*dx+dy*dy),0,1)
      const d=(u.x+t*dx-p.x)**2+(u.y+t*dy-p.y)**2
      if(d<nearest){nearest=d;index=i-1+t}
    }
    return index
  }
  function next(a,goal){
    const from=routeAt(a),to=routeAt(goal)
    if(!from&&!to)return base.next(a,goal)
    const path=from||to,entry=path[0]
    const precise=p=>({x:p.x,y:p.y,precise:true})
    if(!from){
      if(dist(a,entry)>1.14){
        const p=base.next(a,entry)
        return p&&precise(p)
      }
      return precise(dist(a,entry)>.43?entry:path[1])
    }
    const k=project(a,path),end=from===to?project(goal,path):0
    const dir=k<end?1:-1
    let i=dir>0?Math.floor(k)+1:Math.ceil(k)-1
    if(path[i]&&dist(a,path[i])<.54)i+=dir
    return precise((i-end)*dir<0?path[i]:from===to?goal:entry)
  }
  return {...base,next,reachable:(a,b)=>base.reachable(routeAt(a)?.[0]??a,routeAt(b)?.[0]??b)}
}
