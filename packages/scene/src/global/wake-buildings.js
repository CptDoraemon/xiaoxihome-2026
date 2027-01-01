// Wake's buildings share a single list of solid panels for art, movement,
// line of sight and curved shots. Openings are gaps between panels.
export function buildShell(o){
  const {x,y,h,top,hangar}=o,base=top-h,w=hangar?14:4.5,l=hangar?9:4.5
  const panels=[]
  function panel(u,v,b,width,length,height,finish,part='wall'){
    panels.push({x:x+u,y:y+v,z:base+b,w:width,l:length,h:height,finish,part})
  }
  const wall=hangar?0x728991:[0xf2d299,0xd5d6c6,0xaac0bc,0xd9d3b0,0xcb8053,0xe4d2a9][o.site]
  const dark=0x455b64
  panel(0,0,h-.23,w*2+.22,l*2+.22,.23,dark,'roof')
  if(hangar){
    for(const s of [-1,1]){
      panel(s*(w-.14),0,-.4,.28,2*l,h+.4,wall)
      panel(s*11.5,-l,0,5,.34,h,wall)
    }
    panel(0,l,0,2*w,.28,h,wall)
    panel(0,-l,6.8,18,.34,h-6.8,dark)
    // The parked aircraft is static scenery, with a solid fuselage.
    panel(0,1.2,0,2.4,11,2.5,null,'display')
    // Approximate the pitched roof with short strips for parachute landings.
    for(const s of [-1,1])for(let j=0;j<8;j++){
      const u=(j+.5)*1.8
      panel(s*u,0,h,1.8,19.36,1.558-u*.085,null,'canopy')
    }
  }else{
    // Opposite entrances. The sill keeps feet inside, the open windows
    // pass rays at standing height. There is no invisible glass.
    for(const s of [-1,1]){
      const v=s*4.37
      panel(0,v,2.41,9,.26,h-2.41,wall)
      for(const k of [-1,1]){
        panel(k*1.277,v,-.3,.654,.26,2.71,wall)
        panel(k*4.004,v,-.3,.992,.26,2.71,wall)
        panel(k*2.556,v,-.3,1.905,.26,1.28,wall)
      }
      panel(s*4.37,0,-.3,.26,8.5,1.28,wall)
      panel(s*4.37,0,2.41,.26,8.5,h-2.41,wall)
      panel(s*4.37,0,.98,.26,1.66,1.43,wall)
      for(const k of [-1,1])panel(s*4.37,k*3.53,.98,.26,1.46,1.43,wall)
      panel(0,s*4.35,h,9,.23,.51,dark,'ledge')
    }
    panel(-4.35,0,h,.23,8.5,.51,dark,'ledge')
    panel(4.35,-1,h,.23,6.5,.51,dark,'ledge')
    // Solid stair flight on the east side with a landing level with the roof.
    const count=Math.ceil(h/.25),run=7.16/count
    for(let j=0;j<count;j++)
      panel(5.43,-4.5+(j+.5)*run,0,1.84,run,h*(j+1)/count,0x859596,'step')
    panel(5.43,3.58,0,1.84,1.84,h,dark,'step')
    panel(-3.73,-1.83,0,.92,2.31,.81,0x816444,'bench')
    panel(3.72,2.93,0,1.013,1.71,1.12,0x6d774b,'storage')
    if(o.site===0)for(const s of [-1,1])for(let j=0;j<6;j++){
      const dx=(j+.5)*.533
      panel(-.976+s*dx,0,h+3.108-dx*.304,.533,8.22,.24,null,'canopy')
    }
    if(o.landmark){
      const tower=(w,l,height,b=0,u=0)=>panel(-1.73+u,1.54,h+b,w,l,height,null,'display')
      switch(o.site){
        case 0:tower(2.54,2.54,5.72);break
        case 1:tower(5.1,5.1,5.4,14.91);break
        case 2:tower(2.88,3.52,2);break
        case 4:for(const s of [-1,1])tower(2.56,2.56,5.88,0,1.584*s);break
        case 5:tower(3.65,3.65,14.87);tower(2.94,2.94,2.55,14.87);break
      }
    }
  }
  const high=Math.max(...panels.map(b=>b.z+b.h))
  const raised=panels.filter(b=>b.part==='canopy'||b.part==='display')
  const stairs=hangar?null:{left:4.5,right:6.36,depth:4.5,run:7.16,center:5.43,width:1.84,edge:6.35}
  return {panels,w,l,base,high,raised,stairs}
}
