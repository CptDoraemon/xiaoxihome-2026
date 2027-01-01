import {registerLandscape} from './landscapes.js'

export const rangeSite={x:8192,y:0,w:310,l:440,height:3}
export const rangeCarrier={x:rangeSite.x+655,y:100}
export const practiceDeck=(x,y)=>Math.abs(x-rangeCarrier.x)<33&&Math.abs(y-rangeCarrier.y)<145
export function rangeEdge(x,y){
  return Math.max(Math.abs(x-rangeSite.x)-rangeSite.w,Math.abs(y-rangeSite.y)-rangeSite.l)
}
export const deckHeight=14
registerLandscape(rangeSite.x,{
  floor:(x,y)=>rangeEdge(x,y)<=0?rangeSite.height:practiceDeck(x,y)?deckHeight:0,
  coast:(x,y)=>Math.max(0,78+rangeEdge(x,y)),deck:practiceDeck,
  markOffset:p=>practiceDeck(p.x,p.y)?.037:-.026
})
