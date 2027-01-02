import {dist} from './config.js'
import {altitude} from './elevation.js'

export function objectives(stage){
  const pair=stage.targets
  if(pair?.length!==2||pair.some(q=>![q.x,q.y,q.z].every(Number.isFinite))||dist(...pair)<5)
    throw Error('Rush needs two distinct targets for '+stage.name)
  return pair.map(({x,y,z},i)=>({x,y,z,id:stage.id+(i+1),owner:1,name:stage.name,
    armedAt:null,detonate:null,destroyed:false,operator:null,elapsed:0}))
}

export function demolition(m,{arm=3,disarm=4,fuse=25}){
  if(![arm,disarm,fuse].every(v=>Number.isFinite(v)&&v>0))throw Error('Invalid Rush timers')
  const r=m.rush
  Object.assign(r,{arm,disarm,fuse})
  const active=()=>m.flags[r.index].targets
  function canUse(a,q){
    if(!a.hp||a.v||a.drop||a.swim||a.vault||a.rescuing||a.climbing||a.erecting||q.destroyed||
      a.team!==Number(q.armedAt!=null)||dist(a,q)>2.35)return false
    const z=altitude(a)
    return Math.abs(z-q.z)<1.1&&(!m.field.clip||m.field.clip(a,q,z+1,q.z+.7)===1)
  }
  function nearby(a){
    if(m.t<r.until||m.winner!=null)return
    return active().find(q=>canUse(a,q))
  }
  function announce(q,action){
    m.field.history?.log(q.id+' · '+action,q,action==='Disarmed'?'counter':'charge')
    m.field.notice={source:'RUSH',text:'Target '+q.id+' · '+action,until:m.t+3}
  }
  function clear(q){q.operator=null;q.elapsed=0}
  function update(dt){
    let destroyed=0
    for(const q of active()){
      if(!q.destroyed&&q.armedAt!=null&&m.t+1e-7>=q.detonate){
        clear(q)
        q.destroyed=true;q.armedAt=q.detonate=null
        m.fx?.blast?.({x:q.x,y:q.y,z:q.z+.65},5,m.t)
        announce(q,'Destroyed')
      }
      if(q.destroyed){destroyed++;continue}
      const valid=a=>a.input?.use&&!a.input.fire&&canUse(a,q)
      if(q.operator&&!valid(q.operator))clear(q)
      if(!q.operator)q.operator=valid(m.me)?m.me:m.units.find(valid)??null
      if(!q.operator)continue
      q.elapsed+=dt
      const armed=q.armedAt!=null
      if(q.elapsed+1e-7<(armed?disarm:arm))continue
      q.armedAt=armed?null:m.t
      q.detonate=armed?null:m.t+fuse
      q.owner=armed?1:0
      q.operator.score+=50
      announce(q,armed?'Disarmed':'Armed')
      clear(q)
    }
    r.progress=destroyed/2
    return destroyed===2
  }
  return {update,nearby}
}

// A low-profile charge pad, with a pulsing beacon and a charred base after detonation.
// Only read snapshots here so killcams never display the live match's later state.
export function drawTargets(g,m,time){
  for(const p of m.flags){
    for(const q of p.targets){
      const {x,y,z}=q
      if(q.destroyed){
        g.tube(x,y,z+.08,1.48,1.48,.16,0x413831)
        continue
      }
      const armed=q.armedAt!=null,color=armed?0xff4526:0xffc654
      g.box(x,y,z+.23,1.32,.88,.46,0x273b43)
      g.box(x,y,z+.5,1.4,.96,.1,color)
      g.box(x,y,z+.65,.94,.64,.22,0x344953)
      for(const s of [-1,1]){
        g.box(x+s*.38,y,z+.67,.08,.68,.27,0x859091)
        g.box(x+s*1.22,y,z+.07,.08,2.5,.05,color)
        g.box(x,y+s*1.22,z+.07,2.5,.08,.05,color)
      }
      // Armoured side handles, control strip and a recessed beacon.
      for(const s of [-1,1]){
        g.box(x+s*.69,y,z+.28,.09,.53,.11,0x859091)
        g.box(x,y+s*.454,z+.27,.68,.04,.21,0x131e24)
        for(let i=-1;i<=1;i++)g.box(x+i*.16,y+s*.481,z+.27,.1,.02,.067,i?0x657885:color)
      }
      g.tube(x,y,z+.8,.46,.46,.09,0x151f29)
      g.streak(x,y,z+.91,.28,.28,.16,color)
      if(armed)g.glow(x,y,z+.96,1.6,1.6,1.2+.38*Math.sin(time*10),color)
    }
    if(p.owner!==0)break
  }
}
