// Only replace the link between the two abutments. Keep all existing
// stop chainages on the long part of the loop, including the trolley merge.
export const hubX=-92,hubZ=59.92,hubY=1.55;
const {cos,sin,PI,hypot,atan2}=Math;
export function roundRoute(samples){
  const end=samples.at(-1).s;
  const head=samples.findIndex(p=>p.s>=6),tail=samples.findIndex(p=>p.s>=end-21);
  const from=samples[tail],to=samples[head],arc=[from];
  function add(x,z,a){
    const p=arc.at(-1);
    arc.push({x,z,a,c:cos(a),t:sin(a),s:p.s+hypot(x-p.x,z-p.z)});
  }
  function turn(u,v,m,n,x,z){
    const {x:a,z:b}=arc.at(-1);
    for(let i=1;i<=42;i++){
      const t=i/42,k=1-t;
      const at=(a,u,m,x)=>k*k*k*a+3*k*k*t*u+3*k*t*t*m+t*t*t*x;
      const d=(a,u,m,x)=>k*k*(u-a)+2*k*t*(m-u)+t*t*(x-m);
      add(at(a,u,m,x),at(b,v,n,z),atan2(d(b,v,n,z),d(a,u,m,x)));
    }
  }
  const r=3.8,d=r/Math.SQRT2;
  turn(from.x+from.c*6,from.z+from.t*6,hubX-d+3,hubZ-d-3,hubX-d,hubZ-d);
  for(let i=1;i<=60;i++){
    const a=-PI*(.75+i/60);
    add(hubX+r*cos(a),hubZ+r*sin(a),a-PI/2);
  }
  turn(hubX+d+2,hubZ+d-2,to.x-3.4,hubZ,to.x,to.z);
  const length=arc.at(-1).s-to.s;
  const cut=arc.findIndex(q=>q.s>length);
  const a=arc[cut-1],b=arc[cut],t=(length-a.s)/(b.s-a.s),angle=a.a+t*(b.a-a.a);
  const zero={x:a.x+t*(b.x-a.x),z:a.z+t*(b.z-a.z),a:angle,c:cos(angle),t:sin(angle),s:0};
  const ring=[zero,...arc.slice(cut,-1).map(p=>({...p,s:p.s-length})),
    ...samples.slice(head,tail),...arc.slice(0,cut),{...zero,s:length}];
  ring.forEach((p,i)=>p.index=i);
  samples.splice(0,samples.length,...ring);
  return length;
}
