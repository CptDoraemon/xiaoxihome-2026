// A shared broad phase for axis-aligned walls and optional overhead fixtures.
// Input boxes are match-local and carry their material and damage state.
export function boxField({x:X,floor,boxes,area,boundary,ceilings,minCeiling=10,rows,halfWidth=100,halfLength=200,levels=false}){
  const bins=new Map(),cell=8,stride=Math.ceil(halfWidth*2/cell)+6
  const key=(x,y)=>Math.floor((x-X)/cell)+stride*Math.floor(y/cell)
  const limit=stride+Math.ceil(halfLength*2/cell)+6
  for(const o of boxes)Object.assign(o,{l:o.x-o.w/2,r:o.x+o.w/2,s:o.y-o.d/2,n:o.y+o.d/2,top:o.z+o.h})
  for(const o of boxes)for(let i=Math.floor((o.l-X-.8)/cell);i<=Math.floor((o.r-X+.8)/cell);i++)
    for(let j=Math.floor((o.s-.8)/cell);j<=Math.floor((o.n+.8)/cell);j++){
      const k=i+stride*j
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(o)
    }
  const empty=[]
  // The ordinary navigation grid is at street level. A raised walkway
  // shares the spatial bins, but never seals the path underneath.
  function clear(x,y,r=.5,feet){
    if(area&&!area(x-X,y,feet))return false
    for(const b of bins.get(key(x,y))||empty){
      if(b.gone||x<=b.l-r||x>=b.r+r||y<=b.s-r||y>=b.n+r)continue
      if(levels&&(feet==null?b.raised:feet>=b.top-.001||feet+1.78<=b.z))continue
      return false
    }
    return true
  }
  // A smooth walking plane through the tread centres prevents the
  // viewpoint bouncing on every riser. Shots still use the solid steps.
  function heightAt(b,x,y){
    const slope=b.incline
    return slope?b.top-slope.rise*.5+(x-b.x)*slope.x+(y-b.y)*slope.y:b.top
  }
  function deckAt(x,y,level){
    let deck
    for(const b of bins.get(key(x,y))||empty){
      if(!b.deck||b.gone||x<b.l||x>b.r||y<b.s||y>b.n)continue
      if(heightAt(b,x,y)>level+.32||deck&&deck.top>=b.top)continue
      deck=b
    }
    return deck
  }
  function support(x,y,level){
    const deck=deckAt(x,y,level),base=floor(x,y)
    return deck?Math.max(base,heightAt(deck,x,y)):base
  }
  function headroom(x,y,feet){
    let h=Infinity
    for(const b of bins.get(key(x,y))||empty){
      if(!b.raised||b.gone||b.z<=feet||x<b.l||x>b.r||y<b.s||y>b.n)continue
      h=Math.min(h,b.z)
    }
    if(ceilings)for(const [l,r,s,n,height] of ceilings)
      if(height>feet&&x-X>=l&&x-X<=r&&y>=s&&y<=n)h=Math.min(h,height)
    return h
  }
  function slide(a,r,z=floor(a.x,a.y)+a.z,height=1.78){
    for(const b of bins.get(key(a.x,a.y))||empty){
      if(b.gone||z>=b.top||a.x<=b.l-r||a.x>=b.r+r||a.y<=b.s-r||a.y>=b.n+r)continue
      if(levels&&(z+height<=b.z||b.tread&&z>=b.top-.82||b.deck&&z>=b.top-.32))continue
      const dx=a.x-b.x,dy=a.y-b.y
      if(b.w/2-Math.abs(dx)<b.d/2-Math.abs(dy))a.x=dx>0?b.r+r:b.l-r
      else a.y=dy>0?b.n+r:b.s-r
    }
  }
  // Grid traversal stops at the first opaque hit. Positions and heights
  // along a parabolic shot use the same normalized time as lineOfFire.
  let sequence=0
  function clip(a,b,z,end,drop=0,contact){
    const dx=b.x-a.x,dy=b.y-a.y,dz=end-z
    const ix=dx?1/dx:0,iy=dy?1/dy:0,sx=dx>0?1:-1,sy=dy>0?1:-1
    let i=Math.floor((a.x-X)/cell),j=Math.floor(a.y/cell)
    let tx=dx?(X+(i+(dx>0))*cell-a.x)*ix:Infinity
    let ty=dy?((j+(dy>0))*cell-a.y)*iy:Infinity
    const id=++sequence
    let hit=boundary?.(a,b)??1,object
    if(ceilings&&Math.max(z,end)>=minCeiling)for(const [l,r,s,n,h,top] of ceilings){
      if(Math.max(z,end)<h)continue
      if(!dx&&(a.x<X+l||a.x>X+r)||!dy&&(a.y<s||a.y>n))continue
      const lo=Math.max(0,dx?(X+(dx>0?l:r)-a.x)*ix:0,dy?((dy>0?s:n)-a.y)*iy:0)
      const hi=Math.min(hit,dx?(X+(dx>0?r:l)-a.x)*ix:hit,dy?((dy>0?n:s)-a.y)*iy:hit)
      if(lo>hi)continue
      const start=z+lo*(dz-drop*lo)
      if(top!=null&&start>top){
        // Outdoor roofs have a finite upper face. A descending round can
        // hit the roof itself, but a high shot clears the entire building.
        if(z+hi*(dz-drop*hi)>top)continue
        hit=drop?(dz+Math.sqrt(dz*dz+4*drop*(z-top)))/(2*drop):(top-z)/dz
      }else if(start>=h)hit=lo
      else if(dz>0){
        const t=drop?(dz-Math.sqrt(dz*dz-4*drop*(h-z)))/(2*drop):(h-z)/dz
        if(t>=lo&&t<=hi)hit=t
      }
    }
    if(rows&&contact&&dz>0&&end>minCeiling-.53)for(const [height,level] of rows){
      const rise=height-.037-z
      if(rise<=0||rise>=dz*hit)continue
      const t=2*rise/(dz+Math.sqrt(dz*dz-4*drop*rise))
      if(!(t<hit))continue
      const y=a.y+dy*t,row=Math.round(y/6)*6
      if(Math.abs(y-row)>1.615)continue
      for(const b of level.get(row)||empty)if(!b.gone&&Math.abs(a.x+dx*t-b.x)<.49){
        hit=t;object=b;break
      }
    }
    for(let step=0;step<limit;step++){
      for(const o of bins.get(i+stride*j)||empty){
        if(o.gone||o.test===id)continue
        o.test=id
        let low=0,high=hit
        if(dx){low=Math.max(0,((dx>0?o.l:o.r)-a.x)*ix);high=Math.min(hit,((dx>0?o.r:o.l)-a.x)*ix)}
        else if(a.x<o.l||a.x>o.r)continue
        if(dy){low=Math.max(low,((dy>0?o.s:o.n)-a.y)*iy);high=Math.min(high,((dy>0?o.n:o.s)-a.y)*iy)}
        else if(a.y<o.s||a.y>o.n)continue
        if(low>high||low>=hit)continue
        if(o.skin){
          const t=o.skin.clip(a,b,z,end,drop)
          if(t<hit){hit=t;object=o}
          continue
        }
        const h=z+low*(dz-drop*low)
        if(h>o.top){
          if(z+high*(dz-drop*high)>o.top)continue
          low=drop?(dz+Math.sqrt(dz*dz+4*drop*(z-o.top)))/(2*drop):(o.top-z)/dz
        }else if(h<o.z){
          if(!levels){
            if(z+high*(dz-drop*high)<o.z)continue
          }else{
            // The first upward contact may be the underside of a balcony
            // even when both endpoints of the parabola are below it.
            const rise=o.z-z
            if(dz<=0)continue
            const t=2*rise/(dz+Math.sqrt(dz*dz-4*drop*rise))
            if(!(t>=low&&t<=high))continue
            low=t
          }
        }
        hit=low;object=o
      }
      if(Math.min(tx,ty)>=hit)break
      if(tx<ty){i+=sx;tx+=Math.abs(ix)*cell}else{j+=sy;ty+=Math.abs(iy)*cell}
    }
    if(contact&&object){contact.kind=object.kind;contact.o=object}
    return hit
  }
  return levels?{boxes,clear,slide,clip,support,headroom,deckAt}:{boxes,clear,slide,clip}
}
