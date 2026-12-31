import {point,unit} from './layout.js';
import {elevation} from './ring.js';

// Local tree coordinates shared by the parcel builders and their ground
// inlays. H03 uses world coordinates. H05 also specifies the crown size.
export const treeSites={
  H01:[[-10.52,-3.741],[6.53,-6.344],[13.971,-3.741],[12.161,-2.446]],
  H03:[[32.003,-51.37],[35.319,-51.37],[46.79,-51.37],[50.09,-51.37],[51.816,-56.304]],
  H05:[[-4.55,-2.734,1.19],[-4.95,4.84,1.04],[1.84,-5.28,1.34],[4.52,-4.96,1.12],[12.53,-5.23,1.19],[16.44,-5.11,1.46],[19.36,-4.9,1.24],[20.15,.36,1.42],[20,4.75,1.17],[-.8,5.38,.79]],
  H06:[[-10.86,-3.64],[3.74,-1.24],[6.4,-10.68],[12.68,-10.68]],
  H08:[[-.94,-3.68],[-.31,-9.3],[2.83,-1.27],[9.21,-1.21],[11.49,-6.87],[19.94,-10.72],[20.56,-1.4]],
  H10:[[-4.51,.38],[4.08,.44],[-10.84,8.16],[12.77,5.54]],
  H16:[[-1.69,-2.22],[5.45,-2.19],[5.5,2.52],[-1.79,9.36],[1.69,11.42],[-4.48,9.19]]
};

// Each number is a position along the street on the north-up planning sheet.
// Crossings, intersections and bridge mouths all interrupt the paint.
const streets=[
  // vertical, axis, start, end, junctions, pedestrian crossings
  [true,340,260,683,[367,497,618],[322,558,674]],
  [true,567,238,554,[367,497],[292,528]],
  [true,895,238,390,[367],[294]],
  [true,223,497,742,[497,618],[557,683]],
  [false,367,136,895,[340,567,895],[167,435,669,780,830]],
  [false,497,105,680,[223,340,567],[167,455,626]],
  [false,618,108,340,[223,340],[167,270]]
];

export function paintHankou(segment){
  const cream=0xfff6db,ochre=0xeac26a;
  for(const [vertical,axis,start,end,nodes,walks] of streets){
    const [x,z]=point(vertical?[axis,start]:[start,axis]);
    const at=(s,o=0)=>vertical?[x+o,z+s]:[x+s,z+o];
    const along=(a,b,o,width,c)=>segment(at(a,o),at(b,o),width,c,.132);
    const cuts=nodes.map(s=>[(s-start)*unit,1.62]);
    for(const pos of walks){
      const s=(pos-start)*unit;
      cuts.push([s,1.05]);
      // Long axis of every white bar follows traffic. The row of bars
      // connects opposite sidewalks, including on the Wusheng slope.
      for(let j=-3;j<=3;j++)along(s-.49,s+.49,j*.35,.196,cream);
      for(const dir of [-1,1]){
        const d=s+dir*.826;
        const side=(vertical?1:-1)*dir;
        segment(at(d,.115*side),at(d,1.18*side),.095,cream,.134);
      }
    }
    for(const pos of nodes){
      const s=(pos-start)*unit;
      for(const dir of [-1,1]){
        const d=s+dir*1.54;
        if(d<.1||d>(end-start)*unit-.1)continue;
        const side=(vertical?1:-1)*dir;
        segment(at(d,.11*side),at(d,1.19*side),.106,cream,.134);
      }
    }
    const span=(end-start)*unit;
    cuts.push([0,vertical&&axis===340 ? .25:2.3],[span,vertical&&axis===340 ? .02:.48]);
    cuts.sort((a,b)=>a[0]-b[0]);
    let a=0;
    for(const [s,gap] of cuts){
      const b=s-gap,len=b-a;
      if(len>.35){
        for(const o of [-1.185,1.185])along(a,b,o,.045,0xf4ebcf);
        if(len<3.1)along(a,b,0,.067,ochre);
        else{
          const cap=Math.min(1.42,len*.19);
          along(a,a+cap,0,.067,ochre);
          along(b-cap,b,0,.067,ochre);
          const n=Math.max(1,Math.round((len-2*cap)/1.85));
          const step=(len-2*cap)/n;
          for(let j=0;j<n;j++){
            const mid=a+cap+(j+.5)*step;
            along(mid-.256*step,mid+.256*step,0,.067,ochre);
          }
        }
      }
      a=Math.max(a,s+gap);
    }
  }
}

// Candidate pockets surveyed against building fronts, transit stops and
// swept routes. Small beds sit at the wall side of the sidewalk.
export function streetGardens(kit,walls){
  const {group,box,rock,cyl}=kit;
  const root=group();
  root.name='汉口街边绿化';
  const trees=[[312,428],[312,438],[584,470],[323,712],
    [881,418],[950,384],[1027,205],[1039,205]];
  const beds=[[383,341,1],[522,344,0],[375,384,0],[524,396,0],
    [240,655,1],[359,667,1],[510,515,0],[1015,205,0]];
  const colors=[0xe78c4d,0xffcf69,0xd87375,0xf4edd4];
  function plant(u,v,vertical,tree,i){
    const [x,z]=point([u,v]),y=elevation(x,z);
    const w=tree ? .72:1.43,d=tree ? .72:.494;
    const a=vertical?d:w,b=vertical?w:d;
    box(0xa99e8a,x,y+.127,z,a,.277,b,root);
    box(0xe0d5be,x,y+.269,z,a+.036,.086,b+.036,root);
    box(0x695143,x,y+.313,z,a-.092,.035,b-.092,root);
    if(tree){
      const height=2.3+.2*(i%3);
      cyl(0x775438,x,y+.32+height/2,z,.092,height,.12,root);
      const r=.75+.076*(i%3);
      rock(i%2?0x5f894e:0x558359,x,y+height+.19,z,r,r*1.19,r,root);
      rock(i%2?0x8ca854:0x81aa66,x-.23,y+height+.54,z+.12,r*.84,r*.87,r*.84,root);
    }
    for(let j=0;j<6;j++){
      const t=j*Math.PI/3;
      const px=tree ? .219*Math.cos(t):(j-2.5)*.21,pz=tree ? .219*Math.sin(t):j%2 ? .044:-.044;
      const dx=x+(vertical?pz:px),dz=z+(vertical?px:pz);
      rock(j%2?0x588052:0x789844,dx,y+.399,dz,.165,.145,.159,root);
      if(!tree||j%2)rock(colors[(i+(j>>2))%4],dx,y+.524,dz,.089,.067,.09,root);
    }
    walls.push([x,z,a/2,b/2,y+(tree?3.42:.48)]);
  }
  trees.forEach(([u,v],i)=>plant(u,v,false,true,i));
  beds.forEach(([u,v,o],i)=>plant(u,v,o,false,i));
}
