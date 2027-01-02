export function rushStatus(c,m,w){
  const {index,time,until,overtime,arm,disarm}=m.rush
  const p=m.flags[index],staging=until>m.t
  const left=Math.max(0,Math.ceil(time))
  const clock=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
  const text=staging?'INSERTION'+'   '+Math.ceil(until-m.t):
    overtime?'OVERTIME':clock
  const x=w/2
  c.save()
  c.translate(x,12)
  const scale=Math.min(1,(w-12)/390)
  c.scale(scale,scale)
  c.fillStyle='#071928e8';c.fillRect(-195,0,390,61)
  c.textAlign='center';c.font='bold 14px sans-serif'
  c.fillStyle=overtime?'#ff9467':'#ffe3a0'
  c.fillText(p.id+' · '+p.name.toUpperCase()+'     ATK '+m.tickets[0]+'   DEF ∞     '+text,0,18,372)
  c.fillStyle='#ecf7ff';c.font='bold 12px sans-serif'
  const near=m.field.rushTarget?.(m.me)
  for(const [i,q] of p.targets.entries()){
    const cx=i?94:-94,armed=q.armedAt!=null
    const seconds=armed?Math.ceil(q.detonate-m.t)+'s':''
    const action=armed?'DISARM':'ARM'
    const prompt=near===q?'HOLD '+(m.field.useKey||'E')+' · '+action:
      armed?(m.team?'DISARM':'GUARD'):(m.team?'DEFEND':'ARM')
    const state=q.destroyed?'DESTROYED':q.operator?(armed?'DISARMING':'ARMING'):prompt
    c.fillStyle=q.destroyed?'#9aadb6':armed?'#ffb360':'#ecf7ff'
    c.fillText(q.id+'   '+state+'   '+seconds,cx,39,174)
    c.fillStyle='#405361';c.fillRect(cx-87,47,174,5)
    const fraction=q.operator?q.elapsed/(armed?disarm:arm):armed?(q.detonate-m.t)/m.rush.fuse:0
    c.fillStyle=q.operator?'#59d4e4':'#ff9850'
    if(fraction>0)c.fillRect(cx-87,47,174*fraction,5)
  }
  const battery=m.field.battery
  if(battery?.sites.some(v=>!v.offline)){
    c.fillStyle='#071928d9';c.fillRect(-165,61,330,22)
    c.fillStyle='#ffffff'
    const status=v=>v.hp?Math.ceil(v.hp)+'%':Math.ceil(v.ready-m.t)+'s'
    const labels=battery.sites.map((v,i)=>'SAM '+(v.base.label??(i+1))+'  '+status(v))
    if(m.field.escorts)labels.splice(1,0,'ESCORTS  '+m.field.escorts.filter(v=>v.hp).length)
    c.fillText(labels.join('     '),0,76,315)
  }
  c.restore()
}
