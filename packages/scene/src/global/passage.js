import {dist} from './config.js'
import {altitude} from './elevation.js'

// The plug stays in the spatial bins. A completed action switches all
// queries together, after actors and projectiles have finished the tick.
export function passage(m,plug,{stage,handles,arm=4,seal=6,fuse=3,hold=20,cooldown=12}){
  const state={plug,handles,until:0,detonate:0,elapsed:0,opens:0,seals:0}
  const active=()=>m.rush.index===stage&&m.t>=m.rush.until&&m.winner==null
  const occupied=()=>m.units.some(a=>(a.hp||a.down)&&Math.abs(a.x-plug.x)<plug.w/2+.45&&
    Math.abs(a.y-plug.y)<plug.d/2+.45&&altitude(a)<plug.top&&altitude(a)+1.8>plug.z)
  function closeEnough(a){
    const q=handles[a.team]
    return dist(a,q)<=2&&Math.abs(altitude(a)-plug.z)<1&&m.field.clip(a,q,altitude(a)+1,plug.z+1)===1
  }
  function cancel(){
    state.operator=null
    state.elapsed=0
  }
  function switchTo(open){
    if(!!plug.gone!==open){
      plug.gone=open
      if(open&&m.field.nav.openBox)m.field.nav.openBox(plug)
      else if(m.field.nav.refreshBox)m.field.nav.refreshBox(plug)
      else m.field.nav.invalidate()
    }
    cancel()
    state.detonate=0
  }
  function reset(keepOpen=false){switchTo(keepOpen&&!!plug.gone);state.until=0;state.release=false}
  function goal(a){
    if(!active()||a.human)return
    const inside=Math.abs(a.x-plug.x)<3&&Math.abs(a.y-plug.y)<25
    if(a.team){
      if(!plug.gone&&!state.detonate||a.i>=4||m.rush.progress>.85)return
      return handles[1]
    }
    if(inside&&a.y>plug.n)return
    if(!plug.gone&&(a.i<4||inside))return handles[0]
    if(plug.gone&&a.i<8&&a.y<plug.n)return handles[1]
  }
  function update(dt){
    if(!active())return
    if(!state.release?.input?.use)state.release=null
    if(state.detonate){
      if(m.t>=state.detonate){
        switchTo(true);state.opens++;state.until=m.t+hold
        m.fx?.blast({...plug,z:plug.z+1},3,m.t)
      }
      return
    }
    if(m.t<state.until)return
    const team=Number(!!plug.gone)
    const blocked=team&&occupied()
    const valid=a=>a.hp&&a.team===team&&!a.v&&!a.vault&&!a.rescuing&&!a.input?.fire&&
      !(a.hit>m.t)&&closeEnough(a)&&(a.human?a.input?.use&&!state.release:goal(a)===handles[team])
    if(state.operator&&(blocked||!valid(state.operator))){
      if(state.operator.human&&state.operator.input?.use)state.release=state.operator
      cancel()
    }
    if(blocked)return
    state.operator??=valid(m.me)?m.me:m.units.find(valid)
    if(!state.operator)return
    state.elapsed+=dt
    if(state.elapsed+1e-7<(team?seal:arm))return
    if(team){
      switchTo(false);state.seals++;state.until=m.t+cooldown
    }else{
      cancel();state.detonate=m.t+fuse
    }
  }
  function status(c,w){
    if(!active())return
    const a=m.me,open=!!plug.gone,near=closeEnough(a)&&a.team===Number(open)
    const hint=state.detonate?'BREACH IN '+Math.ceil(state.detonate-m.t)+'s':
      state.operator?(open?'Sealing ':'Opening ')+Math.floor(100*state.elapsed/(open?seal:arm))+'%':
      m.t<state.until?(open?'Open':'Sealed')+' · '+Math.ceil(state.until-m.t)+'s':
      near?(open&&occupied()?'Passage occupied':state.release?'Release key':'Hold '+(m.field.useKey||'E')+(open?' to seal':' to breach')):
      open?'Open':'Sealed'
    c.save();c.fillStyle='#10232be0';c.fillRect(w/2-136,74,272,23)
    c.textAlign='center';c.fillStyle=near?'#ffd27d':'#fff';c.font='bold 13px sans-serif'
    c.fillText('EAST TUNNEL   /   '+hint,w/2,90,264);c.restore()
  }
  return Object.assign(state,{goal,update,reset,status})
}
