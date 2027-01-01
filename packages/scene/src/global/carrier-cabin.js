import {carrier} from './wake-data.js'
import {deckHeight} from './wake-data.js'

// Two open passages connect the flight line to the sea-facing catwalk.
// The same steel panels stop feet, sight lines and projectiles.
const x=carrier.x-24,y=carrier.y+13,base=deckHeight
const panels=[],steel=0x819596,iron=0x425966,ivory=0xdce2d9,gold=0xffba32
function panel(u,v,b,w,l,h,finish,part='wall'){
  panels.push({x:x+u,y:y+v,z:base+b,w,l,h,finish,part})
}
panel(0,0,3.6,24,11,15.52,steel,'roof')
for(const s of [-1,1]){
  panel(s*11.84,0,0,.32,11,3.6,iron)
  panel(0,s*5.34,0,9,.32,2.7,steel)
  panel(0,s*1.23,.05,19.8,.085,.02,ivory,'paint')
  panel(0,s*5.34,2.7,23.4,.33,.9,iron)
  for(const k of [-1,1]){
    panel(k*9.5,s*5.34,0,5,.32,2.7,steel)
    panel(k*5.75,s*2.81,.05,.09,2.98,.02,gold,'paint')
    for(const u of [4.5,7])panel(k*u,s*5.34,0,.17,.52,2.7,gold)
    panel(k*5.75,s*5.34,2.8,2.48,.54,.16,0x58f5ce)
    panel(k*5.75,s*4.6,.045,2.4,1.6,.025,gold,'paint')
    panel(k*5.75,s*2.5,3.52,3,.28,.08,ivory)
  }
  // A central bulkhead leaves a sight line along the passage.
  panel(0,s*3.34,0,.36,3.76,3.6,ivory)
  panel(0,s*3.34,1.11,.39,3.76,.23,0xb64a2d)
  panel(0,s*1.46,0,.41,.13,3.6,gold)
}
// Communications consoles forward, equipment lockers aft.
for(let i=-2;i<=2;i++){
  const v=i*1.72
  panel(10.92,v,0,1.51,1.68,.91,iron)
  panel(11.44,v,1,.46,1.59,1.02,iron)
  panel(11.19,v,1.09,.05,1.42,.83,0x1b818b)
  for(let k=0;k<3;k++)panel(11.15,v-.42+k*.23,1.21,.04,.13,.07,0x78f5ca)
  panel(-11.11,v,0,1.1,1.66,2.56,iron)
  panel(-10.53,v,.1,.08,1.56,2.34,steel)
  panel(-10.46,v+.55,1,.08,.09,.42,gold)
}
export const cabin={margin:12,x,y,panels,cabin:true,r:13,h:19.12,top:base+19.12,
  shell:{material:'metal',panels:panels.filter(b=>b.part!=='paint'),w:12,l:5.5,base,ceiling:base+3.6,high:base+19.12,raised:[]}}
