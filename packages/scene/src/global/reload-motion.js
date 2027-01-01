import {clamp,pistolCycle} from './config.js'

// Presentation clock only. Ammo, fire gates and the end time live in combat.
// Times mark latch, withdrawal, seating, action, return. Each is a fraction
// of the duration for this weapon, including in the review scrubber.
const patterns={
  M4A1:     {out:.192,away:.408,in:.63, lock:.776,rest:.902,tilt:.66,twist:.27},
  'QBZ-97': {out:.236,away:.431,in:.684,lock:.82, rest:.927,tilt:.91,twist:.42,rear:true},
  MP5:      {out:.274,away:.459,in:.68, lock:.822,rest:.924,tilt:.72,twist:.34},
  'QCW-05': {out:.217,away:.417,in:.65, lock:.79, rest:.909,tilt:.79,twist:.47,rear:true},
  M249:     {out:.294,away:.428,in:.609,lock:.836,rest:.936,tilt:.56,twist:.22,belt:true},
  'QBB-95': {out:.204,away:.428,in:.699,lock:.84, rest:.943,tilt:.95,twist:.41,rear:true,drum:true},
  M24:      {out:.244,away:.441,in:.629,lock:.809,rest:.943,tilt:.42,twist:.29},
  'Type 88':{out:.203,away:.39, in:.64, lock:.814,rest:.93, tilt:.84,twist:.38,rear:true},
  M9:       {out:.146,away:.358,in:.591,lock:.752,rest:.884,tilt:.57,twist:.32,pistol:true},
  'QSZ-92': {out:.164,away:.395,in:.64, lock:.78, rest:.91, tilt:.69,twist:.39,pistol:true}
}
export const boltTimes={unlock:.215,eject:.394,shut:.66,rest:.784}
export function ramp(u,a,b){
  const k=clamp((u-a)/(b-a),0,1)
  return k*k*(3-2*k)
}
const cycle=(u,a,b,c,d)=>ramp(u,a,b)-ramp(u,c,d)
const launcherCues=[[.215],[.676],[.807]]

// Both the audio scheduler and the visual pose sample the same events.
export function reloadCues(w,launcher){
  if(launcher)return launcherCues
  const name=w.gun[0],p=patterns[name],empty=!w.left
  const result=[]
  if(p.belt)result.push([.125,'coverUp'])
  if(empty&&name==='MP5')result.push([.13,'boltBack'])
  if(empty&&name==='M24')result.push([.16,'boltBack'])
  result.push([p.out,'magOut'],[p.in,p.drum||p.belt?'packIn':'magIn'])
  if(p.belt)result.push([.723,'links'],[p.lock,'coverDown'])
  else if(empty){
    if(p.rear)result.push([p.lock-.058,'boltBack'])
    result.push([p.lock,'boltShut'])
  }else result.push([p.lock,'tap'])
  return result
}

export function handling(a,time,age,reduced){
  const w=a.ammo[a.slot],name=w.gun?.[0],p=patterns[name]
  const empty=!w.left
  const t=p&&a.reload?clamp(1-(a.reload-time)/w.gun[7],0,1):0
  const pulse=Math.max(0,1-age/(p?.pistol?pistolCycle:.111))
  const kick=pulse*(reduced?.25:1)
  const s={name,t,kick,trigger:Math.max(0,1-age/(p?.pistol?pistolCycle:.13)),empty,
    bolt:(p?.pistol ? .048 : .047)*pulse,lift:0,handBolt:0,cover:0,place:0,handle:0,
    load:0,tilt:0,twist:0,reach:0,pull:0,fresh:false,seat:0,release:0,dx:0,dy:0,dz:0,links:1}
  if(!p)return s
  // A depleted belt leaves an empty tray. On the last few shots the
  // visible run of links shortens before a new pack reaches the tray.
  if(p.belt)s.links=Math.min(1,w.left/7)
  const manual=name==='M24',slap=name==='MP5'
  if(manual){
    const {unlock,eject,shut,rest}=boltTimes
    s.handBolt=cycle(age,.115,unlock,shut,rest)
    s.lift=cycle(age,unlock,.309,shut,rest)
    s.bolt=.137*cycle(age,.294,eject,.497,shut)
  }
  // Empty pistols and the carbine stay open even when reserve is exhausted.
  if(empty&&(p.pistol||name==='M4A1'))s.bolt=(p.pistol?.081:.069)*(1-ramp(t,p.lock-.025,p.lock))
  if(!t)return s
  const {out,away,lock,rest}=p,fit=p.in
  const exit=away+.046
  s.load=cycle(t,0,Math.min(.19,out),rest-.033,1)
  s.tilt=s.load*p.tilt
  s.twist=s.load*p.twist
  s.fresh=t>=(away+exit)*.5
  s.pull=cycle(t,out,away,exit,fit)
  const release=empty||p.belt?fit+.125:rest
  s.reach=cycle(t,p.belt?.205:slap&&empty?.158:.022,out,fit,release)
  s.seat=cycle(t,fit-.038,fit,fit,fit+.054)
  s.release=cycle(t,fit+.012,lock-.038,lock,rest)
  // Stow and retrieval use a continuous low arc. The magazine never
  // teleports between the two paths, including on narrow screens.
  const cross=ramp(t,away-.04,exit+.04)
  const excursion=reduced?.46:1
  s.dx=-(.123+.096*cross+(p.drum?.09:0))*s.pull*excursion
  s.dy=(p.rear?.166:p.pistol?.015:-.035)*s.pull
  s.dz=-(p.pistol?.34:p.drum||p.belt?.45:.408)*s.pull*excursion+.012*s.seat
  if(p.belt){
    s.cover=cycle(t,.049,.18,.763,lock)
    s.place=cycle(t,fit,.677,.731,.778)
    s.links=s.links*(1-ramp(t,.222,out))+ramp(t,fit,.723)
    s.handle=cycle(t,.008,.051,.18,.252)+cycle(t,.73,.763,lock,.94)
  }else if(manual&&empty){
    s.lift=cycle(t,.04,.099,lock,rest)
    s.bolt=.137*cycle(t,.085,.16,lock-.083,lock)
    s.handBolt=cycle(t,.002,.047,.169,.243)+cycle(t,.642,.724,lock+.043,.978)
  }else if(empty&&slap){
    s.bolt=.118*cycle(t,.053,.13,lock-.028,lock)
    s.handle=cycle(t,.01,.052,.141,out)+s.release
    s.lift=cycle(t,.113,.154,lock-.035,lock)
  }else if(p.rear&&empty){
    s.bolt=.093*cycle(t,fit+.036,lock-.058,lock-.051,lock)
    s.handle=s.release
  }
  return s
}
