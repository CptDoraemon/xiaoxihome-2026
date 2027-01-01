import {angle,bearing,clamp} from './config.js'

// Hull coordinates in metres, forward +Y. Positions and stops are shared by
// turret animation, camera, aiming, bot targeting and projectile origins.
const port=(s,label)=>({
  label,weapon:'Window LMG',x:s*1.51,y:-1.16,z:1.68,yaw:s*Math.PI/2,arc:1.12,
  min:-.48,max:.43,heat:.049,gun:['Window LMG',23,12,28,96,660]
})
export const carrierSeats=[
  {label:'Driver + cannon',weapon:'Autocannon',x:0,y:.08,z:2.49,yaw:0,arc:Math.PI,
    min:-.28,max:.61,heat:.084,gun:['Autocannon',30,18,45,140,400],splash:{radius:3,damage:24}},
  port(-1,'Left window LMG'),port(1,'Right window LMG')
]
export const stations={ifv:carrierSeats}
export const mountOf=a=>stations[a.v?.type]?.[a.seat]
export function originOf(v,mount){
  const c=Math.cos(v.yaw),s=Math.sin(v.yaw)
  return {x:v.x+c*mount.x+s*mount.y,y:v.y+c*mount.y-s*mount.x}
}
export function trainMount(a){
  const mount=mountOf(a)
  if(!mount)return
  const centre=a.v.yaw+mount.yaw
  if(mount.arc<Math.PI)a.yaw=centre+clamp(angle(a.yaw-centre),-mount.arc,mount.arc)
  a.pitch=clamp(a.pitch,mount.min,mount.max)
}
export function covers(a,b,mount){
  if(mount.arc===Math.PI)return true
  const aim=bearing(originOf(a.v,mount),b)
  return Math.abs(angle(aim-a.v.yaw-mount.yaw))<=mount.arc
}
