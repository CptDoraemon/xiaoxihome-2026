const navy=0x233a46,iron=0x52656a,steel=0x849899,cream=0xf3edcf,amber=0xf6b741,
  paint=0xc34230,wood=0x9b6840,olive=0x69784d,sides=[-1,1],half=Math.PI/2
const colors=[0xb8462d,0x245872,0xcd632a,0x406554,0x8d412f,0x17787d]
const letters=[
  ['01110','10001','10001','11111','10001','10001','10001'],
  ['11110','10001','10001','11110','10001','10001','11110'],
  ['01111','10000','10000','10000','10000','10000','01111'],
  ['11110','10001','10001','10001','10001','10001','11110'],
  ['11111','10000','10000','11110','10000','10000','11111'],
  ['11111','10000','10000','11110','10000','10000','10000']
]
// Local axes stay aligned with the collision panels. Merge adjacent stencil
// pixels into bars so each fixed letter needs just a handful of boxes.
function stencil(box,site,x,y,z,size){
  box(x,y,z,8*size,.088,9*size,colors[site])
  for(const [j,row] of letters[site].entries()){
    for(const run of row.matchAll(/1+/g)){
      const n=run[0].length
      box(x+(run.index+n*.5-2.5)*size,y-.056,z+(3-j)*size,n*size,.032,size,cream)
    }
  }
}

function house(p,o){
  const {x,y,site,h,shell}=o
  const anchor=fn=>(u,v,z,...args)=>fn(x+u,y+v,shell.base+z,...args)
  const box=anchor(p.box),tube=anchor(p.tube),pane=anchor(p.pane),oval=anchor(p.oval)
  const color=colors[site]
  // Threshold, foundation and a contrasting band just under the roof.
  box(0,0,-.085,9.06,9.06,.23,site===0?0xb5885d:0x8b8e80)
  box(0,0,h-.261,9.44,9.44,.245,color)
  box(0,0,h-.097,9.54,9.54,.094,cream)
  for(const s of sides){
    const v=4.515*s
    for(const k of sides){
      box(k*4.411,v,h*.5,.285,.177,h,cream)
      box(k*2.68,v,.35,3.41,.098,.583,site===0?wood:iron)
      box(k*2.555,v,.963,2.13,.378,.133,cream)
      box(k*2.555,v,2.47,2.19,.219,.126,cream)
      p.fragile={kind:'glass',x:x+k*2.556,y:y+s*4.37,z:shell.base+1.697}
      p.window(p.fragile.x,p.fragile.y,p.fragile.z,1.89,.032,1.409,0x6ecfe3)
      p.fragile=null
      box(k*1.02,v,1.19,.112,.238,2.42,color)
    }
    box(0,v,2.48,2.18,.32,.15,color)
    box(0,v+s*.534,2.63,2.79,1.39,.135,site===0?paint:iron,0,-s*.097)
    box(-4.526,s*1.83,.973,.37,2.17,.126,cream)
    if(h>4.5){
      box(0,v,h-1.37,8.59,.162,1.49,navy)
      for(let j=-3;j<=3;j++)pane(j*1.19,v+s*.094,h-1.37,1.065,.093,1.225,0x30667b)
      box(0,v+s*.17,h-.606,8.91,.54,.114,cream)
      pane(-4.539,s*2.15,h-1.37,.139,3.748,1.203,0x286178)
    }
  }
  // The staircase and the yellow top exit line up with the physical steps.
  const length=Math.hypot(h,7.16),angle=Math.atan2(h,7.16)
  box(6.34,-.92,h*.5+.83,.09,length,.107,amber,0,angle)
  box(6.34,-.92,h*.5+.08,.156,length,.161,iron,0,angle)
  for(let j=0;j<=8;j++)box(6.34,-4.5+7.16*j/8,h*j/8+.404,.079,.079,.92,iron)
  box(6.34,3.58,h+.814,.104,1.86,.096,amber)
  box(6.34,4.45,h+.44,.098,.101,.838,iron)
  box(5.39,4.45,h+.814,2,.104,.096,amber)
  box(4.479,3.37,h+.022,.26,1.836,.033,amber)
  stencil(box,site,-1.301,-4.613,1.694,.068)
  if(h>3.4)stencil(box,site,0,-4.692,h-1.376,.168)
  if(site===0){
    // Village roof terrace with a tiled sun canopy.
    for(const s of sides){
      box(-.976+1.576*s,0,h+2.74,3.39,8.22,.224,paint,0,0,-s*.295)
      for(const k of sides)box(-.976+k*2.91,s*3.67,h+1.215,.144,.144,2.43,wood)
      for(let j=-3;j<=3;j++)box(-.976+1.576*s,j*1.097,h+2.874,3.4,.083,.08,0xe87743,0,0,-s*.295)
    }
    box(-.976,0,h+3.307,.304,8.27,.276,0xee854d)
  }else if(site===3){
    box(-2.6,-4.7,h-1.37,1.68,.08,1.82,cream)
    box(-2.6,-4.755,h-1.37,1.27,.07,.371,paint)
    box(-2.6,-4.755,h-1.37,.369,.07,1.277,paint)
  }
  // A single skyline landmark per sector, kept away from the stairs.
  if(o.landmark)landmark(site,h,box,tube,oval,pane)
  // Low breakaway rails leave both approaches to the doors and stairs open.
  for(let i=0;i<3;i++){
    const u=-8.4+i*2.39
    p.fragile={kind:'rail',x:x+u,y:y-6.31,z:shell.base}
    box(u-1.076,-6.31,.54,.156,.153,1.11,iron)
    for(const z of [.38,.859])box(u,-6.31,z,2.33,.112,.153,site===0?wood:cream)
    box(u-1.076,-6.31,1.073,.162,.16,.12,amber)
    p.fragile=null
  }
  // Short-range props are a separate instanced group per site. Nothing in
  // this group occupies the route between the front and rear entrances.
  p.detail=88
  for(const s of sides){
    for(const k of sides){
      box(2.55*k,4.202*s,.965,2.092,.212,.118,iron)
      box(k*4.208,s*1.81,.967,.205,2.12,.113,iron)
      for(const j of sides){
        box(k*2.55+j*1.007,4.566*s,1.72,.084,.135,1.556,wood)
        if(site===0||site===5)box(k*2.55+j*1.225,4.599*s,1.72,.363,.147,1.445,color)
      }
    }
    box(0,s*4.195,2.5,2.07,.08,.139,amber)
    box(s*2.37,0,h-.376,.207,8.61,.311,iron)
    box(s*2.37,0,h-.57,.32,2.29,.135,cream)
    box(s*1.28,0,.048,.066,8.98,.016,site===0?wood:cream)
    box(s*1.057,-5.04,2.41,.064,.086,.711,iron,0,.892)
  }
  // Field radio, wall map, notebooks and lashing on the storage chest.
  box(-3.92,-1.994,1.003,.453,.766,.393,navy)
  box(-3.677,-2.066,1.032,.045,.38,.156,0x4fafa1)
  box(-3.83,-2.256,1.473,.021,.023,.65,navy)
  box(-3.541,-1.112,.857,.406,.561,.065,cream,.093)
  box(-4.19,0,1.772,.134,1.595,1.247,wood)
  box(-4.109,0,1.772,.04,1.485,1.125,0x9cc0a6)
  for(const s of sides){
    box(-4.072,.341*s,1.737,.027,.73,.124,cream,0,s*.48)
    box(3.722,2.93+s*.562,.571,1.061,.146,1.162,site===0?wood:navy)
    box(-3.717,-1.83+s*.94,.41,1.035,.106,.865,wood)
  }
  for(let j=0;j<3;j++){
    const v=-1.8+j*.88
    box(4.127,v,2.086,.203,.644,.613,iron)
    box(4.01,v,2.128,.035,.471,.287,j===1?0x77bec0:navy)
    box(3.985,v+.129,1.908,.034,.088,.059,j===1?amber:paint)
  }
  box(-3.689,-1.891,1.003,.073,.133,.123,iron)
  box(-4.047,-.16,1.876,.036,.085,.081,paint)
  box(-4.047,.471,1.661,.036,.083,.082,amber)
  box(3.71,2.931,1.113,1.062,1.768,.079,olive)
  for(let j=0;j<=3;j++)box(3.208,2.924,.163+j*.24,.068,1.722,.061,iron)
  p.detail=0
}

function landmark(site,h,box,tube,oval,pane){
  const x=-1.73,y=1.54
  if(site===0){
    box(x,y,h+2.79,2.54,2.54,5.58,0xf6ca83)
    box(x,y,h+5.61,2.96,2.96,.275,paint)
    tube(x,y,h+6.169,1.04,1.04,1.032,cream)
    box(x,y,h+6.822,1.44,1.44,.164,paint)
    tube(x,y-1.276,h+4.019,1.83,1.83,.149,navy,0,half)
    tube(x,y-1.364,h+4.019,1.54,1.54,.065,cream,0,half)
    box(x+.171,y-1.42,h+4.1,.457,.069,.073,navy,0,0,.442)
    box(x-.09,y-1.42,h+4.286,.086,.068,.581,navy,0,0,.336)
  }else if(site===1||site===3){
    const height=site===1?15:9
    for(const s of sides){
      box(x+s*1.19,y,h+height/2,.237,.411,height,iron,0,0,s*.104)
      for(let j=0;j<5;j++)box(x,y,h+height*(.1+j*.2),.156,.16,Math.hypot(2.45,height*.2),j%2?cream:paint,0,0,s*Math.atan2(2.45,height*.2))
    }
    box(x,y,h+height,4.78,3.49,.39,navy)
    if(site===1){
      oval(x,y,h+height+2.278,6.43,6.43,5.99,cream)
      tube(x,y,h+height+.534,5.64,5.64,.58,iron)
    }else{
      tube(x,y,h+height+2.67,.12,.12,5.34,paint)
      for(let j=0;j<3;j++)box(x,y,h+height+1+j*1.477,6.11-j*1.35,.121,.128,cream)
    }
  }else if(site===2){
    box(x,y,h+1.003,2.88,3.52,2,navy)
    for(let i=0;i<7;i++)box(x,y-1.79,h+.335+i*.23,2.6,.136,.07,steel)
    tube(x,y,h+4,.168,.168,5,cream)
    box(x,y,h+6.4,3.17,.437,.636,amber)
  }else if(site===4){
    for(const s of sides){
      const u=x+s*1.584
      tube(u,y,h+2.867,2.877,2.877,5.733,steel)
      for(const z of [.2,2.94,5.711])tube(u,y,h+z,2.963,2.963,.29,z===2.94?amber:navy)
      tube(u,y,h+6.03,1.062,1.062,.44,cream)
      box(u,y-1.49,h+2.919,.11,.12,5.92,cream)
    }
  }else{
    for(let j=0;j<5;j++){
      const d=4.29-j*.31
      tube(x,y,h+1.49+j*2.912,d,d,3.08,j%2?paint:cream)
    }
    tube(x,y,h+14.71,4.92,4.92,.36,iron)
    pane(x,y,h+15.92,2.92,2.92,2.44,0x6bc0bd)
    tube(x,y,h+17.22,4.01,4.01,.43,paint)
    oval(x,y,h+17.42,3.038,3.038,1.991,paint)
    tube(x,y,h+18.99,.143,.143,2.001,navy)
  }
}

function hangar(p,o){
  const {x,y,shell}=o
  const box=(u,v,z,...args)=>p.box(x+u,y+v,shell.base+z,...args)
  box(0,0,-.115,28.9,18.93,.34,0x7f8d90)
  box(0,-11.62,-.09,23,5.96,.23,0x989f99)
  for(const s of sides){
    box(s*7.2,0,9.68,14.58,19.42,.536,iron,0,0,-s*.085)
    box(s*7.2,-9.67,9.54,14.49,.19,1.336,navy,0,0,-s*.085)
    box(s*11.42,-9.179,3.486,4.87,.22,6.97,iron)
    for(let j=-3;j<=3;j++)box(s*11.42+j*.682,-9.33,3.48,.108,.086,6.79,steel)
    for(let j=0;j<11;j++)box(s*9.21,-9.402,.334+j*.606,.46,.132,.59,j%2?amber:navy)
    box(s*7.754,-4.06,.079,.125,15.95,.056,amber)
    for(let i=-2;i<=2;i++)box(s*13.994,i*4.092,4.51,.582,.419,9.32,cream)
    for(let i=-2;i<=2;i++)box(s*6.716,i*3.49,8.56,13.506,.339,.461,navy)
  }
  box(0,-9.32,6.86,18.11,.58,.433,amber)
  box(0,-9.334,8.154,27.91,.347,2.136,steel)
  for(let j=-5;j<=5;j++)box(j*2.37,-9.526,8.142,2.17,.07,1.057,navy)
  stencil(box,o.site,0,-9.779,8.393,.268)
  if(o.warehouse){
    for(let j=-2;j<=2;j++){
      box(0,1.2+2.14*j,1.24,2.4,2.07,2.48,j%2?0x268189:0xcc733a)
      for(const k of sides)box(0,1.2+2.14*j,1.24+k*1.14,2.45,2.13,.094,navy)
    }
    return
  }
  // Parked airframe uses the same low-poly wing and tapered cabin meshes.
  const plane=(fn,u,v,z,w,l,h,c,yaw=0,pitch=0,roll=0)=>fn(x-u,y+1.16-v,shell.base+z,w,l,h,c,Math.PI+yaw,pitch,roll)
  plane(p.shade,0,0,.078,12.1,17.6,1,0)
  plane(p.wing,0,0,.153,1,1,1,0xa3b5ba)
  plane(p.hull,0,2.63,2.39,1.563,3.803,.312,navy,0,-.113)
  plane(p.glazing,0,2.71,2.503,1.424,3.56,1.264,0x235264,0,-.114)
  plane(p.tube,0,7.64,1.667,.059,.059,.411,navy,0,half)
  plane(p.box,0,3.04,3.094,.674,.103,.093,iron,0,-.114)
  plane(p.tube,0,-5.73,1.62,1.51,1.51,2.35,iron,0,half)
  for(const s of sides){
    plane(p.hull,s*1.15,.7,1.463,.872,3.12,.862,0xa3b5ba,s*.08)
    plane(p.box,s*1.245,2.225,1.417,.658,.076,.553,navy,s*.08,0,-s*.17)
    plane(p.hull,s*1.5,-5.59,1.973,2.86,1.55,.16,steel,s*.45)
    plane(p.hull,1.18*s,-4.729,2.824,.202,2.5,2.63,iron,-s*.18,0,s*.29)
    plane(p.box,1.566*s,-4.91,4.07,.22,1.69,.155,amber,-s*.18)
    plane(p.tube,s*1.876,-1.3,.49,.92,.92,.39,navy,0,0,half)
    plane(p.tube,s*1.876,-1.3,.99,.146,.146,1.37,iron)
    plane(p.box,5.69*s,-3.41,1.795,.44,1.92,.223,amber)
    plane(p.tube,3.65*s,-2.182,1.473,.285,.285,2.346,cream,0,half)
    plane(p.box,1.872*s,-.826,.162,.565,.298,.243,amber)
    for(let j=-2;j<=2;j++){
      box(s*6.71,j*3.49,8.256,3.81,.268,.18,cream)
      box(s*13.78,j*3.49,2.47,.134,3.51,.428,amber)
      box(s*11.81,j*3.48,6.927,.213,.223,4.641,iron,0,0,s*.87)
    }
    box(s*9.714,8.847,3.53,8.32,.124,1.877,navy)
    for(let j=-2;j<=2;j++)box(s*9.714+j*1.547,8.733,3.53,1.427,.124,1.587,0x587588)
  }
  plane(p.tube,0,4.08,.45,.843,.843,.28,navy,0,0,half)
  plane(p.tube,0,4.08,.92,.159,.159,1.17,steel)
  for(let j=0;j<6;j++)box(0,-7.46-j*1.27,.098,.126,.747,.041,amber)
}

export function outpost(p,o){
  p.boxGroup=2+o.site
  for(const b of o.shell.panels)if(b.finish!=null)
    p.box(b.x,b.y,b.z+b.h/2,b.w,b.l,b.h,b.finish)
  if(o.hangar)hangar(p,o)
  else house(p,o)
  p.boxGroup=0
}
