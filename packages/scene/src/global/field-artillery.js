// The four-second arc and arrival point come from the simulation. Aim
// each round from the muzzle. Recoil is sampled in absolute match time.
const rise=176
export function trajectory(gun,target){
  const x=target.x-gun.x,y=target.y-gun.y
  const yaw=Math.atan2(x,y)
  const pitch=Math.atan2(rise+target.z-gun.z,Math.hypot(x,y))
  const l=gun.length
  return {yaw,pitch,x:gun.x+Math.sin(yaw)*l*Math.cos(pitch),
    y:gun.y+Math.cos(yaw)*l*Math.cos(pitch),z:gun.z+Math.sin(pitch)*l}
}

export function shellTrace(parts,q,gun,now){
  const flight=1-(q.at-now)/4
  if(flight<0||flight>1)return
  const p=q.muzzle??gun
  for(let j=0;j<10;j++){
    const t=flight-j*.003
    if(t<0)break
    const r=.34-j*.026
    parts.glow(p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t,
      p.z+(q.z-p.z)*t+rise*t*(1-t),r,r,r,j?0xff9f45:0xfff6c7)
  }
}

export function gunTube(parts,gun,salvo,time,reduced){
  let round
  if(salvo)for(const q of salvo.targets)if(q.at-4<=time)round=q
  const age=round?time-round.at+4:Infinity
  const {x,y,z,length:l}=gun
  const {yaw,pitch}=round?.muzzle??gun
  const dx=Math.sin(yaw)*Math.cos(pitch),dy=Math.cos(yaw)*Math.cos(pitch),dz=Math.sin(pitch)
  const kick=reduced||age>=.56?0:Math.min(age*21,1)*.66*(1-age/.56)**2
  const tube=(d,w,h,c)=>{
    const v=d-kick
    parts.tube(x+v*dx,y+v*dy,z+v*dz,w,w,h,c,yaw,pitch-Math.PI/2)
  }
  tube(l*.38,.6,l*1.19,0x314344)
  tube(-.45,.9,1.51,0x47615b)
  tube(l-.28,.81,.57,0x243335)
  tube(l+.017,.54,.04,0x151c20)
  for(const d of [-.95,.16,l-.53])tube(d,d<1?.98:.88,.12,0xb48a4b)
  if(age>=.69||reduced)return
  const u=x+dx*l,v=y+dy*l,h=z+dz*l
  if(age<.16){
    const f=1-age/.16
    parts.puff(u,v,h,5.2,6+f,5.2,0xffab41)
    parts.glow(u,v,h,3.4*f,3.4*f,3.4*f,0xff9c37)
  }
  for(let i=0;i<7;i++){
    const a=i*2.4,r=age*2.5,w=.69+r*(.6+.1*i)
    parts.puff(u+dx*r+Math.cos(a)*r,v+dy*r+Math.sin(a)*r,h+dz*r+age*.42*i,w,.68-age*.96,w,0xb09c84)
  }
}

// Billboards are batched with ordinary shot smoke. Keep the opaque centre
// over the real smoke volume while only the wisps shear away downwind.
export function smokeScreen(parts,p,time,reduced,view){
  const fade=Math.min(1,Math.max(0,(p.end-time)*1.9))
  const age=Math.min(12,Math.max(0,12-p.end+time))
  const drift=reduced?0:Math.sin(age*.38)*.125
  // Keep the same envelope and edge positions. Fewer overlapping, denser
  // billboards in the centre limit fill rate when looking through smoke.
  const sparse=view?.economy
  for(let i=0;i<16;i++){
    if(sparse&&i<9&&i%2)continue
    const a=i*2.4+(reduced?0:age*.085)+p.x*.52
    const edge=i>=9,s=edge?.59:.19
    const d=p.r*s*(.86+.21*Math.cos(i*1.91))
    const h=p.r*(.16+.095*(i%6))
    const w=p.r*(edge?1.09:1.8)*(.98+.13*Math.sin(i*4.4))
    parts.puff(p.x+Math.sin(a)*d+drift*h,p.y+Math.cos(a)*d,p.z+h,
      w,(edge?.66:sparse?1.76:1.04)*fade,w*(.94+.09*Math.cos(i*3.6)),i%3?0xa0aaab:0xcccdc4)
  }
}
