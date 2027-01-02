import {rushHistory} from './rush-history.js'
import {dist} from './config.js'

// Reconstruct only the parts of the fort plan that change during the round.
// An older event must never borrow a repaired crossing or a later breach.
export function siegeHistory(m,plan){
  const f=m.field,indices=new Map(f.panels.map((b,i)=>[b,i]))
  return rushHistory(m,{
    capture:f=>({gone:f.panels.map(b=>!!b.gone),open:!!f.passage.plug.gone}),
    restore(f,state){
      const panels=f.panels.map((b,i)=>({...b,gone:state.gone[i]}))
      const plug={...f.passage.plug,gone:state.open}
      return {view:f.view,upper:f.upper,panels,passage:{plug},
        spans:f.spans.map(b=>panels[indices.get(b)]),
        boxes:f.boxes.map(b=>b===f.passage.plug?plug:panels[indices.get(b)]??b)}
    },
    paint:(c,state,w,h,view)=>plan(c,state,null,null,w,h,{...view,recap:true})
  })
}

// Side works have only one way back. Show an alternate sortie from the
// inner landing, never draw a route off an isolated island across the ditch.
export function bridgeGuide(m,bridge,outside){
  const f=m.field,{spans}=f
  let key=-1,routes=[]
  function paths(){
    let stamp=m.rush.index*2+Number(!!bridge.gone)
    for(const b of spans)stamp=stamp*2+Number(!!b.gone)
    if(stamp===key)return routes
    key=stamp;routes=[]
    if(m.rush.index===1&&bridge.gone){
      for(const s of [-1,1]){
        const route=f.nav.closestRoute(f.point(0,62),[f.point(s*14,77)])
        if(route)routes.push({...route,bridge})
      }
    }else if(m.rush.index>=2){
      const exits=spans.filter(b=>!b.gone).map(b=>b.post)
      for(const b of spans)if(b.gone){
        const route=f.wallNav.closestRoute(b.home,exits)
        if(route)routes.push({...route,bridge:b,via:spans.find(o=>o.post===route.goal).id})
      }
    }
    return routes
  }
  function tip(b){
    if(outside(m.me,b))return 'HOLD ISLAND'
    if(!f.ring.contains(m.me))return ''
    const via=paths().find(r=>r.bridge===b)?.via
    return via?'VIA '+via:'HOLD WALL'
  }
  function paint(c,view){
    const {x,y,mini}=view
    for(const route of paths()){
      if(mini&&dist(route.bridge,m.me)>52||route.via&&outside(m.me,route.bridge))continue
      c.save()
      c.lineCap='round';c.lineJoin='round'
      c.beginPath()
      const [a,b]=route.points.slice(-2)
      const angle=Math.atan2(a.y-b.y,b.x-a.x)
      const inset=route.via&&!mini?Math.min(17,dist(a,b)*view.k*.7):0
      const endX=x(b.x)-inset*Math.cos(angle),endY=y(b.y)-inset*Math.sin(angle)
      for(let i=0;i<route.points.length-1;i++){
        const p=route.points[i]
        c.lineTo(x(p.x),y(p.y))
      }
      c.lineTo(endX,endY)
      c.strokeStyle='#123339';c.lineWidth=mini?3:5;c.stroke()
      c.setLineDash([6,4]);c.strokeStyle='#85ffda';c.lineWidth=mini?1.6:2.5;c.stroke()
      c.translate(endX,endY);c.rotate(angle)
      c.beginPath();c.moveTo(3,0);c.lineTo(-8,5);c.lineTo(-5,0);c.lineTo(-8,-5)
      c.fillStyle='#85ffda';c.fill()
      c.restore()
    }
  }
  return {paths,tip,paint}
}
