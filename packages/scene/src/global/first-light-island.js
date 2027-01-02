// Absolute heights. The three flights share a flat landing at either end.
// Each roof covers both rendered stairs and the projectile clipping plane.
export const roofs=[
  [-52,-46,25],[-46,-40,30.8],[-40,-12,30.8],
  [-12,-7,30.8],[-7,-1,25.6],[-1,4,19.5],[4,5,15.55]
]
export const glazed=(side,y)=>y>=-40&&y< -12&&(side<0||y>=-26)
export const descentEnd=5

// Reuse the hull's vertex-colour mesh. Coordinates are relative to the
// island centre, positive Y forward. Rings run counterclockwise from aft.
export function islandPlating(face){
  const at=([x,y],z)=>[24+x,-26+y,16+z]
  function ring(w,a,b,c){
    return [[c-w,a],[w-c,a],[w,a+c],[w,b-c],[w-c,b],[c-w,b],[-w,b-c],[-w,a+c]]
  }
  function shell(base,z,top,h,paint,cap=0x53616e){
    for(let i=0;i<base.length;i++){
      const j=(i+1)%base.length
      const a=at(base[i],z),b=at(base[j],z),c=at(top[j],h),d=at(top[i],h)
      face(a,b,c,d,paint)
      face(at([0,0],h),d,c,c,cap)
      face(at([0,0],z),b,a,a,0x35424e)
    }
  }
  const rim=ring(11.95,-18.6,17.8,4)
  shell(ring(11.18,-18,17,3.8),15,rim,15.64,0x9aa8ae)
  // The lower sensor faces are offset to make room for the forward cab.
  shell(ring(10.9,-16.9,15.7,5.5),15.54,ring(9.26,-15.26,14.06,5.5),23.3,0x85949e)
  shell(ring(9.42,-15.4,14.2,5.5),23.27,ring(9.46,-15.4,14.2,5.5),23.64,0xabb4b6)
  shell(ring(8.5,-13.3,12,4.8),23.58,ring(7,-11.8,10.5,4.8),30,0x8998a1)
  shell(ring(7.26,-12,10.7,4.8),29.92,ring(7.26,-12,10.7,4.8),30.29,0xa2afb4)
  // Outward-raked panoramic flight control windows wrap the front corners.
  const wing=(w,front)=>ring(w,-3,front,4.3)
  const low=wing(11.48,16.62),high=wing(12.14,17.28)
  shell(wing(10.1,15.34),15.6,wing(12.88,18.02),16.4,0x5f707e)
  shell(wing(12.88,18.02),16.4,wing(12.88,18.02),16.63,0xa8b4ba)
  shell(low,16.61,low,17.45,0x8697a1)
  shell(low,17.44,high,19.42,0x152c38)
  for(let i=1;i<8;i++){
    const j=(i+1)%8
    const n=Math.ceil(Math.hypot(low[i][0]-low[j][0],low[i][1]-low[j][1])/1.52)
    const p=(r,t,h)=>at(r[i].map((v,k)=>(v+(r[j][k]-v)*t)*1.002),h)
    for(let k=0;k<n;k++){
      const a=(k+.062)/n,b=(k+.938)/n
      face(p(low,a,17.44),p(low,b,17.44),p(high,b,19.42),p(high,a,19.42),[0x234352,0x2e515f,0x233e4c][k%3])
      face(p(low,k/n,17.44),p(low,a,17.44),p(high,a,19.42),p(high,k/n,19.42),0xb3bdbe)
    }
  }
  shell(wing(12.56,17.7),19.41,wing(12.62,17.76),19.78,0xb0bcbf)
  shell(wing(11.76,16.86),19.76,wing(11.38,16.48),20.81,0x7c8b93)
  // The mast head projects out over a slender, enclosed mast trunk.
  shell(ring(3,-2.4,4.4,.88),39.6,ring(5.2,-3.5,5.5,1.4),40.92,0x5f6d78)
  shell(ring(5.2,-3.5,5.5,1.4),40.92,ring(4.58,-3,5,1.4),43.1,0x8898a4)
}
