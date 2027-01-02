import {frame} from './geometry.js'

// Visual escorts sail along local +Y. Hull dimensions and wakes share a waterline.
export function escort(g,X,{x,y,length,beam,supply}){
  const {box,tube,oval}=frame(g,{x:X+x,y,z:0,yaw:0})
  const L=length,B=beam,H=supply?9:6.3
  const grey=0x768698,light=0xaec0c8,ink=0x1d3446,dark=0x435261
  box(0,-L*.09,H*.5,B,L*.82,H,grey)
  box(0,-L*.09,.48,B+.16,L*.82,1,ink)
  box(0,-L*.09,H,B+.2,L*.82,.36,dark)
  for(let j=0;j<12;j++){
    const w=B*(1-(j+.5)/12),z=H+j*.13,v=L*(.32+(j+.5)*.015)
    box(0,v,z*.5,w,L*.0154,z,grey)
    box(0,v,z,w,L*.0154,.32,dark)
  }
  const cy=supply?-L*.29:L*.11
  box(0,cy,H+3,B*.8,L*.22,6,grey)
  box(0,cy,H+8,B*.66,L*.15,4.4,light)
  box(0,cy,H+11,B*.87,L*.106,2.3,ink)
  box(0,cy,H+12.4,B*.91,L*.11,.64,light)
  box(0,cy-3,H+16,4,4,7,grey)
  tube(0,cy-3,H+22,.52,.52,15,ink)
  for(const s of [-1,1]){
    for(let j=0;j<12;j++)box(s*(B*.5+.05),(-.42+j*.058)*L,H-1.4,.2,1.6,.65,ink)
    oval(s*4,cy-4,H+14,3,3,3,light)
    box(s*4,cy-3,H+20,8,.72,.56,grey)
    tube(s*6,cy-3,H+23,.19,.19,6,ink)
    box(s*B*.43,cy,H+13,.55,1,.65,s<0?0xff4038:0x67ffb7)
  }
  if(supply){
    for(let i=0;i<3;i++){
      const y=L*(i*.16-.08)
      box(0,y,H+1,B*.78,L*.135,1.8,0x914f36)
      for(const s of [-1,1]){
        box(s*B*.33,y,H+7,1.3,2,14,0xcda458)
        box(s*B*.22,y,H+13,13,1.1,1,0xcda458)
        tube(s*B*.12,y,H+2.3,1,1,L*.17,light,0,Math.PI/2)
      }
    }
  }else{
    box(0,-L*.15,H+3,B*.72,L*.28,6,grey)
    for(const x of [-3,3])tube(x,-9,H+9,4,4,7,dark)
    box(0,L*.28,H+1.8,5,6,3.6,light)
    tube(0,L*.28+4,H+2.7,.42,.42,9,ink,0,1.37)
    for(const x of [-3,3])box(x,-L*.39,H+.23,.4,9,.04,light)
    box(0,-L*.39,H+.23,6,.48,.04,light)
  }
}

// Shader fragment for a water-plane intersection in formation coordinates.
// The bow generates diverging wave trains. The screw wash widens behind the stern.
export function wakes(ships,movingScreen=false){
  const vec=s=>'vec2('+s.map(x=>x.toFixed(2)).join(',')+')'
  return `
    float shipFoam(vec2 p,vec2 size,float n){
      float aft=.5*size.x-p.y;
      float b=.5*size.y;
      if(aft<0.||aft>size.x*3.2||abs(p.x)>b+aft*.24+8.)return 0.;
      float width=b*(1.+.22*n);
      float spread=1.+aft*.013;
      float bow=abs(abs(p.x)-min(aft*.52,width+aft*.13)-n*spread*1.5);
      float waves=.7+.3*cos(.52*aft+abs(p.x)*2.+n*5.);
      float ridge=1.-smoothstep(.25,2.+b*.24,bow);
      float edge=abs(abs(p.x)-width);
      float side=(1.-smoothstep(.0,5.,edge))*smoothstep(0.,b,aft)*(1.-smoothstep(size.x,size.x+25.,aft));
      float behind=max(0.,aft-size.x);
      float wash=(1.-smoothstep(.14,.99,abs(p.x)/(width+behind*.115)))*smoothstep(-1.,5.,aft-size.x);
      return (ridge*waves*.68+side*.72+wash*(.8+.2*waves))*max(0.,.69+n)*(1.-smoothstep(.7,3.2,aft/size.x));
    }
    float formation(vec2 point,float n){
      return min(1.,${ships.map(({x,y,length,beam},i)=>{
        const point=movingScreen&&i?'point-vec2(0.,fleetTravel)':'point'
        const weight=movingScreen&&!i?'shipSpeed*':''
        return weight+'shipFoam('+point+'-'+vec([x,y])+','+vec([length,beam])+',n)'
      }).join('+')});
    }`
}
