import {clamp} from './config.js'
import {ground} from './elevation.js'
import {inRadius} from './destruction.js'

// Each prop owns slots in the existing static batches. Only changing slots
// are uploaded. Save the original transforms on first damage for map resets.
export function breakables(T){
  const props=new Set(),windows=[],fallen=[],moving=[]
  const seen=new WeakSet(),matrix=new T.Matrix4(),turn=new T.Matrix4(),axis=new T.Vector3()
  let current
  function register(o,mesh,i){
    if(!props.has(o)){
      props.add(o);o.slots=[]
      if(o.kind==='glass')windows.push(o)
    }
    o.slots.push({mesh,i})
  }
  function write(slot,transform){
    const {mesh,i}=slot
    if(transform)matrix.multiplyMatrices(transform,slot.original)
    else matrix.copy(slot.original)
    mesh.setMatrixAt(i,matrix)
    mesh.instanceMatrix.addUpdateRange(i*16,16)
    mesh.instanceMatrix.needsUpdate=true
  }
  function damage(o,origin,time,fx){
    if(o.broken)return
    o.broken=true;o.time=time
    // Rails pivot about their long, horizontal base even for a grazing hit.
    o.yaw=o.kind==='rail'?(o.y>=origin.y?0:Math.PI):Math.atan2(o.x-origin.x,o.y-origin.y)
    for(const slot of o.slots){
      slot.original=new T.Matrix4()
      slot.mesh.getMatrixAt(slot.i,slot.original)
    }
    fallen.push(o);moving.push(o)
    fx.tool?.(o,time,o.kind==='glass'?'glass':'snap',false)
  }
  function bullet(s,m){
    if(seen.has(s))return
    const a=s.start,b=s.point,dx=b.x-a.x,dy=b.y-a.y
    const age=(m.t-s.time)/s.duration
    for(const o of windows){
      if(o.broken||!dy)continue
      const u=(o.y-a.y)/dy
      if(u<0||u>1||u>age||Math.abs(a.x+dx*u-o.x)>.959)continue
      if(Math.abs(a.z+(b.z-a.z)*u+(s.drop||0)*u*(1-u)-o.z)<.715)
        damage(o,a,s.time+u*s.duration,m.fx)
    }
    if(age>=1)seen.add(s)
  }
  function draw(p,m,reduced){
    if(current!==m.fx){
      for(const o of fallen){
        for(const slot of o.slots)write(slot,null)
        o.broken=false
      }
      fallen.length=moving.length=0
      current=m.fx
    }
    if(!m.fx)return
    for(const e of m.fx.events){
      if(e.kind!=='blast'||e.time>m.t||seen.has(e))continue
      seen.add(e)
      for(const o of props){
        const r=e.r*(o.kind==='tree'?1.13:1.54)
        if(!o.broken&&Math.abs(e.x-o.x)<r&&inRadius(e,o,r))
          damage(o,e,e.time,m.fx)
      }
    }
    for(const s of m.traces||[])bullet(s,m)
    let debris=64
    for(let i=moving.length-1;i>=0;i--){
      const o=moving[i],glass=o.kind==='glass',tree=o.kind==='tree'
      const age=m.t-o.time,u=reduced?1:clamp(age/(tree?1.14:.57),0,1)
      const c=Math.cos(o.yaw),s=Math.sin(o.yaw)
      if(glass){
        // A zero-scale normal matrix is undefined, so hide glass below sea level.
        turn.makeTranslation(0,-100,0)
      }else{
        const len=tree?5.5:1.4
        const pitch=Math.atan2(ground(o.x+s*len,o.y+c*len)-o.z,len)
        axis.set(-c,0,-s)
        turn.makeTranslation(o.x,o.z,-o.y)
          .multiply(matrix.makeRotationAxis(axis,((tree?1.49:1.43)-pitch)*u*(.33+.67*u)))
          .multiply(matrix.makeTranslation(-o.x,-o.z,o.y))
      }
      if(!glass||!o.hidden){
        for(const slot of o.slots){
          // Baked trunk contact shading is horizontal and must not stand up.
          if(slot.mesh.name==='shade')write(slot,matrix.makeTranslation(0,-100,0))
          else write(slot,turn)
        }
        o.hidden=glass
      }
      if(u>=1){moving.splice(i,1);o.hidden=false;continue}
      if(Math.hypot(o.x-m.me.x,o.y-m.me.y)>94)continue
      for(let j=0;j<(glass?17:9)&&debris>0;j++,debris--){
        const h=o.z+(glass?.54:1.19)+(2+Math.sin(j)*2)*age-8*age*age
        if(h<ground(o.x,o.y))continue
        const b=2.4*j,d=age*(1+j%5)
        p.box(o.x+Math.cos(b)*(glass?.79:0)+d*Math.sin(b),o.y+d*Math.cos(b),h,
          glass?.087:.139,glass?.173:.452,.029,glass?(j%2?0xbdfbff:0x5d9ca6):0x94633e,b,age*13,b+age*9)
      }
    }
  }
  return {register,draw}
}
