// Continuous offset polylines. At a bend the two edge segments meet on
// the angle bisector, not on opposite sides of a gap at the centre vertex.
export function roadside(path,offset,spacing,visit){
  const dirs=path.slice(1).map((p,i)=>{
    const dx=p.x-path[i].x,dy=p.y-path[i].y,d=Math.hypot(dx,dy)
    return {x:dx/d,y:dy/d}
  })
  for(const side of [-1,1]){
    const edge=path.map((p,i)=>{
      const a=dirs[i-1]??dirs[0],b=dirs[i]??dirs.at(-1)
      const r=side*offset/Math.max(.5,1+a.x*b.x+a.y*b.y)
      const extra=i===0?-offset:i===path.length-1?offset:0
      return {x:p.x-(a.y+b.y)*r+a.x*extra,y:p.y+(a.x+b.x)*r+a.y*extra}
    })
    const pieces=[]
    let length=0
    for(let j=1;j<edge.length;j++){
      const a=edge[j-1],b=edge[j],d=Math.hypot(b.x-a.x,b.y-a.y)
      pieces.push({a,b,d,at:length})
      length+=d
    }
    const count=Math.ceil(length/spacing)
    for(let i=0;i<count;i++){
      const at=length*(i+.5)/count
      const {a,b,d,at:start}=pieces.find(o=>o.at+o.d>=at)
      const k=(at-start)/d
      visit(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,Math.atan2(b.y-a.y,b.x-a.x),side,false)
    }
    const end=edge[side<0?0:edge.length-1],dir=side<0?dirs[0]:dirs.at(-1)
    for(const k of [.25,.75])visit(end.x+dir.y*side*2*offset*k,end.y-dir.x*side*2*offset*k,
      Math.atan2(dir.y,dir.x)+Math.PI/2,side,true)
  }
}

// Static broad phase, live object references. A destroyed wall ceases to
// block vehicles in the same frame as infantry. Resolve the shallowest
// separating axis of the hull and each box so a glancing hit can slide.
export function roadContacts(boxes,accept,halfLength=3.5,halfBeam=1.6){
  const bins=new Map(),cell=12,radius=Math.hypot(halfLength,halfBeam)
  for(const b of boxes)if(accept(b)){
    for(let i=Math.floor((b.l-radius)/cell);i<=Math.floor((b.r+radius)/cell);i++)
      for(let j=Math.floor((b.s-radius)/cell);j<=Math.floor((b.n+radius)/cell);j++){
        const key=i*65536+j
        if(!bins.has(key))bins.set(key,[])
        bins.get(key).push(b)
      }
  }
  const empty=[]
  return v=>{
    const c=Math.cos(v.yaw),s=Math.sin(v.yaw),a=Math.abs(s),b=Math.abs(c)
    const ex=halfLength*a+halfBeam*b,ey=halfLength*b+halfBeam*a
    const list=bins.get(Math.floor(v.x/cell)*65536+Math.floor(v.y/cell))??empty
    for(let pass=0;pass<5;pass++){
      let pushed=false
      for(const o of list){
        if(o.gone)continue
        const x=v.x-o.x,y=v.y-o.y,w=o.w/2,d=o.d/2
        const u=ex+w-Math.abs(x),z=ey+d-Math.abs(y)
        if(u<1e-7||z<1e-7)continue
        const f=x*s+y*c,r=x*c-y*s
        const l=halfLength+a*w+b*d-Math.abs(f),k=halfBeam+b*w+a*d-Math.abs(r)
        if(l<1e-7||k<1e-7)continue
        const m=Math.min(u,z,l,k)
        let dx,dy
        if(m===l){dx=s*Math.sign(f);dy=c*Math.sign(f)}
        else if(m===k){dx=c*Math.sign(r);dy=-s*Math.sign(r)}
        else if(m===u){dx=Math.sign(x);dy=0}
        else{dx=0;dy=Math.sign(y)}
        v.x+=m*dx;v.y+=m*dy
        if((s*dx+c*dy)*Math.sign(v.speed)<-.72)v.speed=0
        pushed=true
      }
      if(!pushed)return
    }
  }
}
