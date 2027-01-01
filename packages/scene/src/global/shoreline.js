import {coast} from './config.js'

// Trace a static chart once in world metres. Each edge that crosses a
// contour has a unique ID, shared by the two adjacent grid cells.
const size=10,cols=151,rows=141
const X=i=>(i%cols)*size-780,Y=i=>Math.floor(i/cols)*size-600
let chart
export function shoreline(){
  if(chart)return chart
  const field=Float32Array.from({length:cols*rows},(_,i)=>coast({x:X(i),y:Y(i)}))
  chart=[[101,'#155464'],[86,'#468785'],[78,'#c4bd90'],[63,'#5a8269']].map(([level,color])=>{
    const edges=new Map(),loops=[]
    for(let row=0;row<rows-1;row++)for(let col=0;col<cols-1;col++){
      const i=row*cols+col
      if((field[i]<level)===(field[i+1]<level)&&(field[i]<level)===(field[i+cols]<level)&&
        (field[i]<level)===(field[i+cols+1]<level))continue
      const corners=[i,i+1,i+cols+1,i+cols],cuts=[]
      for(let k=0;k<4;k++){
        const a=corners[k],b=corners[(k+1)%4]
        if((field[a]<level)===(field[b]<level))continue
        const t=(level-field[a])/(field[b]-field[a])
        cuts.push({id:2*Math.min(a,b)+k%2,from:field[a]<level,
          x:X(a)+t*(X(b)-X(a)),y:Y(a)+t*(Y(b)-Y(a))})
      }
      for(const [k,p] of cuts.entries())if(p.from){
        p.next=cuts[(k+1)%cuts.length].id
        edges.set(p.id,p)
      }
    }
    for(const start of edges.values()){
      const loop=[]
      let p=start
      do{
        loop.push(p)
        edges.delete(p.id)
        p=edges.get(p.next)
      }while(p)
      loops.push(loop)
    }
    return {level,color,loops}
  })
  return chart
}
